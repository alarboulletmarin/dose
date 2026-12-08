# DESIGN.md — dose

Design system figé. On implémente, on n'explore plus. Toute dérogation à une règle marquée **ABSOLU** se discute avant d'écrire du code.

Référence visuelle : canevas Claude Design « dose — design », page **v3 · Natif**.

| Artboard | Contenu |
|---|---|
| 0 · Lancement | Écran de démarrage |
| 1 · Prototype à jouer | Toute l'app mobile, jouable |
| 2 à 14 | Un parcours chacun : ajout, exploration, toast, édition, Comprendre, coucher, réglages, raccourci, suppression multiple, sources, mentions légales, nouvelle version, nouveautés |
| Desktop 1440 × 900, Tablette 820 × 1180 | Les deux autres formats |
| Pictogrammes, Grain | Les composants graphiques |

Les pages v2 (identité) et v1 (mono) sont archivées. L'identité v2 (grain, palette, police, trame) reste valable. L'interface v2 est remplacée par la v3.

> v3 — décembre 2026 : dose se comporte comme une **app native** (feuilles, dock, gestes), livrée en PWA. L'identité ne change pas, seule l'interface change.

> Un instrument de mesure, pas un tracker. Le graphique est le produit.

---

## 0. Règles absolues

1. **ABSOLU — Le dithering est la signature.** Graphique, pictogrammes et grain du logo utilisent un dithering ordonné Bayer 4×4 en pixels carrés. **Aucun dégradé CSS**, nulle part.
2. **ABSOLU — Le dithering est réservé aux données et aux symboles.** L'interface autour (textes, cartes, boutons) reste en aplats.
3. **ABSOLU — Un seul écran.** Aucune route. Tout le reste s'ouvre en **feuille** (mobile, tablette) ou en **boîte de dialogue** (desktop).
4. **ABSOLU — Zéro scroll** sur l'écran principal, de 320 × 568 au desktop. Seules les feuilles défilent.
5. **ABSOLU — La couleur ne porte jamais l'information seule.** Passé et projection : densité et trait continu ou pointillé. Sélection : couleur **et** taille, ou trait. Zone au coucher : texte « sous » ou « au-dessus du repère ».
6. Ni ombre, ni flou, ni glassmorphism. Rayons **natifs** (§5.1). Filets de 1 px.
7. Ni emoji, ni bibliothèque d'icônes. Icônes SVG maison et pictogrammes en pixels (§6).
8. Tout chiffre de caféine issu du modèle est dit **« estimé »**, ou préfixé « ≈ ».

## 1. Logo

### 1.1 Principes

- **Le nom est « dose »** : en minuscules, **sans point final**, sans capitale initiale, même en début de phrase.
- **Le symbole est un grain de café** fait de pixels carrés en Bayer 4×4, la même matrice que le graphique.
- **ABSOLU** : ni contour, ni dégradé, ni ombre, ni pixel arrondi. Chaque pixel est allumé ou éteint, d'une seule couleur.

### 1.2 Construction

| Élément | Valeur |
|---|---|
| Forme | Ellipse inclinée à **−38°**, demi-axes 0,46 × 0,32 de la grille |
| Sillon | Courbe en S, `w = 0,075 · sin(π·u/a)`, largeur 1 cellule, sur 86 % du grand axe |
| Trame | Seuil `(B + 0,5) / 16` |
| Pixel | Carré de `1 − gap` cellule. `gap` vaut 0,12 en grand, 0,08 pour l'icône, **0** à 32 px et moins. |

Le grain est généré par `src/brand/bean.ts` (pur, testé), puis exporté en SVG et en PNG au build. Aucun fichier dessiné à la main.

### 1.3 Versions

| Version | Grille | Usage |
|---|---|---|
| **Plein** | 24 × 24 | Logo, icône PWA, carte « À propos » des réglages |
| **Diffusion** | 28 × 28 | Grand format seulement : lancement, visuels. **Jamais sous 96 px.** |
| **Minimal** | 16 × 16 | Favicon, en-tête de l'app (14 px), toute taille ≤ 32 px |

### 1.4 Wordmark et tagline

- **Instrument Sans 600**, `letter-spacing: -0.035em`, minuscules.
- Tagline : **« Vois ce que tu bois. »** en français, **« See what you drink. »** en anglais. Elle suit la langue de l'app (§9).

