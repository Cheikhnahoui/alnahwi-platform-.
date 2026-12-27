/**
 * Reads the structure already present in plain admin text (numbered sections, lists, couplets) so
 * pages can typeset it. Pure functions: the wording is never changed, and the result is rendered
 * as text nodes, so admin text still cannot inject markup.
 */
import { toParagraphs } from "@/lib/format";

export type ListEntry = { label: string | null; text: string };
export type Block =
  | { kind: "heading"; level: 2 | 3; text: string; id: string }
  | { kind: "ordered"; start: number; items: ListEntry[] }
  | { kind: "bullets"; items: ListEntry[] }
  | { kind: "paragraph"; text: string };

const DIACRITICS = /[\u064B-\u0652\u0670]/g;
const ORDINAL = /^(أولا|ثانيا|ثالثا|رابعا|خامسا|سادسا|سابعا|ثامنا|تاسعا|عاشرا)\s*[:：]\s*\S/;
const CLOSING = /^(ال)?(خاتمة|مقدمة)\s*:?$/;
const NUMBERED = /^(\d{1,2})[.)]\s+(.+)$/;
const BULLET = /^[*•]\s+(.+)$/;
const MAX_HEADING = 90;
const MAX_LABEL = 45;

function headingLevel(text: string): 2 | 3 | null {
  if (text.length > MAX_HEADING || text.includes("\n")) return null;
  const bare = text.replace(DIACRITICS, "");
  if (ORDINAL.test(bare) || CLOSING.test(bare)) return 2;
  return text.endsWith("؟") && text.length <= 60 ? 3 : null;
}

/** "حفظ القرآن: بدأ رحلته…" -> label + text, when the part before the colon is short. */
function entry(line: string): ListEntry {
  const at = line.indexOf(":");
  const rest = line.slice(at + 1).trim();
  return at > 0 && at <= MAX_LABEL && rest
    ? { label: line.slice(0, at).trim(), text: rest }
    : { label: null, text: line };
}

export function parseBlocks(body: string | null | undefined): Block[] {
  const out: Block[] = [];
  for (const text of toParagraphs(body)) {
    const level = headingLevel(text);
    if (level) {
      out.push({ kind: "heading", level, text, id: `s-${out.length + 1}` });
      continue;
    }
    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    const numbered = lines.map((l) => NUMBERED.exec(l));
    if (numbered.every((m) => m !== null)) {
      const start = Number(numbered[0][1]);
      const inOrder = numbered.every((m, i) => Number(m[1]) === start + i);
      if (inOrder) {
        const items = numbered.map((m) => entry(m[2]));
        const prev = out.at(-1);
        // "1. …" and "2. …" written as separate paragraphs are still one list.
        if (prev?.kind === "ordered" && prev.start + prev.items.length === start)
          prev.items.push(...items);
        else out.push({ kind: "ordered", start, items });
        continue;
      }
    }
    const bullets = lines.map((l) => BULLET.exec(l));
    if (bullets.every((m) => m !== null)) {
      out.push({ kind: "bullets", items: bullets.map((m) => entry(m[1])) });
      continue;
    }
    out.push({ kind: "paragraph", text });
  }
  return out;
}

/** One line of verse (two hemistichs), or a paragraph that is not a couplet. */
export type VerseLine =
  { kind: "bayt"; first: string; second: string } | { kind: "text"; text: string };

export function parseVerse(body: string | null | undefined): VerseLine[] {
  return toParagraphs(body).map((p) => {
    const lines = p
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    return lines.length === 2
      ? { kind: "bayt", first: lines[0], second: lines[1] }
      : { kind: "text", text: p };
  });
}

/** Opening paragraph for a teaser; never cut in the middle of a word. */
export function excerpt(body: string | null | undefined, max = 420): string | null {
  const first = toParagraphs(body)[0];
  if (!first) return null;
  if (first.length <= max) return first;
  const cut = first.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s،؛:.]+$/, "")}…`;
}
