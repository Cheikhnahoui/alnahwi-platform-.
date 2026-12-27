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
    <div className="mb-6 flex items-center justify-between gap-4">
      <h2 className="font-calligraphy text-[1.875rem] font-bold leading-[1.5] text-ink sm:text-[2.25rem]">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="flex min-h-11 shrink-0 items-center gap-1.5 text-[15px] font-semibold text-ink underline-offset-4 hover:underline"
        >
          {linkLabel}
          <ArrowLeft aria-hidden size={16} />
        </Link>
      )}
    </div>
  );
}
