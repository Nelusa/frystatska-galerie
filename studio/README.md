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
npm run deploy
```

Poprvé se zeptá na přihlášení do Sanity. Správa pak běží na https://frystatska-galerie.sanity.studio
a web na ni vede z adresy `/sprava`. Sama se neaktualizuje, nová verze přijde jen dalším nasazením.

Další člověk se zve na https://www.sanity.io/manage v projektu, záložka Members. Ve verzi zdarma jsou
jen role Administrator a Viewer a ukládat může jen Administrator.

## Co kde je

| Soubor | Co v něm je |
| --- | --- |
| `structure.ts` | Menu „Co chceš upravit?“ |
| `schemaTypes` | Formuláře. Všechna díla mají jeden společný v `product.ts` |
| `websiteDefaults.ts` | Texty a údaje, které web ukazuje, dokud se ve správě neuloží jiné |
| `actions.tsx` | Tlačítko „Uložit na web“: zkontroluje formulář, doplní adresu díla a řekne webu o změně |
| `labels.ts` | Česká slova místo „koncept“, „publikovat“ a „dokument“ |

Web změnu ukáže hned, protože mu o ní správa dá vědět přes `/api/refresh`. Když se to nepovede,
načte si ji sám zhruba do minuty. Kontakt a texty úvodní stránky mají v kódu náhradu, takže web
funguje, i když v Sanity nic není nebo neodpovídá.
