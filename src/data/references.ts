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
    id: 'eufic-2015',
    label: 'EUFIC, EFSA opinion on the safety of caffeine (teneurs : espresso, filtre, thé, canettes)',
    url: 'https://www.eufic.org/en/whats-in-food/article/efsa-opinion-on-the-safety-of-caffeine',
    year: 2015,
  },
  {
    id: 'ages',
    label: "AGES, table des teneurs (thé vert, thé blanc…) d'après EFSA",
    url: 'https://www.ages.at/en/human/nutrition-food/residues-contaminants-from-a-to-z/caffeine',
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
    id: 'usda-espresso',
    label: 'USDA FoodData Central, espresso ≈ 63 mg pour 1 oz (repris par Consumer Reports)',
    url: 'https://www.consumerreports.org/coffee/is-there-more-caffeine-in-espresso-than-in-coffee/',
  },
];

export function getReference(id: string): Reference | undefined {
  return REFERENCES.find((r) => r.id === id);
}
