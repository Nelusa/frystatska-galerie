"use client"

import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"

import Image from "next/image"
import Link from "next/link"

import { sizeVars } from "@/components/pieces/HungPicture"
import { useGalleryInfo } from "@/components/shared"
import { countPaintings } from "@/lib/countPaintings"
import { shortPhone } from "@/lib/galleryInfo"
import { type PieceSize } from "@/lib/pieces"
import { addToWall, hangInColumns, parseWall, type Placed, type Sizes } from "@/lib/wall"

import { ColorPicker, Furniture, furniture, furnitureHeight, wallColors, type FurnitureKey } from "./Furniture"

export interface WallPicture {
  id: string
  slug: string
  href: string
  title: string
  artist: string
  price: string
  priceValue?: number
  size: PieceSize
  photo: string
}

const storageKey = "frystatska-galerie-wall"
const keySteps: Record<string, [number, number]> = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }
const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

/** How many pixels one centimetre has and where the pictures may hang, for the wall as it is on the screen. */
function measure(width: number, height: number, photoWidth?: number) {
  const scale = photoWidth ? width / photoWidth : Math.min(3.3, width / 235)
  const top = height * 0.03
  // The drawn furniture stands 4.8 % above the bottom edge, pictures keep a little distance from it.
  const bottom = photoWidth ? height * 0.97 : height * 0.952 - (furnitureHeight + 4.5) * scale
  const side = width < 900 || photoWidth ? 10 : 60
  return {
    scale,
    middle: { x: width / 2, y: (top + bottom) / 2 },
    area: { w: (width - 2 * side) / scale, h: (bottom - top) / scale },
  }
}

