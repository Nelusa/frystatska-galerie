// Alone, so the wall in the browser doesn't download the CMS client with it.
/** "1 obraz", "3 obrazy", "12 obrazů" */
export function countPaintings(count: number): string {
  return `${count} ${count === 1 ? "obraz" : count > 1 && count < 5 ? "obrazy" : "obrazů"}`
}
