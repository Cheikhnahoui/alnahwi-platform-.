/** Skeleton shown while content streams in. Respects reduced motion via globals.css. */
export function LoadingState({
  cards = 6,
  layout = "grid",
}: {
  cards?: number;
  layout?: "grid" | "list";
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">جارٍ التحميل…</span>
      <ul
        aria-hidden
        className={layout === "grid" ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}
      >
        {Array.from({ length: cards }, (_, i) => (
          <li
            key={i}
            className={`animate-pulse rounded-3xl border border-line bg-[#ffffff] p-5 ${layout === "grid" ? "h-44" : "h-20"}`}
          >
            <span className="block h-3 w-20 rounded bg-[#ededed]" />
            <span className="mt-4 block h-4 w-3/4 rounded bg-[#e6e6e6]" />
            {layout === "grid" && <span className="mt-3 block h-4 w-1/2 rounded bg-[#e6e6e6]" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
