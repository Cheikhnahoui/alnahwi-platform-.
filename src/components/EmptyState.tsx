import Link from "next/link";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#d9d2c3] bg-[#fffdf8] px-6 py-14 text-center">
      <span aria-hidden className="mx-auto mb-4 flex w-fit items-center gap-1.5">
        <span className="h-px w-8 bg-gold/60" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        <span className="h-px w-8 bg-gold/60" />
      </span>
      <p className="text-[1.125rem] font-bold text-ink">{title}</p>
      {description && (
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-[1.9] text-[#5f6b66]">
          {description}
        </p>
      )}
      {action && (
        <Link
          href={action.href}
          className="mt-6 inline-block rounded-full border border-brand px-5 py-2 text-[14px] font-semibold text-brand transition-colors hover:bg-brand hover:text-white"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
