import type { ContentListItem } from "@/lib/content/queries";
import { safeHttpUrl } from "@/lib/format";
import { ContentCard } from "./ContentCard";

const COLUMNS = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export function ContentGrid({
  items,
  columns = 3,
}: {
  items: ContentListItem[];
  columns?: keyof typeof COLUMNS;
}) {
  // Coloured bands and photographs share a row, so photographs are only shown whole when every
  // card has one.
  const photos = items.length > 0 && items.every((i) => safeHttpUrl(i.thumbnailUrl));
  return (
    <ul className={`grid gap-4 sm:gap-6 ${COLUMNS[columns]}`}>
      {items.map((item) => (
        <li key={item.id} className="flex">
          <ContentCard item={item} photo={photos} />
        </li>
      ))}
    </ul>
  );
}
