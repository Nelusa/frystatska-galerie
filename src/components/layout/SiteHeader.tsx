"use client"

import { useEffect, useRef } from "react"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { HeartIcon } from "@/components/shared"
import { categories, productTypes, type ProductType } from "@/config/categories"
import { siteName } from "@/config/site"
import { useFavorites } from "@/lib/useFavorites"

const pages = [
  { title: "O nás", href: "/about" },
  { title: "Fotky", href: "/photos" },
  { title: "Kontakt", href: "/contact" },
]

const Logo = ({ onClick }: { onClick?: () => void }) => (
  <Link
    href="/"
    className="site-logo"
    aria-label={`${siteName}, úvodní stránka`}
    onClick={onClick}>
    <Image
      src="/logo.svg"
      alt=""
      width={168}
      height={63}
      priority
      unoptimized />
  </Link>
)

interface SiteHeaderProps {
  /** Only these categories get a link, an empty one would lead nowhere. */
  filledCategories?: readonly ProductType[]
}

export function SiteHeader({ filledCategories = productTypes }: SiteHeaderProps) {
  const pathname = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const { favorites, isLoaded } = useFavorites()
  const count = isLoaded ? favorites.length : 0
  const links = [...filledCategories.map(type => categories[type]), ...pages]
  const menuLinks = [
    ...links,
    ...(filledCategories.includes("artwork") ? [{ title: "Moje stěna", href: "/wall" }] : []),
    { title: count ? `Oblíbené (${count})` : "Oblíbené", href: "/favorites" },
  ]
  const close = () => menu.current?.close()
  const current = (href: string) => pathname === href ? "page" : pathname.startsWith(`${href}/`) ? "location" : undefined

  useEffect(() => menu.current?.close(), [pathname])

  return (
    <header className="wrap site-header">
      <Logo />

      <nav
        aria-label="Hlavní navigace"
        className="site-nav">
        {links.map(({ title, href }) => (
          <Link
            key={href}
            href={href}
            aria-current={current(href)}>{title}</Link>
        ))}
        <Link
          href="/favorites"
          className="nav-saved"
          aria-current={current("/favorites")}
          aria-label={count ? `Oblíbené (${count})` : "Oblíbené"}>
          <HeartIcon />{count > 0 && count}
        </Link>
      </nav>

      <button
        type="button"
        className="menu-button"
        aria-label="Otevřít nabídku"
        aria-haspopup="dialog"
        onClick={() => menu.current?.showModal()}>
        <svg
          aria-hidden="true"
          viewBox="0 0 28 20"
          width="28"
          height="20"><path
            d="M0 2H28M0 10H28M0 18H28"
            stroke="currentColor"
            strokeWidth="3" /></svg>
      </button>
      <dialog
        ref={menu}
        className="menu"
        aria-label="Nabídka">
        <div className="wrap site-header">
          <Logo onClick={close} />
          <button
            type="button"
            className="menu-button"
            aria-label="Zavřít nabídku"
            onClick={close}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="26"
              height="26"><path
                d="M3 3L21 21M21 3L3 21"
                stroke="currentColor"
                strokeWidth="3" /></svg>
          </button>
        </div>
        <nav
          aria-label="Stránky"
          className="menu-links">
          {menuLinks.map(({ title, href }) => (
            <Link
              key={href}
              href={href}
              onClick={close}
              aria-current={current(href)}>{title}</Link>
          ))}
        </nav>
      </dialog>
    </header>
  )
}
