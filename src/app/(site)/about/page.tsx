import { Suspense } from "react";
import { LoadingState } from "@/components/LoadingState";
import { PageHeader } from "@/components/PageHeader";
import { PageContainer } from "@/components/PageContainer";
import { StaticPageView, staticPageMetadata } from "@/components/StaticPageView";

export function generateMetadata() {
  return staticPageMetadata("about", "عن الشيخ");
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <PageContainer narrow>
          <PageHeader title="عن الشيخ" />
          <LoadingState cards={1} />
        </PageContainer>
      }
    >
      <StaticPageView pageKey="about" fallbackTitle="عن الشيخ" />
    </Suspense>
  );
}
