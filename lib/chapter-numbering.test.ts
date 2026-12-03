import { describe, expect, it } from "vitest"
import { chapterNumberLabel, numberToWords } from "./chapter-numbering"

describe("chapterNumberLabel", () => {
  it.each([
    ["numeral", "22"],
    ["word", "Chapter Twenty-Two"],
    ["custom", "Part 22"],
    ["none", undefined],
  ] as const)("formats the %s style", (style, expected) => {
    expect(chapterNumberLabel({ style, prefix: " Part ", index: 21, singular: "Chapter" })).toBe(expected)
  })

  it("uses the section type when the custom prefix is blank", () => {
    expect(chapterNumberLabel({ style: "custom", prefix: " ", index: 0, singular: "Poem" })).toBe("Poem 1")
  })

  it("preserves a non-chapter section type in spelled-out labels", () => {
    expect(chapterNumberLabel({ style: "word", index: 0, singular: "Script" })).toBe("Script One")
  })
})

describe("numberToWords", () => {
  it.each([
    [19, "Nineteen"],
    [20, "Twenty"],
    [21, "Twenty-One"],
    [100, "One Hundred"],
    [102, "One Hundred Two"],
    [1000, "One Thousand"],
    [1999, "One Thousand Nine Hundred Ninety-Nine"],
    [2000, "2000"],
  ] as const)("formats %i as %s", (number, expected) => {
    expect(numberToWords(number)).toBe(expected)
  })
})
