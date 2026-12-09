# HANDOFF — dose, du design au code

Passage de témoin entre la conception (Claude Design, décembre 2026) et le développement (Claude Code).

> **Mise à jour v4.** La v3 est commencée dans le dépôt mais incomplète. Ce paquet apporte la v4 (même interface, nouvelle peau, quatre mouvements) et une méthode pour finir proprement : audit, corrections, manques, identité, mouvement, recette. Voir `docs/V4.md` et le prompt du §8.

## 1. Ce qu'est dose

Une PWA qui montre, sur une courbe tramée, la caféine estimée dans ton corps au fil de la journée : ce qui monte, ce qui reste au coucher. Une chose, bien faite.

- **Pour qui** : les gros buveurs de café qui veulent comprendre l'effet d'une tasse de plus, sans app de suivi lourde.
- **Contrat** : gratuit, sans compte ni tracking, 100 % sur l'appareil, hors ligne, FR et EN, licence AGPL-3.0.

## 2. Contenu du paquet

```
dose-handoff/
├── CLAUDE.md                  → à la racine du dépôt (instructions permanentes pour Claude Code)
├── CHANGELOG.md               → à la racine : format, et source de la feuille Nouveautés
├── HANDOFF.md                 → ce fichier (contexte, décisions, plan)
├── docs/
│   ├── V4.md                  → ce qui change en v4, pièges, méthode et étapes V4-0 à V4-5
│   ├── SPEC.md                → fonctionnel v1.0 et critères v4
│   ├── DESIGN.md              → design system v4
│   ├── SCIENCE.md             → modèle, valeurs de contrôle, sources
│   └── model.py               → script de référence qui recalcule les valeurs de contrôle
├── src/
│   ├── i18n/fr.json, en.json  → 309 clés ICU, prêtes à l'emploi
│   └── brand/pictograms.json  → les 16 pictogrammes de boissons (16 × 16) et la matrice Bayer
└── reference/
    ├── README.md              → comment lire le prototype
    └── prototype/             → sources du canevas v4 (App, Wide, Launch, Mark, Drink, Flow-*)
```

## 3. Décisions prises (à ne pas rediscuter sans raison)

| Sujet | Décision |
|---|---|
| Approche | Une **app native livrée en PWA** : feuilles du bas, dock, gestes, retours haptiques. Pas un site. |
| Identité (v4) | Mona Sans (élargie seulement pour la valeur et le wordmark), espresso et ambre poussés, grain stochastique pour les données et l'ambiance, Bayer pour les pictogrammes et le logo, grain de café en pixels. Jamais de trame sous du texte, pas de fond tramé, rien ne bouge au repos. |
| Tagline | « Vois ce que tu bois. » / « See what you drink. », selon la langue |
| Modèle | Bateman à un compartiment, `ka = 4 h⁻¹`. Demi-vie de 3, 5 ou 7 h au choix. Pas de remise à zéro à minuit. |
| Seuil affiché | Seul le repère EFSA de **100 mg au coucher** sert de zone. 200 mg par prise et 400 mg par jour ne sont que des mentions neutres. |
| Ajout | Raccourcis (un toucher), bouton + avec aperçu en pointillés, ajout à une heure choisie sur la courbe (heure visible tout du long), glisser-déposer au doigt |
| Prises | Repères sur la courbe : sélection, déplacement, modification et suppression **sans clavier**. Le pictogramme suit la prise partout. |
| Feuilles | Pile avec retour, glisser pour fermer, en-tête collant, bouton retour Android en PWA, focus géré |
| Données | Export JSON. Import qui remplace, avec possibilité d'annuler. Fusion en v1.1. |
| Mise à jour | Toast « **dose 1.1** est prête · Recharger · Nouveautés · × », dans l'esprit de herdr. Jamais de rechargement automatique. La feuille Nouveautés vient de `CHANGELOG.md`. |
| Soutien | Ko-fi dans les Réglages et le footer desktop, jamais en interruption |
| Lancement | Le grain se forme puis se défait : ses pixels rejoignent la courbe pendant que l'app entre par blocs. Au premier chargement de la session seulement, 2,5 s au plus. |
| Repères | Tête de lecture « Maintenant » : colonne de pixels accent et étiquette accent. Premier usage guidé par une carte dans le graphique et une bulle sur le dock, sans tutoriel. |
| Suivi | Feuille Semaine / Mois : barres et calendrier tramés, détail d'un jour, 4 moyennes neutres. Aucun objectif ni score. |
| Hors v1 | Boissons personnalisées, notifications, gamification, synchronisation, intégrations santé, widgets |

## 4. Plan de développement

Chaque jalon se termine vert (tests, lint, recette). On ne commence pas le suivant avant.

