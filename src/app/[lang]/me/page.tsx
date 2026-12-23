import Link from "next/link";
import { redirect } from "next/navigation";
import { CoachTile, EmptyState } from "@/components/ui";
import { requireModule } from "@/lib/access";
import type { CoachCard } from "@/lib/data";

export const metadata = { title: "Saved coaches" };

export default async function Saved() {
  const a = await requireModule("visitor_saved", "/me");
  if (!a) redirect("/login");
  const { data } = await a.sb.rpc("my_saved_coaches");
  const coaches = (data as CoachCard[] | null) ?? [];
  return (
    <div>
      <h1 className="font-display text-4xl font-semibold">Saved coaches</h1>
      <p className="mt-1 text-muted">Tap the heart on any coach&apos;s profile to keep them here.</p>
      {coaches.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {coaches.map((c) => (
            <li key={c.id}>
              <CoachTile coach={c} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState title="No saved coaches yet">
            <Link href="/coaches" className="underline">
              Find a coach
            </Link>{" "}
            and save the ones you like.
          </EmptyState>
        </div>
      )}
    </div>
  );
}
