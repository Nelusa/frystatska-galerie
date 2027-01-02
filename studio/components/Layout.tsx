import { colorVariables } from "../theme"

import type { LayoutProps } from "sanity"

export function Layout(props: LayoutProps) {
  return (
    <>
      <style>{colorVariables}</style>
      {props.renderDefault(props)}
    </>
  )
}
