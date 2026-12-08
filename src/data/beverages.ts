// Catalogue de SCIENCE §7, avec les ids courts des pictogrammes. Aucune marque.
// americano est retiré de la v1 : il n'a pas de pictogramme.

export type Category = 'coffee' | 'tea' | 'energy';
export type Status = 'sourced' | 'rounded' | 'toVerify';

export type DrinkId =
  | 'esp' | 'dbl' | 'fil' | 'cap' | 'lun' | 'ris' | 'lat' | 'dec'
  | 'noi' | 'ver' | 'mat' | 'mte'
  | 'ene' | 'enl' | 'col';

export type Beverage = {
  id: DrinkId;
  category: Category;
  volumeMl: number;
  mg: number;
  status: Status;
  sourceId?: string;
};

const drink = (
  id: DrinkId,
  category: Category,
  volumeMl: number,
  mg: number,
  status: Status,
  sourceId?: string,
): Beverage => ({ id, category, volumeMl, mg, status, ...(sourceId && { sourceId }) });

/** Dans l'ordre d'affichage du prototype. */
export const BEVERAGES: readonly Beverage[] = [
  drink('esp', 'coffee', 30, 60, 'rounded', 'usda-espresso'),
  drink('dbl', 'coffee', 60, 120, 'rounded', 'usda-espresso'),
  drink('fil', 'coffee', 200, 90, 'sourced', 'eufic-2015'),
  drink('cap', 'coffee', 150, 60, 'toVerify'),
  drink('lun', 'coffee', 90, 80, 'toVerify'),
  drink('ris', 'coffee', 20, 50, 'toVerify'),
  drink('lat', 'coffee', 250, 60, 'toVerify'),
  drink('dec', 'coffee', 200, 2, 'rounded'),
  drink('noi', 'tea', 220, 50, 'sourced', 'eufic-2015'),
  drink('ver', 'tea', 220, 22, 'sourced', 'ages'),
  drink('mat', 'tea', 200, 60, 'toVerify'),
  drink('mte', 'tea', 200, 70, 'toVerify'),
  drink('ene', 'energy', 250, 80, 'sourced', 'eufic-2015'),
  drink('enl', 'energy', 500, 160, 'rounded', 'eufic-2015'),
  drink('col', 'energy', 355, 40, 'sourced', 'eufic-2015'),
];

export function getBeverage(id: string): Beverage | undefined {
  return BEVERAGES.find((b) => b.id === id);
}

/** Un id inconnu (fichier importé) s'affiche comme « Boisson ». */
export function drinkName(id: string, t: (key: string) => string): string {
  return t(`drink.${getBeverage(id)?.id ?? 'perso'}`);
}
