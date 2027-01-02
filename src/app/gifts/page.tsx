import { PieceListPage } from "@/components/pieces/PieceListPage"
import { getCategoryMetadata } from "@/lib/metadata"
import { toPiece } from "@/lib/pieces"
import { getGifts } from "@/lib/sanity"

const description = "Drobné dárky z naší galerie v Karviné."

export const generateMetadata = () => getCategoryMetadata("gifts", description)

export default async function Page() {
  return (
    <PieceListPage
      title="Dárkové předměty"
      description={description}
      pieces={(await getGifts()).map(toPiece)} />
  )
}
