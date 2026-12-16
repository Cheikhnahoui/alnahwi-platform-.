import Link from "next/link";
import { Calendar, Clock, Feather, FileText, Play } from "lucide-react";
import type { ContentListItem } from "@/lib/content/queries";
import { displayDate } from "@/lib/content/series";
import { formatDate, formatDurationWords, safeHttpUrl } from "@/lib/format";
import { typeUi } from "./content-type-ui";

const ACTION_ICON = { play: Play, file: FileText, feather: Feather } as const;
const ACTION_LABEL = { play: "استماع ومشاهدة", file: "قراءة", feather: "قراءة" } as const;

/**
 * One material in a grid. Typography carries the card: no placeholder artwork. A picture is shown
 * only when the item really has one (its own, or its video's).
 */
export function ContentCard({ item }: { item: ContentListItem }) {
  const date = formatDate(displayDate(item));
  const duration = formatDurationWords(item.durationSeconds);
  const thumb = safeHttpUrl(item.thumbnailUrl);
  const ui = typeUi(item.typeKey);
  const Action = ACTION_ICON[ui.action];
  return (
    <article className="group relative flex w-full flex-col rounded-xl border border-line bg-[#fffdf8] p-5 transition-colors focus-within:border-brand hover:border-gold/50 hover:bg-white">
      {thumb && (
        // External thumbnail hosts are not known in advance, so next/image is not used here.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={thumb}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="-mx-1 -mt-1 mb-4 aspect-video w-[calc(100%+0.5rem)] rounded-lg object-cover"
        />
      )}
      <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-gold">
        <ui.Icon aria-hidden size={14} strokeWidth={1.8} />
        {item.typeName}
      </p>
      <h3 className="mt-2 line-clamp-2 text-[16px] font-bold leading-[1.65] text-ink">
        <Link
          href={`/library/${encodeURIComponent(item.slug)}`}
          className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
        >
          {item.title}
        </Link>
      </h3>
      {item.summary && (
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.8] text-[#5f6b66]">
          {item.summary}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4">
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#5f6b66]">
          {date && (
            <li className="flex items-center gap-1.5">
              <Calendar aria-hidden size={13} />
              {date}
            </li>
          )}
          {duration && (
            <li className="flex items-center gap-1.5">
              <Clock aria-hidden size={13} />
              {duration}
            </li>
          )}
        </ul>
        <span
          aria-hidden
          title={ACTION_LABEL[ui.action]}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-white"
        >
          <Action size={13} />
        </span>
      </div>
    </article>
  );
}
