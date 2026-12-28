import type { Element, ElementContent, Root } from "hast"
import { describe, expect, it } from "vite-plus/test"

import { parseSheet, toText, type ParseSheetOptions } from "@/lib/sheet"

/** 只有一張卡片時，取出它的內容 */
async function parseCard(markdown: string, options?: ParseSheetOptions) {
  const { sections } = await parseSheet(markdown, options)
  return sections[0]?.cards[0]?.content ?? { type: "root", children: [] }
}

function findAll(node: Root | ElementContent, tagName: string): Element[] {
  if (!("children" in node)) return []
  return node.children.flatMap((child) => {
    if (child.type !== "element") return []
    const nested = findAll(child, tagName)
    return child.tagName === tagName ? [child, ...nested] : nested
  })
}

describe("分區與卡片", () => {
  it("## 是分區、### 是卡片", async () => {
    const { sections } = await parseSheet(
      "## 入門\n\n### 安裝\n\n文字\n\n### 使用\n\n文字\n\n## 進階\n\n### 快取\n\n文字"
    )
    expect(sections.map((s) => [s.title, s.cards.map((c) => c.title)])).toEqual(
      [
        ["入門", ["安裝", "使用"]],
        ["進階", ["快取"]],
      ]
    )
  })

  it("### 之前的內容放進無標題卡片，沒有內容的分區移除", async () => {
    const { sections } = await parseSheet("開場\n\n## 空的\n\n## 有\n\n說明")
    expect(sections.map((s) => [s.title, s.cards.map((c) => c.title)])).toEqual(
      [
        [null, [null]],
        ["有", [null]],
      ]
    )
  })

  it("折疊標題與欄位裡的標題也能分組", async () => {
    const { sections } = await parseSheet(
      [
        '<toggle heading="h2">',
        "分區",
        "",
        "<columns>",
        "<column>",
        "### 左",
        "",
        "內容",
        "</column>",
        "<column>",
        '<toggle heading="h3">',
        "右",
        "",
        "內容",
        "</toggle>",
        "</column>",
        "</columns>",
        "</toggle>",
      ].join("\n")
    )
    expect(sections.map((s) => [s.title, s.cards.map((c) => c.title)])).toEqual(
      [["分區", ["左", "右"]]]
    )
  })

  it("空白內文沒有分區", async () => {
    expect((await parseSheet("")).sections).toEqual([])
  })
})

describe("程式碼", () => {
  it("逐行上色，並保留原始碼供複製", async () => {
    const source = "const a = 1\n\nconst b = <p>{a}</p>"
    const card = await parseCard("```ts\n" + source + "\n```")
    const [block] = findAll(card, "code-block")
    expect(block.properties.value).toBe(source)
    const lines = findAll(block, "code-line")
    expect(lines.map(toText)).toEqual(source.split("\n"))
    expect(findAll(lines[0], "span")[0].properties.style).toContain(
      "--shiki-light"
    )
  })

  it("不認得的語言顯示純文字", async () => {
    const card = await parseCard("```brainfuck\n+-\n```")
    const [line] = findAll(card, "code-line")
    expect(line.children).toEqual([{ type: "text", value: "+-" }])
  })

  it("程式碼區塊裡的標籤與標題不處理", async () => {
    const source = '<callout icon="x">\n## 不是標題\n<br />'
    const { sections } = await parseSheet("```html\n" + source + "\n```")
    expect(sections).toHaveLength(1)
    const [block] = findAll(sections[0].cards[0].content, "code-block")
    expect(block.properties.value).toBe(source)
  })

  it("行內 <code> 的內容是純文字，不會變成 HTML", async () => {
    const card = await parseCard(
      "用 <code><Suspense></code> 或 <code>a`b</code> 包住"
    )
    expect(findAll(card, "code").map(toText)).toEqual(["<Suspense>", "a`b"])
  })
})

