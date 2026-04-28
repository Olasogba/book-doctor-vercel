"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

const NAV = [
  { href: "/", label: "Dashboard" },
  { href: "/books", label: "Books" },
  { href: "/doctor", label: "Doctor Book" },
  { href: "/analysis", label: "Analysis" },
];

export function TopNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) {
    return null;
  }

  return (
    <header className="border-b border-amber-200/60 dark:border-stone-800 bg-white/80 dark:bg-stone-950/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-1 sm:gap-2 min-w-0 overflow-x-auto">
          <Link
            href="/"
            className="font-[family-name:var(--font-fraunces)] font-semibold text-lg tracking-tight whitespace-nowrap pr-3 mr-1 border-r border-amber-200/60 dark:border-stone-800 text-amber-700 dark:text-amber-400"
          >
            Book Doctor
          </Link>
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm px-3 py-1.5 rounded-md whitespace-nowrap transition-colors ${
                  active
                    ? "bg-amber-100 text-amber-900 dark:bg-amber-500/10 dark:text-amber-300"
                    : "text-stone-600 dark:text-stone-400 hover:bg-amber-50 dark:hover:bg-stone-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <UserButton />
      </div>
    </header>
  );
}
