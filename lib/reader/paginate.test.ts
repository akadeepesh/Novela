import { describe, expect, it } from "vitest"
import type { ExportBlock } from "@/lib/export/document-model"
import { blocksToHtml } from "./blocks-html"
import { paginateBlocks } from "./paginate"

// Treat each word as one unit of height so the test can check break positions
// without relying on a browser's font metrics.
function wordMeasurer() {
  return {
    innerHTML: "",
    get scrollHeight() {
      return this.innerHTML.replace(/<[^>]*>/g, " ").match(/\S+/g)?.length ?? 0
    },
  }
}

const text = "one two three four five six seven eight nine ten eleven twelve"
const paragraph: ExportBlock = { kind: "paragraph", runs: [{ text, marks: [] }] }

describe("reader pagination", () => {
  it("returns one empty page for an empty chapter", () => {
    expect(paginateBlocks([], wordMeasurer(), 6)).toEqual([[]])
  })

  it("splits a long paragraph without losing or repeating words", () => {
    const pages = paginateBlocks([paragraph], wordMeasurer(), 6)

    expect(pages.map((blocks) => blocksToHtml(blocks))).toEqual([
      "<p>one two three four five six </p>",
      "<p>seven eight nine ten eleven twelve</p>",
    ])
  })

  it("uses the reduced height only on the first page", () => {
    const pages = paginateBlocks([paragraph], wordMeasurer(), 8, { firstPageHeightPx: 4 })

    expect(pages.map((blocks) => blocksToHtml(blocks))).toEqual([
      "<p>one two three four </p>",
      "<p>five six seven eight nine ten eleven twelve</p>",
    ])
  })

  it("measures chapter markup the same way it is rendered", () => {
    const blocks: ExportBlock[] = [
      { kind: "paragraph", align: "right", runs: [{ text: "<start>", marks: ["underline"] }] },
      { kind: "listItem", ordered: true, number: 1, depth: 0, runs: [{ text: "Item", marks: [] }] },
      { kind: "sceneBreak", runs: [] },
    ]
    const measured: string[] = []
    const measureEl = {
      innerHTML: "",
      get scrollHeight() {
        measured.push(this.innerHTML)
        return 1
      },
    }

    const [page] = paginateBlocks(blocks, measureEl, 6, { format: "chapter" })
    const chapter = blocksToHtml(page, "chapter")
    expect(chapter).toBe("<p>&lt;start&gt;</p><p>Item</p><p></p>")
    expect(measured.at(-1)).toBe(chapter)

    const book = blocksToHtml(page)
    expect(book).toContain('<p style="text-align:right"><u>&lt;start&gt;</u></p>')
    expect(book).toContain('class="list-item"')
    expect(book).toContain('class="scene-break"')
  })
})
