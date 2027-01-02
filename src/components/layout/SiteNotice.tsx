"use client"

import { useEffect, useState } from "react"

import { isNoticeOver, type GalleryNotice } from "@/lib/galleryInfo"

export function SiteNotice({ text, until }: GalleryNotice) {
  const [isOver, setIsOver] = useState(false)

  // A page that nobody opened for a while still carries the old notice, so the browser checks the date too.
  useEffect(() => setIsOver(isNoticeOver({ until })), [until])

  if (isOver) return null
  return (
    <aside
      aria-label="Oznámení"
      className="notice">
      <p className="mx-auto max-w-[1320px]">{text}</p>
    </aside>
  )
}
