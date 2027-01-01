import { ProductPage } from "@/components/products/ProductPage";
import { getCategoryMetadata } from "@/lib/metadata"
import { getGifts } from "@/lib/sanity"

const description = "Originální dárkové předměty pro každou příležitost. Každý kus je jedinečný a přinese radost vašim blízkým."

export const generateMetadata = () => getCategoryMetadata("gifts", description)

export default async function GiftsPage() {
  const giftItems = await getGifts()

  return (
      <ProductPage
        items={giftItems}
        title="Dárkové předměty"
        description={description}
        ctaTitle="Zajímá vás některý z dárků?"
        ctaDescription="Kontaktujte nás pro více informací, možnost osobní prohlídky nebo rezervace dárku."
      />
  )
}
