import { imageConfigDefault } from "next/dist/shared/lib/image-config"
import { ImageConfigContext } from "next/dist/shared/lib/image-config-context.shared-runtime"
import assert from "node:assert/strict"
import { test } from "node:test"
import { renderToStaticMarkup } from "react-dom/server"

import nextConfig from "../next.config"
import Home from "../src/app/page"
import sitemap from "../src/app/sitemap"
import { ContactActions } from "../src/components/shared"
import { ProductCard } from "../src/components/products/ProductCard"
import { ProductDetailPage } from "../src/components/products/ProductDetailPage"
import { ProductPage } from "../src/components/products/ProductPage"
import { businessInfo } from "../src/config/businessInfo"
import { productTypeConfigs } from "../src/config/productConfigs"
import { contentLink } from "../src/lib/contentLinks"
import { matchFavorites, parseFavorites } from "../src/lib/favoritesStorage"
import { getCategoryMetadata, getProductMetadata } from "../src/lib/metadata"
import { client, formatPrice, getCategoryUrl, getFilledCategories, getProductBySlug, getSavings, searchProducts } from "../src/lib/sanity"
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
test("CMS links support existing Czech paths, queries and safe external links", () => {
  assert.equal(contentLink("/obrazy?sort=price#top", "/"), "/artworks?sort=price#top")
  assert.equal(contentLink("/kontakt", "/"), "/contact")
  assert.equal(contentLink("https://example.com/photo", "/"), "https://example.com/photo")
  for (const value of ["javascript:alert(1)", "//example.com", "/\\example.com", "data:text/html,hi", undefined]) assert.equal(contentLink(value, "/contact"), "/contact")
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
test("homepage renders CMS about text and photo, and keeps fallback content when absent", async () => {
  const originalFetch = client.fetch
  let content: unknown = {
    aboutSection: {
      content: [{ _type: "block", _key: "a", children: [{ _type: "span", _key: "b", text: "Text vložený maminkou", marks: [] }], markDefs: [], style: "normal" }],
      image: { _type: "image", asset: { _type: "reference", _ref: "image-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa-600x600-jpg" }, alt: "Nová fotka galerie" },
    },
  }
  client.fetch = (async (query: string) => query.includes("== \"homepageContent\"") ? content : []) as typeof client.fetch
  try {
    const html = renderToStaticMarkup(<ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}>{await Home()}</ImageConfigContext.Provider>)
    assert.ok(html.includes("Text vložený maminkou"))
    assert.ok(html.includes("Nová fotka galerie"))
    assert.ok(html.includes("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"))
    assert.ok(!html.includes("Již více než 15 let"))
    content = null
    const fallback = renderToStaticMarkup(<ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}>{await Home()}</ImageConfigContext.Provider>)
    assert.ok(fallback.includes("Již více než 15 let"))
    assert.ok(fallback.includes("gallery-3.jpg"))
  } finally { client.fetch = originalFetch }
})

test("product card links do not contain buttons or nested links", () => {
  const html = renderToStaticMarkup(<ProductCard
    item={{ ...item, published: true, category: "obrazy", image: undefined, description: "Popis", inStock: true } as never}
    basePath="/artworks" />)
  assert.ok(!/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*<(?:button|a)\b/.test(html))
  assert.ok(html.includes("href=\"/artworks/ceska-krajina\""))
})
test("detail retains every uploaded gallery photo and uses correct related links", () => {
  const images = Array.from({ length: 5 }, (_, i) => ({ _type: "image", asset: { _ref: `image-${"a".repeat(39)}${i}-600x600-jpg`, _type: "reference" } }))
  const product = { ...item, _type: "gifts", image: undefined, description: "Popis", published: true, gallery: images }
  const html = renderToStaticMarkup(<ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}><ProductDetailPage
    product={product as never}
    relatedProducts={[product as never]}
    breadcrumbItems={[]}
    productTypeConfig={productTypeConfigs.gifts} /></ImageConfigContext.Provider>)
  assert.ok(html.includes("detail 5 (nová karta)"))
  assert.ok(html.includes("href=\"/gifts/ceska-krajina\""))
})

function renderDetail(product: object) {
  return renderToStaticMarkup(<ImageConfigContext.Provider value={{ ...imageConfigDefault, ...nextConfig.images }}><ProductDetailPage
    product={{ ...item, description: "Popis", published: true, ...product } as never}
    relatedProducts={[]}
    breadcrumbItems={[]}
    productTypeConfig={productTypeConfigs.gifts} /></ImageConfigContext.Provider>)
}

test("a piece without a real price is on request and never shows a discount", () => {
  for (const price of [0, null, undefined]) assert.equal(formatPrice(price), "Cena na dotaz")
  assert.match(formatPrice(12000), /^12.000.Kč$/)
  assert.equal(getSavings({ price: 0, originalPrice: 1 }), 0)
  assert.equal(getSavings({ price: 100, originalPrice: 100 }), 0)
  assert.equal(getSavings({ price: 100, originalPrice: 150 }), 50)
  const html = renderDetail({ price: 0, originalPrice: 1 })
  assert.ok(html.includes("Cena na dotaz"))
  assert.ok(!html.includes("Ušetříte") && !html.includes("line-through"))
})
test("product pages offer a call, and an e-mail only when there is a working address", () => {
  const html = renderDetail({})
  assert.ok(html.includes(`href="${businessInfo.phone.href}"`))
  assert.ok(html.includes("Máte o dílo zájem?"))
  assert.ok(renderDetail({ inStock: false }).includes("Tohle dílo už je prodané"))
  const original = businessInfo.email
  try {
    businessInfo.email = undefined
    assert.ok(!renderToStaticMarkup(<ContactActions subject="Pole" />).includes("mailto:"))
    businessInfo.email = "galerie@example.com"
    assert.ok(renderToStaticMarkup(<ContactActions subject="Česká krajina & les" />)
      .includes("href=\"mailto:galerie@example.com?subject=%C4%8Cesk%C3%A1%20krajina%20%26%20les\""))
  } finally { businessInfo.email = original }
})
test("details show Czech words instead of stored values", () => {
  const html = renderDetail({ giftWrapping: true, subcategory: "sperkovnice" })
  assert.ok(html.includes("šperkovnice") && html.includes(">Ano<"))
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
  const html = renderToStaticMarkup(<ProductPage
    items={[]}
    title="Sklo"
    description="Ručně vyráběné sklo"
    ctaTitle="Zajímá vás některý z výrobků?"
    ctaDescription="Popis" />)
  assert.ok(html.includes("Na webu tu teď nic nemáme"))
  assert.ok(!html.includes("Zajímá vás některý z výrobků?") && !html.includes("Ručně vyráběné sklo"))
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
  const now = { ...item, price: 1200, inStock: false }
  assert.deepEqual(matchFavorites(saved, [now]), { current: [now], missing: [gone] })
  assert.equal(saved[0].price, 999)
})
