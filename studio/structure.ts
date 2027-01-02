import { Home } from "./components/Home"
import { productKinds } from "./schemaTypes/product"

import type { StructureResolver } from "sanity/structure"

export const structure: StructureResolver = S => S.component(Home).id("home").child(id => {
  const kind = productKinds.find(({ name }) => name === id)
  if (kind) {
    return S.documentTypeList(kind.name)
      .title(kind.listTitle)
      .defaultOrdering([{ field: "_createdAt", direction: "desc" }])
      .menuItems([])
  }
  if (id === "sold") {
    return S.documentList()
      .id("sold")
      .title("Prodaná díla")
      .apiVersion("2025-06-16")
      .filter("_type in $types && inStock == false")
      .params({ types: productKinds.map(({ name }) => name) })
      .initialValueTemplates([])
      .menuItems([])
  }
  return S.document().schemaType(id).documentId(id)
})
