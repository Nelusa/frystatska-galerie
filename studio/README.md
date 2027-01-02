# Správa galerie

Formuláře, ve kterých se mění obsah webu. Běží v Sanity Studiu, ale jsou zjednodušené tak, aby je
zvládl kdokoliv na telefonu. Návod pro toho, kdo obsah mění, je v [`docs/SPRAVA_NAVOD.md`](../docs/SPRAVA_NAVOD.md).

## Spuštění na počítači

```bash
npm ci
npm run dev
```

Pozor, i na počítači pracuje s ostrým obsahem. Co se uloží na web, na webu opravdu je.
Potřebuje Node 22.21 nebo novější.

## Nasazení

Nejdřív sloučit změnu do `main`, aby web nová pole uměl číst. Potom:

```bash
npm ci
npx sanity login
npm run deploy
```

Přihlášení stačí jednou na každém počítači. `npx sanity projects list` ukáže, jestli je to správný účet,
musí v něm být projekt `lbgdxh20`. Správa pak běží na https://frystatska-galerie.sanity.studio a web na ni
vede z adresy `/sprava`. Sama se neaktualizuje, nová verze přijde jen dalším nasazením.

V nastavení organizace na https://www.sanity.io/manage musí být vypnuté „Use the Dashboard“. Když je zapnuté,
Sanity místo správy otevře svoje anglické prostředí i s vlastním přihlášením.

Další člověk se zve na https://www.sanity.io/manage v projektu, záložka Members. Ve verzi zdarma jsou
jen role Administrator a Viewer a ukládat může jen Administrator.

## Co kde je

| Soubor | Co v něm je |
| --- | --- |
| `structure.ts` | Menu „Co chceš upravit?“ |
| `schemaTypes` | Formuláře. Všechna díla mají jeden společný v `product.tsx` |
| `websiteDefaults.ts` | Texty a údaje, které web ukazuje, dokud se ve správě neuloží jiné |
| `components/PhotoInput.tsx`, `components/StraightenDialog.tsx` | Srovnání fotky obrazu podle rámu |
| `straighten.ts` | Výpočet za tím: návrh rohů a narovnání. Testy jsou v `tests/straighten.test.tsx` |
| `actions.tsx` | Tlačítko „Uložit na web“: zkontroluje formulář, doplní adresu díla a řekne webu o změně |
| `labels.ts` | Česká slova místo „koncept“, „publikovat“ a „dokument“ |
| `auth.ts` | České názvy způsobů přihlášení. Nabízejí se všechny, které má Sanity |
| `theme` | Vzhled podle webu: barvy, písmo, logo, fotky v menu. Přihlašovací obrazovka je v `login.css` |

Srovnaná kopie se uloží jako fotka díla (`image`), takže ji web ukazuje bez dalších úprav. Původní fotka je v `originalPhoto`,
rohy v `photoCorners` a `straightenedPhoto` říká, která fotka z nich vznikla. Když se nahraje jiná, srovnání už pro ni neplatí.
Návrh rohů je jen pomůcka: z dvanácti obrazů na webu trefil osm, u zbylých je potřeba roh nebo dva posunout.

Obrazy, které byly na webu už dřív, umí srovnat `npm run straighten:paintings` v hlavní složce. Sám od sebe jen uloží výsledky
do `scripts/straightened`. Na web je zapíše až s `-- --write`, a to jen po výslovném souhlasu Nely.

Rozložení sloupců si Sanity při každém kliknutí přepočítává, proto ho drží na místě konec `theme/theme.css`: menu je samostatná
obrazovka, seznam má pořád stejnou šířku a formulář zabere zbytek. Přechody mezi obrazovkami spouští `transitions.ts`.

Vzhled se opírá o značky, které má Sanity ve svém HTML. Po aktualizaci Sanity se proto vždycky podívej na
přihlášení, seznam děl a formulář. Když některá značka zmizí, ta část bude vypadat obyčejně, ale fungovat bude dál.

Web změnu ukáže hned, protože mu o ní správa dá vědět přes `/api/refresh`. Když se to nepovede,
načte si ji sám zhruba do minuty. Kontakt a texty úvodní stránky mají v kódu náhradu, takže web
funguje, i když v Sanity nic není nebo neodpovídá.
