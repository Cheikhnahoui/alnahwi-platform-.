import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilterPanel } from "@/components/FilterPanel";
import { LoadingState } from "@/components/LoadingState";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { ResultsView } from "@/components/ResultsView";
import { hasActiveFilters, parseListFilters, type RawSearchParams } from "@/lib/content/params";
import {
  getCategoryBySlugCached,
  listActiveTypesCached,
  listContentPublic,
} from "@/lib/content/public";
import { safeDecode } from "@/lib/format";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const slug = safeDecode((await params).slug);
  const found = await getCategoryBySlugCached(slug);
  if (!found) return { title: "التصنيف غير موجود", robots: { index: false } };
  const f = parseListFilters(await searchParams);
  return {
    title: found.category.name,
    description:
      found.category.description ?? `المواد العلمية المنشورة في تصنيف ${found.category.name}.`,
    alternates: { canonical: `/categories/${encodeURIComponent(found.category.slug)}` },
    robots: hasActiveFilters(f) || f.page > 1 ? { index: false, follow: true } : undefined,
  };
}

export default function CategoryPage(props: Props) {
  return (
    <PageContainer>
      <Suspense fallback={<LoadingState />}>
        <CategoryBody {...props} />
      </Suspense>
    </PageContainer>
  );
}

async function CategoryBody({ params, searchParams }: Props) {
  const slug = safeDecode((await params).slug);
  const filters = parseListFilters(await searchParams);
  const found = await getCategoryBySlugCached(slug);
  if (!found) notFound();
  const { category, parent } = found;
  const basePath = `/categories/${encodeURIComponent(category.slug)}`;

  const [types, result] = await Promise.all([
    listActiveTypesCached(),
    listContentPublic({ ...filters, category: category.slug }),
  ]);
  const children = category.children.filter((c) => c.count > 0);

  return (
    <>
      <PageHeader
        title={category.name}
        lead={category.description}
        crumbs={[
          { href: "/categories", label: "التصنيفات" },
          ...(parent
            ? [{ href: `/categories/${encodeURIComponent(parent.slug)}`, label: parent.name }]
            : []),
          { label: category.name },
        ]}
      />
      {children.length > 0 && (
        <ul className="-mt-4 mb-8 flex flex-wrap gap-2" aria-label="التصنيفات الفرعية">
          {children.map((c) => (
            <li key={c.id}>
              <Link
                href={`/categories/${encodeURIComponent(c.slug)}`}
                className="inline-block rounded-full border border-line bg-white px-3 py-1 text-[13px] text-[#3b4a4a] hover:border-brand hover:text-brand"
              >
                {c.name} ({c.count})
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="space-y-8">
        <FilterPanel action={basePath} filters={filters} types={types} />
        <ResultsView basePath={basePath} filters={filters} result={result} />
      </div>
    </>
  );
}
