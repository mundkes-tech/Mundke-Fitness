/** Site-wide settings read from environment variables (names only, see .env.example). */

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** Search engines may index the site only when ALLOW_INDEXING is exactly "true". */
export const allowIndexing = process.env.ALLOW_INDEXING === "true";
