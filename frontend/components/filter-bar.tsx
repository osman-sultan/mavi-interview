import { MagnifyingGlassIcon } from "@phosphor-icons/react"
import { FilterSelect } from "@/components/filter-select"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  changeFilters,
  type Filters,
  NO_FILTERS,
} from "@/hooks/use-pokedex-url"
import { useSearchText } from "@/hooks/use-search-text"
import { GENERATIONS, STAGES, TYPES } from "@/lib/pokemon"

const TYPE_OPTIONS = TYPES.map((type) => ({
  value: type,
  label: type[0].toUpperCase() + type.slice(1),
}))
const GENERATION_OPTIONS = GENERATIONS.map((generation) => ({
  value: generation,
  label: `Generation ${generation}`,
}))
const STAGE_OPTIONS = Object.entries(STAGES).map(([value, label]) => ({
  value,
  label,
}))

export function FilterBar({ filters }: { filters: Filters }) {
  const { text, type, reset } = useSearchText(filters.search ?? "", (search) =>
    // Only the first search adds to history, so Back returns to where it began.
    changeFilters({ search }, filters.search ? "replace" : "push")
  )
  const isFiltered = Object.values(filters).some(Boolean)

  function clear() {
    reset()
    changeFilters(NO_FILTERS, "push")
  }

  return (
    <search className="grid grid-cols-2 gap-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
      <InputGroup className="col-span-2 lg:col-span-1">
        <InputGroupAddon>
          <MagnifyingGlassIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          name="search"
          aria-label="Search by name or number"
          placeholder="Name or number…"
          autoComplete="off"
          spellCheck={false}
          maxLength={50}
          className="[&::-webkit-search-cancel-button]:hidden"
          value={text}
          onChange={(event) => type(event.target.value)}
        />
      </InputGroup>
      <FilterSelect
        label="Type"
        allLabel="All types"
        options={TYPE_OPTIONS}
        value={filters.type}
        onChange={(value) => changeFilters({ type: value }, "push")}
      />
      <FilterSelect
        label="Generation"
        allLabel="All generations"
        options={GENERATION_OPTIONS}
        value={filters.generation}
        onChange={(value) => changeFilters({ generation: value }, "push")}
      />
      <FilterSelect
        label="Evolution stage"
        allLabel="All evolution stages"
        options={STAGE_OPTIONS}
        value={filters.stage}
        onChange={(value) => changeFilters({ stage: value }, "push")}
      />
      <Button variant="ghost" onClick={clear} disabled={!isFiltered && !text}>
        Clear
      </Button>
    </search>
  )
}
