// ARTHUR. Tudo que define o personagem está aqui: medidas, rosto, cabelo e roupas.
import { elip, cap, tubo, caixa, anel, F, juntar, clamp, smooth, smax, LADOS, infl } from './corpo.js';
import { contorno, degrade } from './pelos.js';

const PELE = '#cd9b75';
const { abs, sin, cos, atan2, hypot } = Math;

// FICHA DO ROSTO, em pixels (945 px do queixo ao topo do cabelo).
// X = distância do meio do rosto, Y = altura. K transforma em metros do boneco.
const K = 0.00039, QUEIXO = 0.688, X = px => px * K, Y = py => QUEIXO + (1065 - py) * K;
const cranio = elip([0, 0.902, -0.016], [0.1245, 0.1335, 0.146]);

function cabeca() {
  const cab = (f, k, menos) => F(f, 'cabeca', k, menos), par = f => LADOS.flatMap(([, s]) => f(s));
  const base = [
    cab(cranio, 0),
    cab(elip([0, 0.826, 0.006], [0.108, 0.088, 0.113]), 0.05),          // maçãs do rosto: 565 px de largura
    cab(elip([0, 0.768, 0.024], [0.094, 0.075, 0.093]), 0.05),          // mandíbula
    ...par(s => [cab(elip([s * 0.057, 0.777, 0.058], [0.046, 0.043, 0.048]), 0.04)]), // bochecha de criança
    cab(elip([0, 0.716, 0.078], [0.043, 0.029, 0.034]), 0.045),          // queixo
    cab(elip([0, Y(905), 0.098], [0.041, 0.027, 0.030]), 0.03),          // volume da boca
    ...par(s => [cab(elip([s * X(130), Y(655), 0.142], [0.036, 0.021, 0.028]), 0.04, true)]), // cavidade dos olhos
    // nariz: ponte baixa, ponta redonda, asas largas (150 px)
    cab(cap([0, Y(660), 0.108], [0, Y(745), 0.128], 0.008, 0.012), 0.026),
    cab(elip([0, Y(768), 0.133], [0.0185, 0.0155, 0.0195]), 0.014),
    ...par(s => [cab(elip([s * 0.0195, Y(782), 0.121], [0.0125, 0.0112, 0.0145], [0, s * 20, 0]), 0.010)]),
  ];
  // orelhas de abano, 160 a 270 px: abertas em cima, coladas embaixo
  const orelhas = par(s => [
    cab(elip([s * 0.1235, Y(716), -0.012], [0.0135, 0.0445, 0.031], [0, -s * 38, -s * 17]), 0.012),
    cab(elip([s * 0.1330, Y(706), 0.002], [0.0085, 0.0290, 0.0175], [0, -s * 38, -s * 17]), 0.007, true),
    cab(elip([s * 0.1185, Y(722), 0.012], [0.006, 0.010, 0.007]), 0.008),
  ]);
  const pescoco = F(cap([0, 0.60, -0.010], [0, 0.755, -0.018], 0.063, 0.062), 'pescoco', 0.024);
  const pele = juntar(base);

  // cabelo: curto, liso e cheio, penteado para a frente e de lado; laterais baixas
  const linha = contorno([[0, 0.9545], [14, 0.9575], [27, 0.9540], [38, 0.946], [46, 0.924], [54, 0.892], [62, 0.864], [70, 0.842], [80, 0.840], [87, 0.866], [104, 0.874], [118, 0.832], [140, 0.780], [180, 0.768]]);
  const ang = (x, z) => atan2(abs(x), z + 0.012), ruido = (x, y, z) => sin(x * 95 + z * 40) * sin(z * 80 - y * 60 + 1.3) * 0.5 + sin(x * 210 + y * 130) * 0.25;
  const borda = (x, y, z) => y - linha(ang(x, z)) + ruido(x, y, z) * 0.0035;
  const volume = (x, y, z) => 0.0012 + 0.0075 * smooth(0.90, 1.0, y) + 0.0022 * smooth(0.95, 1.0, y) * sin(x * 70 + z * 38 + sin(z * 45) * 1.2);
  const casca = (x, y, z) => smax(pele(x, y, z) - volume(x, y, z), -borda(x, y, z) - 0.006, 0.003);
  const cabelo = {
    f: casca, lim: [[-0.16, 0.74, -0.18], [0.16, 1.07, 0.16]], h: 0.0066, camadas: 20, celula: 0.00235, raiz: '#0c0807', ponta: '#33251f', deitado: 0.95, brilho: 0.68,
    comp: (x, y, z) => 0.0035 + 0.0125 * smooth(0.865, 0.985, y) * (0.72 + 0.28 * smooth(0.0, 0.03, borda(x, y, z))),
    dens: (x, y, z) => smooth(-0.003, 0.011, borda(x, y, z)) * (0.80 + 0.20 * smooth(0.80, 0.90, y)),
    sentido: (x, y, z) => { const lado = smooth(0.09, 0.12, abs(x)) * smooth(0.99, 0.93, y), nuca = smooth(-0.05, -0.13, z); return [0.62 + ruido(z, x, y) * 0.35, -0.35 - lado * 1.6 - nuca * 1.8, 0.85 - nuca * 1.2 + ruido(x, y, z) * 0.4]; },
  };
  return {
    formas: [...base, ...orelhas, pescoco], superficie: pele, lim: [[-0.17, 0.59, -0.18], [0.17, 1.045, 0.165]], h: 0.0046,
    tinta: (x, y, z) => { const orelha = smooth(0.112, 0.135, abs(x)), nariz = 1 - smooth(0.012, 0.036, hypot(x, y - Y(775), z - 0.142)); return degrade(PELE, '#c4765a', orelha * 0.55 + nariz * 0.28); },
    pelos: [], fios: [cabelo],
    rosto: {
      regiao: [-0.104, 0.700, 0.104, 0.935], tinta: '#1a0e0b', cabelo: '#2a1b15', iris: ['#5a3320', '#301810', '#140a07'], semente: 5,
      olho: { x: 49.5, y: 851, rx: 27, ry: 14.6, iris: 14.6, cilio: 2.7 }, sobr: { x: 56.5, y: 878.5, w: 36, h: 13, rot: 0.0 }, nariz: { x: 13.5, y: 795.5, r: 4.3, l: 30 },
      boca: { y: 748, w: 34, cima: 11, baixo: 13.2, cor: ['#b9775f', '#aa6751', '#c98672'] }, bochecha: { x: 66, y: 800, r: 30, a: 0.2 }, dentes: 'janelinha',
    },
  };
}

