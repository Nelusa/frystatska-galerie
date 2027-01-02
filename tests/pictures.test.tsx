import assert from "node:assert/strict"
import { test } from "node:test"

import { getArtistName } from "../src/lib/artist"
import { countPaintings } from "../src/lib/countPaintings"
import { getPhotoRect } from "../src/lib/photo"
import { getRealSize, parseSize, toPiece } from "../src/lib/pieces"
import { addToWall, hangInColumns, parseWall, type Placed, type Sizes } from "../src/lib/wall"
import { getSignByDate, getSignDates, getSignOfTitle, zodiacSigns } from "../src/lib/zodiac"

const photo = (width: number, height: number, more = {}) =>
  ({ _type: "image" as const, asset: { _ref: `image-${"a".repeat(40)}-${width}x${height}-jpg`, _type: "reference" as const }, ...more })

test("a size is read the way people write it, and nonsense is ignored", () => {
  assert.deepEqual(parseSize("59 x 78 cm (s rámem)"), { w: 59, h: 78 })
  assert.deepEqual(parseSize("59,5×78"), { w: 59.5, h: 78 })
  for (const text of [null, undefined, "", "20 cm", "velký", "1 x 2 cm", "5000 x 3 cm"]) assert.equal(parseSize(text), undefined)
})
test("a size written height first is turned by the photo", () => {
  assert.deepEqual(getRealSize("42 x 62 cm", 62 / 42), { w: 62, h: 42 })
  assert.deepEqual(getRealSize("42 x 62 cm", 42 / 62), { w: 42, h: 62 })
  assert.deepEqual(getRealSize("42 x 62 cm", 1), { w: 42, h: 62 })
})
test("the cut part of a photo stays inside it and respects the crop from the Studio", () => {
  assert.deepEqual(getPhotoRect(photo(1000, 800)), { left: 0, top: 0, width: 1000, height: 800 })
  assert.deepEqual(getPhotoRect(photo(1000, 800), { ratio: 1, inset: 0.1 }), { left: 180, top: 80, width: 640, height: 640 })
  const crop = { top: 0, bottom: 0, left: 0.5, right: 0 }
  const hotspot = { x: 0.99, y: 0.5, width: 0.1, height: 0.1 }
  const rect = getPhotoRect(photo(1000, 800, { crop, hotspot }) as never, { ratio: 0.5 })
  assert.ok(rect.left >= 500 && rect.left + rect.width <= 1000)
})
test("a straightened photo is shown whole, any other one without the wall around the frame", () => {
  const product = { _id: "a", _type: "artwork", title: "Pole", slug: { current: "pole" }, dimensions: "50 x 40 cm", image: photo(1000, 800) }
  assert.match(toPiece({ ...product, isStraightened: true } as never).photo!, /1000x800\.jpg\?w=900$/)
  assert.match(toPiece(product as never).photo!, /rect=35,28,929,743/)
})
test("the author's first name goes first", () => {
  assert.equal(getArtistName("Brožovič Jiří"), "Jiří Brožovič")
  assert.equal(getArtistName("Štefan Kraga"), "Štefan Kraga")
  assert.equal(getArtistName(" Weglarzy "), "Weglarzy")
  assert.equal(getArtistName(null), "")
})
test("paintings are counted in Czech", () => {
  assert.deepEqual([1, 3, 5, 12].map(countPaintings), ["1 obraz", "3 obrazy", "5 obrazů", "12 obrazů"])
})
test("every day of the year has its sign", () => {
  assert.equal(getSignByDate(2, 1).name, "Kozoroh")
  assert.equal(getSignByDate(22, 12).name, "Kozoroh")
  assert.equal(getSignByDate(21, 3).name, "Beran")
  assert.equal(getSignDates("Kozoroh"), "22. 12. až 20. 1.")
  for (const { name } of zodiacSigns) assert.equal(getSignOfTitle(`${name} - malý`), name)
  assert.equal(getSignOfTitle("Blíženci II – malý"), "Blíženci")
  assert.equal(getSignOfTitle("Raková váza"), undefined)
})

const sizes: Sizes = { a: { w: 60, h: 80 }, b: { w: 60, h: 40 }, c: { w: 33, h: 38 }, d: { w: 58, h: 66 } }
const overlaps = (hung: Placed[]) => hung.some((one, i) => hung.slice(i + 1).some(two =>
  Math.abs(one.x - two.x) < (sizes[one.id].w + sizes[two.id].w) / 2 && Math.abs(one.y - two.y) < (sizes[one.id].h + sizes[two.id].h) / 2))

test("pictures added one after another never cover each other and stay on the wall", () => {
  const area = { w: 300, h: 130 }
  let hung: Placed[] = []
  for (const id of Object.keys(sizes)) hung = addToWall(id, hung, sizes, area)!
  assert.equal(hung.length, 4)
  assert.ok(!overlaps(hung))
  for (const { id, x, y } of hung) assert.ok(Math.abs(x) + sizes[id].w / 2 <= 150 && Math.abs(y) + sizes[id].h / 2 <= 65)
  assert.equal(addToWall("a", hung, sizes, area), hung)
})
test("a full wall says so instead of covering something", () => {
  const area = { w: 70, h: 90 }
  const hung = addToWall("a", [], sizes, area)!
  assert.equal(addToWall("b", hung, sizes, area), undefined)
  assert.equal(hangInColumns(["a", "b"], sizes, area), undefined)
})
test("a saved wall survives broken data and sold pictures", () => {
  for (const raw of [null, "{", "3", "[]", "{\"hung\":1}"]) assert.equal(parseWall(raw, sizes), undefined)
  const place = { id: "a", x: 1, y: 2 }
  const raw = JSON.stringify({ hung: [place, place, null, { id: "sold", x: 0, y: 0 }, { id: "b", x: "1", y: 0 }], color: "x", furniture: 3 })
  assert.deepEqual(parseWall(raw, sizes), { hung: [place], color: 0, furniture: "" })
})
