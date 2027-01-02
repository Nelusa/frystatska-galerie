import { useEffect } from "react"

import { getPublishedId, type ObjectInputProps } from "sanity"

type ChangeForm = ObjectInputProps["onChange"]

const openForms = new Map<string, ChangeForm>()

/** Lets the save button write into the open form, in order with everything that was typed before. */
export const getFormChange = (id: string) => openForms.get(getPublishedId(id))

export function DocumentInput(props: ObjectInputProps) {
  const { value, onChange, renderDefault } = props
  const id = typeof value?._id === "string" ? getPublishedId(value._id) : undefined

  useEffect(() => {
    if (!id) return
    openForms.set(id, onChange)
    return () => { openForms.delete(id) }
  }, [id, onChange])

  return renderDefault(props)
}
