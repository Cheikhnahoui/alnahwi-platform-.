import Link from "next/link";
import type { SeriesSummary } from "@/lib/content/queries";
import { lessonCountLabel } from "@/lib/content/series";
import { formatDurationWords } from "@/lib/format";

const monthYear = new Intl.DateTimeFormat("ar-u-nu-latn", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function seriesPeriod(s: Pick<SeriesSummary, "firstDate" | "lastDate">): string | null {
  if (!s.firstDate || !s.lastDate) return null;
  const a = monthYear.format(s.firstDate);
  const b = monthYear.format(s.lastDate);
  return a === b ? a : `${a} – ${b}`;
}

/** The lesson series as a table of contents: one row per text, its name set in calligraphy. */
export function SeriesIndex({ series }: { series: SeriesSummary[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {series.map((s) => {
        const duration = formatDurationWords(s.totalSeconds);
        const period = seriesPeriod(s);
        return (
          <li
            key={s.slug}
            className="relative grid items-center gap-x-10 gap-y-2 py-6 transition-colors focus-within:bg-surface hover:bg-surface md:grid-cols-[230px_minmax(0,1fr)_auto] md:px-4"
          >
            <h3 className="font-calligraphy text-[2.125rem] leading-[1.5] text-ink">
              <Link
                href={`/series/${encodeURIComponent(s.slug)}`}
                className="after:absolute after:inset-0"
              >
                {s.name}
              </Link>
            </h3>
            {s.intro ? (
              <p className="max-w-[60ch] text-[1rem] leading-[1.9] text-body">{s.intro}</p>
            ) : (
              <p className="text-[1rem] text-body">{s.subject}</p>
            )}
            <p className="flex flex-wrap gap-x-4 text-[14px] text-soft md:block md:min-w-[190px] md:text-end">
              <span className="font-bold text-ink md:block md:text-[1.0625rem]">
                {lessonCountLabel(s.count)}
              </span>
              {duration && <span className="md:block">{duration}</span>}
              {period && <span className="md:block">{period}</span>}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
