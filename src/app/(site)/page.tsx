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
      <HomeHero />
      <section aria-label="أنواع المواد" className="mx-auto w-full max-w-[1104px] px-4 pt-[34px]">
        <TypeTiles />
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-[1104px] px-4 py-10">
            <LoadingState />
          </div>
        }
      >
        <HomeSections />
      </Suspense>
    </>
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
  const latest = fresh(d.latest.slice(0, 4));
  const featured = fresh(d.featured);
  const lectures = fresh(d.lectures);
  const writings = fresh(d.writings);

  const section = "mx-auto w-full max-w-[1104px] px-4 pt-12";
  return (
    <div className="pb-4">
      {d.aboutExcerpt && (
        <section className={section} aria-labelledby="h-about">
          <SectionHeading title="عن الشيخ" href="/about" linkLabel="اقرأ المزيد" />
          <h2 id="h-about" className="sr-only">
            عن الشيخ
          </h2>
          <p className="max-w-[72ch] whitespace-pre-line text-[1.125rem] leading-[2] text-body">
            {d.aboutExcerpt}
          </p>
        </section>
      )}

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

      {latest.length > 0 && (
        <section className={section}>
          <SectionHeading title="أحدث المواد العلمية" href="/library" />
          <ContentGrid items={latest} columns={4} />
        </section>
      )}

      {featured.length > 0 && (
        <section className={section}>
          <SectionHeading title="مواد مختارة" />
          <ContentGrid items={featured} columns={4} />
        </section>
      )}

      {lectures.length > 0 && (
        <section className={section}>
          <SectionHeading title="المحاضرات والدروس" href="/library?type=lecture" />
          <ContentGrid items={lectures} columns={4} />
        </section>
      )}

      {writings.length > 0 && (
        <section className={section}>
          <SectionHeading title="الكتب والبحوث والمقالات" href="/library?type=research" />
          <ContentGrid items={writings} columns={4} />
        </section>
      )}

      {d.participations.length > 0 && (
        <section className={section}>
          <SectionHeading title="المشاركات العلمية" />
          <ul className="divide-y divide-border rounded-md border border-border">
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
            className="inline-block rounded-md bg-brand px-8 py-3 text-lg font-semibold text-white hover:opacity-90"
          >
            تصفّح المكتبة كاملة ({d.totalPublished})
          </Link>
        </section>
      )}
    </div>
  );
}
