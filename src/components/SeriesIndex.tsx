import Link from "next/link";
import type { SeriesSummary } from "@/lib/content/queries";
import { lessonCountLabel } from "@/lib/content/series";
import { formatDurationWords } from "@/lib/format";
import { Medallion, type Motif } from "./Artwork";
import { Pill } from "./Pill";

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

/** The emblem follows the subject of the text; a series not listed here gets the open book. */
const SERIES_MOTIF: Record<string, Motif> = {
  "متن-ابن-عاشر": "book",
  "مراقي-السعود": "steps",
  "قرة-الأبصار": "mosque",
};

/** The lesson series as cards: a round emblem, the name in calligraphy, subject and counts. */
export function SeriesIndex({ series }: { series: SeriesSummary[] }) {
  return (
    <ul className="grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {series.map((s) => {
        const duration = formatDurationWords(s.totalSeconds);
        return (
          <li
            key={s.slug}
            className="group relative flex items-center gap-4 rounded-3xl border border-line bg-white p-4 shadow-card transition-shadow focus-within:shadow-lift hover:shadow-lift lg:p-5"
          >
            <Medallion
              motif={SERIES_MOTIF[s.slug] ?? "book"}
              className="w-[104px] shrink-0 transition-transform duration-300 group-hover:scale-[1.03] lg:w-[120px]"
            />
            <div className="min-w-0">
              <h3 className="font-calligraphy text-[1.875rem] leading-[1.5] text-ink">
                <Link
                  href={`/series/${encodeURIComponent(s.slug)}`}
                  className="after:absolute after:inset-0 after:rounded-3xl"
                >
                  {s.name}
                </Link>
              </h3>
              {s.subject && <p className="text-[16px] text-soft">{s.subject}</p>}
              <ul className="mt-3 flex flex-wrap gap-2">
                <Pill>{lessonCountLabel(s.count)}</Pill>
                {duration && <Pill>{duration}</Pill>}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
