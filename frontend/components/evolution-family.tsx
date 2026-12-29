import { Artwork } from "@/components/artwork"
import { type Pokemon, STAGES } from "@/lib/pokemon"
import { cn } from "@/lib/utils"

type Props = {
  stages: Pokemon[][]
  currentId: number
  onSelect: (pokemon: Pokemon) => void
}

/** One row per stage, so families that branch, such as Eevee's, still fit. */
export function EvolutionFamily({ stages, currentId, onSelect }: Props) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-medium">Evolution family</h3>
      {stages.length === 1 ? (
        <p className="text-muted-foreground">{STAGES.none}</p>
      ) : (
        stages.map((members) => (
          <div key={members[0].id} className="flex flex-col gap-1">
            <p className="text-muted-foreground text-xs">
              {STAGES[members[0].stage]}
            </p>
            <ul className="flex flex-wrap gap-2">
              {members.map((member) => (
                <li key={member.id}>
                  <button
                    type="button"
                    disabled={member.id === currentId}
                    aria-current={member.id === currentId || undefined}
                    onClick={() => onSelect(member)}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border py-1 pr-3 pl-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      member.id === currentId
                        ? "border-primary"
                        : "hover:bg-muted"
                    )}
                  >
                    <Artwork src={member.image} className="size-10" />
                    {member.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  )
}
