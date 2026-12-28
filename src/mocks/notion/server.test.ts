import { describe, expect, it } from "vite-plus/test"

import {
  createNotionClient,
  describeNotionError,
  fetchNotionNavData,
  fetchPageMarkdown,
} from "@/lib/notion"
import { parseSheet } from "@/lib/sheet"
import { pages } from "@/mocks/notion/database"
import { MOCK_CONNECTION, mockFetch } from "@/mocks/notion/server"

/** 經過官方 SDK 呼叫，並記錄實際送出的請求 */
function connect(token = MOCK_CONNECTION.token) {
  const requests: string[] = []
  const notion = createNotionClient(token, (url, init) => {
    requests.push(`${init?.method?.toUpperCase()} ${new URL(url).pathname}`)
    return mockFetch(url, init)
  })
  return { notion, requests }
}

describe("模擬的 Notion API", () => {
  it("查詢資料庫會翻完所有分頁", async () => {
    const { notion, requests } = connect()
    const { data } = await fetchNotionNavData(
      notion,
      MOCK_CONNECTION.databaseId
    )

    expect(data.total).toBe(14)
    expect(data.categories.map((c) => [c.name, c.links.length])).toEqual([
      ["AI", 2],
      ["Frontend", 2],
      ["UI", 2],
      ["Libraries", 2],
      ["Backend & Data", 2],
      ["Toolchain", 2],
      ["Reference", 2],
    ])
    expect(requests.filter((r) => r.endsWith("/query"))).toHaveLength(2)
  })

  it("沿用 notion-config 的小寫設定，對得上資料庫的 Desc、Icon、Link", async () => {
    const { data } = await fetchNotionNavData(
      connect().notion,
      MOCK_CONNECTION.databaseId
    )
    const react = data.categories
      .flatMap((c) => c.links)
      .find((link) => link.title === "React")
    expect(react).toMatchObject({
      description: "建立使用者介面的 JavaScript 函式庫",
      url: "https://react.dev/",
      icon: expect.stringContaining("React-icon.svg"),
    })
  })

  it("一次請求取得整頁 Markdown", async () => {
    const { notion, requests } = connect()
    const markdown = await fetchPageMarkdown(notion, pages[2].id)
    expect(markdown).toMatch(/^## 入門/)
    expect(requests).toEqual([`GET /v1/pages/${pages[2].id}/markdown`])
  })

  it.each(pages.map((page) => page.id))(
    "%s 的內文都能解析，沒有不支援的標籤",
    async (id) => {
      const unsupported: string[] = []
      const { sections } = await parseSheet(
        await fetchPageMarkdown(connect().notion, id),
        { onUnsupported: (tag) => unsupported.push(tag) }
      )
      expect(unsupported).toEqual([])
      expect(sections.length).toBeGreaterThan(0)
      for (const { title, cards } of sections) {
        expect(title).toBeTruthy()
        for (const card of cards) {
          expect(card.title).toBeTruthy()
          expect(card.content.children.length).toBeGreaterThan(0)
        }
      }
    }
  )

  it("token 錯誤與找不到資料時，錯誤訊息看得懂", async () => {
    const unauthorized = await fetchNotionNavData(
      connect("wrong").notion,
      MOCK_CONNECTION.databaseId
    ).catch(describeNotionError)
    expect(unauthorized).toContain("NOTION_TOKEN 無效")

    const missing = await fetchNotionNavData(
      connect().notion,
      "30000000-0000-4000-8000-000000000000"
    ).catch(describeNotionError)
    expect(missing).toContain("找不到資料庫")
  })
})
