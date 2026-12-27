import Link from "next/link";
import type { FullTextItem } from "@/lib/content/queries";
import { toParagraphs } from "@/lib/format";
import { PageIndex } from "./PageIndex";
import { Verse } from "./Verse";

function OpenItem({ slug }: { slug: string }) {
  // No written text (e.g. a recording): send the reader to the item's own page.
  return (
    <Link
      href={`/library/${encodeURIComponent(slug)}`}
      className="inline-block py-2 font-semibold text-brand underline underline-offset-4"
    >
      فتح المادة
    </Link>
  );
}

/** Every poem in full, one after another, set as verse. */
export function PoemList({ items }: { items: FullTextItem[] }) {
  return (
    <div className="space-y-8">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-3xl border border-line bg-white px-4 py-9 shadow-card sm:px-10 sm:py-12"
        >
          <h2 className="mx-auto max-w-[46ch] text-center text-[1.1875rem] font-bold leading-[1.9] text-ink">
            {item.title}
          </h2>
          {item.summary && (
            <p className="mt-4 whitespace-pre-line text-center text-[1.0625rem] text-soft">
              {item.summary}
            </p>
          )}
          {item.description ? (
            <div className="mt-8">
              <Verse text={item.description} />
            </div>
          ) : (
            !item.summary && (
              <p className="mt-5 text-center">
                <OpenItem slug={item.slug} />
              </p>
            )
          )}
        </article>
      ))}
    </div>
  );
}

/** Every post with its complete text. The title stays beside its text on wide screens. */
export function FullPosts({ items }: { items: FullTextItem[] }) {
  return (
    <>
      {items.length > 3 && (
        <PageIndex items={items.map((i) => ({ id: `p-${i.id}`, label: i.title }))} />
      )}
      <div className="space-y-8">
        {items.map((item) => (
          <article
            key={item.id}
            id={`p-${item.id}`}
            className="grid scroll-mt-24 gap-x-12 gap-y-4 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-10 lg:grid-cols-[280px_minmax(0,1fr)]"
          >
            <h2 className="text-[1.375rem] font-bold leading-[1.6] text-ink lg:sticky lg:top-28 lg:self-start">
              {item.title}
            </h2>
            <div className="max-w-[66ch] space-y-5 text-[1.125rem] leading-[2] text-body">
              {item.summary && (
                <p className="whitespace-pre-line font-medium text-ink">{item.summary}</p>
              )}
              {toParagraphs(item.description).map((p, i) => (
                // whitespace-pre-line keeps the author's single line breaks.
                <p key={i} className="whitespace-pre-line">
                  {p}
                </p>
              ))}
              {!item.summary && !item.description && (
                <p>
                  <OpenItem slug={item.slug} />
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
