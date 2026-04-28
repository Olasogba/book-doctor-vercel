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

  // Hide on auth pages
  if (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) {
    return null;
  }

  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 py-3">
        <div className="flex items-center gap-1 sm:gap-2 min-w-0 overflow-x-auto">
          <Link
            href="/"
            className="font-semibold text-sm whitespace-nowrap pr-3 mr-1 border-r border-zinc-200 dark:border-zinc-800"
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
                className={`text-sm px-3 py-1.5 rounded-md whitespace-nowrap ${
                  active
                    ? "bg-zinc-100 dark:bg-zinc-900 text-black dark:text-white"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <UserButton afterSignOutUrl="/sign-in" />
      </div>
    </header>
  );
}
