export type Intake = {
  id: string;
  drinkId: string;
  name: string;
  mg: number;
  takenAt: number; // epoch ms
};

/** Ce que le modèle lit d'une prise. */
export type Dose = Pick<Intake, 'mg' | 'takenAt'>;

export type Params = { halfLifeH: 3 | 5 | 7 };

export type Trend = 'rest' | 'rising' | 'stable' | 'falling';

/** Constante d'absorption, en h⁻¹ (SCIENCE §3.3). */
export const KA = 4;
