import { NextResponse } from "next/server";
import { getAccess } from "@/lib/access";
import { PIPELINES, STAGE_LABELS, type CrmContact } from "@/lib/crm";

// Full CRM access only: volunteers can't download contact lists.
export async function GET() {
  const a = await getAccess();
  if (!a || !a.modules.has("crm")) return new NextResponse("Not allowed", { status: 403 });
  const rows: CrmContact[] = [];
  for (let from = 0; ; from += 1000) {
    const { data } = await a.sb.from("crm_contacts").select("*").order("created_at").range(from, from + 999);
    rows.push(...((data ?? []) as CrmContact[]));
    if (!data || data.length < 1000) break;
  }
  const cols = ["pipeline", "stage", "kind", "name", "organisation", "role_title", "email", "phone", "city", "sport", "website", "source", "tags", "next_follow_up", "value_inr", "notes", "created_at", "last_activity_at"] as const;
  // Prefix cells that a spreadsheet would treat as formulas.
  const cell = (v: unknown) => {
    let s = Array.isArray(v) ? v.join(", ") : v == null ? "" : String(v);
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = [cols.join(",")].concat(
    rows.map((r) => cols.map((k) => cell(k === "pipeline" ? PIPELINES[r.pipeline].label : k === "stage" ? (STAGE_LABELS[r.stage] ?? r.stage) : r[k])).join(",")),
  );
  return new NextResponse("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="coachkhoj-crm-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
