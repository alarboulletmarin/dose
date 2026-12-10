// Sources de SCIENCE §9. Les libellés sont des citations : ils ne sont pas traduits.

export type Reference = { id: string; label: string; url: string; year?: number };

export const REFERENCES: readonly Reference[] = [
  {
    id: 'efsa-2015',
    label: 'EFSA NDA Panel (2015). Scientific Opinion on the safety of caffeine. EFSA Journal 13(5):4102',
    url: 'https://efsa.europa.eu/en/efsajournal/pub/4102',
    year: 2015,
  },
  {
    id: 'efsa-topic',
    label: 'EFSA, page thématique « Caffeine »',
    url: 'https://www.efsa.europa.eu/en/topics/topic/caffeine',
  },
  {
    id: 'bfr-faq',
    label: 'BfR, FAQ caféine (étiquetage > 150 mg/L)',
    url: 'https://www.bfr.bund.de/en/service/frequently-asked-questions/topic/frequently-asked-questions-on-caffeine-and-foods-containing-caffeine-including-energy-drinks/',
  },
  {
    id: 'iom-2001',
    label: 'Institute of Medicine (2001), Caffeine for the Sustainment of Mental Task Performance : demi-vie ≈ 5 h (1,5–9,5 h), pic à 15–120 min',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK223808/',
    year: 2001,
  },
  {
    id: 'grzegorzewski-2021',
    label: 'Grzegorzewski et al. (2021). Pharmacokinetics of Caffeine: A Systematic Analysis of Reported Data. Front. Pharmacol.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8914174',
    year: 2021,
  },
  {
    id: 'pbpk-ka',
    label: 'Modèle PBPK caféine/paraxanthine, ka = 4,94 h⁻¹ (J Pharm Health Care Sci, 2021)',
    url: 'https://jphcs.biomedcentral.com/articles/10.1186/s40780-021-00220-z/tables/2',
    year: 2021,
  },
  {
    id: 'gum-ka',
    label: 'Étude de bioéquivalence chewing-gum contre boisson : ka ≈ 2,6 h⁻¹, tmax ≈ 0,6 h pour la boisson (J Caffeine Res, 2017)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5724581/table/T3',
    year: 2017,
  },
  {
    id: 'parsons-1978',
    label: 'Parsons & Neims (1978). Effect of smoking on caffeine clearance. Clin Pharmacol Ther',
    url: 'https://pubmed.ncbi.nlm.nih.gov/657717/',
    year: 1978,
  },
  {
    id: 'oc-1985',
    label: 'Contraceptifs oraux et clairance de la caféine, Eur J Clin Pharmacol (1985)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/4029248/',
    year: 1985,
  },
  {
    id: 'oc-1980',
    label: 'Contraceptifs oraux : demi-vie 10,7 h contre 6,2 h',
    url: 'https://pubmed.ncbi.nlm.nih.gov/7359014/',
    year: 1980,
  },
  {
    id: 'pregnancy-1982',
    label: 'Effet de la grossesse sur la pharmacocinétique de la caféine, Arch Toxicol Suppl (1982)',
    url: 'https://pubmed.ncbi.nlm.nih.gov/6954898/',
    year: 1982,
  },
  {
    id: 'statpearls',
    label: "StatPearls, Caffeine (tabac : −50 % ; grossesse : jusqu'à 15 h)",
    url: 'https://www.statpearls.com/point-of-care/18756',
  },
  {
    id: 'drake-2013',
    label: 'Drake et al. (2013). Caffeine Effects on Sleep Taken 0, 3, or 6 Hours before Going to Bed. J Clin Sleep Med 9(11)',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807',
    year: 2013,
  },
  {
    id: 'usda-fdc',
    label: 'USDA FoodData Central, SR Legacy : espresso 212 mg/100 g (171891), café filtre 40 (171890), déca 1 (171889), thé noir 20 (173227), thé vert 12 (171917), cola 9 (174852)',
    url: 'https://fdc.nal.usda.gov/fdc-app.html#/food-details/171891/nutrients',
    year: 2019,
  },
  {
    id: 'mext-2023',
    label: 'MEXT, Standard Tables of Food Composition in Japan, 8e éd. (révision 2023) : matcha 3,2 g/100 g ; sencha 0,02 g/100 g ; thé noir 0,03 g/100 g',
    url: 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=16_16035_7',
    year: 2023,
  },
  {
    id: 'desbrow-2019',
    label: 'Desbrow B, Hall S, Irwin C (2019). Caffeine content of Nespresso® pod coffee. Nutrition and Health 25(1):3–7',
    url: 'https://doi.org/10.1177/0260106018810941',
    year: 2019,
  },
  {
    id: 'gloess-2013',
    label: 'Gloess AN et al. (2013). Comparison of nine common coffee extraction methods: instrumental and sensory analysis. Eur Food Res Technol 236(4):607–627',
    url: 'https://doi.org/10.1007/s00217-013-1917-x',
    year: 2013,
  },
  {
    id: 'crozier-2012',
    label: 'Crozier TWM, Stalmach A, Lean MEJ, Crozier A (2012). Espresso coffees, caffeine and chlorogenic acid intake: potential health implications. Food Funct 3(1):30–33',
    url: 'https://doi.org/10.1039/c1fo10240k',
    year: 2012,
  },
  {
    id: 'ludwig-2014',
    label: 'Ludwig IA et al. (2014). Variations in caffeine and chlorogenic acid contents of coffees: what are we drinking? Food Funct 5(8):1718–1726',
    url: 'https://doi.org/10.1039/c4fo00290c',
    year: 2014,
  },
  {
    id: 'desbrow-2007',
    label: 'Desbrow B, Hughes R, Leveritt M, Scheelings P (2007). An examination of consumer exposure to caffeine from retail coffee outlets. Food Chem Toxicol 45(9):1588–1592',
    url: 'https://doi.org/10.1016/j.fct.2007.02.020',
    year: 2007,
  },
  {
    id: 'mccusker-2006-decaf',
    label: 'McCusker RR et al. (2006). Caffeine content of decaffeinated coffee. J Anal Toxicol 30(8):611–613',
    url: 'https://doi.org/10.1093/jat/30.8.611',
    year: 2006,
  },
  {
    id: 'chin-2008',
    label: 'Chin JM et al. (2008). Caffeine content of brewed teas. J Anal Toxicol 32(8):702–704',
    url: 'https://doi.org/10.1093/jat/32.8.702',
    year: 2008,
  },
  {
    id: 'kochman-2020',
    label: 'Kochman J et al. (2020). Health Benefits and Chemical Composition of Matcha Green Tea: A Review. Molecules 26(1):85',
    url: 'https://doi.org/10.3390/molecules26010085',
    year: 2020,
  },
  {
    id: 'jakubczyk-2024',
    label: 'Jakubczyk K et al. (2024). Exploring the Influence of Origin, Harvest Time, and Cultivation Method on Antioxidant Capacity and Bioactive Compounds of Matcha Teas. Foods 13(8):1270',
    url: 'https://doi.org/10.3390/foods13081270',
    year: 2024,
  },
  {
    id: 'fragale-2026',
    label: 'Fragale DJ et al. (2026). Comparison of Caffeine Content in Coffee and Yerba Mate Prepared According to Traditional Consumption Methods in Argentina. Beverages 12(9):112',
    url: 'https://doi.org/10.3390/beverages12090112',
    year: 2026,
  },
  {
    id: 'keaver-2017',
    label: 'Keaver L et al. (2017). Energy drinks available in Ireland: a description of caffeine and sugar content. Public Health Nutr 20(9):1534–1539',
    url: 'https://doi.org/10.1017/S1368980017000362',
    year: 2017,
  },
  {
    id: 'dtu-2026',
    label: 'DTU Fødevareinstituttet (2026). Nutrient Content in Energy Drinks (Langwagen M, Poulsen A, Sall P, Jakobsen J)',
    url: 'https://www.food.dtu.dk/english/-/media/institutter/foedevareinstituttet/publikationer/pub-2026/nutrient_content_in_energy_drinks.pdf',
    year: 2026,
  },
  {
    id: 'chou-bell-2007',
    label: 'Chou KH, Bell LN (2007). Caffeine content of prepackaged national-brand and private-label carbonated beverages. J Food Sci 72(6):C337–C342',
    url: 'https://doi.org/10.1111/j.1750-3841.2007.00414.x',
    year: 2007,
  },
  {
    id: 'mccusker-2006-soda',
    label: 'McCusker RR, Goldberger BA, Cone EJ (2006). Caffeine content of energy drinks, carbonated sodas, and other beverages. J Anal Toxicol 30(2):112–114',
    url: 'https://doi.org/10.1093/jat/30.2.112',
    year: 2006,
  },
];

export function getReference(id: string): Reference | undefined {
  return REFERENCES.find((r) => r.id === id);
}
