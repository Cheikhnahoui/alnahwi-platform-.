/**
 * Imports Sheikh Abdulrahman al-Nahwi's recorded lessons from محظرة المنارة
 * (https://manara.mahdra.com) into the library as "تسجيل صوتي" (audio) items.
 * The Sheikh agreed to republishing them. Audio files are COPIED into our Vercel Blob store.
 *
 *   npx tsx scripts/import-manara.ts --dry-run            # plan only: no upload, no write
 *   npx tsx scripts/import-manara.ts --limit 3            # import the first 3 new lessons
 *   npx tsx scripts/import-manara.ts                      # import everything not yet imported
 *
 * Options:
 *   --dry-run              Scrape and measure, read the database, change nothing.
 *   --limit N              Import at most N new lessons.
 *   --publish              Publish each new item (default: leave it as a draft for review).
 *   --one-per-series       Take only the first new lesson of each series (a small trial run).
 *   --actor-email EMAIL    Admin recorded as the author (default: the first active super admin).
 *
 * Idempotent: a lesson whose Manara page is already an item's original_source_url is skipped.
 * Lessons without an audio file (text only) are skipped and listed.
 */
import "dotenv/config";
import { put } from "@vercel/blob";
import { and, asc, eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as s from "../src/lib/db/schema";
import type { AnyDb } from "../src/lib/db/types";
import { ROLES, type RoleKey } from "../src/lib/auth/permissions";
import { createContent, transition, type Actor } from "../src/lib/admin/content";
import type { ContentData } from "../src/lib/admin/content-input";
import { normalizeArabic } from "../src/lib/search/arabic";
import { registerStoredFile, releaseStoredFiles } from "../src/lib/storage/files";
import { UPLOAD_TYPES, uploadExt } from "../src/lib/storage/media-types";
import { vercelBlobStore } from "../src/lib/storage/store";

const BASE = "https://manara.mahdra.com";
const SHEIKH_PAGE = `${BASE}/shuyukh/abderrahmane-nahwi`;
const INTRO_AUDIO = `${BASE}/wp-content/uploads/2025/02/intro.mp3`;
const SOURCE_NAME = "محظرة المنارة الشنقيطية الكبرى";
const SERIES_PATHS = ["/fiqh/ibn-ashir", "/fiqh/maraqi", "/sira/qurrat", "/sira/tawari"];
const UA = "nahwi-site-importer/1.0";

/* ───────────── CLI ───────────── */

const argv = process.argv.slice(2);
const flag = (n: string) => argv.includes(`--${n}`);
function opt(n: string): string | undefined {
  const i = argv.indexOf(`--${n}`);
  return i > -1 ? argv[i + 1] : undefined;
}
const DRY = flag("dry-run");
const PUBLISH = flag("publish");
const ONE_PER_SERIES = flag("one-per-series");
const LIMIT = opt("limit") ? Number(opt("limit")) : Infinity;
if (!(LIMIT > 0)) throw new Error("--limit must be a positive number");

/* ───────────── Scraping ───────────── */

type Planned = {
  title: string;
  seriesName: string;
  subjectName: string | null;
  lessonNumber: number | null;
  pageUrl: string;
  audioUrl: string;
  recordedAt: Date | null;
  sizeBytes: number | null;
};
type Skipped = { pageUrl: string; title: string; reason: string };

async function fetchText(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA } });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.text();
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function headSize(url: string): Promise<number | null> {
  try {
    const res = await fetch(url, { method: "HEAD", headers: { "user-agent": UA } });
    const n = Number(res.headers.get("content-length"));
    return res.ok && n > 0 ? n : null;
  } catch {
    return null;
  }
}

const decode = (t: string) =>
  t
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

const MONTHS: Record<string, number> = {
  يناير: 1,
  جانفي: 1,
  فبراير: 2,
  فيفري: 2,
  مارس: 3,
  أبريل: 4,
  ابريل: 4,
  أفريل: 4,
  مايو: 5,
  ماي: 5,
  يونيو: 6,
  جوان: 6,
  يوليو: 7,
  جويلية: 7,
  أغسطس: 8,
  اغسطس: 8,
  أوت: 8,
  سبتمبر: 9,
  أكتوبر: 10,
  اكتوبر: 10,
  نوفمبر: 11,
  ديسمبر: 12,
};

