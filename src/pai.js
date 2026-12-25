// O PAI DO ARTHUR. Joga padel; barba cheia, cabelo raspado baixo, aparelho no sorriso e correntinha.
import { elip, cap, tubo, anel, F, juntar, clamp, smooth, smax, LADOS } from './corpo.js';
import { contorno } from './pelos.js';

const PELE = '#cd9670';
const { abs, sin, atan2, hypot } = Math;
const cranio = elip([0, 1.535, -0.012], [0.160, 0.160, 0.168]);

function cabeca() {
  const base = [
    F(cranio, 'cabeca', 0), F(elip([0, 1.455, 0.016], [0.148, 0.135, 0.140]), 'cabeca', 0.08),
    F(elip([0, 1.378, 0.045], [0.104, 0.060, 0.092]), 'cabeca', 0.07),
    ...LADOS.map(([, s]) => F(elip([s * 0.078, 1.445, 0.085], [0.052, 0.045, 0.052]), 'cabeca', 0.05)),
    F(cap([0, 1.515, 0.142], [0, 1.468, 0.166], 0.011, 0.017), 'cabeca', 0.03), F(elip([0, 1.459, 0.170], [0.024, 0.020, 0.025]), 'cabeca', 0.018),
    ...LADOS.map(([, s]) => F(elip([s * 0.022, 1.453, 0.158], [0.015, 0.014, 0.018]), 'cabeca', 0.012)),
  ];
  const orelhas = LADOS.flatMap(([, s]) => [
    F(elip([s * 0.163, 1.478, -0.012], [0.015, 0.045, 0.031], [0, -s * 24, -s * 8]), 'cabeca', 0.014),
    F(elip([s * 0.175, 1.484, 0.004], [0.011, 0.027, 0.016], [0, -s * 24, -s * 8]), 'cabeca', 0.01, true),
  ]);
  const pescoco = F(cap([0, 1.21, -0.012], [0, 1.37, -0.012], 0.080, 0.076), 'pescoco', 0.04);
  const cara = juntar(base);

  // cabelo raspado, com as entradas
  const linha = contorno([[0, 1.633], [18, 1.636], [36, 1.645], [50, 1.625], [62, 1.575], [70, 1.52], [80, 1.44], [92, 1.45], [106, 1.525], [122, 1.46], [145, 1.42], [180, 1.41]]);
  // barba cheia: casca em volta do queixo, com a boca livre
  const topo = contorno([[0, 1.436], [17, 1.421], [36, 1.410], [50, 1.418], [62, 1.452], [73, 1.55], [180, 1.55]]);
  const volume = juntar([...base.slice(0, 4), F(elip([0, 1.358, 0.056], [0.080, 0.050, 0.082]), null, 0.04)]);
  return {
    formas: [...base, ...orelhas, pescoco], superficie: cara, lim: [[-0.205, 1.19, -0.21], [0.205, 1.72, 0.215]], h: 0.0066,
    tinta: (x, y, z) => abs(x) > 0.16 ? '#c78563' : hypot(x, y - 1.459, z - 0.19) < 0.03 ? '#c98a66' : PELE,
    pelos: [], fios: [
      { f: (x, y, z) => smax(cara(x, y, z) - 0.0012 - 0.0045 * smooth(1.56, 1.66, y), linha(atan2(abs(x), z + 0.01)) - y - 0.007, 0.003), lim: [[-0.19, 1.38, -0.21], [0.19, 1.73, 0.19]], h: 0.0078, camadas: 13, celula: 0.0025, raiz: '#0d0908', ponta: '#33261f', deitado: 0.6, brilho: 0.6,
        comp: (x, y) => 0.0035 + 0.0045 * smooth(1.52, 1.65, y), dens: (x, y, z) => smooth(-0.003, 0.014, y - linha(atan2(abs(x), z + 0.01)) + 0.003 * sin(x * 170 + z * 90)) * (0.78 + 0.22 * smooth(1.48, 1.58, y)), sentido: (x, y, z) => [x * 1.5, -0.5 - smooth(0.0, -0.1, z), 0.8 - smooth(0.0, -0.1, z)] },
      { f: (x, y, z) => smax(smax(volume(x, y, z) - 0.0022 - 0.005 * smooth(1.42, 1.35, y), y - topo(atan2(abs(x), z)) - 0.007, 0.003), -z - 0.02 + 0.01 * smooth(1.45, 1.40, y), 0.004), lim: [[-0.18, 1.27, -0.05], [0.18, 1.58, 0.23]], h: 0.0066, camadas: 17, celula: 0.0029, raiz: '#0f0a08', ponta: '#4a3226', deitado: 0.75, brilho: 0.62, barba: true,
        comp: (x, y) => 0.005 + 0.0115 * smooth(1.45, 1.37, y), dens: (x, y, z) => smooth(-0.004, 0.012, topo(atan2(abs(x), z)) - y + 0.004 * sin(x * 150 + z * 60)) * smooth(-0.022, -0.002, z), sentido: (x, y, z) => [x * 2.2, -1, 0.25] },
    ],
    rosto: {
      regiao: [-0.14, 1.33, 0.14, 1.60], tinta: '#1d110d', cabelo: '#241814', iris: ['#7d4a2c', '#45261a', '#1f100b'], semente: 23,
      olho: { x: 57, y: 1505, rx: 25, ry: 12.6, iris: 13, cilio: 2.4, cilios: 0, ruga: true }, sobr: { x: 61, y: 1537, w: 36, h: 13, rot: 0.03 }, nariz: { x: 14.5, y: 1443, r: 4.6, l: 33 },
      boca: { y: 1405, w: 34, cima: 6, baixo: 8.5, cor: ['#b06a5c', '#a05a4e', '#c07a6c'], barba: true }, bochecha: { x: 84, y: 1455, r: 30, a: 0.16 }, dentes: 'aparelho',
    },
  };
}

