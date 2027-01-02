import { PieceRoute } from "@/components/pieces/PieceRoute"
import { getProductMetadata } from "@/lib/metadata"
import { getProductsByType } from "@/lib/sanity"

interface Props {
  params: Promise<{ slug: string }>
}

/** Pages made in advance open at once. Pieces added later get theirs with the first visit. */
export async function generateStaticParams() {
  return (await getProductsByType("ceramics")).map(({ slug }) => ({ slug: slug.current }))
}

export async function generateMetadata({ params }: Props) {
  return getProductMetadata("ceramics", (await params).slug)
}

export default function Page({ params }: Props) {
  return <PieceRoute
    type="ceramics"
    params={params} />
}
