import * as React from "react"

import { NavItem } from "@/components/nav/nav-item"
import { SheetDialog, type SheetState } from "@/components/nav/sheet-dialog"
import { ItemGroup } from "@/components/ui/item"
import { notionColorClasses } from "@/lib/colors"
import type { NavCategory, NavLink } from "@/lib/nav-types"
import type { Sheet } from "@/lib/sheet"
import { cn } from "@/lib/utils"

const sheets = new Map<string, Sheet>()

/** 速查表在 build 時產生（src/pages/sheets/[id].json.ts），開過的不再下載 */
async function loadSheet(id: string): Promise<Sheet> {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "")
  const response = await fetch(`${base}/sheets/${id}.json`)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const sheet = (await response.json()) as Sheet
  sheets.set(id, sheet)
  return sheet
}

export function NavList({ categories }: { categories: NavCategory[] }) {
  const [open, setOpen] = React.useState(false)
  const [state, setState] = React.useState<SheetState | null>(null)
  const triggerRef = React.useRef<HTMLElement>(null)

  const showSheet = async (link: NavLink) => {
    const cached = sheets.get(link.id)
    if (cached) {
      setState({ status: "ready", link, sheet: cached })
      return
    }

    setState({ status: "loading", link })
    const next = await loadSheet(link.id).then(
      (sheet): SheetState => ({ status: "ready", link, sheet }),
      (): SheetState => ({ status: "error", link })
    )
    // 下載期間可能已經改開另一份
    setState((current) => (current?.link.id === link.id ? next : current))
  }

  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <section
          key={category.id}
          id={category.id}
          aria-labelledby={`${category.id}-heading`}
          className="scroll-mt-24"
        >
          <h2
            id={`${category.id}-heading`}
            className="mb-3 flex items-center gap-2 font-heading text-lg font-medium"
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                notionColorClasses[category.color].dot
              )}
            />
            {category.emoji} {category.name}
          </h2>
          <ItemGroup className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {category.links.map((link) => (
              <NavItem
                key={link.id}
                link={link}
                onOpenSheet={(trigger) => {
                  triggerRef.current = trigger
                  setOpen(true)
                  void showSheet(link)
                }}
              />
            ))}
          </ItemGroup>
        </section>
      ))}
      <SheetDialog
        open={open}
        onOpenChange={setOpen}
        state={state}
        onRetry={(link) => void showSheet(link)}
        finalFocus={triggerRef}
      />
    </div>
  )
}
