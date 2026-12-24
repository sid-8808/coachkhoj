import { requireAdmin } from "@/lib/admin";
import { connectInstagram, disconnectInstagram } from "./actions";
import { inputCls, Label, SaveButton } from "../ui";

export const metadata = { title: "Instagram feed" };

type Status = { connected: boolean; token_set_at: string | null; token_refreshed_at: string | null; fetched_at: string | null; posts: number; last_error: string | null };
const when = (d: string | null) => (d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }) : "never");

export default async function InstagramAdmin({ searchParams }: PageProps<"/admin/instagram">) {
  const sp = await searchParams;
  const { sb } = await requireAdmin("content");
  const { data } = await sb.rpc("instagram_status");
  const s = data as Status | null;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-4xl font-semibold">Instagram feed</h1>
      <p className="mt-2 text-sm text-muted">
        Shows the latest 5 posts from @coachkhoj on the home page. Posts are fetched every hour, and the access token is renewed every week
        automatically. The token is stored in the database and is never shown again, here or anywhere else.
      </p>

      {sp.saved && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Connected. The first posts appear within about 10 minutes.</p>}
      {sp.removed && <p className="mt-4 rounded-xl bg-surface p-3 text-sm font-semibold">Disconnected. The section is hidden from the home page.</p>}
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl bg-brand-red/10 p-3 text-sm font-semibold text-brand-red">{sp.error}</p>}

      <dl className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-line p-4 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-muted">Status</dt>
          <dd className="font-semibold">{s?.connected ? "Connected" : "Not connected"}</dd>
        </div>
        <div>
          <dt className="text-muted">Posts on site</dt>
          <dd className="font-semibold">{s?.posts ?? 0}</dd>
        </div>
        <div>
          <dt className="text-muted">Last fetched</dt>
          <dd className="font-semibold">{when(s?.fetched_at ?? null)}</dd>
        </div>
        <div>
          <dt className="text-muted">Token renewed</dt>
          <dd className="font-semibold">{when(s?.token_refreshed_at ?? null)}</dd>
        </div>
      </dl>
      {s?.last_error && (
        <p className="mt-3 rounded-xl bg-brand-red/10 p-3 text-sm text-brand-red">
          <strong>Last problem:</strong> {s.last_error}
        </p>
      )}

      <form action={connectInstagram} className="mt-8 grid gap-4">
        <Label label={s?.connected ? "Replace the access token" : "Paste the access token"} hint="From the Meta app dashboard (steps below). It starts with IG…">
          <input name="token" type="password" autoComplete="off" spellCheck={false} required minLength={40} className={inputCls} />
        </Label>
        <div>
          <SaveButton>{s?.connected ? "Replace token" : "Connect Instagram"}</SaveButton>
        </div>
      </form>

      {s?.connected && (
        <form action={disconnectInstagram} className="mt-4">
          <button type="submit" className="text-sm font-semibold text-brand-red underline">
            Disconnect and hide the section
          </button>
        </form>
      )}

      <section className="mt-10 rounded-2xl bg-surface p-5 text-sm">
        <h2 className="font-semibold">How to get the token (one time, about 10 minutes)</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            Go to <a className="underline" href="https://developers.facebook.com/apps" target="_blank" rel="noopener">developers.facebook.com/apps</a>, sign in, and create an app.
            Choose the use case for managing messaging and content on Instagram.
          </li>
          <li>In the app, open <strong>Instagram → API setup with Instagram login</strong>.</li>
          <li>
            Under <strong>Generate access tokens</strong>, click <strong>Add account</strong> and sign in as @coachkhoj. If asked, accept the tester invite in Instagram
            (Settings → Website permissions → Apps and websites).
          </li>
          <li>Click <strong>Generate token</strong> next to @coachkhoj, tick the box to confirm, and copy the token.</li>
          <li>Paste it above and press <strong>Connect Instagram</strong>. Don&apos;t send the token to anyone, including by chat or email.</li>
        </ol>
        <p className="mt-3 text-muted">
          The token lasts 60 days and CoachKhoj renews it every week. If Instagram stops working (for example after a password change), generate a new token and replace it here.
        </p>
      </section>
    </div>
  );
}
