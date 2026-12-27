import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function SectionHeading({
  title,
  href,
  linkLabel = "عرض الكل",
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 border-t-2 border-ink pt-4">
      <h2 className="text-[22px] font-bold lg:text-[20px] leading-tight text-ink">{title}</h2>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1.5 py-2 text-[15px] font-medium text-ink lg:py-0 lg:text-[12px] hover:underline"
        >
          {linkLabel}
          <ArrowLeft aria-hidden size={14} />
        </Link>
      )}
    </div>
  );
}
