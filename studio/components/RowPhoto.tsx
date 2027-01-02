import { createImageUrlBuilder } from "@sanity/image-url"
import { useClient, type ImageValue } from "sanity"

/** The Studio asks for a thumbnail of 33 pixels, that is too small to know a painting by. */
export function RowPhoto({ image }: { image?: ImageValue }) {
  const client = useClient({ apiVersion: "2025-06-16" })
  if (!image?.asset) return <span className="gallery-row-empty">Bez fotky</span>

  return (
    <img
      src={createImageUrlBuilder(client).image(image).width(252).height(252).fit("crop").url()}
      alt=""
      loading="lazy" />
  )
}
