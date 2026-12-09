# Changelog

Toutes les évolutions notables de dose. Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et les versions suivent [SemVer](https://semver.org/lang/fr/).

**Ce fichier alimente l'app.** Au build, `scripts/changelog.ts` le convertit en `src/data/changelog.json`. Seules les sections **Nouveau**, **Amélioré** et **Corrigé** passent dans l'app (feuille Nouveautés, SPEC §9.5). Règles d'écriture de ces trois sections :

- On écrit pour la personne qui utilise dose, pas pour le développeur.
- Tutoiement, une phrase par entrée, verbe d'action ou constat simple.
- Pas de jargon technique : pas de nom de composant, de bibliothèque ou de ticket.

Le reste (dépendances, refactor, CI) va dans **Interne**, qui ne s'affiche pas dans l'app.

## [Unreleased]

### Amélioré

- Les confirmations s'empilent : touche-les pour les déplier, glisse-les vers le bas pour les fermer, et plusieurs ajouts d'une même boisson se regroupent en un seul message.
- Dans Modifier, la quantité se règle par 10 mg avec − et +, sans clavier.
- Une feuille ou un repère que tu glisses suit ton doigt sans à-coups.

### Corrigé

- Le délai d'une confirmation s'arrête tant qu'une feuille la cache.
- Le pictogramme de la boisson s'affiche bien en haut de Modifier.

### Interne

- Durées et courbes d'animation alignées sur le design, sans animation en boucle.

## [1.0.0] - AAAA-MM-JJ

### Première version

- La courbe de caféine estimée, de 6h à 2h.
- Trois raccourcis pour ajouter une boisson en un toucher.
- Ce qu'il restera au coucher, et pourquoi.

### Interne

- Socle Vite, React, TypeScript et PWA.
