"use client"

import { createContext, useContext, type ReactNode } from "react"

import { getOpenHours, parseGalleryInfo, type GalleryInfo } from "@/lib/galleryInfo"

const GalleryInfoContext = createContext<GalleryInfo>(parseGalleryInfo(null))

interface GalleryInfoProviderProps {
  info: GalleryInfo
  children: ReactNode
}

/** The layout loads the contact once, so the parts that can't ask the CMS themselves have it too. */
export function GalleryInfoProvider({ info, children }: GalleryInfoProviderProps) {
  return <GalleryInfoContext.Provider value={info}>{children}</GalleryInfoContext.Provider>
}

export const useGalleryInfo = () => useContext(GalleryInfoContext)

/** A sentence for the end of a paragraph, nothing when there is no day to come. */
export function OpenHoursSentence() {
  const hours = getOpenHours(useGalleryInfo())
  return hours ? ` Jsme tu ${hours}.` : null
}
