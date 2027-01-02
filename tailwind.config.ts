import type { Config } from "tailwindcss"

// The look is in src/app/globals.css and src/styles. Tailwind adds the reset and small helpers.
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
}

export default config
