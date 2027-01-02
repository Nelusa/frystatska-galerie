import { PieceRoute } from "@/components/pieces/PieceRoute"
import { getProductMetadata } from "@/lib/metadata"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  return getProductMetadata("artwork", (await params).slug)
}

export default function Page({ params }: Props) {
  return <PieceRoute
    type="artwork"
    params={params} />
}
