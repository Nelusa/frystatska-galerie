import type { ReactNode } from "react"

import { imageConfigDefault } from "next/dist/shared/lib/image-config"
import { ImageConfigContext } from "next/dist/shared/lib/image-config-context.shared-runtime"
import assert from "node:assert/strict"
import { test } from "node:test"
import { renderToStaticMarkup } from "react-dom/server"

import nextConfig from "../next.config"
import About from "../src/app/about/page"
import Home from "../src/app/page"
import sitemap from "../src/app/sitemap"
import { SiteFooter } from "../src/components/layout/SiteFooter"
import { PieceDetail } from "../src/components/pieces/PieceDetail"
import { PieceGrid } from "../src/components/pieces/PieceGrid"
import { PieceListPage } from "../src/components/pieces/PieceListPage"
import { ContactActions, GalleryInfoProvider } from "../src/components/shared"
import { getBusinessData } from "../src/lib/businessData"
import { matchFavorites, parseFavorites } from "../src/lib/favoritesStorage"
import { getOpenHours, isNoticeOver, parseGalleryInfo } from "../src/lib/galleryInfo"
import { getCategoryMetadata, getProductMetadata } from "../src/lib/metadata"
import { toPiece } from "../src/lib/pieces"
import { client, formatPrice, getCategoryUrl, getFilledCategories, getGalleryInfo, getProductBySlug, getSavings, searchProducts } from "../src/lib/sanity"
import { productSlug } from "../studio/schemaTypes/productSlug"


const item = { _id: "one", _type: "artwork", title: "Česká krajina", price: 100, slug: { current: "ceska-krajina" } }

test("favorites recover from malformed JSON and wrong shapes", () => {
  for (const value of [null, "{", "null", "{}", "[null,3,\"test\"]"]) assert.deepEqual(parseFavorites(value), [])
})
test("favorites keep valid records, reject broken images, and deduplicate", () => {
  assert.deepEqual(parseFavorites(JSON.stringify([item, item, { ...item, _id: "bad", image: {} }, { ...item, _type: "bad" }])), [item])
})
test("favorites retain products with absent CMS fields and skip unrenderable records", () => {
  const legacy = { ...item, image: null, artist: null }
  const malformedImage = { ...item, _id: "bad-image", image: { _type: "image", asset: { _ref: "image-incomplete" } } }
  const malformedText = { ...item, _id: "bad-text", description: { value: "bad" } }
  assert.deepEqual(parseFavorites(JSON.stringify([malformedImage, legacy, malformedText])), [legacy])
})
test("product categories use actual application routes", () => {
  assert.equal(getCategoryUrl("artwork"), "/artworks")
  assert.equal(getCategoryUrl("ceramics"), "/ceramics")
  assert.equal(getCategoryUrl("glass"), "/glass")
  assert.equal(getCategoryUrl("gifts"), "/gifts")
})
test("all product slugs retain Czech letters through transliteration", () => {
  assert.equal(productSlug("Česká váza Žluťoučká"), "ceska-vaza-zlutoucka")
  assert.equal(productSlug("  Modrá mísa  "), "modra-misa")
})
test("product and search input stays in query parameters", async () => {
  const originalFetch = client.fetch
  const calls: Array<{ query: string; params: unknown }> = []
  client.fetch = (async (query: string, params: unknown) => { calls.push({ query, params }); return null }) as typeof client.fetch
  try {
    const input = "\" ] | *[_type == \"secret\"]"
    await getProductBySlug(input, "glass")
    await searchProducts(input)
    assert.ok(calls.every(call => !call.query.includes(input)))
    assert.deepEqual(calls[0].params, { slug: input, type: "glass" })
    assert.deepEqual(calls[1].params, { term: `${input}*` })
  } finally { client.fetch = originalFetch }
})
const withImages = (element: ReactNode) => renderToStaticMarkup(
  <ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}>{element}</ImageConfigContext.Provider>)