export function MyWall({ pictures }: { pictures: WallPicture[] }) {
  const { phone } = useGalleryInfo()
  const sizes: Sizes = useMemo(() => Object.fromEntries(pictures.map(({ id, size }) => [id, size])), [pictures])
  const wall = useRef<HTMLDivElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const drag = useRef<{ id: string; x: number; y: number; from: Placed } | null>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })
  // Nothing hangs until the browser says what was there the last time.
  const [hung, setHung] = useState<Placed[] | null>(null)
  const [color, setColor] = useState(0)
  const [place, setPlace] = useState<FurnitureKey | "photo">("pohovka")
  const [photo, setPhoto] = useState<{ url: string; ratio: number } | null>(null)
  const [photoWidth, setPhotoWidth] = useState(300)
  const [message, setMessage] = useState("")
  // The picture with the button that takes it down.
  const [selected, setSelected] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  // Pictures on their way down, only to be seen.
  const [leaving, setLeaving] = useState<Placed[]>([])
  const [isMoving, setIsMoving] = useState(false)

  const isPhoto = place === "photo" && photo !== null
  const view = measure(box.width, box.height, isPhoto ? photoWidth : undefined)
  const onWall = hung ?? []
  const byId = (id: string) => pictures.find(picture => picture.id === id)!

  useEffect(() => {
    const element = wall.current
    if (!element) return
    const observer = new ResizeObserver(() => setBox({ width: element.clientWidth, height: element.clientHeight }))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // The wall grows or shrinks into the shape of the photo. Everything on it follows its size.
  const shape = isPhoto ? photo.url : ""
  const previous = useRef({ shape, width: 0, height: 0 })
  useLayoutEffect(() => {
    const element = wall.current
    if (!element) return
    const from = previous.current
    if (from.shape !== shape && from.width) {
      const to = { width: `${element.clientWidth}px`, height: `${element.clientHeight}px` }
      element.animate([{ width: `${from.width}px`, height: `${from.height}px` }, to], { duration: isCalm() ? 0 : 500, easing: "cubic-bezier(.4, 0, .2, 1)" })
    }
    previous.current = { shape, width: box.width, height: box.height }
  }, [shape, box])

  const isMeasured = box.width > 0
  const started = useRef(false)
  useEffect(() => {
    if (!isMeasured || started.current || !wall.current) return
    started.current = true
    const { area } = measure(wall.current.clientWidth, wall.current.clientHeight)
    let saved
    try {
      saved = parseWall(window.localStorage.getItem(storageKey), sizes)
    } catch {
      // A browser that blocks the storage still gets a wall, only for this visit.
    }
    if (saved) {
      setColor(wallColors[saved.color] ? saved.color : 0)
      setPlace(furniture.find(({ key }) => key === saved.furniture)?.key ?? "pohovka")
    }

    const address = new URL(window.location.href)
    const wanted = pictures.find(({ slug }) => slug === address.searchParams.get("obraz"))
    let start = saved?.hung ?? []
    if (wanted) {
      const added = addToWall(wanted.id, start, sizes, area)
      if (added) start = added
      setMessage(added ? `${wanted.title} visí na stěně.` : "Stěna je plná. Sundejte nějaký obraz a zkuste to znovu.")
      // Without this a reload would hang a picture that was taken down since.
      address.searchParams.delete("obraz")
      window.history.replaceState(window.history.state, "", address)
    } else if (!saved) {
      // An empty wall doesn't show what the page can do.
      for (const { id } of pictures) {
        if (start.length < 3) start = hangInColumns([...start.map(item => item.id), id], sizes, area) ?? start
      }
    }
    setHung(start)
  }, [isMeasured, pictures, sizes])

  useEffect(() => {
    if (!hung) return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ hung, color, furniture: place }))
    } catch {
      // The same as above.
    }
  }, [hung, color, place])

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url)
  }, [photo])

  /** Keeps the whole picture on the wall, also after the wall or its scale changed. */
  const keepInside = useCallback(({ id, x, y }: Placed): Placed => {
    const { w, h } = sizes[id]
    const half = { x: box.width / 2 / view.scale - w / 2, y: box.height / 2 / view.scale - h / 2 }
    const shift = (view.middle.y - box.height / 2) / view.scale
    return { id, x: clamp(x, Math.max(0, half.x)), y: clamp(y + shift, Math.max(0, half.y)) - shift }
  }, [sizes, box, view.scale, view.middle.y])

  const getPosition = (item: Placed) => {
    const { x, y } = keepInside(item)
    const { w, h } = sizes[item.id]
    return {
      left: view.middle.x + (x - w / 2) * view.scale,
      top: view.middle.y + (y - h / 2) * view.scale,
      width: w * view.scale,
      height: h * view.scale,
    }
  }
  const moveTo = (next: Placed) => {
    const inside = keepInside(next)
    setHung(current => (current ?? []).map(item => item.id === next.id ? inside : item))
  }
  const takeDown = (id: string) => {
    setSelected(null)
    setLeaving(onWall.filter(item => item.id === id))
    setHung(onWall.filter(item => item.id !== id))
    setMessage(`${byId(id).title} je ze stěny dole.`)
  }
  const toggle = (id: string) => {
    if (onWall.some(item => item.id === id)) return takeDown(id)
    const next = addToWall(id, onWall.map(keepInside), sizes, view.area)
    if (!next) return setMessage("Stěna je plná. Sundejte nějaký obraz a zkuste to znovu.")
    setMessage(`${byId(id).title} visí na stěně.`)
    setIsMoving(true)
    window.setTimeout(() => setIsMoving(false), 500)
    setHung(next)
  }

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, item: Placed) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setIsMoving(false)
    setSelected(item.id)
    const from = keepInside(item)
    drag.current = { id: item.id, x: event.clientX, y: event.clientY, from }
    // The picture in the hand goes over the others. Its element stays, only the order on the wall changes.
    setHung(current => [...(current ?? []).filter(({ id }) => id !== item.id), from])
  }
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current) return
    const { id, x, y, from } = drag.current
    setIsDragging(true)
    moveTo({ id, x: from.x + (event.clientX - x) / view.scale, y: from.y + (event.clientY - y) / view.scale })
  }
  const endDrag = () => {
    drag.current = null
    setIsDragging(false)
  }
  const onKeyDown = (event: KeyboardEvent, item: Placed) => {
    const step = keySteps[event.key]
    if (step) {
      event.preventDefault()
      const from = keepInside(item)
      moveTo({ id: item.id, x: from.x + step[0], y: from.y + step[1] })
    } else if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault()
      takeDown(item.id)
      wall.current?.focus({ preventScroll: true })
    }
  }

  const choosePhoto = () => {
    if (photo && place !== "photo") setPlace("photo")
    else fileInput.current?.click()
  }
  const readPhoto = (file?: File) => {
    if (!file) return
    const url = URL.createObjectURL(file)
    const image = new window.Image()
    image.onload = () => {
      setPhoto({ url, ratio: image.naturalWidth / image.naturalHeight })
      setPlace("photo")
      setMessage("")
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      setMessage("Tuhle fotku se nepodařilo otevřít. Zkuste prosím jinou.")
    }
    image.src = url
  }

  const total = onWall.reduce((sum, { id }) => sum + (byId(id).priceValue ?? 0), 0)
  const unpriced = onWall.filter(({ id }) => byId(id).priceValue === undefined).length
  const order = pictures.map(({ id }) => onWall.find(item => item.id === id)).filter(item => item !== undefined)
  // The photo keeps its shape: its whole width is the width the visitor sets.
  const wallStyle: CSSProperties = isPhoto
    ? { aspectRatio: photo.ratio, height: "auto", width: `min(100%, 78vh * ${photo.ratio})` }
    : { backgroundColor: wallColors[color].color }

  return (
    <>
      <section className="wrap wall-head">
        <div>
          <h1 className="h1">Moje stěna</h1>
          <p className="lead">Ťukněte na obraz pod stěnou a&nbsp;přetáhněte ho, kam se vám hodí. Když na něj na stěně ťuknete, můžete ho sundat. Velikosti obrazů a&nbsp;nábytku si odpovídají.</p>
        </div>
        <div className="wall-tools">
          <div className="wall-tools-top">
            {isPhoto ? (
              <label className="wall-range">Šířka stěny na fotce: {photoWidth} cm
                <input
                  type="range"
                  min={120}
                  max={600}
                  step={10}
                  value={photoWidth}
                  onChange={event => setPhotoWidth(Number(event.target.value))} />
              </label>
            ) : <ColorPicker
              value={color}
              onChange={setColor} />}
          </div>
          <div
            className="choice"
            role="group"
            aria-label="Co je u stěny">
            {furniture.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={!isPhoto && place === key}
                onClick={() => setPlace(key)}>{label}</button>
            ))}
            <button
              type="button"
              aria-pressed={isPhoto}
              onClick={choosePhoto}>{isPhoto ? "Jiná fotka" : "Moje fotka"}</button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            hidden
            aria-label="Fotka vaší stěny"
            onChange={event => {
              readPhoto(event.target.files?.[0])
              event.target.value = ""
            }} />
        </div>
      </section>

      <div
        ref={wall}
        className="wall"
        role="group"
        aria-label="Stěna"
        tabIndex={-1}
        data-moving={isMoving || undefined}
        style={wallStyle}
        onPointerDown={event => {
          if (!(event.target instanceof Element && event.target.closest("button"))) setSelected(null)
        }}>
        {isPhoto && <div
          key={photo.url}
          className="wall-photo appear"
          style={{ backgroundImage: `url("${photo.url}")` }} />}
        <div
          className="wall-room"
          data-shown={!isPhoto}>
          <div className="floor" />
          {furniture.map(({ key, width }) => <Furniture
            key={key}
            className="wall-furniture"
            data-shown={key === (place === "photo" ? "pohovka" : place)}
            kind={key}
            width={width * view.scale || undefined} />)}
        </div>
        {/* Always in the same order, so a picture that is being moved doesn't lose the finger or the focus. */}
        {isMeasured && order.map(item => {
          const { title, photo: src, size } = byId(item.id)
          const position = getPosition(item)
          return (
            <Fragment key={item.id}><button
              type="button"
              className="wall-piece"
              aria-label={`${title}, posuňte šipkami, klávesou Delete sundáte`}
              style={{ ...position, zIndex: 1 + onWall.indexOf(item) }}
              onFocus={() => setSelected(item.id)}
              onPointerDown={event => onPointerDown(event, item)}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={event => onKeyDown(event, item)}>
              <Image
                src={src}
                alt=""
                width={Math.round(size.w * 10)}
                height={Math.round(size.h * 10)}
                sizes="(max-width: 899px) 180px, 320px"
                draggable={false} />
            </button>
            {selected === item.id && !isDragging && <button
              type="button"
              className="wall-take"
              aria-label={`Sundat ${title}`}
              style={{
                left: Math.max(48, Math.min(box.width - 48, position.left + position.width / 2)),
                top: Math.min(box.height - 52, position.top + position.height - 22),
              }}
              onClick={() => {
                takeDown(item.id)
                wall.current?.focus({ preventScroll: true })
              }}>Sundat</button>}</Fragment>
          )
        })}
        {leaving.map(item => (
          <span
            key={item.id}
            className="wall-piece wall-leaving"
            style={getPosition(item)}
            onAnimationEnd={() => setLeaving(current => current.filter(({ id }) => id !== item.id))}>
            <Image
              src={byId(item.id).photo}
              alt=""
              width={Math.round(sizes[item.id].w * 10)}
              height={Math.round(sizes[item.id].h * 10)}
              sizes="(max-width: 899px) 180px, 320px" />
          </span>
        ))}
      </div>

      <div
        className="wall-tray"
        role="group"
        aria-label="Obrazy, které můžete pověsit">
        {pictures.map(({ id, title, artist, price, size, photo: src }) => (
          <button
            key={id}
            type="button"
            style={sizeVars(size)}
            aria-pressed={onWall.some(item => item.id === id)}
            aria-label={[title, artist, price].filter(Boolean).join(", ")}
            onClick={() => toggle(id)}>
            <Image
              src={src}
              alt=""
              width={Math.round(size.w * 2)}
              height={Math.round(size.h * 2)}
              sizes="90px"
              draggable={false} />
          </button>
        ))}
      </div>

      <section
        className="wrap wall-sum"
        aria-label="Co na stěně visí">
        <div>
          <p
            role="status"
            className={message ? "pb-3 font-semibold" : "sr-only"}><span
              key={message}
              className="appear">{message}</span></p>
          <p className="wall-total">
            <span>{onWall.length ? countPaintings(onWall.length) : "Zatím prázdná"}</span>
            {total > 0 && <b
              key={total}
              className="figure appear">{new Intl.NumberFormat("cs-CZ").format(total)}&nbsp;Kč</b>}
            {unpriced > 0 && <span>{total > 0 && "a "}{unpriced}× cena na dotaz</span>}
          </p>
          {order.length > 0 && <ul className="wall-list">
            {order.map(({ id }) => <li
              key={id}
              className="appear"><Link href={byId(id).href}>{byId(id).title}</Link><span>{byId(id).price}<button
                type="button"
                aria-label={`Sundat ${byId(id).title}`}
                onClick={() => takeDown(id)}>Sundat</button></span></li>)}
          </ul>}
        </div>
        <div>
          <a
            className="button"
            href={phone.href}>Zavolat {shortPhone(phone)}</a>
          {onWall.length > 0 && <p className="mt-2"><button
            type="button"
            className="link"
            onClick={() => {
              setLeaving(onWall)
              setHung([])
              setMessage("Stěna je prázdná.")
            }}>Sundat všechno</button></p>}
        </div>
        <p className="wall-note">
          {isPhoto
            ? "Fotka zůstává jen ve vašem telefonu nebo počítači, nikam se neposílá."
            : "Pohovka na obrázku má na šířku 220 cm, postel 200 cm a komoda 180 cm."}
        </p>
      </section>
    </>
  )
}
