import { getOpeningRows, type GalleryInfo } from "@/lib/galleryInfo"

export function OpeningHours({ info }: { info: GalleryInfo }) {
  return (
    <dl className="hours">
      {getOpeningRows(info).map(({ label, hours }) => (
        <div key={label}><dt>{label}</dt><dd>{hours}</dd></div>
      ))}
    </dl>
  )
}