### 1.5 Couleurs du logo

| Déclinaison | Grain | Wordmark | Fond |
|---|---|---|---|
| Sombre (référence) | `#E8AC43` | `#F5EFDF` | `#11110F` |
| Clair | `#A65D27` | `#11110F` | `#F5EFDF` |

Ne jamais poser l'ambre sur la crème : le contraste est insuffisant.

### 1.6 Icônes d'app

| Fichier | Contenu |
|---|---|
| `icon-192.png`, `icon-512.png` | Grain plein ambre sur espresso |
| `icon-maskable-512.png` | Même icône, grain à 69 % du côté au plus (zone sûre maskable) |
| `apple-touch-icon.png` (180 px) | Fond espresso, sans transparence |
| `favicon.svg`, `favicon-32.png`, `favicon-16.png` | Grain minimal, rendu au pixel près, sans anticrénelage |

## 2. Couleurs

### 2.1 Palette source

| Nom | Hex |
|---|---|
| Espresso | `#11110F` |
| Torréfié | `#36332C` |
| Brûlé | `#A65D27` |
| Ambre | `#E8AC43` |
| Miel | `#F4D58A` |
| Crème | `#F5EFDF` |

### 2.2 Tokens

| Token | Sombre | Clair | Usage |
|---|---|---|---|
| `--bg` | `#11110F` | `#F5EFDF` | Fond de l'écran |
| `--s1` | `#1A1916` | `#EDE6D4` | Cartes (graphique, coucher, prises), dock |
| `--s2` | `#25231F` | `#E3DBC6` | Groupes dans les feuilles, boutons ronds, piste des segmentés |
| `--sheet` | `#1A1916` | `#F5EFDF` | Fond des feuilles |
| `--sep` | `#36332C` | `#D2C8B1` | Séparateurs 1 px |
| `--grabber` | `#4A463E` | `#B9AE96` | Poignée des feuilles |
| `--fg` | `#F5EFDF` | `#11110F` | Texte, trait « maintenant », toast |
| `--muted` | `#ABA391` | `#575146` | Texte secondaire |
| `--grid` | `#36332C` | `#D2C8B1` | Grille du graphique |
| `--past` | `#E8AC43` | `#A65D27` | Pixels passés |
| `--fut` | `#A65D27` | `#C48A4A` | Pixels de la projection |
| `--line` | `#F4D58A` | `#11110F` | Trait de la courbe |
| `--ghost` | `#F5EFDF` | `#11110F` | Aperçu en pointillés d'une boisson |
| `--accent` | `#E8AC43` | `#8A4A1C` | Bouton +, sélection, CTA, heure d'ajout |
| `--on-accent` | `#11110F` | `#F5EFDF` | Texte et icône posés sur l'accent |
| `--seg-on` | `#36332C` | `#F5EFDF` | Pastille du segmenté |

Voile : `rgba(17,17,15,.25)` derrière Ajouter et Modifier, pour garder la courbe lisible. `rgba(17,17,15,.55)` derrière les autres feuilles.

### 2.3 Contrastes (WCAG 2.2 AA)

- Texte ≥ 4,5:1 : `--fg`, `--muted` et `--on-accent` sur leurs fonds, dans les deux thèmes. L'accent clair est **foncé à `#8A4A1C`** pour que le texte crème posé dessus passe.
- Éléments graphiques ≥ 3:1 : trait de la courbe, trait « maintenant », repères de prise.
- Les pixels de projection peuvent descendre sous 3:1 : la densité et le pointillé portent l'information.

### 2.4 Thèmes

Auto (`prefers-color-scheme`), Clair, Sombre. Le sombre est la référence. Une balise `<meta name="theme-color">` par thème.

## 3. Typographie

- **Instrument Sans** seule (variable, 400 à 700), en woff2 auto-hébergé pour fonctionner hors ligne. Repli : `system-ui, sans-serif`.
- **Chiffres tabulaires partout.** Pas de monospace, pas de capitales, pas d'interlettrage positif.

