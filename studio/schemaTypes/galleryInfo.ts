import { defineField, defineType } from "sanity"

import { galleryInfoDefaults } from "../websiteDefaults"

const defineHours = (name: string, title: string) => defineField({
  name,
  title,
  type: "string",
  placeholder: "9:30–16:30 nebo Zavřeno",
  validation: Rule => Rule.required().error(`${title}: napiš hodiny, nebo „Zavřeno“.`),
})

export const galleryInfo = defineType({
  name: "galleryInfo",
  title: "Otevírací doba a kontakt",
  type: "document",
  initialValue: galleryInfoDefaults,
  fields: [
    defineField({
      name: "notice",
      title: "Oznámení na webu",
      description: "Ukáže se nahoře na každé stránce. Když je prázdné, nic se neukazuje.",
      placeholder: "Od 24. do 27. prosince máme zavřeno.",
      type: "text",
      rows: 2,
      validation: Rule => Rule.max(160).error("Oznámení je moc dlouhé, zkrať ho prosím na dvě věty."),
    }),
    defineField({
      name: "noticeUntil",
      title: "Poslední den, kdy se má ukazovat",
      description: "Druhý den zmizí samo. Bez data zůstane, dokud ho nesmažeš.",
      type: "date",
      options: { dateFormat: "D. M. YYYY" },
      hidden: ({ document }) => !document?.notice,
    }),
    defineHours("weekdays", "Pondělí až pátek"),
    defineHours("saturday", "Sobota"),
    defineHours("sunday", "Neděle"),
    defineField({
      name: "phone",
      title: "Telefon",
      type: "string",
      validation: Rule => Rule.required().regex(/^\s*((\+|00)[\d\s]{9,20}|(\d\s*){9})$/).error("Napiš telefon jako 605 416 666."),
    }),
    defineField({
      name: "email",
      title: "E-mail",
      description: "Když ho nevyplníš, bude na webu jen telefon.",
      type: "string",
      validation: Rule => Rule.email().error("Tenhle e-mail nevypadá správně."),
    }),
  ],
  preview: { prepare: () => ({ title: "Otevírací doba a kontakt" }) },
})
