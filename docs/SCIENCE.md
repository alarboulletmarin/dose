# SCIENCE.md — tadose

Référence scientifique du moteur de calcul. Tout chiffre affiché par l'app doit pouvoir être retrouvé ici. Si une valeur n'est pas dans ce document, elle n'entre pas dans l'app.

> tadose **estime**, elle ne **mesure** pas. Le modèle décrit une personne moyenne. Il ne remplace ni un avis médical ni une mesure biologique.

---

## 1. Ce que l'app calcule

**Grandeur affichée : la quantité de caféine présente dans l'organisme, en mg.**

On ne montre pas de concentration plasmatique (mg/L). Il faudrait le poids et le volume de distribution, donc des données personnelles, pour un gain de lisibilité nul. Les mg parlent directement : « j'ai bu 120 mg, il m'en reste 45 ».

Conséquence à expliquer dans « Comprendre » : **le pic n'atteint jamais la dose bue.** Pour 100 mg, le maximum est d'environ 89 mg (voir §4), parce que l'élimination commence pendant l'absorption.

## 2. Mécanisme (pour les textes pédagogiques)

- La caféine bloque les récepteurs de l'adénosine, la molécule qui signale la fatigue. Elle ne crée pas d'énergie : elle **masque** la somnolence.
- Elle est absorbée presque entièrement par le tube digestif (biodisponibilité orale ≈ 100 %).
- Le pic sanguin survient **entre 15 et 120 min** après la prise. La fourchette 30–60 min est l'ordre de grandeur courant.
- Elle est métabolisée par le foie, surtout par l'enzyme CYP1A2, qui la transforme en paraxanthine (≈ 80 % de la déméthylation).
- La demi-vie moyenne est d'**environ 5 h**, avec une fourchette de **1,5 à 9,5 h** chez l'adulte en bonne santé.

## 3. Le modèle

### 3.1 Choix

Modèle **à un compartiment, absorption et élimination d'ordre 1** (équation de Bateman). C'est le modèle standard pour une prise orale. Il suffit à produire la forme réelle de la courbe : une montée, un pic, puis une décroissance exponentielle.

Hypothèse de **linéarité** : chaque prise est calculée indépendamment, puis les résultats sont additionnés (superposition). L'hypothèse est raisonnable aux doses alimentaires. Le modèle ne couvre pas les surdosages.

### 3.2 Formule

Pour une prise de `D` mg à l'instant `t₀`, la quantité présente à l'instant `t` (avec `Δt = t − t₀`, en heures) vaut :

```
           ⎧ 0                                              si Δt ≤ 0
A(Δt)  =   ⎨
           ⎩ D · ka / (ka − ke) · ( e^(−ke·Δt) − e^(−ka·Δt) )   sinon
```

Cas limite, si `|ka − ke| < 1e-9` :

```
A(Δt) = D · ka · Δt · e^(−ke·Δt)
```

Total à l'instant `t` :

```
Q(t) = Σᵢ A_i(t − t₀ᵢ)
```

### 3.3 Paramètres

| Paramètre | Valeur | Justification |
|---|---|---|
| `ka` (absorption) | **4 h⁻¹**, constante interne non exposée | Les publications rapportent environ 2,6 h⁻¹ pour une boisson caféinée et 4,9 h⁻¹ dans un modèle PBPK. Avec 4 h⁻¹, le pic tombe à 52 min pour une demi-vie de 5 h, dans la fourchette 30–60 min. |
| `t½` (demi-vie) | **5 h** par défaut. Réglable : 3 h (rapide), 5 h (moyenne), 7 h (lente) | Moyenne d'environ 5 h, fourchette de 1,5 à 9,5 h. |
| `ke` (élimination) | `ln 2 / t½` | Dérivée de `t½`. |

Le réglage s'intitule **« Vitesse d'élimination »** (Rapide, Moyenne, Lente). Chaque option a une phrase qui donne sa demi-vie. Jamais « métabolisme » ni « sensibilité ». On n'interroge **pas** l'utilisateur sur le tabac, la contraception ou une grossesse : ce serait de la donnée de santé. L'écran « Comprendre » se contente d'expliquer ce qui fait varier la demi-vie (§6), et chacun choisit son préréglage.

### 3.4 Règles de calcul

