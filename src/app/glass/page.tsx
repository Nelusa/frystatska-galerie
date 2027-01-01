import { ProductPage } from "@/components/products/ProductPage";
import { getCategoryMetadata } from "@/lib/metadata"
import { getGlass } from "@/lib/sanity"

const description = "Ručně vyráběné skleněné výrobky od českých i zahraničních umělců. Každý kus je originál a přinese do vašeho domova jedinečný design."

export const generateMetadata = () => getCategoryMetadata("glass", description)

export default async function GlassPage() {
  const glassItems = await getGlass()

  return (
      <ProductPage
        items={glassItems}
        title="Sklo"
        description={description}
        ctaTitle="Zajímá vás některý ze skleněných výrobků?"
        ctaDescription="Kontaktujte nás pro více informací, možnost osobní prohlídky nebo rezervace skla."
      />
  )
}
