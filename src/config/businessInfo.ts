/** The gallery doesn't move, so the address stays here. Hours, phone and e-mail come from the Studio, see lib/galleryInfo. */
export const galleryAddress = {
  street: "Fryštátská 57",
  city: "733 01 Karviná 1-Fryštát",
  full: "Fryštátská 57, 733 01 Karviná 1-Fryštát",
  postalCode: "733 01",
  locality: "Karviná",
  /** From the state address register (RÚIAN). */
  position: { latitude: 49.85209, longitude: 18.54848 }
};

export function getEmailLink(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
