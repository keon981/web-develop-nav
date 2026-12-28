import type * as React from "react"

import { Glass } from "@/components/glass"
import { notionColorClasses } from "@/lib/colors"
import type { NavCategory } from "@/lib/nav-types"
import { cn } from "@/lib/utils"

/** 分類導覽：寬螢幕固定在左側，手機是底部可橫向捲動的膠囊 */
export function CategoryDock({
  categories,
  activeId,
  onSelect,
}: {
  categories: NavCategory[]
  activeId: string | null
  /** 通知 scroll spy 先鎖定點擊的分類 */
  onSelect: (id: string) => void
}) {
  const scrollTo = (event: React.MouseEvent, id: string) => {
    event.preventDefault()
    onSelect(id)
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" })
    history.replaceState(null, "", `#${encodeURIComponent(id)}`)
  }

  return (
    <nav
      aria-label="分類"
      className="fixed inset-x-3 bottom-3 z-20 lg:sticky lg:inset-x-auto lg:top-21 lg:bottom-auto lg:w-52 lg:shrink-0 lg:self-start"
    >
      <Glass radius={26}>
        <ul className="flex scrollbar-none gap-1 overflow-x-auto rounded-[inherit] p-2 lg:max-h-[calc(100svh-6.5rem)] lg:flex-col lg:overflow-y-auto">
          {categories.map((category) => {
            const active = category.id === activeId
            return (
              <li key={category.id} className="shrink-0">
                <a
                  href={`#${category.id}`}
                  aria-current={active ? "location" : undefined}
                  onClick={(event) => scrollTo(event, category.id)}
                  className={cn(
                    "flex h-10 items-center gap-2.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50",
                    active && "bg-foreground/12 hover:bg-foreground/12"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2.5 shrink-0 rounded-full",
                      notionColorClasses[category.color].dot
                    )}
                  />
                  {category.emoji} {category.name}
                  <span className="ml-auto hidden text-xs text-foreground/70 tabular-nums lg:inline">
                    {category.links.length}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </Glass>
    </nav>
  )
}
