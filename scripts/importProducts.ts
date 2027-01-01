import type { SanityClient } from "@sanity/client"

export const productTypes = ["artwork", "ceramics", "glass", "gifts"] as const
type ProductType = (typeof productTypes)[number]

export interface ProductData {
  type: ProductType
  title: string
  description: string
  price: number
  originalPrice?: number
  artist?: string
  technique?: string
  dimensions?: string
  material?: string
  year?: number
  subcategory?: string
  featured?: boolean
  inStock?: boolean
  published?: boolean
  /** Only glass. */
  collection?: string
  /** Only gifts. */
  occasions?: string[]
  giftWrapping?: boolean
}

interface PreparedProduct {
  slug: string
  product: ProductData
  /** Only what the file really says, so an update can't change anything else. */
  fields: Record<string, unknown>
}

interface ImportOptions {
  client: SanityClient
  fileContent: string
  mode: "create" | "update" | "replace"
  /** Keeps a copy of everything before it is deleted and returns where it is. */
  saveBackup: (documents: unknown[]) => string
  /** Asks the person to type the text, resolves to what they typed. */
  ask: (question: string) => Promise<string>
  log?: (message: string) => void
}

function generateSlug(title: string, romanNumeral?: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s*-\s*/g, "-")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  return (romanNumeral ? `${slug}-${romanNumeral.toLowerCase()}` : slug).slice(0, 96)
}

function getFirstDimension({ dimensions }: ProductData): number | undefined {
  const match = dimensions?.match(/(\d+)\s*x\s*(\d+)/i)
  return match ? parseInt(match[1], 10) : undefined
}

function prepareProduct(product: ProductData, sameTitleCount: number): PreparedProduct {
  const firstDimension = getFirstDimension(product)
  let title = product.title
  let romanNumeral: string | undefined

  if (product.type === "ceramics" && firstDimension !== undefined) {
    title += firstDimension < 15 ? " - malý" : " - velký"
  } else if (product.type === "artwork" && sameTitleCount > 1) {
    if (firstDimension !== undefined) romanNumeral = firstDimension < 40 ? "I" : "II"
    else if (!product.dimensions) romanNumeral = product.price < 5000 ? "I" : "II"
  }

  const { type: _type, title: _title, collection, occasions, giftWrapping, ...rest } = product
  const fields = {
    title,
    ...rest,
    ...(product.type === "glass" && { collection }),
    ...(product.type === "gifts" && { occasions, giftWrapping }),
  }

  return {
    slug: generateSlug(title, romanNumeral),
    product,
    fields: Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)),
  }
}

/** Checks the whole file first. Nothing is written or deleted while it has a single problem. */
export function prepareProducts(fileContent: string): PreparedProduct[] {
  let data: { products?: unknown }
  try {
    data = JSON.parse(fileContent)
  } catch (error) {
    throw new Error(`Soubor není platný JSON: ${error instanceof Error ? error.message : error}`)
  }
  if (!Array.isArray(data?.products) || data.products.length === 0) {
    throw new Error("Soubor musí obsahovat pole \"products\" a v něm aspoň jeden produkt.")
  }

  const products = data.products as ProductData[]
  const problems = products.flatMap((product, index) => {
    const name = `${index + 1}. ${product?.title || "bez názvu"}`
    return [
      !productTypes.includes(product?.type) && `${name}: neznámý typ "${product?.type}"`,
      !product?.title && `${name}: chybí název`,
      !product?.description && `${name}: chybí popis`,
      !(Number.isFinite(product?.price) && product.price >= 0) && `${name}: cena musí být číslo`,
    ].filter((problem): problem is string => Boolean(problem))
  })

  const prepared = problems.length > 0 ? [] : products.map(product => prepareProduct(
    product,
    products.filter(({ type, title }) => type === product.type && title === product.title).length,
  ))
  const addresses = prepared.map(({ product, slug }) => `${product.type}/${slug}`)
  addresses.forEach((address, index) => {
    if (addresses.indexOf(address) !== index) problems.push(`Dva produkty mají stejnou adresu ${address}`)
  })

  if (problems.length > 0) throw new Error(`Soubor je potřeba opravit:\n  ${problems.join("\n  ")}`)
  return prepared
}

const toNewDocument = ({ product, slug, fields }: PreparedProduct) => ({
  _type: product.type,
  slug: { _type: "slug", current: slug },
  published: true,
  featured: false,
  inStock: true,
  ...(product.type === "gifts" && { giftWrapping: true }),
  ...fields,
})

export async function importProducts({ client, fileContent, mode, saveBackup, ask, log = console.log }: ImportOptions) {
  const prepared = prepareProducts(fileContent)
  const transaction = client.transaction()
  let created = 0
  let updated = 0
  let skipped = 0

  if (mode === "replace") {
    const existing = await client.fetch<Array<{ _id: string }>>(
      "*[_type in $types]", { types: [...productTypes] }, { perspective: "raw" })

    if (existing.length > 0) {
      log(`Záloha je v souboru ${saveBackup(existing)}`)
      const confirmation = `SMAZAT ${existing.length}`
      const answer = await ask(
        `Z webu zmizí všech ${existing.length} děl i s přiřazenými fotkami a nahradí je ${prepared.length} děl ze souboru bez fotek.\nPokud to opravdu chceš, napiš ${confirmation}: `)
      if (answer.trim() !== confirmation) {
        log("Nic se nezměnilo.")
        return { created, updated, skipped, deleted: 0 }
      }
      existing.forEach(({ _id }) => transaction.delete(_id))
    }
    prepared.forEach(item => transaction.create(toNewDocument(item)))
    // One transaction: either everything is replaced, or nothing is.
    await transaction.commit()
    return { created: prepared.length, updated, skipped, deleted: existing.length }
  }

  for (const item of prepared) {
    const existingId = await client.fetch<string | null>(
      "*[_type == $type && slug.current == $slug][0]._id", { type: item.product.type, slug: item.slug })

    if (!existingId) {
      transaction.create(toNewDocument(item))
      created++
    } else if (mode === "update") {
      transaction.patch(existingId, patch => patch.set(item.fields))
      updated++
    } else {
      log(`Přeskočeno, už existuje: ${item.fields.title}`)
      skipped++
    }
  }
  if (created + updated > 0) await transaction.commit()
  return { created, updated, skipped, deleted: 0 }
}