describe("Notion 標籤", () => {
  it("callout 保留圖示、顏色，內文的 Markdown 會解析", async () => {
    const card = await parseCard(
      '<callout icon="💡" color="yellow_bg">\n看 [文件](https://react.dev)\n\n- 重點\n</callout>\n\n後面的段落'
    )
    const [callout] = findAll(card, "callout")
    expect(callout.properties).toMatchObject({ icon: "💡", color: "yellow_bg" })
    expect(findAll(callout, "a")[0].properties.href).toBe("https://react.dev/")
    expect(findAll(callout, "li")).toHaveLength(1)
    expect(toText(callout)).not.toContain("後面的段落")
  })

  it("toggle 第一行是標題，其餘是內容", async () => {
    const card = await parseCard("<toggle>\n問題？\n\n答案\n</toggle>")
    expect(toText(findAll(card, "toggle-title")[0])).toBe("問題？")
    expect(toText(findAll(card, "toggle-content")[0]).trim()).toBe("答案")
  })

  it("bookmark 有沒有說明都能用，且不會吃掉後面的內容", async () => {
    const card = await parseCard(
      '<bookmark source="https://www.a.dev/x" />\n\n<bookmark source="https://b.dev">\n說明\n</bookmark>\n\n段落'
    )
    expect(findAll(card, "bookmark").map((b) => b.properties)).toEqual([
      { href: "https://www.a.dev/x", title: "a.dev" },
      { href: "https://b.dev/", title: "說明" },
    ])
    expect(card.children.at(-1)).toMatchObject({ tagName: "p" })
  })

  it("帶顏色的段落、引言與待辦", async () => {
    const card = await parseCard(
      '<p color="gray_bg">\n灰底 [連結](https://a.dev)\n</p>\n\n<quote color="blue">\n引言\n</quote>\n\n<todo checked="true" color="green">\n完成\n</todo>'
    )
    expect(card.children[0]).toMatchObject({
      tagName: "p",
      properties: { color: "gray_bg" },
    })
    expect(findAll(card, "a")).toHaveLength(1)
    expect(findAll(card, "blockquote")[0].properties.color).toBe("blue")
    expect(findAll(card, "input")[0].properties.checked).toBe(true)
  })

  it("不支援的標籤整個略過並回報", async () => {
    const unsupported: string[] = []
    const card = await parseCard(
      '前\n\n<unknown url="https://notion.so/x" alt="breadcrumb" />\n\n<meeting-notes>\n機密\n</meeting-notes>\n\n後',
      { onUnsupported: (tag) => unsupported.push(tag) }
    )
    expect(unsupported).toEqual(["unknown", "meeting-notes"])
    expect(toText(card)).toBe("前後")
  })
})

describe("表格", () => {
  it("第一欄表頭是「快捷鍵」時改用 kbd", async () => {
    const card = await parseCard(
      "| 快捷鍵 | 作用 |\n| --- | --- |\n| <code>Ctrl</code> <code>K</code> | <code>搜尋</code> |"
    )
    expect(findAll(card, "kbd").map(toText)).toEqual(["Ctrl", "K"])
    expect(findAll(card, "code").map(toText)).toEqual(["搜尋"])
  })

  it("一般表格不受影響，儲存格可以有跳脫的直線", async () => {
    const card = await parseCard(
      "| 樣式 | 作用 |\n| --- | --- |\n| <code>a\\|b</code> | a 或 b |"
    )
    expect(findAll(card, "kbd")).toHaveLength(0)
    expect(toText(findAll(card, "td")[0])).toBe("a|b")
  })

  it("標籤形式的表格依 header-row 產生表頭，並套用欄與儲存格顏色", async () => {
    const card = await parseCard(
      '<table header-row="true">\n<colgroup>\n<col />\n<col color="green_bg" />\n</colgroup>\n<tr>\n<td>\nv3\n</td>\n<td>\nv4\n</td>\n</tr>\n<tr>\n<td color="red_bg">\n<code>ring</code>\n</td>\n<td>\nring-3\n</td>\n</tr>\n</table>'
    )
    expect(findAll(card, "th").map(toText)).toEqual(["v3", "v4"])
    const [first, second] = findAll(card, "td")
    expect(first.properties.color).toBe("red_bg")
    expect(first.children).toMatchObject([{ tagName: "code" }])
    expect(second.properties.color).toBe("green_bg")
  })
})

describe("安全與圖片", () => {
  it("移除危險的 HTML 與連結", async () => {
    const card = await parseCard(
      '<script>alert(1)</script>\n\n[a](javascript:alert(1)) <img src="x" onerror="alert(1)">\n\n<bookmark source="javascript:alert(1)" />'
    )
    const html = JSON.stringify(card)
    expect(html).not.toMatch(/script|onerror/)
    expect(findAll(card, "a")).toHaveLength(0)
    expect(findAll(card, "bookmark")).toHaveLength(0)
  })

  it("只下載 Notion 上傳的圖片", async () => {
    const card = await parseCard(
      "![a](https://prod-files-secure.s3.us-west-2.amazonaws.com/x.png?X-Amz-Signature=1)\n\n![b](https://b.dev/y.png)",
      { localizeImage: async () => "/_astro/x.webp" }
    )
    expect(findAll(card, "img").map((i) => i.properties.src)).toEqual([
      "/_astro/x.webp",
      "https://b.dev/y.png",
    ])
  })
})
