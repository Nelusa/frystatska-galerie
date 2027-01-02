"use client"

import Link from "next/link"

import { getEmailLink } from "@/config/businessInfo"
import { shortPhone } from "@/lib/galleryInfo"

import { useGalleryInfo } from "./GalleryInfoProvider"

interface ContactActionsProps {
  /** Prefills the e-mail subject, so the gallery knows which piece the visitor means. */
  subject?: string
}

export function ContactActions({ subject }: ContactActionsProps) {
  const { phone, email } = useGalleryInfo()

  return (
    <div className="actions">
      <a
        className="button"
        href={phone.href}>Zavolat {shortPhone(phone)}</a>
      {email && <a
        className="link"
        href={getEmailLink(email, subject)}>Napsat e-mail</a>}
      <Link
        className="link"
        href="/contact">Kudy k&nbsp;nám</Link>
    </div>
  )
}
