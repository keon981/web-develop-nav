import * as React from "react"
import { ArrowSquareOutIcon, CaretRightIcon } from "@phosphor-icons/react"
import { toJsxRuntime, type Components } from "hast-util-to-jsx-runtime"
import { Fragment, jsx, jsxs } from "react/jsx-runtime"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "@/components/ui/code-block"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from "@/components/ui/item"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { notionColorClass } from "@/lib/colors"
import type { Sheet } from "@/lib/sheet"
import { getHostname } from "@/lib/url"
import { cn } from "@/lib/utils"

type ChildrenProps = { children?: React.ReactNode }
type ColorProps = ChildrenProps & { color?: string }

/** 一般文字元素：排版交給 typeset，這裡只加上 Notion 的顏色 */
function withColor<T extends "p" | "li" | "h4" | "blockquote" | "span">(
  tag: T
) {
  return function Colored({
    color,
    className,
    ...props
  }: ColorProps & { className?: string; style?: React.CSSProperties }) {
    return React.createElement(tag, {
      ...props,
      className:
        cn(
          className,
          notionColorClass(color),
          color?.endsWith("_bg") && "rounded-sm px-1.5 py-0.5"
        ) || undefined,
    })
  }
}

/** Notion 內建圖示是網址路徑，只有 emoji 能直接顯示 */
const isEmoji = (icon?: string): icon is string =>
  Boolean(icon && /\p{Extended_Pictographic}/u.test(icon))

/** src/lib/sheet.ts 輸出的標籤 → shadcn 元件 */
const components = {
  p: withColor("p"),
  li: withColor("li"),
  h4: withColor("h4"),
  blockquote: withColor("blockquote"),
  span: withColor("span"),

  a: ({ href, children }: ChildrenProps & { href?: string }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  code: ({ children }: ChildrenProps) => (
    <code className="rounded-sm bg-foreground/8 px-1 py-0.5 font-mono text-[0.85em] wrap-break-word">
      {children}
    </code>
  ),
  img: ({ src, alt }: { src?: string; alt?: string }) => (
    <img src={src} alt={alt} loading="lazy" className="max-h-64" />
  ),
  input: ({ checked }: { checked?: boolean }) => (
    <Checkbox
      checked={Boolean(checked)}
      readOnly
      tabIndex={-1}
      aria-label={checked ? "已完成" : "未完成"}
      className="mr-2 inline-flex align-text-bottom"
    />
  ),

  "code-block": ({ value, children }: ChildrenProps & { value: string }) => (
    <CodeBlock size="sm">
      <CodeBlockActions>
        <CodeBlockCopyButton value={value} />
      </CodeBlockActions>
      <CodeBlockContent>{children}</CodeBlockContent>
    </CodeBlock>
  ),
  "code-line": ({ children }: ChildrenProps) => (
    <CodeBlockLine>{children}</CodeBlockLine>
  ),

  table: Table,
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: ({ color, children }: ColorProps) => (
    <TableHead className={notionColorClass(color)}>{children}</TableHead>
  ),
  td: ({ color, children }: ColorProps) => (
    <TableCell
      className={cn("align-top whitespace-normal", notionColorClass(color))}
    >
      {children}
    </TableCell>
  ),
  kbd: Kbd,
  "kbd-group": KbdGroup,

  callout: ({ icon, color, children }: ColorProps & { icon?: string }) => (
    <Alert role="note" className={cn("flex gap-2", notionColorClass(color))}>
      {isEmoji(icon) && <span aria-hidden="true">{icon}</span>}
      <AlertDescription className="min-w-0 flex-1 text-pretty text-current [&_ol]:list-decimal [&_ol]:pl-5 [&_p:not(:last-child)]:mb-2 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </AlertDescription>
    </Alert>
  ),

  toggle: ({ children }: ChildrenProps) => (
    <Collapsible>{children}</Collapsible>
  ),
  "toggle-title": ({ children }: ChildrenProps) => (
    <CollapsibleTrigger className="group/toggle flex w-full items-center gap-1.5 text-left font-medium">
      <CaretRightIcon className="size-3.5 shrink-0 transition-transform group-data-panel-open/toggle:rotate-90 motion-reduce:transition-none" />
      <span>{children}</span>
    </CollapsibleTrigger>
  ),
  "toggle-content": ({ children }: ChildrenProps) => (
    <CollapsibleContent className="space-y-2 pt-2 pl-5 text-muted-foreground">
      {children}
    </CollapsibleContent>
  ),

  bookmark: ({ href, title }: { href: string; title: string }) => (
    <Item
      variant="outline"
      size="sm"
      render={<a href={href} target="_blank" rel="noopener noreferrer" />}
    >
      <ItemContent>
        <ItemTitle>{title}</ItemTitle>
        <ItemDescription>{getHostname(href)}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <ArrowSquareOutIcon className="size-4 text-muted-foreground" />
      </ItemActions>
    </Item>
  ),
} as unknown as Components // 含有 HTML 以外的自訂標籤

export function SheetContent({ sheet }: { sheet: Sheet }) {
  return (
    <div className="space-y-8">
      {sheet.sections.map((section, index) => (
        <section key={index}>
          {section.title && (
            <h3 className="mb-3 font-heading text-lg font-medium">
              {section.title}
            </h3>
          )}
          <div
            className={cn(
              "columns-1 gap-4 @2xl:columns-2",
              // 卡片少於三張時不排三欄，避免右側留白
              section.cards.length > 2 && "@5xl:columns-3"
            )}
          >
            {section.cards.map((card, cardIndex) => (
              // 外框是 box-shadow，留 1px 才不會在欄位邊緣被裁掉
              <div key={cardIndex} className="break-inside-avoid p-px pb-4">
                <Card size="sm">
                  {card.title && (
                    <CardHeader>
                      <CardTitle role="heading" aria-level={4}>
                        {card.title}
                      </CardTitle>
                    </CardHeader>
                  )}
                  <CardContent>
                    <div className="typeset [--typeset-flow:0.75em] [--typeset-leading:1.6] [--typeset-size:0.875rem]">
                      {toJsxRuntime(card.content, {
                        Fragment,
                        jsx,
                        jsxs,
                        components,
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
