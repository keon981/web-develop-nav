import { CompassIcon, GithubLogoIcon } from "@phosphor-icons/react"

import { Glass } from "@/components/glass"
import { SearchBox } from "@/components/nav/search-box"
import { ThemeToggle } from "@/components/nav/theme-toggle"
import { Button } from "@/components/ui/button"
import { siteConfig } from "@/configs/site-config"

export function SiteHeader({
  query,
  onQueryChange,
}: {
  query: string
  onQueryChange: (value: string) => void
}) {
  return (
    <header className="sticky top-3 z-30">
      <Glass className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4">
        <a
          href={import.meta.env.BASE_URL}
          aria-label={siteConfig.name}
          className="flex shrink-0 items-center gap-2 rounded-full font-heading font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CompassIcon weight="fill" className="size-6 text-primary" />
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </a>
        <SearchBox
          value={query}
          onChange={onQueryChange}
          className="mx-auto max-w-md min-w-0 flex-1"
        />
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            variant="ghost"
            size="icon"
            nativeButton={false}
            className="rounded-full hover:bg-foreground/10"
            render={
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
              />
            }
          >
            <GithubLogoIcon />
          </Button>
          <ThemeToggle />
        </div>
      </Glass>
    </header>
  )
}
