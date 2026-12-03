import { describe, expect, it } from "vitest"
import { countWords, countWordsInText } from "./word-count"

describe("countWordsInText", () => {
  it.each([
    ["English with punctuation", "Hello, world!", 2],
    ["Chinese without spaces", "你好世界", 2],
    ["Devanagari", "नमस्ते दुनिया!", 2],
    ["whitespace only", "  \n\t", 0],
  ] as const)("counts %s", (_label, text, expected) => {
    expect(countWordsInText(text)).toBe(expected)
  })
})

describe("countWords", () => {
  it("counts an empty document as zero", () => {
    expect(countWords({ type: "doc", content: [{ type: "paragraph" }] })).toBe(0)
  })

  it("counts mention labels at their position in the text", () => {
    const doc = {
      type: "doc",
      content: [{
        type: "paragraph",
        content: [
          { type: "text", text: "Meet " },
          { type: "mention", attrs: { label: "Ada Lovelace" } },
          { type: "text", text: " today." },
        ],
      }],
    }

    expect(countWords(doc)).toBe(4)
  })

  it("keeps words separated by hard breaks and paragraph boundaries", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "paragraph",
          content: [
            { type: "text", text: "first" },
            { type: "hardBreak" },
            { type: "text", text: "second" },
          ],
        },
        { type: "paragraph", content: [{ type: "text", text: "third" }] },
      ],
    }

    expect(countWords(doc)).toBe(3)
  })
})
