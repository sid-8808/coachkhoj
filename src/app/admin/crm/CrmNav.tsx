import Link from "next/link";

export function CrmNav({ active, full }: { active: "dashboard" | "contacts" | "tasks" | "new"; full: boolean }) {
  const items: [string, string, typeof active][] = [
    ["/admin/crm", "Dashboard", "dashboard"],
    ["/admin/crm/contacts", full ? "Contacts" : "My contacts", "contacts"],
    ["/admin/crm/tasks", full ? "Tasks" : "My tasks", "tasks"],
    ["/admin/crm/contacts/new", "+ Add contact", "new"],
  ];
  return (
    <nav aria-label="CRM" className="mb-6 flex flex-wrap gap-2">
      {items.map(([href, label, key]) => (
        <Link
          key={href}
          href={href}
          aria-current={active === key ? "page" : undefined}
          className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${active === key ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
        >
          {label}
        </Link>
      ))}
      {full && (
        // eslint-disable-next-line @next/next/no-html-link-for-pages -- a file download, not a page
        <a href="/admin/crm/export" download className="rounded-full border border-line px-4 py-1.5 text-sm font-semibold hover:border-ink">
          Export CSV
        </a>
      )}
    </nav>
  );
}

export function StagePill({ stage, label }: { stage: string; label: string }) {
  const tone =
    stage === "claimed" || stage === "won" || stage === "active" || stage === "agreed"
      ? "bg-ink text-white"
      : stage === "not_interested" || stage === "lost" || stage === "closed" || stage === "unreachable"
        ? "bg-surface text-muted"
        : "bg-gold-soft";
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone}`}>{label}</span>;
}