- **Temps** : tout est stocké en epoch ms. Les durées sont converties en heures pour la formule. Une **journée tadose** court de 06:00 à 06:00 le lendemain (heure locale). Le graphique en montre la fenêtre 06:00 → 02:00. Un jour de changement d'heure dure 23 h ou 25 h : on le calcule avec `Date`, jamais en ajoutant 24 h.
- **Minuit ne remet rien à zéro.** `Q(t)` somme toutes les prises de l'historique dont l'âge est inférieur à l'**horizon de 10 demi-vies** (au-delà, il reste moins de 0,1 % de la dose). Avec `t½ = 7 h`, l'horizon est de 70 h.
- **Échantillonnage du graphique** : on évalue `Q(t)` de façon analytique en chaque colonne de pixels, sans intégration numérique. Le coût est négligeable (≈ 200 colonnes × une dizaine de prises).
- **Arrondi d'affichage** : on arrondit au mg entier. En dessous de 1 mg, on affiche `< 1`. On n'affiche jamais de décimales.
- **Tendance** : `dQ/dt` se calcule de façon analytique, ou par différence sur 3 min.
  - `Q < 1 mg` → **au repos**
  - `dQ/dt > +0,5 mg/h` → **en hausse** (absorption)
  - `dQ/dt < −0,5 mg/h` → **en baisse** (élimination)
  - sinon → **stable**

### 3.5 Grandeurs dérivées exposées par le moteur

| Fonction | Rôle |
|---|---|
| `amountAt(intakes, t, params)` | `Q(t)` |
| `trendAt(intakes, t, params)` | `'rest' \| 'rising' \| 'stable' \| 'falling'` |
| `series(intakes, from, to, steps, params)` | Échantillons pour le graphique |
| `residualAt(intakes, bedtime, params)` | Caféine au coucher |
| `simulate(intakes, hypothetical, bedtime, params)` | `{ without, with, delta }` au coucher, plus deux séries |
| `peakOf(dose, params)` | `{ tMaxH, amount }` pour une prise isolée |
| `dailyIntake(intakes, day)` | Somme des mg **bus** dans la journée tadose [06:00 ; 06:00 J+1) (sans le modèle) |

`tMax = ln(ka/ke) / (ka − ke)`.

## 4. Valeurs de contrôle (tests Vitest)

`ka = 4 h⁻¹`, `t½ = 5 h`. Tolérance : ±0,01 mg.

**Une prise de 100 mg à t = 0**

| t (h) | Q (mg) |
|---|---|
| 0 | 0,0000 |
| 0,25 | 61,9528 |
| 0,5 | 82,6336 |
| 0,871 (tMax = 52,2 min) | 88,6291 |
| 1 | 88,2832 |
| 2 | 78,4719 |
| 5 | 51,7951 |
| 10 | 25,8975 |
| 15 | 12,9488 |
| 20 | 6,4744 |
| 24 | 3,7186 |
| 48 | 0,1335 |

Propriétés à tester en plus des valeurs :

- Linéarité : `Q(2 prises de 60) = 2 × Q(1 prise de 60)` au même instant.
- Q est nul avant la prise, nul pour une dose nulle, et jamais négatif.
- Au-delà de 5 h, `Q(t + t½) / Q(t)` tend vers 0,5.
- Continuité à minuit : une prise à 23:30 la veille donne la même valeur à 00:30, que l'on se place sur la vue de la veille ou du jour.
- Cas `ka ≈ ke` : pas de `NaN` ni d'`Infinity`.
- Changement d'heure : le dernier dimanche de mars et d'octobre, une prise à 01:30 est décalée correctement.

**Pic pour 100 mg selon la demi-vie** (`ka = 4`)

| t½ | tMax | Pic |
|---|---|---|
| 3 h | 45,4 min | 83,96 mg |
| 5 h | 52,2 min | 88,63 mg |
| 7 h | 56,9 min | 91,04 mg |

**Scénario de la maquette** (`t½ = 5 h`, coucher à 23:00) : espresso 60 mg à 08:00, double 120 mg à 10:30.

| Grandeur | Moteur | Maquette v1 |
|---|---|---|
| Caféine à 14:20 | 98,9 mg | 100 mg |
| Au coucher | 29,7 mg | 29 mg |
| Au coucher, avec la veille (double 08:30, espresso 13:00, cola 16:30) | ≈ 31,5 mg | 31 mg |
| Au coucher, + double espresso à 16:00 | 76,9 mg (Δ +47,1) | 76 mg |

