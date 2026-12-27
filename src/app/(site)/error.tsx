"use client";

import { ErrorState } from "@/components/ErrorState";
import { PageHeader } from "@/components/PageHeader";
import { PageContainer } from "@/components/PageContainer";

export default function SiteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <PageContainer narrow>
      <PageHeader title="تعذّر تحميل الصفحة" />
      <ErrorState onRetry={reset} />
    </PageContainer>
  );
}
