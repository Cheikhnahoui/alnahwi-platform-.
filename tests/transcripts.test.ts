import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { eq } from "drizzle-orm";
import { createTestDb } from "./helpers/db";
import { seedReferenceData } from "@/lib/db/seed-reference";
import * as s from "@/lib/db/schema";
import { ROLES } from "@/lib/auth/permissions";
import { createContent, transition, updateContent, type Actor } from "@/lib/admin/content";
import { parseContentForm, type ContentData } from "@/lib/admin/content-input";
import { toFormValues } from "@/lib/admin/content-form-values";
import { getAdminContent } from "@/lib/admin/content";
import { getContentBySlug } from "@/lib/content/queries";
import { importTranscript, segmentsToText } from "@/lib/content/transcript-import";
import { LessonTranscript } from "@/components/LessonTranscript";

let ctx: Awaited<ReturnType<typeof createTestDb>>;
let actor: Actor;
let typeId: string;
let n = 0;

async function newItem() {
  const data: ContentData = {
    title: `درس ${++n}`,
    contentTypeId: typeId,
    summary: null,
    description: null,
    speakerName: null,
    recordedAt: null,
    durationSeconds: null,
    thumbnailUrl: null,
    copyrightNotice: null,
    permissionStatus: "unknown",
    reuseRestrictions: null,
    isFeatured: false,
    categoryIds: [],
    tags: [],
    relatedSlugs: [],
    sources: [],
  };
  const row = await createContent(ctx.db, actor, data);
  return { ...row, data };
}
const itemRow = async (id: string) =>
  (await ctx.db.select().from(s.contentItems).where(eq(s.contentItems.id, id)))[0];

/** The admin form as the browser would submit it, from what is saved now. */
async function savedForm(id: string) {
  const values = toFormValues((await getAdminContent(ctx.db, id))!);
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) {
    if (Array.isArray(v)) v.forEach((x) => fd.append(k, x));
    else if (k !== "transcriptReviewed" || v) fd.set(k, v);
  }
  return fd;
}
async function save(id: string, fd: FormData) {
  const parsed = parseContentForm(fd);
  if (!parsed.ok) throw new Error(JSON.stringify(parsed.errors));
  await updateContent(ctx.db, actor, id, parsed.data);
}

beforeAll(async () => {
  ctx = await createTestDb();
  await seedReferenceData(ctx.db);
  typeId = (await ctx.db.select().from(s.contentTypes))[0].id;
  const [role] = await ctx.db.select().from(s.roles).where(eq(s.roles.key, "super_admin"));
  const [u] = await ctx.db
    .insert(s.users)
    .values({ email: "t@example.test", name: "T", roleId: role.id })
    .returning();
  actor = { id: u.id, permissions: ROLES.super_admin.permissions };
});
afterAll(() => ctx.client.close());

describe("segmentsToText", () => {
  it("keeps every word in order and only adds paragraph breaks", () => {
    const segments = Array.from({ length: 40 }, (_, i) => ({
      start: i * 5,
      end: i * 5 + 4,
      text: ` كلمة${i} من الدرس كما قيلت `,
    }));
    const text = segmentsToText(segments);
    expect(text.split(/\s+/)).toEqual(segments.flatMap((x) => x.text.trim().split(/\s+/)));
    expect(text.split("\n\n").length).toBeGreaterThan(1);
  });
});

describe("importTranscript", () => {
  it("writes only the transcript, unreviewed and outside the search text", async () => {
    const item = await newItem();
    const before = await itemRow(item.id);
    expect(await importTranscript(ctx.db, item.id, "نص فريدجدا", true)).toBe("would-write");
    expect(await itemRow(item.id)).toEqual(before);
    expect(await importTranscript(ctx.db, item.id, "نص فريدجدا")).toBe("written");
    expect(await itemRow(item.id)).toEqual({ ...before, transcript: "نص فريدجدا" });
  });

  it("never overwrites an existing, edited or reviewed transcript", async () => {
    const item = await newItem();
    await importTranscript(ctx.db, item.id, "أول");
    expect(await importTranscript(ctx.db, item.id, "ثان")).toBe("kept");
    const fd = await savedForm(item.id);
    fd.set("transcript", "مصحح");
    fd.set("transcriptReviewed", "on");
    await save(item.id, fd);
    expect(await importTranscript(ctx.db, item.id, "ثالث")).toBe("kept");
    expect(await itemRow(item.id)).toMatchObject({
      transcript: "مصحح",
      transcriptReviewed: true,
    });
  });

  it("reports empty text and unknown items", async () => {
    const item = await newItem();
    expect(await importTranscript(ctx.db, item.id, " ")).toBe("empty");
    expect(await importTranscript(ctx.db, crypto.randomUUID(), "نص")).toBe("missing");
  });
});

describe("admin form", () => {
  it("keeps the transcript when other fields are saved", async () => {
    const item = await newItem();
    await importTranscript(ctx.db, item.id, "فقرة\n\nفقرة");
    const fd = await savedForm(item.id);
    fd.set("title", "عنوان جديد");
    await save(item.id, fd);
    expect(await itemRow(item.id)).toMatchObject({
      title: "عنوان جديد",
      transcript: "فقرة\n\nفقرة",
      transcriptReviewed: false,
    });
    await updateContent(ctx.db, actor, item.id, item.data); // a caller unaware of transcripts
    expect((await itemRow(item.id)).transcript).toBe("فقرة\n\nفقرة");
  });

  it("keeps a transcript imported while the form was open", async () => {
    const item = await newItem();
    const fd = await savedForm(item.id);
    await importTranscript(ctx.db, item.id, "وصل لاحقًا");
    await save(item.id, fd);
    expect((await itemRow(item.id)).transcript).toBe("وصل لاحقًا");
  });

  it("can clear a transcript, which also clears the reviewed mark", async () => {
    const item = await newItem();
    await importTranscript(ctx.db, item.id, "نص");
    const fd = await savedForm(item.id);
    fd.set("transcript", "");
    fd.set("transcriptReviewed", "on");
    await save(item.id, fd);
    expect(await itemRow(item.id)).toMatchObject({ transcript: null, transcriptReviewed: false });
  });
});

describe("public page", () => {
  it("reads the transcript with the item", async () => {
    const item = await newItem();
    await transition(ctx.db, actor, item.id, "publish");
    await importTranscript(ctx.db, item.id, "نص الدرس هنا");
    expect(await getContentBySlug(ctx.db, item.slug)).toMatchObject({
      transcript: "نص الدرس هنا",
      transcriptReviewed: false,
    });
  });

  const html = (text: string | null, reviewed: boolean) =>
    renderToStaticMarkup(createElement(LessonTranscript, { text, reviewed }));

  it("warns about unreviewed text, also when it is folded", () => {
    expect(html("قصير", false)).toContain("ولم يُراجَع بعد");
    const long = html("كلمة ".repeat(500), false);
    expect(long.indexOf("ولم يُراجَع بعد")).toBeLessThan(long.indexOf("<details"));
    expect(long.indexOf("<details")).toBeGreaterThan(0);
  });

  it("shows no warning once reviewed and nothing without text", () => {
    expect(html("قصير", true)).not.toContain("ولم يُراجَع بعد");
    expect(html(null, false)).toBe("");
    expect(html("  ", false)).toBe("");
  });
});
