import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Option = { value: string | null; label: string }

type Props = {
  label: string
  allLabel: string
  options: Option[]
  value: string | null
  onChange: (value: string | null) => void
}

/** A single-choice filter whose first option turns it off. */
export function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: Props) {
  const items: Option[] = [{ value: null, label: allLabel }, ...options]
  return (
    <Select items={items} value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        <SelectGroup>
          {items.map((item) => (
            <SelectItem key={item.label} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