// ---------- roupas ----------
const amarelo = '#ffe100', preto = '#17171b';

const judo = {
  nome: 'Judô', cores: ['#f6f4ee', '#17171b'], piso: 'tatame', golpe1: 'ippon', golpe2: 'reverencia',
  montar(b) {
    const p = b.p, seg = (x, y, a, c) => { const dx = c[0] - a[0], dy = c[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); return hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
    // lapela: esquerda por cima da direita, como manda a regra
    const A = [0.046, 0.662], B = [-0.062, 0.43], C = [-0.046, 0.662], D = [0.012, 0.545], E = [-0.074, 0.285];
    const saia = (x, y, z) => { const t = clamp((0.45 - y) / 0.17), rx = 0.118 + t * 0.026, rz = 0.1 + t * 0.024, d = (hypot(x / rx, z / rz) - 1) * rz; return smax(d, abs(y - 0.365) - 0.087, 0.012); };
    const formas = [...b.tronco(0.02), F(saia, 'quadril', 0.03)];
    for (const [L] of LADOS) {
      formas.push(F(tubo(b.noBraco(L, 0), b.noBraco(L, 0.55), 0.06, 0.06, 0.01), 'braco' + L, 0.045), F(tubo(b.noBraco(L, 0.5), b.noBraco(L, 0.84), 0.059, 0.058, 0.008), 'ante' + L, 0.02));
      formas.push(F(tubo(b.noBraco(L, 0.70), b.noBraco(L, 0.87), 0.063, 0.066, 0.009), 'ante' + L, 0.004)); // punho dobrado
      formas.push(F(tubo(b.noBraco(L, 0.80), b.noBraco(L, 1.1), 0.05, 0.05), null, 0.004, true));
    }
    formas.push(F(elip([0, 0.675, 0.03], [0.05, 0.05, 0.075]), null, 0.012, true));
    const mod = (d, x, y, z) => {
      const dobra = 0.0022 * sin(x * 48 + y * 62 + sin(y * 30) * 2) * smooth(0.03, 0.09, abs(x));
      if (z < 0) return d + dobra;
      const cima = seg(x, y, A, B), baixo = seg(x, y, C, D), aba = y < 0.44 ? seg(x, y, B, E) : 1;
      return d + dobra - 0.0075 * smooth(0.02, 0.014, cima) - 0.0045 * smooth(0.02, 0.014, baixo) * smooth(0.0, 0.01, cima - 0.018) - 0.005 * smooth(0.016, 0.011, aba);
    };
    const X = 0.32, regiao = [-X, 0.27, X, 0.70];
    const jaqueta = b.pele(formas, [[-X, 0.27, -0.17], [X, 0.70, 0.17]], 0.0058, {
      mod, regiao, lado: 1400, material: b.mat({ roughness: 0.92 }), pesos: LADOS.map(([L]) => F(cap([b.pt('coxa' + L)[0], 0.335, 0], b.pt('canela' + L), 0.085), 'coxa' + L)),
      pintar: t => {
        t.fundo('#f4f2ec');
        for (let x = -X; x < X; x += 0.007) t.linha([[x, 0.27], [x, 0.7]], 'rgba(60,70,90,.045)', 0.0016);
        const s = 0.0016, pesp = 'rgba(70,80,105,.34)';
        if (!t.costas) {
          t.poli([[-0.046, 0.70], [0.046, 0.70], [0.046, 0.662], [0.006, 0.572], [-0.046, 0.662]], '#25b5d8'); // camiseta azul por baixo
          t.linha([C, D], '#f4f2ec', 0.036); for (const q of [-0.011, 0, 0.011]) t.linha([[C[0] + q, C[1]], [D[0] + q, D[1]]], pesp, s);
          t.linha([A, B, E], '#f4f2ec', 0.036); for (const q of [-0.017, -0.009, 0, 0.009, 0.017]) t.linha([[A[0] + q, A[1]], [B[0] + q, B[1]], [E[0] + q, E[1]]], pesp, s);
          t.linha([[-0.16, 0.5], [-0.05, 0.495]], pesp, s); t.linha([[0.02, 0.495], [0.16, 0.5]], pesp, s);
        } else { t.texto('ARTHUR', 0, 0.55, 0.062, preto); t.linha([[-0.16, 0.483], [0.16, 0.483]], pesp, s); }
        t.linha([[-X, 0.288], [X, 0.288]], pesp, s);
        for (const q of [-1, 1]) { // faixas pretas com letras douradas nos ombros
          const c = [q * 0.152, 0.578], d = [Math.SQRT1_2 * q, -Math.SQRT1_2], n = [-d[1], d[0]], w = 0.026, l = 0.075;
          const f = (a, e) => [c[0] + d[0] * a + n[0] * e, c[1] + d[1] * a + n[1] * e];
          t.poli([f(-l, -w), f(l, -w), f(l, w), f(-l, w)], preto);
          for (const e of [-w + 0.004, w - 0.004]) t.linha([f(-l, e), f(l, e)], '#e9b92a', 0.002);
          t.texto('ARTHUR', ...f(0, 0), 0.038, '#f3c434', { rot: -45 * q });
        }
      },
    });
    const calca = [];
    for (const [L, s] of LADOS) {
      const x = b.pt('coxa' + L)[0];
      calca.push(F(tubo([x, 0.36, 0], [x + s * 0.002, 0.195, 0], 0.07, 0.066, 0.012), 'coxa' + L, 0.02), F(tubo([x + s * 0.002, 0.205, 0], [x + s * 0.004, 0.095, 0], 0.066, 0.063, 0.01), 'canela' + L, 0.02));
      calca.push(F(tubo([x + s * 0.004, 0.128, 0], [x + s * 0.004, 0.078, 0], 0.068, 0.071, 0.011), 'canela' + L, 0.004), F(tubo([x + s * 0.004, 0.1, 0], [x + s * 0.004, 0.03, 0], 0.055, 0.055), null, 0.004, true));
    }
    const calcas = b.pele(calca, [[-0.16, 0.06, -0.1], [0.16, 0.38, 0.1]], 0.006, { material: b.mat({ roughness: 0.92 }), tinta: () => '#f1efe8', mod: (d, x, y, z) => d + 0.002 * sin(y * 95 + x * 40 + z * 30) });
    const cinta = juntar(b.tronco(0.033), (d, x, y) => smax(smax(d, abs(y - 0.438) - 0.0175, 0.008), -(d + 0.03), 0));
    const faixa = b.dura(cinta, [[-0.17, 0.41, -0.16], [0.17, 0.465, 0.17]], 0.005, 'quadril', { tinta: (x, y) => abs(abs(y - 0.438) - 0.006) < 0.0016 ? '#d9d3cd' : '#fbf8f4' });
    const zf = 0.134, no = b.dura(juntar([F(caixa([0, 0.438, zf], [0.022, 0.019, 0.013], 0.011, [0, 0, 24])), F(caixa([0, 0.438, zf + 0.004], [0.012, 0.022, 0.013], 0.01, [0, 0, -30]), null, 0.004)]), [[-0.05, 0.4, 0.1], [0.05, 0.48, 0.17]], 0.0035, 'quadril', { tinta: () => '#fbf8f4' });
    const ponta = (s, comp, preta) => { const g = 26 * s, o = [s * 0.012, 0.43], sn = sin(g * Math.PI / 180), cs = cos(g * Math.PI / 180), c = [o[0] + sn * comp / 2, o[1] - cs * comp / 2]; const f = caixa([c[0], c[1], zf + 0.012], [0.0165, comp / 2, 0.0052], 0.005, [0, 0, g]); return b.dura(f, [[-0.13, 0.25, 0.1], [0.13, 0.46, 0.18]], 0.004, 'quadril', { tinta: (x, y) => { const t = ((x - o[0]) * sn - (y - o[1]) * cs) / comp; return preta && t > 0.66 && t < 0.95 ? '#1a1a1e' : '#fbf8f4'; } }); };
    return [jaqueta, calcas, faixa, no, ponta(1, 0.135, false), ponta(-1, 0.145, true), b.bracos(0.8), b.pe()];
  },
};

const escudo = (t, x, y, r) => { // escudo da escolinha: anel amarelo, estrelas e o "i" enrolado
  t.circ(x, y, r, preto); t.circ(x, y, r * 0.93, amarelo); t.circ(x, y, r * 0.70, preto); t.circ(x, y, r * 0.64, '#fff');
  const { g } = t; g.strokeStyle = preto; g.lineWidth = r * t.e * 0.09; g.beginPath(); g.arc(t.X(x), t.Y(y), r * t.e * 0.42, 0.5, 5.9); g.stroke();
  t.texto('i', x, y, r * 0.95, preto);
  for (const k of [-1, 0, 1]) t.estrela(x + k * r * 0.36, y + r * (k ? 0.76 : 0.83), r * 0.12, preto);
  for (let k = 0; k < 9; k++) { const a = Math.PI * (1.12 + k * 0.095); t.linha([[x + cos(a) * r * 0.76, y + sin(a) * r * 0.76], [x + cos(a) * r * 0.87, y + sin(a) * r * 0.87]], preto, r * 0.05); }
};
const futsal = {
  nome: 'Futsal', cores: [amarelo, preto], piso: 'quadra', golpe1: 'chute', golpe2: 'comemorar', bola: true,
  montar(b) {
    const naManga = (t, k, larg, cor, q) => { const a = b.noBraco('E', k), f = 0.075; t.linha([[q * (a[0] - f), a[1] - f], [q * (a[0] + f), a[1] + f]], cor, larg); };
    const verde = '#1f9d4d', ouro = '#e8bf4a', zp = 0.102;
    // medalha de campeão: aparece quando ele comemora
    const fita = b.dura(juntar([-1, 1].flatMap(q => [F(cap([q * 0.058, 0.660, 0.040], [q * 0.040, 0.600, 0.092], 0.0072), null, 0.003), F(cap([q * 0.040, 0.600, 0.092], [q * 0.007, 0.508, zp + 0.012], 0.0072, 0.006), null, 0.003)])), [[-0.08, 0.49, 0], [0.08, 0.68, 0.14]], 0.0032, 'peito', { tinta: () => verde });
    const medalha = b.dura(juntar([F(tubo([0, 0.482, zp + 0.008], [0, 0.482, zp + 0.018], 0.029, 0.029, 0.003)), F(anel([0, 0.482, zp + 0.018], 0.0265, 0.0036, [90, 0, 0]), null, 0.002)]), [[-0.04, 0.44, zp - 0.005], [0.04, 0.525, zp + 0.035]], 0.0024, 'peito', { material: b.mat({ metalness: 0.75, roughness: 0.28, envMapIntensity: 1.5 }), tinta: (x, y) => hypot(x, y - 0.482) < 0.019 ? '#fff3cf' : ouro });
    fita.userData.soEm = medalha.userData.soEm = 'comemorar';
    return [
      ...b.camiseta({
        manga: 0.43, barra: 0.325, folga: 0.015, gola: preto, lado: 1400,
        pintar: t => {
          t.fundo(amarelo);
          for (const q of [-1, 1]) {
            t.poli([[q * 0.060, 0.72], [q * 0.098, 0.628], [q * 0.118, 0.575], [q * 0.124, 0.515], [q * 0.4, 0.3], [q * 0.4, 0.72]], preto); // manga raglã
            const g = t.g; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(t.X(q * 0.092), t.Y(0.668)); g.quadraticCurveTo(t.X(q * 0.150), t.Y(0.625), t.X(q * 0.148), t.Y(0.555)); g.quadraticCurveTo(t.X(q * 0.128), t.Y(0.612), t.X(q * 0.092), t.Y(0.668)); g.fill();
            t.curva([q * 0.075, 0.645], [q * 0.088, 0.54], [q * 0.082, 0.45], preto, 0.0022);
            naManga(t, 0.422, 0.017, amarelo, q);
            for (let i = 0; i < 4; i++) t.curva([q * (0.078 + i * 0.011), 0.325], [q * (0.080 + i * 0.012), 0.405], [q * (0.105 + i * 0.008), 0.465 + i * 0.012], preto, 0.0052);
            t.poli([[q * 0.121, 0.325], [q * 0.14, 0.325], [q * 0.14, 0.43]], '#fff');
          }
          const c = t.costas ? -1 : 1; naManga(t, 0.355, 0.034, amarelo, c); for (const k of [0.322, 0.355, 0.388]) naManga(t, k, 0.0075, preto, c); naManga(t, 0.338, 0.005, '#fff', c); naManga(t, 0.372, 0.005, '#fff', c); // faixa de capitão no braço esquerdo
          if (t.costas) { t.texto('ARTHUR', 0, 0.600, 0.036, preto); t.texto('19', 0, 0.49, 0.15, preto); t.linha([[-0.06, 0.515], [0.06, 0.505]], amarelo, 0.004); }
          else { escudo(t, 0, 0.583, 0.033); t.texto('ARTHUR', 0, 0.478, 0.051, '#fff', { borda: preto, w: 0.015, rot: 5 }); }
        },
      }),
      b.bermuda({ ate: 0.70, pintar: t => { t.fundo(amarelo); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) t.curva([q * (0.118 + i * 0.010), 0.45], [q * (0.122 + i * 0.010), 0.33], [q * (0.108 + i * 0.012), 0.21], preto, 0.0045); if (!t.costas) { t.texto('19', 0.066, 0.292, 0.05, preto); escudo(t, -0.066, 0.29, 0.022); } } }),
      b.bracos(0.34), b.pernas({ meia: 0.178, cor: (x, y) => y < 0.176 ? '#1c1c20' : PELE }), fita, medalha,
      b.pe({ tipo: 'tenis', cores: { cima: '#ff5a1f', detalhe: '#ff5a1f', bico: '#ff7a3a', sola: '#ff8b52', cadarco: '#20242c', listra: '#20242c' } }),
    ];
  },
};

