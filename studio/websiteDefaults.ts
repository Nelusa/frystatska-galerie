/**
 * What the website shows until something else is saved in the Studio. The Studio opens its forms
 * with the same texts, so nobody starts with an empty page. No imports here, both sides read it.
 */

// No e-mail on purpose: info@frystatskagalerie.cz was here, but nobody owns that domain, so mail to it is lost.
export const galleryInfoDefaults = {
  weekdays: "9:30–16:30",
  saturday: "Zavřeno",
  sunday: "Zavřeno",
  phone: "605 416 666",
}

export const homepageDefaults = {
  hero: {
    title: "Fryštátská galerie",
    subtitle: "Obrazy, keramika a sklo v srdci Fryštátu. Zastavte se u nás a prohlédněte si, co právě máme v galerii.",
  },
  aboutSection: {
    title: "O galerii",
    text: `Jsme malá rodinná galerie v Karviné-Fryštátě. Najdete u nás obrazy, keramiku a sklo od místních umělců.

Většinu věcí máme jen jednou. Přijďte se podívat, rádi vám o nich něco povíme.`,
  },
  ctaSection: { title: "Fryštátská 57, Karviná" },
}
