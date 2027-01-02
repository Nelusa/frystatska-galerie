import type { ReactNode } from "react"

/** In centimetres, as the drawings count with them. */
export const furniture = [
  { key: "pohovka", label: "Pohovka", width: 220 },
  { key: "postel", label: "Postel", width: 200 },
  { key: "komoda", label: "Komoda", width: 180 },
] as const

export type FurnitureKey = (typeof furniture)[number]["key"]

export const wallColors = [
  { name: "písková", color: "#e2d2bb" },
  { name: "bílá", color: "#f6f5f1" },
  { name: "šalvějová", color: "#a9b59a" },
  { name: "modrá", color: "#48607a" },
  { name: "vínová", color: "#6b2f33" },
]

const drawings: Record<FurnitureKey, ReactNode> = {
  pohovka: <>
    <path
      d="M16 74H21L20 84H17ZM199 74H204L203 84H200ZM60 74H64V83H60ZM156 74H160V83H156Z"
      fill="#2a1a12" />
    <rect
      x="9"
      y="6"
      width="202"
      height="60"
      rx="9"
      fill="#7a4f39" />
    <path
      d="M30 1H101a8 8 0 0 1 8 8V49H22V9a8 8 0 0 1 8-8ZM119 1H190a8 8 0 0 1 8 8V49H111V9a8 8 0 0 1 8-8Z"
      fill="#613f2e" />
    <rect
      x="18"
      y="44"
      width="92"
      height="21"
      rx="6"
      fill="#8d5f47" />
    <rect
      x="110"
      y="44"
      width="92"
      height="21"
      rx="6"
      fill="#8d5f47" />
    <rect
      x="12"
      y="63"
      width="196"
      height="12"
      rx="3"
      fill="#7a4f39" />
    <path
      d="M8 23h5a8 8 0 0 1 8 8V75H0V31a8 8 0 0 1 8-8ZM207 23h5a8 8 0 0 1 8 8V75H199V31a8 8 0 0 1 8-8Z"
      fill="#613f2e" />
  </>,
  postel: <>
    <path
      d="M10 76H16V84H10ZM184 76H190V84H184Z"
      fill="#2a1a12" />
    <rect
      x="4"
      y="4"
      width="192"
      height="70"
      rx="7"
      fill="#8a6248" />
    <rect
      x="18"
      y="24"
      width="78"
      height="30"
      rx="9"
      fill="#fffdf6" />
    <rect
      x="104"
      y="24"
      width="78"
      height="30"
      rx="9"
      fill="#fffdf6" />
    <path
      d="M0 50q0-6 8-6H192q8 0 8 6V78H0Z"
      fill="#efe3d3" />
  </>,
  komoda: <>
    <path
      d="M14 74H19L17 84H14ZM161 74H166V84H163Z"
      fill="#2a1a12" />
    <rect
      y="12"
      width="180"
      height="62"
      rx="2"
      fill="#7a4f39" />
    <path
      d="M0 12H180V16H0Z"
      fill="#8d5f47" />
    <path
      d="M60 16V74M120 16V74"
      stroke="#5a3827"
      strokeWidth="1.4" />
  </>,
}

export const furnitureHeight = 84

interface FurnitureProps {
  kind: FurnitureKey
  className?: string
  /** In pixels. */
  width?: number
  "data-shown"?: boolean
}

export function Furniture({ kind, className, width, ...rest }: FurnitureProps) {
  const size = furniture.find(({ key }) => key === kind)!.width
  return (
    <svg
      {...rest}
      aria-hidden="true"
      className={className}
      viewBox={`0 0 ${size} ${furnitureHeight}`}
      width={width}>{drawings[kind]}</svg>
  )
}

interface ColorPickerProps {
  value: number
  onChange: (index: number) => void
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  return (
    <div
      className="colors"
      role="group"
      aria-label="Barva stěny">
      {wallColors.map(({ name, color }, index) => (
        <button
          key={name}
          type="button"
          aria-label={`Stěna ${name}`}
          aria-pressed={index === value}
          onClick={() => onChange(index)}><i style={{ backgroundColor: color }} /></button>
      ))}
    </div>
  )
}
