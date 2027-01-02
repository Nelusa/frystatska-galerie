import type { PieceSize } from "./pieces"

/** A hung picture. Centimetres from the middle of the free space to the middle of the picture. */
export interface Placed {
  id: string
  x: number
  y: number
}

export type Sizes = Record<string, PieceSize>

const gap = 4
const step = 3

function isFree(size: PieceSize, x: number, y: number, hung: Placed[], sizes: Sizes): boolean {
  return hung.every(other =>
    Math.abs(x - other.x) >= (size.w + sizes[other.id].w) / 2 + gap ||
    Math.abs(y - other.y) >= (size.h + sizes[other.id].h) / 2 + gap)
}

/** The free spot nearest to the middle, or nothing when the picture doesn't fit anywhere. */
function findSpot(id: string, hung: Placed[], sizes: Sizes, area: PieceSize): Placed | undefined {
  const size = sizes[id]
  const maxX = (area.w - size.w) / 2
  const maxY = (area.h - size.h) / 2
  let best: Placed & { distance: number } | undefined
  for (let y = -Math.floor(maxY / step) * step; y <= maxY; y += step) {
    for (let x = -Math.floor(maxX / step) * step; x <= maxX; x += step) {
      const distance = Math.abs(x) + Math.abs(y) * 0.8
      if ((!best || distance < best.distance) && isFree(size, x, y, hung, sizes)) best = { id, x, y, distance }
    }
  }
  return best && { id, x: best.x, y: best.y }
}

/** Hangs everything anew in columns from the tallest picture in the middle, as on a real gallery wall. */
export function hangInColumns(ids: string[], sizes: Sizes, area: PieceSize): Placed[] | undefined {
  const columns: Array<{ ids: string[]; w: number; h: number }> = []
  for (const id of [...ids].sort((a, b) => sizes[b].h - sizes[a].h)) {
    const { w, h } = sizes[id]
    const column = columns.find(item => item.h + gap + h <= area.h)
    if (column) {
      column.ids.push(id)
      column.h += gap + h
      column.w = Math.max(column.w, w)
    } else columns.push({ ids: [id], w, h })
  }
  const width = columns.reduce((sum, { w }) => sum + w + gap, -gap)
  if (width > area.w || columns.some(({ h }) => h > area.h)) return undefined

  const fromMiddle = columns.reduce<typeof columns>((row, column, index) =>
    index % 2 ? [...row, column] : [column, ...row], [])
  let left = -width / 2
  return fromMiddle.flatMap(column => {
    let top = -column.h / 2
    const x = left + column.w / 2
    left += column.w + gap
    return column.ids.map(id => {
      const y = top + sizes[id].h / 2
      top += sizes[id].h + gap
      return { id, x, y }
    })
  })
}

/**
 * Adds a picture without covering the others. Counts with the saved positions, never with what is
 * on the screen: a picture that is still moving there would be somewhere else.
 */
export function addToWall(id: string, hung: Placed[], sizes: Sizes, area: PieceSize): Placed[] | undefined {
  if (hung.some(item => item.id === id)) return hung
  const spot = findSpot(id, hung, sizes, area)
  return spot ? [...hung, spot] : hangInColumns([...hung.map(item => item.id), id], sizes, area)
}

export interface SavedWall {
  hung: Placed[]
  color: number
  furniture: string
}

/** The browser may hold anything, and the gallery may have sold some of the pictures since. */
export function parseWall(raw: string | null, sizes: Sizes): SavedWall | undefined {
  try {
    const saved = JSON.parse(raw ?? "null") as Partial<SavedWall> | null
    if (!saved || !Array.isArray(saved.hung)) return undefined
    const hung = saved.hung.filter((item, index, all) =>
      item && typeof item.id === "string" && Object.hasOwn(sizes, item.id) &&
      Number.isFinite(item.x) && Number.isFinite(item.y) &&
      all.findIndex(other => other?.id === item.id) === index)
    return {
      hung: hung.map(({ id, x, y }) => ({ id, x, y })),
      color: Number.isInteger(saved.color) ? saved.color! : 0,
      furniture: typeof saved.furniture === "string" ? saved.furniture : "",
    }
  } catch {
    return undefined
  }
}
