"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["/dashboard", "Overview"],
  ["/dashboard/profile", "Edit profile"],
  ["/dashboard/enquiries", "Enquiries"],
  ["/dashboard/jobs", "Jobs & academies"],
  ["/dashboard/learning", "My learning"],
  ["/dashboard/settings", "Privacy & account"],
] as const;

export function DashboardNav({ newEnquiries }: { newEnquiries: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="-mx-1 flex gap-1 overflow-x-auto text-sm font-semibold">
      {ITEMS.map(([href, label]) => {
        const active = href === "/dashboard" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 ${active ? "bg-ink text-white" : "hover:bg-surface"}`}
          >
            {label}
            {href === "/dashboard/enquiries" && newEnquiries > 0 && (
              <span className="rounded-full bg-gold px-1.5 text-[11px] leading-5 text-ink">{newEnquiries}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
