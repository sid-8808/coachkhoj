import { NextResponse } from "next/server";
import { userClient } from "@/lib/supabase/clients";

/** Right to access: everything we hold about the signed-in user, as JSON. */
export async function GET() {
  const sb = await userClient();
  if (!sb) return NextResponse.json({ error: "Not available" }, { status: 503 });
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Sign in first" }, { status: 401 });

  const { data: coach } = await sb.from("coaches").select("*").eq("user_id", auth.user.id).maybeSingle();
  const [priv, enquiries, consents] = await Promise.all([
    coach ? sb.from("coach_private").select("*").eq("coach_id", coach.id).maybeSingle() : Promise.resolve({ data: null }),
    coach ? sb.from("enquiries").select("*").eq("coach_id", coach.id) : Promise.resolve({ data: [] }),
    sb.from("consent_log").select("purpose,granted,notice_version,created_at").order("created_at"),
  ]);
  const { data: completions } = await sb
    .from("course_completions")
    .select("completed_on,status,review_note,created_at,reviewed_at,proof_path,course:learning_resources(title,provider)");

  const body = {
    exported_at: new Date().toISOString(),
    account: { id: auth.user.id, email: auth.user.email, created_at: auth.user.created_at, last_sign_in_at: auth.user.last_sign_in_at },
    coach_profile: coach ? { ...coach, search: undefined } : null,
    private_contact: priv.data,
    enquiries_received: enquiries.data,
    consent_history: consents.data,
    course_completions: completions,
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="coachkhoj-my-data.json"',
      "Cache-Control": "no-store",
    },
  });
}