| # | Jalon | Contenu | Recette |
|---|---|---|---|
| M0 | Socle | Vite, React, TS, pnpm, PWA en mode prompt, tokens CSS (DESIGN §2), police, `t()` et `formatTime()`, CI avec les greps interdits | `pnpm build` passe et l'app s'installe |
| M1 | Moteur | `engine/` pur : Bateman, séries, journée de 06:00 à 02:00, tendance, pic, reste au coucher | Valeurs de contrôle de SCIENCE §4 à ±0,01 mg, et 99 / 30 / 77 mg |
| M2 | Trame et marque | `dither.ts`, `DitherChart`, `bean.ts` (3 versions), `Pictogram` depuis `pictograms.json`, icônes PWA générées | Capture identique à l'artboard « Pictogrammes » et au graphique du prototype |
| M3 | Écran et feuilles | En-tête, carte du graphique, Coucher, Prises, dock, toast. `SheetHost` (SPEC §8) avec pile, glissement, focus et historique. Stockage IndexedDB. | Zéro scroll à toutes les tailles. Les tests des feuilles passent. |
| M4 | Ajouter | Raccourcis et annulation, feuille Ajouter avec aperçu, exploration de la courbe, ajout à une heure choisie, glisser-déposer au doigt | Scénarios SPEC §6 sur iOS et Android |
| M5 | Prises | Repères (sélection, déplacement, actions), feuille Modifier avec préréglages et quantité, Journal avec suppression multiple, raccourcis modifiables (appui long) | Tout se fait sans clavier, et au clavier aussi |
| M6 | Contenu | Coucher (jauge), Comprendre contextuel, Suivi semaine et mois, premier usage, Réglages, Sources, Mentions, export et import | Export puis import à l'identique. Un fichier invalide ne change rien. |
| M7 | Formats et finitions | Tablette, desktop (panneau d'ajout, footer), EN complet, écran de lancement, toast de mise à jour et feuille Nouveautés (`changelog.json` tiré de `CHANGELOG.md`), mouvement réduit | Test de parité i18n, Lighthouse PWA ✓ et Accessibilité ≥ 95 |
| M8 | Sortie | Mentions remplies, `CHANGELOG.md`, déploiement | Toutes les cases de SPEC §15 cochées |

## 5. À fournir avant la mise en ligne

- [ ] Mentions légales : identité ou anonymat (LCEN), contact, hébergeur (nom, adresse, téléphone). Dans le prototype, ces champs sont marqués « à compléter ».
- [ ] URL du dépôt (le canevas montre un lien « Dépôt » à compléter).
- [ ] Hébergeur et domaine.
- [ ] Date de mise à jour des mentions.

## 6. Points d'attention

- **Le prototype n'est pas du code de production.** Sa logique (moteur, trame, gestes) est une bonne référence, mais son gabarit HTML et ses styles en ligne ne se recopient pas. Voir `reference/README.md`.
- Le prototype est en français seulement. Le texte anglais vient des fichiers i18n.
- Les heures du prototype sont relatives au jour affiché. L'app stocke des timestamps en ms (SPEC §4).
- L'export du prototype utilise `entries` et `at`. Le format réel est `intakes` et `takenAt` (SPEC §4).
- Le comportement du retour Android et le glisser-déposer au doigt ne se vérifient que sur un vrai téléphone.

## 7. Prompt de démarrage pour Claude Code

À coller dans Claude Code, une fois le paquet décompressé dans un dépôt vide :

```
Tu démarres le développement de dose. Lis CLAUDE.md, HANDOFF.md, puis docs/SPEC.md,
docs/DESIGN.md et docs/SCIENCE.md en entier avant d'écrire du code. Parcours ensuite
reference/README.md.

Commence par le jalon M0 (HANDOFF §4) : initialise le projet Vite + React + TypeScript
avec pnpm et vite-plugin-pwa en mode prompt, crée src/styles/tokens.css à partir de
DESIGN.md §2, branche src/i18n (t() en ICU, formatTime fr/en), et ajoute en CI les greps
interdits de CLAUDE.md. Fais une liste de tâches pour le jalon, et arrête-toi à la fin de
M0 pour que je valide avant M1.

Si une règle des docs te gêne, dis-le au lieu de la contourner.
```

## 8. Prompt pour la v4 (dépôt où la v3 est déjà commencée)

Copier par-dessus le dépôt : `CLAUDE.md`, `docs/` (sauf `GAP.md`, qui sera créé), `src/i18n/*.json` (fusionner si des clés ont été ajoutées entre-temps), `src/brand/pictograms.json` et `reference/`. Ne pas écraser `CHANGELOG.md` s'il a déjà des entrées. Puis coller dans Claude Code :

```
On passe dose en v4. La v3 est commencée dans ce dépôt mais il manque des choses,
et certaines sont fausses ou à améliorer. Le design et la spec de référence ont été
mis à jour : CLAUDE.md, docs/V4.md, docs/SPEC.md, docs/DESIGN.md (v4), docs/SCIENCE.md,
src/i18n/*.json (309 clés), reference/prototype/ (prototype v4).

1. Lis en entier, avant toute modification : CLAUDE.md, docs/V4.md, docs/SPEC.md,
   docs/DESIGN.md, docs/SCIENCE.md, puis reference/README.md. Survole
   reference/prototype/App.dc.html pour les fonctions citées dans V4.md §1.
2. Étape V4-0 (V4.md §3.1) : audite le code existant contre CHAQUE exigence de
   SPEC §5 à §15, DESIGN §0 à §8 et CLAUDE.md. Lance pnpm test, lint, build et e2e.
   Écris docs/GAP.md (exigence, source, état, preuve fichier:ligne, action), avec un
   résumé par état et les 10 écarts les plus graves. Ne modifie aucun code à cette
   étape. Arrête-toi et montre-moi le résumé.
3. Ensuite, sur mon feu vert, enchaîne V4-1 (corrections), V4-2 (manques v3),
   V4-3 (identité v4), V4-4 (mouvement v4), V4-5 (recette), dans cet ordre. Pour
   chaque étape : liste de tâches, un test par comportement corrigé ou ajouté,
   tests + lint + build verts, mise à jour de GAP.md, un commit, puis un résumé de
   ce qui a changé et de ce qui reste. Arrête-toi entre deux étapes.

Règles : ne réécris pas ce qui marche, ne change pas la structure de l'écran, ne
rajoute rien qui n'est pas dans les docs. Pas de trame sous du texte, pas de fond
tramé, rien qui bouge au repos, prefers-reduced-motion partout. Si une règle des
docs te gêne ou se contredit, dis-le au lieu de la contourner. Les points qui ne se
vérifient que sur un vrai téléphone (retour Android, glisser au doigt, vol des
pixels, haptique), liste-les pour que je les teste.
```
