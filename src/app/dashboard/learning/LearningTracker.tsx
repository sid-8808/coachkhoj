"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { notifyUploaded } from "./actions";

export type TrackerCourse = {
  id: string;
  title: string;
  provider: string;
  topic: "general" | "safety" | "sport";
  sport: string | null;
  url: string;
  completion: { id: string; status: "pending" | "approved" | "rejected"; completed_on: string; note: string | null; proof_path: string } | null;
};

const TOPIC: Record<TrackerCourse["topic"], string> = { general: "Coaching skills", safety: "Safety & welfare", sport: "Sport-specific" };
const STATUS: Record<"pending" | "approved" | "rejected", { label: string; cls: string }> = {
  pending: { label: "Waiting for review", cls: "bg-surface text-ink" },
  approved: { label: "Approved", cls: "bg-ink text-white" },
  rejected: { label: "Not accepted", cls: "border border-line text-ink" },
};
const MAX = 5 * 1024 * 1024;
const TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function Row({ c, coachId, userId }: { c: TrackerCourse; coachId: string; userId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr(null);
    const fd = new FormData(e.currentTarget);
    const file = fd.get("proof") as File | null;
    const date = String(fd.get("completed_on") ?? "");
    if (!file || !file.size) return setErr("Choose your certificate file.");
    if (!TYPES.includes(file.type)) return setErr("Use a PDF, JPG, PNG or WebP file.");
    if (file.size > MAX) return setErr("The file is over 5 MB.");
    if (!date || date > today) return setErr("Enter the date you finished the course.");
    const sb = browserClient();
    if (!sb) return setErr("Sign-in is not available right now.");
    setBusy(true);
    const ext = file.type === "application/pdf" ? "pdf" : file.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${userId}/${c.id}-${Date.now()}.${ext}`;
    const up = await sb.storage.from("course-proofs").upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) {
      setBusy(false);
      return setErr("Upload failed. Please try again.");
    }
    if (c.completion && c.completion.status === "rejected") {
      await sb.from("course_completions").delete().eq("id", c.completion.id);
      await sb.storage.from("course-proofs").remove([c.completion.proof_path]);
    }
    const ins = await sb.from("course_completions").insert({ coach_id: coachId, resource_id: c.id, completed_on: date, proof_path: path }).select("id").single();
    setBusy(false);
    if (ins.error) {
      await sb.storage.from("course-proofs").remove([path]);
      return setErr(ins.error.message.includes("future") ? "The date cannot be in the future." : "Could not save. Please try again.");
    }
    notifyUploaded(ins.data.id).catch(() => undefined);
    setOpen(false);
    router.refresh();
  }

  async function withdraw() {
    const sb = browserClient();
    if (!c.completion || !sb) return;
    setBusy(true);
    await sb.from("course_completions").delete().eq("id", c.completion.id);
    await sb.storage.from("course-proofs").remove([c.completion.proof_path]);
    setBusy(false);
    router.refresh();
  }

  async function viewProof() {
    const sb = browserClient();
    if (!c.completion || !sb) return;
    const { data } = await sb.storage.from("course-proofs").createSignedUrl(c.completion.proof_path, 120);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener");
  }

  const st = c.completion ? STATUS[c.completion.status] : null;
  const canUpload = !c.completion || c.completion.status === "rejected";

  return (
    <li className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted">
            {TOPIC[c.topic]}
            {c.sport ? ` · ${c.sport}` : ""}
          </p>
          <p className="font-semibold">{c.title}</p>
          <p className="text-xs text-muted">{c.provider}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {st && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>}
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-line px-3 py-1.5 hover:border-ink">
            Course ↗
          </a>
          {c.completion && (
            <button type="button" onClick={viewProof} className="rounded-xl border border-line px-3 py-1.5 hover:border-ink">
              My upload
            </button>
          )}
          {c.completion?.status === "pending" && (
            <button type="button" disabled={busy} onClick={withdraw} className="rounded-xl border border-line px-3 py-1.5 hover:border-ink disabled:opacity-50">
              Withdraw
            </button>
          )}
          {canUpload && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="rounded-xl bg-gold px-3 py-1.5 font-semibold text-ink hover:bg-gold-deep"
            >
              {c.completion ? "Upload again" : "I finished this"}
            </button>
          )}
        </div>
      </div>
      {c.completion?.status === "rejected" && c.completion.note && <p className="mt-2 text-sm text-muted">Reviewer note: {c.completion.note}</p>}
      {open && (
        <form onSubmit={submit} className="mt-4 grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <label className="text-sm">
            <span className="mb-1 block font-medium">Certificate (PDF or photo)</span>
            <input name="proof" type="file" accept=".pdf,image/jpeg,image/png,image/webp" required className="block w-full text-sm" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Date finished</span>
            <input name="completed_on" type="date" max={today} required className="h-10 rounded-xl border border-line bg-white px-3" />
          </label>
          <button disabled={busy} className="h-10 rounded-xl bg-ink px-4 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? "Uploading…" : "Send for review"}
          </button>
          {err && <p className="text-sm font-medium text-brand-red sm:col-span-3">{err}</p>}
        </form>
      )}
    </li>
  );
}

export function LearningTracker({ coachId, userId, courses }: { coachId: string; userId: string; courses: TrackerCourse[] }) {
  return (
    <ul className="mt-4 space-y-3">
      {courses.map((c) => (
        <Row key={c.id} c={c} coachId={coachId} userId={userId} />
      ))}
    </ul>
  );
}