// Pilcha: a roupa de gaúcho (camisa azul, colete, lenço, bombacha e bota de cano alto)
const gaucho = {
  nome: 'Gaúcho', cores: ['#7fb2e5', '#8d96a3'], piso: 'parque', golpe1: 'chula', golpe2: 'paz',
  montar(b) {
    const azul = '#8dbcec', lenco = '#2f86bd', couro = '#d9bd8b', linho = '#8b95a4';
    const trama = t => { t.fundo(linho); const g = t.g; for (let i = 0; i < 900; i++) { const v = i & 1, a = (i * 0.61803) % 1, c = (i * 0.75487) % 1, x = t.X(0) - t.e * 0.34 + a * t.e * 0.68, y = c * g.canvas.height; g.fillStyle = i % 3 ? 'rgba(255,255,255,.13)' : 'rgba(30,40,60,.17)'; v ? g.fillRect(x, y, 1.6, 90) : g.fillRect(x, y, 90, 1.6); } };
    const camisa = b.camiseta({ manga: 0.90, larga: 0.98, barra: 0.36, folga: 0.010, gola: '#a5cbf2', pintar: t => { t.fundo(azul); for (const q of [-1, 1]) for (const [k, w, c] of [[0.80, 0.003, 'rgba(40,80,130,.45)'], [0.885, 0.002, 'rgba(40,80,130,.35)']]) { const a = b.noBraco('E', k); t.linha([[q * (a[0] - 0.05), a[1] - 0.05], [q * (a[0] + 0.05), a[1] + 0.05]], c, w); } if (!t.costas) { t.linha([[0.012, 0.7], [0.012, 0.3]], 'rgba(40,80,130,.4)', 0.002); for (let y = 0.40; y < 0.64; y += 0.045) t.circ(0, y, 0.0052, '#4f86bd', '#38699b', 0.0012); } } });
    const abre = y => 0.020 + 0.050 * smooth(0.38, 0.64, y);
    const colete = b.camiseta({ semManga: true, cava: 1.55, solta: true, manga: 0.09, barra: 0.328, folga: 0.0235, gola: null, frente: abre, material: b.mat({ roughness: 0.92 }), pintar: t => { trama(t); if (!t.costas) for (const q of [-1, 1]) { t.linha([[q * 0.03, 0.33], [q * 0.032, 0.40], [q * 0.08, 0.64]], 'rgba(35,42,58,.55)', 0.0025); t.linha([[q * 0.062, 0.41], [q * 0.105, 0.417]], 'rgba(35,42,58,.6)', 0.004); } } });
    const z = 0.122, dobra = (d, x, y, w) => d + 0.0011 * sin(y * 130 + x * 190 + w * 40);
    const pano = b.dura(juntar([
      F(anel([0, 0.664, 0.004], 0.069, 0.0145, [26, 0, 0], 1.02), null, 0), ...[-1, 1].map(q => F(cap([q * 0.056, 0.640, 0.052], [q * 0.007, 0.566, z - 0.006], 0.0165, 0.012), null, 0.022)),
      F(elip([0, 0.556, z], [0.0175, 0.0155, 0.0145]), null, 0.004), F(elip([0.002, 0.546, z + 0.002], [0.0135, 0.0075, 0.015], [0, 0, 28]), null, 0.002),
      F(cap([-0.004, 0.545, z], [-0.022, 0.468, z + 0.004], 0.009, 0.0135), null, 0.005), F(cap([0.004, 0.545, z], [0.014, 0.452, z + 0.006], 0.009, 0.0145), null, 0.005),
    ], dobra), [[-0.11, 0.43, -0.1], [0.11, 0.71, 0.16]], 0.0036, 'peito', { tinta: () => lenco });
    const pernas = []; for (const [L, s] of LADOS) { const x = b.pt('coxa' + L)[0]; pernas.push(F(tubo([x, 0.365, 0], [x + s * 0.006, 0.20, 0], 0.074, 0.088, 0.02), 'coxa' + L, 0.018), F(elip([x + s * 0.007, 0.185, 0.002], [0.086, 0.052, 0.086]), 'canela' + L, 0.03)); }
    pernas.push(...b.tronco(0.012).filter(f => f.osso === 'quadril'));
    const bombacha = b.pele(pernas, [[-0.18, 0.12, -0.13], [0.18, 0.45, 0.13]], 0.0062, { material: b.mat({ roughness: 0.92 }), regiao: [-0.18, 0.12, 0.18, 0.45], mod: (d, x, y, zz) => d + 0.0026 * sin(x * 75 + zz * 60 + y * 18) * smooth(0.36, 0.2, y), pintar: t => { trama(t); for (const q of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = q * (0.103 + j * 0.013), y = 0.185 + i * 0.017; t.linha([[x - 0.0065, y], [x, y + 0.0085], [x + 0.0065, y], [x, y - 0.0085], [x - 0.0065, y]], 'rgba(28,33,48,.6)', 0.0018); } } });
    return [camisa, colete, pano, bombacha, b.bracos(0.84), b.pe({ tipo: 'bota', cores: { cima: couro, sola: '#7a4a2a', detalhe: '#c9aa75' } })];
  },
};

