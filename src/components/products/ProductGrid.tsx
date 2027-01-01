import { ProductCard } from "@/components/products/ProductCard";
import { Text } from "@/components/ui/text";
import { getCategoryUrl } from "@/lib/sanity"
import type { AllProducts } from "@/lib/sanity"

interface ProductGridProps {
  items: AllProducts[]
}

export function ProductGrid({ items }: ProductGridProps) {
  const featuredItems = items.filter(item => item.featured)
  const hasFeatured = featuredItems.length > 0

  return (
      <>
        {hasFeatured && (
            <div className="mb-16">
              <Text
                as="h2"
                variant="h3"
                className="mb-6">Doporučujeme</Text>
              <div className="grid gap-6 md:grid-cols-2">
                {featuredItems.map((item) => (
                    <ProductCard
                      key={item._id}
                      item={item}
                      basePath={getCategoryUrl(item._type)}
                      variant="featured"
                    />
                ))}
              </div>
            </div>
        )}

        <div>
          {/* Without recommended pieces the page title already says what the list is. */}
          <Text
            as="h2"
            variant="h3"
            className={hasFeatured ? "mb-6" : "sr-only"}>
            Celá nabídka
          </Text>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
                <ProductCard
                  key={item._id}
                  item={item}
                  basePath={getCategoryUrl(item._type)}
                  variant="grid"
                />
            ))}
          </div>
        </div>
      </>
  )
}
