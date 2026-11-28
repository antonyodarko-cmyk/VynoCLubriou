import { ImageResponse } from "next/og";
import { site } from "../lib/config";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    (<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#D1122B", color: "#fff" }}>
      <div style={{ fontSize: 96, fontWeight: 800 }}>{site.name}</div>
      <div style={{ fontSize: 44, marginTop: 20 }}>{site.tagline}</div>
    </div>), size);
}
