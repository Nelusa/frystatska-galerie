# Fryštátská galerie

Web malé rodinné galerie v Karviné-Fryštátě. Ukazuje obrazy, keramiku, sklo a dárky,
které jsou v galerii k vidění, a pomáhá domluvit se na návštěvě nebo koupi.

- **Web:** https://frystatska-galerie.vercel.app
- **Pro koho:** pro galerii, kterou vede moje maminka, a pro její zákazníky
- **Návrh a vývoj:** Nelča Letochová
- **README ověřeno:** 2027-01-01

## Proč

Většina děl v galerii je jen jednou. Zákazník si je dřív mohl prohlédnout jen na místě.
Na webu uvidí fotky, rozměry, autora a cenu předem. Nekupuje tu online: dílo si vybere,
zavolá a přijde se podívat.

## Co web umí

- Katalog podle druhu s detailem díla, fotkami ve velkém a podobnými díly
- Oblíbená díla uložená v prohlížeči, bez přihlášení a bez účtu
- Fotky z galerie, kontakt, mapa a otevírací doba
- Obsah děl se mění v Sanity Studiu, web změnu ukáže zhruba do minuty

## Z čeho je

| Část | Technologie |
| --- | --- |
| Web | Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui |
| Obsah | Sanity, formuláře jsou ve složce `studio` |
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

Studio se spouští zvlášť ve složce `studio` přes `npm ci` a `npm run dev`. Pozor, pracuje
s ostrým obsahem: co se v něm publikuje, objeví se na webu.

## Kde co najít

| Složka | Co v ní je |
| --- | --- |
| `src/app` | Stránky |
| `src/components` | Části stránek |
| `src/config` | Kontakt, otevírací doba a texty kategorií |
| `src/lib` | Čtení obsahu ze Sanity a oblíbené |
| `studio` | Formuláře pro správu obsahu |
| `scripts` | Hromadný import děl, návod je v [`scripts/README.md`](scripts/README.md) |
| `docs` | [Návrh správy pro maminku](docs/ADMIN_NAVRH.md) |
