import type { MetadataRoute } from "next";
import { brand } from "@/lib/brand";
import { gym } from "@/lib/gym";
import { SITE_DESCRIPTION } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${gym.name}, ${gym.location.text}`,
    short_name: gym.name,
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: brand.surfaceDark,
    theme_color: brand.surfaceDark,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
