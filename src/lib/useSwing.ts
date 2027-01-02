"use client"

import { useEffect, type RefObject } from "react"

interface Swing {
  element: HTMLElement
  angle: number
  speed: number
  stiffness: number
}

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/** Pictures in the area swing on their cords, when the pointer touches them or when their rail moves. */
export function useSwing(area: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = area.current
    if (!root) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const swings = new Map<Element, Swing>()
    let frame = 0
    let last = 0

    const getSwing = (hung: Element): Swing | undefined => {
      const element = hung.querySelector<HTMLElement>(".hung-swing")
      if (!element) return undefined
      const swing = swings.get(hung) ?? { element, angle: 0, speed: 0, stiffness: 34 + (swings.size * 7) % 15 }
      swings.set(hung, swing)
      return swing
    }
    const tick = (time: number) => {
      const delta = Math.min(0.03, Math.max(0.001, (time - last) / 1000))
      last = time
      let moving = false
      for (const swing of swings.values()) {
        swing.speed += (-swing.stiffness * swing.angle - 1.5 * swing.speed) * delta
        swing.angle = clamp(swing.angle + swing.speed * delta, 5)
        if (calm.matches || (Math.abs(swing.angle) < 0.03 && Math.abs(swing.speed) < 0.06)) {
          swing.angle = 0
          swing.speed = 0
        } else moving = true
        swing.element.style.transform = swing.angle ? `rotate(${swing.angle.toFixed(3)}deg)` : ""
      }
      frame = moving ? requestAnimationFrame(tick) : 0
    }
    const start = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const onPointerOver = (event: PointerEvent) => {
      const hung = event.target instanceof Element ? event.target.closest(".hung") : null
      if (calm.matches || !hung || (event.relatedTarget instanceof Node && hung.contains(event.relatedTarget))) return
      const swing = getSwing(hung)
      if (!swing) return
      swing.speed += event.movementX < 0 ? 7 : -7
      start()
    }
    let scrolled = root.scrollLeft
    const onScroll = () => {
      const delta = root.scrollLeft - scrolled
      scrolled = root.scrollLeft
      if (calm.matches || !delta) return
      root.querySelectorAll(".hung").forEach(hung => {
        const swing = getSwing(hung)
        if (swing) swing.speed = clamp(swing.speed - delta * 0.22, 16)
      })
      start()
    }

    root.addEventListener("pointerover", onPointerOver)
    root.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener("pointerover", onPointerOver)
      root.removeEventListener("scroll", onScroll)
    }
  }, [area])
}
