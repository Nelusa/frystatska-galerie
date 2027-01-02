import { PhotoWall } from "@/components/photos/PhotoWall"
import { galleryPhotos } from "@/config/galleryPhotos"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Fotky",
  description: "Podívejte se, jak to vypadá uvnitř Fryštátské galerie v Karviné.",
  alternates: { canonical: "/photos" },
}

export default function GalleryPage() {
  return (
    <div className="wrap page">
      <div className="page-head">
        <h1 className="h1">Jak to u&nbsp;nás vypadá</h1>
        <p className="lead">Ťukněte na fotku a uvidíte ji celou.</p>
      </div>
      <PhotoWall photos={galleryPhotos} />
    </div>
  )
}
