import { buildTheme } from "@sanity/ui/theme"

import { palette } from "./palette"

import "@fontsource/playfair-display/latin-500.css"
import "@fontsource/playfair-display/latin-ext-500.css"
import "./theme.css"
import "./login.css"

const built = buildTheme({
  palette,
  radius: [0, 0, 0, 0, 0, 0, 0],
  color: {
    base: {
      default: { bg: ["gray/50", "gray/50"] },
      transparent: { bg: ["gray/100", "gray/100"] },
    },
    // Dark enough to see where to tap.
    input: {
      default: {
        enabled: { border: ["gray/400", "gray/400"], placeholder: ["gray/500", "gray/500"] },
        hovered: { border: ["gray/600", "gray/600"], placeholder: ["gray/500", "gray/500"] },
      },
    },
  },
})

const onlyLight = <Scheme,>({ light }: { light: Scheme }) => ({ light, dark: light })

/** One look by day and by night, same as the website. */
export const theme: typeof built = {
  ...built,
  color: onlyLight(built.color),
  v2: built.v2 && { ...built.v2, color: onlyLight(built.v2.color) },
}

/** The newer parts of the Studio take the same colours from CSS. The login screen needs them too, so they can't wait for a component. */
if (typeof document !== "undefined") {
  const colors = Object.entries(palette).map(([hue, tints]) =>
    typeof tints === "string"
      ? `--sui-${hue}: ${tints};`
      : Object.entries(tints).map(([tint, color]) => `--sui-${hue}-${tint}: ${typeof color === "string" ? color : color.hex};`).join("")).join("")
  const style = document.createElement("style")
  style.textContent = `html:root {${colors}}`
  document.head.append(style)
}
