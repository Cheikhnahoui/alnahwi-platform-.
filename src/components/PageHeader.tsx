import Link from "next/link";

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
    <header className="mb-8">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="مسار التنقل" className="mb-4 text-[15px] text-soft lg:text-[14px]">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>‹</span>}
                {c.href ? (
                  <Link
                    href={c.href}
                    className="-my-2 inline-block py-2 hover:text-ink hover:underline"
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
            ? "font-calligraphy text-[2.75rem] leading-[1.45] text-ink sm:text-[3.5rem]"
            : "text-[2rem] font-bold leading-[1.35] text-ink sm:text-[2.5rem]"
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
      {lead && <p className="mt-3 max-w-[62ch] text-[1.125rem] leading-[1.9] text-body">{lead}</p>}
      {children}
    </header>
  );
}
