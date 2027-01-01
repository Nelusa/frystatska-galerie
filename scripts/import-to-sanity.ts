#!/usr/bin/env tsx

import { createClient } from "@sanity/client"
import * as fs from "fs"
import * as path from "path"
import { createInterface } from "readline/promises"

import { importProducts } from "./importProducts"

const envLocalPath = path.join(__dirname, "..", ".env.local")
if (fs.existsSync(envLocalPath)) process.loadEnvFile(envLocalPath)

async function ask(question: string): Promise<string> {
  // Without a person at the keyboard nobody can confirm, so nothing gets deleted.
  if (!process.stdin.isTTY) return ""
  const readline = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await readline.question(question)
  readline.close()
  return answer
}

function saveBackup(documents: unknown[]): string {
  const file = path.join(__dirname, `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`)
  fs.writeFileSync(file, JSON.stringify(documents, null, 2))
  return file
}

async function main() {
  const args = process.argv.slice(2)
  const mode = args.includes("--clean") ? "replace" : args.includes("--update") ? "update" : "create"
  const dataFile = args.find(arg => !arg.startsWith("--")) ?? path.join(__dirname, "data.json")

  const token = process.env.SANITY_API_TOKEN || process.env.SANITY_STUDIO_API_TOKEN
  if (!token) throw new Error("Chybí SANITY_API_TOKEN v souboru .env.local, návod je ve scripts/README.md")
  if (!fs.existsSync(dataFile)) throw new Error(`Soubor ${dataFile} neexistuje, vzor je scripts/data.example.json`)

  const result = await importProducts({
    client: createClient({
      projectId: "lbgdxh20",
      dataset: "production",
      useCdn: false,
      apiVersion: "2025-06-16",
      token,
    }),
    fileContent: fs.readFileSync(dataFile, "utf-8"),
    mode,
    saveBackup,
    ask,
  })
  console.log(`Hotovo. Nové: ${result.created}, upravené: ${result.updated}, přeskočené: ${result.skipped}, smazané: ${result.deleted}`)
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
