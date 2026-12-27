import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LoadingState } from "@/components/LoadingState";
import { PageContainer } from "@/components/PageContainer";
import { Pill } from "@/components/Pill";
import { PageHeader } from "@/components/PageHeader";
import { seriesPeriod } from "@/components/SeriesIndex";
import { OtherSections } from "@/components/OtherSections";
import { SeriesPlaylist } from "@/components/SeriesPlaylist";
import { getSeriesCached } from "@/lib/content/public";
import { lessonCountLabel, typeHeading } from "@/lib/content/series";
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
          <PageHeader title="سلاسل الدروس" />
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
  const facts = [series.subject, lessonCountLabel(series.count), duration, period].filter(
    Boolean,
  ) as string[];

  return (
    <PageContainer narrow>
      <PageHeader
        calligraphic
        title={series.name}
        lead={series.intro}
        crumbs={[
          { href: "/library", label: "المكتبة" },
          {
            href: `/library?type=${series.typeKey}`,
            label: typeHeading(series.typeKey, series.typeName),
          },
          { label: series.name },
        ]}
      >
        <ul className="mt-5 flex flex-wrap gap-2">
          {facts.map((f) => (
            <Pill key={f} onDark>
              {f}
            </Pill>
          ))}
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
      <OtherSections />
    </PageContainer>
  );
}
