import * as React from "react"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { CategoryDock } from "@/components/nav/category-dock"
import { NavList } from "@/components/nav/nav-list"
import { SiteHeader } from "@/components/nav/site-header"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { siteConfig } from "@/configs/site-config"
import { useActiveSection } from "@/hooks/use-active-section"
import type { NavData } from "@/lib/nav-types"
import { filterCategories } from "@/lib/search"

export function NavApp({ data }: { data: NavData }) {
  const [query, setQuery] = React.useState("")
  const deferredQuery = React.useDeferredValue(query)
  const categories = React.useMemo(
    () => filterCategories(data.categories, deferredQuery),
    [data.categories, deferredQuery]
  )
  const sectionIds = React.useMemo(
    () => categories.map((category) => category.id),
    [categories]
  )
  const [activeId, selectSection] = useActiveSection(sectionIds)

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6">
      <SiteHeader query={query} onQueryChange={setQuery} />
      <div className="flex gap-8 pt-8 pb-28 lg:pb-12">
        {categories.length > 0 && (
          <CategoryDock
            categories={categories}
            activeId={activeId}
            onSelect={selectSection}
          />
        )}
        <main className="min-w-0 flex-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            {siteConfig.name}
          </h1>
          <p className="mt-2 mb-8 text-foreground/75">
            {siteConfig.description}
          </p>
          {categories.length > 0 ? (
            <NavList categories={categories} />
          ) : (
            <Empty className="rounded-2xl bg-card/70">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MagnifyingGlassIcon />
                </EmptyMedia>
                <EmptyTitle>找不到「{deferredQuery.trim()}」</EmptyTitle>
                <EmptyDescription>
                  換個關鍵字，或清除搜尋看全部 {data.total} 個網站。
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" onClick={() => setQuery("")}>
                  清除搜尋
                </Button>
              </EmptyContent>
            </Empty>
          )}
        </main>
      </div>
    </div>
  )
}
