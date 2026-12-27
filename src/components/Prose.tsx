import type { Block, ListEntry } from "@/lib/content/blocks";

function Entry({ item }: { item: ListEntry }) {
  return item.label ? (
    <>
      <strong className="font-semibold text-ink">{item.label}:</strong> {item.text}
    </>
  ) : (
    item.text
  );
}

/** Typesets parsed text: section headings, lists and paragraphs. */
export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="max-w-[66ch] text-[1.125rem] leading-[2] text-body">
      {blocks.map((b, i) => {
        if (b.kind === "heading") {
          return b.level === 2 ? (
            <h2
              key={i}
              id={b.id}
              className="mb-3 mt-12 scroll-mt-6 text-[1.5rem] font-bold leading-snug text-ink first:mt-0"
            >
              {b.text}
            </h2>
          ) : (
            <h3 key={i} id={b.id} className="mb-2 mt-8 text-[1.1875rem] font-bold text-ink">
              {b.text}
            </h3>
          );
        }
        if (b.kind === "ordered") {
          return (
            <ol
              key={i}
              start={b.start}
              className="my-5 list-decimal space-y-2 ps-7 marker:font-semibold marker:text-gold"
            >
              {b.items.map((item, j) => (
                <li key={j} className="ps-1">
                  <Entry item={item} />
                </li>
              ))}
            </ol>
          );
        }
        if (b.kind === "bullets") {
          return (
            <ul key={i} className="my-5 list-disc space-y-2 ps-7 marker:text-gold">
              {b.items.map((item, j) => (
                <li key={j} className="ps-1">
                  <Entry item={item} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="my-5 whitespace-pre-line first:mt-0">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}
