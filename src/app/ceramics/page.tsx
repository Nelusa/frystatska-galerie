import { PieceListPage } from "@/components/pieces/PieceListPage"
import { getCategoryMetadata } from "@/lib/metadata"
import { toPiece, type Piece } from "@/lib/pieces"
import { getCeramics } from "@/lib/sanity"
import { getSignOfTitle, getSignOrder } from "@/lib/zodiac"

const description = "Ručně vyráběná keramika z naší galerie, třeba kachle se znameními zvěrokruhu."

export const generateMetadata = () => getCategoryMetadata("ceramics", description)

/** The signs go as in the calendar, other ceramics come before them from the newest. */
function bySign(a: Piece, b: Piece): number {
  const [first, second] = [a, b].map(({ title }) => getSignOrder(getSignOfTitle(title) ?? ""))
  return Number(a.isSold) - Number(b.isSold) || first - second || (first < 0 ? 0 : a.title.localeCompare(b.title, "cs"))
}

export default async function CeramicsPage() {
  return (
    <PieceListPage
      title="Keramika"
      description={description}
      pieces={(await getCeramics()).map(toPiece).sort(bySign)} />
  )
}
