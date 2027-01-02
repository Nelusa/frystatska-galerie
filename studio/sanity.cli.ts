import { defineCliConfig } from "sanity/cli"

export default defineCliConfig({
  api: {
    projectId: "lbgdxh20",
    dataset: "production",
  },
  // The address is https://frystatska-galerie.sanity.studio, the website sends /sprava there.
  studioHost: "frystatska-galerie",
  // The Studio stays exactly as it was tried out. A new version comes only with `npm run deploy`.
  deployment: { appId: "whji5d4jdqfnx3icn6yvxks8", autoUpdates: false },
})
