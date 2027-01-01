import { ArrowLeft } from "lucide-react"
import Link from "next/link"

import { ProductGrid } from "@/components/products/ProductGrid";
import { ContactActions } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import type { AllProducts } from "@/lib/sanity"

interface ProductPageProps {
  items: AllProducts[]
  title: string
  description: string
  ctaTitle: string
  ctaDescription: string
}

export function ProductPage({ items, title, description, ctaTitle, ctaDescription }: ProductPageProps) {
  const isEmpty = items.length === 0

  return (
      <div className="container px-4 md:px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-2">
              <Link href="/">
                <ArrowLeft
                  aria-hidden="true"
                  className="h-4 w-4" />
                Zpět na hlavní stránku
              </Link>
          </Button>
        </div>

        <div className="text-center mb-12">
          <Text
            as="h1"
            variant="h1"
            className="mb-4 tracking-tighter">
            {title}
          </Text>
          <Text
            variant="body1"
            color="neutral"
            className="max-w-[600px] mx-auto">
            {isEmpty ? "Na webu tu teď nic nemáme, nabídka v galerii se ale průběžně mění." : description}
          </Text>
        </div>

        {!isEmpty && <ProductGrid items={items} />}

        <div className="text-center mt-16 px-4 py-12 bg-secondary/10 rounded-lg">
          <Text
            as="h2"
            variant="h3"
            className="mb-4">
            {isEmpty ? "Zeptejte se, co u nás právě je" : ctaTitle}
          </Text>
          <Text
            variant="body1"
            color="neutral"
            className="mb-6 max-w-[500px] mx-auto">
            {isEmpty ? "Zavolejte nám, nebo se přijďte podívat přímo do galerie." : ctaDescription}
          </Text>
          <ContactActions className="justify-center" />
        </div>
      </div>
  )
}
