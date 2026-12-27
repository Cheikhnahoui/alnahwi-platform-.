import { parseVerse } from "@/lib/content/blocks";

/** A poem set as classical verse: the two hemistichs of each line face each other. */
export function Verse({ text }: { text: string | null }) {
  return (
    <div className="space-y-5 font-verse text-[1.375rem] leading-[2] text-body sm:space-y-2 sm:text-[1.5rem]">
      {parseVerse(text).map((line, i) =>
        line.kind === "bayt" ? (
          <p key={i} className="grid sm:grid-cols-2 sm:gap-x-10">
            <span className="hemistich">{line.first}</span>{" "}
            <span className="hemistich text-end">{line.second}</span>
          </p>
        ) : (
          <p key={i} className="whitespace-pre-line text-center">
            {line.text}
          </p>
        ),
      )}
    </div>
  );
}
