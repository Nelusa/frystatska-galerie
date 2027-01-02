import type { ReactNode } from "react"

import Link from "next/link"

import { ContactActions } from "@/components/shared"
import { offerLinks } from "@/config/navigation"
import type { Piece } from "@/lib/pieces"

import { PieceGrid } from "./PieceGrid"

interface PieceListPageProps {
  title: string
  description: string
  pieces: Piece[]
  /** Shown under the description, only when there is something to see. */
  actions?: ReactNode
  /** The whole offer is long, so it is divided by kind. */
  sections?: Array<{ title: string; href: string; pieces: Piece[] }>
}

export function PieceListPage({ title, description, pieces, actions, sections }: PieceListPageProps) {
  const isEmpty = pieces.length === 0

  return (
    <div className="wrap page">
      <div className="page-head">
        <h1 className="h1">{title}</h1>
        <p className="lead">{isEmpty
          ? "Na webu tu zrovna nic není. V galerii se nabídka průběžně mění, zavolejte nám a rádi vám řekneme, co právě máme."
          : description}</p>
        {!isEmpty && actions && <div className="actions mt-4">{actions}</div>}
      </div>

      {sections ? sections.map(section => (
        <section
          key={section.href}
          className="list-section">
          <h2 className="h2"><Link href={section.href}>{section.title}</Link></h2>
          <PieceGrid pieces={section.pieces} />
        </section>
      )) : <PieceGrid pieces={pieces} />}

      <section className={isEmpty ? "" : "list-end"}>
        {!isEmpty && <h2 className="h3">Vybrali jste si? Zavolejte nám.</h2>}
        <ContactActions />
      </section>
      {isEmpty && <section className="list-end">
        <h2 className="h3">Zatím se můžete podívat na</h2>
        <ul className="wordlist">
          {offerLinks.slice(0, 2).map(link => <li key={link.href}><Link href={link.href}>{link.title}</Link></li>)}
        </ul>
      </section>}
    </div>
  )
}
