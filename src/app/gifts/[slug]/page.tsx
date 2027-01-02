import { PieceRoute } from "@/components/pieces/PieceRoute"
import { getProductMetadata } from "@/lib/metadata"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  return getProductMetadata("gifts", (await params).slug)
}

export default function Page({ params }: Props) {
  return <PieceRoute
    type="gifts"
    params={params} />
}
