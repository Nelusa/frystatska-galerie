"use client"

import { useEffect, useRef, useState } from "react"

import Image from "next/image"

interface Photo {
  src: string
  alt: string
  width: number
  height: number
}

export function PhotoWall({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const shown = index === null ? undefined : photos[index]
  const isOpen = shown !== undefined

  useEffect(() => {
    if (!isOpen) return
    const element = dialog.current
    element?.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      element?.close()
      document.body.style.overflow = overflow
    }
  }, [isOpen]) // Keep focus in the open dialog when switching photos.

  const move = (direction: number) => setIndex(current =>
    current === null ? null : (current + direction + photos.length) % photos.length)

  return (
    <>
      <div className="photo-wall">
        {photos.map((photo, number) => (
          <button
            key={photo.src}
            type="button"
            aria-label={`Zvětšit fotku ${number + 1}: ${photo.alt}`}
            onClick={() => setIndex(number)}>
            <Image
              src={photo.src}
              alt=""
              width={photo.width}
              height={photo.height}
              priority={number === 0}
              sizes="(max-width: 899px) 50vw, 33vw" />
          </button>
        ))}
      </div>
      {shown && (
        <dialog
          ref={dialog}
          aria-label={`Fotka ${index! + 1} z ${photos.length}`}
          className="viewer"
          // Esc and the button both end here, after the browser has returned focus to the photo.
          onClose={() => setIndex(null)}
          onTouchStart={event => {
            touchStart.current = event.touches.length === 1
              ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
              : null
          }}
          onTouchEnd={event => {
            const start = touchStart.current
            touchStart.current = null
            if (!start) return
            const x = event.changedTouches[0].clientX - start.x
            const y = event.changedTouches[0].clientY - start.y
            if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) move(x > 0 ? -1 : 1)
          }}
          onKeyDown={event => {
            if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
              event.preventDefault()
              move(event.key === "ArrowLeft" ? -1 : 1)
            }
          }}>
          <div className="viewer-photo"><Image
            src={shown.src}
            alt={shown.alt}
            fill
            sizes="100vw"
            priority /></div>
          <div className="viewer-bar">
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}>Zavřít</button>
            <span aria-hidden="true">{index! + 1} / {photos.length}</span>
            <span className="flex">
              <button
                type="button"
                aria-label="Předchozí fotka"
                onClick={() => move(-1)}>←</button>
              <button
                type="button"
                aria-label="Další fotka"
                onClick={() => move(1)}>→</button>
            </span>
          </div>
        </dialog>
      )}
    </>
  )
}
