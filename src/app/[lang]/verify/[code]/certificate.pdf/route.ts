import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { tierInfo } from "@/lib/badges";
import { verifyBadge } from "@/lib/data";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const INK = rgb(0.102, 0.102, 0.102);
const MUTED = rgb(0.37, 0.37, 0.37);
const GOLD = rgb(0.96, 0.72, 0);
const LINE = rgb(0.92, 0.92, 0.92);

// Standard PDF fonts only cover basic Latin; replace anything else so the file never fails to build.
const safe = (s: string) => s.normalize("NFKD").replace(/[^\x20-\x7E]/g, "");

export async function GET(req: Request, ctx: RouteContext<"/[lang]/verify/[code]/certificate.pdf">) {
  const { code } = await ctx.params;
  const v = await verifyBadge(code);
  if (!v || !v.learning_badge) return new Response("Not found", { status: 404 });
  const info = tierInfo(v.learning_badge);

  const pdf = await PDFDocument.create();
  pdf.setTitle(`${info.label}: ${safe(v.full_name)}`);
  pdf.setAuthor(SITE.name);
  const page = pdf.addPage([842, 595]); // A4 landscape
  const { width: W, height: H } = page.getSize();
  const serif = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  page.drawRectangle({ x: 24, y: 24, width: W - 48, height: H - 48, borderColor: LINE, borderWidth: 2 });
  page.drawRectangle({ x: 24, y: H - 32, width: W - 48, height: 8, color: GOLD });

  try {
    const logo = await fetch(new URL("/logo.png", req.url)).then((r) => (r.ok ? r.arrayBuffer() : null));
    if (logo) {
      const img = await pdf.embedPng(logo);
      page.drawImage(img, { x: W / 2 - 32, y: H - 120, width: 64, height: 64 });
    }
  } catch {
    /* logo is decorative */
  }

  const center = (text: string, y: number, font = sans, size = 12, color = INK) => {
    const t = safe(text);
    page.drawText(t, { x: (W - font.widthOfTextAtSize(t, size)) / 2, y, size, font, color });
  };

  center("CERTIFICATE OF CONTINUED LEARNING", H - 150, sansBold, 11, MUTED);
  center("This recognises that", H - 195, sans, 13, MUTED);
  center(v.full_name, H - 245, serif, 40);
  center(`${v.sport_name} coach`, H - 272, sans, 13, MUTED);
  center(`has earned the CoachKhoj ${info.label} badge`, H - 315, sansBold, 18);
  center(`by completing ${v.learning_courses} free courses from world sports bodies, each checked by a CoachKhoj reviewer.`, H - 342, sans, 12, MUTED);

  const titles = v.courses.map((c) => safe(c.title));
  const shown = titles.slice(0, 4).join("  |  ") + (titles.length > 4 ? `  |  +${titles.length - 4} more` : "");
  center(shown, H - 372, sans, 9, MUTED);

  const date = v.learning_badge_at ? new Date(v.learning_badge_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
  page.drawLine({ start: { x: 120, y: 120 }, end: { x: 320, y: 120 }, thickness: 1, color: LINE });
  page.drawText(safe(date), { x: 120, y: 102, size: 11, font: sansBold, color: INK });
  page.drawText("Badge date", { x: 120, y: 88, size: 9, font: sans, color: MUTED });

  const check = new URL(`/verify/${code}`, req.url).toString();
  page.drawLine({ start: { x: W - 420, y: 120 }, end: { x: W - 120, y: 120 }, thickness: 1, color: LINE });
  page.drawText("Check this certificate at", { x: W - 420, y: 102, size: 9, font: sans, color: MUTED });
  page.drawText(safe(check), { x: W - 420, y: 88, size: 8, font: sans, color: INK });

  center(
    "Recognition of continued learning, not a coaching qualification or licence. Course certificates are issued by the course providers.",
    52,
    sans,
    8,
    MUTED,
  );

  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="coachkhoj-${v.learning_badge}-learner-${v.slug}.pdf"`,
      "Cache-Control": "private, max-age=300",
    },
  });
}
