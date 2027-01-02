import { LeaveIcon } from "@sanity/icons/Leave"
import { useWorkspace } from "sanity"
import { useRouter } from "sanity/router"

import { websiteUrl } from "../website"

/** The way back to the menu, to the website and out. Search, releases and tools stay out of sight. */
export function Navbar() {
  const router = useRouter()
  const { auth } = useWorkspace()

  return (
    <header className="gallery-navbar">
      <button
        type="button"
        className="gallery-name"
        onClick={() => router.navigateUrl({ path: "/structure" })}>
        Fryštátská galerie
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
