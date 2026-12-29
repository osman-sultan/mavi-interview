import { Badge } from "@/components/ui/badge"

export function TypeBadge({ type }: { type: string }) {
  return (
    <Badge variant="outline" className="bg-card capitalize">
      <span
        aria-hidden
        className="size-2 rounded-full"
        style={{ backgroundColor: `var(--type-${type})` }}
      />
      {type}
    </Badge>
  )
}
