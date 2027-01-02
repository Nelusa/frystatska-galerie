"use client"

import { useEffect, useRef, useState } from "react"

import Image from "next/image"

import { ColorPicker, Furniture, wallColors } from "@/components/wall/Furniture"
import type { Piece } from "@/lib/pieces"

import { DragScroll } from "./DragScroll"
import { HungPicture, sizeVars } from "./HungPicture"
import { SwingArea } from "./SwingArea"

interface PieceStageProps {
  piece: Pick<Piece, "title" | "artist" | "hung" | "size" | "photo" | "isPainting">
  /** The same picture in a resolution for a close look. */
  largePhoto?: string
  /** "58 × 66 cm i s rámem" */
  sizeText?: string
}

type Mode = "close" | "whole" | "home"

const sizes = "(max-width: 899px) 92vw, 700px"

export function PieceStage({ piece, largePhoto, sizeText }: PieceStageProps) {
  const [mode, setMode] = useState<Mode>("whole")
  // The large photo is heavy, so it loads only for those who ask for it.
  const [wasClose, setWasClose] = useState(false)
  const [color, setColor] = useState(0)
  const close = useRef<HTMLDivElement>(null)
  const alt = [piece.title, piece.artist].filter(Boolean).join(", ")
  const { photo, size, isPainting, title, hung } = piece
  const modes: Array<{ key: Mode; label: string }> = [
    { key: "close", label: "Zblízka" },
    { key: "whole", label: "Celý" },
    // Without the written size it would be a guess how the picture fits at home.
    ...(isPainting && size ? [{ key: "home" as const, label: "Doma" }] : []),
  ]

  const centre = () => {
    const view = close.current?.firstElementChild
    if (view) view.scrollTo({ left: (view.scrollWidth - view.clientWidth) / 2, top: (view.scrollHeight - view.clientHeight) * 0.4, behavior: "instant" })
  }
  useEffect(() => {
    if (mode === "close") centre()
  }, [mode])

  const change = (next: Mode) => {
    setMode(next)
    if (next === "close") setWasClose(true)
  }

  return (
    <div className="detail-stage">
      <div className="stage">
        {isPainting && <div className="rail-line" />}
        <div
          data-mode="whole"
          hidden={mode !== "whole"}>
          {isPainting ? <SwingArea>
            <div className="stage-whole">
              <HungPicture
                piece={piece}
                alt={alt}
                sizes={sizes}
                priority />
            </div>
            {sizeText && <p className="stage-size">{sizeText}</p>}
          </SwingArea> : (
            <div className="stage-stand absolute inset-0">
              {photo ? <Image
                src={photo}
                alt={alt}
                width={700}
                height={700}
                sizes={sizes}
                priority /> : <span className="hung-empty">{title}</span>}
              {sizeText && <p className="stage-size">{sizeText}</p>}
            </div>
          )}
        </div>
        {photo && largePhoto && (
          <div
            ref={close}
            data-mode="close"
            hidden={mode !== "close"}>
            {wasClose && <DragScroll className="stage-close h-full">
              <Image
                src={largePhoto}
                alt={`Detail: ${alt}`}
                width={Math.round(hung.w * 40)}
                height={Math.round(hung.h * 40)}
                sizes="(max-width: 899px) 210vw, 110vw"
                onLoad={centre} />
            </DragScroll>}
          </div>
        )}
        {photo && isPainting && size && (
          <div
            data-mode="home"
            hidden={mode !== "home"}
            className="stage-home"
            style={{ ...sizeVars(size), backgroundColor: wallColors[color].color }}>
            <div className="floor" />
            <ColorPicker
              value={color}
              onChange={setColor} />
            <Image
              src={photo}
              alt={`${alt}, na stěně nad pohovkou`}
              width={Math.round(size.w * 10)}
              height={Math.round(size.h * 10)}
              sizes="(max-width: 899px) 40vw, 400px" />
            <Furniture kind="pohovka" />
          </div>
        )}
      </div>
      {photo && (
        <div className="detail-modes">
          <div
            className="choice"
            role="group"
            aria-label="Jak si ho prohlédnout">
            {modes.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={mode === key}
                onClick={() => change(key)}>{label}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
