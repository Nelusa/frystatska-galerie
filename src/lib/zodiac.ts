export interface ZodiacSign {
  name: string
  /** The last day of the sign, its month is the position in the list. */
  lastDay: number
}

// January first: a birthday belongs to the sign of its month, or after its last day to the next one.
export const zodiacSigns: ZodiacSign[] = [
  { name: "Kozoroh", lastDay: 20 },
  { name: "Vodnář", lastDay: 20 },
  { name: "Ryby", lastDay: 20 },
  { name: "Beran", lastDay: 20 },
  { name: "Býk", lastDay: 21 },
  { name: "Blíženci", lastDay: 21 },
  { name: "Rak", lastDay: 22 },
  { name: "Lev", lastDay: 22 },
  { name: "Panna", lastDay: 22 },
  { name: "Váhy", lastDay: 23 },
  { name: "Štír", lastDay: 22 },
  { name: "Střelec", lastDay: 21 },
]

/** As the year of the stars goes, from Aries to Pisces. */
const signOrder = [...zodiacSigns.slice(3), ...zodiacSigns.slice(0, 3)].map(({ name }) => name)

export function getSignOrder(name: string): number {
  return signOrder.indexOf(name)
}

export function getSignByDate(day: number, month: number): ZodiacSign {
  const sign = zodiacSigns[month - 1]
  return day <= sign.lastDay ? sign : zodiacSigns[month % 12]
}

/** "22. 12. až 20. 1." */
export function getSignDates(name: string): string {
  const month = zodiacSigns.findIndex(sign => sign.name === name)
  const previous = (month + 11) % 12
  return `${zodiacSigns[previous].lastDay + 1}. ${previous + 1}. až ${zodiacSigns[month].lastDay}. ${month + 1}.`
}

/** "Blíženci II - malý" belongs to Blíženci, other ceramics to nothing. */
export function getSignOfTitle(title: string): string | undefined {
  const words = title.toLocaleLowerCase("cs").split(/[^\p{L}]+/u)
  return zodiacSigns.find(({ name }) => words[0] === name.toLocaleLowerCase("cs"))?.name
}
