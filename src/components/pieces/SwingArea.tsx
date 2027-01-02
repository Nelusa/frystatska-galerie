"use client"

import { useRef, type ReactNode } from "react"

import { useSwing } from "@/lib/useSwing"

export function SwingArea({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null)
  useSwing(area)
  return <div ref={area}>{children}</div>
}
