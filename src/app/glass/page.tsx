import { PieceListPage } from "@/components/pieces/PieceListPage"
import { getCategoryMetadata } from "@/lib/metadata"
import { toPiece } from "@/lib/pieces"
import { getGlass } from "@/lib/sanity"

const description = "Sklo z naší galerie, od sklenic po vitráže."

export const generateMetadata = () => getCategoryMetadata("glass", description)

export default async function Page() {
  return (
    <PieceListPage
      title="Sklo"
      description={description}
      pieces={(await getGlass()).map(toPiece)} />
  )
}
