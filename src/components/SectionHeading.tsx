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
    <div className="mb-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-[15px]">
        <h2 className="text-[1.375rem] font-bold leading-tight text-ink">{title}</h2>
        <span aria-hidden className="flex items-center gap-1">
          <span className="h-px w-10 bg-gold/70" />
          <span className="h-1 w-1 rotate-45 bg-gold" />
        </span>
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-2 py-1 text-[14px] font-medium text-brand hover:bg-[#efeadf]"
        >
          {linkLabel}
          <ArrowLeft aria-hidden size={14} />
        </Link>
      )}
    </div>
  );
}
