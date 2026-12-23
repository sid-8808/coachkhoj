import { ImageResponse } from "next/og";
import QRCode from "qrcode";
import { getCoach, getCoachOrgs } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

// Shareable profile card: ?format=story (1080×1920, WhatsApp status / Instagram story) or square (1080×1080, posts).
export const revalidate = 3600;

const GOLD = "#F5B800";
const INK = "#1A1A1A";

async function photoData(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await fetch(url, { cache: "force-cache" });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/image\/(jpeg|png|gif)/.test(type)) return null; // the renderer can't read webp/avif
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 3_000_000) return null;
    return `data:${type};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(req: Request, ctx: RouteContext<"/[lang]/coach/[slug]/card">) {
  const { slug } = await ctx.params;
  const c = await getCoach(slug);
  if (!c) return new Response("Not found", { status: 404 });
  const story = new URL(req.url).searchParams.get("format") !== "square";
  const W = 1080;
  const H = story ? 1920 : 1080;

  // Point the QR at the host serving this card, so it works before and after the coachkhoj.com switch.
  const origin = new URL(req.url).origin;
  const url = /localhost|127\.0\.0\.1/.test(origin) ? absoluteUrl(`/coach/${c.slug}`) : `${origin}/coach/${c.slug}`;
  const [qr, photo, orgs] = await Promise.all([
    QRCode.toDataURL(url, { margin: 1, width: story ? 360 : 260, color: { dark: INK, light: "#FFFFFF" } }),
    photoData(c.photo_url),
    getCoachOrgs(c.id),
  ]);

  const place = c.city ? `${c.area ? `${c.area}, ` : ""}${c.city.name}` : null;
  const highlights = [
    ...c.achievements.slice(0, 3).map((a) => a.title),
    ...(c.achievements.length === 0 ? c.certifications.slice(0, 2).map((x) => x.title) : []),
  ]
    .map((t) => (t.length > 70 ? `${t.slice(0, 67)}…` : t))
    .slice(0, 3);
  const where = orgs[0]?.name ?? c.academies?.[0]?.name ?? null;
  const initials = c.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  const P = story ? 260 : 220; // photo size

  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", flexDirection: "column", background: INK, color: "#fff", padding: story ? 90 : 70, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 800, letterSpacing: 1 }}>
            COACH<span style={{ color: "#CC2B1A" }}>KHOJ</span>
          </div>
          {c.verified ? (
            <div style={{ display: "flex", background: GOLD, color: INK, fontSize: 28, fontWeight: 700, padding: "10px 22px", borderRadius: 999 }}>✓ Verified coach</div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: story ? "column" : "row", alignItems: story ? "flex-start" : "center", marginTop: story ? 110 : 70, gap: 44 }}>
          <div style={{ display: "flex", width: P, height: P, borderRadius: P, overflow: "hidden", border: `8px solid ${GOLD}`, background: "#333", alignItems: "center", justifyContent: "center", fontSize: P / 3, fontWeight: 700 }}>
            {photo ? <img src={photo} width={P} height={P} style={{ objectFit: "cover" }} alt="" /> : initials}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", color: GOLD, fontSize: 34, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" }}>
              {c.sport?.name ?? "Sports"} coach
            </div>
            <div style={{ display: "flex", fontSize: story ? 92 : 76, fontWeight: 800, lineHeight: 1.05, marginTop: 12 }}>{c.full_name}</div>
            {place ? <div style={{ display: "flex", fontSize: 36, color: "#CFCFCF", marginTop: 14 }}>{place}</div> : null}
            {where ? <div style={{ display: "flex", fontSize: 32, color: "#CFCFCF", marginTop: 8 }}>{where}</div> : null}
          </div>
        </div>

        {highlights.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: story ? 90 : 50, gap: 20 }}>
            {highlights.map((h) => (
              <div key={h} style={{ display: "flex", alignItems: "flex-start", fontSize: story ? 38 : 32, lineHeight: 1.3 }}>
                <div style={{ display: "flex", width: 18, height: 18, borderRadius: 18, background: GOLD, marginTop: 16, marginRight: 22, flexShrink: 0 }} />
                <div style={{ display: "flex", flex: 1 }}>{h}</div>
              </div>
            ))}
          </div>
        ) : null}

        <div style={{ display: "flex", flex: 1 }} />

        <div style={{ display: "flex", alignItems: "center", gap: 40, background: "#fff", color: INK, borderRadius: 36, padding: story ? 40 : 30 }}>
          <img src={qr} width={story ? 260 : 190} height={story ? 260 : 190} alt="" />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", fontSize: story ? 44 : 36, fontWeight: 800 }}>Train with me</div>
            <div style={{ display: "flex", fontSize: story ? 30 : 26, color: "#5F5F5F", marginTop: 10 }}>
              Scan to see my profile and send an enquiry. Free on CoachKhoj.
            </div>
            <div style={{ display: "flex", fontSize: 24, color: "#5F5F5F", marginTop: 14 }}>{url.replace(/^https?:\/\//, "")}</div>
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { "Cache-Control": "public, max-age=3600", "Content-Disposition": `inline; filename="${c.slug}-coachkhoj-${story ? "story" : "square"}.png"` },
    },
  );
}
