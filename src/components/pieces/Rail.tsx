import Link from "next/link"

import type { Piece } from "@/lib/pieces"

import { DragScroll } from "./DragScroll"
import { HungPicture, sizeVars } from "./HungPicture"
import { PieceLabel } from "./PieceLabel"


interface RailProps {
  pieces: Piece[]
  isSmall?: boolean
}

/** Pictures on one long rail, in the sizes they really have next to each other. */
export function Rail({ pieces, isSmall }: RailProps) {
  return (
    <DragScroll className={isSmall ? "rail rail-small" : "rail"}>
      <div className="rail-inner">
        <div className="rail-line" />
        <ul>
          {pieces.map(piece => (
            <li
              key={piece.id}
              style={sizeVars(piece.hung)}>
              <Link
                href={piece.href}
                draggable={false}>
                <span className="rail-slot">
                  <HungPicture
                    piece={piece}
                    sizes={isSmall ? "360px" : "(max-width: 899px) 380px, 500px"}
                    withLight={!isSmall} />
                </span>
                <span className="rail-label"><PieceLabel
                  piece={piece}
                  isShort /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </DragScroll>
  )
}
