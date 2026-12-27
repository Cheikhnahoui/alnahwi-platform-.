"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

type Item = { readonly href: string; readonly label: string };

export function MainNav({ items }: { items: readonly Item[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  // Remember WHERE the menu was opened; it closes by itself after navigating.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;

  // Items such as /library?type=poem are only "current" for that exact filter,
  // and plain /library is current for every other library view.
  const typeParam = params.get("type");
  const queryTypes = items.flatMap((i) => {
    const t = new URL(i.href, "http://x").searchParams.get("type");
    return t ? [t] : [];
  });
  const isActive = (href: string) => {
    const u = new URL(href, "http://x");
    const wanted = u.searchParams.get("type");
    if (wanted) return pathname === u.pathname && typeParam === wanted;
    if (u.pathname === "/") return pathname === "/";
    const inside = pathname === u.pathname || pathname.startsWith(`${u.pathname}/`);
    return u.pathname === "/library" && pathname === "/library"
      ? inside && !(typeParam && queryTypes.includes(typeParam))
      : inside;
  };

  const linkClass = (href: string) =>
    `rounded-full px-3.5 py-2 text-[15px] font-semibold transition-colors ${
      isActive(href) ? "bg-white text-ink" : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <div className="flex flex-1 items-center justify-center">
      <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
        {items.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            className={linkClass(i.href)}
            aria-current={isActive(i.href) ? "page" : undefined}
          >
            {i.label}
          </Link>
        ))}
      </nav>

      <button
        type="button"
        className="ms-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 lg:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        onClick={() => setOpenAt(open ? null : pathname)}
      >
        {open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
      </button>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="التنقل الرئيسي"
          className="absolute inset-x-0 top-full z-30 border-b border-white/15 bg-ink px-4 pb-5 pt-2 lg:hidden"
        >
          <form action="/library" method="get" role="search" className="mb-1 flex gap-2 pt-2">
            <label htmlFor="menu-search" className="sr-only">
              ابحث في الموقع
            </label>
            <input
              id="menu-search"
              name="q"
              type="search"
              maxLength={100}
              placeholder="ابحث في الموقع..."
              className="h-12 min-w-0 flex-1 rounded-full border border-white/30 bg-white/10 px-5 text-[16px] text-white outline-none placeholder:text-white/65 focus:border-white"
            />
            <button
              type="submit"
              className="h-12 rounded-full bg-white px-6 text-[15px] font-semibold text-ink"
            >
              بحث
            </button>
          </form>
          <ul className="flex flex-col divide-y divide-white/10">
            {items.map((i) => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  className={`block py-3 text-[17px] font-semibold ${
                    isActive(i.href) ? "text-white" : "text-white/75"
                  }`}
                  aria-current={isActive(i.href) ? "page" : undefined}
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
