#!/usr/bin/env tsx
/*
 * Replaces the stiff descriptions of the pieces with plain ones. Without `--write` it only prints them. With it,
 * it changes the live data, so only after Nela says so. A description that someone has rewritten by hand stays.
 */
import { createClient } from "@sanity/client"
import * as fs from "fs"
import * as path from "path"

const paintings: Record<string, string> = {
  "farni-kostel": "Kostel v noci, osvětlený zdola. Nad ním svítí měsíc mezi mraky.",
  "frystatsky-kostel-i": "Věž kostela proti žluté obloze, před ní tmavé stromy.",
  "frystatsky-kostel-ii": "Dlážděné náměstí s rozsvícenou lucernou, vzadu kostel pod zataženou oblohou.",
  "housle": "Housle se smyčcem, stočené noty a petrolejová lampa. Kolem leží větvičky cesmíny.",
  "kostel-svateho-marka": "Kostel s vysokou věží pod tmavými mraky, nakreslený úhlem.",
  "louka-i": "Cesta mezi rozkvetlými loukami, vzadu pár stromů.",
  "lucni-kviti-ii": "Vlčí máky, zvonky a kopretina ve žluté váze.",
  "more": "Vlny u břehu a nad ním podzimní stromy.",
  "pole": "Rozježděná cesta mezi zralým obilím. Kousek dál jde po trávě pár lidí.",
  "slunecnice": "Slunečnice v hliněné váze na zeleném pozadí.",
  "v-lese": "Cesta podzimním lesem, listí už žloutne.",
  "zatisi-s-lucnim-kvitim": "Kopretiny, chrpy a vlčí máky v tmavé váze. Pár máků leží vedle na stole.",
}

const signs: Record<string, string> = {
  beran: "Berana", byk: "Býka", blizenci: "Blíženců", rak: "Raka", lev: "Lva", panna: "Panny",
  vahy: "Vah", stir: "Štíra", strelec: "Střelce", kozoroh: "Kozoroha", vodnar: "Vodnáře", ryby: "Ryb",
}

const stiffPhrases = /zachycující|Elegantní kompozice|optimistický|Bohatá kompozice|Každý kus je originální/

interface Piece {
  _id: string
  _rev: string
  _type: "artwork" | "ceramics"
  slug: string
  description?: string
}

function describe({ _type, slug }: Piece) {
  if (_type === "artwork") return paintings[slug]
  const sign = signs[slug.split("-")[0]]
  return sign && `Kachle se znamením ${sign}, ruční práce Jaroslavy Rybové. Dá se pověsit na zeď.`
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
  const found = await client.fetch<Piece[]>(
    `*[_type in ["artwork", "ceramics"]]|order(_type, slug.current){ _id, _rev, _type, "slug": slug.current, description }`,
  )
  const draftIds = new Set(found.filter(({ _id }) => _id.startsWith("drafts.")).map(({ _id }) => _id.slice("drafts.".length)))
  const pieces = found.filter(({ _id }) => !_id.startsWith("drafts."))

  if (shouldWrite) {
    fs.writeFileSync(path.join(__dirname, `backup-descriptions-${new Date().toISOString().replace(/[:.]/g, "-")}.json`), JSON.stringify(pieces, null, 2))
  }

  for (const piece of pieces) {
    const description = describe(piece)
    const problem = !description ? "nemá nový popis"
      : !stiffPhrases.test(piece.description ?? "") ? "popis už je přepsaný"
      : draftIds.has(piece._id) ? "má rozepsanou změnu v administraci" : undefined
    if (!description || problem) {
      console.log(`${piece.slug}: přeskočeno (${problem})`)
      continue
    }
    if (shouldWrite) await client.patch(piece._id).ifRevisionId(piece._rev).set({ description }).commit()
    console.log(`${piece.slug}: ${description}${shouldWrite ? " (uloženo na web)" : ""}`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