const muaythai = {
  nome: 'Muay thai', cores: ['#d1202b', '#f2c230'], piso: 'ringue', golpe1: 'socos', golpe2: 'chuteAlto', luva: 'boxe',
  montar(b) {
    const ouro = '#f2c230', verm = '#d1202b';
    const tornozeleira = LADOS.map(([L]) => { const x = b.pt('pe' + L)[0]; return b.dura(tubo([x, 0.115, 0], [x, 0.048, 0], 0.043, 0.043, 0.008), [[x - 0.06, 0.03, -0.06], [x + 0.06, 0.13, 0.06]], 0.005, 'canela' + L, { tinta: (a, y) => y > 0.103 || y < 0.058 ? ouro : verm }); });
    return [
      ...b.camiseta({
        semManga: true, solta: false, manga: 0.10, barra: 0.425, folga: 0.007, gola: verm,
        pintar: t => { t.fundo('#1b1a1e'); for (const q of [-1, 1]) { t.poli([[q * 0.125, 0.7], [q * 0.2, 0.7], [q * 0.2, 0.3], [q * 0.098, 0.3], [q * 0.092, 0.5]], verm); t.linha([[q * 0.125, 0.7], [q * 0.092, 0.5], [q * 0.098, 0.3]], ouro, 0.004); } if (t.costas) t.texto('ARTHUR', 0, 0.56, 0.045, ouro); else { t.estrela(0, 0.545, 0.036, ouro); t.texto('A', 0, 0.542, 0.032, verm); } },
      }),
      b.bermuda({
        ate: 0.80, abre: 1.16, topo: 0.452, folga: 0.019, material: b.mat({ roughness: 0.38, envMapIntensity: 0.9 }),
        pintar: t => { t.fundo(verm); t.ret(-0.3, 0.413, 0.6, 0.06, ouro); t.texto(t.costas ? 'MUAY THAI' : 'ARTHUR', 0, 0.432, 0.034, '#1b1a1e'); for (const q of [-1, 1]) { t.poli([[q * 0.112, 0.413], [q * 0.2, 0.413], [q * 0.2, 0.2], [q * 0.128, 0.2]], '#1b1a1e'); t.linha([[q * 0.112, 0.413], [q * 0.128, 0.2]], ouro, 0.006); t.estrela(q * 0.068, 0.325, 0.022, ouro); } t.linha([[-0.3, 0.228], [0.3, 0.228]], ouro, 0.012); },
      }),
      b.bracos(0.0), b.pernas({ de: 0.3 }), b.pe(), tornozeleira,
    ];
  },
};

