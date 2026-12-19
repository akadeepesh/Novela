import { describe, expect, it } from "vitest";
import { diffWords } from "./text-diff";

describe("diffWords", () => {
  it("groups adjacent edits and keeps the surrounding whitespace", () => {
    expect(diffWords("  The red boat sailed.", "  The bright blue boat sailed.")).toEqual([
      { type: "equal", text: "  The " },
      { type: "delete", text: "red " },
      { type: "insert", text: "bright blue " },
      { type: "equal", text: "boat sailed." },
    ]);
  });

  it("returns an empty diff for two empty documents", () => {
    expect(diffWords("", "")).toEqual([]);
  });

  it("preserves repeated line breaks and the exact ending in long chapters", () => {
    const opening = "The harbour was quiet. ".repeat(400);
    const previous = `${opening}\n\nThe lantern went out.`;
    const current = `${opening}\n\n\nThe lantern stayed lit.\n`;
    const parts = diffWords(previous, current);

    expect(parts.filter((part) => part.type !== "insert").map((part) => part.text).join(""))
      .toBe(previous);
    expect(parts.filter((part) => part.type !== "delete").map((part) => part.text).join(""))
      .toBe(current);
  });
});
