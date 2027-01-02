# Fryštátská galerie

Web malé rodinné galerie v Karviné-Fryštátě. Ukazuje obrazy, keramiku, sklo a dárky,
které jsou v galerii k vidění, a pomáhá domluvit se na návštěvě nebo koupi.

- **Web:** https://frystatska-galerie.vercel.app
- **Pro koho:** pro galerii, kterou vede moje maminka, a pro její zákazníky
- **Návrh a vývoj:** Nelča Letochová
- **README ověřeno:** 2027-01-02

## Proč

Většina děl v galerii je jen jednou. Zákazník si je dřív mohl prohlédnout jen na místě.
Na webu uvidí fotky, rozměry, autora a cenu předem. Nekupuje tu online: dílo si vybere,
zavolá a přijde se podívat.

## Co web umí

- Katalog podle druhu. Obrazy visí vedle sebe ve skutečném poměru velikostí, keramika stojí na polici
- Obraz zblízka, celý a doma nad pohovkou, s barvou stěny podle výběru
- Moje stěna: obrazy se rozvěsí nad nábytek nebo na fotku vlastní stěny a web sečte ceny. Fotka zůstává
  v prohlížeči, nikam se neposílá
- Znamení zvěrokruhu podle data narození a obrazy v galerii večer
- Oblíbená díla uložená v prohlížeči, bez přihlášení a bez účtu
- Fotky z galerie, kontakt, mapa a otevírací doba
- Díla, ceny, otevírací doba, oznámení a úvodní texty se mění ve správě, kterou zvládne
  i člověk bez znalosti počítačů na telefonu. Web změnu ukáže hned

## Z čeho je

| Část | Technologie |
| --- | --- |
| Web | Next.js (App Router), React, TypeScript, Tailwind CSS |
| Obsah | Sanity, zjednodušená správa je ve složce `studio` |
| Hosting | Vercel, změna na `main` jde rovnou na web |
| Testy | Node test runner, kontrola běží u každého pull requestu |

Změna jen v dokumentaci, pravidlech pro agenty nebo CI (`docs/`, `.claude/`, `.github/` a `*.md` v
kořeni) se na Vercelu nesestavuje (`ignoreCommand` ve `vercel.json`): nasazení skončí jako Canceled
a web běží dál v poslední verzi. Větve `docs/…` a `chore/sync-agent-rules-…` nedostanou ani zkušební
adresu. Nové nasazení beze změny kódu, třeba po úpravě proměnné, spusť přes Redeploy u posledního
nasazení ve stavu Ready. U zrušeného by se přeskočilo znovu.

## Jak to spustit

```bash
npm ci
npm run dev
```

Web běží na http://localhost:3006 a čte stejný veřejný obsah jako ostrý web. Klíče nejsou potřeba.
Všechny kontroly najednou, tedy typy, pravidla kódu, testy a sestavení:

```bash
npm run verify
```

Správa se spouští i nasazuje zvlášť, postup je v [`studio/README.md`](studio/README.md). Pozor,
pracuje s ostrým obsahem: co se v ní uloží, objeví se na webu.

## Kde co najít

| Složka | Co v ní je |
| --- | --- |
| `src/app` | Stránky |
| `src/components` | Části stránek |
| `src/config` | Adresa galerie a texty kategorií |
| `src/lib` | Čtení obsahu ze Sanity, otevírací doba, kontakt, oblíbené, ořez fotek a rozvěšení na stěnu |
| `src/styles` | Vzhled obrazů, polic a Mojí stěny, základ je v `src/app/globals.css` |
| `studio` | Správa obsahu, [popis a nasazení](studio/README.md) |
| `scripts` | Hromadný import děl, návod je v [`scripts/README.md`](scripts/README.md) |
| `docs` | [Návod ke správě](docs/SPRAVA_NAVOD.md) a [původní návrh](docs/ADMIN_NAVRH.md) |
