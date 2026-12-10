# Contribuer à tadose

Merci de votre intérêt pour tadose. L'app fait une seule chose : montrer la caféine estimée dans le corps au fil de la journée, et ce qu'il en restera au coucher. Ce qu'elle ne fera pas (compte, suivi, séries de jours, objectifs) est listé dans [SPEC.md §1](docs/SPEC.md). Les contributions qui gardent cette ligne sont les bienvenues.

Les issues et les PR peuvent être écrites en français ou en anglais.

## Comment contribuer

### 1. Signaler un bug

Ouvrez une issue avec le modèle **[Bug report](https://github.com/alarboulletmarin/tadose/issues/new?template=bug_report.md)**. Une capture d'écran, la taille de l'écran et la version (en bas de l'écran, ou dans Nouveautés) font gagner beaucoup de temps.

### 2. Proposer une boisson ou corriger une teneur

Chaque teneur en caféine de tadose s'appuie sur une source scientifique ou institutionnelle : USDA FoodData Central, EFSA, tables nationales de composition, études relues par des pairs. La valeur retenue est une médiane pour une portion type européenne. Un site de marque ou un blog ne suffit pas seul.

Utilisez le modèle **[Drink or caffeine content](https://github.com/alarboulletmarin/tadose/issues/new?template=drink.md)**, avec la portion, la teneur et la référence (DOI ou page officielle). Le catalogue vit dans `src/data/beverages.ts`, les références dans `src/data/references.ts`, et la méthode dans [SCIENCE.md §7 et §9](docs/SCIENCE.md).

### 3. Traduire

Tous les textes sont dans `src/i18n/fr.json` et `src/i18n/en.json`, en clés plates au format ICU. Le français est l'original.

- Pour corriger un texte : modèle **[Translation](https://github.com/alarboulletmarin/tadose/issues/new?template=translation.md)**, ou directement une PR.
- Pour une nouvelle langue : modèle **[New language](https://github.com/alarboulletmarin/tadose/issues/new?template=new_language.md)**. Une langue entre quand quelqu'un s'engage à la traduire en entier.

Gardez les `{paramètres}`, les pluriels ICU et les balises tels quels. « tadose » s'écrit toujours en minuscules, sans point final. Les valeurs du modèle sont toujours « estimées », et les repères EFSA sont des seuils, jamais des objectifs.

### 4. Proposer une fonctionnalité

Ouvrez d'abord une issue avec le modèle **[Feature request](https://github.com/alarboulletmarin/tadose/issues/new?template=feature_request.md)**, ou une discussion dans **[Discussions](https://github.com/alarboulletmarin/tadose/discussions)**, avant d'écrire du code.

## Pull Requests

1. Forkez le dépôt et partez de `develop`.
2. Ouvrez la PR vers `develop` : `main` ne reçoit que les releases.
3. Si le changement se voit, ajoutez une phrase dans `## [Unreleased]` de `CHANGELOG.md` et `CHANGELOG.en.md`. Elle s'affiche dans l'app (feuille Nouveautés) : on l'écrit pour la personne qui utilise tadose, au tutoiement.
4. Vérifiez le rendu à l'écran, en clair et en sombre, à 320 px et en desktop.

Les règles de code et de design sont dans [CLAUDE.md](CLAUDE.md), [DESIGN.md](docs/DESIGN.md) et [SPEC.md](docs/SPEC.md). En particulier : aucun dégradé, aucune ombre, aucune phrase assemblée par morceaux, zéro scroll sur l'écran principal.

## Tester en local

Il faut Node (la version est dans `.node-version`) et [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev         # serveur de développement
pnpm typecheck   # types
pnpm lint        # ESLint et règles absolues (dégradés, monospace, capitales forcées, glyphes)
pnpm test        # Vitest : moteur, trame, i18n, stockage
pnpm e2e         # Playwright : zéro scroll, feuilles, gestes
```

Ce sont les contrôles de la CI : s'ils passent chez vous, la CI passe aussi.

## Code de conduite

Ce projet suit le [code de conduite Contributor Covenant](CODE_OF_CONDUCT.md). Soyez bienveillant dans vos échanges, et discutez de la science plutôt que des personnes.

## Licence des contributions

En proposant une contribution, vous confirmez avoir le droit de la soumettre, et vous conservez votre droit d'auteur. Le code et les textes de tadose sont publiés sous [AGPL-3.0](LICENSE) ; vos contributions le sont aussi. Les ressources tierces (police Mona Sans, données citées) gardent leurs propres licences.

Ne soumettez que ce que vous avez écrit vous-même. Citer une source, en revanche, est encouragé : c'est même obligatoire pour une teneur en caféine.
