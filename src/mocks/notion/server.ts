import type {
  PageMarkdownResponse,
  QueryDataSourceResponse,
} from "@notionhq/client"

import type { NotionFetch } from "@/lib/notion"
import {
  database,
  dataSource,
  MOCK_DATABASE_ID,
  pages,
  slugByPageId,
} from "@/mocks/notion/database"

/**
 * 假的 Notion API：把 `fetch` 注入官方 SDK，除了網路以外全部走真實流程。
 * 回應格式依官方文件，包含分頁與錯誤。
 */

export const MOCK_CONNECTION = {
  token: "mock-token",
  databaseId: MOCK_DATABASE_ID,
}

/** 官方允許每頁回傳筆數少於 page_size，刻意設小讓分頁真的發生 */
const MAX_PAGE_SIZE = 10

const markdownFiles = import.meta.glob<string>("./pages/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
})

const json = (body: object, status = 200) =>
  new Response(JSON.stringify({ ...body, request_id: crypto.randomUUID() }), {
    status,
    headers: { "content-type": "application/json" },
  })

const error = (status: number, code: string, message: string) =>
  json({ object: "error", status, code, message }, status)

const notFound = (id: string) =>
  error(
    404,
    "object_not_found",
    `Could not find object with ID: ${id}. Make sure the relevant pages and databases are shared with your integration.`
  )

function queryDataSource(body: {
  start_cursor?: string
  page_size?: number
}): Response {
  const { start_cursor: cursor, page_size: pageSize = 100 } = body
  if (pageSize < 1 || pageSize > 100) {
    return error(
      400,
      "validation_error",
      "body failed validation: body.page_size should be ≤ `100`."
    )
  }

  const start = cursor ? pages.findIndex((page) => page.id === cursor) : 0
  if (start === -1) {
    return error(
      400,
      "validation_error",
      `The start_cursor provided is invalid: ${cursor}`
    )
  }

  const end = start + Math.min(pageSize, MAX_PAGE_SIZE)
  const next = pages[end]
  return json({
    object: "list",
    type: "page_or_data_source",
    page_or_data_source: {},
    results: pages.slice(start, end),
    has_more: Boolean(next),
    next_cursor: next?.id ?? null,
  } satisfies QueryDataSourceResponse)
}

function getPageMarkdown(id: string): Response {
  const markdown = markdownFiles[`./pages/${slugByPageId.get(id)}.md`]
  if (markdown === undefined) return notFound(id)
  return json({
    object: "page_markdown",
    id,
    markdown: markdown.trim(),
    truncated: false,
    unknown_block_ids: [],
  } satisfies PageMarkdownResponse)
}

export const mockFetch: NonNullable<NotionFetch> = async (url, init) => {
  if (init?.headers?.authorization !== `Bearer ${MOCK_CONNECTION.token}`) {
    return error(401, "unauthorized", "API token is invalid.")
  }

  const [, resource, id, action] = new URL(url).pathname
    .replace(/^\/v1/, "")
    .split("/")

  switch (`${init.method?.toUpperCase()} ${resource}/${action ?? ""}`) {
    case "GET databases/":
      return id === database.id ? json(database) : notFound(id)
    case "GET data_sources/":
      return id === dataSource.id ? json(dataSource) : notFound(id)
    case "POST data_sources/query":
      return id === dataSource.id
        ? queryDataSource(
            typeof init.body === "string" ? JSON.parse(init.body) : {}
          )
        : notFound(id)
    case "GET pages/markdown":
      return getPageMarkdown(id)
    default:
      return error(400, "invalid_request_url", "Invalid request URL.")
  }
}
