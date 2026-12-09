# Le prototype (Claude Design)

Sources du canevas « dose — design », page v4 · Mona Sans, ambre poussé (même interface que la v3, nouvelle peau). On peut le jouer en ligne : https://claude.ai/artifact/L2iZzcWx9Xcy4H7j4Bdiqn

## Format d'un fichier `.dc.html`

- Le gabarit HTML est dans `<x-dc>`. Les trous `{{nom}}` y sont remplis par les valeurs que renvoie `renderVals()`. `<sc-for>` est une boucle, `<sc-if>` une condition, `<dc-import>` un sous-composant.
- La logique est une classe dans `<script data-dc-script>`. Son état est dans `this.state`, modifié par `setState`. Les gestionnaires sont renvoyés par `renderVals()`.
- `data-props` liste les options du canevas (`startSheet`, `startBack`, `startUpdate`, `corners`, `theme`…), qui servent à figer un état pour un artboard.

## Où trouver quoi

| Fichier | Contenu utile au portage |
|---|---|
| `App.dc.html` | L'app mobile complète : `amt()` et `level()` (Bateman), le calcul de la trame et des calques, les repères de prise (`markDown`, `markMove`, `markUp`, `markKey`), le glisser-déposer (`pDown`, `pMove`, `pUp`), la pile de feuilles (`go`, `back`, `sheetDown`, `sheetMove`, `sheetUp`, `sheetKey`), l'export et l'import, le toast |
| `App.dc.html`, v4 | `nz()` et `vnz()` (grain stochastique), `sd()` et `settle` (frisson à l'arrivée d'une boisson), la poussière au-dessus de la courbe, `nowP` (tête de lecture), `ditherBand()` et `bandOp` (panache du dock), `dmaps()`, `prepFly()` et `flyD` (pixels qui volent), `learnVals()` (schéma de Comprendre) et `phases` (colonne de barres) |
| `Wide.dc.html` | La même logique adaptée à la tablette (`layout="tablet"`) et au desktop : panneau d'ajout permanent, boîtes de dialogue, footer |
| `Launch.dc.html` | L’écran de lancement : pixels qui forment le grain puis rejoignent la courbe, cibles calculées par Bateman, timings, mouvement réduit. L’entrée par blocs de l’app est dans `App.dc.html` (`intro`, `inS`, `inClip`). |
| `Mark.dc.html` | La génération du grain (`geo()`, versions plein, diffusion, minimal) : base de `bean.ts` |
| `Drink.dc.html` | Le rendu des pictogrammes. Les cartes sont aussi dans `src/brand/pictograms.json`. |
| `Flow-*.dc.html` | Un état figé par parcours (numérotés de 2 à 17, voir `canvas.json`) |
| `canvas.json` | La disposition et les titres des artboards |

## À reprendre et à ne pas reprendre

- **À reprendre** : les formules, les seuils, les durées et les courbes d'animation, les règles de geste (seuils de 6 px, de 25 % et de 0,6 px/ms, appui long de 550 ms, pas de 15 min), les textes (déjà dans l'i18n).
- **À ne pas reprendre** : les styles en ligne (passer par les tokens et un CSS par composant), le format des heures relatives, les chaînes assemblées par morceaux, les données de démo du constructeur.
