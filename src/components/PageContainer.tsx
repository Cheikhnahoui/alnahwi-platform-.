export function PageContainer({
  children,
  narrow = false,
}: {
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full px-4 pb-16 pt-10 sm:px-6 sm:pt-14 ${narrow ? "max-w-[780px]" : "max-w-[1104px]"}`}
    >
      {children}
    </div>
  );
}
