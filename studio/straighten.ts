/*
 * Straightens a photo of a painting by the four corners of its frame. Plain numbers only, no browser
 * and no Studio here, so it can be tested.
 */

/** From 0 to 1, across and down the photo. */
export type Point = [x: number, y: number]
export type Corners = [topLeft: Point, topRight: Point, bottomRight: Point, bottomLeft: Point]

export interface Pixels {
  data: Uint8ClampedArray
  width: number
  height: number
}

/** When nothing can be found, the corners wait close to the edges, easy to grab with a finger. */
export const defaultCorners: Corners = [[0.05, 0.05], [0.95, 0.05], [0.95, 0.95], [0.05, 0.95]]

/** How far from the edge of the photo the frame may start. */
const reach = 0.16
const steps = 48
const margin = 3
/** How much the frame can lean between the two ends of a side. */
const tilt = 18

type Line = { start: number; end: number; score: number; color: number[] }

/**
 * Lines along one side where the frame could begin. `read(along, across)` gives the colour, across goes from the edge
 * of the photo inside. The frame begins where the colour changes along the whole side at once.
 */
function findLines(read: (along: number, across: number) => number[]): Line[] {
  const samples = 48
  const profile = Array.from({ length: samples }, (_, i) => {
    const along = 0.12 + 0.76 * i / (samples - 1)
    const colors = Array.from({ length: steps + 1 + 2 * margin }, (_, j) => read(along, (j - margin) / steps * reach))
    return Array.from({ length: steps + 1 }, (_, j) => {
      const at = j + margin
      let change = 0
      for (let channel = 0; channel < 3; channel++) {
        change += Math.abs(colors[at - 2][channel] + colors[at - 3][channel] - colors[at + 2][channel] - colors[at + 3][channel]) / 2
      }
      // One bright spot must not decide for the whole side.
      return Math.min(change, 300)
    })
  })

  const scoreOf = (start: number, end: number) => {
    if (start < 0 || end < 0 || start > steps || end > steps) return 0
    let score = 0
    for (let i = 0; i < samples; i++) {
      score += profile[i][Math.round(start + (end - start) * (0.12 + 0.76 * i / (samples - 1)))]
    }
    return score / samples
  }
  const lines: Line[] = []
  for (let start = 0; start <= steps; start++) {
    for (let end = Math.max(0, start - tilt); end <= Math.min(steps, start + tilt); end++) {
      lines.push({ start, end, score: scoreOf(start, end), color: [] })
    }
  }
  const best = Math.max(...lines.map(({ score }) => score))
  if (best < 12) return []
  // Only the middle of each edge, its blurred sides would put the line next to the frame.
  const peaks = lines.filter(({ start, end, score }) => score > best * 0.4 && [-2, -1, 0, 1, 2].every(a =>
    [-2, -1, 0, 1, 2].every(b => scoreOf(start + a, end + b) <= score)))
  return peaks.sort((a, b) => b.score - a.score).slice(0, 7).map(line => {
    // The colour right behind the line, on the frame it should be the same all around.
    const color = [0, 0, 0]
    for (let i = 0; i < samples; i++) {
      const along = 0.12 + 0.76 * i / (samples - 1)
      for (const depth of [3, 5]) {
        read(along, (line.start + (line.end - line.start) * along + depth) / steps * reach)
          .forEach((value, channel) => { color[channel] += value / samples / 2 })
      }
    }
    return { ...line, score: line.score / best, color }
  })
}

/** One line for each side: strong, near the edge of the photo and with the same colour of the frame behind them. */
function chooseLines(sides: Line[][]): Line[] {
  let best = { score: -Infinity, lines: [] as Line[] }
  const visit = (lines: Line[]) => {
    if (lines.length < sides.length) {
      for (const line of sides[lines.length]) visit([...lines, line])
      return
    }
    const mean = [0, 1, 2].map(channel => lines.reduce((sum, { color }) => sum + color[channel] / lines.length, 0))
    const score = lines.reduce((sum, { start, end, score, color }) => sum + score - 0.6 * (start + end) / steps -
      color.reduce((difference, value, channel) => difference + Math.abs(value - mean[channel]), 0) / 255, 0)
    if (score > best.score) best = { score, lines }
  }
  visit([])
  return best.lines
}

/** Where the lines through two points each cross. */
function cross([x1, y1]: Point, [x2, y2]: Point, [x3, y3]: Point, [x4, y4]: Point): Point {
  const divisor = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
  const a = x1 * y2 - y1 * x2
  const b = x3 * y4 - y3 * x4
  return [(a * (x3 - x4) - (x1 - x2) * b) / divisor, (a * (y3 - y4) - (y1 - y2) * b) / divisor]
}

