import { Suspense } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { MainNav } from "./MainNav";
import { NAV_ITEMS } from "./nav-items";

export function SiteHeader() {
  return (
    <header className="on-dark relative z-30 h-[72px] border-b border-white/15 bg-ink text-white lg:sticky lg:top-0">
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="الصفحة الرئيسية">
          <BrandLogo />
          <span className="leading-tight">
            <span className="block text-[13px] text-white/75">الموقع الرسمي للدكتور الشيخ</span>
            <span className="block text-[18px] font-bold">عبد الرحمن النحوي</span>
          </span>
        </Link>

        {/* usePathname()/useSearchParams() inside MainNav need a Suspense boundary; the fallback is the same links, unhighlighted. */}
        <Suspense
          fallback={
            <nav
              aria-label="التنقل الرئيسي"
              className="hidden flex-1 items-center justify-center gap-1 lg:flex"
            >
              {NAV_ITEMS.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  className="px-3.5 py-2 text-[15px] font-semibold text-white/80"
                >
                  {i.label}
                </Link>
              ))}
            </nav>
          }
        >
          <MainNav items={NAV_ITEMS} />
        </Suspense>

        <Link
          href="/library"
          aria-label="البحث في المكتبة"
          className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 transition-colors hover:bg-white hover:text-ink lg:flex"
        >
          <Search aria-hidden size={20} />
        </Link>
      </div>
    </header>
  );
}
