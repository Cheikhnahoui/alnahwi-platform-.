import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestDb } from "./helpers/db";
import { seedReferenceData } from "@/lib/db/seed-reference";
import * as s from "@/lib/db/schema";
import * as q from "@/lib/content/queries";
import { displayDate, lessonCountLabel, lessonNumberIn } from "@/lib/content/series";

describe("series helpers", () => {
  it("reads the lesson number from '<series> — الدرس N'", () => {
    expect(lessonNumberIn("متن ابن عاشر — الدرس 12", "متن ابن عاشر")).toBe(12);
    expect(lessonNumberIn("قرة الأبصار - الدرس ٧", "قرة الأبصار")).toBe(7);
    expect(lessonNumberIn("مُراقي السعود: الدرس 3", "مراقي السعود")).toBe(3);
    expect(lessonNumberIn("الكلمة الافتتاحية للمحظرة", "متن ابن عاشر")).toBeNull();
    expect(lessonNumberIn("متن ابن عاشر — مقدمة", "متن ابن عاشر")).toBeNull();
  });
  it("words lesson counts in Arabic", () => {
    expect(lessonCountLabel(1)).toBe("درس واحد");
    expect(lessonCountLabel(2)).toBe("درسان");
    expect(lessonCountLabel(5)).toBe("5 دروس");
    expect(lessonCountLabel(30)).toBe("30 درسًا");
  });
  it("never dates a recording by the day it was added to the site", () => {
    const publishedAt = new Date("2026-12-16");
    const recordedAt = new Date("2024-12-30");
    expect(displayDate({ typeKey: "audio", recordedAt, publishedAt })).toBe(recordedAt);
    expect(displayDate({ typeKey: "audio", recordedAt: null, publishedAt })).toBeNull();
    expect(displayDate({ typeKey: "article", recordedAt: null, publishedAt })).toBe(publishedAt);
  });
});

describe("series queries", () => {
  let ctx: Awaited<ReturnType<typeof createTestDb>>;

  beforeAll(async () => {
    ctx = await createTestDb();
    await seedReferenceData(ctx.db);
    const [audio] = await ctx.db
      .select({ id: s.contentTypes.id })
      .from(s.contentTypes)
      .where(eq(s.contentTypes.key, "audio"));
    const [tag] = await ctx.db
      .insert(s.tags)
      .values({ slug: "متن-ابن-عاشر", name: "متن ابن عاشر" })
      .returning();
    const add = async (n: number | null, title: string, published = true) => {
      const [item] = await ctx.db
        .insert(s.contentItems)
        .values({
          title,
          slug: `l-${n ?? "x"}-${published}`,
          contentTypeId: audio.id,
          approvalStatus: published ? "approved" : "draft",
          publicationStatus: published ? "published" : "unpublished",
          publishedAt: published ? new Date() : null,
          recordedAt: n ? new Date(Date.UTC(2025, 0, n)) : null,
        })
        .returning();
      if (n !== null)
        await ctx.db.insert(s.contentTags).values({ contentItemId: item.id, tagId: tag.id });
      await ctx.db.insert(s.contentSources).values({
        contentItemId: item.id,
        kind: "audio",
        url: `https://x.public.blob.vercel-storage.com/media/${n ?? "intro"}.mp3`,
        isPrimary: true,
      });
      return item;
    };
    // Inserted out of order on purpose; lesson 4 is a draft and must stay hidden.
    await add(3, "متن ابن عاشر — الدرس 3");
    await add(1, "متن ابن عاشر — الدرس 1");
    await add(2, "متن ابن عاشر — الدرس 2");
    await add(4, "متن ابن عاشر — الدرس 4", false);
    await add(null, "الكلمة الافتتاحية للمحظرة");
  });
  afterAll(async () => ctx.client.close());

  it("leaves series lessons out of standalone lists and the home page", async () => {
    const list = await q.listContent(ctx.db, { standalone: true });
    expect(list.total).toBe(1);
    expect(list.items[0].title).toBe("الكلمة الافتتاحية للمحظرة");
    const home = await q.getHomeData(ctx.db);
    expect(home.totalPublished).toBe(4);
    expect(home.latest).toHaveLength(1);
    expect(home.lectures).toHaveLength(1);
  });

  it("groups tagged lessons into a series with editorial details", async () => {
    const list = await q.listSeries(ctx.db, "audio");
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ name: "متن ابن عاشر", count: 3, subject: "الفقه المالكي" });
    expect(list[0].firstDate?.toISOString().slice(0, 10)).toBe("2025-01-01");
    expect(list[0].totalSeconds).toBeNull(); // durations unknown
  });

  it("lists published lessons in number order with their audio", async () => {
    const found = await q.getSeries(ctx.db, "متن-ابن-عاشر");
    expect(found?.lessons.map((l) => l.number)).toEqual([1, 2, 3]);
    expect(found?.lessons[0].audioUrl).toMatch(/\/media\/1\.mp3$/);
    expect(await q.getSeries(ctx.db, "missing")).toBeNull();
  });

  it("gives a lesson its neighbours", async () => {
    const found = await q.getSeries(ctx.db, "متن-ابن-عاشر");
    const ctx2 = await q.getSeriesContext(ctx.db, found!.lessons[1].id);
    expect(ctx2).toMatchObject({ number: 2, count: 3 });
    expect(ctx2?.prev?.number).toBe(1);
    expect(ctx2?.next?.number).toBe(3);
  });

  it("keeps one-off recordings outside the series", async () => {
    const others = await q.listStandalone(ctx.db, "audio");
    expect(others.map((o) => o.title)).toEqual(["الكلمة الافتتاحية للمحظرة"]);
  });
});
