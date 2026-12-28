import type { Element, ElementContent, Root, RootContent } from "hast"
import { fromHtml } from "hast-util-from-html"
import { renderToStaticMarkup } from "react-dom/server"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"

import { highlightCode } from "@/lib/highlighter"
import { getHostname, normalizeUrl } from "@/lib/url"

/**
 * Notion-flavored Markdown（v2）→ 速查表。只在 build 時執行。
 * `##` 是分區、`###` 是卡片，內容以 hast 語法樹輸出，由 sheet-content.tsx 對應到元件。
 * 語法參考：https://developers.notion.com/guides/data-apis/notion-flavored-markdown
 */

export interface SheetCard {
  /** `###` 之前的內容沒有標題 */
  title: string | null
  content: Root
}

export interface SheetSection {
  title: string | null
  cards: SheetCard[]
}

export interface Sheet {
  sections: SheetSection[]
}

export interface ParseSheetOptions {
  /** 把 Notion 上傳的圖片（網址約 1 小時後失效）換成永久網址 */
  localizeImage?: (url: string) => Promise<string>
  /** 遇到不支援的 Notion 標籤 */
  onUnsupported?: (tagName: string) => void
}

/* ---------- 前處理：把 Notion 特有寫法轉成標準 Markdown 能解析的樣子 ---------- */

const ATTRIBUTES = String.raw`(?:\s+[\w:-]+="[^"]*")*`
const FENCE = /^\s*(`{3,}|~{3,})/
const TAG_LINE = new RegExp(
  String.raw`^(\s*)<(\/?)([a-z][a-z0-9-]*)(${ATTRIBUTES})\s*(\/?)>\s*$`
)
/** 依序比對：<code>、既有的反引號、自我關閉的標籤 */
const INLINE = new RegExp(
  String.raw`<code>(.*?)<\/code>|(\`+)(?!\`).*?(?<!\`)\2(?!\`)|(?<!\\)<([a-z][a-z-]*)(${ATTRIBUTES})\s*\/>`,
  "g"
)
const VOID_TAGS = new Set(["br", "hr", "img", "col", "input"])

/** <code> 的內容是純文字，轉成反引號才不會把 <code><div></code> 當成 HTML */
function toCodeSpan(code: string): string {
  const longest = Math.max(
    0,
    ...[...code.matchAll(/`+/g)].map((m) => m[0].length)
  )
  const fence = "`".repeat(longest + 1)
  const pad = /^`|`$|^ .* $/.test(code) ? " " : ""
  return `${fence}${pad}${code}${pad}${fence}`
}

function convertInline(line: string): string {
  return line.replace(
    INLINE,
    (match, code?: string, ticks?: string, tag?: string, attrs = "") => {
      if (code !== undefined) return toCodeSpan(code)
      if (ticks || !tag || VOID_TAGS.has(tag)) return match
      // HTML 不認得自訂標籤的 `/>`，會把後面的內容全部吃進去
      return `<${tag}${attrs}></${tag}>`
    }
  )
}

export function normalizeNotionMarkdown(markdown: string): string {
  const output: string[] = []
  let fence: string | null = null

  for (const line of markdown.split("\n")) {
    const marker = line.match(FENCE)?.[1]
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = null
      output.push(line)
      continue
    }
    if (marker) {
      fence = marker
      output.push(line)
      continue
    }

    const tag = line.match(TAG_LINE)
    if (!tag) {
      output.push(convertInline(line))
      continue
    }

    const [, indent, close, name, attrs, selfClosing] = tag
    if (name === "p" && selfClosing) continue // 空段落
    // <p> 不能包 <p>，改用自訂標籤才能保留區塊顏色
    const tagName = name === "p" ? "colored" : name
    // 標籤單獨成行並與內文隔開，裡面的 Markdown 才會被解析
    output.push("", `${indent}<${close}${tagName}${attrs}>`, "")
    if (selfClosing && !VOID_TAGS.has(name))
      output.push(`${indent}</${tagName}>`, "")
  }

  return output.join("\n")
}

/* ---------- Markdown → hast ---------- */

/** 攤平：只保留子內容 */
const TRANSPARENT_TAGS = new Set([
  "columns",
  "column",
  "synced-block",
  "synced-block-reference",
  "mention",
])

const NOTION_TAGS = [
  ...TRANSPARENT_TAGS,
  "bookmark",
  "callout",
  "colored",
  "embed",
  "quote",
  "todo",
  "toggle",
]

const schema: typeof defaultSchema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames ?? []),
    "u",
    "colgroup",
    "col",
    ...NOTION_TAGS,
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] ?? []), "color"],
    bookmark: ["source"],
    callout: ["icon"],
    embed: ["source"],
    table: ["header-row"],
    todo: ["checked"],
    toggle: ["heading"],
  },
}

