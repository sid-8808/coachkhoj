import { ImageResponse } from "next/og";

export const alt = "CoachKhoj: find a sports coach near you";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", background: "#FFF6D6", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 96, fontWeight: 800, color: "#1A1A1A" }}>
          COACH<span style={{ color: "#CC2B1A" }}>KHOJ</span>
        </div>
        <div style={{ fontSize: 46, color: "#1A1A1A", marginTop: 24 }}>Find the right sports coach, near you.</div>
        <div style={{ fontSize: 30, color: "#5F5F5F", marginTop: 16 }}>Free · Non-profit · No commission</div>
      </div>
    ),
    size,
  );
}
