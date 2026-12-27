import { toParagraphs } from "@/lib/format";

/** Longer texts start folded so the rest of the page stays within reach. */
const FOLD_ABOVE_CHARS = 1200;

/** The written text of a recording. Renders nothing when the item has none. */
export function LessonTranscript({
  text,
  reviewed,
}: {
  text: string | null | undefined;
  reviewed: boolean;
}) {
  const paragraphs = toParagraphs(text);
  if (paragraphs.length === 0) return null;
  const body = (
    <div className="mt-4 max-w-[66ch] space-y-5 text-[1.125rem] leading-[2] text-body">
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
  return (
    <section
      dir="rtl"
      className="mt-10 rounded-3xl border border-line bg-white p-5 shadow-card sm:p-8"
      aria-labelledby="h-transcript"
    >
      <h2
        id="h-transcript"
        className="font-calligraphy text-[1.75rem] font-bold leading-[1.5] text-ink"
      >
        نص الدرس
      </h2>
      {!reviewed && (
        <p
          role="note"
          className="mt-3 max-w-[66ch] border-s-2 border-line ps-4 text-[15px] leading-[1.9] text-soft"
        >
          هذا نص مُستخرَج آليًّا من التسجيل ولم يُراجَع بعد، وقد تقع فيه أخطاء في الألفاظ، ومنها
          الآيات والأحاديث والأبيات. والمعتمَد هو التسجيل الصوتي.
        </p>
      )}
      {(text ?? "").length > FOLD_ABOVE_CHARS ? (
        <details className="mt-3">
          <summary className="inline-flex min-h-11 cursor-pointer items-center text-[15px] font-semibold text-brand underline-offset-4 hover:underline">
            عرض النص كاملًا
          </summary>
          {body}
        </details>
      ) : (
        body
      )}
    </section>
  );
}