const supportedTags = new Set(schema.tagNames)

function removeUnsupported(onUnsupported?: (tagName: string) => void) {
  const clean = (parent: Root | Element) => {
    parent.children = (parent.children as RootContent[]).filter((node) => {
      if (node.type !== "element") return true
      if (!supportedTags.has(node.tagName)) {
        onUnsupported?.(node.tagName)
        return false
      }
      clean(node)
      return true
    }) as typeof parent.children
  }
  return () => clean
}

function parseMarkdown(markdown: string, options: ParseSheetOptions): Root {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(removeUnsupported(options.onUnsupported))
    .use(rehypeSanitize, schema)
  return processor.runSync(
    processor.parse(normalizeNotionMarkdown(markdown))
  ) as Root
}

/* ---------- hast → 對應元件用的 hast ---------- */

const element = (
  tagName: string,
  properties: Element["properties"],
  children: ElementContent[]
): Element => ({ type: "element", tagName, properties, children })

const isElement = (node: RootContent | undefined, tagName?: string) =>
  node?.type === "element" && (!tagName || node.tagName === tagName)

export function toText(node: RootContent | Root): string {
  if (node.type === "text") return node.value
  return "children" in node ? node.children.map(toText).join("") : ""
}

/** 標籤形式的標題與儲存格，內容會多包一層 <p> */
function unwrapParagraphs(children: ElementContent[]): ElementContent[] {
  return children
    .filter((node) => node.type !== "text" || node.value.trim())
    .flatMap((node) =>
      node.type === "element" && node.tagName === "p" ? node.children : [node]
    )
}

/** 每行程式碼一個 <code-line>，內容是已上色的 <span> */
async function toCodeBlock(pre: Element): Promise<Element> {
  const code = pre.children.find((node) => node.type === "element")
  const className = code?.properties.className
  const language = (Array.isArray(className) ? className : [])
    .map(String)
    .find((name) => name.startsWith("language-"))
    ?.slice("language-".length)
  const value = toText(pre).replace(/\n$/, "")

  const highlighted = await highlightCode(value, language ?? "text")
  const lines = highlighted
    ? highlighted.map(
        (line) =>
          fromHtml(renderToStaticMarkup(line), { fragment: true })
            .children as ElementContent[]
      )
    : value
        .split("\n")
        .map((line): ElementContent[] =>
          line ? [{ type: "text", value: line }] : []
        )

  return element(
    "code-block",
    { value },
    lines.map((line) => element("code-line", {}, line.map(stripPosition)))
  )
}

function stripPosition(node: ElementContent): ElementContent {
  if (node.type === "element")
    return element(
      node.tagName,
      node.properties,
      node.children.map(stripPosition)
    )
  return node.type === "text" ? { type: "text", value: node.value } : node
}

/** 表格第一欄表頭是「快捷鍵」時，該欄的 code 改用 <kbd> 呈現 */
const SHORTCUT_HEADER = "快捷鍵"

function findAll(node: Element, tagName: string): Element[] {
  return node.children.flatMap((child) => {
    if (child.type !== "element") return []
    return child.tagName === tagName ? [child] : findAll(child, tagName)
  })
}

function toTable(table: Element): Element {
  const columns = findAll(table, "col")
  const rows = findAll(table, "tr").map((row) =>
    row.children
      .filter((cell) => cell.type === "element")
      .map((cell, index) =>
        element(
          cell.tagName,
          {
            align: cell.properties.align,
            // 顏色優先順序：儲存格 > 列 > 欄
            color:
              cell.properties.color ??
              row.properties.color ??
              columns[index]?.properties.color,
          },
          unwrapParagraphs(cell.children)
        )
      )
  )
  const hasHeader =
    table.children.some((node) => isElement(node, "thead")) ||
    table.properties["header-row"] === "true"
  const [head, body] = hasHeader
    ? [rows.slice(0, 1), rows.slice(1)]
    : [[], rows]

  if (head[0]?.[0] && toText(head[0][0]).trim() === SHORTCUT_HEADER) {
    for (const [cell] of body) {
      if (!cell) continue
      cell.children = [
        element(
          "kbd-group",
          {},
          cell.children.map((node) =>
            node.type === "element" && node.tagName === "code"
              ? element("kbd", {}, node.children)
              : node
          )
        ),
      ]
    }
  }

  const section = (tagName: string, cellName: string, group: Element[][]) =>
    group.length > 0
      ? [
          element(
            tagName,
            {},
            group.map((cells) =>
              element(
                "tr",
                {},
                cells.map((cell) =>
                  element(cellName, cell.properties, cell.children)
                )
              )
            )
          ),
        ]
      : []

  return element("table", {}, [
    ...section("thead", "th", head),
    ...section("tbody", "td", body),
  ])
}

