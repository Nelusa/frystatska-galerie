import { useEffect, useRef, useState } from "react"

import { set, unset, useFormValue, type ImageValue, type ObjectInputProps } from "sanity"

import { toCorners, type Corners } from "../straighten"
import { getFormChange } from "./DocumentInput"
import { StraightenDialog } from "./StraightenDialog"

type PhotoValue = ImageValue & { _upload?: unknown }

/**
 * The photo of a painting with a tool that straightens it by its frame. The straight copy is the photo of
 * the piece, the photo as it was taken waits in `originalPhoto`, so nothing is ever lost.
 */
export function PhotoInput(props: ObjectInputProps) {
  const value = props.value as PhotoValue | undefined
  const id = useFormValue(["_id"]) as string
  const original = useFormValue(["originalPhoto"]) as ImageValue | undefined
  const straightened = useFormValue(["straightenedPhoto"])
  const savedCorners = toCorners(useFormValue(["photoCorners"]))
  const [isOpen, setIsOpen] = useState(false)

  const asset = value?.asset?._ref
  // After another photo is uploaded, the stored original belongs to the previous one.
  const isStraight = Boolean(asset && original?.asset && straightened === asset)
  const source = isStraight ? original : value

  // A new photo opens the tool by itself, that is the moment to straighten it.
  const isUploading = Boolean(value?._upload)
  const wasUploading = useRef(false)
  useEffect(() => {
    if (isUploading) wasUploading.current = true
    else if (wasUploading.current && asset) {
      wasUploading.current = false
      setIsOpen(true)
    }
  }, [isUploading, asset])

  const save = (assetRef: string, corners: Corners) => {
    if (!source?.asset) return
    getFormChange(id)?.([
      set({ _type: "image", asset: { _type: "reference", _ref: assetRef } }, ["image"]),
      set({ _type: "image", asset: source.asset, ...(source.crop && { crop: source.crop }), ...(source.hotspot && { hotspot: source.hotspot }) }, ["originalPhoto"]),
      set(assetRef, ["straightenedPhoto"]),
      set(corners.flat().map(number => Math.round(number * 10_000) / 10_000), ["photoCorners"]),
    ])
    setIsOpen(false)
  }
  const restore = () => {
    if (!original) return
    getFormChange(id)?.([
      set(original, ["image"]),
      unset(["originalPhoto"]),
      unset(["straightenedPhoto"]),
      unset(["photoCorners"]),
    ])
  }

  return (
    <div className="gallery-photo">
      {props.renderDefault(props)}
      {asset && !isUploading && !props.readOnly && (
        <div className="gallery-photo-actions">
          <button
            type="button"
            onClick={() => setIsOpen(true)}>{isStraight ? "Upravit srovnání" : "Srovnat obraz podle rámu"}</button>
          {isStraight && <button
            type="button"
            onClick={restore}>Vrátit původní fotku</button>}
        </div>
      )}
      {isOpen && source?.asset?._ref && <StraightenDialog
        assetRef={source.asset._ref}
        savedCorners={isStraight ? savedCorners : undefined}
        onSave={save}
        onClose={() => setIsOpen(false)} />}
    </div>
  )
}
