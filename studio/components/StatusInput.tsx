import { Button, Grid, Stack, Text } from "@sanity/ui"
import { set, type BooleanInputProps } from "sanity"

const options = [
  { label: "V nabídce", value: true },
  { label: "Prodáno", value: false },
]

/** Two plain answers instead of a switch, this is what changes most often. */
export function StatusInput({ value, onChange, readOnly, schemaType }: BooleanInputProps) {
  return (
    <Stack
      role="group"
      aria-label={schemaType.title}
      gap={4}>
      {/* The Studio leaves the title and the description of a yes or no question to its input. */}
      <Stack gap={3}>
        <Text
          size={2}
          weight="medium">{schemaType.title}</Text>
        <Text
          size={2}
          muted>{schemaType.description}</Text>
      </Stack>
      <Grid
        gridTemplateColumns={2}
        gap={2}>
        {options.map(option => {
          const isSelected = (value !== false) === option.value
          return (
            <Button
              key={option.label}
              text={option.label}
              fontSize={2}
              padding={4}
              disabled={readOnly}
              aria-pressed={isSelected}
              mode={isSelected ? "default" : "ghost"}
              tone={isSelected ? "primary" : "default"}
              onClick={() => onChange(set(option.value))} />
          )
        })}
      </Grid>
    </Stack>
  )
}
