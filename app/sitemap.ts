import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** The site is one page: one URL. Sections are anchors on it, not separate pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", siteUrl).toString() }];
}
