import { ArrowRightIcon } from "@sanity/icons/ArrowRight"
import { usePaneRouter } from "sanity/structure"

import { productKinds } from "../schemaTypes/product"

const photos: Record<string, string> = {
  artwork: new URL("../theme/photos/artwork.jpg", import.meta.url).href,
  ceramics: new URL("../theme/photos/ceramics.jpg", import.meta.url).href,
  glass: new URL("../theme/photos/glass.jpg", import.meta.url).href,
  gifts: new URL("../theme/photos/gifts.jpg", import.meta.url).href,
}

const pages = [
  { id: "sold", title: "Prodaná díla" },
  { id: "galleryInfo", title: "Otevírací doba a kontakt" },
  { id: "homepageContent", title: "Úvodní stránka" },
]

/** The first screen: the same four photos as on the website, then the rest as plain rows. */
export function Home() {
  const { ChildLink } = usePaneRouter()

  return (
    <nav
      className="gallery-home"
      aria-labelledby="gallery-home-title">
      <h1 id="gallery-home-title">Co chceš upravit?</h1>
      <div className="gallery-home-photos">
        {productKinds.map(({ name, listTitle }) => (
          <ChildLink
            key={name}
            childId={name}>
            <img
              src={photos[name]}
              alt=""
              width={720}
              height={590} />
            <span className="gallery-home-caption">
              {listTitle}
              <ArrowRightIcon />
            </span>
          </ChildLink>
        ))}
      </div>
      <div className="gallery-home-rows">
        {pages.map(({ id, title }) => (
          <ChildLink
            key={id}
            childId={id}>
            {title}
            <ArrowRightIcon />
          </ChildLink>
        ))}
      </div>
    </nav>
  )
}
