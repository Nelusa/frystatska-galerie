export const websiteUrl = "https://frystatska-galerie.vercel.app"

/** Asks the website to show the change now. When it doesn't answer, it catches up within a minute by itself. */
export function refreshWebsite() {
  fetch(`${websiteUrl}/api/refresh`, { method: "POST", mode: "no-cors", keepalive: true }).catch(() => {})
}
