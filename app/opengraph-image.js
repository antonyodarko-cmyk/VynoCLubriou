import { ImageResponse } from "next/og";
import { site } from "../lib/config";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", background: "#000", color: "#fff" }}>
      <div style={{ fontSize: 150, fontWeight: 800, letterSpacing: 10 }}>{site.name.toUpperCase()}</div>
      <div style={{ fontSize: 44, marginTop: 24, color: "#bbb" }}>{site.tagline}</div>
    </div>), size);
}
