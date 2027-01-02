import Link from "next/link"

import { HungPicture } from "@/components/pieces/HungPicture"
import { SwingArea } from "@/components/pieces/SwingArea"
import { categories } from "@/config/categories"
import { getFilledCategories } from "@/lib/sanity"

import type { Metadata } from "next"

export const metadata: Metadata = { title: "Stránka nenalezena" }

export default async function NotFound() {
  const links = [...(await getFilledCategories()).map(type => categories[type]), { title: "Kontakt", href: "/contact" }]

  return (
    <>
      <div className="rail-line" />
      <div className="wrap page missing !pt-0">
        <SwingArea>
          <HungPicture
            piece={{ title: "404", hung: { w: 62, h: 46 } }}
            sizes="0px" />
        </SwingArea>
        <h1 className="h1 pt-12">Tady nic nevisí</h1>
        <p className="lead">Tahle stránka neexistuje, nebo se přestěhovala. Zkuste to odtud:</p>
        <ul className="actions pt-3">
          {links.map(({ title, href }) => <li key={href}><Link
            className="link"
            href={href}>{title}</Link></li>)}
        </ul>
      </div>
    </>
  )
}
