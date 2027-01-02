import { defineField, defineType } from "sanity"

import { homepageDefaults } from "../websiteDefaults"
import { hotspot } from "./hotspot"

/** Only what the website really shows. A field that changes nothing would only confuse. */
export const homepageContent = defineType({
  name: "homepageContent",
  title: "Texty na webu",
  type: "document",
  initialValue: homepageDefaults,
  fields: [
    defineField({
      name: "hero",
      title: "Úvodní stránka nahoře",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Velký nadpis", type: "string" }),
        defineField({ name: "subtitle", title: "Text pod nadpisem", type: "text", rows: 3 }),
      ],
    }),
    defineField({
      name: "aboutSection",
      title: "Stránka O nás",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Nadpis", type: "string" }),
        defineField({
          name: "text",
          title: "Text",
          description: "Nový odstavec začneš prázdným řádkem.",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "image",
          title: "Fotka",
          description: "Když žádnou nevybereš, zůstane ta, která tam je.",
          type: "image",
          options: { hotspot },
        }),
      ],
    }),
    defineField({
      name: "ctaSection",
      title: "Úvodní stránka dole u otevírací doby",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Nadpis", type: "string" }),
        defineField({ name: "description", title: "Text pod nadpisem", type: "text", rows: 3 }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Texty na webu" }) },
})
