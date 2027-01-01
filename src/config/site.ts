export const siteName = "Fryštátská galerie"

// Vercel fills in the production domain, so links stay right even after the gallery gets its own one.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || "frystatska-galerie.vercel.app"

export const siteUrl = `https://${productionHost}`
