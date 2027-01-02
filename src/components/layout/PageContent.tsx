"use client"

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react"

import { usePathname, useRouter } from "next/navigation"

const stagePhoto = ".stage > :not([hidden]) .hung-photo, .stage > :not([hidden]) .stage-stand img"
const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

const isOnScreen = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect()
  return bottom > 0 && top < window.innerHeight
}

/** The picture that belongs to a link to a piece, in the list or on the rail. */
const getPhotoOfLink = (link?: Element | null) =>
  link?.closest("li")?.querySelector<HTMLImageElement>("img.hung-photo, .shelf-photo img") ?? null

/**
 * Pages change smoothly into each other and a picture from a list flies to its place on the new page.
 * A browser without view transitions gets a plain fade.
 */
export function PageContent({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const main = useRef<HTMLElement>(null)
  const previousPathname = useRef(pathname)
  const arrive = useRef<(() => void) | null>(null)
  const isHistory = useRef(false)

  useLayoutEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    // Going back has an animation of its own in phones, a second one would blink.
    if (arrive.current) arrive.current()
    else if (!isHistory.current) main.current?.animate([{ opacity: 0 }, {}], { duration: 350, easing: "ease-out" })
    arrive.current = null
    isHistory.current = false
  }, [pathname])

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const from = window.location.pathname
      if (link.target || link.origin !== window.location.origin || link.pathname === from || !document.startViewTransition) return
      // The click that ended dragging of a rail.
      if (link.closest("[data-dragged]")) return

      event.preventDefault()
      arrive.current?.()
      const photo = isCalm() ? null : getPhotoOfLink(link) ?? document.querySelector<HTMLImageElement>(stagePhoto)
      if (photo) photo.style.viewTransitionName = "piece"
      let target: HTMLImageElement | null = null

      const transition = document.startViewTransition(async () => {
        await new Promise<void>(resolve => {
          arrive.current = resolve
          window.setTimeout(resolve, 3000)
          router.push(link.pathname + link.search + link.hash)
        })
        if (!photo) return
        photo.style.viewTransitionName = ""
        target = document.querySelector<HTMLImageElement>(stagePhoto) ?? getPhotoOfLink(document.querySelector(`main li a[href="${from}"]`))
        if (!target || !isOnScreen(target)) return
        target.style.viewTransitionName = "piece"
        // The large photo is still on its way, until then the small one is in its place.
        if (!target.complete && photo.currentSrc) target.style.background = `url("${photo.currentSrc}") center / cover`
      })
      const clean = () => {
        if (photo) photo.style.viewTransitionName = ""
        if (target) target.style.viewTransitionName = ""
      }
      // A browser refuses the animation for example in a hidden tab, the page has changed anyway.
      transition.ready.catch(() => undefined)
      transition.finished.then(clean, clean)
    }
    const onPopState = () => { isHistory.current = true }
    // Photos don't jump in once they are downloaded. Nothing is hidden before, so it works without this too.
    const onLoad = ({ target }: Event) => {
      if (target instanceof HTMLImageElement && main.current?.contains(target) && !target.style.background) {
        target.animate([{ opacity: 0 }, {}], { duration: 450, easing: "ease-out" })
      }
    }

    document.addEventListener("click", onClick, true)
    document.addEventListener("load", onLoad, true)
    window.addEventListener("popstate", onPopState)
    return () => {
      document.removeEventListener("click", onClick, true)
      document.removeEventListener("load", onLoad, true)
      window.removeEventListener("popstate", onPopState)
    }
  }, [router])

  return <main
    ref={main}
    className="flex-1">{children}</main>
}
