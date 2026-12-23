export function StatusPill({ status }: { status: string }) {
  const map: Record<string, [string, string]> = {
    pending: ["Waiting for verification", "bg-gold-soft text-ink"],
    verified: ["Verified · live", "bg-ink text-white"],
    rejected: ["Not approved", "bg-white text-brand-red border border-brand-red"],
    suspended: ["Suspended", "bg-white text-brand-red border border-brand-red"],
    approved: ["Live", "bg-ink text-white"],
    closed: ["Closed", "bg-surface text-muted"],
  };
  const [label, cls] = map[status] ?? [status, "bg-surface"];
  return <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{label}</span>;
}
