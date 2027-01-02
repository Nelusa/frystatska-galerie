import { defineField, defineType } from "sanity"

import { DocumentInput } from "../components/DocumentInput"
import { PhotoInput } from "../components/PhotoInput"
import { RowPhoto } from "../components/RowPhoto"
import { StatusInput } from "../components/StatusInput"
import { hotspot } from "./hotspot"
import { productSlug } from "./productSlug"

import type { FieldDefinition } from "sanity"

interface ProductKind {
  name: string
  /** The list in the menu, the form itself is about one piece. */
  listTitle: string
  title: string
  artistTitle: string
  subcategories: Array<[value: string, title: string]>
  extraFields?: FieldDefinition[]
}

const decorations: [string, string] = ["dekorace", "Dekorace"]
const bowls: [string, string] = ["misy", "Mísy"]
const vases: [string, string] = ["vazy", "Vázy"]

export const productKinds: ProductKind[] = [
  {
    name: "artwork",
    listTitle: "Obrazy",
    title: "Obraz",
    artistTitle: "Autor",
    subcategories: [["krajina", "Krajina"], ["portret", "Portrét"], ["abstrakce", "Abstrakce"], ["zatisi", "Zátiší"], ["mesto", "Město"]],
    extraFields: [defineField({ name: "year", title: "Rok vzniku", type: "number", fieldset: "more" })],
  },
  {
    name: "ceramics",
    listTitle: "Keramika",
    title: "Keramika",
    artistTitle: "Kdo ji vyrobil",
    subcategories: [decorations, vases, bowls, ["nadobi", "Nádobí"], ["hrnky", "Hrnky"], ["konvice", "Konvice"], ["kvetinace", "Květináče"]],
  },
  {
    name: "glass",
    listTitle: "Sklo",
    title: "Sklo",
    artistTitle: "Kdo ho vyrobil",
    subcategories: [vases, ["sklenice", "Sklenice"], bowls, ["svicny", "Svícny"], ["vitraze", "Vitráže"], decorations],
    extraFields: [defineField({ name: "collection", title: "Kolekce", type: "string", fieldset: "more" })],
  },
  {
    name: "gifts",
    listTitle: "Dárky",
    title: "Dárek",
    artistTitle: "Kdo ho vyrobil",
    subcategories: [["sety", "Sety"], ["sperkovnice", "Šperkovnice"], ["doplnky", "Doplňky"], decorations, ["pribory", "Příbory"], ["papirnictvi", "Papírnictví"]],
    extraFields: [
      defineField({
        name: "occasions",
        title: "K jaké příležitosti",
        type: "array",
        fieldset: "more",
        of: [{ type: "string" }],
        options: {
          list: ["Narozeniny", "Vánoce", "Valentýn", "Svátek", "Jmeniny", "Stěhování", "Díky", "Relaxace", "Suvenýr"],
        },
      }),
      defineField({ name: "giftWrapping", title: "Umíme ho dárkově zabalit", type: "boolean", fieldset: "more" }),
    ],
  },
]

const defineProduct = ({ name, title, artistTitle, subcategories, extraFields = [] }: ProductKind) => defineType({
  name,
  title,
  type: "document",
  components: { input: DocumentInput },
  fieldsets: [{
    name: "more",
    title: "Další podrobnosti (nemusíš vyplnit)",
    options: { collapsible: true, collapsed: true },
  }],
  fields: [
    defineField({
      name: "image",
      title: "Fotka",
      description: "Na telefonu ji můžeš rovnou vyfotit.",
      type: "image",
      options: { hotspot },
      // Only a painting has a frame to straighten it by.
      ...(name === "artwork" && { components: { input: PhotoInput } }),
      validation: Rule => Rule.custom(value => value?.asset?._ref ? true : "Přidej fotku a počkej, než se nahraje."),
    }),
    defineField({
      name: "title",
      title: "Název",
      type: "string",
      validation: Rule => Rule.required().error("Napiš název."),
    }),
    defineField({
      name: "inStock",
      title: "Stav",
      description: "Prodané dílo na webu zůstane, jen s nápisem „Prodáno“.",
      type: "boolean",
      initialValue: true,
      components: { input: StatusInput },
    }),
    defineField({
      name: "price",
      title: "Cena v Kč",
      description: "Když tu nic nebude, na webu se ukáže „Cena na dotaz“.",
      type: "number",
      validation: Rule => Rule.min(0).error("Cena nemůže být menší než nula."),
    }),
    defineField({ name: "artist", title: artistTitle, type: "string" }),
    defineField({ name: "dimensions", title: "Rozměry", type: "string", placeholder: "50 x 70 cm" }),

    defineField({ name: "description", title: "Popis", type: "text", rows: 4, fieldset: "more" }),
    defineField({
      name: "gallery",
      title: "Další fotky",
      type: "array",
      fieldset: "more",
      options: { layout: "grid" },
      of: [{ type: "image", options: { hotspot } }],
    }),
    defineField({
      name: "subcategory",
      title: "Druh",
      type: "string",
      fieldset: "more",
      options: { list: subcategories.map(([value, label]) => ({ value, title: label })) },
    }),
    defineField({ name: "technique", title: "Technika", type: "string", fieldset: "more" }),
    defineField({ name: "material", title: "Materiál", type: "string", fieldset: "more" }),
    ...extraFields,
    defineField({
      name: "originalPrice",
      title: "Cena před slevou v Kč",
      description: "Vyplň ji, jen když je dílo zlevněné.",
      type: "number",
      fieldset: "more",
    }),
    defineField({
      name: "featured",
      title: "Ukázat mezi doporučenými na úvodní stránce",
      type: "boolean",
      fieldset: "more",
      initialValue: false,
    }),

    // Filled in without asking: the website needs them, the person in the gallery doesn't.
    ...(name === "artwork" ? [
      // The photo as it was taken, the corners of the frame on it and which photo was made from them.
      defineField({ name: "originalPhoto", type: "image", hidden: true }),
      defineField({ name: "photoCorners", type: "array", of: [{ type: "number" }], hidden: true }),
      defineField({ name: "straightenedPhoto", type: "string", hidden: true }),
    ] : []),
    defineField({ name: "published", type: "boolean", initialValue: true, hidden: true }),
    defineField({ name: "slug", type: "slug", hidden: true, options: { source: "title", slugify: productSlug } }),
  ],
  preview: {
    select: { title: "title", price: "price", inStock: "inStock", media: "image" },
    prepare: ({ title, price, inStock, media }) => ({
      title: title || "Bez názvu",
      subtitle: [inStock === false && "Prodáno", price ? `${price.toLocaleString("cs-CZ")} Kč` : "Cena na dotaz"]
        .filter(Boolean).join(" · "),
      media: <RowPhoto image={media} />,
    }),
  },
})

export const products = productKinds.map(defineProduct)
