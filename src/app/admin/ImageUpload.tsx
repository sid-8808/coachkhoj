"use client";

import { useState } from "react";
import { browserClient } from "@/lib/supabase/browser";

/** Uploads an image to the public site-media bucket and puts its URL in a hidden field (or hands it back). */
export function ImageUpload({ name, defaultValue, folder, label = "Photo", onUploaded }: {
  name?: string;
  defaultValue?: string | null;
  folder: string;
  label?: string;
  onUploaded?: (url: string) => void;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setErr(null);
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setErr("Use a JPG, PNG or WebP image.");
    if (f.size > 3 * 1024 * 1024) return setErr("The image is over 3 MB.");
    const sb = browserClient();
    if (!sb) return setErr("Upload is not available.");
    setBusy(true);
    const ext = f.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await sb.storage.from("site-media").upload(path, f, { contentType: f.type });
    setBusy(false);
    if (error) return setErr("Upload failed. Are you signed in as an admin?");
    const pub = sb.storage.from("site-media").getPublicUrl(path).data.publicUrl;
    if (onUploaded) onUploaded(pub);
    else setUrl(pub);
  }

  return (
    <div className="grid gap-2 text-sm">
      {!onUploaded && <span className="font-medium">{label}</span>}
      {name && <input type="hidden" name={name} value={url} />}
      {!onUploaded && url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-28 w-auto max-w-xs rounded-xl border border-line object-cover" />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <label className="cursor-pointer rounded-xl border border-line px-3 py-2 hover:border-ink">
          {busy ? "Uploading…" : onUploaded ? "Insert image" : url ? "Replace image" : "Upload image"}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" disabled={busy} />
        </label>
        {!onUploaded && url && (
          <button type="button" onClick={() => setUrl("")} className="rounded-xl px-3 py-2 text-muted hover:text-ink">
            Remove
          </button>
        )}
      </div>
      {err && <span className="text-brand-red">{err}</span>}
    </div>
  );
}
