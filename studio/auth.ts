import type { AuthConfig } from "sanity"

const titles: Record<string, string> = {
  google: "Účtem Google",
  github: "Účtem GitHub",
  sanity: "E-mailem a heslem",
}

/** Every way to sign in that Sanity offers, only in Czech. */
export const auth: AuthConfig = {
  providers: providers => providers.map(provider => ({ ...provider, title: titles[provider.name] ?? provider.title })),
}
