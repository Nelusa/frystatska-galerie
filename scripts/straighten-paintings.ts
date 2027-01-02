#!/usr/bin/env tsx
/*
 * Straightens the paintings that were on the website before the admin could do it. Without `--write` it only
 * saves the results into a folder to look at. With it, it changes the live data, so only after Nela says so.
 */
import { createClient } from "@sanity/client"
import * as fs from "fs"
import * as path from "path"
import sharp from "sharp"

import { straighten, type Corners } from "../studio/straighten"

const corners: Record<string, Corners> = {
  "frystatsky-kostel-ii": [[0.039, 0.02], [0.942, 0.009], [0.957, 0.942], [0.041, 0.933]],
  "farni-kostel": [[0.089, 0.067], [0.963, 0.082], [0.978, 0.98], [0.039, 0.98]],
  "louka-i": [[0.07, 0.12], [0.923, 0.08], [0.955, 0.938], [0.049, 0.941]],
  "kostel-svateho-marka": [[0.047, 0.053], [0.951, 0.022], [0.954, 0.933], [0.018, 0.913]],
  "lucni-kviti-ii": [[0.056, 0.062], [0.971, 0.053], [0.968, 0.947], [0.056, 0.938]],
  "housle": [[0.017, 0.019], [0.981, 0.05], [0.968, 0.959], [0.034, 0.956]],
  "slunecnice": [[0.019, 0.056], [0.979, 0.044], [0.941, 0.962], [0.057, 0.942]],
  "v-lese": [[0.019, 0.062], [0.957, 0.065], [0.97, 0.925], [0.023, 0.947]],
  "zatisi-s-lucnim-kvitim": [[0.062, 0.04], [0.978, 0.047], [0.978, 0.965], [0.041, 0.96]],
  "frystatsky-kostel-i": [[0.071, 0.044], [0.971, 0.056], [0.976, 0.934], [0.045, 0.941]],
  "pole": [[0.066, 0.067], [0.936, 0.07], [0.955, 0.959], [0.032, 0.927]],
  "more": [[0.006, 0.074], [0.974, 0.108], [0.957, 0.947], [0.021, 0.953]],
}

interface Painting {
  _id: string
  _rev: string
  slug: string
  image: { asset: { _ref: string }; crop?: object; hotspot?: object }
  url: string
  isStraight: boolean
}

async function main() {
  const shouldWrite = process.argv.includes("--write")
  const envLocalPath = path.join(__dirname, "..", ".env.local")
  if (fs.existsSync(envLocalPath)) process.loadEnvFile(envLocalPath)
  const token = process.env.SANITY_API_TOKEN
  if (shouldWrite && !token) throw new Error("Chybí SANITY_API_TOKEN v souboru .env.local, návod je ve scripts/README.md")

  const client = createClient({
    projectId: "lbgdxh20",
    dataset: "production",
    apiVersion: "2025-06-16",
    useCdn: false,
    perspective: "raw",
    ...(shouldWrite && { token }),
  })
  const paintings = await client.fetch<Painting[]>(`*[_type == "artwork" && slug.current in $slugs]{
    _id, _rev, "slug": slug.current, image, "url": image.asset->url, "isStraight": defined(originalPhoto.asset)
  }`, { slugs: Object.keys(corners) })

  const folder = path.join(__dirname, "straightened")
  fs.mkdirSync(folder, { recursive: true })
  if (shouldWrite) {
    fs.writeFileSync(path.join(folder, `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(paintings, null, 2))
  }

  for (const slug of Object.keys(corners)) {
    const versions = paintings.filter(painting => painting.slug === slug)
    const painting = versions[0]
    // An unfinished change in the admin would be lost or would bring the old photo back.
    if (versions.length !== 1 || painting._id.startsWith("drafts.") || painting.isStraight) {
      console.log(`${slug}: přeskočeno (${versions.length === 0 ? "není na webu" : painting.isStraight ? "už je srovnaný" : "má rozepsanou změnu"})`)
      continue
    }
    const response = await fetch(painting.url)
    if (!response.ok) throw new Error(`${slug}: fotka se nestáhla (${response.status})`)
    const { data, info } = await sharp(Buffer.from(await response.arrayBuffer())).rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb").ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    const straight = straighten({ data: new Uint8ClampedArray(data), width: info.width, height: info.height }, corners[slug])
    const jpeg = await sharp(straight.data, { raw: { width: straight.width, height: straight.height, channels: 4 } })
      .removeAlpha().jpeg({ quality: 92 }).toBuffer()
    fs.writeFileSync(path.join(folder, `${slug}.jpg`), jpeg)

    if (shouldWrite) {
      const asset = await client.assets.upload("image", jpeg, { filename: `${slug}.jpg` })
      await client.patch(painting._id).ifRevisionId(painting._rev).set({
        image: { _type: "image", asset: { _type: "reference", _ref: asset._id } },
        originalPhoto: { ...painting.image, _type: "image" },
        straightenedPhoto: asset._id,
        photoCorners: corners[slug].flat(),
      }).commit()
    }
    console.log(`${slug}: ${straight.width} × ${straight.height}${shouldWrite ? ", uloženo na web" : ""}`)
  }
  if (!shouldWrite) console.log(`Na webu se nic nezměnilo. Výsledky jsou ve složce ${folder}`)
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