function parseArabicDate(html: string): Date | null {
  const re = new RegExp(`(\\d{1,2}) (${Object.keys(MONTHS).join("|")}) (\\d{4})`);
  const m = re.exec(html);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[3]), MONTHS[m[2]] - 1, Number(m[1])));
  return Number.isNaN(d.getTime()) ? null : d;
}

function lessonNumber(h1: string, path: string): number | null {
  const digits = normalizeArabic(h1).match(/\d+/);
  if (digits) return Number(digits[0]);
  const last = path.split("/").pop() ?? "";
  return /^\d+$/.test(last) ? Number(last) : null;
}

async function scrapeSeries(path: string, planned: Planned[], skipped: Skipped[]) {
  const html = await fetchText(BASE + path);
  // <title>متن ابن عاشر — الفقه المالكي — محظرة المنارة</title>
  const titleParts = decode(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] ?? "").split(" — ");
  const h1 = decode(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(html)?.[1] ?? "");
  const seriesName = titleParts[0] || h1;
  const subjectName = titleParts.length > 2 ? titleParts[1] : null;

  const esc = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const links = [
    ...new Set(
      [...html.matchAll(new RegExp(`href="(?:${BASE})?(${esc}/[^"/#?]+)/?"`, "g"))].map(
        (m) => m[1],
      ),
    ),
  ];
  // Numbered lessons in order, then any named ones (e.g. /akhir, the last lesson).
  const num = (p: string) => Number(p.split("/").pop());
  links.sort((a, b) => {
    const [x, y] = [num(a), num(b)];
    if (Number.isNaN(x) && Number.isNaN(y)) return a.localeCompare(b);
    if (Number.isNaN(x)) return 1;
    if (Number.isNaN(y)) return -1;
    return x - y;
  });

  let lastNumber = 0;
  for (const lp of links) {
    const pageUrl = BASE + lp;
    const page = await fetchText(pageUrl);
    const lh1 = decode(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(page)?.[1] ?? "") || lp;
    let n = lessonNumber(lh1, lp);
    if (n === null) n = lastNumber + 1; // e.g. "/akhir": the lesson after the last numbered one
    lastNumber = Math.max(lastNumber, n);
    const audio =
      /(?:https?:\/\/manara\.mahdra\.com)?(\/wp-content\/uploads\/\d{4}\/\d{2}\/[^"'\s<>]+\.(?:mp3|m4a|ogg))/i.exec(
        page,
      );
    const title = `${seriesName} — الدرس ${n}`;
    if (!audio) {
      skipped.push({ pageUrl, title, reason: "لا يوجد ملف صوتي (نص فقط)" });
      continue;
    }
    planned.push({
      title,
      seriesName,
      subjectName,
      lessonNumber: n,
      pageUrl,
      audioUrl: BASE + audio[1],
      recordedAt: parseArabicDate(page),
      sizeBytes: null,
    });
  }
}

async function scrapeAll() {
  const planned: Planned[] = [];
  const skipped: Skipped[] = [];
  planned.push({
    title: "الكلمة الافتتاحية للمحظرة",
    seriesName: "الكلمة الافتتاحية",
    subjectName: null,
    lessonNumber: null,
    pageUrl: SHEIKH_PAGE,
    audioUrl: INTRO_AUDIO,
    recordedAt: null,
    sizeBytes: null,
  });
  for (const p of SERIES_PATHS) await scrapeSeries(p, planned, skipped);
  // Sizes, a few at a time.
  for (let i = 0; i < planned.length; i += 8) {
    await Promise.all(
      planned.slice(i, i + 8).map(async (x) => (x.sizeBytes = await headSize(x.audioUrl))),
    );
  }
  // A file Manara links to but no longer serves (404) cannot be copied: list it instead.
  for (const p of planned.filter((x) => x.sizeBytes === null)) {
    skipped.push({
      pageUrl: p.pageUrl,
      title: p.title,
      reason: "الملف الصوتي غير متاح على المنارة",
    });
  }
  return { planned: planned.filter((x) => x.sizeBytes !== null), skipped };
}

/* ───────────── Database ───────────── */