Les chiffres de la maquette v1 sont cohérents avec le modèle. Les écarts venaient de l'arrondi et de `ka`, que cette maquette fixait à 5 h⁻¹. Le prototype v3 utilise `ka = 4 h⁻¹`, comme le moteur, et affiche 99 mg, 30 mg et 77 mg. Le résidu de la veille vaut 18,6 mg à 06:00 : c'est la démonstration que minuit ne remet pas l'organisme à zéro.

## 5. Repères de santé

Source : EFSA, avis scientifique sur la sécurité de la caféine (2015). Ces repères valent pour l'**adulte en bonne santé**.

| Repère | Formulation à afficher |
|---|---|
| 200 mg | Une prise jusqu'à 200 mg ne soulève pas d'inquiétude chez l'adulte en bonne santé. |
| 400 mg / jour | Une consommation habituelle jusqu'à 400 mg par jour ne soulève pas d'inquiétude chez l'adulte (hors grossesse). |
| 100 mg près du coucher | Peut allonger l'endormissement et raccourcir le sommeil chez certains adultes. |
| Grossesse | 200 mg par jour. L'app n'est pas conçue pour ce cas : on renvoie au professionnel de santé. |

Sommeil : dans l'étude de Drake et al. (2013), 400 mg pris **6 h** avant le coucher réduisaient encore le temps de sommeil mesuré de plus d'une heure, alors que les participants ne s'en rendaient pas compte. Cette étude justifie d'afficher la caféine **au coucher** plutôt que l'heure du dernier café.

**Règles d'affichage des repères** (complètent SPEC.md) :

- Ce sont des **seuils de sécurité, pas des objectifs**. Jamais de barre qui « se remplit vers » 400, jamais de « il te reste X mg », jamais de couleur de réussite.
- 400 mg n'apparaît que sous forme de mention neutre, « au-delà du repère EFSA ». Jamais de jauge. Seule exception, le Suivi (SPEC §7 bis) : un trait pointillé « 400 mg, repère EFSA » et la légende « 400 mg et plus » servent de repère de lecture ; ce ne sont ni une barre qui se remplit, ni une couleur.
- Le résiduel au coucher reste un nombre neutre. Aucun score de sommeil, aucun « mauvais » ou « bon ».
- Pas de scores inventés (concentration %, qualité du sommeil %) : sans mesure physiologique, ils seraient trompeurs.

## 6. Variabilité individuelle

Ce paragraphe alimente le texte de « Comprendre › Demi-vie ».

| Facteur | Effet sur la demi-vie | Donnée |
|---|---|---|
| Génétique (CYP1A2) | Principal facteur | En excluant les fumeurs et les utilisatrices de contraceptifs hormonaux, 89 % de la variation de l'exposition à la caféine est d'origine génétique. |
| Tabac | Raccourcit | 3,5 h chez les fumeurs contre 6,0 h chez les non-fumeurs (Parsons & Neims, 1978). Réduction jusqu'à 50 %. |
| Contraceptifs oraux | Allonge | 7,9 h contre 5,4 h (1985) ; 10,7 h contre 6,2 h (1980). |
| Grossesse | Allonge fortement | Jusqu'à 10,5 h dans les dernières semaines, et jusqu'à 15 h au 3ᵉ trimestre selon les sources. |

Formulation dans l'app : « Ta demi-vie réelle peut être deux fois plus courte ou plus longue que la moyenne. Choisis le préréglage qui correspond à ton ressenti. »

## 7. Catalogue des boissons

