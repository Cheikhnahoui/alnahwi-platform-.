import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { typeUi } from "./content-type-ui";

/** Shortcuts into the library, one per content type of the approved design. */
const TILES = [
  { type: "lecture", title: "محاضرات ودروس", subtitle: "محاضرات ودروس مسجلة" },
  { type: "khawatir", title: "خواطر", subtitle: "تدوينات وأفكار الشيخ" },
  { type: "audio", title: "تسجيل صوتي", subtitle: "مواد صوتية مختارة" },
  { type: "research", title: "بحث", subtitle: "أبحاث ودراسات علمية" },
  { type: "article", title: "مقالات", subtitle: "مقالات ومشاركات علمية" },
  { type: "poem", title: "قصائد الشيخ", subtitle: "قصائد ونصوص علمية" },
] as const;

export function TypeTiles() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-[15px]">
      {TILES.map((t) => {
        const ui = typeUi(t.type);
        return (
          <li key={t.type} className="flex">
            <Link
              href={`/library?type=${t.type}`}
              className="relative flex min-h-[104px] w-full flex-col rounded-lg group border border-line bg-white px-[15px] pb-3 pt-[13px] transition-colors hover:border-ink"
            >
              <span
                aria-hidden
                className="flex h-[34px] w-[36px] items-center justify-center rounded-lg bg-ink text-white"
              >
                <ui.Icon size={19} strokeWidth={1.7} />
              </span>
              <span className="mt-[7px] text-[16px] font-bold lg:text-[13px] leading-tight text-ink">
                {t.title}
              </span>
              <span className="mt-1 text-[13px] leading-snug text-soft lg:text-[10.5px] lg:leading-tight ">
                {t.subtitle}
              </span>
              <ChevronLeft
                aria-hidden
                size={14}
                className="absolute end-3 top-6 lg:top-1/2 lg:-translate-y-1/2 text-ink"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
