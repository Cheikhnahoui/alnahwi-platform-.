import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ContentDetail, SeriesContext } from "@/lib/content/queries";
import { displayDate, lessonCountLabel, typeHeading } from "@/lib/content/series";
import { Pill } from "@/components/Pill";
import { PageHeader } from "@/components/PageHeader";
import { ContentGrid } from "@/components/ContentGrid";
import { MediaPlayer } from "@/components/MediaPlayer";
import { Verse } from "@/components/Verse";
import { LessonTranscript } from "@/components/LessonTranscript";
import { resolvePlayer } from "@/lib/media";
import {
  formatDate,
  formatDuration,
  safeHttpUrl,
  SOURCE_KIND_LABELS,
  toParagraphs,
} from "@/lib/format";

/** One item exactly as visitors see it. Shared by the public page and the admin preview. */
export function ContentDetailView({
  item,
  series = null,
}: {
  item: ContentDetail;
  series?: SeriesContext | null;
}) {
  // A recording is dated by its delivery; the day it was added to the site is not shown for it.
  const recorded = formatDate(item.recordedAt);
  const published = item.recordedAt ? null : formatDate(displayDate(item));
  const duration = formatDuration(item.durationSeconds);
  const thumb = safeHttpUrl(item.thumbnailUrl);
  // Sources that can be played inside the page (the primary one first). The source list and
  // the rights details are kept for the admin panel only; visitors see just the player.
  const players = item.sources
    .flatMap((src) => {
      const player = resolvePlayer(src.url, src.kind);
      return player ? [{ src, player }] : [];
    })
    .sort((a, b) => Number(b.src.isPrimary) - Number(a.src.isPrimary));
  const hasVideo = players.some((p) => p.player.type !== "audio");
  const chip =
    "flex min-h-11 items-center rounded-full border border-line bg-white px-5 text-[15px] font-medium text-ink transition-colors hover:border-ink";
  const step = "inline-flex min-h-11 items-center gap-2 underline-offset-4 hover:underline";
  // The Sheikh's own name is on every page already, so only another speaker is named here.
  const speaker = item.speakerName?.includes("النحوي") ? null : item.speakerName;
  const facts = [
    speaker,
    series && `${series.number} من ${lessonCountLabel(series.count)}`,
    recorded ?? published,
    duration,
  ].filter(Boolean) as string[];
  // The series is already named and linked above; its tag would only repeat it.
  const tags = item.tags.filter((t) => t.name !== series?.name);
  const seriesHref = series ? `/series/${encodeURIComponent(series.slug)}` : null;
  const lessonHref = (slug: string) => `/library/${encodeURIComponent(slug)}`;

  return (
    <>
      <article>
        <PageHeader
          title={series ? `الدرس ${series.number}` : item.title}
          kicker={series?.name}
          crumbs={[
            { href: "/library", label: "المكتبة" },
            {
              href: `/library?type=${item.typeKey}`,
              label: typeHeading(item.typeKey, item.typeName),
            },
            ...(series && seriesHref ? [{ href: seriesHref, label: series.name }] : []),
          ]}
        >
          {facts.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {facts.map((f) => (
                <Pill key={f} onDark>
                  {f}
                </Pill>
              ))}
            </ul>
          )}
        </PageHeader>

        {players.length > 0 && (
          <section className="space-y-4" aria-label="المشغّل">
            {players.map(({ src, player }) => (
              <figure key={src.id}>
                <MediaPlayer player={player} title={item.title} poster={thumb} />
                {players.length > 1 && (
                  <figcaption className="mt-1 text-sm text-muted-foreground">
                    {SOURCE_KIND_LABELS[src.kind] ?? src.kind}
                  </figcaption>
                )}
              </figure>
            ))}
          </section>
        )}

        {series && seriesHref && (
          <nav
            aria-label="التنقل بين دروس السلسلة"
            className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-[15px] font-semibold text-brand"
          >
            {series.prev ? (
              <Link href={lessonHref(series.prev.slug)} className={`${step} justify-self-start`}>
                <ArrowRight aria-hidden size={17} />
                الدرس {series.prev.number}
              </Link>
            ) : (
              <span />
            )}
            <Link href={seriesHref} className={step}>
              كل الدروس
            </Link>
            {series.next ? (
              <Link href={lessonHref(series.next.slug)} className={`${step} justify-self-end`}>
                الدرس {series.next.number}
                <ArrowLeft aria-hidden size={17} />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}

        {thumb && !hasVideo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className="mt-6 aspect-video w-full rounded-3xl object-cover" />
        )}

        {item.summary && (
          <p className="mt-8 text-[1.1875rem] font-medium leading-[1.9] text-ink">{item.summary}</p>
        )}
        {item.typeKey === "poem" && item.description ? (
          <div className="mt-8">
            <Verse text={item.description} />
          </div>
        ) : (
          <div className="mt-6 max-w-[66ch] space-y-5 text-[1.125rem] leading-[2] text-body">
            {toParagraphs(item.description).map((p, i) => (
              <p key={i} className="whitespace-pre-line">
                {p}
              </p>
            ))}
          </div>
        )}

        <LessonTranscript text={item.transcript} reviewed={item.transcriptReviewed} />

        {(item.categories.length > 0 || tags.length > 0) && (
          <section className="mt-8 space-y-4">
            {item.categories.length > 0 && (
              <div>
                <h2 className="mb-2 text-[15px] font-bold text-ink">التصنيفات</h2>
                <ul className="flex flex-wrap gap-2">
                  {item.categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/library?category=${encodeURIComponent(c.slug)}`}
                        className={chip}
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {tags.length > 0 && (
              <div>
                <h2 className="mb-2 text-[15px] font-bold text-ink">الوسوم</h2>
                <ul className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <li key={t.slug}>
                      <Link href={`/library?q=${encodeURIComponent(t.name)}`} className={chip}>
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}
      </article>

      {item.related.length > 0 && (
        <section className="mt-12" aria-labelledby="h-related">
          <h2
            id="h-related"
            className="mb-6 font-calligraphy text-[1.875rem] font-bold leading-[1.5] text-ink sm:text-[2.25rem]"
          >
            مواد ذات صلة
          </h2>
          <ContentGrid items={item.related} />
        </section>
      )}
    </>
  );
}
