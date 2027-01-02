import { set, type BooleanInputProps } from "sanity"

const options = [
  { label: "V nabídce", value: true },
  { label: "Prodáno", value: false },
]

/** Two plain answers instead of a switch, this is what changes most often. */
export function StatusInput({ value, onChange, readOnly, schemaType }: BooleanInputProps) {
  return (
    <div
      className="gallery-status"
      role="group"
      aria-label={schemaType.title}>
      {/* The Studio leaves the title and the description of a yes or no question to its input. */}
      <p className="gallery-status-title">{schemaType.title}</p>
      <p className="gallery-status-description">{schemaType.description}</p>
      <div className="gallery-status-options">
        {options.map(option => (
          <button
            key={option.label}
            type="button"
            disabled={readOnly}
            aria-pressed={(value !== false) === option.value}
            onClick={() => onChange(set(option.value))}>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