| Rôle | Mobile | Tablette / desktop | Graisse | Interlettrage |
|---|---|---|---|---|
| Valeur principale | 58 px | 76 / 88 px | 500 | −0.045em |
| Titre d'écran (`Aujourd'hui`) | 28 px | 28 px | 600 | −0.02em |
| Titre de feuille | 20 px, 17 px avec un bouton retour | idem | 600 | −0.01em |
| Wordmark | 24 px | 24 px | 600 | −0.035em |
| Corps | 15–16 px | 15–16 px | 400 | 0 |
| Secondaire | 13–14 px | 14–15 px | 400–500 | 0 |
| Axes, unités | 11–12 px | 12 px | 400 | 0 |

`mg` est toujours plus petit que la valeur, et en `--muted`.

**Heures.** En français : `14h20`, `8h00`, axes `6h 10h 14h 18h 22h 2h`. En anglais : `2:20 pm`, avec `Intl.DateTimeFormat`. Le format français passe par un formateur maison, car `Intl` donne `14:20`.

## 4. Le graphique

### 4.1 Grille

- Matrice de cellules carrées `C × R`, avec un pixel allumé de **0,8 cellule**. Mobile 96 × 46, tablette 160 × 64, desktop 200 × 70.
- Rendu : un `<path>` SVG par calque, `shape-rendering="crispEdges"`.
- Axe X : de **6h à 2h** (20 h).

### 4.2 Trame

Matrice Bayer 4×4 `0 8 2 10 / 12 4 14 6 / 3 11 1 9 / 15 7 13 5`. Une cellule s'allume si son intensité dépasse le seuil `(B + 0,5) / 16`.

Pour une colonne de hauteur `h`, la cellule de la ligne `r` a l'intensité `(0,06 + 0,94 · ((r + 0,5) / h)^1,5) · densité`.

| Calque | Densité | Couleur | Trait du haut |
|---|---|---|---|
| Passé | 1 | `--past` | Continu, `--line` |
| Projection | 0,5 | `--fut` | Pointillé |
| Aperçu d'une boisson | 0,34 | `--ghost` | Pointillé `--ghost` |

### 4.3 Échelle

`yMax = max(200, ceil((pic + 150) / 100) × 100)`. Graduations tous les 100 mg. L'échelle est calculée **sans l'aperçu**, pour que choisir une boisson ne fasse pas sauter le graphique.

### 4.4 Ce qui se superpose

| Élément | Rendu |
|---|---|
| Maintenant | Trait plein vertical en `--fg`, seulement aujourd'hui |
| Coucher | Trait pointillé en `--muted` |
| Heure explorée | Trait `--fg`, carré 2 × 2 sur la courbe, bulle `17h30` au-dessus |
| Heure d'ajout | Pendant l'ajout à une autre heure : trait **pointillé `--accent`** et bulle accent `17h30`. Il suit le pas de ±15 min. |
| Prise | Repère rond de 22 px en bas du graphique, avec son pictogramme 12 px. Fond `--s2`. |
| Prise sélectionnée | Repère en `--accent`, agrandi à 1,18, trait vertical `--fg` à son heure |
| Glisser-déposer | Contour pointillé accent autour du graphique, bulle `17h30 · +12 mg au coucher` |
| Nouvelle prise | Tick accent qui s'estompe, et la courbe qui se transforme (§8) |

## 5. Composants

### 5.1 Rayons

| Élément | Natif (référence) | Strict (option du canevas) |
|---|---|---|
| Carte | 18 px | 4 px |
| Feuille | 22 px en haut | 6 px |
| Groupe dans une feuille | 14 px | 4 px |
| Bouton, CTA | 16 px | 4 px |
| Puce | 16 px | 4 px |
| Segmenté (piste / pastille) | 10 / 8 px | 3 / 2 px |
| Toast | 14 px | 4 px |
| Boutons ronds, pastilles | 999 px | 999 px |

### 5.2 Écran principal (mobile 390 × 844)

De haut en bas :

1. **En-tête.**
   - À gauche : le grain minimal 14 px et `dose · ven. 4 déc.`, avec le titre `Aujourd'hui` en dessous, en 28 px.
   - À droite : jour précédent, jour suivant, Réglages, en ronds de 36 px dans des cibles de 44 px.
