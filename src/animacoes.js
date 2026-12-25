// Animações por poses-chave (graus). Tudo relativo: serve para o Arthur e para o pai.
// braco/perna: [frente, fora, giro] · cot/joe: dobra · tronco/cabeça: [inclina, vira, tomba]
import * as THREE from 'three';
const { sin, cos, PI, abs, max, min } = Math, G = PI / 180;

const ZERO = { pos: [0, 0, 0], quadril: [0, 0, 0], coluna: [0, 0, 0], peito: [0, 0, 0], pescoco: [0, 0, 0], cabeca: [0, 0, 0], bE: [4, 13, -12], bD: [4, 13, -12], cE: [16, 0, 0], cD: [16, 0, 0], mE: [0, 0, 0], mD: [0, 0, 0], pE: [0, 3, 4], pD: [0, 3, 4], jE: [0, 0, 0], jD: [0, 0, 0], tE: [0, 0, 0], tD: [0, 0, 0], ar: [0, 0, 0] };
const CH = Object.keys(ZERO);
const P = (o = {}, base = ZERO) => { const r = {}; for (const k of CH) { const v = o[k] ?? base[k]; r[k] = typeof v === 'number' ? [v, 0, 0] : v; } return r; };
const ease = { suave: t => t * t * (3 - 2 * t), entra: t => t * t * t, sai: t => 1 - (1 - t) ** 3, reto: t => t };
export const misturar = (a, b, t) => { const r = {}; for (const k of CH) r[k] = [0, 1, 2].map(i => a[k][i] + (b[k][i] - a[k][i]) * t); return r; };
const chaves = lista => t => {
  let i = 1; while (i < lista.length - 1 && lista[i][0] < t) i++;
  const [t0, a] = lista[i - 1], [t1, b, e] = lista[i];
  return misturar(a, b, ease[e || 'suave'](min(1, max(0, (t - t0) / (t1 - t0)))));
};

const guarda = P({ quadril: [0, -18, 0], coluna: [6, 0, 0], cabeca: [0, 16, 0], bE: [52, 12, -22], bD: [44, 14, -26], cE: 100, cD: 116, pE: [24, 6, 0], pD: [-14, 8, 14], jE: 22, jD: 22 });
const pegada = P({ coluna: [6, 0, 0], bE: [62, 12, -14], bD: [58, 12, -14], cE: 58, cD: 62, pE: [16, 10, 8], pD: [-6, 12, 12], jE: 24, jD: 24 });
const espera = P({ quadril: [0, 12, 0], coluna: [12, 0, 0], cabeca: [-10, -10, 0], bE: [48, 8, -34], bD: [40, 16, -12], cE: 82, cD: 72, mD: 24, pE: [18, 12, 6], pD: [6, 16, 12], jE: 32, jD: 32 });

