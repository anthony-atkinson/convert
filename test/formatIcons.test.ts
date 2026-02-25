import { JSDOM } from "jsdom";
import { beforeAll, expect, test } from "bun:test";
import type { FileFormat } from "../src/FormatHandler.js";
import { getFormatIcon, resolveCategory } from "../src/formatIcons.js";

const g = globalThis as unknown as { document: Document; HTMLElement: typeof HTMLElement };
// Set up JSDOM so getFormatIcon can use document.createElement
beforeAll(() => {
  const dom = new JSDOM("<!DOCTYPE html><body></body>");
  g.document = dom.window.document;
  g.HTMLElement = dom.window.HTMLElement;
});

function minimalFormat(overrides: Partial<FileFormat> & { mime: string }): FileFormat {
  return {
    name: "Test",
    format: "test",
    extension: "test",
    mime: overrides.mime,
    from: true,
    to: true,
    internal: "test",
    ...overrides
  };
}

// ========== resolveCategory ==========
test("resolveCategory returns category when format has string category", () => {
  expect(resolveCategory(minimalFormat({ mime: "x/y", category: "image" }))).toBe("image");
});

test("resolveCategory returns first element when format has array category", () => {
  expect(resolveCategory(minimalFormat({ mime: "x/y", category: ["image", "vector"] }))).toBe("image");
});

test("resolveCategory falls back to first MIME segment when category is missing", () => {
  expect(resolveCategory(minimalFormat({ mime: "audio/wav" }))).toBe("audio");
});

test("resolveCategory returns empty string when category and mime are empty", () => {
  expect(resolveCategory(minimalFormat({ mime: "" }))).toBe("");
});

test("resolveCategory returns unknown category as-is for icon lookup fallback", () => {
  expect(resolveCategory(minimalFormat({ mime: "x/y", category: "unknown" }))).toBe("unknown");
});

// ========== getFormatIcon ==========
test("getFormatIcon returns element with class format-icon for category image", () => {
  const el = getFormatIcon(minimalFormat({ mime: "image/png", category: "image" }));
  expect(el.tagName).toBe("SPAN");
  expect(el.className).toBe("format-icon");
  expect(el.getAttribute("aria-hidden")).toBe("true");
  expect(el.innerHTML).toContain("svg");
});

test("getFormatIcon returns element for array category [image]", () => {
  const el = getFormatIcon(minimalFormat({ mime: "x/y", category: ["image"] }));
  expect(el.className).toBe("format-icon");
  expect(el.innerHTML).toContain("svg");
});

test("getFormatIcon returns icon for format with no category but mime audio/wav", () => {
  const el = getFormatIcon(minimalFormat({ mime: "audio/wav" }));
  expect(el.className).toBe("format-icon");
  expect(el.innerHTML).toContain("svg");
});

test("getFormatIcon returns default icon for unknown category without throwing", () => {
  const el = getFormatIcon(minimalFormat({ mime: "x/y", category: "nonexistent" }));
  expect(el.className).toBe("format-icon");
  expect(el.innerHTML).toContain("svg");
});