async function loadActor(db: AnyDb): Promise<Actor & { name: string }> {
  const email = opt("actor-email");
  const rows = await db
    .select({ id: s.users.id, name: s.users.name, email: s.users.email, role: s.roles.key })
    .from(s.users)
    .innerJoin(s.roles, eq(s.roles.id, s.users.roleId))
    .where(eq(s.users.isActive, true))
    .orderBy(asc(s.users.createdAt));
  const user = email
    ? rows.find((r) => r.email.toLowerCase() === email.toLowerCase())
    : rows.find((r) => r.role === "super_admin");
  if (!user)
    throw new Error(email ? `No active admin with email ${email}` : "No active super admin");
  const role = ROLES[user.role as RoleKey];
  if (!role) throw new Error(`Unknown role ${user.role}`);
  return { id: user.id, name: user.name, permissions: role.permissions };
}

async function alreadyImported(db: AnyDb, urls: string[]): Promise<Set<string>> {
  if (!urls.length) return new Set();
  const rows = await db
    .select({ url: s.contentSources.originalSourceUrl })
    .from(s.contentSources)
    .where(inArray(s.contentSources.originalSourceUrl, urls));
  return new Set(rows.flatMap((r) => (r.url ? [r.url] : [])));
}

/** A category whose (normalised) name equals the series or subject name, if one exists. */
async function categoryMatcher(db: AnyDb) {
  const cats = await db
    .select({ id: s.categories.id, name: s.categories.name })
    .from(s.categories)
    .where(eq(s.categories.isActive, true));
  return (names: (string | null)[]) => {
    const wanted = names.filter(Boolean).map((n) => normalizeArabic(n!));
    return cats.filter((c) => wanted.includes(normalizeArabic(c.name)));
  };
}

/* ───────────── Import one lesson ───────────── */

