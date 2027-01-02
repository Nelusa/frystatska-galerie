import { useEffect } from "react"

import { ArrowLeftIcon } from "@sanity/icons/ArrowLeft"
import { LeaveIcon } from "@sanity/icons/Leave"
import { useWorkspace } from "sanity"
import { useRouter } from "sanity/router"

import { startTransitions } from "../transitions"
import { websiteUrl } from "../website"

const logo = new URL("../theme/logo.svg", import.meta.url).href

/** The way back to the menu, to the website and out. Search, releases and tools stay out of sight. */
export function Navbar() {
  const router = useRouter()
  const { auth } = useWorkspace()
  const goToMenu = () => router.navigateUrl({ path: "/structure" })

  useEffect(startTransitions, [])

  return (
    <header className="gallery-navbar">
      <button
        type="button"
        className="gallery-name"
        data-goes-back
        onClick={goToMenu}>
        <img
          src={logo}
          alt="Fryštátská galerie, zpátky do menu" />
      </button>
      {/* On a phone every screen has its own arrow back. */}
      <button
        type="button"
        className="gallery-to-menu"
        data-goes-back
        onClick={goToMenu}>
        <ArrowLeftIcon />
        Zpátky do menu
      </button>
      {/* A tablet has no room for the list next to a form. */}
      <button
        type="button"
        className="gallery-to-list"
        data-goes-back
        onClick={() => router.navigateUrl({ path: location.pathname.split(";")[0] })}>
        <ArrowLeftIcon />
        Zpátky na seznam
      </button>
      <a
        className="gallery-link"
        href={websiteUrl}
        target="_blank"
        rel="noopener">
        Otevřít web
      </a>
      <button
        type="button"
        className="gallery-icon-button"
        aria-label="Odhlásit se"
        title="Odhlásit se"
        onClick={() => auth.logout?.()}>
        <LeaveIcon />
      </button>
    </header>
  )
}
