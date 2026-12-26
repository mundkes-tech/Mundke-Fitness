import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the saffron M from app/icon.svg on deep green, with iOS-safe padding. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: brand.surfaceDark }}>
        <svg width="120" height="120" viewBox="0 0 64 64">
          <path d="M12 50V14h9l11 17 11-17h9v36h-9V30L32 45 21 30v20z" fill={brand.accent} />
        </svg>
      </div>
    ),
    size,
  );
}