const passeio = {
  nome: 'Passeio', cores: ['#1f7a4d', '#f4ecd6'], piso: 'parque', golpe1: 'comemorar', golpe2: 'paz',
  montar(b) {
    return [
      ...b.camiseta({ manga: 0.42, barra: 0.335, folga: 0.012, gola: '#f4ecd6', pintar: t => { t.fundo('#f4ecd6'); for (let y = 0.30; y < 0.7; y += 0.044) t.ret(-0.4, y, 0.8, 0.0225, '#1f7a4d'); } }),
      b.bermuda({ ate: 0.72, pintar: t => { t.fundo('#26272c'); if (!t.costas) { t.linha([[-0.008, 0.36], [-0.012, 0.31]], '#f4ecd6', 0.004); t.linha([[0.008, 0.36], [0.013, 0.305]], '#f4ecd6', 0.004); } } }),
      b.bracos(0.34), b.pernas({ de: 0.45 }), b.pe({ tipo: 'tenis', cores: { cima: '#f7f5f0', detalhe: '#1f7a4d', sola: '#ffffff', cadarco: '#1f7a4d', listra: '#1f7a4d', meia: '#ffffff' } }),
    ];
  },
};

export const ARTHUR = {
  id: 'arthur', nome: 'Arthur', pele: PELE, passo: 1.25, voz: 1.5,
  medidas: {
    quadril: 0.365, cintura: 0.43, peito: 0.53, pescoco: 0.645, cabeca: 0.72, ombroX: 0.104, ombroY: 0.610, braco: 0.122, ante: 0.112,
    pernaX: 0.057, pernaDesce: 0.02, joelho: 0.2, tornozelo: 0.05, rBraco: [0.041, 0.035, 0.029], rPerna: [0.060, 0.046, 0.036], rPescoco: 0.063, pulso: 0.028,
    fundo: 0.17, pesoK: 0.016, h: 0.0062, mao: 1.0, maoTam: 1.36, pe: 0.98, golaY: 0.662, golaZ: 0, golaInc: 14,
    tronco: [
      { f: elip([0, 0.555, 0], [0.108, 0.092, 0.080]), osso: 'peito', k: 0.03 }, { f: elip([0, 0.47, 0.008], [0.104, 0.10, 0.088]), osso: 'coluna', k: 0.05 },
      { f: elip([0, 0.385, 0], [0.104, 0.07, 0.086]), osso: 'quadril', k: 0.05 }, { f: cap([-0.075, 0.606, -0.004], [0.075, 0.606, -0.004], 0.042), osso: 'peito', k: 0.05 },
    ],
  },
  cabeca, roupas: { futsal, judo, muaythai, gaucho, passeio },
};
