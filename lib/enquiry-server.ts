import { createHmac, randomBytes } from "node:crypto";
import { headers } from "next/headers";

/*
 * Server-only helpers for the enquiry actions: salted IP hashing, a simple
 * rate limit and the owner notification hook. Nothing here logs or stores a
 * raw IP address or any personal detail from a form.
 */

let warnedNoSalt = false;
/** Used only for in-memory rate limiting when IP_HASH_SALT is missing; never stored. */
const processSalt = randomBytes(32).toString("hex");

/** First address in x-forwarded-for (set by the host's proxy), else x-real-ip. */
async function clientIp(): Promise<string> {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || list.get("x-real-ip")?.trim() || "unknown";
}

/**
 * `stored`: HMAC-SHA256 of the IP with IP_HASH_SALT, saved on the enquiry
 * ("" when the salt is not set, so an unsalted hash is never written).
 * `key`: the value the rate limit counts by (falls back to a per-process salt).
 */
export async function ipFingerprint(): Promise<{ stored: string; key: string }> {
  const ip = await clientIp();
  const salt = process.env.IP_HASH_SALT;
  if (!salt && !warnedNoSalt) {
    warnedNoSalt = true;
    console.warn("[enquiry] IP_HASH_SALT is not set: enquiries are saved without an IP hash.");
  }
  const hash = (secret: string) => createHmac("sha256", secret).update(ip).digest("hex");
  const stored = salt ? hash(salt) : "";
  return { stored, key: stored || hash(processSalt) };
}

/*
 * Rate limit: at most RATE_LIMIT submissions per form per IP hash in
 * RATE_WINDOW_MS.
 *
 * In memory, per server process. Good enough for one long-running server.
 * On serverless hosting every instance has its own memory and instances come
 * and go, so the limit is per instance and resets on cold starts. For a
 * shared limit, move this to a store every instance can see (for example a
 * MongoDB collection with a TTL index, or Redis).
 */
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const MAX_KEYS = 10_000;
const hits = new Map<string, number[]>();

/** Records an attempt and returns false when the key is over the limit. */
export function allowSubmission(form: "trial" | "contact", key: string, now = Date.now()): boolean {
  const id = `${form}:${key}`;
  const recent = (hits.get(id) ?? []).filter((time) => now - time < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(id, recent);
    return false;
  }
  recent.push(now);
  hits.set(id, recent);

  if (hits.size > MAX_KEYS) {
    for (const [entry, times] of hits) {
      if (times.every((time) => now - time >= RATE_WINDOW_MS)) hits.delete(entry);
    }
  }
  return true;
}

export type OwnerNotification = {
  type: "trial" | "contact";
  id: string;
  programme?: string;
  plan?: string;
  preferredTime?: string;
  dietInterest?: boolean;
};

/**
 * Tells the gym owner about a new enquiry. For now it only logs a summary with
 * no personal data (no name, phone, email or message). This is the hook for
 * email or WhatsApp notifications later: send the details from the database
 * record, never from logs.
 */
export async function sendOwnerNotification(enquiry: OwnerNotification): Promise<void> {
  const details = [
    enquiry.programme ? `programme ${enquiry.programme}` : null,
    enquiry.plan ? `plan ${enquiry.plan}` : null,
    enquiry.preferredTime ? `time ${enquiry.preferredTime}` : null,
    enquiry.dietInterest ? "asked about diet guidance" : null,
  ].filter(Boolean);
  console.info(`[enquiry] new ${enquiry.type} enquiry ${enquiry.id}${details.length ? ` (${details.join(", ")})` : ""}`);
}

/** Logs a failure by error name only: messages can quote submitted values. */
export function logEnquiryFailure(type: "trial" | "contact", error: unknown): void {
  const name = error instanceof Error ? error.name : "UnknownError";
  console.error(`[enquiry] could not save ${type} enquiry: ${name}`);
}
