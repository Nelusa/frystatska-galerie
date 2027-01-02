import type { Piece } from "@/lib/pieces"

interface PieceLabelProps {
  piece: Piece
  /** One line with the author and the price, as on a label in a gallery. */
  isShort?: boolean
}

export function PieceLabel({ piece: { title, artist, price, originalPrice, isSold }, isShort }: PieceLabelProps) {
  const cost = isSold ? <b className="piece-sold">Prodáno</b> : <>
    {price}
    {originalPrice && <s><span className="sr-only">původně </span>{originalPrice}</s>}
  </>
  return (
    <>
      <span className="piece-name">{title}</span>
      {isShort
        ? <span className="piece-info">{artist && `${artist}, `}{cost}</span>
        : <span className="piece-info">{artist && <span className="block">{artist}</span>}{cost}</span>}
    </>
  )
}
