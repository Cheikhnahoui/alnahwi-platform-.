import Link from "next/link";

export type Crumb = { href?: string; label: string };

/** Title block shared by every public page: breadcrumb, eyebrow, title, lead, gold rule. */
export function PageHeader({
  title,
  eyebrow,
  lead,
  crumbs,
  calligraphic = false,
  children,
}: {
  title: string;
  eyebrow?: string | null;
  lead?: string | null;
  crumbs?: Crumb[];
  calligraphic?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-10">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="مسار التنقل" className="mb-5 text-[13px] text-[#5f6b66]">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-2">
                {i > 0 && (
                  <span aria-hidden className="text-gold">
                    ‹
                  </span>
                )}
                {c.href ? (
                  <Link href={c.href} className="hover:text-ink hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink">
                    {c.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      {eyebrow && <p className="text-[13px] font-semibold tracking-wide text-gold">{eyebrow}</p>}
      <h1
        className={
          calligraphic
            ? "mt-1 font-calligraphy text-[2.5rem] leading-[1.45] text-ink sm:text-[3rem]"
            : "mt-1 text-[1.875rem] font-bold leading-[1.35] text-ink sm:text-[2.25rem]"
        }
      >
        {title}
      </h1>
      <span aria-hidden className="mt-4 flex items-center gap-1.5">
        <span className="h-px w-12 bg-gold/70" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
      </span>
      {lead && (
        <p className="mt-4 max-w-[62ch] text-[1.0625rem] leading-[1.9] text-[#3b4a4a]">{lead}</p>
      )}
      {children}
    </header>
  );
}
