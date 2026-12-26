import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";
import { gym } from "@/lib/gym";

export const alt = `${gym.name}: strength and conditioning gym in ${gym.location.text}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const display = readFile(join(process.cwd(), "assets/fonts/BarlowCondensed-Bold.ttf"));

/** What the one page holds, in scroll order (no numbers, no claims). */
const SECTIONS = ["Programmes", "Plan finder", "Meal ideas", "Free trial"];

/**
 * Share image in the one-page look: deep green with a green-only gradient,
 * a 12 degree saffron slab (saffron to deep saffron), the wordmark and a
 * glass-style panel listing the sections. Generated at build time.
 */
export default async function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${brand.panelDark} 0%, ${brand.surfaceDark} 45%, ${brand.surfaceDarkAlt} 100%)`,
          color: brand.onDark,
          fontFamily: "Barlow Condensed",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -120,
            top: -80,
            width: 520,
            height: 820,
            transform: "rotate(12deg)",
            background: `linear-gradient(180deg, ${brand.accent} 0%, ${brand.accentDeep} 100%)`,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: "100%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 3, color: brand.mutedOnDark, textTransform: "uppercase" }}>
            {gym.location.text}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 200, lineHeight: 0.85, textTransform: "uppercase" }}>{gym.name}</div>
              <div style={{ display: "flex", marginTop: 28, fontSize: 44, textTransform: "uppercase", letterSpacing: 1 }}>
                Train hard. Train smart.
              </div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "28px 34px",
                borderRadius: 24,
                border: `1px solid ${brand.onDark}33`,
                background: `${brand.surfaceDark}d9`,
              }}
            >
              <div style={{ display: "flex", width: 72, height: 8, borderRadius: 4, background: brand.accent, marginBottom: 18 }} />
              {SECTIONS.map((label) => (
                <div key={label} style={{ display: "flex", fontSize: 38, lineHeight: 1.25, textTransform: "uppercase" }}>
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Barlow Condensed", data: await display, weight: 700, style: "normal" }],
    },
  );
}