Valeurs **médianes d'une portion type européenne**, retenues parmi des mesures publiées (sources institutionnelles ou articles à comité de lecture, §9). En v1, l'utilisateur ne les modifie pas, et les boissons personnalisées arrivent en v1.1. Colonne « Statut » : **sourcé** (valeur reprise telle quelle d'une source), **arrondi** (médiane ou calcul sur plusieurs sources, arrondi). Aucune boisson n'est « à vérifier ». La première source de chaque ligne est la principale.

| id | Nom FR / EN | Volume | mg | Statut | Sources |
|---|---|---|---|---|---|
| `espresso` | Espresso / Espresso | 30 ml | 65 | arrondi | `usda-fdc` (212 mg/100 g, soit 64 mg), `desbrow-2019` (66 ± 7), `gloess-2013` (42–63). Plage : `crozier-2012`, `ludwig-2014`, `desbrow-2007` |
| `double` | Double espresso / Double espresso | 60 ml | 130 | arrondi | 2 × espresso. `usda-fdc` (127), `desbrow-2019` (132). EFSA (`efsa-topic`) : 80 mg pour 60 ml |
| `ristretto` | Ristretto | 25 ml | 50 | arrondi | `desbrow-2019` (51 ± 7), `usda-fdc` (53 pour 25 ml) |
| `lungo` | Lungo | 110 ml | 65 | arrondi | `desbrow-2019` (66 ± 10), `gloess-2013` (66–68 pour 120 ml) |
| `filter` | Café filtre / Filter coffee | 200 ml | 90 | sourcé | `efsa-topic` (90). `usda-fdc` (80), `mext-2023` (120) |
| `cappuccino` | Cappuccino | 150 ml | 65 | arrondi | 1 dose d'espresso (`crozier-2012`, `usda-fdc`, `desbrow-2019`) |
| `latte` | Latte | 250 ml | 65 | arrondi | 1 dose d'espresso (`crozier-2012`, `usda-fdc`). Deux doses : 130 mg |
| `decaf` | Décaféiné / Decaf | 200 ml | 2 | arrondi | `usda-fdc` (1 mg/100 g), `mccusker-2006-decaf` (0–6 mg pour 200 ml) |
| `black-tea` | Thé noir / Black tea | 220 ml | 50 | sourcé | `efsa-topic` (50). `usda-fdc` (44), `chin-2008` (14–61 par tasse) |
| `green-tea` | Thé vert / Green tea | 220 ml | 30 | arrondi | `usda-fdc` (26), `mext-2023` (44 pour du sencha), `chin-2008` |
| `matcha` | Matcha | 200 ml (2 g de poudre) | 60 | arrondi | `mext-2023` (32 mg/g, soit 56–64 mg pour 1,75–2 g), `kochman-2020` (18,9–44,4 mg/g), `jakubczyk-2024` (dose de poudre) |
| `mate` | Maté (infusion) / Maté (infusion) | 200 ml | 35 | arrondi | `fragale-2026` (17,3–18,4 mg/100 ml) |
| `energy` | Energy drink (canette) | 250 ml | 80 | sourcé | `efsa-topic` (80), `keaver-2017` (30,7 mg/100 ml en moyenne), `dtu-2026` |
| `energy-large` | Energy drink (grande canette) | 500 ml | 160 | arrondi | 32 mg / 100 ml, comme ci-dessus (`keaver-2017`, `dtu-2026`) |
| `cola` | Cola (canette) | 330 ml | 35 | arrondi | `usda-fdc` (9 mg/100 g, soit 30), `chou-bell-2007` (9,5–11 mg/100 ml), `mccusker-2006-soda`. EFSA : 40 mg pour 355 ml |

**Méthode.** Chaque valeur est la médiane des mesures publiées pour une portion type européenne (volume usuel d'une tasse, d'une capsule ou d'une canette), arrondie à 5 mg près (2 mg pour le déca). Sources institutionnelles (EFSA, USDA, MEXT, DTU) ou articles à comité de lecture ; aucune valeur ne vient d'un site commercial ou d'un magazine.

**Pas de noms de marques** dans le catalogue livré : « Energy drink », pas Red Bull ou Monster. Les teneurs changent d'une marque à l'autre. À partir de la v1.1, l'utilisateur pourra créer sa propre boisson.

**Boisson personnalisée (v1.1)** : nom, volume (ml) et caféine. Deux saisies possibles :

- en mg par portion ;
- en mg / 100 ml × volume. C'est le format des étiquettes européennes : une boisson qui dépasse 150 mg/L doit afficher sa teneur.

Bornes de saisie : 0–500 mg par portion et 1–2000 ml.

**Variabilité à rappeler dans l'app** : la teneur d'un espresso varie avec le grain, la mouture, l'extraction et le café. Les mesures publiées vont d'environ 45 mg à plus de 100 mg pour une seule dose (48–317 mg en café-bar, Ludwig 2014 ; 65 mg décrit un espresso de capsule ou de machine domestique). EFSA (80 mg pour 60 ml) et USDA (63 mg pour 30 ml) ne s'accordent d'ailleurs pas sur l'espresso.

**Correspondance avec le prototype v3**, qui utilise des ids courts : `espresso`→`esp`, `double`→`dbl`, `ristretto`→`ris`, `lungo`→`lun`, `filter`→`fil`, `cappuccino`→`cap`, `latte`→`lat`, `decaf`→`dec`, `black-tea`→`noi`, `green-tea`→`ver`, `matcha`→`mat`, `mate`→`mte`, `energy`→`ene`, `energy-large`→`enl`, `cola`→`col`. `americano` n'a pas de pictogramme : on le retire de la v1, ou on lui dessine un pictogramme.

`src/data/beverages.ts` contient pour chaque boisson : `id`, `category`, `volumeMl`, `mg`, `status`, `sources` (liste d'ids de `references.ts`, au moins un, le principal en premier). Les noms affichés viennent de l'i18n (`drink.*`), qui fait foi pour les mots.
`src/data/references.ts` contient : `id`, `label`, `url`, `year` (facultatif pour une page web sans date).

## 8. Limites du modèle (à afficher dans « Comprendre › Limites »)

- Le modèle décrit une personne moyenne : pas de poids, pas de génétique, pas de tolérance.
- Il ignore l'effet d'un repas sur l'absorption (un estomac plein ralentit le pic) et le temps mis à boire (la prise est considérée comme instantanée).
- Il ignore les interactions médicamenteuses, en particulier avec les médicaments qui passent par CYP1A2.
- Il ne couvre ni les enfants ni les adolescents, et ne vise pas la grossesse.
- Il ne modélise pas les métabolites (paraxanthine), qui ont eux aussi une activité.
- La teneur des boissons est indicative (§7).

## 9. Sources

| id | Référence | Lien |
|---|---|---|
| `efsa-2015` | EFSA NDA Panel (2015). *Scientific Opinion on the safety of caffeine.* EFSA Journal 13(5):4102 | https://efsa.europa.eu/en/efsajournal/pub/4102 |
| `efsa-topic` | EFSA, page thématique « Caffeine » | https://www.efsa.europa.eu/en/topics/topic/caffeine |
| `bfr-faq` | BfR, FAQ caféine (étiquetage > 150 mg/L) | https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/frequently-asked-questions-on-caffeine-and-foods-containing-caffeine-including-energy-drinks/ |
| `iom-2001` | Institute of Medicine (2001), *Caffeine for the Sustainment of Mental Task Performance* : demi-vie ≈ 5 h (1,5–9,5 h), pic à 15–120 min | https://www.ncbi.nlm.nih.gov/books/NBK223808/ |
| `grzegorzewski-2021` | Grzegorzewski et al. (2021). *Pharmacokinetics of Caffeine: A Systematic Analysis of Reported Data.* Front. Pharmacol. | https://pmc.ncbi.nlm.nih.gov/articles/PMC8914174 |
| `pbpk-ka` | Modèle PBPK caféine/paraxanthine, ka = 4,94 h⁻¹ (J Pharm Health Care Sci, 2021) | https://jphcs.biomedcentral.com/articles/10.1186/s40780-021-00220-z/tables/2 |
| `gum-ka` | Étude de bioéquivalence chewing-gum contre boisson : ka ≈ 2,6 h⁻¹, tmax ≈ 0,6 h pour la boisson (J Caffeine Res, 2017) | https://pmc.ncbi.nlm.nih.gov/articles/PMC5724581/table/T3 |
| `parsons-1978` | Parsons & Neims (1978). *Effect of smoking on caffeine clearance.* Clin Pharmacol Ther | https://pubmed.ncbi.nlm.nih.gov/657717/ |
| `oc-1985` | Contraceptifs oraux et clairance de la caféine, Eur J Clin Pharmacol (1985) | https://pubmed.ncbi.nlm.nih.gov/4029248/ |
| `oc-1980` | Contraceptifs oraux : demi-vie 10,7 h contre 6,2 h | https://pubmed.ncbi.nlm.nih.gov/7359014/ |
| `pregnancy-1982` | Effet de la grossesse sur la pharmacocinétique de la caféine, Arch Toxicol Suppl (1982) | https://pubmed.ncbi.nlm.nih.gov/6954898/ |
| `statpearls` | StatPearls, *Caffeine* (tabac : −50 % ; grossesse : jusqu'à 15 h) | https://www.statpearls.com/point-of-care/18756 |
| `drake-2013` | Drake et al. (2013). *Caffeine Effects on Sleep Taken 0, 3, or 6 Hours before Going to Bed.* J Clin Sleep Med 9(11) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807 |
| `usda-fdc` | USDA FoodData Central, SR Legacy : espresso 212 mg/100 g (171891), café filtre 40 (171890), déca 1 (171889), thé noir 20 (173227), thé vert 12 (171917), cola 9 (174852) | https://fdc.nal.usda.gov/fdc-app.html#/food-details/171891/nutrients |
| `mext-2023` | MEXT, Standard Tables of Food Composition in Japan, 8e éd. (révision 2023) : matcha 3,2 g/100 g ; sencha 0,02 g/100 g ; thé noir 0,03 g/100 g | https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=16_16035_7 |
| `desbrow-2019` | Desbrow B, Hall S, Irwin C (2019). Caffeine content of Nespresso® pod coffee. Nutrition and Health 25(1):3–7 | https://doi.org/10.1177/0260106018810941 |
| `gloess-2013` | Gloess AN et al. (2013). Comparison of nine common coffee extraction methods: instrumental and sensory analysis. Eur Food Res Technol 236(4):607–627 | https://doi.org/10.1007/s00217-013-1917-x |
| `crozier-2012` | Crozier TWM, Stalmach A, Lean MEJ, Crozier A (2012). Espresso coffees, caffeine and chlorogenic acid intake: potential health implications. Food Funct 3(1):30–33 | https://doi.org/10.1039/c1fo10240k |
| `ludwig-2014` | Ludwig IA et al. (2014). Variations in caffeine and chlorogenic acid contents of coffees: what are we drinking? Food Funct 5(8):1718–1726 | https://doi.org/10.1039/c4fo00290c |
| `desbrow-2007` | Desbrow B, Hughes R, Leveritt M, Scheelings P (2007). An examination of consumer exposure to caffeine from retail coffee outlets. Food Chem Toxicol 45(9):1588–1592 | https://doi.org/10.1016/j.fct.2007.02.020 |
| `mccusker-2006-decaf` | McCusker RR et al. (2006). Caffeine content of decaffeinated coffee. J Anal Toxicol 30(8):611–613 | https://doi.org/10.1093/jat/30.8.611 |
| `chin-2008` | Chin JM et al. (2008). Caffeine content of brewed teas. J Anal Toxicol 32(8):702–704 | https://doi.org/10.1093/jat/32.8.702 |
| `kochman-2020` | Kochman J et al. (2020). Health Benefits and Chemical Composition of Matcha Green Tea: A Review. Molecules 26(1):85 | https://doi.org/10.3390/molecules26010085 |
| `jakubczyk-2024` | Jakubczyk K et al. (2024). Exploring the Influence of Origin, Harvest Time, and Cultivation Method on Antioxidant Capacity and Bioactive Compounds of Matcha Teas. Foods 13(8):1270 | https://doi.org/10.3390/foods13081270 |
| `fragale-2026` | Fragale DJ et al. (2026). Comparison of Caffeine Content in Coffee and Yerba Mate Prepared According to Traditional Consumption Methods in Argentina. Beverages 12(9):112 | https://doi.org/10.3390/beverages12090112 |
| `keaver-2017` | Keaver L et al. (2017). Energy drinks available in Ireland: a description of caffeine and sugar content. Public Health Nutr 20(9):1534–1539 | https://doi.org/10.1017/S1368980017000362 |
| `dtu-2026` | DTU Fødevareinstituttet (2026). Nutrient Content in Energy Drinks (Langwagen M, Poulsen A, Sall P, Jakobsen J) | https://www.food.dtu.dk/english/-/media/institutter/foedevareinstituttet/publikationer/pub-2026/nutrient_content_in_energy_drinks.pdf |
| `chou-bell-2007` | Chou KH, Bell LN (2007). Caffeine content of prepackaged national-brand and private-label carbonated beverages. J Food Sci 72(6):C337–C342 | https://doi.org/10.1111/j.1750-3841.2007.00414.x |
| `mccusker-2006-soda` | McCusker RR, Goldberger BA, Cone EJ (2006). Caffeine content of energy drinks, carbonated sodas, and other beverages. J Anal Toxicol 30(2):112–114 | https://doi.org/10.1093/jat/30.2.112 |

