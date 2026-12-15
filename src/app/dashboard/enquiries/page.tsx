import Link from "next/link";
import { redirect } from "next/navigation";
import { setEnquiryStatus } from "../actions";
import { EmptyState } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";

type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  athlete_age: number | null;
  message: string;
  status: "new" | "replied" | "closed";
  created_at: string;
};

export default async function EnquiriesPage() {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard/enquiries");

  const { data: coach } = await sb.from("coaches").select("id").eq("user_id", auth.user.id).maybeSingle();
  if (!coach) {
    return (
      <EmptyState title="Create your profile first">
        <Link href="/dashboard" className="underline">
          Set up your coach profile
        </Link>{" "}
        to start receiving enquiries.
      </EmptyState>
    );
  }

  const { data } = await sb
    .from("enquiries")
    .select("id,name,email,phone,athlete_age,message,status,created_at")
    .eq("coach_id", coach.id)
    .order("created_at", { ascending: false })
    .limit(200);
  const enquiries = (data as Enquiry[]) ?? [];

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Enquiries</h1>
      <p className="mt-1 text-muted">Reply by email or phone. Mark each one so you know where you stand.</p>
      <div className="mt-8 grid gap-4">
        {enquiries.length === 0 && <EmptyState title="No enquiries yet">Share your profile link to get your first one.</EmptyState>}
        {enquiries.map((e) => (
          <article key={e.id} className={`rounded-2xl border p-5 ${e.status === "new" ? "border-gold bg-gold-soft/40" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {e.name}
                  {e.athlete_age ? <span className="font-normal text-muted"> · athlete age {e.athlete_age}</span> : null}
                </p>
                <p className="text-sm text-muted">
                  <a className="underline" href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your enquiry on CoachKhoj")}`}>
                    {e.email}
                  </a>
                  {e.phone && (
                    <>
                      {" · "}
                      <a className="underline" href={`tel:${e.phone}`}>
                        {e.phone}
                      </a>
                    </>
                  )}
                  {" · "}
                  {new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize">{e.status}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm">{e.message}</p>
            <div className="mt-4 flex gap-2">
              {(["replied", "closed", "new"] as const)
                .filter((s) => s !== e.status)
                .map((s) => (
                  <form key={s} action={setEnquiryStatus}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className="rounded-xl border border-line bg-white px-3 py-1.5 text-xs font-semibold hover:border-ink">
                      Mark {s}
                    </button>
                  </form>
                ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
