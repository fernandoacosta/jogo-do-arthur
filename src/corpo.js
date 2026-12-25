// Corpo: esqueleto + peças reaproveitáveis (camiseta, bermuda, kimono, tênis, mãos...).
// Convenção: E = lado esquerdo do personagem (+X). Ele olha para +Z. Altura em metros.
import * as THREE from 'three';
import { elip, cap, tubo, caixa, anel, F, juntar, malha, adesivo, mix, clamp, smooth, smax, smin } from './escultura.js';
import { tecido } from './pintura.js';
import { Rosto } from './rosto.js';
import { fios } from './fios.js';
import { degrade } from './pelos.js';

const { abs, hypot, max, min } = Math;
export const LADOS = [['E', 1], ['D', -1]];
const G = Math.PI / 180, S45 = Math.SQRT1_2;
const espelho = f => (x, y, z) => f(-x, y, z);
const matPele = () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.6, envMapIntensity: 0.5, sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffa07a') });
const mat = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, envMapIntensity: 0.55, ...o });
export const infl = (f, q) => (x, y, z) => f(x, y, z) - q;

export class Boneco {
  constructor(spec) {
    this.spec = spec; this.p = spec.medidas; this.grupo = new THREE.Group(); this.grupo.name = spec.id;
    this.roupas = {}; this.maos = {};
    this.esqueleto(); this.cabeca();
  }
  // pontos do corpo em repouso (braços em A)
  pt(nome) { return this.pts[nome]; }
  esqueleto() {
    const p = this.p, pts = this.pts = {
      quadril: [0, p.quadril, 0], coluna: [0, p.cintura, 0], peito: [0, p.peito, 0], pescoco: [0, p.pescoco, 0], cabeca: [0, p.cabeca, 0],
    };
    const pais = { quadril: null, coluna: 'quadril', peito: 'coluna', pescoco: 'peito', cabeca: 'pescoco' };
    for (const [L, s] of LADOS) {
      const o = [s * p.ombroX, p.ombroY, 0], d = l => [o[0] + s * S45 * l, o[1] - S45 * l, 0];
      Object.assign(pts, { ['braco' + L]: o, ['ante' + L]: d(p.braco), ['mao' + L]: d(p.braco + p.ante), ['coxa' + L]: [s * p.pernaX, p.quadril - p.pernaDesce, 0], ['canela' + L]: [s * p.pernaX, p.joelho, 0], ['pe' + L]: [s * p.pernaX, p.tornozelo, 0] });
      Object.assign(pais, { ['braco' + L]: 'peito', ['ante' + L]: 'braco' + L, ['mao' + L]: 'ante' + L, ['coxa' + L]: 'quadril', ['canela' + L]: 'coxa' + L, ['pe' + L]: 'canela' + L });
    }
    this.nomes = Object.keys(pais); this.o = {};
    for (const n of this.nomes) {
      const b = this.o[n] = new THREE.Bone(); b.name = n;
      const m = n.match(/^(braco|ante|mao)([ED])$/);
      b.userData.mundo = new THREE.Matrix4().compose(new THREE.Vector3(...pts[n]), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, m ? (m[2] === 'E' ? 45 : -45) * G : 0)), new THREE.Vector3(1, 1, 1));
      const pai = this.o[pais[n]];
      (pai || this.grupo).add(b);
      const local = pai ? pai.userData.mundo.clone().invert().multiply(b.userData.mundo) : b.userData.mundo;
      local.decompose(b.position, b.quaternion, b.scale); b.userData.base = b.position.clone();
      if (/braco/.test(n)) b.rotation.order = 'XZY'; else if (/coxa/.test(n)) b.rotation.order = 'XZY'; else b.rotation.order = 'YXZ';
    }
    this.skel = new THREE.Skeleton(this.nomes.map(n => this.o[n]), this.nomes.map(n => this.o[n].userData.mundo.clone().invert()));
  }
  // peça que deforma com o corpo
  pele(formas, lim, h, { mod, tinta, material, regiao, pintar, pesos, ao = true, pesoK, forca = 1, lado } = {}) {
    const f = juntar(formas, mod);
    const geo = malha(f, lim, h, { ao: ao ? (this.aoExtra ? (x, y, z) => min(f(x, y, z), this.aoExtra(x, y, z)) : f) : null, aoForca: forca, tinta, pesos: [...formas, ...(pesos || [])], ossos: this.nomes, pesoK: pesoK || this.p.pesoK, uv: regiao });
    const m = material || mat(); if (pintar) m.map = tecido(regiao, pintar, { lado });
    const s = new THREE.SkinnedMesh(geo, m); s.bind(this.skel, new THREE.Matrix4()); s.castShadow = s.receiveShadow = true; s.frustumCulled = false;
    return s;
  }
  // peça dura presa a um osso; f em coordenadas do mundo (ou locais do osso, se local)
  dura(f, lim, h, osso, { tinta, material, local = false, ao = f, regiao, pintar, lado } = {}) {
    const geo = malha(f, lim, h, { tinta, ao, uv: regiao });
    if (!local) geo.applyMatrix4(this.o[osso].userData.mundo.clone().invert());
    const m = material || mat(); if (pintar) m.map = tecido(regiao, pintar, { lado });
    const s = new THREE.Mesh(geo, m); s.castShadow = s.receiveShadow = true; s.userData.osso = osso;
    return s;
  }
  cabeca() {
    const c = this.spec.cabeca(this), g = this.fixos = [];
    const pele = this.pele(c.formas, c.lim, c.h, { tinta: c.tinta, material: matPele(), ao: true, forca: 0.8 });
    this.grupo.add(pele); g.push(pele);
    for (const x of c.pelos) this.prende(this.dura(x.f, x.lim, x.h || c.h, 'cabeca', { tinta: x.tinta, material: mat({ roughness: x.brilho || 0.6 }), ao: x.f }), this.grupo);
    for (const x of c.fios || []) {
      const geo = malha(x.f, x.lim, x.h), m = fios(geo, x); geo.applyMatrix4(this.o.cabeca.userData.mundo.clone().invert());
      this.o.cabeca.add(m); if (x.barba) this.barba = m.userData.fios.uBoca.value;
    }
    this.rosto = new Rosto(c.rosto);
    if (this.barba) (this.rosto.aoMudar = (m, b) => this.barba.set(0, (b.y - (m.l + b.baixo + m.u - b.cima) / 2) / 1000, (b.w * m.w + 3) / 1000, (m.l - m.u + b.cima + b.baixo * 1.25 + 4) / 2000), this.rosto.desenhar());
    const geo = adesivo(c.superficie, c.rosto.regiao, c.lim[1][2]); geo.applyMatrix4(this.o.cabeca.userData.mundo.clone().invert());
    const face = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: this.rosto.tex, transparent: true, roughness: 0.95, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
    face.receiveShadow = true; face.renderOrder = 2; this.o.cabeca.add(face); this.face = face;
  }
  prende(m) { this.o[m.userData.osso].add(m); return m; }

  // ---------- roupas ----------
  vestir(id) {
    if (this.roupa === id) return;
    if (this.roupa) for (const m of this.roupas[this.roupa].pecas) m.visible = false;
    if (!this.roupas[id]) this.preparar(id);
    for (const m of this.roupas[id].pecas) m.visible = true;
    this.roupa = id; this.maoAtual = {}; this.mao('relax');
  }
  preparar(id) {
    if (this.roupas[id]) return;
    const r = this.spec.roupas[id], pecas = r.montar(this).flat().filter(Boolean);
    for (const m of pecas) { m.visible = false; m.userData.osso ? this.prende(m) : this.grupo.add(m); }
    this.roupas[id] = { pecas };
  }
  mao(tipoE, tipoD = tipoE) {
    const luva = this.spec.roupas[this.roupa].luva;
    for (const [L, s] of LADOS) {
      const t = luva || (L === 'E' ? tipoE : tipoD);
      if (this.maoAtual[L] === t) continue;
      for (const k in this.maos) if (k.startsWith(L)) this.maos[k].visible = false;
      const k = L + t; if (!this.maos[k]) this.maos[k] = this.prende(this.fazMao(t, L, s));
      this.maos[k].visible = true; this.maoAtual[L] = t;
    }
  }
  fazMao(tipo, L, s) {
    const k = this.p.mao * (this.p.maoTam || 1), v = a => a.map(q => q * k), C = (a, b, r, r2) => cap(v(a), v(b), r * k, (r2 || r) * k);
    let formas;
    if (tipo === 'boxe') {
      formas = [F(elip(v([-0.004, -0.075, 0.002]), v([0.05, 0.06, 0.055])), null, 0.02), F(elip(v([-0.03, -0.095, 0]), v([0.035, 0.036, 0.05])), null, 0.03 * k), F(C([-0.022, -0.04, 0.042], [-0.032, -0.082, 0.05], 0.021), null, 0.008 * k), F(tubo(v([0, 0.03, 0]), v([0, -0.035, 0]), 0.041 * k, 0.04 * k, 0.012 * k), null, 0.012 * k)];
      const f = juntar(formas), g = s > 0 ? f : espelho(f);
      const m = this.dura(g, [v([-0.1, -0.16, -0.09]), v([0.1, 0.06, 0.1])], 0.0045 * k, 'mao' + L, { local: true, material: mat({ roughness: 0.35, envMapIntensity: 0.9 }), tinta: (x, y) => y > 0.014 * k ? '#f2c230' : y > -0.03 * k ? '#1b1718' : '#d1202b' });
      return m;
    }
    // mão com dedos articulados: cada dedo é uma corrente de 3 falanges. curva = graus de dobra acumulada.
    const P = { // [dobra1, dobra2, dobra3, abre] por dedo (indicador, médio, anelar, mínimo) e o polegar em pontos
      relax: { d: [[14, 34, 48, 3], [18, 40, 56, 0], [23, 47, 64, -3], [28, 54, 72, -8]], p: [[-0.017, -0.041, 0.035], [-0.024, -0.058, 0.037]] },
      aberta: { d: [[2, 6, 9, 13], [0, 3, 6, 3], [2, 6, 9, -8], [5, 9, 13, -21]], p: [[-0.010, -0.034, 0.048], [-0.012, -0.050, 0.062]] },
      punho: { d: [[80, 168, 250, 0], [82, 170, 252, 0], [84, 172, 254, 0], [86, 174, 256, 0]], p: [[-0.029, -0.044, 0.026], [-0.0365, -0.057, 0.008]] },
      joinha: { d: [[80, 168, 250, 0], [82, 170, 252, 0], [84, 172, 254, 0], [86, 174, 256, 0]], p: [[-0.006, -0.032, 0.050], [0.000, -0.030, 0.073]] },
      paz: { d: [[0, 4, 8, 15], [0, 4, 8, -11], [80, 168, 248, 0], [84, 172, 252, 0]], p: [[-0.029, -0.043, 0.020], [-0.037, -0.057, 0.001]] },
    }[tipo];
    const Z = [0.0245, 0.0085, -0.0075, -0.0225], Y0 = [-0.057, -0.060, -0.058, -0.0525], comp = [0.043, 0.047, 0.044, 0.035], raio = [0.0092, 0.0095, 0.0091, 0.0081], unhas = [], pontas = [];
    formas = [
      F(C([0, 0.014, 0], [0, -0.010, 0], this.p.pulso / k, this.p.pulso / k * 0.94), null, 0.02 * k),
      F(caixa(v([0.0005, -0.036, 0.001]), v([0.0135, 0.026, 0.0315]), 0.0125 * k), null, 0.018 * k),
      F(elip(v([-0.009, -0.028, 0.0195]), v([0.0115, 0.0215, 0.0135]), [24, 0, 0]), null, 0.010 * k), F(elip(v([-0.008, -0.032, -0.019]), v([0.0095, 0.022, 0.0115])), null, 0.010 * k),
    ];
    P.d.forEach(([a1, a2, a3, ab], i) => {
      let o = [0.002, Y0[i], Z[i]]; const dz = Math.sin(ab * G), cz = Math.cos(ab * G), prox = [];
      [[a1, 0.44], [a2, 0.31], [a3, 0.25]].forEach(([g, f], j) => {
        const d = [-Math.sin(g * G) * cz, -Math.cos(g * G) * cz, dz], e = o.map((q, m) => q + d[m] * comp[i] * f), r = raio[i] * (1 - j * 0.07);
        prox.push(F(C(o, e, r * 1.03, r * 0.95), null, 0)); if (j === 2) { const n = [Math.cos(g * G), -Math.sin(g * G), 0]; unhas.push([o.map((q, m) => mix(q, e[m], 0.85) + n[m] * r * 0.98), r * 0.78]); pontas.push(e); } o = e;
      });
      formas.push(F(juntar(prox.map((q, j) => ({ ...q, k: j ? 0.004 * k : 0 }))), null, 0.0035 * k)); // dedos se separam entre si
      formas.push(F(elip(v([0.009, Y0[i] + 0.002, Z[i]]), v([0.0065, 0.008, 0.0078])), null, 0.006 * k)); // nó do dedo
    });
    const [p1, p2] = P.p, p0 = [-0.006, -0.020, 0.0225], dirP = p2.map((q, m) => q - p1[m]), lP = hypot(...dirP);
    formas.push(F(juntar([F(C(p0, p1, 0.0128, 0.0108), null, 0), F(C(p1, p2, 0.0108, 0.0100), null, 0.004 * k)]), null, 0.007 * k));
    { const lat = tipo === 'joinha' ? [0.2, 0.98, 0] : tipo === 'punho' || tipo === 'paz' ? [-0.98, -0.1, 0.15] : [0.35, -0.2, 0.9]; unhas.push([p2.map((q, m) => q + dirP[m] / lP * 0.002 + lat[m] * 0.0096), 0.0082]); pontas.push(p2); }
    const f = juntar(formas), g = s > 0 ? f : espelho(f), pele = this.spec.pele;
    return this.dura(g, [v([-0.075, -0.125, -0.07]), v([0.05, 0.03, 0.095])], 0.0025 * k, 'mao' + L, {
      local: true, material: matPele(), tinta: (x, y, z) => {
        const q = [x * s / k, y / k, z / k]; for (const [c, r] of unhas) { const t = hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]); if (t < r) return degrade('#f0c3ad', '#dfa58c', (t / r) ** 4); }
        let t = 1; for (const c of pontas) t = min(t, hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) / 0.022); return degrade('#cd8263', pele, 0.45 + t * 0.55);
      },
    });
  }
  tronco(q = 0) { return this.p.tronco.map(t => F(infl(t.f, q), t.osso, t.k)); }
  noBraco(L, t) { const p = this.p, l = (p.braco + p.ante) * t, o = this.pts['braco' + L], s = L === 'E' ? 1 : -1; return [o[0] + s * S45 * l, o[1] - S45 * l, 0]; }
  bracos(de = 0.3) { // pele dos braços
    const p = this.p, meio = p.braco / (p.braco + p.ante), formas = [], [r0, r1, r2] = p.rBraco;
    for (const [L] of LADOS) {
      if (de < meio) formas.push(F(cap(this.noBraco(L, de), this.noBraco(L, meio), r0, r1), 'braco' + L, 0));
      formas.push(F(cap(this.noBraco(L, max(de, meio)), this.noBraco(L, 1), r1, r2), 'ante' + L, p.pesoK * 0.6));
    }
    const X = p.ombroX + (p.braco + p.ante) * S45 + 0.07;
    return this.pele(formas, [[-X, this.pts.maoE[1] - 0.08, -0.1], [X, p.ombroY + 0.05, 0.1]], p.h, { tinta: () => this.spec.pele, material: matPele(), ao: false });
  }
  pernas({ de = 0.35, meia, cor = () => this.spec.pele } = {}) {
    const p = this.p, [r0, r1, r2] = p.rPerna, formas = [];
    for (const [L, s] of LADOS) {
      const c = this.pts['coxa' + L], j = this.pts['canela' + L], t = this.pts['pe' + L];
      formas.push(F(cap([c[0], mix(c[1], j[1], de), 0], j, mix(r0, r1, de), r1), 'coxa' + L, 0), F(cap(j, t, r1, r2), 'canela' + L, p.pesoK * 0.5), F(elip([j[0], mix(j[1], t[1], 0.36), -r1 * 0.22], [r1 * 1.02, (j[1] - t[1]) * 0.36, r1 * 1.05]), 'canela' + L, 0.02));
      if (meia) formas.push(F(tubo([c[0], meia, 0], [t[0], t[1], 0], r1 * 1.12, r2 * 1.1), 'canela' + L, 0.01));
    }
    const X = p.pernaX + r0 + 0.03;
    return this.pele(formas, [[-X, 0.01, -r0 - 0.03], [X, p.quadril + 0.02, r0 + 0.03]], p.h, { tinta: cor, material: mat({ roughness: 0.68 }), ao: false });
  }
  camiseta({ manga = 0.32, barra, folga = 0.012, larga = 1, pintar, gola = '#fff', golaR, material, semManga = false, solta = true, cava = 1.16, frente, lado, h }) {
    const p = this.p, formas = this.tronco(folga), r = p.rBraco[0], X = p.ombroX + (p.braco + p.ante) * S45 * manga + r * 2;
    for (const [L, s] of LADOS) {
      if (semManga) { formas.push(F(tubo(this.noBraco(L, manga - 0.02), this.noBraco(L, 1.1), r * cava, r * cava), null, 0.006, true)); continue; }
      const a = this.noBraco(L, 0), b = this.noBraco(L, manga);
      if (manga > 0.6) { // manga comprida, com punho
        const m = p.braco / (p.braco + p.ante), r1 = p.rBraco[1] * 1.34 * larga, r2 = p.rBraco[2] * 1.42 * larga;
        formas.push(F(cap(a, this.noBraco(L, m), r * 1.24 * larga, r1), 'braco' + L, r * 0.8), F(tubo(this.noBraco(L, m - 0.02), b, r1, r2, 0.006), 'ante' + L, 0.014), F(tubo(this.noBraco(L, manga - 0.11), b, r2 * 1.06, r2 * 1.1, 0.005), 'ante' + L, 0.002)); continue;
      }
      const ro = r * 1.44 * larga, c = cap(a, this.noBraco(L, manga + 0.1), r * 1.2 * larga, ro), sx = s * S45, corte = b[0] * sx - b[1] * S45;
      formas.push(F((x, y, z) => smax(c(x, y, z), x * sx - y * S45 - corte, 0.006), 'braco' + L, r * 0.8));
    }
    if (solta) { // barra solta, por cima da bermuda
      const rx = p.pernaX + p.rPerna[0] + 0.026 * p.mao, rz = p.rPerna[0] + 0.036 * p.mao, alt = p.cintura - barra;
      formas.push(F((x, y, z) => { const t = clamp((y - barra) / alt), a = rx - t * 0.012, b = rz; return smax((hypot(x / a, z / b) - 1) * b, abs(y - barra) - alt * 0.75, 0.02); }, 'quadril', 0.05 * p.mao));
    }
    const R = golaR || p.rPescoco * 1.12, inc = 0.08; // decote redondo, inclinado para a frente
    const decote = (x, y, z) => hypot(x / 1.08, z + p.golaZ + (y - p.golaY) * inc) - R;
    formas.push(F((x, y, z) => smax(decote(x, y, z), p.golaY - 0.045 * p.mao - y, 0.004), null, 0.004, true));
    const mod = (d, x, y, z) => smax(d + 0.0016 * Math.sin(y * 75 + x * 30 + Math.sin(x * 40) * 1.5) * smooth(p.peito, p.quadril, y), barra - y, 0.006), modF = frente ? (d, x, y, z) => smax(mod(d, x, y, z), smin(frente(y) - abs(x), z + 0.01, 0) , 0.005) : mod;
    const regiao = [-X, barra - 0.02, X, p.pescoco + 0.05], out = [];
    out.push(this.pele(formas, [[-X, barra - 0.02, -p.fundo], [X, p.pescoco + 0.05, p.fundo]], h || p.h, { mod: modF, regiao, pintar, lado, material, pesos: LADOS.map(([L]) => F(cap(this.noBraco(L, 0.12), this.noBraco(L, 0.5), r, r), 'braco' + L)) }));
    if (!gola) return out;
    const pano = juntar(formas.slice(0, -1)), w = 0.0115 * p.mao;
    out.push(this.dura((x, y, z) => smax(smax(abs(pano(x, y, z)) - 0.0042 * p.mao, decote(x, y, z) - w, 0.004), smax(-decote(x, y, z) - 0.002, p.golaY - 0.11 * p.mao - y, 0), 0.004), [[-R * 1.5, p.golaY - 0.12 * p.mao, -R * 1.9], [R * 1.5, p.golaY + 0.06 * p.mao, R * 1.9]], p.h * 0.42, 'peito', { tinta: () => gola }));
    return out;
  }
  bermuda({ ate = 0.62, folga = 0.016, pintar, material, abre = 1.12, topo }) {
    const p = this.p, [r0, r1] = p.rPerna, formas = [], tr = p.tronco.filter(t => t.osso === 'quadril');
    formas.push(...tr.map(t => F(infl(t.f, folga * 0.6), 'quadril', t.k)));
    let yb;
    for (const [L] of LADOS) {
      const c = this.pts['coxa' + L], j = this.pts['canela' + L], s = Math.sign(c[0]); yb = mix(c[1], j[1], ate);
      formas.push(F(tubo([c[0], c[1] + r0 * 0.4, 0], [c[0] + s * 0.004, yb, 0.002], r0 + folga * 0.7, (r0 + folga) * abre, 0.008), 'coxa' + L, 0.022));
    }
    const X = p.pernaX + (r0 + folga) * abre + 0.03, T = topo || p.cintura + 0.01, regiao = [-X, yb - 0.02, X, T + 0.02];
    const mod = (d, x, y, z) => smax(d + 0.0014 * Math.sin(x * 90 + y * 25), y - T, 0.006);
    return this.pele(formas, [[-X, yb - 0.02, -p.fundo], [X, T + 0.02, p.fundo]], p.h, { mod, regiao, pintar, material });
  }
  pe({ tipo = 'descalco', cores = {} } = {}) {
    const k = this.p.pe, out = [], c = { cano: '#222', cima: '#fff', sola: '#eee', detalhe: '#ccc', cadarco: '#fff', ...cores };
    for (const [L, s] of LADOS) {
      const x0 = this.pts['pe' + L][0], y0 = this.p.tornozelo, v = (x, y, z) => [x0 + s * x * k, y * k, z * k], lim = [v(-s * 0.06, -0.008, -0.055), v(s * 0.06, 0.1, 0.12)], r2 = this.p.rPerna[2];
      const perna = cap([x0, y0 + 0.03 * k, 0], [x0, y0 * 0.75, 0.004 * k], r2, r2 * 1.02);
      const placa = (q, a, b, r) => (x, y, z) => { // sola: cápsula deitada, esticada para o dedão
        const t = clamp((z / k + 0.022) / 0.088), px = (x - x0) * s / k - t * 0.004, d = hypot(px, z / k - mix(-0.022, 0.066, t)) - mix(0.028, 0.036, t) - q, e = abs(y / k - (a + b) / 2) - (b - a) / 2;
        return (min(max(d + r, e + r), 0) + hypot(max(d + r, 0), max(e + r, 0)) - r) * k;
      };
      if (tipo === 'descalco' || tipo === 'chinelo') {
        const alt = tipo === 'chinelo' ? 0.013 : 0;
        const dedos = [[-0.021, 0.083, 0.0145], [-0.003, 0.087, 0.0108], [0.0115, 0.082, 0.0098], [0.024, 0.074, 0.009], [0.034, 0.064, 0.0082]];
        const f = juntar([F(perna, null, 0), F(cap(v(0, 0.026 + alt, -0.022), v(0.002, 0.021 + alt, 0.052), 0.027 * k, 0.027 * k), null, 0.03 * k), F(cap(v(-0.016, 0.017 + alt, 0.055), v(0.02, 0.015 + alt, 0.05), 0.017 * k), null, 0.02 * k), ...dedos.map(([x, z, r]) => F(cap(v(x * 0.92, r + 0.001 + alt, z - 0.018), v(x, r + 0.001 + alt, z), r * k), null, 0.006 * k))], (d, x, y) => smax(d, alt * k - y, 0.006 * k));
        out.push(this.dura(f, lim, 0.0036 * k, 'pe' + L, { tinta: () => this.spec.pele, material: matPele() }));
        if (tipo === 'chinelo') {
          out.push(this.dura(placa(0.004, 0, 0.013, 0.004), lim, 0.004 * k, 'pe' + L, { tinta: () => c.sola }));
          out.push(this.dura(juntar([F(cap(v(-0.03, 0.014, 0.02), v(-0.004, 0.047, 0.042), 0.0062 * k), null), F(cap(v(0.032, 0.014, 0.02), v(-0.004, 0.047, 0.042), 0.0062 * k), null, 0.006 * k), F(cap(v(-0.004, 0.047, 0.042), v(-0.011, 0.03, 0.068), 0.0058 * k, 0.004 * k), null, 0.006 * k)]), lim, 0.003 * k, 'pe' + L, { tinta: () => c.cima }));
        }
        continue;
      }
      if (tipo === 'bota') {
        const X0 = x0, alto = 0.158, f = juntar([F(cap(v(0, 0.044, -0.020), v(0.001, 0.033, 0.060), 0.030 * k, 0.029 * k), null, 0), F(cap(v(0, 0.056, -0.010), v(0, 0.043, 0.034), 0.031 * k, 0.025 * k), null, 0.02 * k), F(tubo([X0, y0 * 0.7, -0.002], [X0, y0 + 0.022, -0.002], r2 * 1.16, r2 * 1.16, 0.006), null, 0.02 * k)], (d, x, y) => smax(d, 0.018 * k - y, 0.004 * k));
        out.push(this.dura(f, lim, 0.0036 * k, 'pe' + L, { tinta: () => c.cima, material: mat({ roughness: 0.55 }) }));
        const cano = juntar([F(tubo([X0, y0 - 0.012, -0.002], [X0, alto, 0], r2 * 1.22, r2 * 1.48, 0.006), null, 0), F(tubo([X0, alto - 0.026, 0], [X0, alto + 0.003, 0], r2 * 1.55, r2 * 1.58, 0.005), null, 0.002)], (d, x, y, z) => d + 0.0018 * Math.sin(y * 210 + (x - X0) * 90 + z * 40) * smooth(0.13, 0.08, y));
        out.push(this.dura(cano, [[X0 - 0.075, 0.02, -0.075], [X0 + 0.075, alto + 0.012, 0.075]], 0.0042, 'canela' + L, { tinta: (x, y) => abs(y - alto + 0.012) < 0.0035 ? c.detalhe : c.cima, material: mat({ roughness: 0.55 }) }));
        out.push(this.dura(juntar([F(placa(0.003, 0.009, 0.020, 0.004), null, 0), F(caixa(v(0, 0.008, -0.030), [0.025 * k, 0.009 * k, 0.018 * k], 0.004 * k), null, 0.004)]), lim, 0.0036 * k, 'pe' + L, { tinta: () => c.sola }));
        out.push(this.dura(anel([X0 + s * r2 * 1.58, alto - 0.012, 0], 0.0085, 0.0022, [0, 0, 90]), [[X0 + s * r2 * 1.58 - 0.02, alto - 0.03, -0.02], [X0 + s * r2 * 1.58 + 0.02, alto + 0.01, 0.02]], 0.002, 'canela' + L, { tinta: () => '#cfd3d8', material: mat({ metalness: 0.9, roughness: 0.3, envMapIntensity: 1.5 }) }));
        continue;
      }
      const cimaF = [F(cap(v(0, 0.036, -0.022), v(0.001, 0.027, 0.06), 0.031 * k, 0.031 * k), null, 0), F(cap(v(0, 0.05, -0.012), v(0, 0.036, 0.036), 0.03 * k, 0.024 * k), null, 0.02 * k), F(tubo([x0, y0 * 0.6, 0], v(0, 0.060, -0.006), r2 * 1.1, r2 * 1.2, 0.008 * k), null, 0.022 * k)];
      const f = juntar(cimaF, (d, x, y) => smax(d, 0.012 * k - y, 0.004 * k));
      out.push(this.dura(f, lim, 0.0036 * k, 'pe' + L, { tinta: (x, y, z) => z > 0.072 * k ? c.bico || c.cima : z < -0.03 * k ? c.detalhe : c.cima, material: mat({ roughness: 0.5 }) }));
      out.push(this.dura(placa(0.003, 0, 0.02, 0.006), lim, 0.0036 * k, 'pe' + L, { tinta: () => c.sola }));
      const lac = [0.030, 0.041, 0.052].map(z => { let y = 0.1; while (y > 0.02 && f(x0, y * k, z * k) > 0) y -= 0.0008; return F(cap(v(-0.013, y - 0.002, z), v(0.013, y - 0.002, z), 0.0034 * k), null, 0.002); });
      const beira = (sx, y, z) => { let x = 0.06; while (x > 0.01 && f(x0 + s * sx * x * k, y * k, z * k) > 0) x -= 0.0008; return v(sx * (x - 0.0015), y, z); };
      for (const sx of [-1, 1]) lac.push(F(cap(beira(sx, 0.025, 0.028), beira(sx, 0.047, 0.004), 0.005 * k, 0.0035 * k), null, 0.002));
      out.push(this.dura(juntar(lac), lim, 0.003 * k, 'pe' + L, { tinta: (x, y, z) => abs(x - x0) > 0.0215 * k ? c.listra || c.cadarco : c.cadarco }));
      if (c.meia) out.push(this.dura(tubo([x0, y0, 0], [x0, y0 + 0.055 * k, 0], r2 * 1.1, r2 * 1.14, 0.006), [[x0 - 0.08 * k, 0, -0.08 * k], [x0 + 0.08 * k, y0 + 0.08 * k, 0.08 * k]], 0.004 * k, 'canela' + L, { tinta: () => c.meia }));
    }
    return out;
  }
  get mat() { return mat; }
}
export { elip, cap, tubo, caixa, anel, F, juntar, mix, clamp, smooth, smax, smin };