/** Proposes the corners. It is a guess, a person always sees it before anything happens. */
export function findCorners({ data, width, height }: Pixels): Corners {
  const read = (x: number, y: number) => {
    const column = Math.max(0, Math.min(width - 1, Math.round(x * width)))
    const row = Math.max(0, Math.min(height - 1, Math.round(y * height)))
    const index = (row * width + column) * 4
    return [data[index], data[index + 1], data[index + 2]]
  }
  const place = (value: number) => value / steps * reach
  const sides = [
    findLines((along, across) => read(along, across)),
    findLines((along, across) => read(along, 1 - across)),
    findLines((along, across) => read(across, along)),
    findLines((along, across) => read(1 - across, along)),
  ]
  if (sides.some(lines => lines.length === 0)) return defaultCorners
  const [top, bottom, left, right] = chooseLines(sides)

  const topLine: [Point, Point] = [[0, place(top.start)], [1, place(top.end)]]
  const bottomLine: [Point, Point] = [[0, 1 - place(bottom.start)], [1, 1 - place(bottom.end)]]
  const leftLine: [Point, Point] = [[place(left.start), 0], [place(left.end), 1]]
  const rightLine: [Point, Point] = [[1 - place(right.start), 0], [1 - place(right.end), 1]]
  return [
    cross(...topLine, ...leftLine),
    cross(...topLine, ...rightLine),
    cross(...bottomLine, ...rightLine),
    cross(...bottomLine, ...leftLine),
  ]
}

/** The eight numbers that say where a point of the straight picture comes from in the photo. */
function getProjection(corners: Point[]): number[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners
  const dx1 = x1 - x2
  const dx2 = x3 - x2
  const dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2
  const dy2 = y3 - y2
  const dy3 = y0 - y1 + y2 - y3
  const divisor = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / divisor
  const h = (dx1 * dy3 - dx3 * dy1) / divisor
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h]
}

/** Corners that cross each other or lie in one line make no picture. */
export function areCornersUsable(corners: Corners): boolean {
  const turns = corners.map(([x, y], index) => {
    const [x1, y1] = corners[(index + 1) % 4]
    const [x2, y2] = corners[(index + 2) % 4]
    return (x1 - x) * (y2 - y1) - (y1 - y) * (x2 - x1)
  })
  return turns.every(turn => turn > 0.01)
}

/** A hair of the wall would stay along the frame even with careful corners. */
const trim = 0.003

/** Cuts the picture out of the photo by its corners, straight and with square angles. */
export function straighten({ data, width, height }: Pixels, corners: Corners): Pixels {
  const points = corners.map(([x, y]): Point => [x * width, y * height])
  const length = (a: number, b: number) => Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1])
  const outWidth = Math.max(1, Math.round((length(0, 1) + length(3, 2)) / 2))
  const outHeight = Math.max(1, Math.round((length(0, 3) + length(1, 2)) / 2))
  const [a, b, c, d, e, f, g, h] = getProjection(points)
  const out = new Uint8ClampedArray(outWidth * outHeight * 4)

  for (let row = 0; row < outHeight; row++) {
    const v = trim + (1 - 2 * trim) * (row + 0.5) / outHeight
    for (let column = 0; column < outWidth; column++) {
      const u = trim + (1 - 2 * trim) * (column + 0.5) / outWidth
      const depth = g * u + h * v + 1
      const x = Math.max(0, Math.min(width - 1.001, (a * u + b * v + c) / depth - 0.5))
      const y = Math.max(0, Math.min(height - 1.001, (d * u + e * v + f) / depth - 0.5))
      const left = x | 0
      const top = y | 0
      const right = x - left
      const bottom = y - top
      const from = (top * width + left) * 4
      const below = from + width * 4
      const to = (row * outWidth + column) * 4
      for (let channel = 0; channel < 3; channel++) {
        out[to + channel] =
          (data[from + channel] * (1 - right) + data[from + 4 + channel] * right) * (1 - bottom) +
          (data[below + channel] * (1 - right) + data[below + 4 + channel] * right) * bottom
      }
      out[to + 3] = 255
    }
  }
  return { data: out, width: outWidth, height: outHeight }
}

/** The form keeps the corners as eight plain numbers. */
export function toCorners(value: unknown): Corners | undefined {
  if (!Array.isArray(value) || value.length !== 8 || !value.every(number => typeof number === "number")) return undefined
  const corners = [0, 2, 4, 6].map(index => [value[index], value[index + 1]]) as Corners
  return areCornersUsable(corners) ? corners : undefined
}
