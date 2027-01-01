import { PhotoGallery } from "@/components/gallery/PhotoGallery"
import { Text } from "@/components/ui/text"
import { galleryPhotos } from "@/config/galleryPhotos"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Fotky",
  description: "Podívejte se, jak to vypadá uvnitř Fryštátské galerie v Karviné.",
  alternates: { canonical: "/photos" },
}

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20">
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-12">
            <Text
              as="h1"
              variant="hero"
              className="mb-4 tracking-tighter">
              Fotky naší galerie
            </Text>
            <Text
              variant="description"
              color="neutral"
              className="max-w-2xl mx-auto">
              Podívejte se, jak to u nás ve Fryštátské galerii vypadá
            </Text>
          </div>

          <PhotoGallery
            images={galleryPhotos}
            columns={3} />
        </div>
      </section>
    </div>
  )
}
