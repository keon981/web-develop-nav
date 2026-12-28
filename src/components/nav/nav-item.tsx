import { ArrowSquareOutIcon, BookOpenIcon } from "@phosphor-icons/react"

import { SiteIcon } from "@/components/nav/site-icon"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import type { NavLink } from "@/lib/nav-types"

/**
 * 整個 Item 都能點到網站，書籍按鈕只打開速查表。
 * <a> 裡不能放 <button>，所以連結放在標題，用 after 撐滿整個 Item，按鈕疊在上面。
 */
export function NavItem({
  link,
  onOpenSheet,
}: {
  link: NavLink
  onOpenSheet: (trigger: HTMLElement) => void
}) {
  return (
    <Item
      role="listitem"
      variant="outline"
      className="relative rounded-2xl border-white/60 bg-card/70 shadow-sm has-[a:focus-visible]:border-ring has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/50 has-[a:hover]:bg-card dark:border-white/10"
    >
      <ItemMedia>
        <SiteIcon link={link} />
      </ItemMedia>
      <ItemContent className="min-w-0">
        <ItemTitle>
          {link.url ? (
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="outline-none after:absolute after:inset-0"
            >
              {link.title}
              <span className="sr-only">（另開新分頁）</span>
            </a>
          ) : (
            link.title
          )}
        </ItemTitle>
        {link.description && (
          <ItemDescription className="text-foreground/70">
            {link.description}
          </ItemDescription>
        )}
      </ItemContent>
      <ItemActions>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={`開啟 ${link.title} 速查表`}
          aria-haspopup="dialog"
          className="relative z-10"
          onClick={(event) => onOpenSheet(event.currentTarget)}
        >
          <BookOpenIcon />
        </Button>
        {link.url && (
          <ArrowSquareOutIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        )}
      </ItemActions>
    </Item>
  )
}
