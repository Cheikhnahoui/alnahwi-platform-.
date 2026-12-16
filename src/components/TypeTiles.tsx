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
              className="group relative flex min-h-[112px] w-full flex-col rounded-xl border border-line bg-[#fffdf8] px-4 pb-4 pt-4 transition-colors hover:border-gold/50 hover:bg-white"
            >
              <span
                aria-hidden
                className="flex h-9 w-9 items-center justify-center rounded-lg"
                style={{ background: ui.tile.bg, color: ui.tile.fg }}
              >
                <ui.Icon size={19} strokeWidth={1.7} />
              </span>
              <span className="mt-2.5 text-[15px] font-bold leading-tight text-ink">{t.title}</span>
              <span className="mt-1 text-[12.5px] leading-snug text-[#5f6b66]">{t.subtitle}</span>
              <ChevronLeft
                aria-hidden
                size={14}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-[#8a8a85] transition-transform group-hover:-translate-x-0.5 group-hover:text-brand"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
