"use client"

import { useState } from "react"

import Image from "next/image"
import Link from "next/link"

export interface AuthorPicture {
  author: string
  title: string
  price: string
  href: string
  photo: string
}

export function AuthorList({ authors }: { authors: AuthorPicture[] }) {
  const [shown, setShown] = useState(0)
  const { title, price, href } = authors[shown]

  return (
    <section
      className="authors"
      aria-labelledby="authors-title">
      <div className="wrap max-[899px]:!px-0">
        <div className="authors-photo">
          {authors.map((picture, index) => (
            <Image
              key={picture.author}
              src={picture.photo}
              alt={index === shown ? `Detail obrazu ${picture.title}` : ""}
              data-shown={index === shown}
              width={640}
              height={640}
              sizes="(max-width: 899px) 100vw, 45vw" />
          ))}
        </div>
        <div className="authors-text">
          <h2
            id="authors-title"
            className="sr-only">Autoři obrazů</h2>
          <div className="wordlist">
            {authors.map(({ author }, index) => (
              <button
                key={author}
                type="button"
                aria-pressed={index === shown}
                onClick={() => setShown(index)}>{author}</button>
            ))}
          </div>
          <p
            className="mt-4 min-[900px]:mt-10"
            aria-live="polite"><Link
              key={href}
              className="link appear"
              href={href}>{title}, {price}</Link></p>
        </div>
      </div>
    </section>
  )
}
