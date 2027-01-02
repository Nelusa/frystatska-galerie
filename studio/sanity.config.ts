import { csCZLocale } from "@sanity/locale-cs-cz"
import { defineConfig } from "sanity"
import { structureTool } from "sanity/structure"

import { resolveActions } from "./actions"
import { Layout } from "./components/Layout"
import { Navbar } from "./components/Navbar"
import { labels } from "./labels"
import { schemaTypes } from "./schemaTypes"
import { structure } from "./structure"
import { theme } from "./theme"

export default defineConfig({
  name: "default",
  title: "Správa galerie",

  projectId: "lbgdxh20",
  dataset: "production",

  plugins: [csCZLocale(), structureTool({ title: "Galerie", structure })],
  i18n: { bundles: labels },

  schema: {
    types: schemaTypes,
    // The name of the button that adds a new piece.
    templates: previous => previous.map(template => ({ ...template, title: "Přidat" })),
  },
  document: {
    singletons: ["galleryInfo", "homepageContent"],
    actions: resolveActions,
    badges: () => [],
    comments: { enabled: false },
    unstable_fieldActions: () => [],
  },
  theme,
  studio: { components: { layout: Layout, navbar: Navbar } },

  // One person, one website. Nothing to plan, assign or release.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
  announcements: { enabled: false },
})
