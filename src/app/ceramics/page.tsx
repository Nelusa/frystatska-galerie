import { ProductPage } from "@/components/products/ProductPage";
import { getCeramics } from "@/lib/sanity"

export default async function CeramicsPage() {
  const ceramicsItems = await getCeramics()

  return (
      <ProductPage
        items={ceramicsItems}
        title="Keramika"
        description="Ručně vyráběná keramika od místních umělců. Každý kus je originál a přinese do vašeho domova jedinečný design."
        ctaTitle="Zajímá vás některý z keramických výrobků?"
        ctaDescription="Kontaktujte nás pro více informací, možnost osobní prohlídky nebo rezervace keramiky."
      />
  )
}
