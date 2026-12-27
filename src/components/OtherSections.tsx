import Link from "next/link";
import { SectionHeading } from "./SectionHeading";
import { TILES } from "./TypeTiles";

/** Links to the other parts of the library, at the end of a library page. */
export function OtherSections({ current }: { current?: string }) {
  return (
    <nav aria-label="أقسام أخرى" className="mt-16">
      <SectionHeading title="أقسام أخرى" />
      <ul className="flex flex-wrap gap-2.5">
        {TILES.filter((t) => t.type !== current).map((t) => (
          <li key={t.type}>
            <Link
              href={`/library?type=${t.type}`}
              className="flex min-h-12 items-center rounded-full border border-line bg-white px-6 text-[16px] font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
            >
              {t.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