export const ANIM = {
  parado: { laco: 3.2, maos: ['relax'], f: t => { const s = sin(t / 3.2 * 2 * PI), c = cos(t / 3.2 * 2 * PI); return P({ pos: [0.004 * c, 0, 0], quadril: [0, 0, c * 1.2], coluna: [1 + s * 0.8, 0, -c * 1.2], peito: [-1.5 + s * 1.4, 0, 0], cabeca: [-s * 1.2, 0, c * 1.4], bE: [3 + s, 13 + s * 1.5, -12], bD: [3 + s, 13 + s * 1.5, -12], cE: 17 + s * 2, cD: 17 + s * 2 }); } },
  andar: { laco: 0.72, maos: ['relax'], f: t => passo(t / 0.72, 27, 38, 26, 0) },
  correr: { laco: 0.50, maos: ['punho'], f: t => passo(t / 0.50, 46, 82, 48, 1) },
  pular: { dura: 0.86, maos: ['punho'], rosto: 'uau', f: chaves([[0, P()], [0.13, P({ coluna: [20, 0, 0], bE: [-42, 16, 0], bD: [-42, 16, 0], cE: 20, cD: 20, pE: [44, 6, 6], pD: [44, 6, 6], jE: 74, jD: 74 })], [0.30, P({ coluna: [-4, 0, 0], bE: [120, 34, 0], bD: [120, 34, 0], cE: 24, cD: 24, pE: [8, 6, 4], pD: [-10, 6, 4], jE: 8, jD: 22, tE: 26, tD: 26 }), 'sai'], [0.52, P({ bE: [70, 60, 0], bD: [70, 60, 0], cE: 24, cD: 24, pE: [40, 10, 6], pD: [30, 10, 6], jE: 62, jD: 54 })], [0.68, P({ coluna: [18, 0, 0], bE: [26, 40, 0], bD: [26, 40, 0], pE: [38, 8, 8], pD: [38, 8, 8], jE: 62, jD: 62 })], [0.86, P()]]), ar: t => arco(t, 0.2, 0.62, 0.42) },
  joinha: { dura: 2.0, maos: ['joinha'], rosto: 'sorrisao', evento: [0.3, 'plim'], f: t => { const a = P({ coluna: [-3, 0, 0], cabeca: [-4, 0, 9], bE: [38, 10, -24], bD: [38, 10, -24], cE: 72, cD: 72, pE: [0, 7, 8], pD: [0, 7, 8] }), b = P(), k = t < 0.28 ? ease.sai(t / 0.28) : t > 1.7 ? 1 - ease.suave((t - 1.7) / 0.3) : 1; const r = misturar(b, a, k), q = sin((t - 0.28) * 14) * Math.exp(-max(0, t - 0.28) * 3.2) * (t > 0.28 ? 7 : 0); r.bE[0] += q; r.bD[0] += q; return r; } },
  comemorar: { dura: 1.9, maos: ['aberta'], rosto: 'rindo', evento: [0.24, 'viva'], f: t => { const k = min(1, t / 0.2, (1.9 - t) / 0.25), s = abs(sin(t * 2 * PI / 0.62)), l = sin(t * 2 * PI / 0.62); return misturar(P(), P({ coluna: [-6, 0, l * 4], cabeca: [-10, 0, l * 5], bE: [8, 138 + l * 6, 0], bD: [8, 138 - l * 6, 0], cE: 10 + s * 14, cD: 10 + s * 14, mE: [0, 90, l * 8], mD: [0, 90, -l * 8], pE: [16 + s * 14, 9, 8], pD: [16 + s * 14, 9, 8], jE: 32 + s * 30, jD: 32 + s * 30, tE: 10, tD: 10 }), k); }, ar: t => 0.17 * abs(sin(t * 2 * PI / 0.62)) * min(1, t / 0.15, max(0, 1.8 - t) / 0.2) },
  acenar: { dura: 1.8, maos: ['relax', 'aberta'], rosto: 'sorrisao', f: t => { const k = min(1, t / 0.28, (1.8 - t) / 0.3); return misturar(P(), P({ cabeca: [0, 0, 7], bD: [18, 128, -8], cD: [24, 0, 0], mD: [0, 0, sin(t * 13) * 20], coluna: [0, 0, 3] }), ease.suave(max(0, k))); } },

  // dois dedinhos para cima, com as duas mãos na altura do rosto
  paz: { dura: 2.1, maos: ['paz'], rosto: 'sorrisao', evento: [0.28, 'plim'], f: t => { const k = min(1, t / 0.28, (2.1 - t) / 0.3), l = sin((t - 0.2) * 7) * 3; return misturar(P(), P({ coluna: [-3, 0, l * 0.5], cabeca: [-3, 0, -6 + l], bE: [10, 56, 82], bD: [10, 56, 82], cE: 110, cD: 110, mE: [0, 10, 0], mD: [0, 10, 0], pE: [0, 7, 8], pD: [0, 7, 8] }), ease.suave(max(0, k))); } },
  // chula: sapateado gaúcho, mãos na cintura
  chula: { dura: 3.2, maos: ['punho'], rosto: 'sorrisao', batidas: 0.4, f: t => { const k = ease.suave(max(0, min(1, t / 0.25, (3.2 - t) / 0.3))), f = t / 0.8 * 2 * PI, a = max(0, sin(f)), b = max(0, -sin(f)), n = Math.floor(t / 0.8) % 2 ? 1 : 0; return misturar(P(), P({ quadril: [0, sin(f) * 9, 0], coluna: [-4, -sin(f) * 5, 0], cabeca: [2, -sin(f) * 4, sin(f) * 4], bE: [-14, 48, -62], bD: [-14, 48, -62], cE: 96, cD: 96, pE: [a * (n ? 52 : 30), 5 + a * (n ? -16 : 10), 6], pD: [b * (n ? 52 : 30), 5 + b * (n ? -16 : 10), 6], jE: 8 + a * (n ? 66 : 14), jD: 8 + b * (n ? 66 : 14), tE: a * -20, tD: b * -20 }), k); }, ar: t => 0.035 * abs(sin(t / 0.8 * 2 * PI)) * min(1, max(0, 3.0 - t) * 4) },

  // judô
  reverencia: { dura: 2.0, maos: ['relax'], rosto: 'concentrado', f: chaves([[0, P()], [0.25, P({ bE: [6, 3, 0], bD: [6, 3, 0], cE: 6, cD: 6, pE: [0, 0, 6], pD: [0, 0, 6] })], [0.75, P({ quadril: [26, 0, 0], coluna: [14, 0, 0], cabeca: [8, 0, 0], bE: [44, 2, 0], bD: [44, 2, 0], cE: 8, cD: 8, pE: [26, 0, 6], pD: [26, 0, 6] })], [1.25, P({ quadril: [26, 0, 0], coluna: [14, 0, 0], cabeca: [8, 0, 0], bE: [44, 2, 0], bD: [44, 2, 0], cE: 8, cD: 8, pE: [26, 0, 6], pD: [26, 0, 6] })], [1.7, P({ bE: [6, 3, 0], bD: [6, 3, 0], cE: 6, cD: 6, pE: [0, 0, 6], pD: [0, 0, 6] })], [2.0, P()]]) },
  ippon: { dura: 1.75, maos: ['punho'], rosto: 'forca', evento: [0.86, 'pancada'], f: chaves([[0, P()], [0.2, pegada], [0.36, P({ coluna: [-6, 0, 0], bE: [84, 8, -10], bD: [84, 8, -10], cE: 14, cD: 14, pE: [22, 8, 8], pD: [-12, 12, 12], jE: 26, jD: 14 }), 'sai'], [0.6, P({ quadril: [4, 150, 0], coluna: [8, 14, 0], cabeca: [0, 10, 0], bE: [88, 10, -30], bD: [104, 4, -20], cE: 84, cD: 104, pE: [44, 9, 8], pD: [44, 9, 8], jE: 76, jD: 76 })], [0.86, P({ quadril: [34, 176, 0], coluna: [34, 14, 0], peito: [16, 8, 0], cabeca: [-6, 0, 0], bE: [70, 6, -20], bD: [64, 2, -24], cE: 30, cD: 34, pE: [46, 9, 8], pD: [40, 11, 8], jE: 22, jD: 18 }), 'entra'], [1.15, P({ quadril: [30, 180, 0], coluna: [30, 10, 0], peito: [14, 6, 0], cabeca: [-14, 0, 0], bE: [60, 6, -20], bD: [56, 2, -24], cE: 34, cD: 40, pE: [46, 9, 8], pD: [40, 11, 8], jE: 28, jD: 24 })], [1.5, P({ quadril: [0, 340, 0], coluna: [4, 0, 0], pE: [8, 8, 8], pD: [8, 8, 8], jE: 16, jD: 16 })], [1.75, P({ quadril: [0, 360, 0] })]]) },
  // muay thai
  socos: { dura: 1.35, base: 'guarda', maos: ['punho'], rosto: 'forca', evento: [0.2, 'tum'], evento2: [0.52, 'tum'], f: chaves([[0, P()], [0.12, guarda], [0.21, P({ quadril: [0, -34, 0], peito: [0, -14, 0], cabeca: [0, 42, 0], bE: [88, 0, -4], cE: 4, bD: [44, 12, -26], cD: 118, pE: [30, 6, 0], pD: [-16, 8, 14], jE: 26, jD: 20 }, guarda), 'sai'], [0.38, guarda], [0.52, P({ quadril: [2, 30, 0], coluna: [8, 10, 0], peito: [0, 16, 0], cabeca: [0, -46, 0], bE: [50, 12, -24], cE: 116, bD: [90, 0, 0], cD: 4, pE: [28, 8, -14], pD: [-24, 6, -20], jE: 30, jD: 24, tD: 22 }, guarda), 'sai'], [0.62, P({ quadril: [2, 32, 0], coluna: [8, 10, 0], peito: [0, 18, 0], cabeca: [0, -48, 0], bE: [50, 12, -24], cE: 116, bD: [90, 0, 0], cD: 4, pE: [28, 8, -14], pD: [-24, 6, -20], jE: 30, jD: 24, tD: 22 }, guarda)], [0.85, guarda], [1.1, guarda], [1.35, P()]]) },
  chuteAlto: { dura: 1.4, maos: ['punho'], rosto: 'forca', evento: [0.5, 'tum'], f: chaves([[0, P()], [0.16, guarda], [0.32, P({ quadril: [-4, 30, 0], cabeca: [0, -20, 0], pD: [48, 30, 0], jD: 98, pE: [2, 6, 18], jE: 14 }, guarda), 'sai'], [0.5, P({ quadril: [-6, 62, -34], coluna: [0, -8, -8], cabeca: [4, -48, 24], bE: [60, 8, -24], cE: 112, bD: [-34, 38, 0], cD: 14, pD: [30, 92, 0], jD: 6, pE: [0, -26, 40], jE: 6, tE: 10, tD: 30 }), 'entra'], [0.62, P({ quadril: [-6, 68, -36], coluna: [0, -8, -8], cabeca: [4, -50, 24], bE: [60, 8, -24], cE: 112, bD: [-34, 38, 0], cD: 14, pD: [30, 90, 0], jD: 10, pE: [0, -28, 42], jE: 8, tE: 10, tD: 30 })], [0.86, P({ quadril: [0, 24, 0], cabeca: [0, -20, 0], pD: [44, 24, 0], jD: 86, pE: [2, 6, 14], jE: 14 }, guarda)], [1.08, guarda], [1.4, P()]]) },
  // futsal
  chute: { dura: 1.15, maos: ['relax'], rosto: 'concentrado', evento: [0.42, 'chute'], f: chaves([[0, P()], [0.26, P({ quadril: [6, -26, 0], coluna: [2, -8, 0], cabeca: [12, 26, 0], bE: [52, 48, 0], bD: [-36, 26, 0], cE: 22, cD: 26, pE: [14, 5, 4], jE: 24, pD: [-46, 8, 0], jD: 78, tD: 24 })], [0.42, P({ quadril: [-4, 8, 0], coluna: [12, 6, 0], cabeca: [10, -8, 0], bE: [-6, 52, 0], bD: [36, 34, 0], cE: 22, cD: 20, pE: [-4, 5, 4], jE: 14, pD: [38, 4, 8], jD: 12, tD: 26 }), 'entra'], [0.6, P({ quadril: [-12, 24, 0], coluna: [14, 8, 0], cabeca: [0, -20, 0], bE: [-34, 46, 0], bD: [66, 30, 0], cE: 22, cD: 20, pE: [-12, 5, 4], jE: 4, pD: [84, 0, 6], jD: 10, tD: 18, tE: 14 }), 'sai'], [0.86, P({ quadril: [2, 6, 0], pD: [20, 4, 4], jD: 26, pE: [0, 4, 4], jE: 10, bE: [4, 24, 0], bD: [16, 20, 0] })], [1.15, P()]]) },
  // padel
  smash: { dura: 1.35, maos: ['aberta', 'punho'], rosto: 'forca', evento: [0.6, 'raquete'], f: chaves([[0, P()], [0.32, P({ quadril: [-4, -44, 0], coluna: [-12, -10, 0], cabeca: [-22, 44, 0], bE: [150, 16, 0], cE: 8, bD: [96, 74, 0], cD: 98, mD: -10, pE: [22, 6, 4], pD: [-12, 10, 14], jE: 34, jD: 34 })], [0.5, P({ quadril: [-6, -24, 0], coluna: [-14, -4, 0], cabeca: [-20, 24, 0], bE: [104, 14, -20], cE: 40, bD: [168, 30, 0], cD: 106, mD: -16, pE: [8, 6, 4], pD: [-14, 8, 10], jE: 10, jD: 44, tE: 30, tD: 30 })], [0.61, P({ quadril: [2, 14, 0], coluna: [6, 8, 0], cabeca: [-10, -16, 0], bE: [44, 20, -44], cE: 74, bD: [160, 12, 0], cD: 8, mD: 46, pE: [10, 6, 4], pD: [-22, 8, 10], jE: 6, jD: 50, tE: 26, tD: 30 }), 'entra'], [0.82, P({ quadril: [14, 38, 0], coluna: [24, 14, 0], cabeca: [-14, -30, 0], bE: [16, 26, -40], cE: 66, bD: [40, -14, 0], cD: 14, mD: 58, pE: [34, 6, 4], pD: [-10, 8, 10], jE: 42, jD: 44, tD: 24 }), 'sai'], [1.02, P({ quadril: [6, 20, 0], coluna: [12, 6, 0], bE: [30, 16, -30], cE: 70, bD: [30, 4, 0], cD: 40, mD: 40, pE: [20, 8, 4], pD: [4, 10, 8], jE: 32, jD: 32 })], [1.35, P()]]), ar: t => arco(t, 0.4, 0.8, 0.16) },
  forehand: { dura: 1.25, maos: ['aberta', 'punho'], rosto: 'concentrado', evento: [0.52, 'raquete'], f: chaves([[0, P()], [0.32, P({ quadril: [4, -52, 0], coluna: [8, -22, 0], cabeca: [-4, 66, 0], bE: [66, 16, -20], cE: 24, bD: [-24, 62, 0], cD: 34, mD: 36, pE: [26, 10, 0], pD: [-12, 14, 20], jE: 42, jD: 40 })], [0.52, P({ quadril: [6, 10, 0], coluna: [10, 8, 0], cabeca: [-4, -14, 0], bE: [30, 34, -30], cE: 60, bD: [56, 26, 0], cD: 14, mD: 62, pE: [30, 10, 0], pD: [-20, 12, 0], jE: 40, jD: 34, tD: 20 }), 'entra'], [0.76, P({ quadril: [0, 46, 0], coluna: [2, 24, 0], cabeca: [-2, -56, 0], bE: [30, 34, -34], cE: 88, bD: [112, -30, 0], cD: 74, mD: 34, pE: [22, 10, -10], pD: [-24, 10, -20], jE: 24, jD: 30, tD: 28 }), 'sai'], [1.25, P()]]) },
};
// ---------- gestos usados nas fases ----------
const veloz = (n, k, de = 0) => t => ANIM[n].f(min(ANIM[n].dura - 0.001, de + t * k));
const agacha = (o = {}) => P({ coluna: [14, 0, 0], cabeca: [-10, 0, 0], pE: [84, 18, 14], pD: [84, 18, 14], jE: 112, jD: 112, ...o });
const apara = agacha({ bE: [62, 4, -34], bD: [62, 4, -34], cE: 66, cD: 66, mE: [0, 0, 0], mD: [0, 0, 0] }), alto = P({ coluna: [-4, 0, 0], cabeca: [-12, 0, 0], bE: [166, 14, 0], bD: [166, 14, 0], cE: 16, cD: 16, mE: [0, 0, 0], mD: [0, 0, 0], pE: [0, 7, 8], pD: [0, 7, 8] });
Object.assign(ANIM, {
  guarda: { laco: 0.9, maos: ['punho'], rosto: 'concentrado', f: t => { const s = sin(t / 0.9 * 2 * PI); return P({ jE: 22 + s * 5, jD: 22 + s * 5, coluna: [6 + s * 1.5, 0, 0] }, guarda); } },
  jab: { dura: 0.42, maos: ['punho'], rosto: 'forca', evento: [0.11, 'tum'], f: t => ANIM.socos.f(t < 0.11 ? 0.12 + t * 0.85 : min(0.38, 0.21 + (t - 0.11) * 0.55)) },
  direto: { dura: 0.46, maos: ['punho'], rosto: 'forca', evento: [0.13, 'tum'], f: t => ANIM.socos.f(0.40 + min(0.45, t < 0.13 ? t * 0.95 : 0.12 + (t - 0.13) * 1.0)) },
  joelhada: { dura: 0.6, maos: ['punho'], rosto: 'forca', evento: [0.2, 'tum'], f: chaves([[0, guarda], [0.2, P({ quadril: [-12, 14, 0], coluna: [-6, 0, 0], cabeca: [8, -8, 0], bE: [40, 20, 0], bD: [40, 20, 0], cE: 70, cD: 70, pD: [112, 2, 0], jD: 118, pE: [-4, 6, 10], jE: 6, tD: 30, tE: 14 }), 'sai'], [0.32, P({ quadril: [-12, 14, 0], bE: [40, 20, 0], bD: [40, 20, 0], cE: 70, cD: 70, pD: [104, 2, 0], jD: 116, pE: [-4, 6, 10], jE: 8, tD: 30 })], [0.6, guarda]]) },
  chuteR: { dura: 0.72, maos: ['punho'], rosto: 'forca', evento: [0.22, 'tum'], f: veloz('chuteAlto', 1.55, 0.16) },
  aparador: { laco: 1.4, maos: ['aberta'], rosto: 'feliz', f: t => { const s = sin(t / 1.4 * 2 * PI); return P({ jE: 112 + s * 3, jD: 112 + s * 3, bE: [62 + s * 2, 4, -34], bD: [62 - s * 2, 4, -34] }, apara); } },
  recuo: { dura: 0.3, maos: ['aberta'], rosto: 'uau', f: t => misturar(apara, P({ coluna: [2, 0, 0], bE: [44, 8, -34], bD: [44, 8, -34], cE: 92, cD: 92 }, apara), sin(min(1, t / 0.3) * PI)) },
  sentado: { laco: 1.6, maos: ['relax'], rosto: 'rindo', f: t => { const s = sin(t / 1.6 * 2 * PI * 3); return P({ quadril: [-14, 0, 0], coluna: [6 + s * 2, 0, 0], cabeca: [-6 + s * 2, 0, 0], bE: [-28, 26, 0], bD: [-28, 26, 0], cE: 10, cD: 10, pE: [92, 16, 10], pD: [92, 16, 10], jE: 24, jD: 24 }); } },
  pegando: { laco: 0.8, maos: ['punho'], rosto: 'concentrado', f: t => { const s = sin(t / 0.8 * 2 * PI); return P({ coluna: [6 + s * 2, 0, 0], jE: 24 + s * 4, jD: 24 - s * 4, bE: [66, 12, -14], bD: [62, 12, -14], cE: 40 + s * 3, cD: 44 - s * 3 }, pegada); } },
  puxao: { laco: 0.34, maos: ['punho'], rosto: 'forca', f: t => { const s = sin(t / 0.34 * 2 * PI); return P({ coluna: [-10 + s * 5, 0, 0], bE: [70, 12, -14], bD: [66, 12, -14], cE: 62 + s * 16, cD: 66 - s * 16, pE: [30, 10, 8], pD: [4, 12, 12], jE: 34, jD: 40 }, pegada); } },
  esquiva: { dura: 0.75, maos: ['punho'], rosto: 'uau', f: chaves([[0, pegada], [0.2, P({ coluna: [-10, 0, 18], cabeca: [0, 0, -10], bE: [20, 60, 0], bD: [20, 60, 0], cE: 40, cD: 40, pE: [10, 24, 6], pD: [10, 24, 6], jE: 40, jD: 40 }), 'sai'], [0.5, P({ coluna: [-4, 0, 8], bE: [20, 40, 0], bD: [20, 40, 0], pE: [8, 12, 6], pD: [8, 12, 6], jE: 26, jD: 26 })], [0.75, P()]]) },
  segurar: { laco: 1.2, maos: ['punho'], rosto: 'rindo', f: t => { const s = sin(t / 1.2 * 2 * PI); return P({ jE: 8 + abs(s) * 16, jD: 8 + abs(s) * 16, pE: [4 + abs(s) * 8, 7, 8], pD: [4 + abs(s) * 8, 7, 8], coluna: [-4, 0, s * 3] }, alto); }, ar: t => abs(sin(t / 1.2 * 2 * PI)) * 0.05 },
  carinho: { dura: 1.9, maos: ['relax', 'aberta'], rosto: 'sorrisao', f: t => { const k = ease.suave(max(0, min(1, t / 0.3, (1.9 - t) / 0.3))); return misturar(P(), agacha({ coluna: [26, 0, 0], cabeca: [4, 0, 0], bE: [44, 14, 0], cE: 40, bD: [62 + sin(t * 11) * 9, 4, 0], cD: 14 }), k); } },
  chuteV: { dura: 0.62, maos: ['relax'], rosto: 'concentrado', evento: [0.13, 'chute'], f: veloz('chute', 1.7, 0.2) },
  lancar: { dura: 0.95, maos: ['relax', 'punho'], rosto: 'sorrisao', evento: [0.42, 'pular'], f: veloz('smash', 1.42) },
  apontar: { dura: 1.7, maos: ['relax', 'aberta'], rosto: 'uau', f: t => misturar(P(), P({ cabeca: [-14, 0, 0], bD: [122, 14, 0], cD: 4, coluna: [-3, 0, 0] }), ease.suave(max(0, min(1, t / 0.25, (1.7 - t) / 0.3)))) },
  salto: { dura: 0.78, maos: ['punho'], rosto: 'uau', f: chaves([[0, P({ bE: [60, 30, 0], bD: [60, 30, 0], jE: 30, jD: 30, pE: [20, 4, 4], pD: [20, 4, 4] })], [0.2, P({ coluna: [-2, 0, 0], bE: [128, 40, 0], bD: [128, 40, 0], cE: 20, cD: 20, pE: [62, 8, 4], pD: [-16, 6, 4], jE: 70, jD: 40, tE: 20, tD: 30 }), 'sai'], [0.55, P({ bE: [80, 60, 0], bD: [80, 60, 0], cE: 24, cD: 24, pE: [50, 8, 4], pD: [10, 6, 4], jE: 56, jD: 40 })], [0.78, P({ coluna: [12, 0, 0], pE: [34, 6, 4], pD: [20, 6, 4], jE: 48, jD: 44, bE: [20, 30, 0], bD: [20, 30, 0], cE: 40, cD: 40 })]]), ar: t => arco(t, 0, 0.76, 0.66) },
  tropeco: { dura: 0.8, maos: ['aberta'], rosto: 'uau', f: t => { const s = sin(t * 26) * (0.8 - t); return P({ coluna: [26 - t * 24, 0, s * 14], cabeca: [-16, 0, -s * 10], bE: [70 + s * 40, 50, 0], bD: [70 - s * 40, 50, 0], cE: 14, cD: 14, pE: [20 + s * 50, 8, 4], pD: [20 - s * 50, 8, 4], jE: 40 + s * 30, jD: 40 - s * 30 }); } },
  dancar: { laco: 1.2, maos: ['punho'], rosto: 'feliz', f: t => { const s = sin(t / 1.2 * 2 * PI), a = max(0, s), b = max(0, -s); return P({ quadril: [0, s * 7, 0], coluna: [-3, -s * 4, s * 2], cabeca: [0, 0, -s * 5], bE: [-14, 48, -62], bD: [-14, 48, -62], cE: 96, cD: 96, pE: [4 + a * 16, 5, 6], pD: [4 + b * 16, 5, 6], jE: 8 + a * 34, jD: 8 + b * 34 }); } },
  passoE: { dura: 0.4, maos: ['punho'], rosto: 'sorrisao', evento: [0.2, 'sapato'], f: t => batida(t / 0.4, 1) }, passoD: { dura: 0.4, maos: ['punho'], rosto: 'sorrisao', evento: [0.2, 'sapato'], f: t => batida(t / 0.4, -1) },
  puloD: { dura: 0.56, maos: ['punho'], rosto: 'rindo', evento: [0.46, 'sapato'], f: t => { const k = sin(min(1, t / 0.56) * PI); return misturar(ANIM.dancar.f(0), P({ coluna: [-6, 0, 0], bE: [20, 120, 0], bD: [20, 120, 0], cE: 20, cD: 20, pE: [40, 34, 10], pD: [40, 34, 10], jE: 60, jD: 60, tE: 20, tD: 20 }), k); }, ar: t => arco(t, 0.04, 0.5, 0.34) },
  torce: { laco: 0.7, maos: ['punho'], rosto: 'rindo', f: t => { const s = abs(sin(t / 0.7 * PI)); return P({ coluna: [-3, 0, 0], bE: [60 + s * 80, 24, 0], bD: [60 + s * 80, 24, 0], cE: 80 - s * 50, cD: 80 - s * 50, jE: 6 + s * 14, jD: 6 + s * 14, pE: [3 + s * 7, 6, 6], pD: [3 + s * 7, 6, 6] }); } },
  esperaP: { laco: 0.8, maos: ['relax', 'punho'], rosto: 'concentrado', f: t => { const s = sin(t / 0.8 * 2 * PI); return P({ jE: 32 + s * 5, jD: 32 + s * 5 }, espera); } },
  raquetada: { dura: 0.62, maos: ['aberta', 'punho'], rosto: 'forca', evento: [0.13, 'raquete'], f: t => ANIM.forehand.f(t < 0.13 ? 0.32 + t * 1.54 : min(1.2, 0.52 + (t - 0.13) * 1.3)) },
});
function batida(k, s) { const a = sin(min(1, k * 1.15) * PI), p = { quadril: [0, s * a * 10, 0], coluna: [-4, -s * a * 5, -s * a * 3], cabeca: [2, 0, s * a * 5], bE: [-14, 48, -62], bD: [-14, 48, -62], cE: 96, cD: 96, pE: [4, 5, 6], pD: [4, 5, 6], jE: 8, jD: 8 }, L = s > 0 ? 'E' : 'D'; p['p' + L] = [4 + a * 50, 5 + a * 14, 6]; p['j' + L] = 8 + a * 62; p['t' + L] = a * -18; return P(p); }
function passo(f, perna, joelho, braco, corre) {
  const a = f * 2 * PI, s = sin(a), J = joelho;
  return P({ quadril: [corre ? 7 : 2, s * -6, cos(a) * 2], coluna: [corre ? 9 : 3, s * 5, 0], peito: [0, s * 6, 0], cabeca: [corre ? -11 : -3, s * -4, 0], bE: [-s * braco, corre ? 16 : 12, corre ? -14 : -8], bD: [s * braco, corre ? 16 : 12, corre ? -14 : -8], cE: corre ? 82 : 26 - s * 10, cD: corre ? 82 : 26 + s * 10, pE: [s * perna + (corre ? 12 : 3), 2, 3], pD: [-s * perna + (corre ? 12 : 3), 2, 3], jE: 12 + J * max(0, cos(a)) ** 1.3, jD: 12 + J * max(0, -cos(a)) ** 1.3, tE: -s * 12, tD: s * 12, ar: corre ? abs(cos(a)) * 0.03 : 0 });
}
const arco = (t, a, b, h) => t < a || t > b ? 0 : h * 4 * ((t - a) / (b - a)) * (1 - (t - a) / (b - a));

