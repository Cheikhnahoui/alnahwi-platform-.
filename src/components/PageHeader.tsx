import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Wave } from "./Artwork";

export type Crumb = { href?: string; label: string };

/** Title block of a public page: where you are, the title, and a short lead when it adds something. */
export function PageHeader({
  title,
  kicker,
  lead,
  crumbs,
  calligraphic = false,
  children,
}: {
  title: string;
  /** Part of the title set above it in the calligraphic face (the series of a lesson). */
  kicker?: string | null;
  lead?: string | null;
  crumbs?: Crumb[];
  calligraphic?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className="bleed on-dark relative isolate mb-10 pb-16 pt-8 text-white sm:mb-12 sm:pb-24 sm:pt-12">
      <div aria-hidden className="night absolute inset-x-0 bottom-1 top-0 -z-10" />
      <Link
        href="/"
        className="mb-6 inline-flex min-h-12 items-center gap-2.5 rounded-full bg-white px-5 text-[16px] font-bold text-ink transition-opacity hover:opacity-85"
      >
        <ArrowRight aria-hidden size={19} />
        العودة إلى الرئيسية
      </Link>
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="مسار التنقل" className="mb-4 text-[15px] text-white/75">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>‹</span>}
                {c.href ? (
                  <Link
                    href={c.href}
                    className="-my-2 inline-block py-2 hover:text-white hover:underline"
                  >
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <h1
        className={
          calligraphic
            ? "font-calligraphy text-[2.75rem] leading-[1.45] sm:text-[4rem]"
            : "font-calligraphy text-[2.25rem] font-bold leading-[1.5] sm:text-[3rem]"
        }
      >
        {kicker && (
          <>
            <span className="block font-calligraphy text-[1.75rem] font-normal leading-[1.5] sm:text-[2rem]">
              {kicker}
            </span>{" "}
          </>
        )}
        {title}
      </h1>
      {lead && (
        <p className="mt-3 max-w-[62ch] text-[1.125rem] leading-[1.9] text-white/85">{lead}</p>
      )}
      {children}
      <Wave className="-bottom-0.5 left-0 text-paper" />
    </header>
  );
}
