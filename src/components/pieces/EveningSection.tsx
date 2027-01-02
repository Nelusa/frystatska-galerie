"use client"

import { useState, type ReactNode } from "react"

import Link from "next/link"

interface EveningSectionProps {
  title: string
  more: { label: string; href: string }
  /** Another link under the pictures. */
  also: { label: string; href: string }
  children: ReactNode
}

/** The lights go down only in this section. The texts around it have a light background and stay as they are. */
export function EveningSection({ title, more, also, children }: EveningSectionProps) {
  const [isEvening, setIsEvening] = useState(false)

  return (
    <section
      className="evening"
      data-on={isEvening}
      aria-label={title}>
      <div className="wrap evening-head">
        <h2 className="h2">{title}</h2>
        <div>
          <button
            type="button"
            className="switch"
            aria-pressed={isEvening}
            onClick={() => setIsEvening(!isEvening)}>
            <i />Večer<span className="max-[899px]:sr-only -ml-2">v&nbsp;galerii</span>
          </button>
          <Link
            className="link"
            href={more.href}>{more.label}</Link>
        </div>
      </div>
      {children}
      <div className="wrap evening-more">
        <Link
          className="link"
          href={more.href}>{more.label}</Link>
        <Link
          className="link"
          href={also.href}>{also.label}</Link>
      </div>
    </section>
  )
}