test("about page renders the CMS text and photo, and keeps its own when they are absent", async () => {
  const originalFetch = client.fetch
  let content: unknown = {
    aboutSection: {
      text: "Text vložený maminkou\n\nDruhý odstavec",
      image: { _type: "image", asset: { _type: "reference", _ref: "image-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-600x600-jpg" } },
    },
  }
  client.fetch = (async (query: string) => query.includes("== \"homepageContent\"") ? content : []) as typeof client.fetch
  try {
    const html = withImages(await About())
    assert.ok(html.includes("<p>Text vložený maminkou</p><p>Druhý odstavec</p>"))
    assert.ok(html.includes("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"))
    assert.ok(!html.includes("Jsme malá rodinná galerie"))
    content = null
    const fallback = withImages(await About())
    assert.ok(fallback.includes("Jsme malá rodinná galerie"))
    assert.ok(fallback.includes("gallery-1.jpg"))
  } finally { client.fetch = originalFetch }
})
test("homepage shows the CMS title and works without any piece", async () => {
  const originalFetch = client.fetch
  client.fetch = (async (query: string) => query.includes("== \"homepageContent\"") ? { hero: { title: "Nadpis od maminky" } } : []) as typeof client.fetch
  try { assert.ok(withImages(await Home()).includes("Nadpis od maminky")) } finally { client.fetch = originalFetch }
})

test("links in the list do not contain buttons or nested links", () => {
  const html = withImages(<PieceGrid pieces={[toPiece({ ...item, inStock: true } as never), toPiece({ ...item, _id: "two", _type: "ceramics" } as never)]} />)
  assert.ok(!/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<(?:button|a)\b/.test(html))
  assert.ok(html.includes("href=\"/artworks/ceska-krajina\"") && html.includes("href=\"/ceramics/ceska-krajina\""))
})

function renderDetail(product: object, others: object[] = []) {
  return withImages(<PieceDetail
    product={{ ...item, description: "Popis", ...product } as never}
    sameKind={others as never} />)
}

test("detail retains every uploaded gallery photo and uses correct related links", () => {
  const gallery = Array.from({ length: 5 }, (_, i) => ({ _type: "image", asset: { _ref: `image-${"a".repeat(39)}${i}-600x600-jpg`, _type: "reference" } }))
  const html = renderDetail({ _type: "gifts", gallery }, [{ ...item, _id: "two", _type: "gifts", slug: { current: "druhy" } }])
  assert.ok(html.includes("detail 5 (nová karta)"))
  assert.ok(html.includes("href=\"/gifts/druhy\""))
})
test("a painting goes on a wall only when its size and photo are known and it is for sale", () => {
  const image = { _type: "image", asset: { _ref: `image-${"a".repeat(40)}-600x800-jpg`, _type: "reference" } }
  const hasWall = (product: object) => {
    const html = renderDetail(product)
    return html.includes("/wall?obraz=ceska-krajina")
  }
  assert.ok(hasWall({ image, dimensions: "60 x 80 cm" }))
  assert.ok(renderDetail({ image, dimensions: "60 x 80 cm" }).includes(">Doma<"))
  assert.ok(!hasWall({ image }) && !renderDetail({ image }).includes(">Doma<"))
  assert.ok(!hasWall({ dimensions: "60 x 80 cm" }))
  assert.ok(!hasWall({ image, dimensions: "60 x 80 cm", inStock: false }))
  assert.ok(!hasWall({ image, dimensions: "20 x 20 cm", _type: "ceramics" }))
})

