import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { SeriesSummary } from "@/lib/content/queries";
import { lessonCountLabel } from "@/lib/content/series";
import { formatDurationWords } from "@/lib/format";

const monthYear = new Intl.DateTimeFormat("ar", {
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

/** One lesson series: the name set in the calligraphic face is the card's only ornament. */
export function SeriesCard({ series }: { series: SeriesSummary }) {
  const period = seriesPeriod(series);
  const duration = formatDurationWords(series.totalSeconds);
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-line bg-[#fffdf8] p-6 transition-colors focus-within:border-brand hover:border-gold/50 hover:bg-white">
      <span aria-hidden className="absolute inset-y-6 start-0 w-[3px] rounded-e bg-gold/70" />
      {series.subject && (
        <p className="text-[13px] font-semibold tracking-wide text-gold">{series.subject}</p>
      )}
      <h3 className="mt-1 font-calligraphy text-[1.9rem] leading-[1.5] text-ink">
        <Link
          href={`/series/${encodeURIComponent(series.slug)}`}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
        >
          {series.name}
        </Link>
      </h3>
      {series.intro && (
        <p className="mt-2 line-clamp-3 text-[14.5px] leading-[1.85] text-[#4b5a56]">
          {series.intro}
        </p>
      )}
      <dl className="mt-auto flex flex-wrap items-end gap-x-6 gap-y-2 border-t border-line pt-4 text-[13px]">
        <div>
          <dt className="sr-only">عدد الدروس</dt>
          <dd className="font-bold text-ink">{lessonCountLabel(series.count)}</dd>
        </div>
        {duration && (
          <div>
            <dt className="sr-only">المدة الإجمالية</dt>
            <dd className="text-[#5f6b66]">{duration}</dd>
          </div>
        )}
        {period && (
          <div>
            <dt className="sr-only">فترة الإلقاء</dt>
            <dd className="text-[#5f6b66]">{period}</dd>
          </div>
        )}
        <div className="ms-auto">
          <dt className="sr-only">الانتقال</dt>
          <dd className="flex items-center gap-1.5 font-semibold text-brand">
            استمع إلى السلسلة
            <ArrowLeft
              aria-hidden
              size={14}
              className="transition-transform group-hover:-translate-x-0.5"
            />
          </dd>
        </div>
      </dl>
    </article>
  );
}

export function SeriesGrid({ series }: { series: SeriesSummary[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {series.map((s) => (
        <li key={s.slug}>
          <SeriesCard series={s} />
        </li>
      ))}
    </ul>
  );
}
