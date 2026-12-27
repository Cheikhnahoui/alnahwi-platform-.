/**
 * Imports finished machine transcripts into content_items.transcript.
 * Words are never changed: segments are only joined into paragraphs.
 */
import { and, eq, isNull, sql } from "drizzle-orm";
import * as s from "@/lib/db/schema";
import type { AnyDb } from "@/lib/db/types";

export type Segment = { start: number; end: number; text: string };

const MIN_CHARS = 280;
const MAX_CHARS = 600;
const PAUSE_SECONDS = 0.8;

/** Breaks at a pause once a paragraph is long enough, or anywhere once it is too long. */
export function segmentsToText(segments: Segment[]): string {
  const paragraphs: string[] = [];
  let current = "";
  let lastEnd = 0;
  for (const seg of segments) {
    const text = seg.text.trim();
    if (!text) continue;
    const paused = seg.start - lastEnd >= PAUSE_SECONDS;
    if (current && ((current.length >= MIN_CHARS && paused) || current.length >= MAX_CHARS)) {
      paragraphs.push(current);
      current = "";
    }
    current = current ? `${current} ${text}` : text;
    lastEnd = seg.end;
  }
  if (current) paragraphs.push(current);
  return paragraphs.join("\n\n");
}

export type ImportResult = "written" | "would-write" | "kept" | "missing" | "empty";

/**
 * Writes one transcript if the item has none and is not marked reviewed. An existing text, whether
 * imported earlier or corrected in the admin panel, is never overwritten. updated_at is kept.
 */
export async function importTranscript(
  db: AnyDb,
  id: string,
  text: string,
  dryRun = false,
): Promise<ImportResult> {
  if (!text.trim()) return "empty";
  const [row] = await db
    .select({ transcript: s.contentItems.transcript, reviewed: s.contentItems.transcriptReviewed })
    .from(s.contentItems)
    .where(eq(s.contentItems.id, id));
  if (!row) return "missing";
  if (row.transcript !== null || row.reviewed) return "kept";
  if (dryRun) return "would-write";
  const done = await db
    .update(s.contentItems)
    .set({ transcript: text, updatedAt: sql`${s.contentItems.updatedAt}` })
    .where(
      and(
        eq(s.contentItems.id, id),
        isNull(s.contentItems.transcript),
        eq(s.contentItems.transcriptReviewed, false),
      ),
    )
    .returning({ id: s.contentItems.id });
  return done.length ? "written" : "kept";
}