const corrente = b => b.dura(anel([0, 1.292, 0.002], 0.0865, 0.0045, [20, 0, 0], 1.02), [[-0.12, 1.22, -0.12], [0.12, 1.38, 0.12]], 0.0045, 'peito', { tinta: () => '#e8b93c', material: b.mat({ metalness: 0.85, roughness: 0.3, envMapIntensity: 1.4 }) });

function raquete(b) {
  const lima = '#c9f227', C = 0.335, R = 0.125; // cabeça no plano YZ, cabo ao longo de +Z
  const disco = (x, y, z) => { const t = clamp((C - z) / 0.16), r = R * (1 - 0.18 * t * t); const d = (hypot(y / r, (z - C) / (R * 1.1)) - 1) * r; return smax(d, abs(x) - 0.018, 0.012); };
  const furos = (x, y, z) => { const p = 0.034, l = Math.round((z - C) / p), o = (l & 1) * p / 2, fy = y - o - Math.round((y - o) / p) * p, fz = z - C - l * p; const cy = y - fy, cz = l * p; return hypot(cy, cz - 0.006) < 0.076 ? hypot(fy, fz) - 0.0085 : 1; };
  const lim = [[-0.03, -0.14, 0.06], [0.03, 0.14, 0.49]], punho = [0.0195, -0.086, 0], raio = (y, z) => { const t = clamp((C - z) / 0.16); return hypot(y / (R * (1 - 0.18 * t * t)), (z - C) / (R * 1.1)); };
  const aro = juntar([F((x, y, z) => smax(disco(x, y, z), (0.87 - raio(y, z)) * R, 0.004), null, 0), F(cap([0, 0.012, 0.1], [0, 0.058, 0.243], 0.012), null, 0.008), F(cap([0, -0.012, 0.1], [0, -0.058, 0.243], 0.012), null, 0.008)]);
  const face = juntar([F((x, y, z) => smax(smax(disco(x, y, z), abs(x) - 0.0145, 0.002), (raio(y, z) - 0.90) * R, 0.002), null, 0), F(furos, null, 0.002, true)]);
  const q = b.dura(aro, lim, 0.0042, 'maoD', { local: true, ao: null, material: b.mat({ roughness: 0.35, envMapIntensity: 1 }), tinta: () => '#17181c' }), fc = b.dura(face, lim, 0.0034, 'maoD', { local: true, ao: null, material: b.mat({ roughness: 0.4, envMapIntensity: 0.9 }), tinta: () => lima });
  const cabo = b.dura(juntar([F(tubo([0, 0, -0.07], [0, 0, 0.115], 0.0165, 0.0165, 0.005)), F(tubo([0, 0, -0.082], [0, 0, -0.068], 0.02, 0.02, 0.005), null, 0.003)]), [[-0.03, -0.03, -0.09], [0.03, 0.03, 0.13]], 0.0045, 'maoD', { local: true, tinta: (x, y, z) => z < -0.068 ? lima : (Math.floor((z + y * 0.4) / 0.014) & 1) ? '#f3f3f3' : '#dcdcdc' });
  for (const m of [q, fc, cabo]) m.position.set(...punho);
  return [q, fc, cabo];
}

