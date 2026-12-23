"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MeNav({ items }: { items: [string, string][] }) {
  const path = usePathname();
  return (
    <nav aria-label="My account" className="-mx-1 flex gap-1 overflow-x-auto text-sm font-semibold">
      {items.map(([href, label]) => {
        const active = href === "/me" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`shrink-0 rounded-xl px-3 py-2 ${active ? "bg-ink text-white" : "hover:bg-surface"}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
