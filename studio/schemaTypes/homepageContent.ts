import { defineField, defineType } from "sanity"

import { homepageDefaults } from "../websiteDefaults"

/** Only what the home page really shows. A field that changes nothing would only confuse. */
export const homepageContent = defineType({
  name: "homepageContent",
  title: "Úvodní stránka",
  type: "document",
  initialValue: homepageDefaults,
  fields: [
    defineField({
      name: "hero",
      title: "Nahoře",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Velký nadpis", type: "string" }),
        defineField({ name: "subtitle", title: "Text pod nadpisem", type: "text", rows: 3 }),
      ],
    }),
    defineField({
      name: "aboutSection",
      title: "Uprostřed, část O galerii",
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
          options: { hotspot: true },
        }),
      ],
    }),
    defineField({
      name: "ctaSection",
      title: "Dole u otevírací doby",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Nadpis", type: "string" }),
        defineField({ name: "description", title: "Text pod nadpisem", type: "text", rows: 3 }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Úvodní stránka" }) },
})
