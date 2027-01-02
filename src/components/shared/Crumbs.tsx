import Link from "next/link"

export interface Crumb {
  label: string
  href?: string
}

export function Crumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Kde jste"
      className="crumbs">
      <ol>
        {items.map(({ label, href }) => (
          <li key={label}>
            {href ? <Link href={href}>{label}</Link> : <span aria-current="page">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
