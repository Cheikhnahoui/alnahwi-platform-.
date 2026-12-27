import { describe, expect, it } from "vitest";
import { excerpt, parseBlocks, parseVerse } from "@/lib/content/blocks";

describe("parseBlocks", () => {
  it("reads numbered sections, closing sections and question headings", () => {
    const b = parseBlocks(
      "مقدمة نصية طويلة.\n\nأولًا: النشأة\n\nنص.\n\nما موضوع الرسالة؟\n\nخاتمة",
    );
    expect(b.map((x) => (x.kind === "heading" ? `h${x.level}` : x.kind))).toEqual([
      "paragraph",
      "h2",
      "paragraph",
      "h3",
      "h2",
    ]);
  });
  it("joins a numbered list written as separate paragraphs", () => {
    const b = parseBlocks("1. الأول: نص\n\n2. الثاني");
    expect(b).toEqual([
      {
        kind: "ordered",
        start: 1,
        items: [
          { label: "الأول", text: "نص" },
          { label: null, text: "الثاني" },
        ],
      },
    ]);
  });
  it("leaves mixed or out-of-order lines as plain text", () => {
    for (const text of ["1. الأول\nسطر عادي", "1. الأول\n3. الثالث", "* نقطة\nسطر"])
      expect(parseBlocks(text)).toEqual([{ kind: "paragraph", text }]);
  });
  it("never drops or changes words", () => {
    const text = "أولًا: عنوان\n\n* أ: ب\n* ج\n\nفقرة\nبسطرين";
    const words = parseBlocks(text).flatMap((b) =>
      "items" in b ? b.items.flatMap((i) => [i.label, i.text]) : [b.text],
    );
    expect(words.filter(Boolean)).toEqual(["أولًا: عنوان", "أ", "ب", "ج", "فقرة\nبسطرين"]);
  });
});

describe("parseVerse", () => {
  it("pairs hemistichs and keeps anything else as written", () => {
    expect(parseVerse("صدر \nعجز\n\nسطر واحد\n\nأ\nب\nج")).toEqual([
      { kind: "bayt", first: "صدر", second: "عجز" },
      { kind: "text", text: "سطر واحد" },
      { kind: "text", text: "أ\nب\nج" },
    ]);
  });
});

describe("excerpt", () => {
  it("uses the first paragraph and never cuts a word", () => {
    expect(excerpt("فقرة أولى.\n\nثانية")).toBe("فقرة أولى.");
    expect(excerpt("كلمة أخرى طويلة", 11)).toBe("كلمة أخرى…");
    expect(excerpt("  ")).toBeNull();
  });
});