/** 標籤開頭的第一段是標題，其餘是內容 */
function splitTitle(children: ElementContent[]) {
  const [title, ...content] = children.filter(
    (node) => node.type !== "text" || node.value.trim()
  )
  return { title: title ? unwrapParagraphs([title]) : [], content }
}

const NOTION_FILE_HOST = /(^|\.)(amazonaws\.com|notion\.so|notion-static\.com)$/

async function transform(
  node: RootContent,
  options: ParseSheetOptions
): Promise<ElementContent[]> {
  if (node.type === "text") return [{ type: "text", value: node.value }]
  if (node.type !== "element") return []
  if (node.tagName === "pre") return [await toCodeBlock(node)]

  const children = await transformAll(node.children, options)
  const { tagName, properties } = node
  const { color } = properties

  if (TRANSPARENT_TAGS.has(tagName)) return children

  switch (tagName) {
    case "h1":
    case "h2":
    case "h3":
    case "h4":
      return [element(tagName, { color }, unwrapParagraphs(children))]

    case "colored":
      return children.map((child) =>
        child.type === "element" ? { ...child, properties: { color } } : child
      )

    case "quote":
      return [element("blockquote", { color }, children)]

    case "table":
      return [toTable({ ...node, children })]

    case "toggle": {
      const { title, content } = splitTitle(children)
      const heading = String(properties.heading ?? "")
      // 折疊標題沿用一般標題的分區與卡片規則
      if (/^h[1-4]$/.test(heading))
        return [element(heading, { color }, title), ...content]
      return [
        element("toggle", {}, [
          element("toggle-title", {}, title),
          element("toggle-content", {}, content),
        ]),
      ]
    }

    case "todo":
      return [
        element("ul", { className: ["contains-task-list"] }, [
          element("li", { className: ["task-list-item"], color }, [
            element(
              "input",
              {
                type: "checkbox",
                checked: String(properties.checked) === "true",
              },
              []
            ),
            ...unwrapParagraphs(children),
          ]),
        ]),
      ]

    case "a": {
      const href = normalizeUrl(String(properties.href ?? ""))
      return href ? [element("a", { href }, children)] : children
    }

    case "bookmark":
    case "embed": {
      const href = normalizeUrl(String(properties.source ?? ""))
      if (!href) return []
      const title = children.map(toText).join("").trim() || getHostname(href)
      return [element("bookmark", { href, title }, [])]
    }

    case "img": {
      const src = normalizeUrl(String(properties.src ?? ""))
      if (!src) return []
      const hosted = NOTION_FILE_HOST.test(new URL(src).hostname)
      const url =
        hosted && options.localizeImage ? await options.localizeImage(src) : src
      return [
        element("img", { src: url, alt: String(properties.alt ?? "") }, []),
      ]
    }

    default:
      return [element(tagName, properties, children)]
  }
}

async function transformAll(
  nodes: RootContent[],
  options: ParseSheetOptions
): Promise<ElementContent[]> {
  const result = await Promise.all(nodes.map((n) => transform(n, options)))
  return result.flat()
}

/* ---------- 分區與卡片 ---------- */

function groupCards(nodes: ElementContent[]): SheetSection[] {
  const sections: SheetSection[] = []
  let card: SheetCard | undefined

  const addCard = (title: string | null): SheetCard => {
    let section = sections.at(-1)
    if (!section) {
      section = { title: null, cards: [] }
      sections.push(section)
    }
    const added: SheetCard = { title, content: { type: "root", children: [] } }
    section.cards.push(added)
    return added
  }

  for (const node of nodes) {
    if (node.type === "text" && !node.value.trim()) continue
    if (isElement(node, "h1") || isElement(node, "h2")) {
      sections.push({ title: toText(node).trim(), cards: [] })
      card = undefined
    } else if (isElement(node, "h3")) {
      card = addCard(toText(node).trim())
    } else {
      card ??= addCard(null)
      card.content.children.push(node)
    }
  }

  return sections.filter(({ cards }) => cards.length > 0)
}

export async function parseSheet(
  markdown: string,
  options: ParseSheetOptions = {}
): Promise<Sheet> {
  const tree = parseMarkdown(markdown, options)
  return { sections: groupCards(await transformAll(tree.children, options)) }
}
