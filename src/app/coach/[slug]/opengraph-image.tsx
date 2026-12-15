import { ImageResponse } from "next/og";
import { getCoach } from "@/lib/data";

export const alt = "Coach profile on CoachKhoj";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await getCoach(slug);
  const name = c?.full_name ?? "CoachKhoj";
  const line = c ? `${c.sport?.name ?? "Sports"} coach${c.city ? ` · ${c.city.name}` : ""}` : "Find a sports coach near you";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FFFFFF", padding: 72 }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700, color: "#1A1A1A" }}>
          COACH<span style={{ color: "#CC2B1A" }}>KHOJ</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, color: "#1A1A1A", lineHeight: 1.05 }}>{name}</div>
          <div style={{ fontSize: 40, color: "#5F5F5F", marginTop: 16 }}>{line}</div>
          {c?.verified ? (
            <div style={{ display: "flex", marginTop: 24, fontSize: 28, background: "#FFF6D6", padding: "8px 20px", borderRadius: 999, alignSelf: "flex-start" }}>
              ✓ Verified coach
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", height: 14, background: "#F5B800", borderRadius: 7 }} />
      </div>
    ),
    size,
  );
}
