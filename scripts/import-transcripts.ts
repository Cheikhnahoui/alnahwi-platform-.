/**
 * Publishes finished lesson transcripts (made locally with faster-whisper) on the site.
 *
 *   npx tsx scripts/import-transcripts.ts --dir ../nahwi-transcripts-work --dry-run
 *   npx tsx scripts/import-transcripts.ts --dir ../nahwi-transcripts-work --limit 1
 *
 * Reads <dir>/transcripts/<content item id>.json ({ id, excluded, segments }). Files marked
 * `excluded` are skipped. An item that already has a transcript is never touched, and an item
 * imported once is not imported again (<dir>/imported.json), so a text removed in the admin
 * panel stays removed. New text appears within minutes: public reads are cached with
 * cacheLife("minutes").
 */
import "dotenv/config";
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as s from "../src/lib/db/schema";
import type { AnyDb } from "../src/lib/db/types";
import {
  importTranscript,
  segmentsToText,
  type Segment,
} from "../src/lib/content/transcript-import";

const argv = process.argv.slice(2);
const opt = (n: string) => {
  const i = argv.indexOf(`--${n}`);
  return i > -1 ? argv[i + 1] : undefined;
};
const DRY = argv.includes("--dry-run");
const LIMIT = opt("limit") ? Number(opt("limit")) : Infinity;
if (!(LIMIT > 0)) throw new Error("--limit must be a positive number");
const DIR = path.resolve(opt("dir") ?? "../nahwi-transcripts-work");

type Item = { id: string; title: string };
type File = { id: string; excluded: string | null; segments: Segment[] };

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const items: Item[] = JSON.parse(readFileSync(path.join(DIR, "published-audio.json"), "utf8"));
  const titles = new Map(items.map((i) => [i.id, i.title]));
  const logPath = path.join(DIR, "imported.json");
  const imported: Record<string, string> = existsSync(logPath)
    ? JSON.parse(readFileSync(logPath, "utf8"))
    : {};
  const folder = path.join(DIR, "transcripts");
  const names = readdirSync(folder).filter((n) => n.endsWith(".json"));

  const pool = new Pool({ connectionString: url });
  let written = 0;
  try {
    const db = drizzle(pool, { schema: s }) as unknown as AnyDb;
    for (const name of names) {
      if (written >= LIMIT) break;
      const file: File = JSON.parse(readFileSync(path.join(folder, name), "utf8"));
      const title = titles.get(file.id);
      if (!title || name !== `${file.id}.json`) {
        console.log(`unknown item, skipped: ${name}`);
        continue;
      }
      if (imported[file.id]) continue;
      if (file.excluded) {
        console.log(`excluded (${file.excluded}): ${title}`);
        continue;
      }
      const result = await importTranscript(db, file.id, segmentsToText(file.segments), DRY);
      console.log(`${result}: ${title}`);
      if (result === "written" || result === "would-write") written++;
      if (result === "written") {
        imported[file.id] = new Date().toISOString();
        writeFileSync(`${logPath}.tmp`, JSON.stringify(imported, null, 1));
        renameSync(`${logPath}.tmp`, logPath);
      }
    }
  } finally {
    await pool.end();
  }
  console.log(`${DRY ? "Would write" : "Wrote"} ${written} transcript(s).`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
