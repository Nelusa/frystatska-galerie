import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react"

import { createImageUrlBuilder } from "@sanity/image-url"
import { useClient } from "sanity"

import { areCornersUsable, defaultCorners, findCorners, straighten, type Corners, type Pixels, type Point } from "../straighten"

/** Enough for a close look on the website and still quick on a phone. */
const largest = 2400
const cornerNames = ["Levý horní roh", "Pravý horní roh", "Pravý dolní roh", "Levý dolní roh"]
const keySteps: Record<string, Point> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
const keep = (value: number) => Math.max(0, Math.min(1, value))

function readPixels(image: HTMLImageElement, limit: number): Pixels {
  const scale = Math.min(1, limit / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(image.naturalWidth * scale)
  canvas.height = Math.round(image.naturalHeight * scale)
  const context = canvas.getContext("2d", { willReadFrequently: true })!
  context.imageSmoothingQuality = "high"
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return context.getImageData(0, 0, canvas.width, canvas.height)
}

function toFile({ data, width, height }: Pixels): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  canvas.getContext("2d")!.putImageData(new ImageData(data as Uint8ClampedArray<ArrayBuffer>, width, height), 0, 0)
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("The browser made no photo")), "image/jpeg", 0.92))
}

interface StraightenDialogProps {
  /** The photo as it was taken. */
  assetRef: string
  savedCorners?: Corners
  onSave: (assetRef: string, corners: Corners) => void
  onClose: () => void
}

type Step = "loading" | "corners" | "working" | "result" | "saving" | "failed"

