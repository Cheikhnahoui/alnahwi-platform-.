import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  ListOrdered,
  User,
} from "lucide-react";
import type { ContentDetail, SeriesContext } from "@/lib/content/queries";
import { displayDate } from "@/lib/content/series";
import { PageHeader } from "@/components/PageHeader";
import { ContentGrid } from "@/components/ContentGrid";
import { MediaPlayer } from "@/components/MediaPlayer";
import { resolvePlayer } from "@/lib/media";
import {
  formatDate,
  formatDuration,
  PERMISSION_LABELS,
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
  const downloadAllowed =
    item.permissionStatus === "granted" || item.permissionStatus === "public_domain";
  // Sources that can be played inside the page (the primary one first). The full list of
  // sources, including these, still appears under "المصادر" as plain links.
  const players = item.sources
    .flatMap((src) => {
      const player = resolvePlayer(src.url, src.kind);
      return player ? [{ src, player }] : [];
    })
    .sort((a, b) => Number(b.src.isPrimary) - Number(a.src.isPrimary));
  const hasVideo = players.some((p) => p.player.type !== "audio");
  const chip =
    "inline-block rounded-full border border-line bg-[#fffdf8] px-3 py-1 text-[13px] text-[#3b4a4a] transition-colors hover:border-brand hover:text-brand";
  const seriesHref = series ? `/series/${encodeURIComponent(series.slug)}` : null;
  const lessonHref = (slug: string) => `/library/${encodeURIComponent(slug)}`;

  return (
    <>
      <article>
        <PageHeader
          title={item.title}
          eyebrow={item.typeName}
          crumbs={[
            { href: "/library", label: "المكتبة" },
            { href: `/library?type=${item.typeKey}`, label: item.typeName },
            ...(series && seriesHref ? [{ href: seriesHref, label: series.name }] : []),
          ]}
        >
          {series && seriesHref && (
            <p className="mt-4 flex items-center gap-2 text-[14px] text-[#3b4a4a]">
              <ListOrdered aria-hidden size={16} className="text-gold" />
              الدرس {series.number} من {series.count} في سلسلة{" "}
              <Link
                href={seriesHref}
                className="font-semibold text-brand underline-offset-4 hover:underline"
              >
                {series.name}
              </Link>
            </p>
          )}
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#5f6b66]">
            {item.speakerName && (
              <li className="flex items-center gap-1.5">
                <User aria-hidden size={16} /> {item.speakerName}
              </li>
            )}
            {published && (
              <li className="flex items-center gap-1.5">
                <Calendar aria-hidden size={16} /> تاريخ النشر: {published}
              </li>
            )}
            {recorded && (
              <li className="flex items-center gap-1.5">
                <Calendar aria-hidden size={16} /> تاريخ الإلقاء: {recorded}
              </li>
            )}
            {duration && (
              <li className="flex items-center gap-1.5">
                <Clock aria-hidden size={16} /> المدة:{" "}
                <span className="ltr-isolate">{duration}</span>
              </li>
            )}
          </ul>
        </PageHeader>

        {players.length > 0 && (
          <section
            className="-mt-4 space-y-4 rounded-2xl border border-line bg-[#fffdf8] p-4 sm:p-5"
            aria-label="المشغّل"
          >
            {players.map(({ src, player }) => (
              <figure key={src.id}>
                <MediaPlayer player={player} title={src.sourceName ?? item.title} poster={thumb} />
                {players.length > 1 && (
                  <figcaption className="mt-1 text-sm text-muted-foreground">
                    {src.sourceName ?? SOURCE_KIND_LABELS[src.kind] ?? src.kind}
                  </figcaption>
                )}
              </figure>
            ))}
          </section>
        )}

        {series && (series.prev || series.next) && (
          <nav aria-label="التنقل بين دروس السلسلة" className="mt-4 grid grid-cols-2 gap-3">
            {series.prev ? (
              <Link
                href={lessonHref(series.prev.slug)}
                className="flex items-center gap-2 rounded-xl border border-line bg-[#fffdf8] px-4 py-3 text-[14px] text-ink transition-colors hover:border-brand"
              >
                <ArrowRight aria-hidden size={16} className="text-gold" />
                <span>
                  <span className="block text-[12px] text-[#5f6b66]">الدرس السابق</span>
                  <span className="font-semibold">الدرس {series.prev.number}</span>
                </span>
              </Link>
            ) : (
              <span />
            )}
            {series.next ? (
              <Link
                href={lessonHref(series.next.slug)}
                className="flex items-center justify-end gap-2 rounded-xl border border-line bg-[#fffdf8] px-4 py-3 text-end text-[14px] text-ink transition-colors hover:border-brand"
              >
                <span>
                  <span className="block text-[12px] text-[#5f6b66]">الدرس التالي</span>
                  <span className="font-semibold">الدرس {series.next.number}</span>
                </span>
                <ArrowLeft aria-hidden size={16} className="text-gold" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}

        {thumb && !hasVideo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt=""
            className="mt-6 aspect-video w-full rounded-md border border-border object-cover"
          />
        )}

        {item.summary && (
          <p className="mt-8 text-[1.125rem] font-medium leading-[1.9] text-ink">{item.summary}</p>
        )}
        <div className="mt-6 max-w-[68ch] space-y-4 text-[1.0625rem] leading-[2] text-[#2b3a37]">
          {toParagraphs(item.description).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        {item.sources.length > 0 && (
          <section className="mt-10" aria-labelledby="h-sources">
            <h2 id="h-sources" className="mb-3 text-[1.125rem] font-bold text-ink">
              المصادر
            </h2>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-[#fffdf8]">
              {item.sources.map((src) => {
                const url = safeHttpUrl(src.url);
                if (!url) return null;
                return (
                  <li
                    key={src.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <span>
                      <span className="font-semibold">
                        {SOURCE_KIND_LABELS[src.kind] ?? src.kind}
                      </span>
                      {src.sourceName && (
                        <span className="text-muted-foreground"> — {src.sourceName}</span>
                      )}
                    </span>
                    <span className="flex gap-4 text-sm">
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-brand hover:underline hover:underline-offset-4"
                      >
                        {src.isDownloadable && downloadAllowed ? "فتح / تحميل" : "فتح المصدر"}
                        <ExternalLink aria-hidden size={14} />
                      </a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section
          className="mt-8 rounded-xl border border-line bg-[#f4f1e8] p-4 text-[14px] leading-[1.9] text-[#3b4a4a]"
          aria-labelledby="h-rights"
        >
          <h2 id="h-rights" className="mb-1 font-bold text-ink">
            الحقوق والإذن
          </h2>
          <p>
            حالة الإذن بإعادة النشر:{" "}
            {PERMISSION_LABELS[item.permissionStatus] ?? item.permissionStatus}
          </p>
          {item.copyrightNotice && <p className="mt-1">{item.copyrightNotice}</p>}
          {item.reuseRestrictions && (
            <p className="mt-1">قيود إعادة الاستخدام: {item.reuseRestrictions}</p>
          )}
        </section>

        {(item.categories.length > 0 || item.tags.length > 0) && (
          <section className="mt-8 space-y-4">
            {item.categories.length > 0 && (
              <div>
                <h2 className="mb-2 text-[15px] font-bold text-ink">التصنيفات</h2>
                <ul className="flex flex-wrap gap-2">
                  {item.categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/library?category=${encodeURIComponent(c.slug)}`} className={chip}>
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {item.tags.length > 0 && (
              <div>
                <h2 className="mb-2 text-[15px] font-bold text-ink">الوسوم</h2>
                <ul className="flex flex-wrap gap-2">
                  {item.tags.map((t) => (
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
          <h2 id="h-related" className="mb-4 text-[1.375rem] font-bold text-ink">
            مواد ذات صلة
          </h2>
          <ContentGrid items={item.related} />
        </section>
      )}
    </>
  );
}
