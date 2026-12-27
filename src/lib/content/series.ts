/**
 * Lesson series (سلاسل الدروس), with no schema change.
 *
 * A series is a TAG. An item belongs to the series when it carries that tag and its title reads
 * "<tag name> — الدرس N". A tag becomes a series as soon as two published items follow that
 * pattern, so an admin adds a future lesson simply by giving it the series tag and a title such as
 * "متن ابن عاشر — الدرس 39". Pure helpers only (no database), so tests and components can use them.
 */
import { normalizeArabic } from "@/lib/search/arabic";

export type SeriesInfo = {
  /** Field of study, shown above the series name. */
  subject: string;
  /** Short introduction on the series page (optional). */
  intro?: string;
  /** Display order among series (lower first). */
  order: number;
};

/** Optional editorial details per series, keyed by tag slug. Unknown series still work without. */
export const SERIES_INFO: Record<string, SeriesInfo> = {
  "متن-ابن-عاشر": {
    subject: "الفقه المالكي",
    intro:
      "شرح منظومة «المرشد المعين على الضروري من علوم الدين» للإمام عبد الواحد بن عاشر، في العقيدة والفقه المالكي والتصوف، درسًا درسًا.",
    order: 1,
  },
  "مراقي-السعود": {
    subject: "أصول الفقه",
    intro:
      "شرح نظم «مراقي السعود» لسيدي عبد الله بن الحاج إبراهيم العلوي الشنقيطي في أصول الفقه على المذهب المالكي.",
    order: 2,
  },
  "قرة-الأبصار": {
    subject: "السيرة النبوية",
    intro:
      "شرح نظم «قرة الأبصار في سيرة المشفع المختار» للإمام عبد العزيز اللمطي في السيرة النبوية.",
    order: 3,
  },
};

export const MIN_SERIES_LESSONS = 2;

const DASHES = /\s*[—–\-:]\s*/;

/**
 * The lesson number when `title` is "<seriesName> — الدرس N" (any dash, Arabic or Latin digits,
 * diacritics ignored), otherwise null.
 */
export function lessonNumberIn(title: string, seriesName: string): number | null {
  const t = normalizeArabic(title);
  const name = normalizeArabic(seriesName);
  if (!t.startsWith(name)) return null;
  const rest = t.slice(name.length);
  const m = new RegExp(`^${DASHES.source}الدرس\\s+(\\d{1,4})\\b`).exec(rest);
  return m ? Number(m[1]) : null;
}

/** "38 درسًا", "درسان", "5 دروس": Arabic number agreement for a lesson count. */
export function lessonCountLabel(n: number): string {
  if (n === 1) return "درس واحد";
  if (n === 2) return "درسان";
  if (n >= 3 && n <= 10) return `${n} دروس`;
  return `${n} درسًا`;
}

/** Page and breadcrumb titles per content type; the stored type name is a singular card label. */
const TYPE_HEADINGS: Record<string, string> = {
  audio: "الدروس الصوتية",
  lecture: "المحاضرات والدروس",
  participation: "المشاركات العلمية",
  article: "المقالات",
  research: "الأبحاث",
  book: "الكتب",
  khawatir: "الخواطر",
  poem: "قصائد الشيخ",
};
export function typeHeading(key: string, name: string): string {
  return TYPE_HEADINGS[key] ?? name;
}

/**
 * Recordings are dated by when they were delivered. Their publication date on this site is only
 * the day they were added, so cards never show it for them.
 */
const RECORDING_TYPES = new Set(["audio", "lecture", "lesson", "seminar", "participation"]);
export function displayDate(item: {
  typeKey: string;
  recordedAt: Date | null;
  publishedAt: Date | null;
}): Date | null {
  if (item.recordedAt) return item.recordedAt;
  return RECORDING_TYPES.has(item.typeKey) ? null : item.publishedAt;
}
