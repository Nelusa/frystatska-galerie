import Link from "next/link"

import { PieceListPage } from "@/components/pieces/PieceListPage"
import { getCategoryMetadata } from "@/lib/metadata"
import { toPiece } from "@/lib/pieces"
import { getArtworksByCategory } from "@/lib/sanity"

const description = "Obrazy místních autorů, každý je jen jeden. Visí tu vedle sebe tak velké, jak doopravdy jsou."

export const generateMetadata = () => getCategoryMetadata("artwork", description)

export default async function ArtworkPage() {
  return (
    <PieceListPage
      title="Obrazy"
      description={description}
      pieces={(await getArtworksByCategory()).map(toPiece)}
      actions={<Link
        className="link"
        href="/wall">Vyzkoušet je na vlastní stěně</Link>} />
  )
}
