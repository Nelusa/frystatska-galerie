/** The links that change what is on the screen: the menu, a row of a list, the way back. */
const links = '[data-ui="PaneLayout"] a[href], .gallery-navbar [data-goes-back]'
/** The old screen stands still while the new one gets ready. What comes later fades in by itself. */
const longestWait = 140

const getPanes = () => [...document.querySelectorAll<HTMLElement>('[data-ui="PaneLayout"] > [data-pane-index]')]
const getScreen = () => getPanes().map(({ id }) => id).join()

async function waitForScreen(previous: string) {
  const end = performance.now() + longestWait
  while (performance.now() < end) {
    // Frames don't run while the browser holds the old picture, timers do.
    await new Promise(resolve => setTimeout(resolve, 16))
    const isReady = getPanes().at(-1)?.querySelector('[data-testid="form-view"], [data-testid="document-list-pane"] [data-testid="default-preview"], .gallery-home')
    if (isReady && getScreen() !== previous) return
  }
}

/** One screen flows into the next. Without support in the browser everything works as before, only at once. */
export function startTransitions(): () => void {
  if (!document.startViewTransition) return () => {}
  let isRepeated = false

  const onClick = (event: MouseEvent) => {
    if (isRepeated || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = event.target instanceof Element && event.target.closest<HTMLElement>(links)
    if (!link || (link instanceof HTMLAnchorElement && (link.target === "_blank" || link.href === location.href))) return

    // The picture of the old screen has to be taken first, then the same click goes through.
    event.preventDefault()
    event.stopPropagation()
    const isBack = link.matches('[data-goes-back], [data-testid="pane-header"] a:not([data-testid="action-intent-button"])')
    document.documentElement.dataset.direction = isBack ? "back" : "forward"
    const previous = getScreen()
    const transition = document.startViewTransition(async () => {
      isRepeated = true
      link.click()
      isRepeated = false
      await waitForScreen(previous)
    })
    // A second quick tap skips the first transition, that is no failure.
    transition.ready.catch(() => {})
    transition.finished.catch(() => {})
  }
  document.addEventListener("click", onClick, { capture: true })
  return () => document.removeEventListener("click", onClick, { capture: true })
}
