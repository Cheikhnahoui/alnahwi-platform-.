import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoadingState } from "@/components/LoadingState";
import { PageContainer } from "@/components/PageContainer";
import { PageHeader } from "@/components/PageHeader";
import { seriesPeriod } from "@/components/SeriesCard";
import { SeriesPlaylist } from "@/components/SeriesPlaylist";
import { getSeriesCached } from "@/lib/content/public";
import { lessonCountLabel } from "@/lib/content/series";
import { formatDate, formatDurationWords, safeDecode } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await getSeriesCached(safeDecode((await params).slug));
  if (!found) return { title: "السلسلة غير موجودة", robots: { index: false } };
  const { series } = found;
  const url = `/series/${encodeURIComponent(series.slug)}`;
  const description =
    series.intro ??
    `${lessonCountLabel(series.count)} من شرح ${series.name} للشيخ عبد الرحمن النحوي.`;
  return {
    title: series.name,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title: series.name, description, url, locale: "ar" },
  };
}

export default function SeriesPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <PageContainer narrow>
          <LoadingState cards={3} layout="list" />
        </PageContainer>
      }
    >
      <SeriesView params={params} />
    </Suspense>
  );
}

async function SeriesView({ params }: Props) {
  const found = await getSeriesCached(safeDecode((await params).slug));
  if (!found) notFound();
  const { series, lessons } = found;
  const period = seriesPeriod(series);
  const duration = formatDurationWords(series.totalSeconds);
  const facts = [lessonCountLabel(series.count), duration, period].filter(Boolean) as string[];

  return (
    <PageContainer narrow>
      <PageHeader
        calligraphic
        eyebrow={series.subject ?? series.typeName}
        title={series.name}
        lead={series.intro}
        crumbs={[
          { href: "/library", label: "المكتبة" },
          { href: `/library?type=${series.typeKey}`, label: series.typeName },
          { label: series.name },
        ]}
      >
        <ul className="mt-5 flex flex-wrap gap-2 text-[13px]">
          {facts.map((f) => (
            <li
              key={f}
              className="rounded-full border border-line bg-[#fffdf8] px-3 py-1 text-[#3b4a4a]"
            >
              {f}
            </li>
          ))}
          <li className="rounded-full border border-line bg-[#fffdf8] px-3 py-1 text-[#3b4a4a]">
            الشيخ عبد الرحمن النحوي
          </li>
        </ul>
      </PageHeader>
      <SeriesPlaylist
        lessons={lessons.map((l) => ({
          id: l.id,
          slug: l.slug,
          number: l.number,
          date: formatDate(l.recordedAt),
          src: l.audioUrl,
        }))}
      />
    </PageContainer>
  );
}
