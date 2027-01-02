import { revalidatePath } from "next/cache"

import { client, queries } from "@/lib/sanity"

const recently = 2 * 60 * 1000
let lastHandled: string | null = null

/**
 * The Studio calls this after saving, so the change is on the website right away and not for the
 * second visitor after a minute. It needs no secret: it does nothing unless something really changed.
 */
export async function POST() {
  const lastChange = await client.fetch<string | null>(queries.lastChange).catch(() => null)
  if (lastChange && lastChange !== lastHandled && Date.now() - Date.parse(lastChange) < recently) {
    lastHandled = lastChange
    revalidatePath("/", "layout")
  }
  return new Response(null, { status: 204 })
}
