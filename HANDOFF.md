# HANDOFF — dose, du design au code

Passage de témoin entre la conception (Claude Design, décembre 2026) et le développement (Claude Code).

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
│   ├── SPEC.md                → fonctionnel v1.0
│   ├── DESIGN.md              → design system v3
│   ├── SCIENCE.md             → modèle, valeurs de contrôle, sources
│   └── model.py               → script de référence qui recalcule les valeurs de contrôle
├── src/
│   ├── i18n/fr.json, en.json  → 253 clés ICU, prêtes à l'emploi
│   └── brand/pictograms.json  → les 16 pictogrammes de boissons (16 × 16) et la matrice Bayer
└── reference/
    ├── README.md              → comment lire le prototype
    └── prototype/             → sources du canevas v3 (App, Wide, Launch, Mark, Drink, Flow-*)
```

## 3. Décisions prises (à ne pas rediscuter sans raison)

| Sujet | Décision |
|---|---|
| Approche | Une **app native livrée en PWA** : feuilles du bas, dock, gestes, retours haptiques. Pas un site. |
| Identité | Instrument Sans, palette espresso, ambre et crème, trame Bayer 4×4, grain de café en pixels. Le logo d'en-tête est la variante par défaut. |
| Tagline | « Vois ce que tu bois. » / « See what you drink. », selon la langue |
| Modèle | Bateman à un compartiment, `ka = 4 h⁻¹`. Demi-vie de 3, 5 ou 7 h au choix. Pas de remise à zéro à minuit. |
| Seuil affiché | Seul le repère EFSA de **100 mg au coucher** sert de zone. 200 mg par prise et 400 mg par jour ne sont que des mentions neutres. |
| Ajout | Raccourcis (un toucher), bouton + avec aperçu en pointillés, ajout à une heure choisie sur la courbe (heure visible tout du long), glisser-déposer au doigt |
| Prises | Repères sur la courbe : sélection, déplacement, modification et suppression **sans clavier**. Le pictogramme suit la prise partout. |
| Feuilles | Pile avec retour, glisser pour fermer, en-tête collant, bouton retour Android en PWA, focus géré |
| Données | Export JSON. Import qui remplace, avec possibilité d'annuler. Fusion en v1.1. |
| Mise à jour | Toast « **dose 1.1** est prête · Recharger · Nouveautés · × », dans l'esprit de herdr. Jamais de rechargement automatique. La feuille Nouveautés vient de `CHANGELOG.md`. |
| Soutien | Ko-fi dans les Réglages et le footer desktop, jamais en interruption |
| Lancement | Animation du grain, au premier chargement de la session seulement, 2,5 s au plus |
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
| M5 | Prises | Repères (sélection, déplacement, actions), feuille Modifier, Journal avec suppression multiple, raccourcis modifiables (appui long) | Tout se fait sans clavier, et au clavier aussi |
| M6 | Contenu | Coucher (jauge), Comprendre contextuel, Réglages, Sources, Mentions, export et import | Export puis import à l'identique. Un fichier invalide ne change rien. |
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
