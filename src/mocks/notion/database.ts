import type {
  DatabaseObjectResponse,
  DataSourceObjectResponse,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client"

/**
 * 模擬的 Notion 資料庫。欄位名稱、型別與結構都照 Notion API 的原始回應，
 * 由 SDK 的型別約束；內文在 pages/*.md。
 */

type SelectOption = { id: string; name: string; color: NotionColor }
type NotionColor =
  | "red"
  | "blue"
  | "purple"
  | "orange"
  | "brown"
  | "gray"
  | "yellow"

export const MOCK_DATABASE_ID = "20000000-0000-4000-8000-000000000000"
const DATA_SOURCE_ID = "20000000-0000-4000-8000-000000000001"
const USER = { object: "user", id: "20000000-0000-4000-8000-000000000002" }
const CREATED = "2026-11-01T00:00:00.000Z"

const option = (id: string, name: string, color: NotionColor) => ({
  id,
  name,
  color,
})

const categories = {
  ai: option("cat-ai", "AI", "red"),
  frontend: option("cat-fe", "Frontend", "blue"),
  ui: option("cat-ui", "UI", "purple"),
  libraries: option("cat-lib", "Libraries", "orange"),
  backend: option("cat-be", "Backend & Data", "brown"),
  toolchain: option("cat-tool", "Toolchain", "gray"),
  reference: option("cat-ref", "Reference", "yellow"),
}

interface Row {
  /** 對應 pages/{slug}.md */
  slug: string
  title: string
  desc: string
  category: SelectOption
  tags: string[]
  link: string
  /** 外部圖片網址；留空時網站改用 favicon */
  icon?: string
}

// prettier-ignore
const rows: Row[] = [
  { slug: "claude-code", title: "Claude Code", desc: "在終端機、IDE 與瀏覽器中協助開發的 AI 助理", category: categories.ai, tags: ["CLI"], link: "https://code.claude.com/docs" },
  { slug: "ai-sdk", title: "Vercel AI SDK", desc: "用 TypeScript 串接各家語言模型的工具包", category: categories.ai, tags: ["SDK", "React"], link: "https://ai-sdk.dev/" },
  { slug: "react", title: "React", desc: "建立使用者介面的 JavaScript 函式庫", category: categories.frontend, tags: ["Framework", "React"], link: "https://react.dev/", icon: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg" },
  { slug: "nextjs", title: "Next.js", desc: "支援伺服器渲染與快取的 React 全端框架", category: categories.frontend, tags: ["Framework", "React"], link: "https://nextjs.org/" },
  { slug: "tailwindcss", title: "Tailwind CSS", desc: "以工具類別快速完成設計的 CSS 框架", category: categories.ui, tags: ["CSS"], link: "https://tailwindcss.com/" },
  { slug: "shadcn-ui", title: "shadcn/ui", desc: "可直接複製到專案並自由修改的元件集合", category: categories.ui, tags: ["Component", "React"], link: "https://ui.shadcn.com/" },
  { slug: "zod", title: "Zod", desc: "以 TypeScript 為優先的資料驗證工具", category: categories.libraries, tags: ["Validation"], link: "https://zod.dev/" },
  { slug: "axios", title: "Axios", desc: "瀏覽器與 Node.js 都能用的 HTTP 用戶端", category: categories.libraries, tags: ["Data Fetching"], link: "https://axios-http.com/" },
  { slug: "postgresql", title: "PostgreSQL", desc: "功能完整的開源關聯式資料庫", category: categories.backend, tags: ["Database"], link: "https://www.postgresql.org/" },
  { slug: "hono", title: "Hono", desc: "輕量快速、可在各種執行環境運作的 Web 框架", category: categories.backend, tags: ["Server"], link: "https://hono.dev/" },
  { slug: "typescript", title: "TypeScript", desc: "替 JavaScript 加上靜態型別", category: categories.toolchain, tags: ["TypeScript"], link: "https://www.typescriptlang.org/" },
  { slug: "pnpm", title: "pnpm", desc: "快速又節省磁碟空間的套件管理工具", category: categories.toolchain, tags: ["Package Manager"], link: "https://pnpm.io/" },
  { slug: "mdn", title: "MDN Web Docs", desc: "最完整的 Web 技術文件", category: categories.reference, tags: ["Docs"], link: "https://developer.mozilla.org/" },
  { slug: "regexr", title: "RegExr", desc: "線上測試與學習正規表示式", category: categories.reference, tags: ["Tool"], link: "https://regexr.com/" },
]

const pageId = (index: number) =>
  `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`

/** Notion 對空白文字回傳空陣列 */
function richText(content: string): RichTextItemResponse[] {
  if (!content) return []
  return [
    {
      type: "text",
      text: { content, link: null },
      annotations: {
        bold: false,
        italic: false,
        strikethrough: false,
        underline: false,
        code: false,
        color: "default",
      },
      plain_text: content,
      href: null,
    },
  ]
}

const user = USER as PageObjectResponse["created_by"]
const databaseUrl = `https://app.notion.com/p/${MOCK_DATABASE_ID.replaceAll("-", "")}`

export const database: DatabaseObjectResponse = {
  object: "database",
  id: MOCK_DATABASE_ID,
  title: richText("web-develop-nav"),
  description: [],
  parent: { type: "workspace", workspace: true },
  is_inline: false,
  database_type: null,
  in_trash: false,
  archived: false,
  is_locked: false,
  show_data_source_title: false,
  created_time: CREATED,
  last_edited_time: CREATED,
  data_sources: [{ id: DATA_SOURCE_ID, name: "web-develop-nav" }],
  icon: null,
  cover: null,
  url: databaseUrl,
  public_url: null,
}

const tagOptions = [...new Set(rows.flatMap((row) => row.tags))].map(
  (name, index) => ({
    id: `tag-${index}`,
    name,
    color: "default" as const,
    description: null,
  })
)

export const dataSource: DataSourceObjectResponse = {
  object: "data_source",
  id: DATA_SOURCE_ID,
  title: richText("web-develop-nav"),
  description: [],
  parent: { type: "database_id", database_id: MOCK_DATABASE_ID },
  database_parent: { type: "workspace", workspace: true },
  is_inline: false,
  database_type: null,
  in_trash: false,
  archived: false,
  created_time: CREATED,
  last_edited_time: CREATED,
  created_by: user,
  last_edited_by: user,
  icon: null,
  cover: null,
  url: databaseUrl,
  public_url: null,
  properties: {
    名稱: {
      id: "title",
      name: "名稱",
      description: null,
      type: "title",
      title: {},
    },
    Desc: {
      id: "desc",
      name: "Desc",
      description: null,
      type: "rich_text",
      rich_text: {},
    },
    Category: {
      id: "cat",
      name: "Category",
      description: null,
      type: "select",
      select: {
        options: Object.values(categories).map((category) => ({
          ...category,
          description: null,
        })),
      },
    },
    Tags: {
      id: "tags",
      name: "Tags",
      description: null,
      type: "multi_select",
      multi_select: { options: tagOptions },
    },
    Icon: {
      id: "icon",
      name: "Icon",
      description: null,
      type: "files",
      files: {},
    },
    Link: {
      id: "link",
      name: "Link",
      description: null,
      type: "url",
      url: {},
    },
  },
}

export const pages: PageObjectResponse[] = rows.map((row, index) => {
  const id = pageId(index)
  const time = new Date(Date.UTC(2026, 10, 1, 0, index)).toISOString()
  return {
    object: "page",
    id,
    created_time: time,
    last_edited_time: time,
    in_trash: false,
    archived: false,
    is_archived: false,
    is_locked: false,
    url: `https://app.notion.com/p/${id.replaceAll("-", "")}`,
    public_url: null,
    parent: {
      type: "data_source_id",
      data_source_id: DATA_SOURCE_ID,
      database_id: MOCK_DATABASE_ID,
    },
    icon: null,
    cover: null,
    created_by: user,
    last_edited_by: user,
    properties: {
      名稱: { id: "title", type: "title", title: richText(row.title) },
      Desc: { id: "desc", type: "rich_text", rich_text: richText(row.desc) },
      Category: { id: "cat", type: "select", select: row.category },
      Tags: {
        id: "tags",
        type: "multi_select",
        multi_select: tagOptions
          .filter((tag) => row.tags.includes(tag.name))
          .map(({ id: tagId, name, color }) => ({ id: tagId, name, color })),
      },
      Icon: {
        id: "icon",
        type: "files",
        files: row.icon
          ? [
              {
                name: "icon",
                type: "external",
                external: { url: row.icon },
              },
            ]
          : [],
      },
      Link: { id: "link", type: "url", url: row.link },
    },
  }
})

/** page id → pages/{slug}.md */
export const slugByPageId = new Map(
  rows.map((row, index) => [pageId(index), row.slug])
)
