import { Suspense } from "react";
import type { Metadata } from "next";
import { FilterPanel } from "@/components/FilterPanel";
import { LoadingState } from "@/components/LoadingState";
import { PageContainer } from "@/components/PageContainer";
import { EmptyState } from "@/components/EmptyState";
import { ResultsView } from "@/components/ResultsView";
import { FullPosts, PoemList } from "@/components/FullPosts";
import { ContentGrid } from "@/components/ContentGrid";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { OtherSections } from "@/components/OtherSections";
import { SeriesIndex } from "@/components/SeriesIndex";
import { lessonCountLabel, typeHeading } from "@/lib/content/series";
import { hasActiveFilters, parseListFilters, type RawSearchParams } from "@/lib/content/params";
import {
  listActiveTypesCached,
  listCategoryTreeCached,
  listContentPublic,
  listPublishedWithTextCached,
  listSeriesCached,
  listStandaloneCached,
} from "@/lib/content/public";

type Props = { searchParams: Promise<RawSearchParams> };

/** These types are one long page of full posts, with no search or filters. */
const FULL_TEXT_TYPES = new Map([
  ["khawatir", { title: "خواطر", empty: "لا توجد خواطر منشورة بعد" }],
  ["poem", { title: "قصائد الشيخ", empty: "لا توجد قصائد منشورة بعد" }],
]);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const f = parseListFilters(await searchParams);
  const fullText = FULL_TEXT_TYPES.get(f.type);
  if (fullText) {
    return {
      title: fullText.title,
      alternates: { canonical: `/library?type=${f.type}` },
    };
  }
  return {
    title: f.type ? typeHeading(f.type, "المكتبة العلمية") : "المكتبة العلمية",
    description: "تصفّح المواد العلمية المنشورة بالبحث والتصنيف ونوع المادة.",
    alternates: { canonical: "/library" },
    // Search/filter/page variants are for visitors, not for search engines.
    robots: hasActiveFilters(f) || f.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default function LibraryPage({ searchParams }: Props) {
  return (
    <PageContainer>
      <Suspense
        fallback={
          <>
            <PageHeader title="المكتبة العلمية" />
            <LoadingState />
          </>
        }
      >
        <LibraryBody searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function LibraryBody({ searchParams }: Props) {
  const filters = parseListFilters(await searchParams);
  const fullText = FULL_TEXT_TYPES.get(filters.type);
  if (fullText) return <FullTextList typeKey={filters.type} {...fullText} />;

  // A type that has lesson series (e.g. audio) opens on its series, not on a grid of single lessons.
  // Searching, filtering or paging still lists the individual lessons.
  if (filters.type && !filters.q && !filters.category && filters.page === 1) {
    const series = await listSeriesCached(filters.type);
    if (series.length) return <SeriesOverview typeKey={filters.type} series={series} />;
  }

  // Browsing everything: each series is one entry, so its lessons do not fill the pages.
  const browsing = !hasActiveFilters(filters);
  const [types, categories, series, result] = await Promise.all([
    listActiveTypesCached(),
    listCategoryTreeCached(),
    browsing && filters.page === 1 ? listSeriesCached() : [],
    listContentPublic({ ...filters, standalone: browsing }),
  ]);
  const type = types.find((t) => t.key === filters.type);
  // A short list of one type needs no search tools.
  const short =
    type && !filters.q && !filters.category && result.total > 0 && result.total <= result.pageSize;
  return (
    <>
      <PageHeader
        title={type ? typeHeading(type.key, type.name) : "المكتبة العلمية"}
        crumbs={
          type
            ? [{ href: "/library", label: "المكتبة" }, { label: typeHeading(type.key, type.name) }]
            : undefined
        }
      />
      <div className="space-y-10">
        {!short && (
          <FilterPanel action="/library" filters={filters} types={types} categories={categories} />
        )}
        {series.length > 0 && (
          <section>
            <SectionHeading title="سلاسل الدروس" />
            <SeriesIndex series={series} />
          </section>
        )}
        <section>
          {series.length > 0 && <SectionHeading title="مواد أخرى" />}
          <ResultsView basePath="/library" filters={filters} result={result} />
        </section>
      </div>
      <OtherSections current={filters.type} />
    </>
  );
}

async function FullTextList({
  typeKey,
  title,
  empty,
}: {
  typeKey: string;
  title: string;
  empty: string;
}) {
  // Everything on one page: URL parameters (q, category, sort, page) are ignored on purpose.
  const items = await listPublishedWithTextCached(typeKey);
  const poems = typeKey === "poem";
  return (
    <div className={poems ? "mx-auto max-w-[780px]" : undefined}>
      <PageHeader title={title} />
      {items.length === 0 ? (
        <EmptyState title={empty} />
      ) : poems ? (
        <PoemList items={items} />
      ) : (
        <FullPosts items={items} />
      )}
      <OtherSections current={typeKey} />
    </div>
  );
}

async function SeriesOverview({
  typeKey,
  series,
}: {
  typeKey: string;
  series: Awaited<ReturnType<typeof listSeriesCached>>;
}) {
  const others = await listStandaloneCached(typeKey);
  const typeName = series[0].typeName;
  const lessons = series.reduce((n, s) => n + s.count, 0);
  return (
    <>
      <PageHeader
        title={typeHeading(typeKey, typeName)}
        lead={`${lessonCountLabel(lessons)} في شرح المتون، مرتّبة حسب ترتيب إلقائها.`}
        crumbs={[{ href: "/library", label: "المكتبة" }, { label: typeHeading(typeKey, typeName) }]}
      />
      <section aria-labelledby="h-series">
        <h2 id="h-series" className="sr-only">
          السلاسل
        </h2>
        <SeriesIndex series={series} />
      </section>

      {others.length > 0 && (
        <section className="mt-14" aria-label="تسجيلات أخرى">
          <SectionHeading title="تسجيلات أخرى" />
          <ContentGrid items={others} />
        </section>
      )}

      <form
        action="/library"
        method="get"
        role="search"
        className="mt-14 flex flex-wrap items-center gap-2.5"
      >
        <input type="hidden" name="type" value={typeKey} />
        <label htmlFor="series-q" className="basis-full text-[1.0625rem] font-bold text-ink">
          ابحث في الدروس
        </label>
        <input
          id="series-q"
          name="q"
          type="search"
          maxLength={100}
          placeholder="مثال: مراقي السعود الدرس 12"
          className="h-12 min-w-0 flex-1 rounded-full border border-[#8c8c8c] bg-white px-5 text-[1rem] text-ink outline-none focus:border-brand focus:ring-1 focus:ring-brand"
        />
        <button
          type="submit"
          className="h-12 rounded-full bg-brand px-7 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          بحث
        </button>
      </form>
      <OtherSections current={typeKey} />
    </>
  );
}
