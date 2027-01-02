import { hues } from "@sanity/color"

const createHue = (...[c50, c100, c200, c300, c400, c500, c600, c700, c800, c900, c950]: string[]) =>
  ({ 50: c50, 100: c100, 200: c200, 300: c300, 400: c400, 500: c500, 600: c600, 700: c700, 800: c800, 900: c900, 950: c950 })

// The colours of the home page of the website: paper, sand, line, quiet text, ink and brown.
const stone = createHue("#f7f1e7", "#efe3d3", "#d9cbb9", "#bfa992", "#94795f", "#776150", "#655447", "#4b3a30", "#30241e", "#251b16", "#1a120e")
const brown = createHue("#f4eadd", "#ead9c8", "#dcc5b0", "#c4a389", "#9c7359", "#613f2e", "#744f3b", "#4f3225", "#3a241b", "#2a1a13", "#1d120d")
const olive = createHue("#eff0de", "#e1e5c8", "#ced6ab", "#aab577", "#84914d", "#66733a", "#525d2e", "#3f4823", "#2b3118", "#1f2411", "#15180b")
const ochre = createHue("#f8edd2", "#f2dfb3", "#e6c986", "#d3a94c", "#b98a2a", "#966c1a", "#7a5713", "#5d420f", "#3d2b0a", "#2b1e07", "#1d1405")
const brick = createHue("#f9e9e2", "#f4d7cb", "#e8bba9", "#d98d73", "#c05f3e", "#a8401f", "#8d3318", "#6e2812", "#481a0c", "#321208", "#210c05")

/** The Studio knows its colours by these names, blue is the one for buttons and links. */
export const palette = {
  ...hues,
  black: "#1a120e",
  white: "#fffdf6",
  gray: stone,
  blue: brown,
  purple: brown,
  green: olive,
  yellow: ochre,
  orange: ochre,
  red: brick,
}
