// The catalogue has both "Štefan Kraga" and "Kraga Štefan". The website always shows the first name first.
const firstNames = new Set(("Adam Alena Aleš Alois Andrea Anna Antonín Barbora Blanka Bohumil Božena Dagmar Dana Daniel David " +
  "Eliška Emil Eva František Hana Helena Ivan Ivana Iveta Jakub Jan Jana Jarmila Jaromír Jaroslav Jaroslava Jindřich Jiří " +
  "Jiřina Jitka Josef Josefa Julie Kamil Karel Karolína Kateřina Klára Kristýna Ladislav Lenka Leoš Libor Lubomír Luboš " +
  "Lucie Ludmila Lukáš Marcela Marek Marie Markéta Marta Martin Martina Matěj Michaela Michal Milada Milan Milena Miloš " +
  "Miloslav Miroslav Miroslava Monika Naděžda Nikola Oldřich Ondřej Otakar Pavel Pavla Pavlína Petr Petra Radek Radim " +
  "Radka Renata Richard Robert Roman Romana Rostislav Rudolf Růžena Simona Soňa Stanislav Stanislava Šárka Štefan Štěpán " +
  "Tereza Tomáš Václav Věra Veronika Viktor Vít Vítězslav Vladimír Vladislav Vlasta Vojtěch Zbyněk Zdeněk Zdeňka Zdenka Zuzana").split(" "))

export function getArtistName(artist?: string | null): string {
  const words = (artist ?? "").trim().split(/\s+/).filter(Boolean)
  return words.length === 2 && firstNames.has(words[1]) && !firstNames.has(words[0])
    ? `${words[1]} ${words[0]}`
    : words.join(" ")
}
