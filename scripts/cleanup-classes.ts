/**
 * ONE-OFF CLEANUP (npm run cleanup:classes)
 *
 * The site no longer has a timetable or class scheduling. This script drops the
 * old "classsessions" collection left in a development database by earlier
 * seeds. It:
 *   - prints the database name and what it will delete, then asks you to type
 *     a confirmation phrase (anything else cancels);
 *   - refuses to run when NODE_ENV or VERCEL_ENV is "production", or when
 *     ALLOW_INDEXING is "true" (the live site's setting);
 *   - drops only that one collection and never touches any other.
 * Safe to run again: it exits when the collection is already gone.
 */
import { createInterface } from "node:readline";
import { config } from "dotenv";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/db";

config({ path: [".env.local", ".env"], quiet: true });

const COLLECTION = "classsessions";
const CONFIRMATION = `delete ${COLLECTION}`;

function refuseInProduction() {
  const reasons = [
    process.env.NODE_ENV === "production" && "NODE_ENV is production",
    process.env.VERCEL_ENV === "production" && "VERCEL_ENV is production",
    process.env.ALLOW_INDEXING === "true" && "ALLOW_INDEXING is true (live site setting)",
  ].filter(Boolean);
  if (reasons.length > 0) {
    throw new Error(`Refusing to run against production: ${reasons.join(", ")}. Nothing deleted.`);
  }
}

/** Resolves with the typed line, or null if input ends first (treated as cancel). */
function ask(question: string): Promise<string | null> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    let answered = false;
    rl.once("line", (line) => {
      answered = true;
      rl.close();
      resolve(line.trim());
    });
    rl.once("close", () => {
      if (!answered) resolve(null);
    });
    process.stdout.write(question);
  });
}

async function main() {
  refuseInProduction();

  await connectToDatabase();
  const db = mongoose.connection.db;
  if (!db) throw new Error("No database handle after connecting. Nothing deleted.");

  const names = (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name).sort();
  console.log(`Database: ${db.databaseName}`);
  console.log(`Collections: ${names.join(", ") || "(none)"}`);

  if (!names.includes(COLLECTION)) {
    console.log(`No "${COLLECTION}" collection. Nothing to delete.`);
    return;
  }

  const count = await db.collection(COLLECTION).countDocuments();
  const others = names.filter((name) => name !== COLLECTION);
  console.log("");
  console.log(`This will DROP the collection "${COLLECTION}" (${count} documents) from "${db.databaseName}".`);
  console.log(`These collections will not be touched: ${others.join(", ") || "(none)"}`);
  console.log("");

  const answer = await ask(`Type "${CONFIRMATION}" to continue, anything else cancels: `);
  if (answer !== CONFIRMATION) {
    console.log(answer === null ? "\nNo input. Cancelled, nothing deleted." : "Cancelled, nothing deleted.");
    return;
  }

  await db.dropCollection(COLLECTION);
  const after = (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name).sort();
  console.log(`Dropped "${COLLECTION}". Collections now: ${after.join(", ") || "(none)"}`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
