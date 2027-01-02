"use client"

import { startTransition, useEffect } from "react"

import { useRouter } from "next/navigation"

import { ContactActions } from "@/components/shared"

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
    <div className="wrap page">
      <h1 className="h1">Stránka se nenačetla</h1>
      <p className="lead">Zkuste to prosím za chvíli znovu. Kdyby to nepomohlo, zavolejte nám, všechno vám řekneme po telefonu.</p>
      <button
        type="button"
        className="button button-plain mb-4 mt-8"
        onClick={retry}>Zkusit znovu</button>
      <ContactActions />
    </div>
  )
}
