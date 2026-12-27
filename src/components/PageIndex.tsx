/** Phone and tablet version of a long page's index: closed by default, needs no JavaScript. */
export function PageIndex({ items }: { items: { id: string; label: string }[] }) {
  return (
    <details className="mb-8 rounded-lg border border-line bg-surface lg:hidden">
      <summary className="cursor-pointer px-4 py-3 text-[1rem] font-bold text-ink">
        في هذه الصفحة
      </summary>
      <ol className="border-t border-line px-4 py-1">
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} className="block py-2.5 text-[1rem] leading-[1.7] text-body">
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
