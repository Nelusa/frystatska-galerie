import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { importProducts, prepareProducts } from "../scripts/importProducts"

import type { SanityClient } from "@sanity/client"


type Operation = [action: string, ...details: unknown[]]

function setup(existing: Array<{ _id: string }> = [], answer = "") {
  const operations: Operation[] = []
  const events: string[] = []
  const transaction = {
    delete: (id: string) => operations.push(["delete", id]),
    create: (document: unknown) => operations.push(["create", document]),
    patch: (id: string, build: (patch: { set: (fields: unknown) => void }) => void) =>
      build({ set: fields => operations.push(["update", id, fields]) }),
    commit: async () => { events.push("commit") },
  }
  const client = {
    transaction: () => transaction,
    fetch: async (query: string) => query.includes("$types") ? existing : existing[0]?._id ?? null,
  } as unknown as SanityClient
  const options = {
    client,
    saveBackup: (documents: unknown[]) => { events.push(`backup ${documents.length}`); return "backup.json" },
    ask: async () => { events.push("ask"); return answer },
    log: () => {},
  }
  return { operations, events, options }
}

const painting = { type: "artwork", title: "Pole", description: "Obraz", price: 2800 }
const file = (...products: unknown[]) => JSON.stringify({ products })
const existing = [{ _id: "a" }, { _id: "b" }]

test("a broken file never deletes anything", async () => {
  const broken = ["not json", "{}", file(), file(painting, { ...painting, title: "Les", price: "moc" }), file(painting, painting)]
  for (const fileContent of broken) {
    const { operations, events, options } = setup(existing, "SMAZAT 2")
    await assert.rejects(importProducts({ ...options, fileContent, mode: "replace" }))
    assert.deepEqual([operations, events], [[], []])
  }
})
test("replacing everything needs a backup and the exact confirmation", async () => {
  for (const answer of ["", "ano", "SMAZAT 1"]) {
    const { operations, events, options } = setup(existing, answer)
    await importProducts({ ...options, fileContent: file(painting), mode: "replace" })
    assert.deepEqual([operations, events], [[], ["backup 2", "ask"]])
  }
  const { operations, events, options } = setup(existing, "SMAZAT 2")
  await importProducts({ ...options, fileContent: file(painting), mode: "replace" })
  assert.deepEqual(operations.map(([action]) => action), ["delete", "delete", "create"])
  assert.deepEqual(events, ["backup 2", "ask", "commit"])
})
test("an update changes only what the file says, a sold piece stays sold", async () => {
  const { operations, options } = setup(existing)
  await importProducts({ ...options, fileContent: file(painting), mode: "update" })
  assert.deepEqual(operations, [["update", "a", { title: "Pole", description: "Obraz", price: 2800 }]])
})
test("a plain import skips what already exists and fills in new pieces", async () => {
  const skipping = setup(existing)
  assert.equal((await importProducts({ ...skipping.options, fileContent: file(painting), mode: "create" })).skipped, 1)
  assert.deepEqual([skipping.operations, skipping.events], [[], []])

  const { operations, options } = setup()
  await importProducts({ ...options, fileContent: file(painting), mode: "create" })
  assert.deepEqual(operations, [["create", {
    _type: "artwork", slug: { _type: "slug", current: "pole" }, published: true, featured: false, inStock: true,
    title: "Pole", description: "Obraz", price: 2800,
  }]])
})
test("addresses stay the same as in the first import and the example file is valid", () => {
  const tile = { ...painting, type: "ceramics", title: "Štír", dimensions: "13 x 13 cm" }
  const church = { ...painting, title: "Fryštátský kostel" }
  const slugs = prepareProducts(file(
    tile, { ...tile, dimensions: "20 x 18 cm" },
    { ...church, dimensions: "30 x 40 cm" }, { ...church, dimensions: "59 x 78 cm" },
  )).map(({ slug }) => slug)
  assert.deepEqual(slugs, ["stir-maly", "stir-velky", "frystatsky-kostel-i", "frystatsky-kostel-ii"])
  assert.equal(prepareProducts(readFileSync("scripts/data.example.json", "utf-8")).length, 2)
})