const marinho = '#14284f', lima = '#c9f227';
const padel = {
  nome: 'Padel', cores: [marinho, lima], piso: 'padel', golpe1: 'smash', golpe2: 'forehand', objeto: true, bolinha: true,
  montar(b) {
    const munh = b.noBraco('E', 0.86), munh2 = b.noBraco('E', 0.97);
    return [
      ...b.camiseta({
        manga: 0.40, barra: 0.76, folga: 0.018, gola: lima, golaR: 0.090,
        pintar: t => {
          t.fundo(marinho);
          t.poli([[-0.5, 1.02], [0.5, 1.13], [0.5, 1.075], [-0.5, 0.965]], lima); t.poli([[-0.5, 0.95], [0.5, 1.06], [0.5, 1.045], [-0.5, 0.935]], '#fff');
          for (const q of [-1, 1]) { const a = b.noBraco('E', 0.385); t.linha([[q * (a[0] - 0.1), a[1] - 0.1], [q * (a[0] + 0.1), a[1] + 0.1]], lima, 0.018); }
          if (t.costas) { t.texto('PAI', 0, 1.165, 0.085, '#fff'); } else { t.circ(0.085, 1.165, 0.024, null, '#fff', 0.005); t.circ(0.085, 1.165, 0.015, lima); }
        },
      }),
      b.bermuda({ ate: 0.80, folga: 0.02, abre: 1.14, pintar: t => { t.fundo('#f7f7f4'); for (const q of [-1, 1]) { t.poli([[q * 0.17, 0.95], [q * 0.3, 0.95], [q * 0.3, 0.4], [q * 0.205, 0.4]], marinho); t.linha([[q * 0.168, 0.95], [q * 0.203, 0.4]], lima, 0.008); } if (!t.costas) { t.linha([[-0.012, 0.83], [-0.018, 0.75]], '#c9ccd4', 0.006); t.linha([[0.012, 0.83], [0.02, 0.74]], '#c9ccd4', 0.006); } } }),
      b.bracos(0.32), b.pernas({ de: 0.6 }), corrente(b),
      b.dura(tubo(munh, munh2, 0.052, 0.050, 0.01), [[munh2[0] - 0.13, munh2[1] - 0.06, -0.07], [munh2[0] + 0.05, munh2[1] + 0.13, 0.07]], 0.0062, 'anteE', { tinta: () => '#ffffff' }),
      b.pe({ tipo: 'tenis', cores: { cima: '#ffffff', detalhe: marinho, bico: '#eef1f5', sola: lima, cadarco: marinho, listra: marinho, meia: '#ffffff' } }), raquete(b),
    ];
  },
};

const passeio = {
  nome: 'Passeio', cores: ['#d9d2b4', '#6b6b68'], piso: 'parque', golpe1: 'comemorar', golpe2: 'joinha',
  montar(b) {
    return [
      ...b.camiseta({ manga: 0.42, barra: 0.755, folga: 0.018, gola: '#d3cbab', golaR: 0.090, pintar: t => { t.fundo('#ddd6ba'); } }),
      b.bermuda({ ate: 0.84, folga: 0.02, abre: 1.12, material: b.mat({ roughness: 0.9 }), pintar: t => { t.fundo('#f1ede3'); for (const q of [-1, 1]) t.linha([[q * 0.19, 0.84], [q * 0.12, 0.72]], 'rgba(90,80,60,.35)', 0.004); t.linha([[0, 0.9], [0, 0.72]], 'rgba(90,80,60,.3)', 0.003); } }),
      b.bracos(0.34), b.pernas({ de: 0.62 }), corrente(b), b.pe({ tipo: 'chinelo', cores: { sola: '#23262d', cima: '#23262d' } }),
    ];
  },
};

export const PAI = {
  id: 'pai', nome: 'Pai', pele: PELE, passo: 0.95, voz: 0.8,
  medidas: {
    quadril: 0.80, cintura: 0.91, peito: 1.06, pescoco: 1.27, cabeca: 1.36, ombroX: 0.188, ombroY: 1.190, braco: 0.245, ante: 0.225,
    pernaX: 0.097, pernaDesce: 0.03, joelho: 0.43, tornozelo: 0.085, rBraco: [0.066, 0.055, 0.042], rPerna: [0.096, 0.070, 0.050], rPescoco: 0.080, pulso: 0.040,
    fundo: 0.26, pesoK: 0.026, h: 0.0095, mao: 1.45, pe: 1.72, golaY: 1.276, golaZ: 0, golaInc: 16,
    tronco: [
      { f: elip([0, 1.10, 0], [0.178, 0.155, 0.122]), osso: 'peito', k: 0.05 }, { f: elip([0, 0.965, 0.022], [0.164, 0.17, 0.138]), osso: 'coluna', k: 0.08 },
      { f: elip([0, 0.835, 0], [0.160, 0.11, 0.134]), osso: 'quadril', k: 0.08 }, { f: cap([-0.135, 1.183, -0.006], [0.135, 1.183, -0.006], 0.066), osso: 'peito', k: 0.08 },
    ],
  },
  cabeca, roupas: { padel, passeio },
};