const E = new THREE.Vector3();
export class Animador {
  constructor(b) { this.b = b; this.nome = 'parado'; this.t = Math.random() * 3; this.pose = P(); this.de = null; this.k = 1; this.olhaY = 0; this.olhaX = 0; }
  get ocupado() { return !!ANIM[this.nome].dura; }
  tocar(nome, fusao = 0.14, forcar) {
    if (nome === this.nome && !forcar) return; const g = this.atual(); this.de = g; this.k = 0; this.fusao = fusao; this.nome = nome; this.t = 0; this.disparou = 0;
  }
  atual() { return this.pose; }
  atualizar(dt, aoEvento) {
    const A = ANIM[this.nome]; this.t += dt;
    if (A.laco) this.t %= A.laco;
    else if (this.t >= A.dura) { this.tocar('parado', 0.2); return this.atualizar(0, aoEvento); }
    for (const [i, e] of [A.evento, A.evento2].entries()) if (e && this.t >= e[0] && !(this.disparou & (1 << i))) { this.disparou |= 1 << i; aoEvento?.(e[1]); }
    if (A.batidas) { const n = Math.floor(this.t / A.batidas); if (n !== this.batida && n > 0 && this.t < A.dura - 0.25) aoEvento?.('sapato'); this.batida = n; }
    let p = A.f(this.t); if (A.ar) p.ar = [A.ar(this.t), 0, 0];
    if (this.k < 1) { this.k = min(1, this.k + dt / this.fusao); p = misturar(this.de, p, ease.suave(this.k)); }
    this.pose = p; this.aplicar(p);
    const [mE, mD = mE] = A.maos, r = this.b.spec.roupas[this.b.roupa]; this.b.mao(mE, r.objeto || this.b.segura ? 'punho' : mD); for (const m of this.b.roupas[this.b.roupa].pecas) if (m.userData.soEm) m.visible = m.userData.soEm === this.nome || !!this.b.comMedalha;
  }
  aplicar(p) {
    const o = this.b.o, R = (n, a) => o[n].rotation.set(a[0] * G, a[1] * G, a[2] * G), alt = this.b.p.quadril;
    R('quadril', p.quadril); R('coluna', p.coluna); R('peito', p.peito); R('pescoco', p.pescoco);
    o.cabeca.rotation.set((p.cabeca[0] + this.olhaX) * G, (p.cabeca[1] + this.olhaY) * G, p.cabeca[2] * G);
    const inc = p.quadril[0];
    for (const [L, s] of [['E', 1], ['D', -1]]) {
      const b = p['b' + L], q = p['p' + L], j = p['j' + L][0], m = p['m' + L];
      o['braco' + L].rotation.set(-b[0] * G, s * b[2] * G, s * b[1] * G); o['ante' + L].rotation.set(-p['c' + L][0] * G, 0, 0);
      o['mao' + L].rotation.set(m[0] * G, s * m[1] * G, s * m[2] * G);
      o['coxa' + L].rotation.set(-q[0] * G, s * q[2] * G, s * q[1] * G); o['canela' + L].rotation.set(j * G, 0, 0);
      o['pe' + L].rotation.set((q[0] - j - inc + p['t' + L][0]) * G, 0, -s * q[1] * 0.7 * G);
    }
    // pé no chão: desce o quadril até o pé mais baixo encostar
    const base = o.quadril.userData.base; o.quadril.position.set(base.x + p.pos[0], base.y, base.z + p.pos[2]);
    const g = this.b.grupo; g.updateMatrixWorld(true); let baixo = 9; const k = this.b.p.pe, ty = this.b.p.tornozelo;
    for (const L of ['E', 'D']) for (const z of [-0.045, 0.092]) { E.set(0, -ty, z * k).applyMatrix4(o['pe' + L].matrixWorld); baixo = min(baixo, (E.y - g.position.y) / g.scale.y); }
    o.quadril.position.y += p.ar[0] * (alt / 0.365) ** 0.5 - baixo + p.pos[1];
  }
}
