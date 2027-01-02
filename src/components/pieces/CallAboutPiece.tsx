"use client"

import { useGalleryInfo } from "@/components/shared"
import { getEmailLink } from "@/config/businessInfo"
import { shortPhone } from "@/lib/galleryInfo"

export function CallAboutPiece({ subject }: { subject: string }) {
  const { phone, email } = useGalleryInfo()
  return (
    <>
      <a
        className="button"
        href={phone.href}>Zavolat {shortPhone(phone)}</a>
      {email && <a
        className="button button-plain"
        href={getEmailLink(email, subject)}>Napsat e-mail</a>}
    </>
  )
}
