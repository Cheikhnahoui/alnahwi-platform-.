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
    <article className="relative flex w-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition-shadow focus-within:shadow-lift hover:shadow-lift">
      <div
        className={`relative w-full overflow-hidden ${photo ? "aspect-video" : "aspect-[2.6/1]"}`}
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
            className="relative flex h-full w-full items-center night justify-center text-white"
          >
            <span className="pattern-lattice absolute inset-0 opacity-40" />
            <ui.Icon size={34} strokeWidth={1.3} className="relative" />
          </div>
        )}
        <span className="absolute start-3 top-3 rounded-full bg-white px-3 py-0.5 text-[13px] font-semibold leading-6 text-ink">
          {item.typeName}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <h3 className="text-[17px] font-bold leading-[1.65] text-ink">
          <Link
            href={`/library/${encodeURIComponent(item.slug)}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {item.title}
          </Link>
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-soft">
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
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white"
          >
            <Action className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
