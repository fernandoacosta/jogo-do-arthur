import { Color } from 'three';
// Ajudantes de cabelo e barba: linha de contorno em volta da cabeça e sorteio repetível.
export const contorno = pts => rad => {
  const g = rad * 180 / Math.PI; let i = 1; while (i < pts.length - 1 && pts[i][0] < g) i++;
  const [a, ya] = pts[i - 1], [b, yb] = pts[i], t = Math.min(1, Math.max(0, (g - a) / (b - a))), s = t * t * (3 - 2 * t);
  return ya + (yb - ya) * s;
};
export const acaso = s => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const A = new Color(), B = new Color();
export const degrade = (c1, c2, t) => A.set(c1).lerp(B.set(c2), Math.min(1, Math.max(0, t)));
