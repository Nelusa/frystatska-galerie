import { productKinds } from "./schemaTypes/product"

import type { StructureResolver } from "sanity/structure"

export const structure: StructureResolver = S =>
  S.list().title("Co chceš upravit?").showIcons(false).items([
    ...productKinds.map(({ name, listTitle }) =>
      S.listItem().id(name).title(listTitle).schemaType(name).child(
        S.documentTypeList(name).title(listTitle).defaultOrdering([{ field: "_createdAt", direction: "desc" }]))),
    S.divider(),
    S.listItem().id("sold").title("Prodaná díla").child(
      S.documentList()
        .title("Prodaná díla")
        .apiVersion("2025-06-16")
        .filter("_type in $types && inStock == false")
        .params({ types: productKinds.map(({ name }) => name) })
        .initialValueTemplates([])),
    S.divider(),
    S.listItem().singleton("galleryInfo"),
    S.listItem().singleton("homepageContent"),
  ])
