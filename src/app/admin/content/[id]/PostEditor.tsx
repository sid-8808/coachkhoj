"use client";

import { marked } from "marked";
import { useMemo, useRef, useState } from "react";
import { savePost } from "../../actions";
import { ImageUpload } from "../../ImageUpload";
import { inputCls, Label, SaveButton } from "../../ui";

export type EditablePost = {
  id: string | null;
  kind: "story" | "guide";
  title: string;
  slug: string;
  excerpt: string | null;
  body_md: string;
  subject_name: string | null;
  sport_id: number | null;
  author_name: string;
  cover_url: string | null;
  cover_credit: string | null;
  cover_credit_url: string | null;
  status: "draft" | "published";
  published_at: string | null;
  audience?: "all" | "coaches" | "parents";
  trending?: boolean;
};

const TOOLS: { label: string; title: string; wrap?: [string, string]; line?: string }[] = [
  { label: "H2", title: "Heading", line: "## " },
  { label: "H3", title: "Sub-heading", line: "### " },
  { label: "B", title: "Bold", wrap: ["**", "**"] },
  { label: "I", title: "Italic", wrap: ["*", "*"] },
  { label: "• List", title: "Bulleted list", line: "- " },
  { label: "1. List", title: "Numbered list", line: "1. " },
  { label: "“ Quote", title: "Quote", line: "> " },
  { label: "Link", title: "Link", wrap: ["[", "](https://)"] },
];

