export function PageContainer({
  children,
  narrow = false,
}: {
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <div
      className={`mx-auto w-full px-4 pb-20 pt-10 sm:px-6 sm:pt-14 ${narrow ? "max-w-[860px]" : "max-w-[1200px]"}`}
    >
      {children}
    </div>
  );
}