async function importOne(
  db: AnyDb,
  actor: Actor,
  audioTypeId: string,
  categoryIds: string[],
  p: Planned,
): Promise<string> {
  const ext = uploadExt(new URL(p.audioUrl).pathname);
  if (!ext || UPLOAD_TYPES[ext].kind !== "audio") throw new Error(`Unsupported file ${p.audioUrl}`);
  const res = await fetch(p.audioUrl, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${p.audioUrl}`);
  const body = Buffer.from(await res.arrayBuffer());
  const fileName = decodeURIComponent(new URL(p.audioUrl).pathname.split("/").pop()!);
  const safe = fileName.replace(/[^A-Za-z0-9._-]/g, "_");
  const blob = await put(`media/${safe}`, body, {
    access: "public",
    contentType: UPLOAD_TYPES[ext].mimes[0],
    addRandomSuffix: true,
    multipart: body.length > 20 * 1024 * 1024,
  });

  // Registered the same way as an admin upload (size and type re-read from the store).
  const file = await registerStoredFile(db, vercelBlobStore, actor.id, {
    url: blob.url,
    name: fileName,
  });

  const data: ContentData = {
    title: p.title,
    contentTypeId: audioTypeId,
    summary: null,
    description:
      p.lessonNumber !== null
        ? `الدرس ${p.lessonNumber} من شرح «${p.seriesName}» للشيخ عبد الرحمن النحوي، كما نشرته ${SOURCE_NAME}.`
        : `الكلمة الافتتاحية للشيخ عبد الرحمن النحوي في ${SOURCE_NAME}.`,
    speakerName: "الشيخ عبد الرحمن النحوي",
    recordedAt: p.recordedAt,
    durationSeconds: null,
    thumbnailUrl: null,
    copyrightNotice: null,
    permissionStatus: "granted",
    reuseRestrictions: null,
    isFeatured: false,
    categoryIds,
    tags: p.lessonNumber !== null ? [p.seriesName] : [],
    relatedSlugs: [],
    sources: [
      {
        kind: "audio",
        url: file.url,
        sourceName: SOURCE_NAME,
        isPrimary: true,
        isDownloadable: true,
        storedFileId: file.id,
      },
    ],
  };

  try {
    return await db.transaction(async (tx) => {
      const row = await createContent(tx, actor, data);
      // createContent does not take original_source_url: set it on the one source just written.
      await tx
        .update(s.contentSources)
        .set({ originalSourceUrl: p.pageUrl })
        .where(
          and(
            eq(s.contentSources.contentItemId, row.id),
            eq(s.contentSources.storedFileId, file.id),
          ),
        );
      if (PUBLISH) await transition(tx, actor, row.id, "publish");
      return row.slug;
    });
  } catch (e) {
    await releaseStoredFiles(db, vercelBlobStore, [file.id]); // do not leave an orphan file
    throw e;
  }
}

/* ───────────── Main ───────────── */

const mb = (n: number) => (n / 1024 / 1024).toFixed(1);

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  if (!DRY && !process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set (needed to upload the audio files)");
  }

  console.log(`Scraping ${BASE} …`);
  const { planned, skipped } = await scrapeAll();

  const pool = new Pool({ connectionString: url });
  try {
    const db = drizzle(pool, { schema: s }) as unknown as AnyDb;
    const done = await alreadyImported(
      db,
      planned.map((p) => p.pageUrl),
    );
    let fresh = planned.filter((p) => !done.has(p.pageUrl));
    if (ONE_PER_SERIES) {
      const seen = new Set<string>();
      fresh = fresh.filter(
        (p) => p.lessonNumber !== null && !seen.has(p.seriesName) && !!seen.add(p.seriesName),
      );
    }
    const todo = fresh.slice(0, LIMIT);
    const matchCategories = await categoryMatcher(db);
    const [audioType] = await db
      .select({ id: s.contentTypes.id, name: s.contentTypes.name })
      .from(s.contentTypes)
      .where(eq(s.contentTypes.key, "audio"));
    if (!audioType) throw new Error('Content type "audio" not found (run npm run db:seed)');
    const actor = await loadActor(db);

    const total = todo.reduce((n, p) => n + (p.sizeBytes ?? 0), 0);
    const unknownSize = todo.filter((p) => p.sizeBytes === null).length;
    console.log(`\nFound ${planned.length} lessons with audio; ${done.size} already imported.`);
    console.log(
      `${DRY ? "Would create" : "Creating"} ${todo.length} item(s), ${mb(total)} MB` +
        (unknownSize ? ` (+${unknownSize} file(s) of unknown size)` : "") +
        `, type "${audioType.name}", as ${PUBLISH ? "published" : "drafts"}, author ${actor.name}.`,
    );
    const bySeries = new Map<string, number>();
    for (const p of todo) bySeries.set(p.seriesName, (bySeries.get(p.seriesName) ?? 0) + 1);
    for (const [k, v] of bySeries) console.log(`  ${k}: ${v}`);

    if (skipped.length) {
      console.log(`\nSkipped ${skipped.length} lesson(s) without audio:`);
      for (const k of skipped) console.log(`  - ${k.title}  ${k.pageUrl}  (${k.reason})`);
    }

    if (DRY) {
      console.log("\nPlanned items:");
      for (const p of todo) {
        const cats = matchCategories([p.seriesName, p.subjectName]).map((c) => c.name);
        console.log(
          `  ${p.title} | ${p.recordedAt?.toISOString().slice(0, 10) ?? "no date"} | ` +
            `${p.sizeBytes ? mb(p.sizeBytes) + " MB" : "size?"} | ${p.audioUrl} | ` +
            `tags: ${p.lessonNumber !== null ? p.seriesName : "-"} | categories: ${cats.join("، ") || "-"}`,
        );
      }
      console.log("\nDry run: nothing was uploaded or written.");
      return;
    }

    let ok = 0;
    const failed: string[] = [];
    for (const [i, p] of todo.entries()) {
      const cats = matchCategories([p.seriesName, p.subjectName]).map((c) => c.id);
      try {
        const slug = await importOne(db, actor, audioType.id, cats, p);
        ok++;
        console.log(`[${i + 1}/${todo.length}] ✓ ${p.title} → /${slug}`);
      } catch (e) {
        failed.push(p.title);
        console.error(
          `[${i + 1}/${todo.length}] ✗ ${p.title}: ${e instanceof Error ? e.message : e}`,
        );
      }
    }
    console.log(`\nImported ${ok}, failed ${failed.length}.`);
    if (failed.length) {
      console.log("Run the script again to retry the failed ones:");
      for (const t of failed) console.log(`  - ${t}`);
      process.exitCode = 1;
    }
  } finally {
    await pool.end();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
