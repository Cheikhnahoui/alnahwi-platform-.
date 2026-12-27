import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ContentGrid } from "@/components/ContentGrid";
import { EmptyState } from "@/components/EmptyState";
import { LoadingState } from "@/components/LoadingState";
import { HomeHero } from "@/components/HomeHero";
import { TypeTiles } from "@/components/TypeTiles";
import { SectionHeading } from "@/components/SectionHeading";
import { SeriesIndex } from "@/components/SeriesIndex";
import { getHomeDataCached, listSeriesCached } from "@/lib/content/public";
import type { ContentListItem } from "@/lib/content/queries";
import { lessonCountLabel } from "@/lib/content/series";
import { Pill } from "@/components/Pill";
import { formatDate } from "@/lib/format";

const KIND_LABELS: Record<string, string> = {
  conference: "مؤتمر",
  seminar: "ندوة",
  public_lesson: "درس عام",
  event: "فعالية",
  other: "مشاركة",
};

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://abdrahman.online").replace(/\/$/, "");
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: "الموقع الرسمي للشيخ عبد الرحمن النحوي",
      url: SITE,
      inLanguage: "ar",
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE}/library?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Person",
      name: "عبد الرحمن النحوي",
      alternateName: ["الشيخ عبد الرحمن النحوي", "عبدالرحمن النحوي"],
      url: SITE,
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }}
      />
      <HomeHero stats={<HomeStats />} />
      <section
        aria-label="أقسام المكتبة"
        className="mx-auto w-full max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-12"
      >
        <Suspense fallback={<TypeTiles />}>
          <TilesWithCounts />
        </Suspense>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6">
            <LoadingState />
          </div>
        }
      >
        <HomeSections />
      </Suspense>
    </>
  );
}

async function TilesWithCounts() {
  await connection(); // keep the database out of `next build`
  const d = await getHomeDataCached();
  return <TypeTiles counts={Object.fromEntries(d.types.map((t) => [t.key, t.count]))} />;
}

async function HomeStats() {
  await connection();
  const [d, series] = await Promise.all([getHomeDataCached(), listSeriesCached()]);
  if (d.totalPublished === 0) return null;
  const lessons = series.reduce((n, s) => n + s.count, 0);
  return (
    <ul className="flex flex-wrap justify-center gap-2 lg:justify-start">
      <Pill onDark>{d.totalPublished} مادة منشورة</Pill>
      {lessons > 0 && <Pill onDark>{lessonCountLabel(lessons)} في شرح المتون</Pill>}
    </ul>
  );
}

async function HomeSections() {
  await connection(); // keep the database out of `next build`
  const [d, series] = await Promise.all([getHomeDataCached(), listSeriesCached()]);

  if (d.totalPublished === 0 && !d.aboutExcerpt && d.participations.length === 0) {
    return (
      <div className="mx-auto max-w-[1104px] px-4 py-12">
        <EmptyState
          title="لا توجد مواد منشورة بعد"
          description="ستظهر المواد العلمية والأقسام هنا عند نشرها."
        />
      </div>
    );
  }

  // An item appears once on the page, in the first section that lists it.
  const seen = new Set<string>();
  const fresh = (items: ContentListItem[]) =>
    items.filter((i) => !seen.has(i.id) && Boolean(seen.add(i.id)));
  const latest = fresh(d.latest.slice(0, 3));
  const featured = fresh(d.featured);
  const lectures = fresh(d.lectures);
  const writings = fresh(d.writings);

  const section = "mx-auto w-full max-w-[1200px] px-4 pt-16 sm:px-6";
  return (
    <div className="pb-16">
      {series.length > 0 && (
        <section className={section}>
          <SectionHeading
            title="سلاسل الدروس"
            href="/library?type=audio"
            linkLabel="كل الدروس الصوتية"
          />
          <SeriesIndex series={series} />
        </section>
      )}

      {d.aboutExcerpt && (
        <section className={section} aria-labelledby="h-about">
          <SectionHeading title="عن الشيخ" href="/about" linkLabel="اقرأ المزيد" />
          <h2 id="h-about" className="sr-only">
            عن الشيخ
          </h2>
          <p className="rounded-3xl border border-line bg-white p-6 whitespace-pre-line text-[1.125rem] leading-[2.1] text-body shadow-card sm:p-10 sm:text-[1.25rem]">
            {d.aboutExcerpt}
          </p>
        </section>
      )}

      {latest.length > 0 && (
        <section className={section}>
          <SectionHeading title="أحدث المواد العلمية" href="/library" />
          <ContentGrid items={latest} />
        </section>
      )}

      {featured.length > 0 && (
        <section className={section}>
          <SectionHeading title="مواد مختارة" />
          <ContentGrid items={featured} />
        </section>
      )}

      {lectures.length > 0 && (
        <section className={section}>
          <SectionHeading title="المحاضرات والدروس" href="/library?type=lecture" />
          <ContentGrid items={lectures} />
        </section>
      )}

      {writings.length > 0 && (
        <section className={section}>
          <SectionHeading title="الكتب والبحوث والمقالات" href="/library?type=research" />
          <ContentGrid items={writings} />
        </section>
      )}

      {d.participations.length > 0 && (
        <section className={section}>
          <SectionHeading title="المشاركات العلمية" />
          <ul className="divide-y divide-line rounded-3xl border border-line bg-white shadow-card">
            {d.participations.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3"
              >
                <span className="font-semibold">{p.title}</span>
                <span className="text-sm text-muted-foreground">
                  {[KIND_LABELS[p.kind], p.location, formatDate(p.eventDate)]
                    .filter(Boolean)
                    .join(" — ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.totalPublished > 0 && (
        <section className={`${section} text-center`}>
          <Link
            href="/library"
            className="inline-block rounded-full bg-brand px-10 py-4 text-lg font-semibold text-white hover:opacity-90"
          >
            تصفّح المكتبة كاملة ({d.totalPublished})
          </Link>
        </section>
      )}
    </div>
  );
}