/** Four corners to drag, then the result to agree with. Nothing changes before that. */
export function StraightenDialog({ assetRef, savedCorners, onSave, onClose }: StraightenDialogProps) {
  const client = useClient({ apiVersion: "2025-06-16" })
  const dialog = useRef<HTMLDialogElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const grab = useRef<{ x: number; y: number; from: Point } | null>(null)
  const [step, setStep] = useState<Step>("loading")
  const [corners, setCorners] = useState<Corners>(savedCorners ?? defaultCorners)
  const [active, setActive] = useState<number | null>(null)
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null)
  const [problem, setProblem] = useState("")
  const [isClosing, setIsClosing] = useState(false)
  // Width alone. With a height too, the address would cut the photo to that shape.
  const url = createImageUrlBuilder(client).image(assetRef).width(largest).fit("max").format("jpg").quality(92).url()

  useEffect(() => { dialog.current?.showModal() }, [])
  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url)
  }, [result])

  /** Fades away first. */
  const leave = (done: () => void) => {
    setIsClosing(true)
    setTimeout(done, 200)
  }

  const onLoad = () => {
    if (!image.current || step !== "loading") return
    if (!savedCorners) {
      try {
        const found = findCorners(readPixels(image.current, 360))
        if (areCornersUsable(found)) setCorners(found.map(([x, y]) => [keep(x), keep(y)]) as Corners)
      } catch {
        // The proposal is only a help, the corners can be placed by hand.
      }
    }
    setStep("corners")
  }

  const move = (index: number, [x, y]: Point) =>
    setCorners(current => current.map((corner, number) => number === index ? [keep(x), keep(y)] : corner) as Corners)

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    grab.current = { x: event.clientX, y: event.clientY, from: corners[index] }
    setActive(index)
    setProblem("")
  }
  const onPointerMove = (event: PointerEvent, index: number) => {
    const box = frame.current?.getBoundingClientRect()
    if (!grab.current || !box) return
    const { x, y, from } = grab.current
    // The corner keeps its distance from the finger, so the first touch doesn't move it.
    move(index, [from[0] + (event.clientX - x) / box.width, from[1] + (event.clientY - y) / box.height])
  }
  const onPointerUp = () => {
    grab.current = null
    setActive(null)
  }
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const direction = keySteps[event.key]
    if (!direction) return
    event.preventDefault()
    const size = event.shiftKey ? 0.01 : 0.002
    move(index, [corners[index][0] + direction[0] * size, corners[index][1] + direction[1] * size])
  }

  const makeResult = async () => {
    if (!image.current) return
    if (!areCornersUsable(corners)) return setProblem("Rohy jsou překřížené. Přetáhni každý na správný roh rámu.")
    setProblem("")
    setStep("working")
    // Lets the button change first, the work takes a moment on a phone.
    await new Promise(resolve => setTimeout(resolve, 60))
    try {
      const blob = await toFile(straighten(readPixels(image.current, largest), corners))
      setResult({ url: URL.createObjectURL(blob), blob })
      setStep("result")
    } catch {
      setProblem("Srovnat se to nepovedlo. Zkus to prosím znovu.")
      setStep("corners")
    }
  }
  const save = async () => {
    if (!result) return
    setProblem("")
    setStep("saving")
    try {
      const { _id } = await client.assets.upload("image", result.blob, { filename: "srovnany-obraz.jpg" })
      leave(() => onSave(_id, corners))
    } catch {
      setProblem("Nepodařilo se to uložit. Zkontroluj internet a zkus to znovu.")
      setStep("result")
    }
  }

  const isResult = step === "result" || step === "saving"
  const points = corners.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")

  return (
    <dialog
      ref={dialog}
      className="gallery-straighten"
      aria-labelledby="gallery-straighten-title"
      data-closing={isClosing}
      onKeyDown={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault()
        if (step !== "saving") leave(onClose)
      }}>
      <header>
        <h2 id="gallery-straighten-title">{isResult ? "Takhle bude na webu" : "Srovnat obraz"}</h2>
        <p role="status">{problem || (step === "loading" ? "Hledám rám…" : isResult
          ? "Líbí se ti to?"
          : "Sedí rohy na rohy rámu? Když ne, přetáhni je prstem.")}</p>
      </header>

      <div className="gallery-straighten-stage">
        {step === "failed" ? <p>Fotku se nepodařilo načíst.</p> : <div
          ref={frame}
          className="gallery-straighten-photo"
          data-ready={step !== "loading"}
          hidden={isResult}>
          <img
            ref={image}
            src={url}
            alt="Fotka, jak byla vyfocená"
            crossOrigin="anonymous"
            draggable={false}
            onLoad={onLoad}
            onError={() => setStep("failed")} />
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none">
            <path
              d={`M0 0H100V100H0ZM${points.replaceAll(" ", "L")}Z`}
              fillRule="evenodd" />
            <polygon points={points} />
          </svg>
          {corners.map(([x, y], index) => (
            <button
              key={cornerNames[index]}
              type="button"
              aria-label={`${cornerNames[index]}, posuň ho šipkami`}
              data-active={active === index}
              style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
              onPointerDown={event => onPointerDown(event, index)}
              onPointerMove={event => onPointerMove(event, index)}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onKeyDown={event => onKeyDown(event, index)} />
          ))}
          {/* The finger covers the corner, so it is shown enlarged on the other side. */}
          {active !== null && <span
            aria-hidden="true"
            className="gallery-straighten-lens"
            data-side={active === 0 || active === 3 ? "right" : "left"}
            style={{
              backgroundImage: `url("${url}")`,
              backgroundSize: `${(frame.current?.clientWidth ?? 0) * 3}px ${(frame.current?.clientHeight ?? 0) * 3}px`,
              backgroundPosition: `${62 - corners[active][0] * (frame.current?.clientWidth ?? 0) * 3}px ${62 - corners[active][1] * (frame.current?.clientHeight ?? 0) * 3}px`,
            }} />}
        </div>}
        {isResult && result && <img
          className="gallery-straighten-result"
          src={result.url}
          alt="Srovnaný obraz" />}
      </div>

      <footer>
        {isResult ? <>
          <button
            type="button"
            className="gallery-main"
            disabled={step === "saving"}
            onClick={save}>{step === "saving" ? "Ukládám…" : "Použít"}</button>
          <button
            type="button"
            disabled={step === "saving"}
            onClick={() => setStep("corners")}>Zpátky k rohům</button>
        </> : <>
          <button
            type="button"
            className="gallery-main"
            disabled={step !== "corners"}
            onClick={makeResult}>{step === "working" ? "Srovnávám…" : "Srovnat"}</button>
          <button
            type="button"
            onClick={() => leave(onClose)}>Nechat, jak je</button>
        </>}
      </footer>
    </dialog>
  )
}
