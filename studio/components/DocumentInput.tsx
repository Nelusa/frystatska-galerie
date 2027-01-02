import { useEffect } from "react"

import { getPublishedId, type ObjectInputProps } from "sanity"

type ChangeForm = ObjectInputProps["onChange"]

const openForms = new Map<string, ChangeForm>()

/** Lets the save button write into the open form, in order with everything that was typed before. */
export const getFormChange = (id: string) => openForms.get(getPublishedId(id))

const touches = ["pointerdown", "touchstart", "wheel", "keydown"] as const

/**
 * The Studio chooses the first field as a form opens, and on a short phone that moves the page past the photo.
 * So the form stays at its top until somebody touches it, or until it has had time to load.
 */
function keepAtTop(): () => void {
  const onScroll = ({ target }: Event) => {
    if (target instanceof HTMLElement && target.matches('[data-ui="ToolFrame"], [data-testid="document-panel-scroller"]')) target.scrollTop = 0
  }
  const stop = () => {
    clearTimeout(timer)
    document.removeEventListener("scroll", onScroll, { capture: true })
    touches.forEach(name => document.removeEventListener(name, stop, { capture: true }))
  }
  const timer = setTimeout(stop, 2000)
  document.addEventListener("scroll", onScroll, { capture: true })
  touches.forEach(name => document.addEventListener(name, stop, { capture: true, passive: true }))
  return stop
}

export function DocumentInput(props: ObjectInputProps) {
  const { value, onChange, renderDefault } = props
  const id = typeof value?._id === "string" ? getPublishedId(value._id) : undefined

  useEffect(() => {
    if (!id) return
    openForms.set(id, onChange)
    return () => { openForms.delete(id) }
  }, [id, onChange])

  useEffect(keepAtTop, [id])

  return renderDefault(props)
}