test("a piece without a real price is on request and never shows a discount", () => {
  for (const price of [0, null, undefined]) assert.equal(formatPrice(price), "Cena na dotaz")
  assert.match(formatPrice(12000), /^12.000.Kč$/)
  assert.equal(getSavings({ price: 0, originalPrice: 1 }), 0)
  assert.equal(getSavings({ price: 100, originalPrice: 100 }), 0)
  assert.equal(getSavings({ price: 100, originalPrice: 150 }), 50)
  const html = renderDetail({ price: 0, originalPrice: 1 })
  assert.ok(html.includes("Cena na dotaz"))
  assert.ok(!html.includes("ušetříte") && !html.includes("<s>"))
})
test("product pages offer a call, and an e-mail only when there is a working address", () => {
  const html = renderDetail({})
  assert.ok(html.includes("href=\"tel:+420605416666\"") && html.includes("Jsme tu Po–Pá 9:30–16:30."))
  assert.ok(html.includes("Líbí se vám?"))
  assert.ok(renderDetail({ inStock: false }).includes("Tohle dílo už je prodané"))
  const renderActions = (info: object, subject: string) => renderToStaticMarkup(
    <GalleryInfoProvider info={parseGalleryInfo(info)}><ContactActions subject={subject} /></GalleryInfoProvider>)
  assert.ok(!renderActions({}, "Pole").includes("mailto:"))
  assert.ok(renderActions({ email: "galerie@example.com" }, "Česká krajina & les")
    .includes("href=\"mailto:galerie@example.com?subject=%C4%8Cesk%C3%A1%20krajina%20%26%20les\""))
})
test("a piece with only the basic fields shows no empty headings", () => {
  const html = renderDetail({ description: undefined })
  assert.ok(!html.includes("Popis") && !html.includes("specs"))
  assert.ok(renderDetail({ dimensions: "20 cm" }).includes("specs"))
})
test("contact and hours come from the CMS, and what is missing or unreadable keeps today's values", async () => {
  const saved = parseGalleryInfo({ weekdays: "9:00 - 17:00", saturday: "9-12", phone: "+421 905 123 456", email: " galerie@example.com " })
  assert.equal(getOpenHours(saved), "Po–Pá 9:00–17:00, So 9–12")
  assert.deepEqual(saved.phone, { display: "+421905123456", href: "tel:+421905123456" })
  assert.equal(saved.email, "galerie@example.com")
  for (const phone of ["605416666", "605 416 666", "+420 605 416 666", "00420605416666", "", "zavolejte", null]) {
    assert.deepEqual(parseGalleryInfo({ phone }).phone, { display: "+420 605 416 666", href: "tel:+420605416666" })
  }
  for (const broken of [null, [], "text", { weekdays: 5, email: "bez zavináče", notice: " " }]) assert.deepEqual(parseGalleryInfo(broken), parseGalleryInfo(null))

  const originalFetch = client.fetch
  client.fetch = (async () => { throw new Error("offline") }) as typeof client.fetch
  try { assert.equal(getOpenHours(await getGalleryInfo()), "Po–Pá 9:30–16:30") } finally { client.fetch = originalFetch }
})
test("a gallery closed the whole week doesn't claim to be open", () => {
  const info = parseGalleryInfo({ weekdays: "Zavřeno" })
  assert.equal(getOpenHours(info), "")
  const html = renderToStaticMarkup(<SiteFooter info={info} />)
  assert.ok(html.includes("Teď máme zavřeno") && !html.includes("Otevřeno"))
})
test("a notice is shown to the end of its last day in Karviná", () => {
  const until = "2026-12-27"
  assert.equal(isNoticeOver({ until }, new Date("2026-12-27T22:59:00Z")), false)
  assert.equal(isNoticeOver({ until }, new Date("2026-12-27T23:01:00Z")), true)
  assert.equal(isNoticeOver({}, new Date("2030-01-01T00:00:00Z")), false)
  assert.deepEqual(parseGalleryInfo({ notice: " Máme zavřeno. ", noticeUntil: until }).notice, { text: "Máme zavřeno.", until })
  assert.deepEqual(parseGalleryInfo({ notice: "Máme zavřeno.", noticeUntil: "brzy" }).notice, { text: "Máme zavřeno." })
})
test("details show Czech words instead of stored values", () => {
  const html = renderDetail({ giftWrapping: true, subcategory: "sperkovnice" })
  assert.ok(html.includes("šperkovnice") && html.includes("umíme zabalit"))
  assert.ok(!html.includes("true<") && !html.includes("darkove-predmety"))
})
test("only categories with pieces get a link, and all of them when the CMS can't say", async () => {
  const originalFetch = client.fetch
  const answer = (value: unknown) => { client.fetch = (async () => value) as typeof client.fetch }
  try {
    answer(["ceramics", "artwork"])
    assert.deepEqual(await getFilledCategories(), ["artwork", "ceramics"])
    for (const value of [null, [], ["unknown"]]) {
      answer(value)
      assert.equal((await getFilledCategories()).length, 4)
    }
    client.fetch = (async () => { throw new Error("offline") }) as typeof client.fetch
    assert.equal((await getFilledCategories()).length, 4)
  } finally { client.fetch = originalFetch }
})
test("an empty category says so and does not ask about its pieces", () => {
  const html = withImages(<PieceListPage
    title="Sklo"
    description="Sklo z naší galerie"
    pieces={[]} />)
  assert.ok(html.includes("Na webu tu zrovna nic není"))
  assert.ok(!html.includes("Vybrali jste si?") && !html.includes("Sklo z naší galerie"))
})
test("every piece has its own title, description, address and picture for shared links", async () => {
  const originalFetch = client.fetch
  const image = { _type: "image", asset: { _ref: `image-${"a".repeat(40)}-600x800-jpg`, _type: "reference" } }
  const product = { ...item, artist: "Jan Novák", dimensions: "50 x 70 cm", description: "x".repeat(400), image }
  try {
    client.fetch = (async () => product) as unknown as typeof client.fetch
    const metadata = await getProductMetadata("artwork", "ceska-krajina")
    assert.equal(metadata.title, "Česká krajina, Jan Novák")
    assert.match(String(metadata.description), /^50 x 70 cm, 100.Kč\. x/)
    assert.ok(String(metadata.description).length <= 158)
    assert.equal(metadata.alternates?.canonical, "/artworks/ceska-krajina")
    const [picture] = metadata.openGraph?.images as Array<{ url: string }>
    assert.ok(picture.url.includes("fit=fill") && !picture.url.includes("rect="), "the piece must not be cropped")
    client.fetch = (async () => null) as unknown as typeof client.fetch
    assert.deepEqual(await getProductMetadata("artwork", "missing"), {})
  } finally { client.fetch = originalFetch }
})
test("empty categories stay out of search results and the sitemap", async () => {
  const originalFetch = client.fetch
  client.fetch = (async (query: string) => query.includes("array::unique")
    ? ["artwork"] : [{ ...item, _updatedAt: "2025-12-11T10:00:00Z" }]) as typeof client.fetch
  try {
    assert.deepEqual((await getCategoryMetadata("glass", "Sklo")).robots, { index: false })
    assert.equal((await getCategoryMetadata("artwork", "Obrazy")).robots, undefined)
    const urls = (await sitemap()).map(entry => entry.url)
    assert.ok(urls.some(url => url.endsWith("/artworks/ceska-krajina")))
    assert.ok(urls.some(url => url.endsWith("/artworks")) && !urls.some(url => url.endsWith("/glass")))
  } finally { client.fetch = originalFetch }
})
test("favourites show the current price, and pieces that are gone separately", () => {
  const gone = { ...item, _id: "gone", title: "Prodaný obraz" }
  const saved = [{ ...item, price: 999, inStock: true }, gone]
  const now = { ...item, id: item._id, price: 1200, inStock: false }
  assert.deepEqual(matchFavorites(saved, [now]), { current: [now], missing: [gone] })
  assert.equal(saved[0].price, 999)
})
test("search engines get the opening hours as times and no closed days", () => {
  const data = getBusinessData(parseGalleryInfo({ weekdays: "9–12, 13:00 - 16:30", saturday: "po domluvě", phone: "605 416 666" }))
  assert.equal(data.telephone, "+420605416666")
  assert.ok(!("email" in data))
  assert.deepEqual(data.openingHoursSpecification.map(({ dayOfWeek, opens, closes }) => [dayOfWeek.length, opens, closes]), [
    [5, "09:00", "12:00"],
    [5, "13:00", "16:30"],
  ])
})
