# GAP.md — audit v3 → v4 (étape V4-0)

Audit du 2026-12-09 sur la branche `v4` (worktree `dose-v4`, base `develop` 2aa9537), après import du paquet v4 (docs, `reference/`, i18n fusionné). Méthode : docs/V4.md §3.1. Une ligne par exigence atomique, preuve fichier:ligne lue ou recherche faite. Les lignes marquées **v4** sont nouvelles en v4 : leur absence est attendue et sera traitée en V4-3 et V4-4.

Audit fait en quatre tranches (deux agents Claude, deux agents Codex), puis consolidé et contre-vérifié : les affirmations fausses ont été corrigées (polices et icônes présentes dans `public/`, durée de 6 s du toast de suppression conforme, catégories présentes dans la feuille Raccourci).

## Commandes

| Commande | Résultat |
|---|---|
| `pnpm test` | vert : 25 fichiers, 273 tests |
| `pnpm lint` | vert (ESLint et « règles absolues : ok ») |
| `pnpm build` | vert (précache de 21 entrées, 542,7 Kio) |
| `pnpm e2e` | vert : 93 tests (Chrome) |

Le premier passage était rouge (`test` et `build`) à cause de l'import : la fusion i18n avait écrit des objets imbriqués au lieu de clés plates. Corrigé dans l'import, et non dans le code. Catalogue : 323 clés = 309 v4 + 14 clés v3 encore utilisées par le code. Deux textes v3 ont été remplacés par la version v4 : `intakes.empty` et `edit.hint`.

Aucun seuil de couverture n'est configuré : le « testé à 100 % » de CLAUDE.md n'est pas mesuré.

## Résumé par état

État après V4-4 (après V4-3 : 831 fait, 91 partiel, 49 absent, 6 différent ; après V4-2 : 759 fait, 94 partiel, 81 absent, 43 différent ; après V4-1 : 691 fait, 101 partiel, 140 absent, 45 différent ; au départ : 605 fait, 114 partiel, 161 absent, 88 différent, 5 bug).

| Tranche | Lignes | fait | partiel | absent | différent | bug |
|---|---|---|---|---|---|---|
| SPEC §15 et CLAUDE.md, SCIENCE | 328 | 292 | 33 | 3 | 0 | 0 |
| SPEC §5 à §8 | 147 | 143 | 3 | 0 | 1 | 0 |
| SPEC §4, §9 à §14 | 248 | 223 | 23 | 1 | 1 | 0 |
| DESIGN §0 à §8 | 254 | 229 | 19 | 6 | 0 | 0 |
| **Total** | **977** | **887** | **78** | **10** | **2** | **0** |

Une même exigence peut apparaître dans deux tranches (par exemple la pile de toasts, dans SPEC §9.1, §15 et DESIGN §5.4) : chaque source est auditée à part.

Lecture : le socle v3 tient (moteur, feuilles, pile, historique, ajout, glisser-déposer, repères, export et import, mise à jour, Nouveautés, i18n, zéro scroll testé). Ce qui manque : la pile de toasts, le Suivi, la prise en main, Modifier v4, toute l'identité et tout le mouvement v4. Ce qui est faux : les valeurs de mouvement de DESIGN §8 et les gestes de SPEC §8.4 bis.

## Les 10 écarts les plus graves

| # | Écart | Sources | État | Preuve | Étape |
|---|---|---|---|---|---|
| 1 | **Toast unique.** Pas de pile de 3, pas de « ×n », pas de dépliage ni de glisser pour fermer. Le toast suivant écrase le précédent et son Annuler. Le minuteur tourne même sous une feuille. | SPEC §9.1, §15 ; DESIGN §5.4 | différent / bug | `Toast.tsx:10` « Un seul toast à la fois » ; `store.tsx:189` ; `Toast.tsx:16-20` | V4-1 |
| 2 | **Feuille Suivi absente** : semaine et mois, détail d'un jour, `Voir ce jour`, 4 tuiles, bouton de l'en-tête. À la place, le Journal garde 7 barres HTML v3. | SPEC §7 bis, §15 ; DESIGN §5.4 | fait (V4-2) | `sheetStack.ts:1` sans `stats` ; `JournalSheet.tsx:46-52` | V4-2 |
| 3 | **Prise en main absente** : 5 étapes, `tourDone`, relance depuis Réglages, projecteur. | SPEC §9, §15 ; DESIGN §5.2 bis | fait (V4-2) | `rg 'tour' src` : 0 résultat | V4-2 |
| 4 | **Modifier n'est pas celui de la spec** : pas de préréglages, et la quantité se saisit dans un champ numérique (0 à 1 000, pas de 5). Modifier une dose demande donc le clavier. | SPEC §6, §15 | absent / différent | `EditSheet.tsx:19-37`, `:23` | V4-1 / V4-2 |
| 5 | **Mouvement contraire à DESIGN §8** : `@keyframes` et `ease-in` (tick de nouvelle prise), hauteur de feuille animée, courbe en 450 ms au lieu de 350, appui à .95/.14 s, segmenté à .26 s, toast .32 s, voile symétrique. | DESIGN §8 | bug / différent | `Explore.css:24` ; `SheetHost.css:53,60` ; `tokens.css:53-66` | V4-1 |
| 6 | **Gestes et morphing passent par l'état React** : le repère déplacé se met à jour dans le store à chaque pas, la courbe et le chiffre se re-rendent à chaque image, pas de `translate3d` ni de `will-change`. | SPEC §8.4 bis | différent | `Marks.tsx:48` ; `useAnimatedValues.ts:27` ; `SheetHost.tsx:122-123` ; `useDrinkDrag.ts:77` | V4-1 |
| 7 | **Graphique en damier Bayer** (refusé : « décor de Noël »). Pas de `noise.ts`, ni poussière ni frisson. Tête de lecture en trait `--fg` de 0,4 cellule, sans étiquette « Maintenant ». | DESIGN §0.2 (ABSOLU), §4.2, §4.4 ; SPEC §15 | différent / absent | `dither.ts:3,36` ; `DitherChart.tsx:56` ; `DitherChart.css:10` | V4-3 |
| 8 | **Peau v3** : Instrument Sans, les 16 tokens v3, les voiles en `17,17,15`, tailles v3 (valeur 58/76/88 px, wordmark 13 px en 600, titre 28 px), pas de `wdth`, pas de test de contraste. | DESIGN §2, §3 ; SPEC §15 | différent / absent | `fonts.css:3-20` ; `tokens.css:5-24,30-48` ; `Logo.css:6-8` | V4-3 |
| 9 | **Lancement v3** : les pixels vont vers le logo, et non vers la courbe ; pas d'entrée par blocs ; les touchers sont bloqués jusqu'à 2 490 ms (la spec dit 1 700 ms). | SPEC §15 ; DESIGN §8.1 | différent / absent | `Launch.tsx:17-31` ; `Launch.css:16-20` | V4-4 |
| 10 | **Mention neutre EFSA absente** au-delà de 200 mg par prise ou de 400 mg par jour. | SPEC §9 ; SCIENCE §5 | partiel (V4-2) | aucun traitement : `rg 'au-delà' src --glob '*.tsx'` : 0 résultat | V4-2 |

Juste après ces dix : la cible « Plus tard » du toast de mise à jour fait 36 px de large (`UpdatePrompt.css:57`) ; des phrases sont assemblées (`≈` + valeur + unité dans `format.ts:34`, `Dock.tsx:91`) ; le minuteur d'appui long du dock n'est pas nettoyé au démontage (`Dock.tsx:67`) ; il n'y a aucune mesure Lighthouse ; le test de zéro scroll lit `.dock` sans garde en desktop (`e2e/screen.spec.ts:99-121`).

## Journal des étapes

### V4-1 — Corrections (2026-12-09)

Fait :
- **Toasts** : store observable hors React et un seul `<Toaster />` (la mise à jour y est fondue), clé = id, pile de 3, « ×n » pour une même boisson, Annuler par toast, dépliage au toucher, au survol et au clavier, glisser vers le bas pour fermer, minuteurs en pause (pile dépliée, toucher, feuille, onglet caché), placement et mouvement de DESIGN §5.4, × de 44 × 44.
- **Mouvement** : valeurs de DESIGN §8 (courbe 350 ms, appui .97 en .12 s, segmenté .24 s, voile .30 / .24 s `ease-out`), plus de transition de hauteur sur les feuilles, plus de `@keyframes` ni d'`ease-in` hors du lancement ; le mouvement réduit garde les fondus.
- **Gestes et graphique** : feuille, repère et boisson suivent le doigt en `translate3d` par ref ; le morphing et le chiffre sont écrits par ref dans une boucle rAF, sans rendu React par image ; l'état d'un repère déplacé ne change qu'au pas de 15 min (pour que la courbe suive).
- **Modifier** : quantité par − / + 10 mg, de 5 à 500, sans clavier.
- **Actions texte** : pastilles `.text-action` (Maintenant, Fermer, Comprendre, Sélectionner, Ko-fi) ; le lien souligné est réservé aux vrais liens.
- **Divers** : pictogramme de Modifier rendu plein (défaut trouvé au rendu), `CSS.escape` sur les ids de prise, minuteur d'appui long nettoyé, build qui vérifie les icônes.
- **Docs** : contradictions tranchées (voir plus haut), SPEC, DESIGN et SCIENCE corrigés.

Vérifié : `pnpm test` 286 tests, `pnpm lint`, `pnpm build`, `pnpm e2e` 113 tests ; captures en 390 × 844 (sombre et clair) et 320 × 568 regardées : pile repliée et dépliée, « ×3 », légende en pastilles, Modifier.

Reste en `différent` ou `bug` (45 lignes) : ce sont des lignes d'étapes suivantes.
- v4 — La tête de lecture est une colonne de pixels accent (SPEC §15)
- v4 — Mona Sans variable est auto-hébergée (SPEC §15)
- v4 — Les tailles suivent DESIGN §3 (SPEC §15)
- v4 — Tokens sombres de DESIGN §2.2 (SPEC §15)
- v4 — Tokens clairs de DESIGN §2.2 (SPEC §15)
- v4 — Le suivi utilise le grain stochastique (SPEC §15)
- v4 — Aucun damier régulier dans le graphique (SPEC §15)
- v4 — Les moyennes du suivi sont recalculées par le moteur (SPEC §15)
- Le grain de lancement se défait et rejoint la courbe (SPEC §15)
- « · maintenant » dans le titre de la phase courante — v4 (SPEC §7)
- v4 — Crédit Mona Sans de GitHub (SPEC §11)
- Clés v3 hors catalogue v4 encore utilisées (14) (SPEC §12, i18n)
- v4 `--bg` `#0D0A08` / `#F7EEDC` (DESIGN §2.2)
- v4 `--s1` `#1A1410` / `#EEE1C6` (DESIGN §2.2)
- v4 `--s2` `#2A211A` / `#E3D2B2` (DESIGN §2.2)
- v4 `--sheet` `#1A1410` / `#F7EEDC` (DESIGN §2.2)
- v4 `--sep` `#3A2E24` / `#D2BF9C` (DESIGN §2.2)
- v4 `--grabber` `#55463A` / `#B7A27E` (DESIGN §2.2)
- v4 `--fg` `#F8EEDB` / `#120D09` (DESIGN §2.2)
- v4 `--muted` `#B8A88D` / `#54473A` (DESIGN §2.2)
- v4 `--grid` `#3A2E24` / `#D2BF9C` (DESIGN §2.2)
- v4 `--past` `#F7A928` / `#B4560E` (DESIGN §2.2)
- v4 `--fut` `#B9661C` / `#C77A33` (DESIGN §2.2)
- v4 `--line` `#FFD68A` / `#120D09` (DESIGN §2.2)
- v4 `--ghost` `#F8EEDB` / `#120D09` (DESIGN §2.2)
- v4 `--accent` `#F7A928` / `#9B4A0C` (DESIGN §2.2)
- v4 `--on-accent` `#0D0A08` / `#F7EEDC` (DESIGN §2.2)
- v4 `--seg-on` `#3A2E24` / `#F7EEDC` (DESIGN §2.2)
- Voile `rgba(13,10,8,.25)` derrière Ajouter et Modifier (DESIGN §2.2)
- Voile `rgba(13,10,8,.55)` derrière les autres feuilles (DESIGN §2.2)
- `THEME_COLOR` aux valeurs v4 (`#0D0A08` / `#F7EEDC`) (DESIGN §2.4)
- Préchargement de la police ((vite))
- v4 Valeur principale : 50 px mobile, 66 / 76 px tablette / desktop (DESIGN §3)
- v4 Valeur principale : −0,025em, `line-height: .92`, graisse 760 (DESIGN §3)
- Wordmark en-tête 20 px, 125, 760, −0,02em (DESIGN §3)
- Wordmark lancement 44 px (DESIGN §3, §8.1)
- Titre d'écran 24 px mobile, 30 px tablette / desktop, graisse 620, −0,015em (DESIGN §3)
- v4 Tête de lecture : colonne `--accent` d'une cellule, pixel 0,8, toutes les lignes, aujourd'hui seulement (DESIGN §4.4)
- Titre `Aujourd'hui` sous la date, 28 px (DESIGN §5.2)
- v4 Dock : filet de pixels en bord haut (pixel `--fut` 2 × 2 px tous les 6 px, `background-image` SVG) (DESIGN §5.2)
- Hauteur 540 px (contre 360 en §5.3) (DESIGN §5.4)
- v4 Colonne de barres de pixels 22 px (remplace les pastilles numérotées) (DESIGN §5.4 bis)
- v4 0–1 040 ms : 210 pixels dispersés se rassemblent en grain (Bayer, `#F7A928`) (DESIGN §8.1)
- 1 520–1 940 ms : fond espresso s'efface (DESIGN §8.1)
- 2 120–2 410 ms : pixels volants effacés ; fin à 2 420 ms ; réactif dès 1 700 ms (DESIGN §8.1)

### V4-4 — Mouvement v4 (2026-12-10)

