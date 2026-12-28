import { getImage } from "astro:assets"
import { NOTION_DATABASE_ID, NOTION_MOCK, NOTION_TOKEN } from "astro:env/server"

import { mapLimit } from "@/lib/map-limit"
import type { NavData, NavLink } from "@/lib/nav-types"
import {
  createNotionClient,
  describeNotionError,
  fetchNotionNavData,
  fetchPageMarkdown,
  localizeNotionIcons,
} from "@/lib/notion"
import { parseSheet, type Sheet } from "@/lib/sheet"

/** Notion 每個 integration 平均每秒只允許約 3 個請求 */
const NOTION_CONCURRENCY = 3

/**
 * 決定資料來源：
 * - 有 NOTION_TOKEN 與 NOTION_DATABASE_ID → 真實 Notion
 * - 都沒有 → 開發模式使用 mock；build 必須明確設定 NOTION_MOCK=true，避免把假資料部署上線
 */
async function connect() {
  if (NOTION_TOKEN && NOTION_DATABASE_ID) {
    return {
      notion: createNotionClient(NOTION_TOKEN),
      databaseId: NOTION_DATABASE_ID,
    }
  }
  if (!import.meta.env.DEV && !NOTION_MOCK) {
    throw new Error(
      "缺少 NOTION_TOKEN 或 NOTION_DATABASE_ID，停止 build。要用模擬資料請設定 NOTION_MOCK=true。"
    )
  }

  const { MOCK_CONNECTION, mockFetch } = await import("@/mocks/notion/server")
  return {
    notion: createNotionClient(MOCK_CONNECTION.token, mockFetch),
    databaseId: MOCK_CONNECTION.databaseId,
  }
}

async function readNotion<T>(read: () => Promise<T>): Promise<T> {
  try {
    return await read()
  } catch (error) {
    throw new Error(`讀取 Notion 失敗：${describeNotionError(error)}`, {
      cause: error,
    })
  }
}

/** 把 Notion 上傳的圖片下載成網站內的靜態檔 */
async function downloadImage(src: string, width?: number): Promise<string> {
  const image = await getImage({ src, inferSize: true, width, format: "webp" })
  return image.src
}

async function loadNavData(): Promise<NavData> {
  const { notion, databaseId } = await connect()
  return readNotion(async () => {
    const { data, hostedIconLinkIds } = await fetchNotionNavData(
      notion,
      databaseId
    )
    return localizeNotionIcons(data, hostedIconLinkIds, (url) =>
      downloadImage(url, 80)
    )
  })
}

let navData: Promise<NavData> | undefined

/** 導航資料。build 時首頁與速查表共用同一份，不重複請求 */
export function getNavData(): Promise<NavData> {
  if (import.meta.env.DEV) return loadNavData()
  navData ??= loadNavData()
  return navData
}

/** 每個導航項目的速查表 */
export async function getSheets(): Promise<{ id: string; sheet: Sheet }[]> {
  const [{ notion }, { categories }] = await Promise.all([
    connect(),
    getNavData(),
  ])
  const links = new Map<string, NavLink>(
    categories.flatMap((c) => c.links).map((link) => [link.id, link])
  )

  return readNotion(() =>
    mapLimit([...links.values()], NOTION_CONCURRENCY, async (link) => {
      const markdown = await fetchPageMarkdown(notion, link.id)
      const sheet = await parseSheet(markdown, {
        localizeImage: downloadImage,
        onUnsupported: (tag) =>
          console.warn(`[sheet] ${link.title}：略過不支援的 <${tag}>`),
      })
      return { id: link.id, sheet }
    })
  )
}
