import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react"
import Link from "next/link"
import { Button, buttonVariants } from "@/components/ui/button"

type Props = {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
}

export function Pagination({ page, totalPages, hrefFor }: Props) {
  return (
    <nav
      aria-label="Pages"
      className="flex items-center justify-center gap-4 text-sm"
    >
      <PageLink href={page > 1 ? hrefFor(page - 1) : null}>
        <CaretLeftIcon data-icon="inline-start" />
        Previous
      </PageLink>
      <span aria-live="polite" className="tabular-nums">
        Page {page} of {totalPages}
      </span>
      <PageLink href={page < totalPages ? hrefFor(page + 1) : null}>
        Next
        <CaretRightIcon data-icon="inline-end" />
      </PageLink>
    </nav>
  )
}

/** A link, or a disabled button when there is nowhere to go. */
function PageLink({
  href,
  children,
}: {
  href: string | null
  children: React.ReactNode
}) {
  if (!href) {
    return (
      <Button variant="outline" disabled>
        {children}
      </Button>
    )
  }
  return (
    <Link href={href} className={buttonVariants({ variant: "outline" })}>
      {children}
    </Link>
  )
}