2. **Carte du graphique**, hauteur fixe de 322 px.
   - Ligne de lecture : la valeur en grand, et à droite une pastille. Selon l'état, la pastille affiche :
     - la tendance (`▼ En baisse`, avec un rond ⓘ), qui ouvre Comprendre ;
     - `+ Ajouter à 17h30` en accent, quand une heure est choisie ;
     - deux boutons ronds Modifier et Supprimer, quand une prise est sélectionnée.
   - Légende, à gauche : `Estimation à 14h20, maintenant`, ou pour une prise sélectionnée : pictogramme + `Espresso · 8h00 · 8 mg au coucher`.
   - Légende, à droite : `Maintenant` ou `Fermer`, en lien souligné.
   - En dessous : le graphique, l'axe des heures, puis une ligne d'aide.
3. **Rangée Coucher**, carte de 56 px : `Au coucher, 23h00`, zone en texte, `≈ 30 mg`, chevron. Elle ouvre la feuille Coucher.
4. **Prises** : les 2 dernières prises (pictogramme, nom, heure, mg), plus `Tout voir` avec le nombre du jour.
5. **Dock** : 3 raccourcis (pictogramme, nom court, `+60 mg`) et un bouton **+** accent de 56 px.
   - Quand une heure est choisie, un bandeau `Ajout à 17h30 · Maintenant` s'affiche au-dessus.
   - Le compteur de prises du jour sur un raccourci affiche 1, 2, 3, puis `9+`.

### 5.3 Feuilles

- **Mobile** : la feuille arrive du bas avec une poignée de 36 × 5 px. Son en-tête reste visible pendant le défilement et contient :
  - le bouton retour (`‹ Réglages`), s'il y a lieu ;
  - le pictogramme, seulement dans la feuille Modifier ;
  - le titre ;
  - une croix dans un rond de 30 px.
- **Hauteur** fixe par feuille, et jamais plus que la hauteur de l'écran moins 44 px :

  | Feuille | Hauteur |
  |---|---|
  | Ajouter | 396 px |
  | Modifier | 360 px |
  | Journal | 640 px |
  | Coucher, Raccourci | 560 px |
  | Comprendre | 660 px |
  | Réglages, Sources, Mentions | 800 px |

- **Marge du bas** : `max(34px, safe-area + 16px)`.
- **Tablette** : feuille de 640 px de large, centrée, depuis le bas.
- **Desktop** : boîte de dialogue centrée avec un fondu. Pas de poignée, et on ne la ferme pas en glissant.
- Ajouter et Modifier gardent un voile léger, pour que l'on voie la courbe réagir.

### 5.4 Toast

