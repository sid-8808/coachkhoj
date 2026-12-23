import Link from "next/link";
import { redirect } from "next/navigation";
import { setEnquiryStatus } from "../actions";
import { EmptyState } from "@/components/ui";
import { userClient } from "@/lib/supabase/clients";

export const metadata = { title: "Enquiries" };

type Status = "new" | "replied" | "closed";
type Enquiry = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  athlete_age: number | null;
  message: string;
  status: Status;
  created_at: string;
};

const TABS: [Status | "all", string][] = [
  ["all", "All"],
  ["new", "New"],
  ["replied", "Replied"],
  ["closed", "Closed"],
];

/** Indian numbers without a country code get +91 so WhatsApp opens the right chat. */
function waNumber(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 10) return `91${d}`;
  if (d.length === 11 && d.startsWith("0")) return `91${d.slice(1)}`;
  return d;
}

export default async function EnquiriesPage({ searchParams }: PageProps<"/[lang]/dashboard/enquiries">) {
  const sb = await userClient();
  if (!sb) redirect("/");
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) redirect("/login?next=/dashboard/enquiries");
  const sp = await searchParams;
  const tab = (["new", "replied", "closed"].includes(String(sp.status)) ? sp.status : "all") as Status | "all";

  const { data: coach } = await sb.from("coaches").select("id,full_name,sport:sports(name)").eq("user_id", auth.user.id).maybeSingle();
  if (!coach) {
    return (
      <EmptyState title="Create your profile first">
        <Link href="/dashboard/profile" className="underline">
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
  const all = (data as Enquiry[]) ?? [];
  const count = (s: Status | "all") => (s === "all" ? all.length : all.filter((e) => e.status === s).length);
  const shown = tab === "all" ? all : all.filter((e) => e.status === tab);
  const first = coach.full_name.split(" ")[0];
  const sport = ((coach.sport as unknown as { name: string } | null)?.name ?? "").toLowerCase();

  const replyText = (e: Enquiry) =>
    `Hi ${e.name.split(" ")[0]}, this is ${first}. Thanks for your enquiry on CoachKhoj${sport ? ` about ${sport} coaching` : ""}. `;

  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Enquiries</h1>
      <p className="mt-1 text-muted">
        Parents who contacted you through your profile. Reply by email, WhatsApp or phone, then mark it so you know where you stand.
      </p>

      <nav aria-label="Filter enquiries" className="mt-6 flex flex-wrap gap-2 text-sm">
        {TABS.map(([k, l]) => (
          <Link
            key={k}
            href={k === "all" ? "/dashboard/enquiries" : `/dashboard/enquiries?status=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={`rounded-full border px-3.5 py-1.5 font-semibold ${tab === k ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {l} <span className={tab === k ? "text-white/70" : "text-muted"}>{count(k)}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid gap-4">
        {shown.length === 0 && (
          <EmptyState title={tab === "all" ? "No enquiries yet" : `No ${tab} enquiries`}>
            {tab === "all" ? "Share your profile link on WhatsApp to get your first one." : "Nothing here right now."}
          </EmptyState>
        )}
        {shown.map((e) => (
          <article key={e.id} className={`rounded-2xl border p-5 ${e.status === "new" ? "border-gold bg-gold-soft/40" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {e.name}
                  {e.athlete_age ? <span className="font-normal text-muted"> · athlete age {e.athlete_age}</span> : null}
                </p>
                <p className="text-sm text-muted">
                  {new Date(e.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${e.status === "new" ? "bg-gold" : "border border-line bg-white"}`}
              >
                {e.status}
              </span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm">{e.message}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${e.email}?subject=${encodeURIComponent("Re: your enquiry on CoachKhoj")}&body=${encodeURIComponent(replyText(e))}`}
                className="rounded-xl bg-ink px-3.5 py-2 text-xs font-semibold text-white"
              >
                Reply by email
              </a>
              {e.phone && (
                <>
                  <a
                    href={`https://wa.me/${waNumber(e.phone)}?text=${encodeURIComponent(replyText(e))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-gold px-3.5 py-2 text-xs font-semibold text-ink hover:bg-gold-deep"
                  >
                    WhatsApp
                  </a>
                  <a href={`tel:${e.phone}`} className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-semibold hover:border-ink">
                    Call {e.phone}
                  </a>
                </>
              )}
              <span className="mx-1 hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />
              {(["replied", "closed", "new"] as const)
                .filter((s) => s !== e.status)
                .map((s) => (
                  <form key={s} action={setEnquiryStatus}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="status" value={s} />
                    <button className="rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold hover:border-ink">
                      {s === "new" ? "Mark as new" : `Mark ${s}`}
                    </button>
                  </form>
                ))}
            </div>
            <p className="mt-3 text-xs text-muted">{e.email}</p>
          </article>
        ))}
      </div>
      <p className="mt-8 text-xs text-muted">
        Enquiries are kept for 24 months, then deleted automatically. Use these details only to reply about coaching.
      </p>
    </div>
  );
}
