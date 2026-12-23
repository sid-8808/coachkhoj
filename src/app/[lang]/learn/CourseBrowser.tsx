"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { EmptyState } from "@/components/ui";
import { SportPhoto } from "@/components/SportPhoto";
import type { LearningResource, LearningTopic } from "@/lib/data";

const TOPICS: { key: LearningTopic | "all"; label: string; intro?: string }[] = [
  { key: "all", label: "All courses" },
  { key: "general", label: "Coaching skills", intro: "How to plan sessions and coach young athletes well." },
  { key: "safety", label: "Safety & welfare", intro: "Concussion, safeguarding children and anti-doping. Every coach should have these." },
  { key: "sport", label: "Sport-specific", intro: "Entry courses from international federations." },
];

const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function CourseCard({ r }: { r: LearningResource }) {
  return (
    <li className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      {r.sport && (
        <div className="relative h-28 border-b border-line">
          <SportPhoto sport={r.sport.slug} sizes="(min-width: 1024px) 360px, 100vw" credit={false} />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {r.sport ? r.sport.name : TOPICS.find((t) => t.key === r.topic)?.label}
        </p>
        <h3 className="mt-1 font-display text-xl font-semibold leading-tight">{r.title}</h3>
        <p className="mt-1 text-xs text-muted">{r.provider}</p>
        <p className="mt-3 text-sm text-ink/80">{r.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5 text-xs">
          <li className="rounded-full border border-ink px-2 py-0.5 font-semibold">{r.certificate}</li>
          {r.duration && <li className="rounded-full bg-surface px-2 py-0.5">{r.duration}</li>}
          <li className="rounded-full bg-surface px-2 py-0.5">{r.languages.join(", ")}</li>
          {r.audience_note && <li className="rounded-full bg-surface px-2 py-0.5">{r.audience_note}</li>}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <span className="text-[11px] text-muted">Link checked {fmtDate(r.last_checked)}</span>
          <a
            href={r.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink hover:brightness-95"
          >
            Go to course ↗
          </a>
        </div>
      </div>
    </li>
  );
}


type Topic = LearningTopic | "all";
const isTopic = (t: string | null): t is Topic => !!t && TOPICS.some((x) => x.key === t);

function Browser({ all, languages, initialTopic, initialLang }: { all: LearningResource[]; languages: string[]; initialTopic: Topic; initialLang: string }) {
  const [topic, setTopic] = useState<Topic>(initialTopic);
  const [lang, setLang] = useState(initialLang);

  // Filter in the browser; keep the address bar in step so a filtered view can be shared, without reloading.
  const update = (t: Topic, l: string) => {
    setTopic(t);
    setLang(l);
    const q = new URLSearchParams();
    if (t !== "all") q.set("topic", t);
    if (l) q.set("lang", l);
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `/learn?${qs}` : "/learn");
  };

  const list = all.filter((r) => (topic === "all" || r.topic === topic) && (!lang || r.languages.includes(lang)));
  const current = TOPICS.find((t) => t.key === topic);

  return (
    <>
      <div role="group" aria-label="Course topics" className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t.key}
            type="button"
            aria-pressed={t.key === topic}
            onClick={() => update(t.key, lang)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${t.key === topic ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Language" className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Language:</span>
        {["", ...languages].map((l) => (
          <button
            key={l || "any"}
            type="button"
            aria-pressed={l === lang}
            onClick={() => update(topic, l)}
            className={`rounded-full px-3 py-1 ${l === lang ? "bg-surface font-semibold text-ink underline" : "text-muted hover:text-ink"}`}
          >
            {l || "Any"}
          </button>
        ))}
      </div>

      {current?.intro && <p className="mt-6 text-muted">{current.intro}</p>}

      <div className="mt-6" aria-live="polite">
        {list.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((r) => (
              <CourseCard key={r.id} r={r} />
            ))}
          </ul>
        ) : (
          <EmptyState title="No courses match yet">
            Try another topic or language.{lang === "Hindi" ? " Free Hindi courses with certificates are rare; tell us if you find one." : ""}
          </EmptyState>
        )}
      </div>
    </>
  );
}

/** Reads ?topic= and ?lang= once for the starting view (keeps shared links working). */
export function CourseBrowser({ all, languages }: { all: LearningResource[]; languages: string[] }) {
  const sp = useSearchParams();
  const t = sp.get("topic");
  const l = sp.get("lang") ?? "";
  return <Browser all={all} languages={languages} initialTopic={isTopic(t) ? t : "all"} initialLang={languages.includes(l) ? l : ""} />;
}

/** Shown while the URL is read (and to crawlers): the full list, unfiltered. */
export function CourseBrowserFallback({ all, languages }: { all: LearningResource[]; languages: string[] }) {
  return <Browser all={all} languages={languages} initialTopic="all" initialLang="" />;
}
