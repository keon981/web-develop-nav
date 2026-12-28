import * as React from "react"
import {
  ArrowClockwiseIcon,
  ArrowSquareOutIcon,
  BookOpenIcon,
  WarningCircleIcon,
  XIcon,
} from "@phosphor-icons/react"

import { Glass } from "@/components/glass"
import { SheetContent } from "@/components/nav/sheet-content"
import { SiteIcon } from "@/components/nav/site-icon"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import type { NavLink } from "@/lib/nav-types"
import type { Sheet } from "@/lib/sheet"

export type SheetState =
  | { status: "loading"; link: NavLink }
  | { status: "error"; link: NavLink }
  | { status: "ready"; link: NavLink; sheet: Sheet }

function SheetBody({
  state,
  onRetry,
}: {
  state: SheetState
  onRetry: (link: NavLink) => void
}) {
  if (state.status === "loading") {
    return (
      <div
        role="status"
        aria-label="載入中"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-48 rounded-xl" />
        ))}
      </div>
    )
  }

  if (state.status === "error") {
    return (
      <Alert variant="destructive">
        <WarningCircleIcon />
        <AlertTitle>速查表載入失敗</AlertTitle>
        <AlertDescription>請確認網路連線後再試一次。</AlertDescription>
        <AlertAction>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRetry(state.link)}
          >
            <ArrowClockwiseIcon data-icon="inline-start" />
            重試
          </Button>
        </AlertAction>
      </Alert>
    )
  }

  if (state.sheet.sections.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BookOpenIcon />
          </EmptyMedia>
          <EmptyTitle>尚無內容</EmptyTitle>
          <EmptyDescription>
            在 Notion 的「{state.link.title}」頁面寫下內容後，會顯示在這裡。
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return <SheetContent sheet={state.sheet} />
}

export function SheetDialog({
  open,
  onOpenChange,
  state,
  onRetry,
  finalFocus,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  state: SheetState | null
  onRetry: (link: NavLink) => void
  finalFocus: React.RefObject<HTMLElement | null>
}) {
  if (!state) return null
  const { link } = state

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        finalFocus={finalFocus}
        className="block h-dvh max-w-none rounded-none p-0 sm:h-[85dvh] sm:max-w-[min(1200px,calc(100%-3rem))] sm:rounded-[2rem]"
      >
        <DialogHeader className="absolute inset-x-3 top-3 z-10">
          <Glass className="flex items-center gap-3 p-2.5 pr-3">
            <SiteIcon link={link} />
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate leading-snug">
                {link.title} 速查表
              </DialogTitle>
              <DialogDescription className="truncate text-foreground/70">
                {link.description}
              </DialogDescription>
            </div>
            {link.url && (
              <Button
                variant="ghost"
                nativeButton={false}
                className="rounded-full bg-foreground/8 hover:bg-foreground/14"
                render={
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
              >
                <ArrowSquareOutIcon data-icon="inline-start" />
                前往網站
              </Button>
            )}
            <DialogClose
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="關閉"
                  className="rounded-full bg-foreground/8 hover:bg-foreground/14"
                />
              }
            >
              <XIcon />
            </DialogClose>
          </Glass>
        </DialogHeader>
        <div
          key={link.id}
          className="@container h-full scroll-pt-24 overflow-y-auto overscroll-contain rounded-[inherit] px-4 pt-24 pb-6 sm:px-6"
        >
          <SheetBody state={state} onRetry={onRetry} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
