import { ComponentType, Fragment, SVGProps } from "react"

import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/app/hooks/badge"
import { ContactActions, OpenHoursSentence } from "@/components/shared"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FavoriteButton } from "@/components/ui/favorite-button"
import { Text } from "@/components/ui/text"
import { getSubcategoryLabel } from "@/config/categories"
import { urlFor, formatPrice, getSavings, SanityImage, AllProducts, getCategoryUrl } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"

interface ProductDetailPageProps {
  product: AllProducts
  relatedProducts: AllProducts[]
  breadcrumbItems: Array<{ label: string; href?: string }>
  productTypeConfig: {
    title: string
    relatedTitle: string
    icon: ComponentType<SVGProps<SVGSVGElement>>
    features?: Array<{
      icon: ComponentType<SVGProps<SVGSVGElement>>
      title: string
      description: string
    }>
    detailFields?: Array<{
      icon: ComponentType<SVGProps<SVGSVGElement>>
      label: string
      field: string
    }>
  }
}

export function ProductDetailPage({
                                    product,
                                    relatedProducts,
                                    breadcrumbItems,
                                    productTypeConfig
                                  }: ProductDetailPageProps) {
  const { title, relatedTitle, icon: Icon, features = [], detailFields = [] } = productTypeConfig
  const savings = getSavings(product)
  const isSold = product.inStock === false
  const details = detailFields
    .map(({ field, ...detail }) => ({ ...detail, value: ((product as unknown) as Record<string, unknown>)[field] }))
    .filter(({ value }) => value)

  return (
      <div className="container px-4 md:px-6 py-8">
        <Breadcrumb className="mb-8">
          <BreadcrumbList>
            {breadcrumbItems.map((item, index) => (
                <Fragment key={index}>
                  {index > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {item.href ? (
                        <BreadcrumbLink asChild>
                          <Link href={item.href}>{item.label}</Link>
                        </BreadcrumbLink>
                    ) : (
                        <BreadcrumbPage>{item.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="relative w-full min-h-[400px] max-h-[800px] flex items-center justify-center overflow-hidden rounded-lg border bg-muted/30">
              {hasSanityImage(product.image) ? (
                  <Image
                    src={urlFor(product.image).width(1200).url()}
                    alt={product.title}
                    width={1200}
                    height={1200}
                    sizes="(max-width: 1023px) 100vw, 50vw"
                    className="object-contain w-full h-auto max-h-[800px]"
                    priority
                  />
              ) : (
                  <div className="w-full h-full min-h-[400px] bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Icon className="h-24 w-24 mx-auto mb-4 opacity-50" />
                      <Text
                        as="p"
                        variant="h5">{product.title}</Text>
                    </div>
                  </div>
              )}

              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.featured && (
                    <Badge variant="secondary">Doporučeno</Badge>
                )}
                {isSold && (
                    <Badge variant="destructive">Prodáno</Badge>
                )}
              </div>
            </div>

            {product.gallery && product.gallery.length > 0 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.gallery.filter(hasSanityImage).map((image: SanityImage, index: number) => (
                      <a
                        key={index}
                        href={urlFor(image).width(2400).url()}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Zvětšit fotku: ${product.title}, detail ${index + 1} (nová karta)`}
                        className="relative w-full min-h-[100px] flex items-center justify-center overflow-hidden rounded border cursor-pointer hover:opacity-75 transition-opacity duration-300 bg-muted/30">
                        <Image
                          src={urlFor(image).width(300).url()}
                          alt={`${product.title} - detail ${index + 1}`}
                          width={300}
                          height={300}
                          className="object-contain w-full h-auto"
                        />
                      </a>
                  ))}
                </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className="text-xs">
                    {product.subcategory ? getSubcategoryLabel(product.subcategory) : title}
                  </Badge>
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <FavoriteButton
                  product={product}
                  variant="default"
                  size="sm"
                  showText={true}
                  className="bg-background hover:bg-muted text-primary flex-shrink-0"
                />
              </div>
              <Text
                as="h1"
                variant="h2"
                className="tracking-tight mb-2">
                {product.title}
              </Text>
              {product.artist && (
                  <Text
                    as="p"
                    variant="h5"
                    color="neutral">
                    {product.artist}
                  </Text>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <Text
                  as="p"
                  variant="h2"
                  className="font-bold">
                  {formatPrice(product.price)}
                </Text>
                {savings > 0 && (
                    <Text
                      as="p"
                      variant="h5"
                      color="neutral"
                      className="line-through">
                      {formatPrice(product.originalPrice)}
                    </Text>
                )}
              </div>
              {savings > 0 && (
                  <Text
                    variant="body2"
                    className="font-medium text-success-800">
                    Ušetříte {formatPrice(savings)}
                  </Text>
              )}
            </div>

            <section
              aria-labelledby="inquiry-title"
              className="space-y-3 rounded-lg border bg-card p-5">
              <Text
                id="inquiry-title"
                as="h2"
                variant="h5">
                {isSold ? "Tohle dílo už je prodané" : "Máte o dílo zájem?"}
              </Text>
              <Text
                variant="body2"
                color="neutral">
                {isSold
                  ? "Zavolejte nám, rádi poradíme, co podobného v galerii máme."
                  : "Zavolejte nám a domluvte si prohlídku nebo rezervaci."}
                <OpenHoursSentence />
              </Text>
              <ContactActions subject={product.title} />
            </section>

            {product.description && (
                <div>
                  <Text
                    as="h2"
                    variant="h5"
                    className="mb-2">Popis</Text>
                  <Text
                    variant="body1"
                    color="neutral"
                    className="leading-relaxed whitespace-pre-line">
                    {product.description}
                  </Text>
                </div>
            )}

            {details.length > 0 && (
                <div className="space-y-4">
                  <Text
                    as="h2"
                    variant="h5">Specifikace</Text>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {details.map(({ icon: FieldIcon, label, value }, index) => {
                      return (
                          <div
                            key={index}
                            className="flex items-center gap-3 p-3 rounded-lg border bg-card shadow-sm">
                            <FieldIcon className="h-5 w-5 text-primary" />
                            <div>
                              <Text
                                as="p"
                                variant="label">{label}</Text>
                              <Text
                                variant="body2"
                                color="neutral">{value === true ? "Ano" : String(value)}</Text>
                            </div>
                          </div>
                      )
                    })}
                  </div>
                </div>
            )}

          </div>
        </div>

        {relatedProducts.length > 0 && (
            <div className="mt-16">
              <div className="flex items-center justify-between mb-8">
                <Text
                  as="h2"
                  variant="h3">{relatedTitle}</Text>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {relatedProducts.map((relatedProduct) => (
                    <Link
                      key={relatedProduct._id}
                      href={`${getCategoryUrl(relatedProduct._type)}/${relatedProduct.slug.current}`}>
                      <Card className="group hover:shadow-md transition-shadow duration-200">
                        <div className="aspect-square relative overflow-hidden">
                          {hasSanityImage(relatedProduct.image) ? (
                              <Image
                                src={urlFor(relatedProduct.image).width(640).height(640).url()}
                                alt={relatedProduct.title}
                                fill
                                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 25vw"
                                className="object-cover transition-transform duration-200 group-hover:scale-[1.025]"
                              />
                          ) : (
                              <div className="w-full h-full bg-gradient-to-br from-purple-50 to-purple-100 flex items-center justify-center">
                                <Icon className="h-8 w-8 text-muted-foreground opacity-50" />
                              </div>
                          )}
                        </div>
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base line-clamp-1">{relatedProduct.title}</CardTitle>
                          <CardDescription className="text-sm">
                            {relatedProduct.artist}
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="font-bold">
                            {formatPrice(relatedProduct.price)}
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                ))}
              </div>
            </div>
        )}

        {features.length > 0 && (
            <div className="mt-16 border-t pt-8">
              <div className={"grid grid-cols-1 md:grid-cols-3 gap-6 text-center"}>
                {features.map((feature, index) => {
                  const FeatureIcon = feature.icon
                  return (
                      <div
                        key={index}
                        className="space-y-2">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto bg-secondary/30">
                          <FeatureIcon className="h-6 w-6 text-primary" />
                        </div>
                        <Text
                          as="h3"
                          variant="h5">{feature.title}</Text>
                        <Text
                          variant="body2"
                          color="neutral">
                          {feature.description}
                        </Text>
                      </div>
                  )
                })}
              </div>
            </div>
        )}
      </div>
  )
}
