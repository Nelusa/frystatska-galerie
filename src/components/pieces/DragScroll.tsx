"use client"

import { useEffect, useRef, type ReactNode } from "react"

import { useSwing } from "@/lib/useSwing"

/** A row that fingers scroll on their own and a mouse can drag. */
export function DragScroll({ className, children }: { className: string; children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null)
  useSwing(row)

  useEffect(() => {
    const element = row.current
    if (!element) return
    let start: { x: number; left: number } | null = null
    let dragged = false

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return
      start = { x: event.clientX, left: element.scrollLeft }
      dragged = false
      delete element.dataset.dragged
    }
    const onMove = (event: PointerEvent) => {
      if (!start) return
      const moved = event.clientX - start.x
      if (Math.abs(moved) > 5) {
        dragged = true
        element.dataset.dragged = ""
        element.dataset.dragging = ""
      }
      if (dragged) element.scrollLeft = start.left - moved
    }
    const onUp = () => {
      start = null
      delete element.dataset.dragging
    }
    // The click that ends a drag must not open the picture under the pointer.
    const onClick = (event: MouseEvent) => {
      if (!dragged) return
      dragged = false
      delete element.dataset.dragged
      event.preventDefault()
      event.stopPropagation()
    }
    const onDragStart = (event: DragEvent) => event.preventDefault()

    element.addEventListener("pointerdown", onDown)
    element.addEventListener("click", onClick, true)
    element.addEventListener("dragstart", onDragStart)
    window.addEventListener("pointermove", onMove)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      element.removeEventListener("pointerdown", onDown)
      element.removeEventListener("click", onClick, true)
      element.removeEventListener("dragstart", onDragStart)
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [])

  return <div
    ref={row}
    className={className}>{children}</div>
}
