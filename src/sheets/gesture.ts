// Glisser pour fermer (SPEC §8.2). dy en px, positif vers le bas ; velocity en px/ms.
export function isDrag(dy: number): boolean {
  return dy >= 6;
}

export function shouldClose({ dy, height, velocity }: { dy: number; height: number; velocity: number }): boolean {
  return dy > height * 0.25 || (velocity > 0.6 && dy > 40);
}
