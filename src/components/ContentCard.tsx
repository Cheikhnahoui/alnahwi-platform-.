import Link from "next/link";
import { Calendar, Clock, Feather, FileText, Play } from "lucide-react";
import type { ContentListItem } from "@/lib/content/queries";
import { displayDate } from "@/lib/content/series";
import { formatDateNumeric, formatDurationWords, safeHttpUrl } from "@/lib/format";
import { typeUi } from "./content-type-ui";

const ACTION_ICON = { play: Play, file: FileText, feather: Feather } as const;

export function ContentCard({ item, photo = false }: { item: ContentListItem; photo?: boolean }) {
  // Recordings are dated by when they were given, never by the day they were added.
  const date = formatDateNumeric(displayDate(item));
  const duration = formatDurationWords(item.durationSeconds);
  const thumb = safeHttpUrl(item.thumbnailUrl);
  const ui = typeUi(item.typeKey);
  const Action = ACTION_ICON[ui.action];
  return (
    <article className="relative flex w-full flex-col overflow-hidden rounded-lg border border-line bg-[#faf9f5] shadow-card transition-colors focus-within:border-brand hover:border-brand/40">
      <div
        className={`relative w-full overflow-hidden ${photo ? "aspect-video" : "aspect-[3.94/1]"}`}
      >
        {thumb ? (
          // External thumbnail hosts are not known in advance, so next/image is not used here.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="relative flex h-full w-full items-center justify-center"
            style={{ background: ui.tile.bg, color: ui.tile.fg }}
          >
            <span className="pattern-lattice absolute inset-0 opacity-[.09]" />
            <ui.Icon size={22} strokeWidth={1.3} className="relative opacity-35" />
          </div>
        )}
        <span
          className="absolute start-2.5 top-2 rounded-md px-2.5 py-0.5 text-[13px] font-semibold leading-6 lg:text-[11px] lg:leading-5 shadow-[0_1px_3px_rgba(0,0,0,0.12)]"
          style={{ background: ui.badge.bg, color: ui.badge.fg }}
        >
          {item.typeName}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-4 pb-3 pt-3 lg:px-3.5 lg:pb-2.5 lg:pt-1.5">
        <h3 className="text-[16px] font-bold leading-[1.6] lg:line-clamp-2 lg:text-[12.5px] lg:leading-snug text-ink">
          <Link
            href={`/library/${encodeURIComponent(item.slug)}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-[#6b6b66] lg:text-[10.5px]">
            {date && (
              <li className="flex items-center gap-1">
                <Calendar aria-hidden size={12} />
                <span className="ltr-isolate">{date}</span>
              </li>
            )}
            {duration && (
              <li className="flex items-center gap-1">
                <Clock aria-hidden size={12} />
                {duration}
              </li>
            )}
          </ul>
          <span
            aria-hidden
            className="flex h-9 w-9 shrink-0 lg:h-6 lg:w-6 items-center justify-center rounded-full bg-[#eceae4] text-ink"
          >
            <Action className="size-4 lg:size-[11px]" />
          </span>
        </div>
      </div>
    </article>
  );
}
