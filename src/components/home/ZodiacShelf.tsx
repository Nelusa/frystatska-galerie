"use client"

import { useEffect, useRef, useState } from "react"

import Image from "next/image"
import Link from "next/link"

import { getSignByDate, getSignDates } from "@/lib/zodiac"

export interface SignPieces {
  name: string
  photo: string
  pieces: Array<{ id: string; label: string; href: string }>
}

interface ZodiacShelfProps {
  signs: SignPieces[]
  /** The shelf opens with the sign of this day. */
  today: { day: number; month: number }
  more: { label: string; href: string }
}

const months = ["ledna", "února", "března", "dubna", "května", "června", "července", "srpna", "září", "října", "listopadu", "prosince"]
// The sizes from globals.css for a phone, where the shelf scrolls.
const tile = 74
const pickedTile = 196
const tileGap = 12
const edge = 20

export function ZodiacShelf({ signs, today, more }: ZodiacShelfProps) {
  const [date, setDate] = useState(today)
  const [name, setName] = useState(getSignByDate(today.day, today.month).name)
  const shelf = useRef<HTMLDivElement>(null)
  const isFirst = useRef(true)
  const index = signs.findIndex(sign => sign.name === name)
  const picked = index < 0 ? undefined : signs[index]

  useEffect(() => {
    const element = shelf.current
    const isCalm = isFirst.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    isFirst.current = false
    if (!element || index < 0) return
    // Counted from the final sizes. The tiles are still growing now, their real positions would be wrong.
    element.scrollTo({
      left: edge + index * (tile + tileGap) - (element.clientWidth - pickedTile) / 2,
      behavior: isCalm ? "auto" : "smooth",
    })
  }, [index])

  const changeDate = (change: Partial<typeof date>) => {
    const next = { ...date, ...change }
    setDate(next)
    setName(getSignByDate(next.day, next.month).name)
  }

  return (
    <section
      className="zodiac"
      aria-labelledby="ceramics-title">
      <div className="wrap zodiac-head">
        <h2
          id="ceramics-title"
          className="h2">Keramika</h2>
        <div
          className="birthday"
          role="group"
          aria-labelledby="birthday-title">
          <p id="birthday-title">Kdy máte narozeniny?</p>
          <div>
            <select
              aria-label="Den"
              className="select"
              value={date.day}
              onChange={event => changeDate({ day: Number(event.target.value) })}>
              {Array.from({ length: 31 }, (_, day) => <option
                key={day}
                value={day + 1}>{day + 1}.</option>)}
            </select>
            <select
              aria-label="Měsíc"
              className="select"
              value={date.month}
              onChange={event => changeDate({ month: Number(event.target.value) })}>
              {months.map((month, number) => <option
                key={month}
                value={number + 1}>{month}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div
        ref={shelf}
        className="tiles-scroll">
        <div className="tiles">
          {signs.map(sign => (
            <button
              key={sign.name}
              type="button"
              aria-label={sign.name}
              aria-pressed={sign.name === name}
              onClick={() => setName(sign.name)}>
              <Image
                src={sign.photo}
                alt=""
                width={264}
                height={264}
                sizes="(max-width: 899px) 196px, 264px" />
              <span aria-hidden="true">{sign.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div
        className="sign"
        aria-live="polite">
        <p
          key={`${name} name`}
          className="sign-name appear"><span className="figure">{name}</span><span className="soft">{getSignDates(name)}</span></p>
        <p
          key={`${name} links`}
          className="sign-links appear">
          {picked ? picked.pieces.map(({ id, label, href }) => <Link
            key={id}
            className="link"
            href={href}>{label}</Link>) : <span className="soft">Tohle znamení teď na webu nemáme.</span>}
          <Link
            className="link"
            href={more.href}>{more.label}</Link>
        </p>
      </div>
    </section>
  )
}
