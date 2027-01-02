import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { ProductCard } from "@/components/products/ProductCard"
import { galleryAddress } from "@/config/businessInfo"
import { categories } from "@/config/categories"
import { getCategoryUrl, getFeaturedArtworks, getFilledCategories, getGalleryInfo, getHomepageContent, urlFor } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"

import { homepageDefaults } from "../../studio/websiteDefaults"

import type { Metadata } from "next"

const categoryPhotos = {
  artwork: { image: "/gallery/gallery-7.jpg", position: "center 78%" },
  ceramics: { image: "/gallery/gallery-14.jpg", position: "center 64%" },
  glass: { image: "/gallery/gallery-5.jpg", position: "center 50%" },
  gifts: { image: "/gallery/gallery-3.jpg", position: "center 63%" },
}

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default async function Home() {
  const [featured, content, filledCategories, { openingHours, phone }] = await Promise.all([
    getFeaturedArtworks(), getHomepageContent(), getFilledCategories(), getGalleryInfo(),
  ])
  const aboutImage = content?.aboutSection?.image
  const aboutText = content?.aboutSection?.text || homepageDefaults.aboutSection.text

  return (
    <div className="gallery-home">
      <section
        className="gh-wrap gh-hero"
        aria-labelledby="gallery-title">
        <div className="gh-hero-copy">
          <p className="gh-label"><span /> Galerie v Karviné-Fryštátě</p>
          <h1 id="gallery-title">{content?.hero?.title || homepageDefaults.hero.title}</h1>
          <p className="gh-intro">{content?.hero?.subtitle || homepageDefaults.hero.subtitle}</p>
          <div className="gh-actions">
            <Link
              className="gh-button"
              href="#kolekce">
              Prohlédnout kolekce<ArrowDown
                aria-hidden="true"
                size={17} />
            </Link>
            <Link
              className="gh-link"
              href="/contact">
              Naplánovat návštěvu<ArrowUpRight
                aria-hidden="true"
                size={16} />
            </Link>
          </div>
        </div>
        <figure className="gh-hero-figure">
          <div className="gh-hero-image">
            <Image
              src="/gallery/gallery-11.jpg"
              alt="Stěna Fryštátské galerie s obrazy v rámech"
              fill
              priority
              sizes="(max-width: 760px) 94vw, 52vw" />
          </div>
          <figcaption><span>Uvnitř galerie</span><span>{galleryAddress.street} · Karviná</span></figcaption>
        </figure>
      </section>

      <section
        id="kolekce"
        className="gh-wrap gh-collections"
        aria-labelledby="collections-title">
        <div className="gh-section-head">
          <h2 id="collections-title">Naše kolekce</h2>
          <Link
            href="/all"
            className="gh-link">Celá nabídka <ArrowRight
              aria-hidden="true"
              size={16} /></Link>
        </div>
        <div
          className="gh-category-grid"
          data-count={filledCategories.length}>
          {filledCategories.map((type) => (
            <Link
              key={type}
              href={categories[type].href}
              className="gh-category">
              <div className="gh-category-image">
                <Image
                  src={categoryPhotos[type].image}
                  alt=""
                  fill
                  sizes={`(max-width: 760px) 46vw, ${Math.round(100 / filledCategories.length)}vw`}
                  style={{ objectPosition: categoryPhotos[type].position }} />
              </div>
              <div className="gh-category-caption"><h3>{categories[type].title}</h3><ArrowUpRight
                aria-hidden="true"
                size={17} /></div>
            </Link>
          ))}
        </div>
      </section>

      {featured.length > 0 && (
        <section
          className="gh-wrap gh-featured"
          aria-labelledby="featured-title">
          <div className="gh-section-head">
            <h2 id="featured-title">Doporučená díla</h2>
            <Link
              href="/all"
              className="gh-link">Všechna díla <ArrowRight
                aria-hidden="true"
                size={16} /></Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {featured.slice(0, 8).map((item) => (
              <ProductCard
                key={item._id}
                item={item}
                basePath={getCategoryUrl(item._type)}
                variant="grid" />
            ))}
          </div>
        </section>
      )}

      <section
        className="gh-story"
        aria-labelledby="story-title">
        <div className="gh-wrap gh-story-grid">
          <div className="gh-story-image">
            <Image
              src={hasSanityImage(aboutImage) ? urlFor(aboutImage).width(1200).height(1200).fit("crop").url() : "/gallery/gallery-3.jpg"}
              alt={hasSanityImage(aboutImage) ? "Fryštátská galerie" : "Police s keramikou a obrazy ve Fryštátské galerii"}
              fill
              sizes="(max-width: 760px) 94vw, 44vw"
            />
          </div>
          <div className="gh-story-copy">
            <p className="gh-label"><span /> O galerii</p>
            <h2 id="story-title">{content?.aboutSection?.title || homepageDefaults.aboutSection.title}</h2>
            <div className="gh-prose">
              {aboutText.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph.trim()}</p>)}
            </div>
            <div className="gh-actions">
              <Link
                className="gh-link"
                href="/about">
                Více o nás<ArrowRight
                  aria-hidden="true"
                  size={16} />
              </Link>
              <Link
                className="gh-link"
                href="/photos">Fotky galerie <ArrowUpRight
                  aria-hidden="true"
                  size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      <section
        className="gh-visit"
        aria-labelledby="visit-title">
        <div className="gh-wrap gh-visit-grid">
          <div>
            <p className="gh-label"><span /> Fryštátská 57 · Karviná</p>
            <h2 id="visit-title">{content?.ctaSection?.title || homepageDefaults.ctaSection.title}</h2>
            {content?.ctaSection?.description && <p className="gh-intro">{content.ctaSection.description}</p>}
            <div className="gh-actions">
              <Link
                href="/contact"
                className="gh-button">
                Kontakt a cesta k nám<ArrowUpRight
                  aria-hidden="true"
                  size={16} />
              </Link>
              <Link
                href="/artworks"
                className="gh-link">
                Procházet galerii<ArrowUpRight
                  aria-hidden="true"
                  size={16} />
              </Link>
            </div>
          </div>
          <div className="gh-hours">
            <h3>Otevírací doba</h3>
            <dl>
              {openingHours.map(({ label, hours }) => (
                <div key={label}><dt>{label}</dt><dd>{hours}</dd></div>
              ))}
            </dl>
            <a href={phone.href}>{phone.display}</a>
          </div>
        </div>
      </section>
    </div>
  )
}
