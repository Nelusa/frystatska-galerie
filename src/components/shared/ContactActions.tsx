import { Mail, Phone } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { businessInfo, getEmailLink } from "@/config/businessInfo"
import { cn } from "@/lib/utils"

interface ContactActionsProps {
  /** Prefills the e-mail subject, so the gallery knows which piece the visitor means. */
  subject?: string
  className?: string
}

export function ContactActions({ subject, className }: ContactActionsProps) {
  return (
    <div className={cn("flex flex-col sm:flex-row sm:flex-wrap gap-3", className)}>
      <Button
        asChild
        size="lg"
        className="px-5 sm:px-8">
        <a href={businessInfo.phone.href}>
          <Phone
            aria-hidden="true"
            className="h-4 w-4 mr-2" />
          Zavolat {businessInfo.phone.display}
        </a>
      </Button>
      {businessInfo.email && (
        <Button
          asChild
          size="lg"
          variant="outline">
          <a href={getEmailLink(businessInfo.email, subject)}>
            <Mail
              aria-hidden="true"
              className="h-4 w-4 mr-2" />
            Napsat e-mail
          </a>
        </Button>
      )}
      <Button
        asChild
        size="lg"
        variant="outline">
        <Link href="/contact">Kde nás najdete</Link>
      </Button>
    </div>
  )
}