Fait :
- **Vol et frisson** : les pixels du pictogramme touché volent vers la zone entre l'ancienne et la nouvelle courbe, puis le grain frissonne 900 ms et se fige ; seulement au toucher ou au clic ; un nouvel ajout ou « Annuler » arrête le vol.
- **Comprendre** : schéma « Comment ça agit » (110 ms par image, seulement feuille ouverte et page visible, fixe en mouvement réduit), colonne de barres des phases.
- **Lancement** : chronologie de DESIGN §8.1 (grain, mot, pixels vers la courbe, app par blocs, touchers dès 1 700 ms, fin à 2 420 ms) ; ne dépend jamais du chargement des données.
- **EFSA** : seconde ligne neutre dans le toast d'ajout rapide (décision d'Andréa).
- **Rien ne bouge au repos** : deux captures à 2 s d'écart identiques, à 390 et 1 440 px.
- **Demandes d'Andréa en cours d'étape** : glisser et déplacer une prise dans le futur (SPEC §6 corrigée) ; repères de prise de 28 px avec pictogramme de 16 px sur desktop (DESIGN §5 amendé).
- **Relectures** (autre fournisseur que l'auteur) : Annuler pendant le vol laissait voler les pixels ; le lancement attendait les données sans limite. Corrigés, avec un test chacun. Comprendre : aucun défaut.
- **Tests fragiles corrigés** : le frisson échantillonné avant les 150 ms de délai ; la visite rechargée avant la fin de l'écriture IndexedDB ; la carte de la visite mesurée avant d'être replacée.

Décisions et écarts :
- Clés v3 `learn.now`, `learn.phase.*`, `learn.halfLife` gardées : le catalogue v4 n'a pas d'équivalent et SPEC §7 exige ces textes.
- Deux chemins animés pour le schéma (deux couleurs), au lieu d'un seul.
- Montée des blocs en `ease-out` (DESIGN §8.1) ; le prototype utilise `cubic-bezier(.32,.72,0,1)`.
- Si IndexedDB ne répond jamais, l'écran reste vide après le lancement : défaut antérieur du chargement, hors de cette étape.

Vérifié : `pnpm test`, `pnpm lint`, `pnpm build`, `pnpm e2e` ; captures des agents à 320 et 390 px (vol, lancement), 4 tailles × 2 thèmes (Comprendre).

Non vérifié : vrais téléphones (vol au doigt, haptique, fluidité), Safari, 820 et 1 440 px pour le vol et le lancement.

### V4-3 — Identité v4 (2026-12-10)

Fait :
- **Peau** : Mona Sans variable auto-hébergée (latin et latin étendu, axes largeur et graisse vérifiés), préchargée ; 16 tokens × 2 thèmes, voiles en `13,10,8`, `theme-color` et manifest en espresso ; tailles de §3 (valeur, wordmark, titres) ; logo, icônes PWA et couleurs du lancement ; test des contrastes de §2.3 ; Instrument Sans retirée et refusée par le lint.
- **Grain** : `noise.ts` (valeurs de contrôle de V4.md §4) ; trame stochastique du graphique et du Suivi, poussière au-dessus de la courbe ; seuil fixe pour l'aperçu et les carrés du mois ; tête de lecture accent et étiquette « Maintenant », masquée par les autres bulles.
- **Dock** : filet de pixels et panache de grain, effacés sous le bandeau d'heure et sous un toast ; panache sous les cartes de la liste et de Coucher (décision d'Andréa : jamais de grain sous du texte).
- **Relectures** : 7 défauts trouvés et corrigés avec un test chacun (aperçu et carrés trop clairs en bas, panache sur la carte Coucher en tablette, lancement crème en clair, valeur à quatre chiffres hors de la carte de 360 à 383 px, point orphelin dans l'en-tête, masque du filet sans préfixe Safari) ; plus, vu sur les captures après fusion, la zone de Coucher coupée à 320 px (désormais sur deux lignes).

Décisions et écarts à confirmer :
- En-tête sous 375 px : titre sur deux lignes à 16 px, date et point masqués (le wordmark de 20 px de §3 ne laisse plus la place ; le prototype l'écrit en 13 px).
- Valeur principale à 34 px sous 360 px, et sous 384 px quand elle a quatre chiffres.
- DESIGN §2.3 annonce 2,1 pour `--fut` clair sur `--s1` : le calcul donne 2,6.
- Chiffres tabulaires de Mona Sans (`tabular-nums`, comme le prototype) : ils ont un dessin très « machine », à regarder.

Vérifié : `pnpm test` 346, `pnpm lint`, `pnpm build`, `pnpm e2e` 188 ; captures 320 clair, 390 sombre, 820 × 1180, Suivi semaine 390 clair, dock à toutes les tailles.

Non vérifié : comparaison pixel à pixel avec le prototype, rendu Safari et vrais téléphones, couverture mesurée à 100 %.

### V4-2 — Manques v3 (2026-12-10)

Fait :
- **Suivi** : statistiques pures et testées (`src/engine/stats.ts` : journée 06:00-06:00, caféine au coucher avec la veille, dernière boisson en heure d'horloge, moyennes sur les jours passés), feuille Semaine / Mois de 800 px, détail d'un jour, `Voir ce jour`, 4 tuiles, repère 400 mg, résumé pour lecteur d'écran, cibles de 44 px ; bouton à barres dans l'en-tête ; Journal → Suivi ; 7 barres v3 retirées.
- **Prise en main** : 5 étapes après le lancement, projecteur `clip-path` evenodd à travers lequel on touche, carte `dialog` au clavier (Échap, flèches, Tab), `tourDone`, relance depuis Réglages ; toasts en attente pendant la visite ; carte toujours entière à l'écran (paysage 568 × 320 compris).
- **Modifier** : 540 px, catégories et boissons d'Ajouter (composant partagé), le choix remplace boisson, nom et dose.
- **EFSA** : mention neutre au-delà de 200 mg par prise et 400 mg par jour dans Ajouter et Modifier, comptée sur le jour où tombe la prise.
- **Divers** : Comprendre commence par l'aperçu d'une boisson en cours d'ajout ; dépôt jamais après maintenant ; bandeau « données non conservées » sur échec d'écriture ; Nouveautés en anglais (`CHANGELOG.en.md`) ; liste vide traduite.
- **Relectures croisées** : 8 défauts trouvés et corrigés, chacun avec un test qui échoue sans la correction.

Décisions prises en route (à confirmer) :
- 320 × 568 : le texte de la carte de visite défile dans la carte ; Passer et la navigation restent fixes.
- Desktop : la carte de visite se place à côté du panneau d'ajout quand ni dessus ni dessous ne tiennent ; en dernier recours (paysage bas), elle mord sur la zone éclairée.
- ≤ 359 px : titre de l'en-tête sur deux lignes à 16 px, wordmark, logo et date masqués, pour faire tenir les 4 ronds de 44 px.
- `sheet.backShort.stats` n'est jamais affiché (pas de feuille au-dessus de Suivi).

Vérifié : `pnpm test` 307 tests, `pnpm lint`, `pnpm build`, `pnpm e2e` 151 tests ; captures regardées : Suivi semaine et mois (320, 390, clair, sombre), en-tête 320 avec le titre le plus long, visite (paysage, étape 2 après ajout), accueil 320.

Reste ouvert : mention EFSA après un ajout rapide (place à décider) ; grain stochastique du Suivi (V4-3).

## Contradictions des docs : à trancher

Déjà tranchées par le prototype v4, je les applique sauf avis contraire :

- Titre `Aujourd'hui` : 24 / 30 px en 620 (DESIGN §3, prototype), et non 28 px (DESIGN §5.2).
- Modifier : 540 px (DESIGN §5.4, prototype `H.edit`), et non 360 px (DESIGN §5.3).
- `Maintenant` / `Fermer` dans la légende : pastille de 24 px (DESIGN §5.5, prototype), et non lien souligné (DESIGN §5.2).

Il me faut ta décision sur les points suivants :

1. **× du toast de mise à jour** : 36 × 44 px (DESIGN §5.4) ou 44 px minimum (SPEC §14, CLAUDE.md) ? Je propose 44 × 44.
2. **Voile de la prise en main** `rgba(17,17,15,.66)` (DESIGN §5.2 bis et prototype, base v3) contre les voiles v4 en `13,10,8`. Je propose `rgba(13,10,8,.66)`.
3. **Mouvement réduit** : DESIGN §8 « coupe toutes les transitions », mais DESIGN §5.4 dit que seul le fondu reste pour les toasts. Je propose de garder les fondus d'`opacity` et de couper les déplacements.
4. **Règles de §8 face aux animations v4** : « transform, opacity, clip-path seulement » et « pas de `@keyframes` », alors que le vol, le frisson et le schéma écrivent un attribut `d` par image et que le lancement suit une chronologie. Je propose d'écrire ces exceptions dans DESIGN §8.
5. **Prises récentes** : « les 2 dernières » (SPEC §5) contre 1 à 4 selon la hauteur (code v3). Garder l'adaptatif ?
6. **`theme-color`** : « une balise par thème » (DESIGN §2.4) ne marche pas quand le thème est forcé dans Réglages. Je propose de garder la balise réécrite par script (choix v3) et de corriger le doc.
7. **Graduations** « tous les 100 mg » (DESIGN §4.3) contre le pas adaptatif v3 (200, 500 ou 1 000 mg quand la place manque, `dither.ts:70-74`). Garder ?
8. **Repère 400 mg dans le Suivi** (trait et légende « 400 mg et plus ») contre SCIENCE §5, où 400 mg « n'apparaît que sous forme de mention ». SPEC et DESIGN le demandent explicitement : je le fais, et je propose de préciser SCIENCE §5.
9. **Changelog anglais** : `CHANGELOG.en.md` ou clés i18n (SPEC §9.5 laisse le choix) ? Aujourd'hui, la feuille Nouveautés est en français seulement.
10. **Docs à corriger, sans effet sur le code** : SPEC §12 (« 305 » → 309) ; en-tête de SPEC (« page v3 · Natif fait foi ») ; SCIENCE §7 (`beverages.json` et `references.json` avec `name: {fr, en}`, alors que le code utilise un catalogue TS et i18n) ; l'accent réservé « aux actions et à Maintenant » (DESIGN §0.8) alors que la phase en cours est aussi en accent (DESIGN §5.4 bis).

## Hors périmètre v4 (non audité en écart)

- Boissons personnalisées (SCIENCE §7, v1.1) : 6 exigences, toutes absentes, ce qui est attendu.
- Variante « Strict » des rayons : option du canevas.
- Fusion à l'import (v1.1).

## À vérifier sur un vrai téléphone

- Bouton retour Android en PWA installée : dépile, ferme, ne quitte pas l'app.
- Glisser-déposer au doigt depuis le dock et depuis Ajouter (iOS Safari installé, Android Chrome) ; appui long de 550 ms sans menu natif.
- Glisser une feuille, un repère, un toast : fluidité, seuils de 25 % et de 0,6 px/ms, résistance du toast vers le haut.
- Pixels qui volent (V4-4) : alignement des pixels de départ sur le pictogramme, fluidité ; frisson qui se fige.
- Haptique `navigator.vibrate(8)` : Android seulement (iOS ne vibre pas).
- `100dvh`, zones sûres, pas d'effet élastique derrière les feuilles, zéro scroll avec la barre d'adresse.
- Installation et hors ligne sur iOS, Android et desktop ; mise à jour réelle (Recharger, Plus tard, puis relancement à froid).
- VoiceOver et TalkBack : toasts annoncés, focus rendu, résumé de la courbe.
- Contrastes et lisibilité du grain en vrai (OLED, faible luminosité) ; Mona Sans élargie à 50 px sur 320 px.

## Détail

### SPEC §15 (critères d'acceptation), CLAUDE.md, SCIENCE

Seules les lignes de SPEC §15 qui ne sont pas `fait` figurent dans la liste des écarts ci-dessus ; le tableau complet suit.

| Exigence | Source | État | Preuve | Action |
|---|---|---|---|---|
| Le scénario donne 99 mg à 14:20 | SPEC §15 | fait | src/engine/series.test.ts:25,32 |  |
| Le scénario donne 30 mg au coucher | SPEC §15 | fait | src/engine/series.test.ts:26,32 |  |
| Un double à 16:00 donne 77 mg au coucher | SPEC §15 | fait | src/engine/series.test.ts:21,30,32 |  |
| Un toucher sur un raccourci ajoute une prise | SPEC §15 | fait | src/screen/Dock.tsx:84-86 ; src/state/useAddDrink.ts:21 |  |
| Un ajout reste annulable 5 s | SPEC §15 | fait | src/state/useAddDrink.ts:31-34 ; e2e/screen.spec.ts:29,42 |  |
| Dix ajouts rapides de la même boisson produisent un toast ×10 | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Annuler le toast ×10 supprime les dix prises | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Trois ajouts rapides empilent trois toasts | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| La pile de toasts se déplie | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Annuler chaque toast ne retire que les prises de ce toast | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Un glissement vers le bas ferme un toast | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Les minuteurs sont suspendus quand la pile est dépliée | SPEC §15 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| L’heure choisie reste visible pendant tout l’ajout | SPEC §15 | fait | src/screen/Dock.tsx:36-43 ; src/screen/ChartCard.tsx:177-180 ; e2e/add.spec.ts:70 |  |
| v4 — La tête de lecture est positionnée à maintenant | SPEC §15 | fait | src/state/dayModel.ts:53 ; src/chart/DitherChart.tsx:56 |  |
| v4 — La tête de lecture est une colonne de pixels accent | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — La tête de lecture porte une étiquette accent Maintenant | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — Une autre bulle masque l’étiquette Maintenant sans retirer la colonne | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — Mona Sans variable est auto-hébergée | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 — wdth 125 est réservé à la valeur principale et au wordmark | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 — Les tailles suivent DESIGN §3 | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` ; valeur à 34 px avec quatre chiffres sous 384 px, et sous 360 px | Repli à valider. |
| v4 — Tokens sombres de DESIGN §2.2 | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 — Tokens clairs de DESIGN §2.2 | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 — Contrastes de DESIGN §2.3 vérifiés par un test | SPEC §15 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 — Le graphique utilise noise.ts testé | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — Le suivi utilise le grain stochastique | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — Un même état donne les mêmes pixels | SPEC §15 | fait | src/chart/dither.test.ts:61 : test déterministe ; src/chart/dither.ts:29-38 |  |
| v4 — Aucun damier régulier dans le graphique | SPEC §15 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 — Les pixels du raccourci volent jusqu’à la courbe au toucher | SPEC §15 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Le vol dure environ 500 ms | SPEC §15 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Le grain frissonne puis se fige après le vol | SPEC §15 ; DESIGN §4.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Aucun vol au clavier | SPEC §15 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Aucun vol en mouvement réduit | SPEC §15 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Un panache tramé surmonte le dock | SPEC §15 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 — Le dock possède un filet de pixels | SPEC §15 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 — Le panache et le filet s’effacent sous un toast | SPEC §15 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 — Le panache et le filet s’effacent sous le bandeau d’heure | SPEC §15 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| Aucune trame sous le texte | SPEC §15 ; CLAUDE règles | partiel | src/chart/DitherChart.tsx:70-72 superpose les graduations au SVG ; src/screen/ChartCard.tsx:177-186 superpose les bulles sans exclusion dans ditherPath | Vérifier les intersections et découper la trame sous les textes. |
| Aucun fond tramé | SPEC §15 ; CLAUDE règles | fait | src/styles/base.css:9 ; src/screen/Screen.css:1-9 ; src/screen/Launch.css:9 : fonds unis |  |
| v4 — Comprendre contient un schéma animé | SPEC §15 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 — Le schéma ne s’anime que feuille ouverte | SPEC §15 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 — Le schéma reste fixe en mouvement réduit | SPEC §15 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 — Comprendre affiche la colonne des phases v4 | SPEC §15 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 — Rien ne bouge au repos | SPEC §15 ; CLAUDE règles | fait | `e2e/repos.spec.ts` (390 et 1440 px, après un ajout) |  |
| v4 — Test Playwright de deux captures identiques à 2 s d’écart | SPEC §15 | fait | `e2e/repos.spec.ts` (390 et 1440 px, après un ajout) |  |
| v4 — Prise en main de cinq étapes | SPEC §15 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Passer accessible à tout moment de la visite | SPEC §15 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — La visite se relance depuis Réglages | SPEC §15 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Aucun masque de visite hors de la visite | SPEC §15 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Suivi de la semaine | SPEC §15 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 — Suivi du mois | SPEC §15 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 — Le suivi ouvre le détail d’un jour | SPEC §15 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 — Voir ce jour ouvre le jour choisi | SPEC §15 | absent | rg 'stats\.' src --glob '!*.json' : aucun résultat | Brancher Voir ce jour à la navigation de journée. |
| v4 — Les moyennes du suivi sont recalculées par le moteur | SPEC §15 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 — Modifier propose des préréglages de boissons | SPEC §15 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| v4 — Le préréglage remplace la boisson | SPEC §15 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| v4 — Le préréglage remplace le nom | SPEC §15 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| v4 — Le préréglage remplace la dose | SPEC §15 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| v4 — La quantité se règle par pas de 10 mg | SPEC §15 | fait | `EditSheet.tsx` ; `e2e/intakes.spec.ts` |  |
| Le grain de lancement se défait et rejoint la courbe | SPEC §15 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| L’app entre par blocs pendant le lancement | SPEC §15 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| Le lancement dure au plus 2,5 s | SPEC §15 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| Le lancement respecte le mouvement réduit | SPEC §15 | fait | src/screen/Launch.tsx:18 ; src/styles/base.css:26-32 ; e2e/formats.spec.ts:73-87 |  |
| Le glisser-déposer fonctionne au doigt sur iOS | SPEC §15 | partiel | src/screen/Dock.tsx:58-81 ; e2e/add.spec.ts:139 ; playwright.config.ts:9 : Chrome seulement | Vérifier les gestes sur iPhone réel. |
| Le glisser-déposer fonctionne au doigt sur Android | SPEC §15 | partiel | src/screen/Dock.tsx:58-81 ; playwright.config.ts:9 : aucun appareil Android | Vérifier les gestes sur Android réel. |
| Une prise se sélectionne sans clavier | SPEC §15 | fait | e2e/intakes.spec.ts:34 : sélection au toucher |  |
| Une prise se déplace sans clavier | SPEC §15 | fait | e2e/intakes.spec.ts:60 : déplacement par glissement |  |
| Une prise se modifie sans clavier | SPEC §15 | fait | `EditSheet.tsx` (− / +), heure par pas ; `e2e/intakes.spec.ts` |  |
| Une prise se supprime sans clavier | SPEC §15 | fait | src/screen/ChartCard.tsx:113 ; src/sheets/EditSheet.tsx:38 ; e2e/intakes.spec.ts:115-137 |  |
| Les feuilles se ferment en glissant | SPEC §15 | partiel | src/sheets/SheetHost.tsx:104-136 ; e2e/sheets.spec.ts:56 ; ligne 105 désactive aussi le geste en mouvement réduit | Conserver le geste direct en mouvement réduit et vérifier sur téléphone. |
| Retour ramène à la feuille précédente | SPEC §15 | fait | src/sheets/SheetHost.tsx:163-168 ; e2e/content.spec.ts:68 |  |
| Retour Android installé ferme la feuille sans quitter l’app | SPEC §15 | partiel | src/sheets/useSheetHistory.ts:17-29,50-60 ; src/sheets/useSheetHistory.test.ts:19 | Vérifier le bouton système sur Android installé. |
| Les feuilles rendent le focus à l’origine | SPEC §15 | fait | src/sheets/SheetHost.tsx:51-58 ; e2e/sheets.spec.ts:24 |  |
| Les feuilles tiennent dans 320 × 568 | SPEC §15 | fait | src/sheets/SheetHost.css:42 ; e2e/content.spec.ts:187 : matrice des feuilles ; e2e/sheets.spec.ts:85 |  |
| La page derrière ne subit pas d’effet élastique | SPEC §15 | partiel | src/styles/base.css:16 ; src/sheets/SheetHost.css:151-152 | Valider l’overscroll réel sur iOS et Android. |
| Export puis import restitue les données identiques | SPEC §15 | fait | src/storage/transfer.test.ts:23-27 ; e2e/content.spec.ts:128-161 |  |
| L’import invalide ne modifie rien | SPEC §15 | fait | src/storage/transfer.test.ts:37-56 ; e2e/content.spec.ts:136-141 |  |
| Le toast de mise à jour affiche le numéro | SPEC §15 | partiel | src/screen/UpdatePrompt.tsx:49-53,77-80 : numéro sinon texte générique ; e2e/content.spec.ts:303 | Garantir le numéro du worker pour les nouvelles versions v4. |
| Recharger active la version en attente | SPEC §15 | fait | src/screen/UpdatePrompt.tsx:54-59,83 ; e2e/content.spec.ts:321-325 |  |
| Nouveautés ouvre le changelog depuis le toast | SPEC §15 | fait | src/screen/UpdatePrompt.tsx:86 ; e2e/content.spec.ts:305-309 |  |
| × reporte la mise à jour | SPEC §15 | fait | e2e/content.spec.ts:313-318 : Plus tard masque le toast et conserve la mise à jour |  |
| Le build génère changelog.json depuis CHANGELOG.md | SPEC §15 | fait | package.json:9 ; scripts/changelog.ts:52-65 |  |
| Nouveautés affiche changelog.json | SPEC §15 | fait | src/sheets/NewsSheet.tsx:2,25,45-67 ; e2e/content.spec.ts:175 |  |
| FR et EN possèdent les mêmes clés | SPEC §15 | fait | src/i18n/i18n.test.ts:13-15 ; .github/workflows/ci.yml:32-33 |  |
| FR et EN sont complets pour les textes utilisés | SPEC §15 | partiel | src/i18n/i18n.test.ts:25-28 compile tous les messages ; contrôle statique Python des appels littéraux t dans src/**/*.tsx : aucune clé manquante ; appels dynamiques non exhaustivement résolus | Valider aussi les clés dynamiques lors des parcours FR et EN. |
| Mentions légales remplies sans à compléter | SPEC §15 | partiel | src/sheets/LegalSheet.tsx:32,39,41,48-49,63,81 : todo à l’écran ; src/i18n/fr.json : legal.todo | Données à fournir par Andréa (HANDOFF §5), pas un défaut de code. |
| Zéro scroll sur toutes les tailles de SPEC §13 | SPEC §15 | partiel | e2e/screen.spec.ts:99-121 couvre les huit tailles mais lit .dock sans garde même sur desktop ; e2e/formats.spec.ts:13-40 couvre le desktop | Corriger la recette multi-formats et l’exécuter sur les huit tailles. |
| Aucun gradient CSS | SPEC §15 | fait | rg -n 'gradient' src index.html --glob '!*.test.ts' : aucun résultat ; scripts/check-forbidden.ts:9 |  |
| Aucune police monospace | SPEC §15 | fait | rg -n 'monospace' src index.html --glob '!*.test.ts' : aucun résultat ; scripts/check-forbidden.ts:12 |  |
| Aucun text-transform uppercase | SPEC §15 | fait | rg -n 'text-transform\s*:\s*uppercase' src index.html --glob '!*.test.ts' : aucun résultat ; scripts/check-forbidden.ts:13 |  |
| La CI vérifie les interdits CSS | SPEC §15 | fait | package.json:13 ; .github/workflows/ci.yml:29-31 ; scripts/check-forbidden.ts:8-13,32 |  |
| Le nom dose reste en minuscules | SPEC §15 | fait | src/i18n/fr.json:2 ; index.html:10-11,20 ; vite.config.ts:19-20 |  |
| Le nom dose ne porte pas de point final | SPEC §15 | fait | src/i18n/fr.json:2 ; index.html:20 ; src/screen/Launch.tsx:34 |  |
| L’app fonctionne hors ligne après une première visite | SPEC §15 | partiel | `vite.config.ts:36-40` (précache) ; `e2e/pwa.spec.ts:40` ; polices et icônes présentes dans `public/` | Recette hors ligne sur appareil réel. |
| L’app s’installe sur iOS | SPEC §15 | partiel | `index.html:11-18` ; `vite.config.ts:18-34` ; icônes PNG présentes dans `public/` | Vérifier l’installation sur appareil réel. |
| L’app s’installe sur Android | SPEC §15 | partiel | `index.html:11-18` ; `vite.config.ts:18-34` ; icônes PNG présentes dans `public/` | Vérifier l’installation sur appareil réel. |
| L’app s’installe sur desktop | SPEC §15 | partiel | `index.html:11-18` ; `vite.config.ts:18-34` ; icônes PNG présentes dans `public/` | Vérifier l’installation sur appareil réel. |
| Lighthouse valide PWA | SPEC §15 | absent | rg -i 'lighthouse' package.json scripts .github e2e : aucun résultat | Produire et conserver la mesure sur le build de production. |
| Lighthouse accessibilité atteint 95 | SPEC §15 | absent | rg -i 'lighthouse\\|axe-core' package.json scripts .github e2e : aucun résultat | Mesurer l’accessibilité et corriger jusqu’au score requis. |
| Vite pour le build et le dev | CLAUDE stack | fait | vite.config.ts:2 ; package.json:8-9 |  |
| React pour l’interface | CLAUDE stack | fait | vite.config.ts:3,13 ; src/screen/Dock.tsx:1,24 |  |
| TypeScript strict | CLAUDE stack | fait | tsconfig.json:8-11 |  |
| pnpm est le gestionnaire | CLAUDE stack | fait | package.json : packageManager pnpm@12.26.0 ; .github/workflows/ci.yml:21,26 |  |
| PWA en mode prompt | CLAUDE stack | fait | vite.config.ts:14-16 |  |
| CSS pur avec variables CSS | CLAUDE stack | fait | src/styles/tokens.css:2-68 ; src/styles/base.css:9-13 |  |
| Aucune bibliothèque de styles | CLAUDE stack | fait | package.json : dependencies et devDependencies sans bibliothèque de styles |  |
| Aucune bibliothèque de composants | CLAUDE stack | fait | package.json : React seul pour les composants ; src/sheets/ui/Group.tsx |  |
| IndexedDB via idb-keyval | CLAUDE stack | fait | src/storage/repository.ts:1,13,22 |  |
| Aucune autre dépendance de données | CLAUDE stack | fait | package.json : idb-keyval seul stockage déclaré |  |
| Vitest couvre le moteur | CLAUDE stack | fait | src/engine/model.test.ts:11-78 ; src/engine/daily.test.ts:12-83 ; src/engine/series.test.ts:23-58 |  |
| Vitest couvre la trame | CLAUDE stack | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Vitest couvre l’i18n | CLAUDE stack | fait | src/i18n/i18n.test.ts:12-29 |  |
| Vitest couvre le stockage | CLAUDE stack | fait | src/storage/transfer.test.ts:22-56 ; src/storage/repository.test.ts ; src/storage/migrations.test.ts |  |
| Playwright couvre le zéro scroll | CLAUDE stack | fait | e2e/formats.spec.ts:14-21 ; e2e/screen.spec.ts:104-119 |  |
| Playwright couvre les feuilles | CLAUDE stack | fait | e2e/sheets.spec.ts:16,24,38,56 |  |
| Playwright couvre les gestes | CLAUDE stack | fait | e2e/add.spec.ts:139 ; e2e/intakes.spec.ts:60 ; e2e/sheets.spec.ts:56 |  |
| v4 — Police Mona Sans à axes largeur et graisse en woff2 | CLAUDE stack | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Jamais de Google Fonts à l’exécution | CLAUDE stack | fait | rg 'fonts.googleapis\\|fonts.gstatic' index.html src : aucun résultat ; src/styles/fonts.css:8,18 : chemins locaux |  |
| Aucune ombre | CLAUDE règles | fait | rg 'box-shadow\\|text-shadow\\|drop-shadow' src index.html --glob '!*.test.ts' : aucun résultat ; scripts/check-forbidden.ts:10 |  |
| Aucun flou | CLAUDE règles | fait | rg 'blur\(\\|backdrop-filter' src index.html --glob '!*.test.ts' : aucun résultat ; scripts/check-forbidden.ts:11 |  |
| Les interdits sont contrôlés en CI | CLAUDE règles | fait | .github/workflows/ci.yml:29-31 ; scripts/check-forbidden.ts:8-13 |  |
| Seules les feuilles défilent | CLAUDE règles | fait | src/screen/Screen.css:2-3 ; src/sheets/SheetHost.css:151-152 |  |
| v4 — Grain stochastique du panache du dock | CLAUDE règles | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 — Grain stochastique du schéma Comprendre | CLAUDE règles | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Bayer 4×4 pour le logo | CLAUDE règles | fait | src/brand/bean.ts:54 : seuil BAYER4[y % 4][x % 4] |  |
| Pictogrammes en pixels maison | CLAUDE règles | fait | src/brand/pictograms.json ; src/screen/Dock.tsx:89 ; src/data/data.test.ts:9-16 |  |
| Le reste de l’interface utilise des aplats | CLAUDE règles | fait | src/styles/base.css:9 ; src/screen/Launch.css:9 ; src/styles/tokens.css:6-24 |  |
| Les animations répondent à un événement | CLAUDE règles | partiel | src/screen/Launch.css:13-18 ; src/screen/Dock.css:66 ; src/chart/useAnimatedValues.ts:17-32 | Compléter par la recette de repos v4. |
| Toutes les animations respectent prefers-reduced-motion | CLAUDE règles | fait | src/styles/base.css:26-39 ; src/chart/useAnimatedValues.ts:4,20,34 ; e2e/formats.spec.ts:73-87 |  |
| L’information n’est jamais portée uniquement par la couleur | CLAUDE règles | partiel | src/chart/DitherChart.tsx:41-43 : densités et pointillés ; src/i18n/fr.json:40-41 : zones textuelles | Vérifier toutes les sélections et futurs composants v4. |
| Cibles interactives d’au moins 44 px | CLAUDE règles | partiel | src/styles/tokens.css:53 ; src/chart/Marks.css:2 ; src/chart/Explore.css:71-72 ; pas de test global des cibles | Mesurer les cibles de toutes les feuilles et des vues v4. |
| WCAG 2.2 AA | CLAUDE règles | partiel | src/sheets/SheetHost.tsx:59-61,79-95,151 ; e2e/sheets.spec.ts:16,38 ; test de contrastes absent | Compléter l’audit AA et ses contrôles de contraste et de cibles. |
| Chaque valeur du modèle est dite estimée | CLAUDE règles | partiel | src/screen/ChartCard.tsx:66-78 ; src/i18n/fr.json:22-25 ; src/screen/ChartCard.tsx:185 ; src/i18n/fr.json:32 : bulle delta sans « estimé » ni ≈ | Vérifier toutes les bulles et textes de résultats selon le vocabulaire imposé. |
| Repères EFSA présentés comme seuils, jamais comme objectifs | CLAUDE règles | fait | src/i18n/fr.json:186,254 ; src/sheets/LearnSheet.tsx:58 |  |
| Aucune phrase assemblée par morceaux | CLAUDE règles | partiel | src/state/useAddDrink.ts:28 utilise ICU ; src/i18n/format.ts:34 assemble la valeur et l’unité ; src/screen/Dock.tsx:91 assemble +mg et unité | Centraliser les messages de valeur complets dans les catalogues si l’interdiction inclut ces libellés. |
| Tous les textes passent par t avec paramètres ICU | CLAUDE règles | partiel | src/sheets/LegalSheet.tsx:62,73 : AGPL et Instrument Sans littéraux ; src/screen/ChartCard.tsx:68,107 : préfixe ≈ hors catalogue | Clarifier les exceptions pour noms propres et symboles, puis éliminer les assemblages restants. |
| Aucune bibliothèque d’icônes | CLAUDE règles | fait | package.json : aucune dépendance d’icônes ; src/screen/Dock.tsx:7 importe les SVG maison |  |
| Aucun emoji dans l’interface | CLAUDE règles | fait | src/ui/icons.tsx : SVG maison ; src/screen/Dock.tsx:89 : Pictogram ; src/sheets/JournalSheet.tsx:36 : coche textuelle |  |
| Code en anglais | CLAUDE code | fait | src/engine/model.ts:19-47 ; src/sheets/EditSheet.tsx:10-18 ; src/data/beverages.ts:12-28 |  |
| Commentaires rares, brefs, en français | CLAUDE code | fait | src/engine/model.ts:7,18,33 ; src/engine/daily.ts:3-4 ; src/chart/useAnimatedValues.ts:6-9 |  |
| Le moteur est pur sans DOM ni React | CLAUDE code | fait | src/engine/model.ts:1-48 ; src/engine/daily.ts:1-35 ; src/engine/series.ts:1-44 ; rg 'document\\|window\\|React\\|Date.now\\|Math.random' src/engine : aucun résultat |  |
| dither.ts est pur sans DOM ni React | CLAUDE code | fait | src/chart/dither.ts:1-38 ; rg 'document\\|window\\|React\\|Date.now\\|Math.random' src/chart/dither.ts : aucun résultat |  |
| v4 — noise.ts est pur sans DOM ni React | CLAUDE code | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Le moteur est testé à 100 % | CLAUDE code | partiel | src/engine/model.test.ts:11-78 ; rg 'coverage\\|threshold' vite.config.ts package.json .github : aucun résultat | Mesurer et imposer 100 % de couverture du moteur. |
| dither.ts est testé à 100 % | CLAUDE code | partiel | src/chart/dither.test.ts:19-85 ; aucune configuration coverage dans vite.config.ts:45 | Mesurer et imposer 100 % de couverture de dither.ts. |
| v4 — noise.ts est testé à 100 % | CLAUDE code | partiel | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` ; toutes les branches testées | Couverture non mesurée : pas de @vitest/coverage-v8. |
| v4 — Le vol des pixels vit dans son propre composant | CLAUDE code | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Le frisson vit dans son propre composant | CLAUDE code | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 — Le schéma animé vit dans son propre composant | CLAUDE code | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Les animations image par image écrivent un attribut d | CLAUDE code | fait | `DitherChart.tsx` (rAF, attribut `d` par ref) ; `e2e/intakes.spec.ts` « 0 mutation de d dans un même pas » |  |
| Les animations ne rendent pas l’écran entier à chaque image | CLAUDE code | fait | `DitherChart.tsx`, `ChartCard.tsx` : écriture par ref, aucun rendu React par image |  |
| Chaque requestAnimationFrame est nettoyé | CLAUDE code | fait | src/chart/useAnimatedValues.ts:23-31 : cancelAnimationFrame au nettoyage |  |
| Chaque minuteur est nettoyé | CLAUDE code | fait | `Dock.tsx` : minuteur d’appui long nettoyé au démontage ; toasts : minuteurs du store, pauses levées au démontage (`Toaster.tsx`) |  |
| Chaque écouteur est nettoyé | CLAUDE code | fait | src/sheets/SheetHost.tsx:94-95 ; src/sheets/useSheetHistory.ts:54-55 |  |
| Les composants restent petits | CLAUDE code | partiel | src/screen/ChartCard.tsx:34-196 et src/sheets/SheetHost.tsx:30-195 regroupent plusieurs responsabilités ; critère sans seuil chiffré | Garder les nouveaux effets v4 isolés sans refonte hors périmètre. |
| Un fichier CSS par composant | CLAUDE code | partiel | src/screen/ChartCard.tsx:21 ; src/screen/Dock.tsx:8 ; src/ui/icons.tsx sans CSS dédié ; plusieurs exports dans Group.tsx | Clarifier la granularité attendue pour les composants utilitaires partageant un CSS. |
| Tokens centralisés dans src/styles/tokens.css | CLAUDE code | fait | src/styles/tokens.css:2-68 ; src/styles/base.css:9-13 |  |
| Les animations suivent les valeurs de DESIGN §8 | CLAUDE code | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` |  |
| CHANGELOG est mis à jour à chaque version | CLAUDE code | partiel | CHANGELOG.md:13-25 : Unreleased vide, version 1.0.0 sans date réelle ; package.json : 1.0.0 | Renseigner la version publiée et ses changements au moment de la release. |
| Nouveau s’affiche dans Nouveautés | CLAUDE code | fait | scripts/changelog.ts:14 ; src/sheets/NewsSheet.tsx:11,57-67 |  |
| Amélioré s’affiche dans Nouveautés | CLAUDE code | fait | scripts/changelog.ts:16 ; src/sheets/NewsSheet.tsx:11,57-67 |  |
| Corrigé s’affiche dans Nouveautés | CLAUDE code | fait | scripts/changelog.ts:18 ; src/sheets/NewsSheet.tsx:11,57-67 |  |
| Les entrées s’adressent à la personne au tutoiement | CLAUDE code | partiel | CHANGELOG.md:7-9 impose la règle ; entrées nominales à CHANGELOG.md:19-21 | Appliquer le tutoiement aux futures entrées utilisateur. |
| Une phrase par entrée de changelog | CLAUDE code | fait | CHANGELOG.md:19-21,25 |  |
| Le technique reste dans Interne et hors de l’app | CLAUDE code | fait | CHANGELOG.md:23-25 ; scripts/changelog.ts:11-20 filtre Interne |  |
| pnpm dev démarre Vite | CLAUDE commandes | fait | package.json:8 |  |
| pnpm test lance Vitest | CLAUDE commandes | fait | package.json:11 |  |
| pnpm e2e lance Playwright | CLAUDE commandes | fait | package.json:18 |  |
| pnpm lint lance ESLint | CLAUDE commandes | fait | package.json:13 |  |
| pnpm lint lance les greps interdits | CLAUDE commandes | fait | package.json:13 ; scripts/check-forbidden.ts:31-37 |  |
| pnpm build produit une PWA | CLAUDE commandes | fait | package.json:9 ; vite.config.ts:14-42 |  |
| pnpm build génère les icônes depuis bean.ts | CLAUDE commandes | fait | `package.json` build : `generate-icons.ts --check` |  |
| Le grep détecte gradient | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:9 ; scripts/check-forbidden.test.ts:6 |  |
| Le grep détecte les ombres box/text/drop | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:10 |  |
| Le grep détecte blur et backdrop-filter | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:11 |  |
| Le grep détecte monospace et ui-monospace | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:12 |  |
| Le grep détecte uppercase CSS et React | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:13 ; scripts/check-forbidden.test.ts:10-11 |  |
| Les interdits couvrent le code UI et index.html | CLAUDE règles ; scripts/check-forbidden.ts | fait | scripts/check-forbidden.ts:16-22,32 : css, ts, tsx et html sous src, tests exclus, plus index.html |  |
| La CI impose typecheck | CLAUDE commandes ; CI | fait | .github/workflows/ci.yml:27-28 |  |
| La CI impose lint et règles absolues | CLAUDE règles ; CI | fait | .github/workflows/ci.yml:29-31 |  |
| La CI impose la parité ICU FR/EN | CLAUDE stack ; CI | fait | .github/workflows/ci.yml:32-33 |  |
| La CI vérifie les icônes | CLAUDE commandes ; CI | fait | .github/workflows/ci.yml:34-35 ; scripts/generate-icons.ts:45-53 |  |
| La CI vérifie le changelog généré | CLAUDE code ; CI | fait | .github/workflows/ci.yml:36-37 ; scripts/changelog.ts:58-63 |  |
| La CI impose les tests Vitest | CLAUDE stack ; CI | fait | .github/workflows/ci.yml:38-39 |  |
| La CI impose le build | CLAUDE commandes ; CI | fait | .github/workflows/ci.yml:40-41 |  |
| La CI impose les E2E | CLAUDE stack ; CI | fait | .github/workflows/ci.yml:43-44 |  |
| Stockage des temps en epoch ms | SCIENCE §3.4 | fait | src/engine/types.ts:7 ; src/state/useAddDrink.ts:20-21 |  |
| Conversion des durées en heures dans la formule | SCIENCE §3.4 | fait | src/engine/model.ts:3,21 |  |
| Journée dose locale de 06:00 à 06:00 J+1 | SCIENCE §3.4 | fait | src/engine/daily.ts:5-14,27-30 ; src/engine/daily.test.ts:13-19,39-47 |  |
| Fenêtre graphique de 06:00 à 02:00 | SCIENCE §3.4 | fait | src/engine/daily.ts:17-18 ; src/engine/daily.test.ts:27-28 |  |
| Jours de changement d’heure de 23 h ou 25 h calculés avec Date | SCIENCE §3.4 | fait | src/engine/daily.ts:5-6 ; src/engine/daily.test.ts:58-81 |  |
| Minuit ne réinitialise pas Q | SCIENCE §3.4 | fait | src/engine/model.ts:19-27 ; src/engine/daily.test.ts:50-54 |  |
| Historique sommé jusqu’à dix demi-vies | SCIENCE §3.4 | fait | src/engine/model.ts:22,27 ; src/engine/model.test.ts:47-50 |  |
| Horizon de 70 h pour t½ 7 h | SCIENCE §3.4 | fait | src/engine/model.ts:22 ; src/engine/model.test.ts:47-50 inclut halfLifeH=7 |  |
| Q évalué analytiquement à chaque colonne, sans intégration | SCIENCE §3.4 | fait | src/engine/series.ts:15-17 ; src/engine/model.ts:8-11,25-27 |  |
| Affichage arrondi au mg entier | SCIENCE §3.4 | fait | src/i18n/format.ts:28-29 |  |
| Affichage inférieur à 1 mg sous la forme < 1 | SCIENCE §3.4 | fait | src/i18n/format.ts:29 |  |
| Aucune décimale dans les valeurs affichées du modèle | SCIENCE §3.4 | fait | src/i18n/format.ts:28-34 ; src/screen/ChartCard.tsx:68,75,78,185 |  |
| Tendance calculée analytiquement ou sur 3 min | SCIENCE §3.4 | fait | src/engine/model.ts:33-38 |  |
| Q < 1 mg donne rest | SCIENCE §3.4 | fait | src/engine/model.ts:31 ; src/engine/model.test.ts:63-66 |  |
| Pente > +0,5 mg/h donne rising | SCIENCE §3.4 | fait | src/engine/model.ts:39 ; src/engine/model.test.ts:68-70 |  |
| Pente < −0,5 mg/h donne falling | SCIENCE §3.4 | fait | src/engine/model.ts:40 ; src/engine/model.test.ts:68-70 |  |
| Les autres cas donnent stable | SCIENCE §3.4 | fait | src/engine/model.ts:41 ; src/engine/model.test.ts:72-73 |  |
| API amountAt(intakes, t, params) renvoie Q | SCIENCE §3.5 | fait | src/engine/model.ts:25-27 |  |
| API trendAt renvoie rest/rising/stable/falling | SCIENCE §3.5 | fait | src/engine/model.ts:30-41 ; src/engine/types.ts:14 |  |
| API series(intakes, from, to, steps, params) | SCIENCE §3.5 | fait | src/engine/series.ts:8-18 |  |
| API residualAt calcule le résidu au coucher | SCIENCE §3.5 | fait | src/engine/series.ts:21-22 |  |
| API simulate renvoie without, with, delta | SCIENCE §3.5 | fait | src/engine/series.ts:26-40 |  |
| API simulate renvoie les deux séries | SCIENCE §3.5 | fait | src/engine/series.ts:41-42 ; src/engine/series.test.ts:52-57 |  |
| API peakOf renvoie tMaxH et amount | SCIENCE §3.5 | fait | src/engine/model.ts:44-47 |  |
| API dailyIntake somme les mg bus dans [06:00 ; 06:00 J+1) | SCIENCE §3.5 | fait | src/engine/daily.ts:27-30 ; src/engine/daily.test.ts:39-47 |  |
| tMax utilise ln(ka/ke)/(ka−ke) | SCIENCE §3.5 | fait | src/engine/model.ts:14-15 |  |
| Valeurs de contrôle avec ka=4 et t½=5 h | SCIENCE §4 | fait | src/engine/types.ts:17 ; src/engine/model.test.ts:6,11 |  |
| Tolérance des valeurs tabulées ±0,01 mg | SCIENCE §4 | fait | src/engine/model.test.ts:8-9,15 |  |
| 100 mg, t=0 : 0 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=0,25 h : 61,9528 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=0,5 h : 82,6336 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=0,871 h : 88,6291 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=1 h : 88,2832 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=2 h : 78,4719 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:13,15 |  |
| 100 mg, t=5 h : 51,7951 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| 100 mg, t=10 h : 25,8975 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| 100 mg, t=15 h : 12,9488 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| 100 mg, t=20 h : 6,4744 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| 100 mg, t=24 h : 3,7186 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| 100 mg, t=48 h : 0,1335 mg couvert | SCIENCE §4 | fait | src/engine/model.test.ts:14-15 |  |
| Linéarité : deux prises de 60 donnent deux fois une prise de 60 | SCIENCE §4 | fait | src/engine/model.test.ts:27-29 |  |
| Q nul avant la prise | SCIENCE §4 | fait | src/engine/model.test.ts:32-34 |  |
| Q nul pour dose nulle | SCIENCE §4 | fait | src/engine/model.test.ts:35 |  |
| Q jamais négatif | SCIENCE §4 | fait | src/engine/model.test.ts:38-40 |  |
| Après 5 h, rapport Q(t+t½)/Q(t) tend vers 0,5 | SCIENCE §4 | fait | src/engine/model.test.ts:43-44 |  |
| Continuité à minuit pour prise de 23:30 | SCIENCE §4 | fait | src/engine/daily.test.ts:50-54 |  |
| ka proche de ke sans NaN ni Infinity | SCIENCE §4 | fait | src/engine/model.test.ts:53-58 |  |
| Changement d’heure de mars : prise à 01:30 | SCIENCE §4 | fait | src/engine/daily.test.ts:59,74-81 |  |
| Changement d’heure d’octobre : prise à 01:30 | SCIENCE §4 | fait | src/engine/daily.test.ts:60,74-81 |  |
| Pic t½=3 h : instant 45,4 min | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Pic t½=3 h : quantité 83,96 mg | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Pic t½=5 h : instant 52,2 min | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Pic t½=5 h : quantité 88,63 mg | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Pic t½=7 h : instant 56,9 min | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Pic t½=7 h : quantité 91,04 mg | SCIENCE §4 | fait | src/engine/model.test.ts:18-22 |  |
| Scénario : 98,9 mg à 14:20 couvert | SCIENCE §4 | fait | src/engine/series.test.ts:25 |  |
| Scénario : 29,7 mg à 23:00 couvert | SCIENCE §4 | fait | src/engine/series.test.ts:26 |  |
| Scénario avec veille : environ 31,5 mg au coucher couvert | SCIENCE §4 | fait | src/engine/series.test.ts:35-37 |  |
| Scénario avec double à 16:00 : 76,9 mg selon le document | SCIENCE §4 | fait | src/engine/series.test.ts:29-30 : commentaire explicite et assertion 76,85 ±0,005 | 76,85 mg arrondi au dixième = 76,9 (SCIENCE §4) ; affichage 77 mg. |
| Scénario : delta +47,1 mg couvert | SCIENCE §4 | fait | src/engine/series.test.ts:31 |  |
| Résidu de veille : 18,6 mg à 06:00 couvert | SCIENCE §4 | fait | src/engine/series.test.ts:35-36 |  |
| Espresso : volume de 30 ml | SCIENCE §7 | fait | src/data/beverages.ts:32 ; src/data/data.test.ts:26-27 |  |
| Espresso : dose de 60 mg | SCIENCE §7 | fait | src/data/beverages.ts:32 ; src/data/data.test.ts:26-27 |  |
| Espresso : statut arrondi | SCIENCE §7 | fait | src/data/beverages.ts:32 ; src/data/data.test.ts:26-27 |  |
| Espresso : référence arrondi, source USDA | SCIENCE §7 | fait | src/data/beverages.ts:32 ; src/data/data.test.ts:26-27 |  |
| Double : volume de 60 ml | SCIENCE §7 | fait | src/data/beverages.ts:33 |  |
| Double : dose de 120 mg | SCIENCE §7 | fait | src/data/beverages.ts:33 |  |
| Double : statut arrondi | SCIENCE §7 | fait | src/data/beverages.ts:33 |  |
| Ristretto : volume de 20 ml | SCIENCE §7 | fait | src/data/beverages.ts:37 |  |
| Ristretto : dose de 50 mg | SCIENCE §7 | fait | src/data/beverages.ts:37 |  |
| Ristretto : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:37 |  |
| Lungo : volume de 90 ml | SCIENCE §7 | fait | src/data/beverages.ts:36 |  |
| Lungo : dose de 80 mg | SCIENCE §7 | fait | src/data/beverages.ts:36 |  |
| Lungo : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:36 |  |
| Americano retiré ou doté d’un pictogramme | SCIENCE §7 | fait | src/data/beverages.ts:2 ; src/data/data.test.ts:36 |  |
| Café filtre : volume de 200 ml | SCIENCE §7 | fait | src/data/beverages.ts:34 ; src/data/references.ts:18-21 : relais EUFIC de l’EFSA |  |
| Café filtre : dose de 90 mg | SCIENCE §7 | fait | src/data/beverages.ts:34 ; src/data/references.ts:18-21 : relais EUFIC de l’EFSA |  |
| Café filtre : statut sourcé | SCIENCE §7 | fait | src/data/beverages.ts:34 ; src/data/references.ts:18-21 : relais EUFIC de l’EFSA |  |
| Café filtre : référence sourcé EFSA | SCIENCE §7 | fait | src/data/beverages.ts:34 ; src/data/references.ts:18-21 : relais EUFIC de l’EFSA |  |
| Cappuccino : volume de 150 ml | SCIENCE §7 | fait | src/data/beverages.ts:35 |  |
| Cappuccino : dose de 60 mg | SCIENCE §7 | fait | src/data/beverages.ts:35 |  |
| Cappuccino : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:35 |  |
| Latte : volume de 250 ml | SCIENCE §7 | fait | src/data/beverages.ts:38 |  |
| Latte : dose de 60 mg | SCIENCE §7 | fait | src/data/beverages.ts:38 |  |
| Latte : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:38 |  |
| Décaféiné : volume de 200 ml | SCIENCE §7 | fait | src/data/beverages.ts:39 |  |
| Décaféiné : dose de 2 mg | SCIENCE §7 | fait | src/data/beverages.ts:39 |  |
| Décaféiné : statut arrondi | SCIENCE §7 | fait | src/data/beverages.ts:39 |  |
| Décaféiné relié à sa source USDA | SCIENCE §7 | partiel | src/data/beverages.ts:39 : sourceId omis | Renseigner la référence USDA du décaféiné. |
| Thé noir : volume de 220 ml | SCIENCE §7 | fait | src/data/beverages.ts:40 ; src/data/references.ts:18-21 |  |
| Thé noir : dose de 50 mg | SCIENCE §7 | fait | src/data/beverages.ts:40 ; src/data/references.ts:18-21 |  |
| Thé noir : statut sourcé | SCIENCE §7 | fait | src/data/beverages.ts:40 ; src/data/references.ts:18-21 |  |
| Thé noir : référence sourcé EFSA | SCIENCE §7 | fait | src/data/beverages.ts:40 ; src/data/references.ts:18-21 |  |
| Thé vert : volume de 220 ml | SCIENCE §7 | fait | src/data/beverages.ts:41 ; src/data/references.ts:24-26 |  |
| Thé vert : dose de 22 mg | SCIENCE §7 | fait | src/data/beverages.ts:41 ; src/data/references.ts:24-26 |  |
| Thé vert : statut sourcé | SCIENCE §7 | fait | src/data/beverages.ts:41 ; src/data/references.ts:24-26 |  |
| Thé vert : référence sourcé AGES/EFSA | SCIENCE §7 | fait | src/data/beverages.ts:41 ; src/data/references.ts:24-26 |  |
| Matcha : volume de 200 ml | SCIENCE §7 | fait | src/data/beverages.ts:42 |  |
| Matcha : dose de 60 mg | SCIENCE §7 | fait | src/data/beverages.ts:42 |  |
| Matcha : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:42 |  |
| Maté : volume de 200 ml | SCIENCE §7 | fait | src/data/beverages.ts:43 |  |
| Maté : dose de 70 mg | SCIENCE §7 | fait | src/data/beverages.ts:43 |  |
| Maté : statut à vérifier | SCIENCE §7 | fait | src/data/beverages.ts:43 |  |
| Energy : volume de 250 ml | SCIENCE §7 | fait | src/data/beverages.ts:44 ; src/data/references.ts:18-21 |  |
| Energy : dose de 80 mg | SCIENCE §7 | fait | src/data/beverages.ts:44 ; src/data/references.ts:18-21 |  |
| Energy : statut sourcé | SCIENCE §7 | fait | src/data/beverages.ts:44 ; src/data/references.ts:18-21 |  |
| Energy : référence sourcé EFSA | SCIENCE §7 | fait | src/data/beverages.ts:44 ; src/data/references.ts:18-21 |  |
| Grande energy : volume de 500 ml | SCIENCE §7 | fait | src/data/beverages.ts:45 |  |
| Grande energy : dose de 160 mg | SCIENCE §7 | fait | src/data/beverages.ts:45 |  |
| Grande energy : statut arrondi | SCIENCE §7 | fait | src/data/beverages.ts:45 |  |
| Grande energy : référence arrondi, même source | SCIENCE §7 | fait | src/data/beverages.ts:45 |  |
| Cola : volume de 355 ml | SCIENCE §7 | fait | src/data/beverages.ts:46 ; src/data/references.ts:18-21 |  |
| Cola : dose de 40 mg | SCIENCE §7 | fait | src/data/beverages.ts:46 ; src/data/references.ts:18-21 |  |
| Cola : statut sourcé | SCIENCE §7 | fait | src/data/beverages.ts:46 ; src/data/references.ts:18-21 |  |
| Cola : référence sourcé EFSA | SCIENCE §7 | fait | src/data/beverages.ts:46 ; src/data/references.ts:18-21 |  |
| Les estimations non sourcées doivent être confirmées avant v1 | SCIENCE §7 | partiel | src/data/beverages.ts:35-38,42-43 : six entrées toVerify ; package.json version 1.0.0 | Confirmer les teneurs de départ ou décider explicitement leur maintien estimatif. |
| Aucun nom de marque dans le catalogue livré | SCIENCE §7 | fait | src/data/beverages.ts:31-46 ; src/i18n/fr.json:289-305 |  |
| L’utilisateur ne modifie pas le catalogue de départ en v1 | SCIENCE §7 | fait | src/data/beverages.ts:31 : BEVERAGES readonly ; src/sheets/EditSheet.tsx:25 modifie une prise seulement |  |
| Boissons personnalisées réservées à v1.1 | SCIENCE §7 | fait | src/data/beverages.ts:7-10 : catalogue fermé ; src/sheets/EditSheet.tsx:19-39 sans création de boisson |  |
| L’app rappelle la variabilité réelle du café | SCIENCE §7 | partiel | src/sheets/LearnSheet.tsx:60-63 affiche sources.limit1..4 (src/i18n/fr.json:194-197) ; rg '45 mg\\|100 mg.*espresso\\|mouture\\|extraction' src/i18n : aucun résultat | Ajouter le rappel explicite des teneurs variables et de l’écart EFSA/USDA. |
| Correspondance des identifiants courts avec le prototype | SCIENCE §7 | fait | src/data/beverages.ts:7-10,32-46 ; src/data/data.test.ts:9-16 |  |
| Catalogue stocké dans data/beverages.json | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Chaque boisson porte id, volumeMl, mg, status | SCIENCE §7 | fait | src/data/beverages.ts:12-18,28 |  |
| Chaque boisson porte name.fr et name.en | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Chaque boisson possède sourceId | SCIENCE §7 | partiel | src/data/beverages.ts:18 : facultatif ; lignes 35-39,42-43 sans source | Renseigner les sources manquantes ou préciser leur caractère facultatif pour les estimations. |
| Références stockées dans data/references.json | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Chaque référence possède id, label, url | SCIENCE §7 | fait | src/data/references.ts:3,7-9 ; src/data/data.test.ts:43-46 |  |
| Chaque référence possède year | SCIENCE §7 | partiel | src/data/references.ts:3 : year facultatif ; lignes 13-16 et 24-26 sans année | Préciser le caractère facultatif des années de pages web ou compléter les données. |
| Noms FR/EN du catalogue : Espresso | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Double espresso | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Café filtre / Filter coffee | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Cappuccino | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Lungo | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Ristretto | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Latte | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Décaféiné / Decaf | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Thé noir / Black tea | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Thé vert / Green tea | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Matcha | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Maté | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Energy drink (canette) | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Energy drink (grande canette) | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |
| Noms FR/EN du catalogue : Cola (canette) | SCIENCE §7 | fait | SCIENCE §7 corrigée : catalogue TS, noms dans l’i18n, qui fait foi |  |

### SPEC §5 à §8 (écran, interactions, Comprendre, Suivi, feuilles)

| Exigence | Source | État | Preuve | Action |
|---|---|---|---|---|
| Écran unique sans scroll | SPEC §5 | fait | `src/screen/Screen.css:2` (`height:100dvh`), e2e `zéro scroll en 320 × 568` (`e2e/pwa.spec.ts:112`), `e2e/formats.spec.ts:14` |  |
| En-tête avec date, chevrons jour, Réglages | SPEC §5 | fait | `src/screen/Header.tsx:348-379` |  |
| En-tête : bouton Suivi (icône à barres) — v4 | SPEC §5, §6 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Carte du graphique | SPEC §5 | fait | `src/screen/ChartCard.tsx:232-323` |  |
| Tête de lecture « Maintenant » : colonne de pixels accent + étiquette — v4 | SPEC §5 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Rangée Coucher | SPEC §5 | fait | `src/screen/BedRow.tsx`, `Screen.tsx:113` |  |
| 2 dernières prises (nombre variable selon la hauteur sur mobile) | SPEC §5 | fait | Décision : repli adaptatif gardé (`Screen.tsx:33-36`) ; SPEC §5 corrigée |  |
| Dock | SPEC §5 | fait | `src/screen/Dock.tsx:34-103` |  |
| Dock : filet et panache de grain — v4 | SPEC §5 (DESIGN) | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| Desktop : panneau d'ajout permanent | SPEC §5 | fait | `Screen.tsx:124` (`AddPanel`), `e2e/formats.spec.ts:43` |  |
| Desktop : footer | SPEC §5 | fait | `Screen.tsx:125`, `src/screen/Footer.tsx` |  |
| Ajout rapide : prise ajoutée maintenant, ou à l'heure choisie | SPEC §6 | fait | `Screen.tsx:96` (`add(drinkId, getDraft().at)`), `useAddDrink.ts:51-58`, `e2e/add.spec.ts:123` |  |
| Ajout rapide : vol des pixels du pictogramme vers la zone sous la courbe — v4 | SPEC §6 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Ajout rapide : la courbe se transforme puis le grain frissonne et se fige — v4 | SPEC §6 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Ajout rapide : pas de vol au clavier ni en mouvement réduit — v4 | SPEC §6 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Ajout rapide : toast `Espresso ajouté · Annuler` pendant 5 s | SPEC §6 | fait | `useAddDrink.ts:62-70` (`ms: 5000`), `e2e/screen.spec.ts:42` |  |
| Morphing de la courbe : 350 ms (SPEC §8.4 bis) | SPEC §8.4 bis | fait | `useAnimatedValues.ts` `MORPH_MS = 350` ; `e2e/intakes.spec.ts` |  |
| Autre boisson : bouton + ouvre la feuille Ajouter | SPEC §6 | fait | `Dock.tsx:100`, `Screen.tsx:84-89` |  |
| Feuille Ajouter : catégories | SPEC §6, §8 | fait | `AddSheet.tsx:69-77` |  |
| Feuille Ajouter : grille de boissons | SPEC §6 | fait | `AddSheet.tsx:79-105` |  |
| Feuille Ajouter : heure ±15 min | SPEC §6 | fait | `AddSheet.tsx:107-128` |  |
| Feuille Ajouter : impact au coucher | SPEC §6 | fait | `AddSheet.tsx:130-155` |  |
| Feuille Ajouter : aperçu en pointillés sur la courbe | SPEC §6 | fait | `ChartCard.tsx:211-216,274` (`ghostValues`), `DitherChart.tsx:60-66` |  |
| Heure choisie gardée et visible (trait pointillé accent + bulle) pendant l'ajout | SPEC §6 | fait | `Explore.tsx:32,45-56`, `ChartCard.tsx:306-310`, `e2e/add.spec.ts:70` |  |
| Toucher ou glisser sur la courbe choisit l'heure | SPEC §6 | fait | `Explore.tsx:61-106` (`Scrubber`), `e2e/add.spec.ts:57` |  |
| Bouton `+ Ajouter à 17h30` | SPEC §6 | fait | `ChartCard.tsx:253-256` (`read.addAt`) |  |
| Glisser-déposer : le pictogramme suit le doigt | SPEC §6 | fait | `Explore.tsx:109-117` (`DragFollower`), `useDrinkDrag.ts:69-77` |  |
| Glisser-déposer : bulle `17h30 · +12 mg au coucher` | SPEC §6 | fait | `ChartCard.tsx:312-316` (`chart.dropBubble`) |  |
| Glisser-déposer : prise ajoutée à l'heure du lâcher | SPEC §6 | fait | `useDrinkDrag.ts:80-90`, `e2e/add.spec.ts:139` |  |
| Glisser-déposer : passé ou futur (SPEC §6 corrigée le 2026-12-10, décision d’Andréa) | SPEC §6 | fait | `useDrinkDrag.ts` (`exploreBounds`) ; `e2e/add.spec.ts` « dans le futur » |  |
| Glisser-déposer : Pointer Events | SPEC §6 | fait | `useDrinkDrag.ts:1,38-93` |  |
| Glisser : `translate3d` écrit sur l'élément par ref, sans état React, `will-change` — v4 | SPEC §8.4 bis | fait | `Marks.tsx`, `useDrinkDrag.ts`, `Explore.tsx` : `translate3d` par ref ; l’état ne change qu’au pas de 15 min, pour que la courbe suive (SPEC §6) ; `e2e/intakes.spec.ts` « glisser un repère » |  |
| Sélectionner une prise : toucher son repère | SPEC §6 | fait | `Marks.tsx:34-41`, `e2e/intakes.spec.ts:34` |  |
| En-tête en mode prise : pictogramme, nom, heure, reste au coucher | SPEC §6 | fait | `ChartCard.tsx:195-198,260` (`mark.caption`) |  |
| Mode prise : propose Modifier et Supprimer | SPEC §6 | fait | `ChartCard.tsx:239-243` |  |
| Déplacer une prise : glisser, pas de 15 min, jamais après maintenant | SPEC §6 | fait | `Marks.tsx:42-49` (`snap` + `pickBounds`), `e2e/intakes.spec.ts:60` |  |
| Déplacer une prise : la courbe suit | SPEC §6 | fait | `Marks.tsx:48` (`updateIntake`) |  |
| Déplacer une prise : `translate3d` via ref, sans état React — v4 | SPEC §8.4 bis | fait | `Marks.tsx`, `useDrinkDrag.ts`, `Explore.tsx` : `translate3d` par ref ; l’état ne change qu’au pas de 15 min, pour que la courbe suive (SPEC §6) ; `e2e/intakes.spec.ts` « glisser un repère » |  |
| Désélectionner : toucher ailleurs | SPEC §6 | fait | `Screen.tsx:105-107`, `e2e/intakes.spec.ts:34` |  |
| Désélectionner : retoucher le repère | SPEC §6 | fait | `Marks.tsx:57` |  |
| Désélectionner : bouton `Fermer` | SPEC §6 | fait | `ChartCard.tsx:261-265` (`read.close`) |  |
| Ce toucher ne choisit pas d'heure | SPEC §6 | fait | `Explore.tsx:84-91` (`onDeselect`, `dismissed`) |  |
| Modifier : double toucher sur le repère | SPEC §6 | fait | `Marks.tsx:55-56` (350 ms) |  |
| Modifier : crayon | SPEC §6 | fait | `ChartCard.tsx:241` |  |
| Modifier : ligne de la liste | SPEC §6 | fait | `Screen.tsx:120` (`onEdit`), `JournalSheet.tsx:35` |  |
| Feuille Modifier : catégories et boissons préréglées (remplace boisson, nom, dose) — v4 | SPEC §6 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| Modifier : quantité ±10 mg, bornée 5 à 500 — v4 | SPEC §6 | fait | `EditSheet.tsx` : − / + 10 mg, bornes 5 et 500 ; `e2e/intakes.spec.ts` |  |
| Modifier : heure ±15 min | SPEC §6 | fait | `EditSheet.tsx:28-35` |  |
| Modifier : supprimer | SPEC §6 | fait | `EditSheet.tsx:38` |  |
| Modifier : la courbe suit chaque changement | SPEC §6 | fait | `updateIntake` immédiat `EditSheet.tsx:24,31,33` |  |
| Supprimer une prise : corbeille, ou bouton dans Modifier | SPEC §6 | fait | `ChartCard.tsx:242`, `EditSheet.tsx:38` |  |
| Toast `Espresso supprimé · Annuler` | SPEC §6 | fait | `useDeleteIntakes.ts:85-91`, `e2e/intakes.spec.ts:115` |  |
| Toast de suppression : durée | SPEC §9.1 (hors tranche) | fait | `useDeleteIntakes.ts:88` : 6 000 ms, conforme à SPEC §9.1 |  |
| Supprimer plusieurs : Journal, `Sélectionner` | SPEC §6 | fait | `JournalSheet.tsx:27` |  |
| Supprimer plusieurs : cases, `Tout sélectionner`, `Supprimer (n)` | SPEC §6 | fait | `JournalSheet.tsx:33-45`, `e2e/intakes.spec.ts:139` |  |
| Changer un raccourci : appui long 550 ms | SPEC §6 | fait | `Dock.tsx:21,67-72`, `e2e/add.spec.ts:187` |  |
| Changer un raccourci : Réglages, puis Raccourcis | SPEC §6 | fait | `FavSheet.tsx`, `e2e/content.spec.ts:163` |  |
| Raccourci : liste par catégorie | SPEC §6 | fait | `FavSheet.tsx:16,29-31` : segmenté café / thé / énergie |  |
| Raccourci : échange avec l'autre emplacement | SPEC §6 | fait | `e2e/content.spec.ts:163` |  |
| Changer de jour : chevrons | SPEC §6 | fait | `Header.tsx:360-372` |  |
| Jour passé consultable et modifiable | SPEC §6 | fait | `e2e/add.spec.ts:202` |  |
| Pas au-delà d'aujourd'hui | SPEC §6 | fait | `Header.tsx:368-369`, `store.tsx:148`, `e2e/screen.spec.ts:70` |  |
| Comprendre : pastille de tendance | SPEC §6 | fait | `ChartCard.tsx:245-251` |  |
| Comprendre : bouton sur desktop | SPEC §6 | fait | `Header.tsx:374` |  |
| Suivi : icône à barres de l'en-tête | SPEC §6 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : Journal, puis « Suivi de la semaine et du mois » | SPEC §6 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Clavier : courbe ← → explore l'heure | SPEC §6 (clavier) | fait | `Explore.tsx:74-83` (`input range` natif), `e2e/add.spec.ts:39` |  |
| Clavier : prise ← → ±15 min | SPEC §6 | fait | `Marks.tsx:69-71`, `e2e/intakes.spec.ts:85` |  |
| Clavier : Suppr ou Retour arrière supprime | SPEC §6 | fait | `Marks.tsx:72` |  |
| Clavier : Entrée modifie | SPEC §6 | fait | `Marks.tsx:73` |  |
| Clavier : Échap désélectionne | SPEC §6 | fait | `Marks.tsx:74` |  |
| Clavier : Échap dans une feuille, retour ou fermeture | SPEC §6, §8.1 | fait | `SheetHost.tsx:82-85`, `e2e/screen.spec.ts:86` |  |
| Comprendre : 1re section selon l'état (absorption, élimination, repos) | SPEC §7 | fait | `LearnSheet.tsx` (`phaseOf`) ; `e2e/content.spec.ts` |  |
| Comprendre : 1re section pour l'aperçu d'une boisson | SPEC §7 | fait | `LearnSheet.tsx` : aperçu seulement si Ajouter est dans la pile ou panneau desktop ; `e2e/divers.spec.ts` |  |
| Comprendre : mécanisme (adénosine) | SPEC §7 | fait | `LearnSheet.tsx:41` (`learn.mechanism`) |  |
| Comprendre : phases | SPEC §7 | fait | `LearnSheet.tsx:42-54` |  |
| Comprendre : demi-vie | SPEC §7 | fait | `LearnSheet.tsx:55-57` |  |
| Comprendre : repères EFSA en seuils | SPEC §7 | fait | `LearnSheet.tsx:58` (`learn.efsa` : « seuils de sécurité, pas des objectifs ») |  |
| Comprendre : limites du modèle | SPEC §7 | fait | `LearnSheet.tsx:59-64` |  |
| Comprendre : lien « Méthode, études et sources » | SPEC §7 | fait | `LearnSheet.tsx:65-67` (`pushSheet('sources')`), `e2e/content.spec.ts:48` |  |
| Comprendre : schéma animé « Comment ça agit » — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Schéma : tasse, grains vers le sang, effacement — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Schéma : légende avec la demi-vie réglée — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Schéma : animé seulement feuille ouverte et page visible — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Colonne de barres de pixels à gauche des phases — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| « · maintenant » dans le titre de la phase courante — v4 | SPEC §7 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` ; « · maintenant » gardé, exigé par SPEC §7 |  |
| Comprendre : textes de SCIENCE.md via i18n | SPEC §7 | fait | tout passe par `t()` (`LearnSheet.tsx`) |  |
| Comprendre : clés v3 à supprimer (`learn.now`, `learn.phase.*`, `learn.halfLife`) | SPEC §7 | différent | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` | Gardées : sans équivalent dans le catalogue v4, et SPEC §7 exige ces textes. |
| Suivi : feuille avec onglets Semaine / Mois — v4 | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : chevrons période précédente, plafonnés à la période en cours — v4 | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : journée de 06:00 à 06:00 | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : mg bus par jour (`dailyIntake`) | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : caféine au coucher, prises de la veille comprises | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : heure de la dernière boisson | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : toucher un jour affiche son détail | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : `Voir ce jour` ferme et affiche ce jour | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : tuile mg par jour en moyenne | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : tuile caféine au coucher en moyenne et sa zone | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : tuile heure moyenne de la dernière boisson | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : tuile nuits à 100 mg ou plus « sur » n jours | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : tuiles calculées sur les jours passés seulement | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : aucun score, série, ni couleur de réussite | SPEC §7 bis | fait | aucune feuille Suivi ; à garder en recette | Vérifier à la livraison. |
| Suivi : trait de repère 400 mg, pas une cible | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : chaque barre ou case est un bouton nommé | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : résumé textuel du graphique de la semaine | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Suivi : jours sans donnée vides (pas de données de démonstration) | SPEC §7 bis | fait | rien n'est généré (`journal.ts:4-8` lit les vraies prises) |  |
| Suivi : bloc 7 jours dans le Journal (v3) à retirer | SPEC §7 bis | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| Pile : Réglages vers Sources, Mentions, Raccourci | SPEC §8.1 | fait | `e2e/content.spec.ts:68,163` |  |
| Pile : Mentions vers Sources | SPEC §8.1 | fait | `e2e/content.spec.ts:68` |  |
| Pile : Journal vers Modifier | SPEC §8.1 | fait | `JournalSheet.tsx:35` (`pushSheet`), `e2e/intakes.spec.ts:139` |  |
| Pile : Comprendre vers Sources | SPEC §8.1 | fait | `LearnSheet.tsx:66`, `e2e/content.spec.ts:48` |  |
| Pile : Journal vers Suivi — v4 | SPEC §6, §8.1 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| En-tête `‹ Réglages` (libellé court précédent) | SPEC §8.1 | fait | `SheetHost.tsx:141,163-170`, `sheetStack.ts:38` |  |
| Libellé court `sheet.backShort.stats` | SPEC §8.1 | partiel | Clé présente, jamais affichée : aucune feuille ne s'ouvre au-dessus de Suivi | Garder la clé ; à retirer si aucune feuille fille n’arrive. |
| Titre de 20 à 17 px quand on a un retour | SPEC §8.1 | fait | `tokens.css:30-31`, `SheetHost.css:138,143` |  |
| Retour dépile | SPEC §8.1 | fait | `SheetHost.tsx:164`, `sheetStack.ts:27` |  |
| Croix, voile, Échap (dernière feuille) ferment tout | SPEC §8.1 | fait | `SheetHost.tsx:150,179,82-85`, `e2e/sheets.spec.ts:24,32` |  |
| Glissement vers le bas ferme tout | SPEC §8.1 | fait | `SheetHost.tsx:134-137` (`onCloseAll`) |  |
| Choisir un raccourci depuis Réglages revient aux Réglages | SPEC §8.1 | fait | `FavSheet.tsx:13` (`backSheet`), `e2e/content.spec.ts:163` |  |
| Glisser pour fermer depuis la poignée ou l'en-tête | SPEC §8.2 | fait | `SheetHost.tsx:154-161` |  |
| La feuille suit le doigt | SPEC §8.2 | fait | `SheetHost.tsx` : `translate3d` par ref, `will-change` le temps du geste ; `e2e/motion.spec.ts` |  |
| Fermeture si > 25 % de la hauteur, ou > 0,6 px/ms et > 40 px | SPEC §8.2 | fait | `gesture.ts:6-8`, `src/sheets/gesture.test.ts`, `e2e/sheets.spec.ts:56,63` |  |
| Sinon la feuille revient en place | SPEC §8.2 | fait | `SheetHost.tsx:98-102`, `e2e/sheets.spec.ts:63` |  |
| Geste vers le haut ou < 6 px n'est pas un glissement | SPEC §8.2 | fait | `SheetHost.tsx:116-117`, `gesture.ts:2`, `e2e/sheets.spec.ts:72` |  |
| Desktop : pas de glissement, fermeture croix/voile/Échap | SPEC §8.2 | fait | `SheetHost.tsx:105,161`, `e2e/sheets.spec.ts:104` |  |
| Défilement dans la feuille, `overscroll-behavior: contain` | SPEC §8.3 | fait | `SheetHost.css:152` |  |
| En-tête collé en haut | SPEC §8.3 | partiel | `SheetHost.tsx:154,188` : en-tête hors de `.sheet__body` ; `position: sticky` non vérifié | Lire `SheetHost.css` (header) en recette. |
| Hauteur maximale `100dvh − 44px` | SPEC §8.3 | fait | `SheetHost.css:42`, `e2e/sheets.spec.ts:85` |  |
| Marge du bas `max(34px, env(safe-area-inset-bottom) + 16px)` | SPEC §8.3 | fait | `SheetHost.css:153` |  |
| Retour téléphone : `pushState({ doseSheet: 1 })` à l'ouverture | SPEC §8.4 | fait | `useSheetHistory.ts:40` |  |
| `popstate` dépile, ré-ajoute une entrée si une feuille reste | SPEC §8.4 | fait | `useSheetHistory.ts:25-30` (`['back','push']`) |  |
| Fermeture par l'interface consomme l'entrée (`history.back()`) | SPEC §8.4 | fait | `useSheetHistory.ts:22,41` |  |
| Actif seulement en `display-mode: standalone` | SPEC §8.4 | fait | `useSheetHistory.ts:51,59` |  |
| Test automatisé du retour téléphone | SPEC §8.4 | partiel | `src/sheets/useSheetHistory.test.ts` couvre `historyStep` ; pas d'e2e en standalone | À vérifier sur téléphone (voir section). |
| Performance : `translate3d` direct par ref, `will-change` le temps du geste (feuille) — v4 | SPEC §8.4 bis | fait | `SheetHost.tsx` ; `e2e/motion.spec.ts` |  |
| Performance : repère de prise sans état React — v4 | SPEC §8.4 bis | fait | `Marks.tsx`, `useDrinkDrag.ts`, `Explore.tsx` : `translate3d` par ref ; l’état ne change qu’au pas de 15 min, pour que la courbe suive (SPEC §6) ; `e2e/intakes.spec.ts` « glisser un repère » |  |
| Performance : boisson tirée vers la courbe — v4 | SPEC §8.4 bis | fait | `Marks.tsx`, `useDrinkDrag.ts`, `Explore.tsx` : `translate3d` par ref ; l’état ne change qu’au pas de 15 min, pour que la courbe suive (SPEC §6) ; `e2e/intakes.spec.ts` « glisser un repère » |  |
| Morphing : boucle rAF qui écrit sur les `<path>` sans re-rendre l'écran — v4 | SPEC §8.4 bis | fait | `DitherChart.tsx` écrit `d` par ref dans une boucle rAF ; `e2e/intakes.spec.ts` |  |
| Le chiffre principal suit par la même boucle — v4 | SPEC §8.4 bis | fait | `ChartCard.tsx` : chiffre écrit par ref dans la même boucle |  |
| Transitions interruptibles : nouvel ajout repart de l'affichage courant | SPEC §8.4 bis | fait | `useAnimatedValues.ts:19,26` (`from = current.current`) |  |
| `role="dialog"`, `aria-modal="true"` | SPEC §8.5 | fait | `SheetHost.tsx:151`, `e2e/sheets.spec.ts:16` |  |
| Fond avec `aria-hidden` | SPEC §8.5 | fait | `SheetHost.tsx:60-61` (aussi `inert`) |  |
| Focus sur la feuille à l'ouverture (`tabindex="-1"`) | SPEC §8.5 | fait | `SheetHost.tsx:74,151` |  |
| Focus piégé dans la feuille | SPEC §8.5 | fait | `SheetHost.tsx:86-92`, `focus.ts:13`, `e2e/sheets.spec.ts:38` |  |
| Focus rendu au bouton d'origine | SPEC §8.5 | fait | `SheetHost.tsx:52-57`, `e2e/sheets.spec.ts:24`, `e2e/screen.spec.ts:86` |  |
| Échap : retour, ou fermeture | SPEC §8.5 | fait | `SheetHost.tsx:82-85` |  |
| Écrans et feuilles : Mona Sans, tokens v4, tailles §3 — v4 | SPEC §5 (DESIGN) | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |

### SPEC §4, §9 à §14 (données, états, toasts, export, import, mise à jour, Nouveautés, réglages, mentions, langues, responsive, accessibilité)

| Exigence | Source | État | Preuve | Action |
|---|---|---|---|---|
| Prise : id UUID | SPEC §4 | fait | src/engine/types.ts:1 ; src/state/store.tsx:151 ; src/state/useAddDrink.ts:19 |  |
| Prise : drinkId | SPEC §4 | fait | src/engine/types.ts:1 ; src/state/store.tsx:151 ; src/state/useAddDrink.ts:19 |  |
| Prise : nom copié à l’ajout | SPEC §4 | fait | src/engine/types.ts:1 ; src/state/store.tsx:151 ; src/state/useAddDrink.ts:19 |  |
| Prise : mg copiés à l’ajout | SPEC §4 | fait | src/engine/types.ts:1 ; src/state/store.tsx:151 ; src/state/useAddDrink.ts:19 |  |
| Prise : takenAt epoch ms | SPEC §4 | fait | src/engine/types.ts:1 ; src/state/store.tsx:151 ; src/state/useAddDrink.ts:19 |  |
| Réglages : demi-vie 3/5/7 h | SPEC §4 | fait | src/storage/types.ts:6 ; src/storage/migrations.ts:17 ; src/storage/migrations.ts:31 |  |
| Réglages : coucher HH:MM par pas de 30 min | SPEC §4 | fait | src/storage/types.ts:6 ; src/storage/migrations.ts:17 ; src/storage/migrations.ts:31 |  |
| Réglages : thème auto/light/dark | SPEC §4 | fait | src/storage/types.ts:6 ; src/storage/migrations.ts:17 ; src/storage/migrations.ts:31 |  |
| Réglages : langue auto/fr/en | SPEC §4 | fait | src/storage/types.ts:6 ; src/storage/migrations.ts:17 ; src/storage/migrations.ts:31 |  |
| Réglages : trois raccourcis sans doublon | SPEC §4 | fait | src/storage/types.ts:6 ; src/storage/migrations.ts:17 ; src/storage/migrations.ts:31 |  |
| Coucher de midi à 11h30 le lendemain | SPEC §4 | fait | src/engine/daily.ts:21 ; src/sheets/ui/logic.ts:13 |  |
| Export : app dose | SPEC §4 | fait | src/storage/transfer.ts:7 ; src/engine/types.ts:6 |  |
| Export : format 1 | SPEC §4 | fait | src/storage/transfer.ts:7 ; src/engine/types.ts:6 |  |
| Export : exportedAt ISO 8601 | SPEC §4 | fait | src/storage/transfer.ts:7 ; src/engine/types.ts:6 |  |
| Export : settings complet | SPEC §4 | fait | src/storage/transfer.ts:7 ; src/engine/types.ts:6 |  |
| Export : intakes et takenAt réels, sans entries ni heure relative | SPEC §4 | fait | src/storage/transfer.ts:7 ; src/engine/types.ts:6 |  |
| v4 — Prise en main cinq étapes au premier lancement | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Prise en main : Passer disponible à tout moment | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Prise en main montrée une seule fois grâce à tourDone | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Relance Revoir la prise en main dans Réglages | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Carte de visite role dialog | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Carte de visite prenant le focus | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Échap passe la visite | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 — Flèches gauche/droite changent d’étape | SPEC §9 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| Résidu de la veille dessiné | SPEC §9 | fait | src/state/dayModel.ts:40 ; src/state/dayModel.ts:58 |  |
| Lecture du résidu de la veille | SPEC §9 | fait | src/state/dayModel.ts:40 ; src/state/dayModel.ts:58 |  |
| En hausse avec texte et triangle | SPEC §9 | fait | src/screen/ChartCard.tsx:24 ; src/screen/ChartCard.tsx:118 ; src/engine/model.ts:31 |  |
| En baisse avec texte et triangle | SPEC §9 | fait | src/screen/ChartCard.tsx:24 ; src/screen/ChartCard.tsx:118 ; src/engine/model.ts:31 |  |
| Au repos sous 1 mg | SPEC §9 | fait | src/screen/ChartCard.tsx:24 ; src/screen/ChartCard.tsx:118 ; src/engine/model.ts:31 |  |
| Heure explorée : estimation à cette heure | SPEC §9 | fait | src/screen/ChartCard.tsx:63 ; src/screen/ChartCard.tsx:124 ; src/screen/ChartCard.tsx:132 |  |
| Heure explorée : Ajouter à l’heure choisie | SPEC §9 | fait | src/screen/ChartCard.tsx:63 ; src/screen/ChartCard.tsx:124 ; src/screen/ChartCard.tsx:132 |  |
| Heure explorée : retour Maintenant | SPEC §9 | fait | src/screen/ChartCard.tsx:63 ; src/screen/ChartCard.tsx:124 ; src/screen/ChartCard.tsx:132 |  |
| Prise sélectionnée : mode prise | SPEC §9 ; §6 | fait | src/screen/ChartCard.tsx:56 ; src/screen/ChartCard.tsx:111 ; src/chart/Marks.tsx:66 |  |
| Aperçu de boisson : pointillés crème | SPEC §9 | fait | Conforme à DESIGN §2 : `--ghost` crème en sombre, encre en clair (crème sur crème serait invisible) ; la ligne d'audit se trompait |  |
| Aperçu : impact au coucher | SPEC §9 | fait | src/sheets/AddSheet.tsx:125 |  |
| Jour passé : prises modifiables | SPEC §9 | fait | src/sheets/JournalSheet.tsx:35 ; src/sheets/EditSheet.tsx:16 |  |
| Jour passé : absence du trait maintenant | SPEC §9 | fait | src/state/dayModel.ts:45 ; src/state/dayModel.ts:53 ; src/chart/DitherChart.tsx:56 |  |
| Jour passé : lecture au coucher | SPEC §9 | fait | src/state/dayModel.ts:45 ; src/state/dayModel.ts:53 ; src/chart/DitherChart.tsx:56 |  |
| Minuit : aucune remise à zéro | SPEC §9 | fait | src/state/store.tsx:110 ; src/engine/daily.ts:8 ; src/state/dayModel.ts:40 |  |
| Journée commençant à 06h, veille avant 06h | SPEC §9 | fait | src/state/store.tsx:110 ; src/engine/daily.ts:8 ; src/state/dayModel.ts:40 |  |
| Dépassement 400 mg/j : mention neutre EFSA | SPEC §9 | fait | Feuille Ajouter et toast d'ajout rapide (`useAddDrink.ts`, `Toaster.tsx`) ; `e2e/efsa-toast.spec.ts` |  |
| Dépassement 200 mg/prise : mention neutre EFSA | SPEC §9 | fait | Feuille Ajouter et toast d'ajout rapide (`useAddDrink.ts`, `Toaster.tsx`) ; `e2e/efsa-toast.spec.ts` |  |
| Dépassement EFSA : aucune alerte ni couleur rouge | SPEC §9 | fait | src/state/useAddDrink.ts:27 ; src/sheets/EditSheet.tsx:23 |  |
| Stockage indisponible : bandeau Les données ne seront pas conservées | SPEC §9 | fait | `store.tsx` : `persistent` passe à faux sur échec d'écriture ; `e2e/divers.spec.ts` |  |
| Stockage indisponible : fonctionnement en mémoire | SPEC §9 | fait | src/storage/repository.ts:16 ; src/state/store.tsx:120 |  |
| Pile de trois toasts visibles au plus avec conservation des précédents | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Pile dépliable | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Fermeture d’un toast en glissant vers le bas | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Minuteur individuel de chaque toast | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Annuler individuel de chaque toast | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Annuler un toast arrière ne retire que ses prises | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Pause du minuteur quand la pile est dépliée | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Pause du minuteur pendant le toucher | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Pause du minuteur en arrière-plan | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Pause du minuteur quand une feuille masque les toasts | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Toasts cachés pendant une feuille | SPEC §9.1 | fait | src/App.tsx:42 ; src/screen/UpdatePrompt.tsx:70 |  |
| Chaque toast garde son nœud DOM avec clé React id | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Store observable sans Context React | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Fonction toast appelable de partout | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Un seul Toaster | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Positions et glissement par transform sur chaque toast | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Montage avec data-mounted après premier rendu ou starting-style | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Région Notifications | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Chaque toast role status | SPEC §9.1 | fait | src/screen/Toast.tsx:28 ; src/screen/UpdatePrompt.tsx:73 |  |
| Contenu des toasts masqués hors tabulation | SPEC §9.1 | fait | src/screen/Toast.tsx:38 ; src/screen/UpdatePrompt.tsx:74 |  |
| Ajout : texte simple | SPEC §9.1 | fait | src/state/useAddDrink.ts:28 |  |
| Ajout : texte avec heure | SPEC §9.1 | fait | src/state/useAddDrink.ts:28 |  |
| Ajouts répétés : regroupement ×n si même toast devant | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Ajouts répétés : minuteur relancé | SPEC §9.1 | fait | src/state/store.tsx:189 ; src/screen/Toast.tsx:16 |  |
| Ajout : Annuler retire toutes les prises regroupées | SPEC §9.1 | fait | `src/toast/store.ts`, `src/toast/Toaster.tsx` ; tests `src/toast/store.test.ts`, `e2e/toasts.spec.ts` |  |
| Ajout : durée cinq secondes | SPEC §9.1 | fait | src/state/useAddDrink.ts:31 |  |
| Suppression : texte singulier | SPEC §9.1 | fait | src/state/useDeleteIntakes.ts:13 ; src/i18n/fr.json:70 |  |
| Suppression : texte pluriel | SPEC §9.1 | fait | src/state/useDeleteIntakes.ts:13 ; src/i18n/fr.json:70 |  |
| Suppression : Annuler | SPEC §9.1 | fait | src/state/useDeleteIntakes.ts:17 |  |
| Suppression : durée six secondes | SPEC §9.1 | fait | src/state/useDeleteIntakes.ts:16 |  |
| Import : nombre de prises importées | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:41 |  |
| Import : Annuler restaure tout l’état précédent | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:38 ; src/sheets/SettingsSheet.tsx:44 |  |
| Import : durée huit secondes | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:43 |  |
| Import invalide : Fichier non reconnu | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:35 ; src/screen/Toast.tsx:44 ; src/i18n/fr.json:72 |  |
| Import invalide : action OK | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:35 ; src/screen/Toast.tsx:44 ; src/i18n/fr.json:72 |  |
| Import invalide : durée huit secondes | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:35 ; src/screen/Toast.tsx:44 ; src/i18n/fr.json:72 |  |
| Import invalide : aucune mutation des données | SPEC §9.1 | fait | src/sheets/SettingsSheet.tsx:34 |  |
| Nouvelle version : toast jusqu’à action | SPEC §9.1 | fait | src/screen/UpdatePrompt.tsx:68 |  |
| Export depuis Réglages puis Données | SPEC §9.2 | fait | src/sheets/SettingsSheet.tsx:149 ; src/sheets/SettingsSheet.tsx:153 |  |
| Ligne Export avec nombre de prises et JSON | SPEC §9.2 | fait | src/sheets/SettingsSheet.tsx:149 ; src/sheets/SettingsSheet.tsx:153 |  |
| Nom de fichier dose-AAAA-MM-JJ.json | SPEC §9.2 | fait | src/storage/transfer.ts:12 |  |
| Téléchargement via Blob | SPEC §9.2 | fait | src/storage/download.ts:5 ; src/storage/download.ts:6 |  |
| Téléchargement via ancre download | SPEC §9.2 | fait | src/storage/download.ts:5 ; src/storage/download.ts:6 |  |
| Message Fichier enregistré dans tes téléchargements sous le groupe | SPEC §9.2 | fait | src/sheets/SettingsSheet.tsx:167 ; src/i18n/fr.json:177 |  |
| Import par véritable input file | SPEC §9.3 | fait | src/sheets/SettingsSheet.tsx:164 |  |
| Import accept application/json,.json | SPEC §9.3 | fait | src/sheets/SettingsSheet.tsx:164 |  |
| Validation app dose | SPEC §9.3 | fait | src/storage/transfer.ts:25 |  |
| Validation format 1 | SPEC §9.3 | fait | src/storage/transfer.ts:25 |  |
| Validation mg fini pour chaque prise | SPEC §9.3 | fait | src/storage/migrations.ts:44 ; src/storage/migrations.ts:45 ; src/storage/transfer.ts:29 |  |
| Validation takenAt fini pour chaque prise | SPEC §9.3 | fait | src/storage/migrations.ts:44 ; src/storage/migrations.ts:45 ; src/storage/transfer.ts:29 |  |
| Borne mg entre 0 et 1000 | SPEC §9.3 | fait | src/storage/migrations.ts:50 ; src/storage/migrations.ts:51 |  |
| Borne nom à 40 caractères | SPEC §9.3 | fait | src/storage/migrations.ts:50 ; src/storage/migrations.ts:51 |  |
| Réglage inconnu ignoré, valeur actuelle conservée | SPEC §9.3 | fait | src/storage/transfer.ts:30 ; src/storage/migrations.ts:27 |  |
| Import v1 remplace les données | SPEC §9.3 | fait | src/state/store.tsx:162 ; src/sheets/SettingsSheet.tsx:44 |  |
| Import v1 annulable | SPEC §9.3 | fait | src/state/store.tsx:162 ; src/sheets/SettingsSheet.tsx:44 |  |
| Fusion avec dédoublonnage réservée à v1.1 | SPEC §9.3 | fait | src/state/store.tsx:162 ; src/sheets/SettingsSheet.tsx:44 |  |
| vite-plugin-pwa en mode prompt | SPEC §9.4 | fait | vite.config.ts:14 |  |
| onNeedRefresh déclenche la notification | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:27 ; src/screen/UpdatePrompt.tsx:43 |  |
| Texte dose version est prête avec numéro gras | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:78 ; src/i18n/fr.json:73 |  |
| Recharger en pastille inversée bg/fg | SPEC §9.4 | fait | src/screen/UpdatePrompt.css:37 |  |
| Recharger appelle updateSW(true) | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:57 |  |
| Activation du worker puis rechargement | SPEC §9.4 | fait | src/lib/swUpdate.ts:159 ; src/lib/swUpdate.ts:166 |  |
| Nouveautés : lien souligné ouvrant la feuille | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:86 ; src/screen/UpdatePrompt.css:49 |  |
| Toast caché pendant Nouveautés puis de retour | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:70 |  |
| Plus tard masque le toast pour la session | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:16 ; src/screen/UpdatePrompt.tsx:89 |  |
| Plus tard garde une pastille carrée accent dans Réglages | SPEC §9.4 | fait | src/sheets/SettingsSheet.tsx:63 ; src/sheets/SettingsSheet.css:6 |  |
| Installation au prochain lancement à froid | SPEC §9.4 | partiel | vite.config.ts:16 ; vite.config.ts:40 | Vérifier sur PWA installée que tous les anciens clients sont libérés au lancement à froid. |
| Aucun rechargement automatique perdant une saisie | SPEC §9.4 | fait | src/screen/UpdatePrompt.tsx:32 ; src/screen/UpdatePrompt.tsx:54 |  |
| Version build issue de package.json via APP_VERSION | SPEC §9.4 | fait | vite.config.ts:7 ; vite.config.ts:10 |  |
| Version du worker en attente par postMessage | SPEC §9.4 | fait | src/lib/updateState.ts:30 ; scripts/changelog.ts:46 |  |
| CHANGELOG.md source unique des nouveautés | SPEC §9.5 | fait | scripts/changelog.ts:52 |  |
| Extraction au build vers changelog.json | SPEC §9.5 | fait | package.json:9 ; scripts/changelog.ts:54 |  |
| JSON : version | SPEC §9.5 | fait | scripts/changelog.ts:9 |  |
| JSON : date | SPEC §9.5 | fait | scripts/changelog.ts:9 |  |
| JSON : sections | SPEC §9.5 | fait | scripts/changelog.ts:9 |  |
| Sections Nouveau/Added | SPEC §9.5 | fait | scripts/changelog.ts:12 ; scripts/changelog.ts:34 ; CHANGELOG.md:17 |  |
| Sections Amélioré/Changed | SPEC §9.5 | fait | scripts/changelog.ts:12 ; scripts/changelog.ts:34 ; CHANGELOG.md:17 |  |
| Sections Corrigé/Fixed | SPEC §9.5 | fait | scripts/changelog.ts:12 ; scripts/changelog.ts:34 ; CHANGELOG.md:17 |  |
| Section Première version pour 1.0 | SPEC §9.5 | fait | scripts/changelog.ts:12 ; scripts/changelog.ts:34 ; CHANGELOG.md:17 |  |
| Sections Interne et Dépendances exclues | SPEC §9.5 | fait | scripts/changelog.ts:12 ; scripts/changelog.ts:34 ; CHANGELOG.md:17 |  |
| Entrées grand public, sans jargon | SPEC §9.5 | fait | CHANGELOG.md:19 |  |
| Tutoiement, une phrase par entrée | SPEC §9.5 | partiel | CHANGELOG.md:19 (groupes nominaux) | Rédiger les entrées comme des phrases destinées à l’utilisateur. |
| Nouveautés en anglais via changelog anglais ou i18n | SPEC §9.5 | fait | `CHANGELOG.en.md` → `changelog.en.json`, `src/lib/releases.ts` ; repli français par version ; `release.sh` date les deux |  |
| Feuille Nouveautés de 640 px | SPEC §9.5 | fait | src/sheets/sheetStack.ts:18 |  |
| Nouveautés accessible depuis toast | SPEC §9.5 | fait | src/screen/UpdatePrompt.tsx:86 ; src/sheets/SettingsSheet.tsx:70 |  |
| Nouveautés accessible depuis Réglages | SPEC §9.5 | fait | src/screen/UpdatePrompt.tsx:86 ; src/sheets/SettingsSheet.tsx:70 |  |
| Carte prête en tête si mise à jour | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:29 ; src/sheets/NewsSheet.tsx:37 ; src/sheets/NewsSheet.tsx:40 |  |
| Carte prête : grain | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:29 ; src/sheets/NewsSheet.tsx:37 ; src/sheets/NewsSheet.tsx:40 |  |
| Carte prête : version | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:29 ; src/sheets/NewsSheet.tsx:37 ; src/sheets/NewsSheet.tsx:40 |  |
| Carte prête : sous-texte données conservées | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:29 ; src/sheets/NewsSheet.tsx:37 ; src/sheets/NewsSheet.tsx:40 |  |
| Carte prête : bouton Recharger | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:29 ; src/sheets/NewsSheet.tsx:37 ; src/sheets/NewsSheet.tsx:40 |  |
| Versions de la plus récente à la plus ancienne | SPEC §9.5 | partiel | scripts/changelog.ts:31 ; src/sheets/NewsSheet.tsx:45 | Garantir l’ordre décroissant : il dépend actuellement de l’ordre du Markdown. |
| Libellé Version n | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:52 |  |
| Date de chaque version | SPEC §9.5 | partiel | CHANGELOG.md:15 ; scripts/changelog.ts:30 | Remplacer AAAA-MM-JJ par la date réelle à la release. |
| Statut Prête à installer | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:54 |  |
| Statut installée | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:54 |  |
| Groupes Nouveau, Amélioré, Corrigé | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:11 ; src/sheets/NewsSheet.tsx:61 |  |
| Puces carrées accent de 5 px | SPEC §9.5 | fait | src/sheets/NewsSheet.css:53 |  |
| Pied renvoyant à CHANGELOG.md sur le dépôt (texte, lien non explicitement exigé) | SPEC §9.5 | fait | src/sheets/NewsSheet.tsx:74 ; src/i18n/fr.json:104 |  |
| Aucune ouverture automatique après mise à jour | SPEC §9.5 | fait | src/screen/UpdatePrompt.tsx:86 ; src/sheets/SettingsSheet.tsx:70 (points d’ouverture explicites) |  |
| Ordre À propos, Ton corps, Raccourcis, Affichage, Données | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:50 ; src/sheets/SettingsSheet.tsx:90 ; src/sheets/SettingsSheet.tsx:109 ; src/sheets/SettingsSheet.tsx:128 ; src/sheets/SettingsSheet.tsx:149 |  |
| À propos : grain plein | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:52 ; src/sheets/SettingsSheet.tsx:54 ; src/i18n/fr.json:139 |  |
| À propos : dose | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:52 ; src/sheets/SettingsSheet.tsx:54 ; src/i18n/fr.json:139 |  |
| À propos : version et slogan | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:52 ; src/sheets/SettingsSheet.tsx:54 ; src/i18n/fr.json:139 |  |
| Ligne Nouveautés : version à droite | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:58 ; src/sheets/SettingsSheet.tsx:63 |  |
| Ligne Nouveautés : pastille et version prête si attente | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:58 ; src/sheets/SettingsSheet.tsx:63 |  |
| Ligne Méthode, études et sources | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:72 ; src/sheets/SettingsSheet.tsx:73 ; src/sheets/SettingsSheet.tsx:74 |  |
| Ligne Mentions légales et crédits | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:72 ; src/sheets/SettingsSheet.tsx:73 ; src/sheets/SettingsSheet.tsx:74 |  |
| Ligne Soutenir dose | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:72 ; src/sheets/SettingsSheet.tsx:73 ; src/sheets/SettingsSheet.tsx:74 |  |
| Ko-fi dans un nouvel onglet | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:72 ; src/sheets/SettingsSheet.tsx:73 ; src/sheets/SettingsSheet.tsx:74 |  |
| Soutien : espresso dans rond accent | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:76 ; src/sheets/SettingsSheet.css:8 |  |
| Rapide 3 h, Moyenne 5 h, Lente 7 h | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:96 ; src/sheets/SettingsSheet.tsx:104 ; src/i18n/fr.json:151 |  |
| Explication pour chaque demi-vie | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:96 ; src/sheets/SettingsSheet.tsx:104 ; src/i18n/fr.json:151 |  |
| Coucher par pas de 30 min | SPEC §10 | fait | src/sheets/ui/BedtimeStepper.tsx:16 ; src/sheets/ui/logic.ts:15 ; src/engine/daily.ts:24 |  |
| Coucher midi–11h30 en boucle | SPEC §10 | fait | src/sheets/ui/BedtimeStepper.tsx:16 ; src/sheets/ui/logic.ts:15 ; src/engine/daily.ts:24 |  |
| Raccourcis : trois lignes | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:111 ; src/storage/migrations.ts:20 |  |
| Astuce appui long sous les raccourcis | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:126 |  |
| Thème Auto, Clair, Sombre | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:134 ; src/sheets/SettingsSheet.tsx:141 ; src/i18n/fr.json:167 |  |
| Langue Auto, Français, English | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:134 ; src/sheets/SettingsSheet.tsx:141 ; src/i18n/fr.json:167 |  |
| Données : Exporter puis Importer | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:151 ; src/sheets/SettingsSheet.tsx:159 |  |
| Phrase de conservation locale | SPEC §10 | fait | src/sheets/SettingsSheet.tsx:168 ; src/i18n/fr.json:176 |  |
| Mentions : groupes dans l’ordre demandé | SPEC §11 | fait | src/sheets/LegalSheet.tsx:36 ; src/sheets/LegalSheet.tsx:45 ; src/sheets/LegalSheet.tsx:52 ; src/sheets/LegalSheet.tsx:54 ; src/sheets/LegalSheet.tsx:59 ; src/sheets/LegalSheet.tsx:66 |  |
| Éditeur : responsable renseigné | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:39 | Renseigner l’identité ou retenir les modalités de publication autorisées après vérification humaine. |
| Éditeur : statut particulier non commercial | SPEC §11 | fait | src/sheets/LegalSheet.tsx:40 ; src/i18n/fr.json:264 |  |
| Éditeur : contact renseigné | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:41 | Remplir le contact avant publication. |
| Éditeur : directeur de publication | SPEC §11 | fait | src/sheets/LegalSheet.tsx:9 ; src/sheets/LegalSheet.tsx:42 |  |
| Hébergeur : nom renseigné | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:48 ; src/sheets/LegalSheet.tsx:49 ; src/i18n/fr.json:269 | Renseigner les coordonnées d’hébergement avant publication. |
| Hébergeur : adresse renseignée | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:48 ; src/sheets/LegalSheet.tsx:49 ; src/i18n/fr.json:269 | Renseigner les coordonnées d’hébergement avant publication. |
| Hébergeur : téléphone renseigné | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:48 ; src/sheets/LegalSheet.tsx:49 ; src/i18n/fr.json:269 | Renseigner les coordonnées d’hébergement avant publication. |
| Données : aucune collecte | SPEC §11 | fait | src/sheets/LegalSheet.tsx:53 ; src/i18n/fr.json:271 |  |
| Santé : estimations | SPEC §11 | fait | src/sheets/LegalSheet.tsx:55 ; src/i18n/fr.json:273 |  |
| Santé : pas un dispositif médical | SPEC §11 | fait | src/sheets/LegalSheet.tsx:55 ; src/i18n/fr.json:273 |  |
| Santé : lien vers les sources | SPEC §11 | fait | src/sheets/LegalSheet.tsx:57 |  |
| Licence AGPL-3.0 | SPEC §11 | fait | src/sheets/LegalSheet.tsx:62 |  |
| Dépôt renseigné et accessible | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:63 | Renseigner le lien du dépôt. |
| Crédits conception et code | SPEC §11 | fait | src/sheets/LegalSheet.tsx:69 |  |
| v4 — Crédit Mona Sans de GitHub | SPEC §11 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Crédit licence SIL OFL 1.1 | SPEC §11 | fait | src/sheets/LegalSheet.tsx:73 |  |
| Crédits créations originales | SPEC §11 | fait | src/sheets/LegalSheet.tsx:76 ; src/sheets/LegalSheet.tsx:77 ; src/sheets/LegalSheet.tsx:78 |  |
| Crédits sources | SPEC §11 | fait | src/sheets/LegalSheet.tsx:76 ; src/sheets/LegalSheet.tsx:77 ; src/sheets/LegalSheet.tsx:78 |  |
| Crédit Ko-fi | SPEC §11 | fait | src/sheets/LegalSheet.tsx:76 ; src/sheets/LegalSheet.tsx:77 ; src/sheets/LegalSheet.tsx:78 |  |
| Version en pied des mentions | SPEC §11 | fait | src/sheets/LegalSheet.tsx:81 |  |
| Date de mise à jour en pied des mentions | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:81 | Remplacer la date à compléter par la date réelle. |
| Champs non remplis marqués à compléter | SPEC §11 | fait | src/sheets/LegalSheet.tsx:32 |  |
| Tous les champs complétés avant mise en ligne | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:39 ; src/sheets/LegalSheet.tsx:48 ; src/sheets/LegalSheet.tsx:81 | Compléter les champs avant publication. |
| Coordonnées transmises à l’hébergeur en cas d’anonymat particulier | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:48 (hébergeur encore inconnu) | Faire confirmer cette démarche par le responsable : elle ne se prouve pas par le code. |
| Vérification humaine des mentions avant publication | SPEC §11 | partiel | src/sheets/LegalSheet.tsx:35 ; src/i18n/fr.json:259 | Faire vérifier les mentions complètes par la personne responsable. |
| Aucune phrase assemblée par morceaux | SPEC §12 | partiel | `format.ts:34`, `Dock.tsx:91` : valeur et unité dans deux éléments (DESIGN §3, `mg` plus petit) ; `bed.equiv` est un emplacement ICU prévu par le catalogue | À confirmer : unité hors phrase acceptée ; sinon il faut des clés « {mg} mg » que le catalogue n’a pas. |
| Chaque phrase via clé avec paramètres | SPEC §12 | partiel | src/screen/ChartCard.tsx:74 ; src/sheets/NewsSheet.tsx:63 ; src/sheets/LegalSheet.tsx:73 | Internationaliser aussi les contenus encore écrits directement dans les composants ou données françaises. |
| Pluriels via ICU | SPEC §12 | fait | src/i18n/fr.json:70 ; src/i18n/fr.json:71 ; src/i18n/index.ts:18 |  |
| Gras via balise ICU, sans découper la phrase | SPEC §12 | fait | src/screen/UpdatePrompt.tsx:78 ; src/i18n/fr.json:73 |  |
| Heures via formatTime, FR 14h20 et EN 2:20 pm | SPEC §12 | fait | src/i18n/format.ts:12 ; src/i18n/i18n.test.ts:79 (lu, non exécuté) |  |
| Nombres via Intl.NumberFormat | SPEC §12 | partiel | src/i18n/format.ts:24 ; src/i18n/format.ts:29 ; src/sheets/JournalSheet.tsx:38 | Employer le formateur localisé aussi pour les quantités non entières importées ou éditées. |
| Décimales FR à virgule et EN à point | SPEC §12 | partiel | src/i18n/format.ts:24 ; src/i18n/format.ts:29 ; src/sheets/JournalSheet.tsx:38 | Employer le formateur localisé aussi pour les quantités non entières importées ou éditées. |
| Auto : navigator.language fr sinon anglais | SPEC §12 | fait | src/i18n/languages.ts:8 ; src/i18n/index.ts:50 |  |
| FR et EN ont les mêmes clés | SPEC §12 | fait | src/i18n/i18n.test.ts:13 ; scripts/check-i18n-parity.ts:34 ; node scripts/check-i18n-parity.ts : i18n parity: ok |  |
| FR et EN ont les mêmes paramètres | SPEC §12 | fait | src/i18n/i18n.test.ts:13 ; scripts/check-i18n-parity.ts:34 ; node scripts/check-i18n-parity.ts : i18n parity: ok |  |
| Catalogue bilingue : mentions, soutien, import/export, mise à jour et sources | SPEC §12 | fait | src/i18n/fr.json:65 ; src/i18n/fr.json:139 ; src/i18n/fr.json:259 ; parité FR/EN exécutée |  |
| Nombre annoncé de 305 chaînes | SPEC §12 | fait | SPEC §12 corrigée : 309 |  |
| Mobile sous 640 px | SPEC §13 | fait | src/ui/useLayout.ts:5 ; src/screen/Screen.css:1 |  |
| Tablette 640–1023 px : écran élargi | SPEC §13 | fait | src/ui/useLayout.ts:6 ; src/screen/Screen.css:51 |  |
| Tablette : feuille large de 640 px | SPEC §13 | fait | src/sheets/SheetHost.css:40 |  |
| Desktop dès 1024 px : grille 1fr 400px | SPEC §13 | fait | src/screen/Screen.css:57 |  |
| Desktop : panneau d’ajout permanent | SPEC §13 | fait | src/screen/Screen.tsx:124 ; src/screen/Screen.tsx:125 |  |
| Desktop : footer | SPEC §13 | fait | src/screen/Screen.tsx:124 ; src/screen/Screen.tsx:125 |  |
| Desktop : dialogues centrés | SPEC §13 | fait | src/sheets/SheetHost.css:162 |  |
| Zéro scroll écran principal | SPEC §13 | partiel | src/screen/Screen.css:2 ; e2e/screen.spec.ts:118 | Exécuter le test et la recette visuelle : overflow hidden seul ne prouve pas l’absence de contenu tronqué. |
| Test zéro scroll 320 × 568 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 375 × 553 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 375 × 667 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 390 × 844 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 430 × 932 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 820 × 1180 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 1280 × 800 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Test zéro scroll 1440 × 900 | SPEC §13 | fait | e2e/screen.spec.ts:100 ; e2e/screen.spec.ts:104 ; e2e/screen.spec.ts:118 (lu, non exécuté) |  |
| Conformité globale WCAG 2.2 AA | SPEC §14 | partiel | src/styles/base.css:24 ; src/screen/UpdatePrompt.css:57 ; src/sheets/SheetHost.tsx:151 | Réaliser l’audit de contrastes, cibles et lecteurs d’écran : la fermeture de mise à jour mesure déjà 36 px de large. |
| Graphique role img | SPEC §14 | fait | src/chart/DitherChart.tsx:50 |  |
| Résumé du graphique à jour | SPEC §14 | partiel | src/screen/ChartCard.tsx:74 ; src/screen/ChartCard.tsx:168 | Aligner le résumé SVG sur l’heure explorée : seul aria-valuetext du curseur suit actuellement l’exploration. |
| Exploration par véritable input range | SPEC §14 | fait | src/chart/Explore.tsx:74 ; src/chart/Explore.tsx:82 ; src/chart/Explore.css:4 |  |
| Range superposé au graphique | SPEC §14 | fait | src/chart/Explore.tsx:74 ; src/chart/Explore.tsx:82 ; src/chart/Explore.css:4 |  |
| Range aria-valuetext | SPEC §14 | fait | src/chart/Explore.tsx:74 ; src/chart/Explore.tsx:82 ; src/chart/Explore.css:4 |  |
| Repères en vrais boutons | SPEC §14 | fait | src/chart/Marks.tsx:30 ; src/chart/Marks.tsx:32 ; src/i18n/fr.json:33 |  |
| Repères aria-label avec nom | SPEC §14 | fait | src/chart/Marks.tsx:30 ; src/chart/Marks.tsx:32 ; src/i18n/fr.json:33 |  |
| Repères aria-label avec heure | SPEC §14 | fait | src/chart/Marks.tsx:30 ; src/chart/Marks.tsx:32 ; src/i18n/fr.json:33 |  |
| Repères aria-label avec commandes clavier | SPEC §14 | fait | src/chart/Marks.tsx:30 ; src/chart/Marks.tsx:32 ; src/i18n/fr.json:33 |  |
| Toast role status | SPEC §14 | fait | src/screen/Toast.tsx:28 |  |
| Toast aria-live polite | SPEC §14 | fait | src/screen/Toast.tsx:28 |  |
| Feuilles role dialog | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:151 |  |
| Feuilles aria-modal true | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:151 |  |
| Feuilles tabindex -1 | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:151 |  |
| Fond des feuilles aria-hidden | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:61 |  |
| Focus sur feuille à l’ouverture | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:74 |  |
| Focus piégé dans la feuille | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:86 |  |
| Focus rendu au bouton d’origine | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:54 ; e2e/screen.spec.ts:86 (test lu) |  |
| Échap retourne ou ferme les feuilles | SPEC §14 ; §8.5 | fait | src/sheets/SheetHost.tsx:82 |  |
| Cibles de 44 px minimum | SPEC §14 | partiel | × de la mise à jour en 44 × 44 (`src/toast/Toast.css`) ; pastilles `.text-action` avec cible de 44 px (`src/ui/RoundButton.css`), test `e2e/intakes.spec.ts` « actions texte » ; mesure globale en V4-5 | Mesurer toutes les cibles en recette (V4-5). |
| Aucune information portée par la couleur seule | SPEC §14 | partiel | src/screen/ChartCard.tsx:118 ; src/chart/Marks.tsx:33 ; src/chart/DitherChart.tsx:41 | Contrôler chaque état au rendu et avec lecteur d’écran : texte et glyphes existent déjà pour la tendance. |
| Clés i18n v4 sans usage dans le code (58) | SPEC §12, i18n | absent | 0 occurrence hors JSON : `toast.region`, `toast.count`, `chart.nowTag`, `tour.step`, `tour.skip`, `tour.prev`, `tour.next`, `tour.done`, `tour.again`, `tour.1.title`, `tour.1.text`, `tour.2.title`, `tour.2.text`, `tour.3.title`, `tour.3.text`, `tour.4.title`, `tour.4.text`, `tour.5.title`, `tour.5.text`, `intakes.emptyFirst`, `header.stats`, `sheet.title.stats`, `sheet.backShort.stats`, `stats.week`, `stats.month`, `stats.thisWeek`, `stats.lastWeek`, `stats.range`, `stats.prevWeek`, `stats.nextWeek`, `stats.prevMonth`, `stats.nextMonth`, `stats.refLine`, `stats.legendLow`, `stats.legendHigh`, `stats.pickDay`, `stats.dayDetail`, `stats.dayNone`, `stats.openDay`, `stats.dayAria`, `stats.dayFuture`, `stats.avgDay`, `stats.avgBed`, `stats.avgLast`, `stats.avgLastSub`, `stats.nights`, `stats.nightsValue`, `stats.nightsSub`, `stats.daysCounted`, `stats.note`, `journal.stats`, `edit.drink`, `edit.less`, `edit.more`, `learn.diagram.drink`, `learn.diagram.blood`, `learn.diagram.half`, `learn.diagram.aria` | Brancher avec les écrans v4 (prise en main, Suivi, Modifier, Comprendre, toasts, tête de lecture). |
| Clés v3 hors catalogue v4 encore utilisées (14) | SPEC §12, i18n | différent | `journal.week`, `journal.weekAria`, `storage.unavailable`, `bed.tooLate`, `bed.anytime`, `learn.now`, `learn.halfLife`, `sources.formulaAria`, `toast.updateGeneric`, `learn.phase.rising`, `learn.phase.falling`, `learn.phase.current`, `learn.phase.risingText`, `learn.phase.fallingText` (consommateurs : `JournalSheet.tsx:46-47`, `Screen.tsx:108`, `BedSheet.tsx:34`, `LearnSheet.tsx`, `SourcesSheet.tsx:30`, `UpdatePrompt.tsx:80`, `NewsSheet.tsx:37`) | Migrer chaque consommateur vers les clés v4, puis retirer ces clés (cible : 309). |
| Pictogramme de l’en-tête de Modifier en pixels pleins (trouvé au rendu) | DESIGN §5.3, §6 | fait | `SheetHost.css` : `.sheet__header svg:not(.pictogram)` ; `e2e/intakes.spec.ts` « pictogramme de l’en-tête » |  |
| Id importé avec guillemet : glisser le repère sans erreur (relecture) | SPEC §9.3 | fait | `Marks.tsx` : `CSS.escape` ; `e2e/intakes.spec.ts` « guillemet » |  |
| Pile atteignable au clavier : le focus la déplie (relecture) | SPEC §9.1, §14 | fait | `Toaster.tsx` (`onFocus` en `:focus-visible`) ; `e2e/toasts.spec.ts` « au clavier » |  |
| Pause « toucher » levée même si le relâchement a lieu hors de la pile (relecture) | SPEC §9.1 | fait | `Toaster.tsx` (écoute `pointerup` sur la fenêtre) ; `e2e/toasts.spec.ts` « relâché hors » |  |

### DESIGN §0 à §8

| Exigence | Source | État | Preuve | Action |
|---|---|---|---|---|
| Aucun dégradé CSS nulle part | DESIGN §0.1 | fait | `scripts/check-forbidden.ts:9` (RULES `gradient`) ; `rg 'gradient' src` : 0 résultat |  |
| Courbe, barres du suivi, pictogrammes et grain du logo en pixels carrés | DESIGN §0.1 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 Grain stochastique `nz`/`vnz` pour courbe, suivi, panache du dock, schéma de Comprendre | DESIGN §0.2, §4.2 | fait | `noise.ts` partout : courbe, suivi, panache, schéma de Comprendre |  |
| Bayer 4×4 réservé au minuscule (pictos 16 × 16, logo) | DESIGN §0.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Jamais de trame sous du texte, pas de fond tramé | DESIGN §0.3 | fait | aucun fond tramé : `rg 'background-image\|pattern' src --glob '*.css'` : 0 résultat |  |
| v4 Panache du dock effacé quand un texte passe dessus (bandeau d'heure, toast) | DESIGN §0.3, §5.2 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| Le mouvement porte une information, aucune animation permanente | DESIGN §0.4 | fait | aucune boucle au repos : `rg 'infinite' src` : 0 résultat. Ponctuels : `Dock.css:66`, `Explore.css:24`, `Launch.css` |  |
| Un seul écran, aucune route, feuilles ou dialogues | DESIGN §0.5 | fait | `src/App.tsx`, `src/sheets/SheetHost.tsx:42-120` ; `rg 'react-router' src package.json` : 0 résultat |  |
| Zéro scroll sur l'écran principal de 320 × 568 au desktop | DESIGN §0.6 | partiel | `Screen.css:2-3` (`100dvh`, `overflow: hidden`) ; e2e `e2e/screen.spec.ts:104` joue les tailles | Rejouer l'e2e quand l'en-tête (icône Suivi), la tête de lecture et le dock changent |
| La couleur ne porte jamais l'info seule | DESIGN §0.7 | partiel | passé/projection : densité + pointillé `dither.ts:49-58` OK ; zone au coucher : `BedRow.tsx` (texte) ; sélection : `Marks.css:6` fond + `scale(1.18)` OK ; la future tête de lecture n'est qu'une colonne `--accent` (étiquette « Maintenant » absente) | Ajouter l'étiquette « Maintenant » en tête de lecture |
| Un seul accent `--accent` : actions et « Maintenant » | DESIGN §0.8 | partiel | `Explore.css:22-24` accent pour l'heure d'ajout ; `Marks.css:6` accent pour la sélection. Colonne « Maintenant » actuelle en `--fg` : `DitherChart.css:10` | Passer la colonne Maintenant en `--accent` (tête de lecture) |
| Ni ombre, ni flou, ni glassmorphism ; filets de 1 px | DESIGN §0.9 | fait | `check-forbidden.ts:10-11` ; `tokens.css:42` `--hairline: 1px` |  |
| Rayons natifs | DESIGN §0.9 | fait | `tokens.css:31-39` (voir §5.1) |  |
| Ni emoji ni bibliothèque d'icônes ; SVG maison | DESIGN §0.10 | partiel | `src/ui/icons.tsx` en maison ; mais glyphes texte `▲ ▼ ○` dans `ChartCard.tsx:25-29` et `✓` dans `JournalSheet.tsx:36` | Remplacer les glyphes par des SVG ou des pictos (SPEC dit `▼ En baisse`, à confirmer) |
| Tout chiffre de caféine du modèle dit « estimé » ou préfixé « ≈ » | DESIGN §0.11 | partiel | `ChartCard.tsx:68-73` (`read.estimateAt`, `mark.caption` avec `≈`) ; barres de la semaine sans mention : `JournalSheet.tsx:48` n'a qu'un `aria-label` | Vérifier chaque valeur à l'écran (Suivi : jauges, tuiles) |
| Nom « dose » en minuscules, sans point final | DESIGN §1.1 | fait | `rg '"app.name"' src/i18n/*.json` ; `Logo.tsx:26` |  |
| Symbole = grain en pixels carrés Bayer 4×4, sans contour, dégradé, ombre | DESIGN §1.1 | fait | `bean.ts:50-55` ; `Logo.css:3` aplat |  |
| Ellipse à −38°, demi-axes 0,46 × 0,32 | DESIGN §1.2 | fait | `bean.ts:12` (−38°), `bean.ts:45` (0,46, 0,32) |  |
| Sillon `w = 0,075·sin(π·u/a)`, 86 % du grand axe | DESIGN §1.2 | fait | `bean.ts:16` (0,075) ; `bean.ts:46` `abs(u) < 0.396` = 0,86 × 0,46 |  |
| Trame : seuil `(B + 0,5) / 16` | DESIGN §1.2 | fait | `bean.ts:54` |  |
| Pixel `1 − gap` : 0,12 en grand, 0,08 icône, 0 à 32 px et moins | DESIGN §1.2 | fait | `Logo.tsx:26` (0,12 plein, 0 minimal) ; `generate-icons.ts:30-34` (0,08 icônes, 0 favicons) |  |
| Généré par `bean.ts` (pur, testé), SVG et PNG au build | DESIGN §1.2 | fait | `bean.test.ts` ; `scripts/generate-icons.ts:1` ; CI `check:icons` |  |
| Version Plein 24 × 24 : logo, icône PWA, carte « À propos » | DESIGN §1.3 | fait | `bean.ts:12` ; `Logo.tsx:15` (`full` dans les réglages) |  |
| Version Diffusion 28 × 28, jamais sous 96 px | DESIGN §1.3 | partiel | grille `bean.ts:12` ; `rg "'diffusion'" src` : défini mais non utilisé ; lancement utilise `full` : `Launch.tsx:6` | Le lancement v4 doit utiliser le grain de diffusion à ≥ 96 px (§8.1 dit « grain », à trancher, voir contradictions) |
| Version Minimal 16 × 16 : favicon, en-tête 14 px | DESIGN §1.3 | fait | `Logo.tsx:15-16` (14 px) ; `generate-icons.ts:35-36` |  |
| v4 Wordmark : Mona Sans `wdth` 125, graisse 760, −0,02em, minuscules | DESIGN §1.4 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Tagline « Vois ce que tu bois. » / « See what you drink. » | DESIGN §1.4 | fait | `Launch.tsx:35` `app.tagline` ; `index.html:9` | Vérifier la clé dans `en.json` |
| v4 Couleurs du logo : sombre `#F7A928`/`#F8EEDB`/`#0D0A08`, clair `#B4560E`/`#120D09`/`#F7EEDC` | DESIGN §1.5 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Ne jamais poser l'ambre vif sur la crème | DESIGN §1.5 | fait | `--past` clair différent du sombre : `tokens.css:15` | Recontrôler après le passage aux tokens v4 |
| v4 Icônes PWA : ambre `#F7A928` sur espresso `#0D0A08` | DESIGN §1.6 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| `icon-maskable-512` : grain ≤ 69 % du côté | DESIGN §1.6 | fait | `generate-icons.ts:30` commentaire ; cellule 17 × 24 = 408 / 512 = 79,7 % de la grille, mais le grain occupe ≈ 69 % | Mesurer les pixels allumés sur le PNG |
| `apple-touch-icon` 180 px, fond espresso sans transparence | DESIGN §1.6 | fait | `generate-icons.ts:32,46` (`flatten`) |  |
| `favicon.svg`, `favicon-32.png`, `favicon-16.png` au pixel près | DESIGN §1.6 | fait | `generate-icons.ts:33-34,38` ; `public/favicon.svg` (`crispEdges`) |  |
| `manifest` : `background_color` et `theme_color` espresso v4 | DESIGN §1.5 (implicite) | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--bg` `#0D0A08` / `#F7EEDC` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--s1` `#1A1410` / `#EEE1C6` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--s2` `#2A211A` / `#E3D2B2` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--sheet` `#1A1410` / `#F7EEDC` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--sep` `#3A2E24` / `#D2BF9C` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--grabber` `#55463A` / `#B7A27E` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--fg` `#F8EEDB` / `#120D09` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--muted` `#B8A88D` / `#54473A` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--grid` `#3A2E24` / `#D2BF9C` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--past` `#F7A928` / `#B4560E` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--fut` `#B9661C` / `#C77A33` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--line` `#FFD68A` / `#120D09` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--ghost` `#F8EEDB` / `#120D09` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--accent` `#F7A928` / `#9B4A0C` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--on-accent` `#0D0A08` / `#F7EEDC` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `--seg-on` `#3A2E24` / `#F7EEDC` | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Structure `light-dark(clair, sombre)` avec `data-theme` | DESIGN §2.4 | fait | `tokens.css:3,6,71-72` | Garder |
| Voile `rgba(13,10,8,.25)` derrière Ajouter et Modifier | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Voile `rgba(13,10,8,.55)` derrière les autres feuilles | DESIGN §2.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Voile du projecteur `rgba(17,17,15,.66)` (prise en main) | DESIGN §5.2 bis | fait | Voile `rgba(13,10,8,.66)` (décision du 2026-12-09) : `Tour.css` |  |
| v4 Contrastes WCAG des 9 paires du tableau | DESIGN §2.3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Texte ≥ 4,5:1, graphiques ≥ 3:1 | DESIGN §2.3 | partiel | non vérifiable avant le passage aux tokens v4 ; `--past` clair v4 = 3,8 sur `--s1` | Vérifier après les tokens |
| Thèmes Auto / Clair / Sombre | DESIGN §2.4 | fait | `theme.ts:3` ; `tokens.css:71-72` |  |
| Une balise `<meta name="theme-color">` par thème | DESIGN §2.4 | fait | Décision : une balise réécrite par script (`theme.ts`) ; DESIGN §2.4 corrigée | Valeurs v4 en V4-3. |
| `THEME_COLOR` aux valeurs v4 (`#0D0A08` / `#F7EEDC`) | DESIGN §2.4 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 Mona Sans seule, variable largeur 75–125 et graisse 200–900, woff2 auto-hébergé | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Repli `system-ui, sans-serif` | DESIGN §3 | partiel | `tokens.css:27` `system-ui` OK, mais derrière `Instrument Sans Fallback` | Recalculer les métriques du repli pour Mona Sans |
| Pas de Google Fonts à l'exécution | CLAUDE.md | fait | `rg 'fonts.googleapis' src index.html` : 0 résultat |  |
| Préchargement de la police | (vite) | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 `wdth 125` réservé à la valeur principale et au wordmark | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Chiffres tabulaires partout | DESIGN §3 | fait | `base.css:15` `font-variant-numeric: tabular-nums` sur `body` |  |
| Ni monospace, ni capitales, ni interlettrage positif | DESIGN §3 | fait | `check-forbidden.ts:11-12` ; `rg 'letter-spacing: [0-9]' src` à vérifier : `NewsSheet.css:48` `letter-spacing: normal` (0) |  |
| Capitale initiale du titre | (DESIGN §3 « pas de capitales ») | partiel | `Header.css:44` `::first-letter { text-transform: capitalize }` : ni `uppercase` (donc passe le grep), mais c'est une capitale forcée | Vérifier avec la personne si c'est toléré ; sinon passer par `i18n` |
| v4 Valeur principale : 50 px mobile, 66 / 76 px tablette / desktop | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 Valeur principale : −0,025em, `line-height: .92`, graisse 760 | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Wordmark en-tête 20 px, 125, 760, −0,02em | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` ; < 375 px : titre sur deux lignes, date et point masqués | Repli à valider (prototype : wordmark 13 px). |
| Wordmark lancement 44 px | DESIGN §3, §8.1 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Titre d'écran 24 px mobile, 30 px tablette / desktop, graisse 620, −0,015em | DESIGN §3 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| Titre de feuille 20 px, 17 px avec retour, 600, −0,01em | DESIGN §3 | fait | `tokens.css:32-33,46` ; `SheetHost.css:130-131` |  |
| Corps 15–16 px, secondaire 13–14 px, axes 11–12 px | DESIGN §3 | fait | `tokens.css:35-37` ; `tokens.css:77-78` |  |
| `mg` plus petit que la valeur, largeur normale, `--muted` | DESIGN §3 | partiel | `ChartCard.css:24` `.chart-card__unit` 20 px, `--muted` OK ; largeur 100 par défaut | Vérifier l'alignement avec la valeur élargie |
| 320 px : la valeur réduite tient | DESIGN §3 + §7 | partiel | `ChartCard.css:94-95` valeur 44 px sous 360 px | Recalculer avec la valeur à 50 px élargie |
| Heures : `14h20` (formateur maison), `2:20 pm` (`Intl`) | DESIGN §3 | fait | `src/i18n/format.ts` (`formatHour`, `formatTime`) | Lire `format.ts` pour confirmer `8h00` |
| Axes `6h 10h 14h 18h 22h 2h` | DESIGN §3 | fait | `Axis.tsx:8` |  |
| Grille 96 × 46 mobile, 160 × 64 tablette, 200 × 70 desktop | DESIGN §4.1 | fait | `dither.ts:76-80` |  |
| Pixel allumé de 0,8 cellule | DESIGN §4.1 | fait | `dither.ts:22` `pixel` (`.1 .1 h.8 v.8`) |  |
| Un `<path>` SVG par calque, `crispEdges` | DESIGN §4.1 | fait | `DitherChart.tsx:49-57` |  |
| Axe X de 6h à 2h | DESIGN §4.1 | fait | `Axis.tsx:8` |  |
| v4 Trame stochastique : cellule allumée si `intensité > nz(col, ligne, graine)` | DESIGN §4.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Intensité `(0,06 + 0,94·((r+0,5)/h)^1,5)·densité` | DESIGN §4.2 | fait | `dither.ts:19-21` |  |
| v4 `src/chart/noise.ts` pur, testé : `nz`, `vnz` | DESIGN §4.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Passé : densité 1, `--past`, trait continu `--line` | DESIGN §4.2 | fait | `DitherChart.tsx:50-54,57` ; `DitherChart.css:4,9` |  |
| Projection : densité 0,5, `--fut`, trait pointillé | DESIGN §4.2 | fait | `DitherChart.tsx:57` (`step 2`) ; `dither.ts:58` |  |
| Aperçu : 0,34, `--ghost`, pointillé | DESIGN §4.2 | fait | `DitherChart.tsx:65-70` | Le seuil est « fixe » : devient `nz` avec graine fixe |
| v4 Poussière : jusqu'à 5 cellules, `0,13·e^(−(k−1)/1,2)`, ×0,6 en projection | DESIGN §4.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 La poussière ne touche jamais le trait `--line` | DESIGN §4.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 Frisson : graine `40 + floor(t/70)`, part décroissante 100 % → 0 en 900 ms, `nz(x,y,99) < t/900` | DESIGN §4.2, §8 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Le grain ne scintille pas quand la courbe change | DESIGN §4.2 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 Barres de la semaine et carrés du calendrier au même grain | DESIGN §4.2, §5.4 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Échelle `yMax = max(200, ceil((pic+150)/100)×100)` | DESIGN §4.3 | fait | `dither.ts:14-16` ; `dither.test.ts` |  |
| Graduations tous les 100 mg | DESIGN §4.3 | fait | Décision : pas adaptatif gardé (`dither.ts`) ; DESIGN §4.3 corrigée |  |
| Échelle calculée sans l'aperçu | DESIGN §4.3 | fait | `ChartCard.tsx:89` `yMax(Math.max(0, ...model.values))` ; l'aperçu est à part (`ChartCard.tsx:145`) |  |
| v4 Tête de lecture : colonne `--accent` d'une cellule, pixel 0,8, toutes les lignes, aujourd'hui seulement | DESIGN §4.4 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| v4 Étiquette « Maintenant » (11 px 650, fond accent, rayon 6 px) en haut | DESIGN §4.4 | fait | `noise.ts`, `dither.ts` (seuil `nz`, poussière, `flat`), `DitherChart.tsx`, `Explore.tsx` (étiquette), `StatsSheet.tsx` ; tests `noise.test.ts`, `dither.test.ts`, `e2e/screen.spec.ts` |  |
| Coucher : trait pointillé `--muted` | DESIGN §4.4 | fait | `DitherChart.tsx:35,56` ; `DitherChart.css:8` |  |
| Heure explorée : trait `--fg`, carré 2 × 2, bulle | DESIGN §4.4 | fait | `Explore.css:21` ; `Explore.tsx` (`Bubble`) ; `Explore.css:26-38` | Contrôler le carré 2 × 2 dans `Explore.tsx` |
| Heure d'ajout : trait pointillé accent, bulle accent, pas de ±15 min | DESIGN §4.4 | fait | `Explore.css:22,41` ; `pick.ts` (`STEP_MS`) |  |
| Prise : repère rond 22 px, pictogramme 12 px, fond `--s2` | DESIGN §4.4 | fait | `Marks.css:4` ; `Marks.tsx` | Contrôler la taille 12 px du pictogramme |
| Prise sélectionnée : `--accent`, ×1,18, trait vertical `--fg` | DESIGN §4.4 | fait | `Marks.css:6` | Trait vertical : lire `Marks.tsx` |
| Glisser-déposer : contour pointillé accent, bulle `17h30 · +12 mg au coucher` | DESIGN §4.4 | fait | `Explore.css:42-48` `.explore__zone` ; `chart.hint.drop` |  |
| Nouvelle prise : tick accent qui s'estompe + courbe qui se transforme | DESIGN §4.4 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Carte 18, feuille 22 haut, groupe 14, bouton 16, puce 16 | DESIGN §5.1 | fait | `tokens.css:31-35` |  |
| Segmenté 10 / 8, toast 14, rond 999 | DESIGN §5.1 | fait | `tokens.css:36-39` |  |
| En-tête : grain 14 px + `dose · ven. 4 déc.` à gauche | DESIGN §5.2 | fait | `Header.tsx:25-31` ; `Logo.tsx:15-16` |  |
| Titre `Aujourd'hui` sous la date, 28 px | DESIGN §5.2 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| v4 En-tête à droite : jour −, jour +, **Suivi** (3 barres), Réglages, ronds 36 px dans cibles 44 | DESIGN §5.2 | fait | `Header.tsx` : jour −, jour +, Suivi, Réglages ; ≤ 359 px : titre sur deux lignes à 16 px, wordmark, logo et date masqués (`Header.css`) ; `e2e/screen.spec.ts` « titre long » | Repli 320 px à valider par Andréa. |
| Carte du graphique, hauteur fixe 322 px | DESIGN §5.2 | partiel | `ChartCard.css:2` `flex: 1 1 322px` (base, pas fixe) ; `ChartCard.css:121` 400 px tablette | Trancher « fixe » ou souple (replis de §7) |
| Ligne de lecture : valeur + pastille (tendance `▼`, ⓘ ; `+ Ajouter à 17h30` ; Modifier et Supprimer) | DESIGN §5.2 | fait | `ChartCard.tsx:108-127` |  |
| Légende gauche : `Estimation à 14h20, maintenant` ou prise sélectionnée | DESIGN §5.2 | fait | `ChartCard.tsx:66-73,131` |  |
| Légende droite : `Maintenant` / `Fermer` lien souligné | DESIGN §5.2 | fait | `src/screen/ChartCard.tsx` : `text-action text-action--small` |  |
| Axe des heures puis ligne d'aide | DESIGN §5.2 | fait | `ChartCard.tsx:189,192` |  |
| Rangée Coucher : carte 56 px, `Au coucher, 23h00`, zone, `≈ 30 mg`, chevron | DESIGN §5.2 | fait | `BedRow.css:3` 56 px ; `BedRow.tsx` |  |
| Prises : 2 dernières + `Tout voir` avec le compte du jour | DESIGN §5.2 | fait | `e2e/screen.spec.ts:23` (2 lignes) ; `RecentIntakes.tsx` |  |
| Dock : 3 raccourcis + bouton + accent 56 px | DESIGN §5.2 | fait | `Dock.css:15,76-77` |  |
| Dock : fond `--bg` | DESIGN §5.2 | fait | `Dock.css:6` |  |
| v4 Dock : filet de pixels en bord haut (pixel `--fut` 2 × 2 px tous les 6 px, `background-image` SVG) | DESIGN §5.2 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 Dock : panache de grain 57 px, cellules 3 px `--fut`, densité `0,5·t^1,7` × `0,35 + 1,1·vnz(x/9, y/6)`, `pointer-events: none` | DESIGN §5.2 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| v4 Panache : opacité 0 en .2 s `ease-out` quand un bandeau ou un toast passe dessus | DESIGN §5.2 | fait | `Dock.css` (filet), `DockPlume.tsx`, `dockPlume.ts` ; tests `dockPlume.test.ts`, `e2e/dock-plume.spec.ts` ; panache sous les cartes (décision du 2026-12-10) |  |
| Bandeau `Ajout à 17h30 · Maintenant` au-dessus du dock | DESIGN §5.2 | fait | `Dock.tsx:36-45` ; `Dock.css:92-108` |  |
| Compteur de prises 1, 2, 3, puis `9+` | DESIGN §5.2 | fait | `Dock.tsx:20` `badgeLabel` ; `e2e/screen.spec.ts:59` |  |
| v4 Visite guidée de 5 étapes au premier lancement, passable, relançable depuis Réglages | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 Projecteur : voile `rgba(17,17,15,.66)`, `clip-path: path(evenodd, …)`, contour accent 2 px, passe les touchers dans la zone | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 Glissement du projecteur 0,28 s ; fixe en mouvement réduit | DESIGN §5.2 bis, §8 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 Carte : fond `--sheet`, filet `--sep`, rayon 16, au-dessus ou en dessous | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 Carte : « Prise en main · 2 sur 5 », `Passer`, titre 18/600, texte 15 `--muted` | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 Points de progression (pixels carrés 6 px, actif 16 px accent), `Retour`, `Suivant` → `C'est parti` | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| v4 5 étapes : courbe, dock (essayable), heure sur la courbe, Coucher, en-tête | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| Rien posé sur l'écran hors visite ; liste vide : « Aucune prise ce jour… » | DESIGN §5.2 bis | fait | Visite démontée hors visite (`App.tsx`) ; liste vide : `intakes.emptyFirst` (`RecentIntakes.tsx`) |  |
| Tablette et desktop : zones mesurées en `getBoundingClientRect`, étape dock = panneau d'ajout | DESIGN §5.2 bis | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` ; desktop : panneau d'ajout ; tablette : dock (DESIGN §5.6) |  |
| Mobile : feuille du bas avec poignée 36 × 5 px | DESIGN §5.3 | fait | `SheetHost.css:77-83` |  |
| En-tête fixe : retour, pictogramme (Modifier seulement), titre, croix dans un rond de 30 px | DESIGN §5.3 | fait | `SheetHost.css:87-130` ; `.sheet__close > span` 30 px (l.116) |  |
| Hauteurs : Ajouter 396, Modifier 360, Journal 640, Coucher et Raccourci 560, Comprendre 660, Réglages / Sources / Mentions 800 | DESIGN §5.3 | fait | `sheetStack.ts:8-19` | Hauteur Modifier : 360 (§5.3) contre 540 (§5.4), contradiction |
| Hauteur max : écran moins 44 px | DESIGN §5.3 | fait | `SheetHost.css:47` `max-height: calc(100dvh - 44px)` |  |
| Marge du bas `max(34px, safe-area + 16px)` | DESIGN §5.3 | fait | `SheetHost.css:149` |  |
| Tablette : 640 px de large, centrée | DESIGN §5.3 | fait | `SheetHost.css:45` `max-width: 640px` |  |
| Desktop : boîte centrée avec fondu, sans poignée, non glissable | DESIGN §5.3 | fait | `SheetHost.css:158-176` ; `SheetHost.css:177` `cursor: auto; touch-action: auto` | Vérifier l'absence de poignée dans `SheetHost.tsx` |
| Ajouter et Modifier : voile léger | DESIGN §5.3 | fait | `sheetStack.ts:34-36` ; `SheetHost.css:35` |  |
| Feuille Journal 640 px (feuille « Suivi » 800 px en §5.4) | DESIGN §5.3 / §5.4 | fait | `sheetStack.ts:11` Journal 640 ; Suivi (800) est une autre feuille, en V4-2 |  |
| Bandeau `--fg` 48 px (50 en desktop), à 116 px du bas, 152 px avec bandeau d'heure | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Contenu : picto, texte court, action en pastille inversée | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Pile de 3 façon Sonner : rangs −14 px / .95, −28 px / .9, origine en bas, contenu masqué | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Ajouts répétés : un seul toast `×3`, minuteur remis à zéro, `Annuler` retire tout | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Déplier la pile au toucher / survol, 8 px d'écart, `Annuler` par toast | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Fermer en glissant vers le bas (45 px ou 0,11 px/ms), résistance vers le haut | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Durées : 5 s ajout, 6 s suppression, 8 s import ; pause pile dépliée, touchée, feuille, onglet masqué | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Mouvement : entrée `translateY(140 %)`, sortie sur place −12 px, `transform .4s ease`, `opacity .3s ease` | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Mouvement réduit : seul le fondu reste | DESIGN §5.4 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Toasts cachés tant qu'une feuille est ouverte | DESIGN §5.4 | fait | `Toast.tsx:25` prop `hidden` |  |
| Variante mise à jour : marges 12 px, texte 14, « **dose 1.1** est prête » | DESIGN §5.4 | fait | `UpdatePrompt.css:3-4,16,24` |  |
| Pastille `Recharger` 32 px inversée, 13/600 | DESIGN §5.4 | fait | `UpdatePrompt.css:44-53` |  |
| Lien `Nouveautés` 13 px souligné ; `×` 70 %, cible 36 × 44 | DESIGN §5.4 | fait | `UpdatePrompt.css:55-61` (13 px, 500) ; l.60 36 px, opacité .7 |  |
| Reste jusqu'à l'action | DESIGN §5.4 | fait | `UpdatePrompt.tsx` (pas de minuteur) | Vérifier |
| v4 Feuille Suivi 800 px ouverte par l'icône d'en-tête ou le Journal | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 Segmenté `Semaine \| Mois`, période avec chevrons ronds | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 Semaine : 7 barres au grain, `--past`, barre sélectionnée `--line`, jour en gras, ligne pointillée 400 mg « repère EFSA », jours à venir 45 % | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` ; trame Bayer pour l'instant | Grain stochastique en V4-3. |
| v4 Mois : calendrier 7 colonnes, carrés 8 × 8 au grain, densité mg/400, contours accent / `--fg`, légende | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` ; trame Bayer pour l'instant | Grain stochastique en V4-3. |
| v4 Carte détail : « Touche un jour… », « 180 mg bus · ≈ 61 mg au coucher · dernière à 16h45 », `Voir ce jour` | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 4 tuiles 2 × 2 : moyenne/jour, au coucher, dernière boisson, nuits au-dessus du repère | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 Note : « Des estimations et des repères, jamais des objectifs. » | DESIGN §5.4 | fait | `src/engine/stats.ts` (+ test), `src/sheets/StatsSheet.tsx`, `Header.tsx`, `JournalSheet.tsx` ; `e2e/stats.spec.ts` |  |
| v4 Segmenté des catégories et rangée de boissons, boisson de la prise cochée | DESIGN §5.4 | absent | `EditSheet.tsx:19-37` : quantité et heure seulement | Réutiliser `AddForm` |
| v4 Quantité −/+ 10 mg | DESIGN §5.4 | fait | `src/sheets/EditSheet.tsx` ; `e2e/intakes.spec.ts` |  |
| Heure −/+ 15 min | DESIGN §5.4 | fait | `EditSheet.tsx:27-33` |  |
| Supprimer et Terminé | DESIGN §5.4 | fait | `EditSheet.tsx:36-37` |  |
| Hauteur 540 px (contre 360 en §5.3) | DESIGN §5.4 | fait | `src/sheets/EditSheet.tsx`, `src/sheets/ui/DrinkPicker.tsx`, `sheetStack.ts` (540) ; `e2e/divers.spec.ts` |  |
| Le pictogramme dans l'en-tête de Modifier | DESIGN §5.3 | absent | `rg 'icon' src/sheets/registry.tsx` : 0 résultat ; `SheetHost.tsx:12` prévoit `icon?` mais `EditSheet` n'en fournit pas | Vérifier à l'écran ; sinon fournir le pictogramme de la boisson |
| Carte « prête » `--s2`, grain minimal dans un carré `--bg`, CTA accent `Recharger` | DESIGN §5.4 | fait | `NewsSheet.css:1-27` |  |
| Versions 18/600 avec filet `--sep` | DESIGN §5.4 | fait | `NewsSheet.css:34-45` |  |
| Groupes 13 px `--muted`, entrées 15 px, puce carrée 5 px `--accent` | DESIGN §5.4 | fait | `NewsSheet.css:50,52-53` (groupes en 500 ; non spécifié) |  |
| v4 Schéma animé en tête : carte `--s2`, rayon 14, padding 14, SVG 96 × 30 cellules, tasse `--muted` | DESIGN §5.4 bis | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 120 grains, phase `(t/6400 + nz(j)) mod 1`, sortie 12 %, présence 50 % `--past`, disparition 38 % `--fut` | DESIGN §5.4 bis | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 Cadence pixel : 110 ms, ≈ 9 images/s | DESIGN §5.4 bis, §8 | absent | idem |  |
| v4 Légende hors trame : `Boisson` · `Dans le sang · 45 min` · `½ en 5 h` selon le réglage | DESIGN §5.4 bis | absent | idem |  |
| v4 Tourne feuille ouverte et page visible ; image fixe en mouvement réduit | DESIGN §5.4 bis | absent | idem |  |
| v4 `role="img"` + `aria-label` phrase entière ; légende `aria-hidden` | DESIGN §5.4 bis | absent | idem |  |
| v4 Colonne de barres de pixels 22 px (remplace les pastilles numérotées) | DESIGN §5.4 bis | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 12 barres par phase, 0,55 cellule de haut, longueur 1 à 6 suivant la courbe | DESIGN §5.4 bis | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| v4 Couleurs : passées `--fg`, en cours `--accent`, à venir `--muted` 55 % | DESIGN §5.4 bis | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Phase en cours : texte « · maintenant » dans le titre | DESIGN §5.4 bis | fait | `LearnSheet.tsx:49` `learn.phase.current` |  |
| Segmenté : piste `--s2` de 36 px | DESIGN §5.5 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Pastille `--seg-on` qui glisse en `translateX` | DESIGN §5.5 | fait | `Segmented.css:20-22` |  |
| CTA : aplat `--accent` 52 px, texte `--on-accent` 17/600 | DESIGN §5.5 | partiel | `AddSheet.css:174` 16 px (à lire) ; `edit__done` à vérifier | Lire `AddSheet.css` `.add__cta` |
| Bouton rond `--s2`, 30 à 40 px, cible 44 | DESIGN §5.5 | fait | `RoundButton.css:1-30` |  |
| Ligne de groupe : 48 à 62 px, séparateurs `--sep` | DESIGN §5.5 | fait | `Group.css:15,19` `min-height: 52px` |  |
| Lien `--fg` souligné, décalage 3 px, réservé aux vrais liens | DESIGN §5.5 | fait | `.link-button` réservé aux liens (Mentions légales du footer) ; actions migrées vers `.text-action` |  |
| Action texte : pastille 32 px (24 px en légende), fond `--s2`, 13-15/600, cible 44 | DESIGN §5.5 | fait | `src/ui/RoundButton.css` `.text-action` ; `Header.tsx`, `JournalSheet.tsx`, `Footer.tsx`, `ChartCard.tsx` ; test `e2e/intakes.spec.ts` « actions texte » |  |
| Pas à pas : `−` / `+` 44 px `--s1`, valeur 17/600 | DESIGN §5.5 | partiel | `EditSheet.tsx` `.edit__stepper` ; `AddSheet.css:134` 17/600 | Lire `EditSheet.css` et `AddSheet.css` |
| Cible tactile 44 × 44 minimum | DESIGN §5.5 | partiel | `--target: 44px` `tokens.css:42` ; `Segmented.css:30` ; `Dock.css:100` `dock__now` via `::after` | Passer un test Playwright qui mesure toutes les cibles |
| Focus `outline: 2px solid var(--accent)`, `:focus-visible` | DESIGN §5.5 | fait | `base.css:20-21` |  |
| Desktop : en-tête pleine largeur, logo, date, navigation de jour au centre, `Comprendre` et Réglages à droite | DESIGN §5.6 | fait | `Screen.css:55-56` ; `Header.css:65-70` ; `Header.tsx:42-46` | Le bouton Suivi s'ajoute |
| Colonne gauche : graphique, puis Coucher (320 px) et Prises | DESIGN §5.6 | fait | `Screen.css:57-58` `minmax(0, 320px)` |  |
| Colonne droite : panneau d'ajout permanent 400 px | DESIGN §5.6 | fait | `Screen.css:54` ; `AddPanel.css` |  |
| Footer 44 px : phrase, `Mentions légales et crédits`, `Soutenir le projet sur Ko-fi` | DESIGN §5.6 | fait | `Footer.css:5` `min-height: var(--target)` ; `Footer.tsx:12-16` | Le footer a aussi la version (non spécifiée) |
| Tablette : même écran en plus large, 160 colonnes, Coucher et Prises côte à côte | DESIGN §5.6 | fait | `dither.ts:77` ; `Screen.css:41-44` |  |
| 16 pictogrammes 16 × 16 (esp … perso) | DESIGN §6 | partiel | `pictograms.json` : clés à compter ; `drinks.ts:7` `DrinkId` | `jq '.drinks \| keys' src/brand/pictograms.json` pour vérifier les 16 id |
| Niveaux `#` 1, `+` 0,5, `:` 0,25, `.` 0,125, tramés Bayer | DESIGN §6 | fait | `pictograms.json` `legend` ; `drinks.ts:20` |  |
| Le pictogramme suit la prise partout | DESIGN §6 | fait | `Dock.tsx:80`, `Toast.tsx:34`, `JournalSheet.tsx:38`, `ChartCard.tsx:131` |  |
| Icônes SVG trait 1,5–2 px, `currentColor`, extrémités rondes | DESIGN §6 | fait | `ui/icons.tsx` (`strokeWidth` 1,5 à 2,6) ; `SheetHost.css:119-125` | Le `+` du dock est à 2,6 (`icons.tsx:18`), hors de 1,5-2 |
| Jeu : chevrons, curseurs, croix, plus, crayon, corbeille, lune, ⓘ, ↗ | DESIGN §6 | fait | `icons.tsx:9-27` | Ajouter l'icône Suivi (3 barres) |
| Icônes décoratives `aria-hidden`, boutons d'icône `aria-label` | DESIGN §6 | fait | `Header.tsx:34,47` `aria-label` ; `icons.tsx` à vérifier pour `aria-hidden` | Lire `icons.tsx:1-8` |
| v4 Pictogramme source du vol des pixels | DESIGN §6, §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Conteneur `100dvh`, `overflow: hidden`, safe areas | DESIGN §7 | fait | `Screen.css:2-3,7` |  |
| Repli 1 : retirer une prise de la liste | DESIGN §7 | fait | `Screen.tsx:115` `slice(0, shownRows)` ; `RecentIntakes.tsx:27` `--rows` |  |
| Repli 2 : titre sur la ligne de date | DESIGN §7 | fait | `Header.css:48-59` (`max-height: 640px`) |  |
| Repli 3 : carte du graphique jusqu'à 260 px | DESIGN §7 | partiel | `ChartCard.css:2` `min-height: 0` ; 260 px minimum non imposé | Ajouter `min-height: 260px`, vérifier le zéro scroll |
| Tailles à valider : 320 × 568, 375 × 667, 390 × 844, 430 × 932, 820 × 1180, 1440 × 900 | DESIGN §7 | partiel | `e2e/screen.spec.ts:104` ; la liste de tailles est à comparer | Lire la liste `sizes` dans `screen.spec.ts` |
| On n'anime que `transform`, `opacity`, `clip-path` | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Transitions CSS, pas `@keyframes` | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Moins de 300 ms (sauf feuille et lancement) | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| `ease-out` ; jamais `ease-in` ; jamais depuis `scale(0)` | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Rien d'animé pendant un geste direct | DESIGN §8 | fait | `SheetHost.tsx:123` `translateY` direct ; `DitherChart.tsx:34` `jumpWhileMoving` pour l'aperçu |  |
| Courbe : 350 ms `ease-out`, le chiffre suit | DESIGN §8 | fait | `src/chart/useAnimatedValues.ts` (`MORPH_MS = 350`) ; tests `useAnimatedValues.test.ts`, `e2e/intakes.spec.ts` |  |
| Feuille : ouverture `.38s cubic-bezier(.32,.72,0,1)`, fermeture .30 s | DESIGN §8 | fait | `tokens.css:57-59` ; `SheetHost.css:51-60` |  |
| Feuille : la hauteur change d'un coup | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Voile : s'ouvre .30 s, se ferme .24 s, `ease-out` | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Glisser une feuille : suit le doigt, ferme à > 25 % ou > 0,6 px/ms | DESIGN §8 | fait | `SheetHost.tsx:123,132` ; `gesture.ts` ; `gesture.test.ts` | Lire les seuils dans `gesture.ts` |
| Toast : pile `transform .4s ease` | DESIGN §8 | fait | `src/toast/Toast.css`, `src/toast/Toaster.tsx` ; `e2e/toasts.spec.ts` |  |
| Appui : `scale(.97)` en .12 s `ease-out` pour tous les boutons | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Segmenté : `translateX(n × 100 %)`, .24 s | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Couleur (sélection, fond) .18 s `ease` | DESIGN §8 | fait | `src/styles/tokens.css`, `src/styles/base.css`, `src/sheets/SheetHost.css` ; test `e2e/motion.spec.ts` (hors écran de lancement, refait en V4-4) |  |
| Bulle d'heure, repère, glisser : aucune transition | DESIGN §8 | fait | `Explore.css` sans transition ; `Marks.css:4` `transform` .14 s sur le point (scale du repère) | Repère : mouvement d'appui, acceptable |
| v4 Projecteur : `clip-path path(evenodd)` .28 s | DESIGN §8 | fait | `src/screen/Tour.tsx`, `Tour.css`, `store.tsx` (`tourDone`), `SettingsSheet.tsx` ; `e2e/tour.spec.ts` |  |
| Badge « pop » à 1,3 au premier ajout | DESIGN §8 | fait | `Dock.css:66-71` | Passe en `@keyframes` : voir ci-dessus |
| Retour haptique `navigator.vibrate(8)` | DESIGN §8 | fait | `useAddDrink.ts:23` ; `useDeleteIntakes.ts:10` ; `SheetHost.tsx:135` |  |
| v4 Arrivée d'une boisson : pictogramme du raccourci qui se défait en pixels volants, puis frisson | DESIGN §8 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| Tête de lecture : aucune animation | DESIGN §8 | fait | `DitherChart.css:10` ; aucune transition |  |
| v4 Schéma de Comprendre : image par image, 110 ms | DESIGN §8 | fait | `src/sheets/Learn/LearnDiagram.tsx`, `diagram.ts`, `PhaseColumn.tsx` ; tests `diagram.test.ts`, `e2e/learn.spec.ts` |  |
| Rien ne bouge au repos (panache, tête, logo, courbe) | DESIGN §8 | fait | pas de boucle au repos (`rg 'infinite\|setInterval' src` : 0 résultat) |  |
| `prefers-reduced-motion` coupe tout ; la courbe saute | DESIGN §8 | fait | `base.css:26-39` ; `useAnimatedValues.ts:3,22,35` |  |
| v4 0–1 040 ms : 210 pixels dispersés se rassemblent en grain (Bayer, `#F7A928`) | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| Mot `dose` à 900 ms, tagline à 1 100 ms | DESIGN §8.1 | fait | `Launch.css:15-16` (900 ms, 1 100 ms) |  |
| 1 420–1 640 ms : mot et tagline s'effacent en remontant de 6 px | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| v4 1 480–2 340 ms : chaque pixel va vers une cellule sous la courbe du jour, de gauche à droite, 6 → 2,8 px | DESIGN §8.1, §8.2 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| 1 520–1 940 ms : fond espresso s'efface | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| v4 Dès 1 520 ms : l'app entre par blocs (fondu .4 s, montée 14 px .45 s, 60 ms d'écart), graphique en `clip-path` .45 s `cubic-bezier(.77,0,.175,1)` | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| 2 120–2 410 ms : pixels volants effacés ; fin à 2 420 ms ; réactif dès 1 700 ms | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| Premier chargement de la session seulement, ≤ 2,5 s, pas de bouton passer | DESIGN §8.1 | fait | `Launch.tsx:8-13` (`sessionStorage`) |  |
| Mouvement réduit : grain et nom en place, fondu en 300 ms après 1,1 s | DESIGN §8.1 | fait | `Launch.tsx`, `launchPixels.ts`, `LaunchBlocks.css`, `App.tsx` ; tests `launchPixels.test.ts`, `e2e/lancement.spec.ts` ; ne dépend jamais du chargement des données |  |
| v4 Source : pixels du pictogramme touché (`+` 1/2, `:` 1/4, `.` 1/8) à leur place exacte | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Cible : cellule tirée dans la zone entre ancienne et nouvelle courbe (graine fixe) | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Départ `60 ms·nz + 5 ms·(15 − ligne)` | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Trajet 320 ms `ease-in-out` cubique, Bézier quadratique ±60 px, 30–140 px au-dessus | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Taille 1 px → 0,8 cellule, couleur `--past`, disparaît à l'arrivée | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Courbe qui commence à se transformer 150 ms après le toucher | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Pictogramme du raccourci à 0 pendant ≈ 380 ms (.18 s `ease-out`) | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Calque SVG plein écran `pointer-events: none`, au-dessus du dock, sous feuilles et toasts | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Seulement au toucher ou au clic (ni clavier, ni feuille Ajouter, ni glisser, ni mouvement réduit) | DESIGN §8.2 | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| v4 Boucle rAF écrivant un seul attribut `d`, nettoyée | DESIGN §8.2, CLAUDE.md | fait | `src/fx/flight.ts`, `arrival.ts`, `FlyLayer.tsx`, `DitherChart.tsx` (frisson) ; tests `flight.test.ts`, `e2e/fly.spec.ts` |  |
| `grep` CI : dégradé, ombre, flou, monospace, `uppercase` | CLAUDE.md, DESIGN §0 | fait | `scripts/check-forbidden.ts:9-13` ; CI `pnpm lint` (`.github/workflows/ci.yml:31`) |  |
| Le `grep` doit aussi refuser `Instrument Sans` / exiger Mona Sans | V4 | fait | `fonts.css`, `tokens.css`, `index.html`, `vite.config.ts`, `theme.ts`, `Logo.css`, `ChartCard.css`, `Header.css` ; tests `contrast.test.ts`, `e2e/peau.spec.ts` |  |
| `noise.ts` et `dither.ts` « purs et testés à 100 % » | CLAUDE.md | partiel | `dither.test.ts` existe ; `noise.test.ts` absent ; pas de seuil de couverture dans `vite.config.ts:57-60` | Ajouter `coverage.thresholds` sur `src/engine`, `src/chart/dither.ts`, `src/chart/noise.ts` |