export function PostEditor({ post, sports }: { post: EditablePost; sports: { id: number; name: string }[] }) {
  const [kind, setKind] = useState(post.kind);
  const [body, setBody] = useState(post.body_md);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const ta = useRef<HTMLTextAreaElement>(null);
  const preview = useMemo(() => marked.parse(body.replace(/</g, "&lt;"), { async: false }) as string, [body]);

  function apply(t: (typeof TOOLS)[number] | { insert: string }) {
    const el = ta.current;
    if (!el) return;
    const [s, e] = [el.selectionStart, el.selectionEnd];
    const sel = body.slice(s, e);
    let next: string;
    let caret: number;
    if ("insert" in t) {
      next = body.slice(0, s) + t.insert + body.slice(e);
      caret = s + t.insert.length;
    } else if (t.wrap) {
      next = body.slice(0, s) + t.wrap[0] + (sel || "text") + t.wrap[1] + body.slice(e);
      caret = s + t.wrap[0].length + (sel || "text").length;
    } else {
      const lineStart = body.lastIndexOf("\n", s - 1) + 1;
      const block = body.slice(lineStart, e) || "";
      const prefixed = block
        .split("\n")
        .map((l) => t.line + l)
        .join("\n");
      next = body.slice(0, lineStart) + prefixed + body.slice(e);
      caret = lineStart + prefixed.length;
    }
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  }

  return (
    <form action={savePost} className="mt-6 grid gap-6 xl:grid-cols-[1fr_300px]">
      <input type="hidden" name="id" value={post.id ?? ""} />
      <input type="hidden" name="published_at" value={post.published_at ?? ""} />
      <div className="grid gap-4">
        <Label label="Title">
          <input name="title" defaultValue={post.title} required maxLength={200} className={`${inputCls} text-lg font-semibold`} />
        </Label>
        <Label label="Short summary" hint="Shown on cards and in Google results. One or two sentences.">
          <textarea name="excerpt" defaultValue={post.excerpt ?? ""} maxLength={300} rows={2} className={inputCls} />
        </Label>

        <div className="rounded-2xl border border-line">
          <div className="flex flex-wrap items-center gap-1 border-b border-line p-2">
            <button type="button" onClick={() => setTab("write")} className={`rounded-lg px-3 py-1.5 text-sm ${tab === "write" ? "bg-ink text-white" : ""}`}>
              Write
            </button>
            <button type="button" onClick={() => setTab("preview")} className={`rounded-lg px-3 py-1.5 text-sm xl:hidden ${tab === "preview" ? "bg-ink text-white" : ""}`}>
              Preview
            </button>
            <span className="mx-1 h-5 w-px bg-line" />
            {TOOLS.map((t) => (
              <button key={t.label} type="button" title={t.title} onClick={() => apply(t)} className="rounded-lg px-2 py-1.5 text-sm hover:bg-surface">
                {t.label}
              </button>
            ))}
            <ImageUpload folder="posts" onUploaded={(url) => apply({ insert: `\n![Describe the photo](${url})\n` })} />
          </div>
          <div className="grid xl:grid-cols-2">
            <textarea
              ref={ta}
              name="body_md"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={26}
              className={`${tab === "preview" ? "hidden xl:block" : ""} w-full resize-y rounded-bl-2xl border-0 p-4 font-mono text-sm leading-relaxed outline-none`}
              placeholder="Write here. Use the buttons above for headings, bold, lists and links."
            />
            <div className={`${tab === "write" ? "hidden xl:block" : ""} max-h-[640px] overflow-y-auto border-line p-5 xl:border-l`}>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-muted">Preview</p>
              <article className="prose-ck" dangerouslySetInnerHTML={{ __html: preview }} />
            </div>
          </div>
        </div>
        <p className="text-xs text-muted">Only use photos you have the right to publish. Never upload photos of children without their parents&apos; written permission.</p>
      </div>

      <aside className="grid content-start gap-4">
        <div className="grid gap-3 rounded-2xl bg-surface p-4">
          <Label label="Status">
            <select name="status" defaultValue={post.status} className={inputCls}>
              <option value="draft">Draft (not public)</option>
              <option value="published">Published</option>
            </select>
          </Label>
          <SaveButton>Save</SaveButton>
        </div>
        <div className="grid gap-3 rounded-2xl border border-line p-4">
          <Label label="Type">
            <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as "story" | "guide")} className={inputCls}>
              <option value="story">Coach story</option>
              <option value="guide">Guide</option>
            </select>
          </Label>
          {kind === "guide" && (
            <>
              <Label label="Written for">
                <select name="audience" defaultValue={post.audience ?? "all"} className={inputCls}>
                  <option value="all">Everyone</option>
                  <option value="coaches">Coaches</option>
                  <option value="parents">Parents</option>
                </select>
              </Label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="trending" defaultChecked={post.trending ?? false} /> TRENDING label (shows for 30 days)
              </label>
            </>
          )}
          {kind === "story" && (
            <Label label="Coach's name" hint="The coach the story is about.">
              <input name="subject_name" defaultValue={post.subject_name ?? ""} maxLength={120} className={inputCls} />
            </Label>
          )}
          <Label label="Sport">
            <select name="sport_id" defaultValue={post.sport_id ?? ""} className={inputCls}>
              <option value="">None</option>
              {sports.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Label>
          <Label label="Web address" hint="Leave empty to make one from the title.">
            <input name="slug" defaultValue={post.slug} maxLength={100} className={inputCls} placeholder="auto from title" />
          </Label>
          <Label label="Author">
            <input name="author_name" defaultValue={post.author_name} maxLength={80} className={inputCls} />
          </Label>
        </div>
        <div className="grid gap-3 rounded-2xl border border-line p-4">
          <ImageUpload name="cover_url" folder="covers" label="Cover photo" defaultValue={post.cover_url} />
          <p className="text-xs text-muted">Without a cover, stories use the sport&apos;s stock photo.</p>
          <Label label="Photo credit" hint='e.g. "Photo: Jane Doe, CC BY-SA 4.0, via Wikimedia Commons"'>
            <input name="cover_credit" defaultValue={post.cover_credit ?? ""} maxLength={200} className={inputCls} />
          </Label>
          <Label label="Credit link (optional)">
            <input name="cover_credit_url" type="url" defaultValue={post.cover_credit_url ?? ""} maxLength={500} className={inputCls} />
          </Label>
        </div>
      </aside>
    </form>
  );
}
