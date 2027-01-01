export interface OpeningHoursDay {
  label: string;
  hours: string;
}

export const openingHours: OpeningHoursDay[] = [
  { label: "Po–Pá", hours: "9:30–16:30" },
  { label: "So", hours: "Zavřeno" },
  { label: "Ne", hours: "Zavřeno" }
];

export function getShortOpeningHours(): string {
  const [workDays] = openingHours;
  return `${workDays.label} ${workDays.hours}`;
}

export function getFullOpeningHours(): string[] {
  return openingHours.map(day => `${day.label}: ${day.hours}`);
}

interface BusinessInfo {
  address: { street: string; city: string; full: string };
  phone: { display: string; href: string };
  /** Only an address that really receives mail. Without one the website offers the phone alone. */
  email?: string;
}

export const businessInfo: BusinessInfo = {
  address: {
    street: "Fryštátská 57",
    city: "733 01 Karviná 1-Fryštát",
    full: "Fryštátská 57, 733 01 Karviná 1-Fryštát"
  },
  phone: {
    display: "+420 605 416 666",
    href: "tel:+420605416666"
  },
  // info@frystatskagalerie.cz was removed on purpose: nobody owns that domain, so mail to it is lost.
};

export function getEmailLink(email: string, subject?: string): string {
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
