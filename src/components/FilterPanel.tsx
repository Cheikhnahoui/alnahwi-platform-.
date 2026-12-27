import Link from "next/link";
import type { ListFilters } from "@/lib/content/params";
import { hasActiveFilters } from "@/lib/content/params";
import type { CategorySummary } from "@/lib/content/queries";

const field =
  "h-12 rounded-full border border-[#8c8c8c] bg-white px-5 text-[1rem] text-ink outline-none transition-colors focus:border-brand focus:ring-1 focus:ring-brand";
const select = `${field} min-w-0 flex-1 sm:flex-none`;

/** GET form with search + filters + sort. `categories` omitted = no category filter. */
export function FilterPanel({
  action,
  filters,
  types,
  categories,
}: {
  action: string;
  filters: ListFilters;
  types: { key: string; name: string }[];
  categories?: CategorySummary[];
}) {
  const flat = categories?.flatMap((c) => [
    { slug: c.slug, name: c.name },
    ...c.children.map((k) => ({ slug: k.slug, name: `${c.name} › ${k.name}` })),
  ]);
  return (
    <form
      action={action}
      method="get"
      role="search"
      className="flex flex-wrap items-center gap-2.5"
    >
      <label htmlFor="f-q" className="sr-only">
        كلمات البحث
      </label>
      <input
        id="f-q"
        name="q"
        type="search"
        defaultValue={filters.q}
        maxLength={100}
        placeholder="ابحث بالعنوان أو الوصف أو الوسوم"
        className={`${field} min-w-0 basis-full lg:flex-1 lg:basis-0`}
      />
      <label htmlFor="f-type" className="sr-only">
        نوع المادة
      </label>
      <select id="f-type" name="type" defaultValue={filters.type} className={select}>
        <option value="">كل الأنواع</option>
        {types.map((t) => (
          <option key={t.key} value={t.key}>
            {t.name}
          </option>
        ))}
      </select>
      {flat && flat.length > 0 && (
        <>
          <label htmlFor="f-category" className="sr-only">
            التصنيف
          </label>
          <select
            id="f-category"
            name="category"
            defaultValue={filters.category}
            className={select}
          >
            <option value="">كل التصنيفات</option>
            {flat.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </>
      )}
      <label htmlFor="f-sort" className="sr-only">
        الترتيب
      </label>
      <select id="f-sort" name="sort" defaultValue={filters.sort} className={select}>
        <option value="newest">الأحدث أولًا</option>
        <option value="title">حسب العنوان</option>
      </select>
      <button
        type="submit"
        className="h-12 basis-full rounded-full sm:basis-auto bg-brand px-7 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
      >
        بحث
      </button>
      {hasActiveFilters(filters) && (
        <Link
          href={action}
          className="px-2 py-3 text-[15px] text-brand underline-offset-4 hover:underline"
        >
          إزالة الفلاتر
        </Link>
      )}
    </form>
  );
}
