import Image from "next/image"
import Link from "next/link"

import { ContactActions, OpenHoursSentence } from "@/components/shared"
import { galleryAddress } from "@/config/businessInfo"
import { categories } from "@/config/categories"
import { getFilledCategories, getHomepageContent, urlFor } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"

import { homepageDefaults } from "../../../studio/websiteDefaults"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "O nás",
  description: "Rodinná galerie v Karviné-Fryštátě s obrazy, keramikou, sklem a dárky od místních umělců.",
  alternates: { canonical: "/about" },
}

export default async function AboutPage() {
  const [content, filledCategories] = await Promise.all([getHomepageContent(), getFilledCategories()])
  const { title, text, image } = content?.aboutSection ?? {}
  const hasOwnPhoto = hasSanityImage(image)

  return (
    <div className="wrap page">
      <section className="spread">
        <div>
          <h1 className="h1">{title || homepageDefaults.aboutSection.title}</h1>
          <div className="prose mt-6 min-[900px]:mt-10">
            {(text || homepageDefaults.aboutSection.text).split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph.trim()}</p>)}
            <p>Galerii vede Monika Letochová.</p>
          </div>
        </div>
        <Image
          src={hasOwnPhoto ? urlFor(image).width(1200).height(1500).url() : "/gallery/gallery-1.jpg"}
          alt={hasOwnPhoto ? "Fryštátská galerie" : "Roh Fryštátské galerie s obrazy v rámech a keramikou na policích"}
          width={1200}
          height={1500}
          sizes="(max-width: 899px) 100vw, 45vw"
          className="aspect-[4/5]"
          priority />
      </section>

      <section className="spread">
        <Image
          src="/gallery/gallery-14.jpg"
          alt="Police se zelenými keramickými talíři, hrnky a konvičkami"
          width={1200}
          height={1500}
          sizes="(max-width: 899px) 100vw, 45vw"
          className="aspect-[4/5] max-[899px]:order-last" />
        <div>
          <h2 className="h3 pb-4">Co u nás najdete</h2>
          <ul className="wordlist">
            {filledCategories.map(type => <li key={type}><Link href={categories[type].href}>{categories[type].title}</Link></li>)}
          </ul>
          <h2 className="h3 pb-3 pt-14">Přijďte se podívat</h2>
          <p className="prose pb-5">{galleryAddress.full}.<OpenHoursSentence /></p>
          <ContactActions />
        </div>
      </section>
    </div>
  )
}
