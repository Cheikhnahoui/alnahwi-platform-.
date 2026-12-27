import type { Metadata } from "next";
import { connection } from "next/server";
import { EmptyState } from "@/components/EmptyState";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { PageIndex } from "@/components/PageIndex";
import { Prose } from "@/components/Prose";
import { getPublishedPageCached } from "@/lib/content/public";
import { parseBlocks } from "@/lib/content/blocks";

/** Metadata for a managed page: indexable only once it is published with content. */
export async function staticPageMetadata(key: string, fallbackTitle: string): Promise<Metadata> {
  await connection();
  const page = await getPublishedPageCached(key).catch(() => null);
  return page
    ? { title: page.title }
    : { title: fallbackTitle, robots: { index: false, follow: false } };
}

/** Admin text is parsed for structure only and rendered as text nodes, so it can never inject markup. */
export async function StaticPageView({
  pageKey,
  fallbackTitle,
}: {
  pageKey: string;
  fallbackTitle: string;
}) {
  await connection();
  const page = await getPublishedPageCached(pageKey);
  if (!page) {
    return (
      <PageContainer narrow>
        <PageHeader title={fallbackTitle} />
        <EmptyState
          title="هذه الصفحة غير متاحة حاليًا"
          description="لم يُنشر محتواها بعد. سيظهر هنا بعد مراجعته واعتماده."
        />
      </PageContainer>
    );
  }
  const blocks = parseBlocks(page.body);
  const sections = blocks.flatMap((b) => (b.kind === "heading" && b.level === 2 ? [b] : []));
  if (sections.length < 3) {
    return (
      <PageContainer narrow>
        <article>
          <PageHeader title={page.title} />
          <Prose blocks={blocks} />
        </article>
      </PageContainer>
    );
  }
  return (
    <PageContainer>
      <article className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_270px]">
        <div>
          <PageHeader title={page.title} />
          <PageIndex items={sections.map((b) => ({ id: b.id, label: b.text }))} />
          <Prose blocks={blocks} />
        </div>
        <nav
          aria-labelledby="h-toc"
          className="hidden self-start border-s border-line ps-6 lg:sticky lg:top-8 lg:mt-24 lg:block"
        >
          <h2 id="h-toc" className="mb-3 text-[14px] font-bold text-ink">
            في هذه الصفحة
          </h2>
          <ol className="space-y-2.5 text-[14px] leading-[1.7] text-soft">
            {sections.map((b) => (
              <li key={b.id}>
                <a href={`#${b.id}`} className="hover:text-ink hover:underline">
                  {b.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </article>
    </PageContainer>
  );
}
