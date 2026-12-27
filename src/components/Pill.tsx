/** Small count or fact label. */
export function Pill({
  children,
  onDark = false,
}: {
  children: React.ReactNode;
  onDark?: boolean;
}) {
  return (
    <li
      className={`rounded-full border px-3.5 py-1 text-[14px] font-semibold leading-6 ${
        onDark ? "border-white/25 bg-white/10 text-white" : "border-line bg-surface text-ink"
      }`}
    >
      {children}
    </li>
  );
}
