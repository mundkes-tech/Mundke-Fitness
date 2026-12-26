/**
 * Branding and contact config. Every component reads from here.
 * Empty strings hide the matching UI (contact rows, social links,
 * WhatsApp button, announcement bar).
 */

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export type OpeningDay =
  | { day: Weekday; open: string; close: string }
  | { day: Weekday; closed: true };

/**
 * An offer the gym owner controls from this file. Shown in the announcement
 * bar (when `announcement` is empty), the home offers section and, with
 * `appliesToPlan`, as a badge on that plan.
 */
export type Offer = {
  /** Stable id in kebab-case. "refer-a-friend" also turns on the referral section. */
  id: string;
  title: string;
  description: string;
  /** Short label for badges, e.g. on the matching plan. */
  badgeText: string;
  /** Plan slug from the database ("monthly", "quarterly", "annual"). */
  appliesToPlan?: string;
  ctaLabel: string;
  /** In-page link, e.g. "#contact". Defaults to the trial form (#trial). */
  ctaHref?: string;
  /** "YYYY-MM-DD", Asia/Kolkata. Shown from the start of this day. */
  startDate?: string;
  /** "YYYY-MM-DD", Asia/Kolkata. Shown until the end of this day, then hidden. */
  endDate?: string;
  enabled: boolean;
  /** Marks a demo offer: adds the "Sample offer" label. Set false for a real offer. */
  isSample?: boolean;
};

export type GymConfig = {
  name: string;
  tagline: string;
  description: string;
  location: {
    /** The only location shown anywhere. No street address, pin code or map. */
    text: string;
    directions: string;
  };
  contact: {
    /** Shown as typed, e.g. "+91 98765 43210". */
    phone: string;
    email: string;
    /** International format with country code, e.g. "+91 98765 43210". */
    whatsapp: string;
  };
  social: {
    instagram: string;
    facebook: string;
    youtube: string;
  };
  /** 24-hour "HH:mm" times. Example hours: replace with the real ones. */
  hours: OpeningDay[];
  /** True while the hours above are examples: the hours table then says so. Set false with the real hours. */
  hoursAreSample: boolean;
  demoNotice: string;
  /** Fixed announcement text. Leave empty to show the first active offer instead (or nothing). */
  announcement: string;
  /** Owner-controlled offers. See CLAUDE.md, "How the owner edits an offer". */
  offers: Offer[];
  /**
   * The gym's own payment, pause and cancellation terms, in plain words. Leave
   * empty until the owner provides them: the plans page then says
   * "Details are shared when we call." Never invent terms here.
   */
  membershipTerms: string;
  healthNote: string;
  /** The /diet page (sample meal ideas). See CLAUDE.md, "Diet content". */
  diet: {
    /**
     * The diet guidance service block on /diet, the trial form's diet checkbox
     * and the "Diet guidance" row on /plans. Set `enabled: false` to hide all
     * three. Never claim that a dietitian or nutritionist works at the gym.
     */
    consultation: {
      enabled: boolean;
      title: string;
      description: string;
      /** true shows the "Sample service" label. */
      isSample: boolean;
    };
  };
};

export const gym: GymConfig = {
  name: "MyFitness",
  tagline: "Strength and conditioning in Surat, Gujarat.",
  description:
    "MyFitness is a strength and conditioning gym in Surat, Gujarat. Gym floor, group classes and a beginner programme.",
  location: {
    text: "Surat, Gujarat",
    directions: "Visit us in Surat, Gujarat. Call or message us for directions.",
  },
  contact: {
    phone: "",
    email: "",
    whatsapp: "",
  },
  social: {
    instagram: "",
    facebook: "",
    youtube: "",
  },
  hours: [
    { day: "Mon", open: "05:30", close: "22:00" },
    { day: "Tue", open: "05:30", close: "22:00" },
    { day: "Wed", open: "05:30", close: "22:00" },
    { day: "Thu", open: "05:30", close: "22:00" },
    { day: "Fri", open: "05:30", close: "22:00" },
    { day: "Sat", open: "06:00", close: "21:00" },
    { day: "Sun", open: "07:00", close: "12:00" },
  ],
  hoursAreSample: true,
  demoNotice: "Demo website. Plans, prices and offers are samples.",
  announcement: "",
  /* SAMPLE offers for the demo site. Replace with the gym's real offers. */
  offers: [
    {
      id: "joining-offer",
      title: "Joining offer",
      description: "Admission fee waived on the annual plan (sample offer).",
      badgeText: "Admission fee waived",
      appliesToPlan: "annual",
      ctaLabel: "Ask about this offer",
      enabled: true,
      isSample: true,
    },
    {
      id: "refer-a-friend",
      title: "Refer a friend",
      description: "Bring a friend who wants to start training. Reward set by the gym (sample).",
      badgeText: "Referral reward",
      ctaLabel: "Book a free trial",
      enabled: true,
      isSample: true,
    },
    {
      id: "student-offer",
      title: "Student offer",
      description: "Student pricing on request (sample).",
      badgeText: "Students",
      ctaLabel: "Ask about student pricing",
      ctaHref: "#contact",
      enabled: true,
      isSample: true,
    },
  ],
  membershipTerms: "",
  healthNote:
    "General information only, not medical advice. Check with a doctor before starting a new programme.",
  diet: {
    /* SAMPLE service for the demo site. Replace with the gym's real offer, or disable it. */
    consultation: {
      enabled: true,
      title: "Diet guidance",
      description: "Diet guidance (sample service). Details are shared when we call.",
      isSample: true,
    },
  },
};

export type ContactLink = {
  kind: "phone" | "email" | "whatsapp";
  label: string;
  value: string;
  href: string;
};

/** Contact rows that are actually configured, in display order. */
export function getContactLinks(): ContactLink[] {
  const { phone, email, whatsapp } = gym.contact;
  const links: ContactLink[] = [];
  if (phone) {
    links.push({ kind: "phone", label: "Call", value: phone, href: phoneHref(phone) });
  }
  if (whatsapp) {
    links.push({ kind: "whatsapp", label: "WhatsApp", value: whatsapp, href: whatsappHref(whatsapp) });
  }
  if (email) {
    links.push({ kind: "email", label: "Email", value: email, href: `mailto:${email}` });
  }
  return links;
}

/** wa.me link; `message` pre-fills the chat (the visitor still presses send). */
export function whatsappHref(number: string, message?: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

const socialLabels: Record<keyof GymConfig["social"], string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
};

/** Social profiles that are configured. */
export function getSocialLinks(): { label: string; href: string }[] {
  return (Object.keys(socialLabels) as (keyof GymConfig["social"])[])
    .filter((key) => gym.social[key])
    .map((key) => ({ label: socialLabels[key], href: gym.social[key] }));
}

/** "05:30" -> "5:30 am" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Groups consecutive days with identical hours: "Mon to Fri" / "5:30 am to 10:00 pm". */
export function getHoursSummary(): { days: string; time: string }[] {
  const rows: { first: Weekday; last: Weekday; time: string }[] = [];
  for (const entry of gym.hours) {
    const time = "closed" in entry ? "Closed" : `${formatTime(entry.open)} to ${formatTime(entry.close)}`;
    const previous = rows.at(-1);
    if (previous && previous.time === time) {
      previous.last = entry.day;
    } else {
      rows.push({ first: entry.day, last: entry.day, time });
    }
  }
  return rows.map((row) => ({
    days: row.first === row.last ? row.first : `${row.first} to ${row.last}`,
    time: row.time,
  }));
}
