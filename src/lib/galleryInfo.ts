import { galleryInfoDefaults } from "../../studio/websiteDefaults"

export interface OpeningHoursDay {
  label: string
  hours: string
}

export interface GalleryNotice {
  text: string
  /** The last day it is shown, YYYY-MM-DD. */
  until?: string
}

export interface GalleryInfo {
  openingHours: OpeningHoursDay[]
  phone: { display: string; href: string }
  /** Without one the website offers the phone alone. */
  email?: string
  notice?: GalleryNotice
}

const readText = (value: unknown) => typeof value === "string" ? value.trim() : ""

const formatHours = (hours: string) => hours.replace(/(\d)\s*[-–—]\s*(?=\d)/g, "$1–")

/** People write the number in many ways, the link needs one. */
function parsePhone(value: string): GalleryInfo["phone"] | null {
  const digits = value.replace(/[^\d+]/g, "").replace(/^00/, "+")
  const number = /^\d{9}$/.test(digits) ? `+420${digits}` : digits
  if (!/^\+\d{9,15}$/.test(number)) return null
  const display = number.startsWith("+420") ? number.slice(1).replace(/\d{3}(?=\d)/g, "$& ") : number.slice(1)
  return { display: `+${display}`, href: `tel:${number}` }
}

/** Takes what is saved in the Studio and fills in everything that is missing or unreadable. */
export function parseGalleryInfo(saved: unknown): GalleryInfo {
  const info = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>
  const email = readText(info.email)
  const notice = readText(info.notice)
  const until = readText(info.noticeUntil)
  const readHours = (day: "weekdays" | "saturday" | "sunday") => formatHours(readText(info[day]) || galleryInfoDefaults[day])

  return {
    openingHours: [
      { label: "Po–Pá", hours: readHours("weekdays") },
      { label: "So", hours: readHours("saturday") },
      { label: "Ne", hours: readHours("sunday") },
    ],
    phone: parsePhone(readText(info.phone)) ?? parsePhone(galleryInfoDefaults.phone)!,
    ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && { email }),
    ...(notice && { notice: { text: notice, ...(/^\d{4}-\d{2}-\d{2}$/.test(until) && { until }) } }),
  }
}

/** "Po–Pá 9:30–16:30", or nothing when the gallery is closed the whole week. */
export function getOpenHours({ openingHours }: GalleryInfo): string {
  return openingHours
    .filter(({ hours }) => !/^zavřeno/i.test(hours))
    .map(({ label, hours }) => `${label} ${hours}`)
    .join(", ")
}

export function isNoticeOver({ until }: Pick<GalleryNotice, "until">, now = new Date()): boolean {
  // Swedish dates are written YYYY-MM-DD, so they can be compared as texts.
  return until !== undefined && until < new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(now)
}

/** Czech visitors don't need the country code to read the number, the link keeps it. */
export function shortPhone({ display }: GalleryInfo["phone"]): string {
  return display.replace(/^\+420\s*/, "").replace(/ /g, "\u00a0")
}

/** The hours written out: "Pondělí až pátek", "9.30 až 16.30". A weekend with the same hours is one row. */
export function getOpeningRows({ openingHours }: GalleryInfo): OpeningHoursDay[] {
  const [weekdays, saturday, sunday] = openingHours.map(({ hours }) => hours
    .replace(/(\d)–(\d)/g, "$1 až $2")
    .replace(/^Zavřeno/, "zavřeno"))
  return [
    { label: "Pondělí až pátek", hours: weekdays },
    ...(saturday === sunday
      ? [{ label: "Sobota a neděle", hours: saturday }]
      : [{ label: "Sobota", hours: saturday }, { label: "Neděle", hours: sunday }]),
  ]
}
