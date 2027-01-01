import { useEffect, useRef, useState } from "react"

import { useToast } from "@sanity/ui/toast"
import { set, useWorkspace, validateDocument, type DocumentActionComponent, type DocumentActionsResolver, type SanityDocument } from "sanity"

import { getFormChange } from "./components/DocumentInput"
import { productSlug } from "./schemaTypes/productSlug"
import { productKinds } from "./schemaTypes/product"
import { refreshWebsite } from "./website"

type EditedDocument = SanityDocument & { title?: string; slug?: { current?: string } }

const isProduct = (type: string) => productKinds.some(({ name }) => name === type)

/** The same name can come up twice, so the end of the id keeps every address different. */
const createSlug = (title: string, id: string) =>
  ({ _type: "slug", current: [productSlug(title), id.slice(-4).toLowerCase()].filter(Boolean).join("-") })

const labelled = (original: DocumentActionComponent, label: string): DocumentActionComponent => {
  const Labelled: DocumentActionComponent = props => {
    const result = original(props)
    return result && { ...result, label }
  }
  Labelled.action = original.action
  return Labelled
}

const failed = { status: "error", title: "Nepodařilo se uložit", description: "Zkontroluj internet a zkus to znovu." } as const

/** One button that says what is missing, gives a new piece its address and tells when it is done. */
const withSaving = (original: DocumentActionComponent): DocumentActionComponent => {
  const Save: DocumentActionComponent = props => {
    const result = original(props)
    const toast = useToast()
    const workspace = useWorkspace()
    const [step, setStep] = useState<"idle" | "checking" | "storing" | "publishing">("idle")
    const revisionBefore = useRef<string>(undefined)
    const publishedRevision = props.published?._rev
    const draft = props.draft as EditedDocument | null
    const hasAddress = !isProduct(props.type) || Boolean(draft?.slug?.current)
    const publish = result?.onHandle

    useEffect(() => {
      if (step === "idle") return
      // The Studio itself says that it is saved, see labels.ts.
      if (step === "publishing" && publishedRevision !== revisionBefore.current) {
        setStep("idle")
        refreshWebsite()
        return
      }
      const timer = setTimeout(() => {
        setStep("idle")
        toast.push(failed)
      }, 20_000)
      return () => clearTimeout(timer)
    }, [step, publishedRevision, toast])

    useEffect(() => {
      // A new piece must not go out before its address is stored with it, the website couldn't find it.
      if (step !== "storing" || !hasAddress) return
      revisionBefore.current = publishedRevision
      setStep("publishing")
      publish?.()
    }, [step, hasAddress, publishedRevision, publish])

    if (!result) return null
    if (!draft) return { ...result, label: props.published ? "Uloženo na webu" : "Uložit na web" }

    const save = async () => {
      setStep("checking")
      const markers = await validateDocument({ document: draft, workspace, environment: "studio" })
      const problems = new Set(markers.filter(({ level }) => level === "error").map(({ message }) => message))
      if (problems.size > 0) {
        setStep("idle")
        toast.push({ status: "warning", title: "Ještě to nejde uložit", description: [...problems].join(" ") })
        return
      }
      // An address that is already out never changes, links to it have to keep working.
      if (!hasAddress && draft.title) getFormChange(props.id)?.(set(createSlug(draft.title, props.id), ["slug"]))
      setStep("storing")
    }

    return {
      ...result,
      label: step === "idle" ? "Uložit na web" : "Ukládám…",
      tone: "positive",
      title: undefined,
      disabled: step !== "idle",
      onHandle: save,
    }
  }
  Save.action = "publish"
  return Save
}

// The Studio asks for the actions again and again. A new component each time would forget that it is saving.
const replacements = new WeakMap<DocumentActionComponent, DocumentActionComponent>()
const replaceOnce = (original: DocumentActionComponent) => {
  const existing = replacements.get(original)
  if (existing) return existing
  const replacement = original.action === "publish" ? withSaving(original)
    : original.action === "unpublish" ? labelled(original, "Stáhnout z webu")
      : original
  replacements.set(original, replacement)
  return replacement
}

/** Duplicating is left out on purpose: the copy would keep the address of the original. */
export const resolveActions: DocumentActionsResolver = (previous, { schemaType }) => {
  const allowed = isProduct(schemaType) ? ["publish", "discardChanges", "unpublish", "delete"] : ["publish", "discardChanges"]
  return previous.filter(({ action }) => action && allowed.includes(action)).map(replaceOnce)
}
