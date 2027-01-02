import assert from "node:assert/strict"
import test from "node:test"

import { areCornersUsable, defaultCorners, findCorners, straighten, toCorners, type Corners, type Pixels, type Point } from "../studio/straighten"

const width = 300
const height = 220
const frame: Corners = [[0.08, 0.06], [0.95, 0.09], [0.93, 0.94], [0.05, 0.9]]

const isInside = (x: number, y: number, corners: Point[]) => corners.every(([x1, y1], index) => {
  const [x2, y2] = corners[(index + 1) % 4]
  return (x2 - x1) * (y - y1) - (y2 - y1) * (x - x1) > 0
})

/** A dark frame on a light wall, with a green picture in it. */
function drawPhoto(): Pixels {
  const data = new Uint8ClampedArray(width * height * 4)
  const picture = frame.map(([x, y]): Point => [0.5 + (x - 0.5) * 0.8, 0.5 + (y - 0.5) * 0.8])
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const x = (column + 0.5) / width
      const y = (row + 0.5) / height
      data.set(isInside(x, y, picture) ? [90, 150, 80, 255] : isInside(x, y, frame) ? [70, 40, 25, 255] : [230, 225, 215, 255], (row * width + column) * 4)
    }
  }
  return { data, width, height }
}

test("finds a frame photographed at an angle", () => {
  findCorners(drawPhoto()).forEach(([x, y], index) => {
    assert.ok(Math.hypot(x - frame[index][0], y - frame[index][1]) < 0.02, `corner ${index} is ${x}, ${y}`)
  })
})

test("offers corners near the edges when there is no frame", () => {
  const data = new Uint8ClampedArray(width * height * 4).fill(200)
  assert.deepEqual(findCorners({ data, width, height }), defaultCorners)
})

test("cuts the picture out without the wall", () => {
  const straight = straighten(drawPhoto(), frame)
  const red = (x: number, y: number) => straight.data[(y * straight.width + x) * 4]
  for (const [x, y] of [[2, 2], [straight.width - 3, 2], [2, straight.height - 3], [straight.width - 3, straight.height - 3], [straight.width >> 1, 2]]) {
    assert.ok(Math.abs(red(x, y) - 70) < 12, `wall at ${x}, ${y}`)
  }
  assert.equal(red(straight.width >> 1, straight.height >> 1), 90)
})

test("refuses crossed corners and damaged numbers", () => {
  const [a, b, c, d] = frame
  assert.equal(areCornersUsable([b, a, c, d]), false)
  assert.deepEqual(toCorners(frame.flat()), frame)
  assert.equal(toCorners([1, 2, 3]), undefined)
})
