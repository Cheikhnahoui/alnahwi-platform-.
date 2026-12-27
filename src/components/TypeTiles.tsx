import Link from "next/link";
import { Arch, type Motif } from "./Artwork";
import { Pill } from "./Pill";

/** Doors into the library, one per content type. */
export const TILES: { type: string; title: string; subtitle: string; motif: Motif }[] = [
  { type: "lecture", title: "محاضرات ودروس", subtitle: "محاضرات ودروس مسجلة", motif: "mic" },
  { type: "audio", title: "تسجيل صوتي", subtitle: "مواد صوتية مختارة", motif: "waves" },
  { type: "khawatir", title: "خواطر", subtitle: "تدوينات وأفكار الشيخ", motif: "lamp" },
  { type: "poem", title: "قصائد الشيخ", subtitle: "قصائد ونصوص علمية", motif: "quill" },
  { type: "article", title: "مقالات", subtitle: "مقالات ومشاركات علمية", motif: "scroll" },
  { type: "research", title: "بحث", subtitle: "أبحاث ودراسات علمية", motif: "book" },
];

function countLabel(n: number): string {
  if (n === 1) return "مادة واحدة";
  if (n === 2) return "مادتان";
  return n >= 3 && n <= 10 ? `${n} مواد` : `${n} مادة`;
}

export function TypeTiles({ counts = {} }: { counts?: Record<string, number> }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
      {TILES.map((t) => (
        <li key={t.type} className="flex">
          <Link
            href={`/library?type=${t.type}`}
            className="group flex w-full flex-col items-center rounded-3xl border border-line bg-white px-3 pb-6 pt-6 text-center shadow-card transition-shadow hover:shadow-lift sm:rounded-[2rem] sm:px-6 sm:pb-8 sm:pt-9"
          >
            <Arch
              motif={t.motif}
              className="w-[68%] max-w-[190px] transition-transform duration-300 group-hover:-translate-y-1.5"
            />
            <span className="mt-4 font-calligraphy text-[1.5rem] font-bold leading-[1.5] text-ink sm:text-[2rem]">
              {t.title}
            </span>
            <span className="mt-1 text-[14px] leading-[1.7] text-soft sm:text-[16px]">
              {t.subtitle}
            </span>
            {counts[t.type] ? (
              <ul className="mt-4">
                <Pill>{countLabel(counts[t.type])}</Pill>
              </ul>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