- Bandeau `--fg` de 48 px, à 116 px du bas (152 px avec le bandeau d'heure).
- Contenu : le pictogramme de la prise, le texte, et une action soulignée : Annuler, Recharger ou OK.
- Il reste caché tant qu'une feuille est ouverte.
- **Variante mise à jour** :
  - marges latérales de 12 px (au lieu de 16) ;
  - texte 14 px : « **dose 1.1** est prête », la version en 600 ;
  - pastille `Recharger` de 32 px, inversée (fond `--bg`, texte `--fg`), 13 px 600 ;
  - lien `Nouveautés` 13 px souligné ;
  - `×` à 70 % d'opacité, dans une cible de 36 × 44 px.
- **Feuille Nouveautés** :
  - en haut, une carte « prête » sur fond `--s2`, avec le grain minimal dans un carré `--bg` et le CTA accent `Recharger` ;
  - les versions en 18 px 600, avec un filet `--sep` en dessous ;
  - les groupes en 13 px `--muted` ;
  - les entrées en 15 px, avec une puce carrée de 5 px en `--accent` (un pixel, comme la trame).

### 5.5 Contrôles

| Contrôle | Spécification |
|---|---|
| Segmenté | Piste `--s2` de 36 px. La pastille `--seg-on` glisse d'une option à l'autre. |
| CTA | Aplat `--accent` de 52 px, texte `--on-accent` 17 px 600 |
| Bouton rond | Rond `--s2` de 30 à 40 px, dans une cible de 44 px |
| Ligne de groupe | Hauteur 48 à 62 px. Libellé à gauche, valeur ou `›` à droite, séparateurs `--sep`. |
| Lien | `--fg` souligné, avec un décalage de 3 px |
| Pas à pas (heure) | `−` et `+` de 44 px en `--s1`, valeur au centre en 17 px 600 |
| Cible tactile | **44 × 44 px minimum** |
| Focus | `outline: 2px solid var(--accent)`, au clavier uniquement (`:focus-visible`) |

### 5.6 Desktop (1440 × 900) et tablette (820 × 1180)

- **Desktop** :
  - En-tête pleine largeur : logo, `dose · date`, navigation de jour au centre, `Comprendre` et Réglages à droite.
  - Colonne de gauche : la carte du graphique, puis en dessous la carte Coucher (320 px) et la carte Prises.
  - Colonne de droite : le **panneau d'ajout permanent**, de 400 px, avec les raccourcis, les catégories, une grille de 4 boissons, l'heure, l'impact et le CTA.
  - Footer de 44 px : une phrase sur les données, le lien `Mentions légales et crédits`, et la pastille `Soutenir le projet sur Ko-fi`.
- **Tablette** : le même écran que sur mobile, en plus large. Le graphique prend 160 colonnes, et Coucher et Prises sont côte à côte.

## 6. Pictogrammes et icônes

- **Boissons** : cartes de 16 × 16 pixels, une par boisson : `esp`, `dbl`, `ris`, `lun`, `fil`, `cap`, `lat`, `dec`, `noi`, `ver`, `mat`, `mte`, `ene`, `enl`, `col`, `perso`.
  - Niveaux : `#` plein, `+` 50 %, `:` 25 %, `.` 12,5 %. Les niveaux intermédiaires sont tramés en Bayer, d'une seule couleur.
  - Le pictogramme **suit la prise partout** : dock, liste, journal, repère, en-tête de prise sélectionnée, feuille Modifier, toast, glisser-déposer.
- **Icônes d'interface** : SVG en trait de 1,5 à 2 px, `currentColor`, extrémités arrondies. Le jeu :
  - chevrons, curseurs (réglages), croix, plus ;
  - crayon, corbeille, lune (coucher), ⓘ, flèche sortante ↗.
- Les icônes décoratives portent `aria-hidden`. Un bouton qui n'affiche qu'une icône porte un `aria-label`.

## 7. Zéro scroll

- Conteneur `100dvh`, `overflow: hidden`, safe areas respectées.
- La maquette est calée sur 390 × 844. Pour les écrans plus petits, l'ordre de repli proposé est :
  1. retirer une prise de la liste ;
  2. passer le titre `Aujourd'hui` sur la ligne de date ;
  3. réduire la carte du graphique jusqu'à 260 px au minimum.
- À valider en 320 × 568, 375 × 667, 390 × 844, 430 × 932, 820 × 1180 et 1440 × 900.

## 8. Mouvement

| Mouvement | Valeur |
|---|---|
| Courbe | Les nouvelles valeurs se transforment depuis l'affichage courant, sur environ 450 ms. Le chiffre suit la courbe. |
| Feuille | Ouverture `transform .38s cubic-bezier(.32,.72,0,1)`, fermeture en .30 s. Le voile se fond en .30 s. |
| Glisser une feuille | Elle suit le doigt sans transition. Relâchée au-delà de 25 % de sa hauteur, ou vite (> 0,6 px/ms), elle se ferme. Sinon, elle revient en place. |
| Toast | Fondu de .20 s et montée de 16 px, en .32 s |
| Appui | Mise à l’échelle 0,95 (0,92 pour le bouton +) en .14 s |
| Segmenté | La pastille glisse en .26 s |
| Badge | Effet « pop » à 1,3 au premier ajout |
| Retour haptique | `navigator.vibrate(8)` à l'ajout, à la suppression et à la fermeture par glissement |

`prefers-reduced-motion: reduce` coupe toutes les transitions. La courbe saute alors directement à sa valeur.

### 8.1 Écran de lancement

- 210 pixels du grain partent de positions dispersées et se rassemblent. Le mot `dose` apparaît à 900 ms et la tagline à 1 100 ms. Le tout se fond vers l'app entre 2 110 et 2 490 ms.
- **Au premier chargement de la session seulement**, et **2,5 s au plus**. Il n'y a ni bouton « passer » ni rejouer.
- Avec mouvement réduit : le grain est déjà formé, et le fondu commence après 1,1 s.

## 9. Ton éditorial et langue

- Tutoiement, phrases courtes, aucun jugement (pas de « trop », « bien », « mauvais »).
- Les repères EFSA sont des **seuils de sécurité, jamais des objectifs**.
- Toutes les chaînes viennent de `i18n/fr.json` et `i18n/en.json` (253 clés, format ICU). L'option Auto suit `navigator.language`.
