import { Suspense } from "react";
import type { Metadata } from "next";
import { FilterPanel } from "@/components/FilterPanel";
import { LoadingState } from "@/components/LoadingState";
import { PageContainer } from "@/components/PageContainer";
import { EmptyState } from "@/components/EmptyState";
import { ResultsView } from "@/components/ResultsView";
import { FullPosts } from "@/components/FullPosts";
import { ContentGrid } from "@/components/ContentGrid";
import { PageHeader } from "@/components/PageHeader";
import { SectionHeading } from "@/components/SectionHeading";
import { SeriesGrid } from "@/components/SeriesCard";
import { lessonCountLabel } from "@/lib/content/series";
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
    title: "المكتبة العلمية",
    description: "تصفّح المواد العلمية المنشورة بالبحث والتصنيف ونوع المادة.",
    alternates: { canonical: "/library" },
    // Search/filter/page variants are for visitors, not for search engines.
    robots: hasActiveFilters(f) || f.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default function LibraryPage({ searchParams }: Props) {
  return (
    <PageContainer>
      <Suspense fallback={<LoadingState />}>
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

  const [types, categories, result] = await Promise.all([
    listActiveTypesCached(),
    listCategoryTreeCached(),
    listContentPublic(filters),
  ]);
  return (
    <>
      <PageHeader
        title="المكتبة العلمية"
        lead="جميع المواد المنشورة. ابحث بالعنوان أو الوصف أو الوسوم، أو صفِّ النتائج بالنوع والتصنيف."
      />
      <div className="space-y-8">
        <FilterPanel action="/library" filters={filters} types={types} categories={categories} />
        <ResultsView basePath="/library" filters={filters} result={result} />
      </div>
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
  return (
    <>
      <PageHeader title={title} />
      <div>{items.length === 0 ? <EmptyState title={empty} /> : <FullPosts items={items} />}</div>
    </>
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
        eyebrow="المكتبة العلمية"
        title={typeName === "تسجيل صوتي" ? "الدروس الصوتية" : typeName}
        lead={`دروس الشيخ مرتّبةً في سلاسل: كل متن وحده بدروسه على ترتيبها (${lessonCountLabel(lessons)})، ويمكن الاستماع إليها متتابعة.`}
        crumbs={[{ href: "/library", label: "المكتبة" }, { label: typeName }]}
      />
      <section aria-labelledby="h-series">
        <h2 id="h-series" className="sr-only">
          السلاسل
        </h2>
        <SeriesGrid series={series} />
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
        className="mt-14 flex flex-col gap-3 rounded-2xl border border-line bg-[#fffdf8] p-5 sm:flex-row sm:items-center"
      >
        <input type="hidden" name="type" value={typeKey} />
        <label htmlFor="series-q" className="shrink-0 text-[15px] font-bold text-ink">
          ابحث في الدروس
        </label>
        <input
          id="series-q"
          name="q"
          type="search"
          maxLength={100}
          placeholder="مثال: مراقي السعود الدرس 12"
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-[15px] outline-none focus:border-brand"
        />
        <button
          type="submit"
          className="rounded-full bg-brand px-6 py-2.5 text-[14px] font-semibold text-white hover:opacity-90"
        >
          بحث
        </button>
      </form>
    </>
  );
}
