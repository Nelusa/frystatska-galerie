"use client"

import { startTransition, useEffect } from "react"

import { useRouter } from "next/navigation"

import { ContactActions } from "@/components/shared"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter()
  // reset() alone shows the same failed page again, the refresh asks the server for a new one.
  const retry = () => startTransition(() => {
    router.refresh()
    reset()
  })

  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="container px-4 md:px-6 py-16 text-center">
      <Text
        as="h1"
        variant="h1"
        className="mb-4">
        Stránku se nepodařilo načíst
      </Text>
      <Text
        variant="body1"
        color="neutral"
        className="mb-8 max-w-[500px] mx-auto">
        Zkuste to prosím za chvíli znovu. Kdyby to nepomohlo, zavolejte nám, rádi vám řekneme všechno po telefonu.
      </Text>
      <Button
        variant="outline"
        size="lg"
        className="mb-4"
        onClick={retry}>
        Zkusit znovu
      </Button>
      <ContactActions className="justify-center" />
    </div>
  )
}
