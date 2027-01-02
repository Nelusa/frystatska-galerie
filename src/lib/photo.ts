import { urlFor, type SanityImage } from "./sanity"

export interface Size {
  width: number
  height: number
}

interface CropOptions {
  /** Width divided by height of the result. Without it the photo keeps its own shape. */
  ratio?: number
  /** How much to cut from every side, 0.04 is 4 %. */
  inset?: number
  /** What should stay in the middle when the author of the photo didn't choose it, 0 is the top. */
  centerY?: number
}

/** Sanity writes the size of the photo into its name, so nothing has to be downloaded. */
export function getPhotoSize(image: SanityImage): Size {
  const [, width, height] = image.asset._ref.match(/-(\d+)x(\d+)-/)!.map(Number)
  const { left = 0, right = 0, top = 0, bottom = 0 } = image.crop ?? {}
  return { width: width * (1 - left - right), height: height * (1 - top - bottom) }
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/** Which part of the photo to show, in its own pixels. Respects the crop made in the Studio. */
export function getPhotoRect(image: SanityImage, { ratio, inset = 0, centerY = 0.5 }: CropOptions = {}) {
  const [, fullWidth, fullHeight] = image.asset._ref.match(/-(\d+)x(\d+)-/)!.map(Number)
  const size = getPhotoSize(image)
  const left = (image.crop?.left ?? 0) * fullWidth + size.width * inset
  const top = (image.crop?.top ?? 0) * fullHeight + size.height * inset
  const area = { width: size.width * (1 - 2 * inset), height: size.height * (1 - 2 * inset) }

  const width = ratio ? Math.min(area.width, area.height * ratio) : area.width
  const height = ratio ? width / ratio : area.height
  const center = {
    x: image.hotspot ? image.hotspot.x * fullWidth : left + area.width / 2,
    y: image.hotspot ? image.hotspot.y * fullHeight : (image.crop?.top ?? 0) * fullHeight + size.height * centerY,
  }
  return {
    left: Math.round(clamp(center.x - width / 2, left, left + area.width - width)),
    top: Math.round(clamp(center.y - height / 2, top, top + area.height - height)),
    width: Math.floor(width),
    height: Math.floor(height),
  }
}

export function getPhotoUrl(image: SanityImage, width: number, options?: CropOptions): string {
  const rect = getPhotoRect(image, options)
  return urlFor(image).rect(rect.left, rect.top, rect.width, rect.height).width(Math.min(width, rect.width)).url()
}
