import type { CSSProperties } from "react"

import Image from "next/image"

import type { Piece, PieceSize } from "@/lib/pieces"

export const sizeVars = ({ w, h }: PieceSize) => ({ "--w": w, "--h": h }) as CSSProperties

interface HungPictureProps {
  piece: Pick<Piece, "title" | "hung" | "photo">
  sizes: string
  alt?: string
  priority?: boolean
  withLight?: boolean
}

/** A picture on two cords. Its scale comes from --k and --mid of the place where it hangs. */
export function HungPicture({ piece: { title, hung, photo }, sizes, alt = "", priority, withLight }: HungPictureProps) {
  return (
    <span
      className="hung"
      style={sizeVars(hung)}>
      {withLight && <span className="hung-glow" />}
      <span className="hung-swing">
        <svg
          aria-hidden="true"
          className="hung-cords"
          viewBox="0 0 100 100"
          preserveAspectRatio="none">
          <path d="M16 100L50 3L84 100" />
        </svg>
        <span className="hung-nail" />
        {photo ? (
          <Image
            className="hung-photo"
            src={photo}
            alt={alt}
            width={Math.round(hung.w * 10)}
            height={Math.round(hung.h * 10)}
            sizes={sizes}
            priority={priority}
            draggable={false} />
        ) : <span className="hung-photo hung-empty">{title}</span>}
        {withLight && <span className="hung-lamp" />}
      </span>
    </span>
  )
}
