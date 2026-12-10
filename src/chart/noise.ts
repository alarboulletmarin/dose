// Grain stochastique (DESIGN §4.2) : un seuil figé par cellule, sans motif. Pur, déterministe.
export const nz = (x: number, y: number, k = 0): number => {
  const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453;
  return v - Math.floor(v);
};

// bruit de valeur lissé (smoothstep entre les 4 coins), pour les bords irréguliers
export const vnz = (x: number, y: number, k = 0): number => {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const fx = x - i;
  const fy = y - j;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = nz(i, j, k);
  const b = nz(i + 1, j, k);
  const c = nz(i, j + 1, k);
  const d = nz(i + 1, j + 1, k);
  return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
};
