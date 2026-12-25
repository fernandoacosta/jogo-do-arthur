// Turma do Arthur: a Pretinha, o Peludinho, os ursos e o quero-quero. Todos olham para +Z.
import * as THREE from 'three';
import { elip, cap, F, juntar, malha, mix } from './escultura.js';
import { fios } from './fios.js';
import { degrade } from './pelos.js';
import { V, geo, peca, M, Monte, sin, cos, max, min, abs, PI, lim, suave, difAng, atan2, hypot, taca } from './base.js';

const lerp = (a, b, k) => a + (b - a) * k, matP = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.45, ...o });
const esculpe = (formas, lm, h, tinta, pivo = [0, 0, 0], o) => { const f = juntar(formas), g = malha(f, lm, h, { ao: f, aoForca: 0.7, tinta }); g.translate(-pivo[0], -pivo[1], -pivo[2]); const m = new THREE.Mesh(g, matP(o)); m.position.set(...pivo); m.castShadow = m.receiveShadow = true; m.userData.f = f; return m; };
const olho = (r, p, cor = '#120c0a') => { const G = new THREE.Group(); G.add(peca(geo.esf(r, 16), cor, [0, 0, 0], { roughness: 0.12, envMapIntensity: 1.4 }), peca(geo.esf(r * 0.3, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), [r * 0.32, r * 0.42, r * 0.78])); G.position.set(...p); return G; };
const E = (a, b) => F(elip(a, b), null, 0.03), C = (a, b, r, q, k = 0.02) => F(cap(a, b, r, q), null, k);

class Bicho {
  constructor() { this.g = new THREE.Group(); this.t = Math.random() * 9; this.vel = 0; this.estado = 'parado'; this.alegre = 0; }
  get pos() { return this.g.position; }
  virar(x, z, k = 1) { this.g.rotation.y += difAng(atan2(x - this.pos.x, z - this.pos.z), this.g.rotation.y) * k; return this; }
  // anda até o ponto; devolve true quando chega
  ir(x, z, v, dt, perto = 0.08) { const dx = x - this.pos.x, dz = z - this.pos.z, d = hypot(dx, dz); if (d < perto) { this.vel = 0; return true; } this.virar(x, z, min(1, dt * 10)); const p = min(d, v * dt); this.pos.x += dx / d * p; this.pos.z += dz / d * p; this.vel = v; return false; }
}

export class Cachorro extends Bicho {
  constructor(tipo) {
    super(); this.tipo = tipo; const pel = tipo === 'peludinho', cor = pel ? '#a79c8e' : '#1d1a1c', clara = pel ? '#e9dcc4' : '#fbf6ee';
    const manchaCorpo = (x, y, z) => pel ? degrade(clara, cor, lim((y - 0.13) / 0.09)) : z > 0.075 && abs(x) < 0.034 + (y - 0.1) * 0.05 && y < 0.225 ? clara : cor;
    const corpo = this.corpo = esculpe(pel ? [E([0, 0.175, -0.01], [0.082, 0.080, 0.135]), E([0, 0.19, 0.075], [0.078, 0.082, 0.07])] : [E([0, 0.185, -0.02], [0.056, 0.060, 0.115]), E([0, 0.190, 0.065], [0.060, 0.074, 0.062]), C([0, 0.21, 0.07], [0, 0.27, 0.105], 0.042, 0.036)], [[-0.11, 0.06, -0.17], [0.11, 0.33, 0.17]], 0.0065, manchaCorpo);
    const H = this.cab = new THREE.Group(); H.position.set(0, pel ? 0.245 : 0.275, pel ? 0.105 : 0.10);
    const crn = pel ? [E([0, 0.045, 0.02], [0.078, 0.070, 0.072]), E([0, 0.022, 0.085], [0.036, 0.030, 0.042])] : [E([0, 0.050, 0.018], [0.074, 0.066, 0.068]), E([0, 0.022, 0.078], [0.031, 0.026, 0.042])];
    const cabeca = esculpe(crn, [[-0.10, -0.05, -0.08], [0.10, 0.14, 0.15]], 0.0055, (x, y, z) => pel ? degrade(clara, cor, lim((y - 0.05) / 0.05) * lim((0.075 - z) / 0.03 + 0.3)) : z > 0.10 && y < 0.018 ? '#3a3436' : cor); H.add(cabeca);
    for (const s of [-1, 1]) {
      const o = esculpe([F(elip([s * 0.062, 0.125, 0.0], pel ? [0.028, 0.034, 0.013] : [0.030, 0.058, 0.012], [-8, 0, -s * 28]), null, 0), F(elip([s * 0.062, 0.122, 0.011], pel ? [0.016, 0.02, 0.009] : [0.018, 0.040, 0.009], [-8, 0, -s * 28]), null, 0.004, true)], [[-0.13, 0.05, -0.03], [0.13, 0.21, 0.04]], 0.0055, (x, y, z) => z > 0.002 ? '#d79a8e' : cor, [s * 0.05, 0.09, 0]);
      H.add(o); (this.orelhas ||= []).push(o); H.add(olho(0.0145, [s * 0.036, 0.056, 0.076], pel ? '#241510' : '#150d0b'));
    }
    H.add(peca(geo.esf(0.0125, 12), '#0c0a0b', [0, 0.036, pel ? 0.126 : 0.119], { roughness: 0.3 })); this.lingua = peca(geo.cx(0.022, 0.006, 0.036, 0.003), '#f0788a', [0, 0.000, 0.108]); this.lingua.rotation.x = 0.5; H.add(this.lingua);
    if (!pel) { const fl = new Monte(); for (let i = 0; i < 6; i++) fl.add(geo.esf(0.0085, 8), '#fff', [cos(i * PI / 3) * 0.0125, sin(i * PI / 3) * 0.0125, 0]); fl.add(geo.esf(0.0075, 8), '#ef3b4e', [0, 0, 0.004]); const m = fl.fim(); m.position.set(0, 0.098, 0.070); m.rotation.x = -0.65; H.add(m); }
    const col = peca(geo.rosca(pel ? 0.066 : 0.044, 0.0085), pel ? '#e0483e' : '#7a3fb0', [0, pel ? 0.225 : 0.245, pel ? 0.085 : 0.088]); col.rotation.x = PI / 2 - 0.45; const med = peca(geo.cil(0.012, 0.012, 0.004), '#ffcf3a', [0, pel ? 0.185 : 0.215, pel ? 0.152 : 0.128], { metalness: 0.6, roughness: 0.3 }); med.rotation.x = PI / 2 - 0.3;
    this.pernas = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => { const x = s * (pel ? 0.045 : 0.036), z = f > 0 ? 0.075 : -0.085, r = pel ? 0.024 : 0.0155; const m = esculpe([C([x, 0.15, z], [x, 0.022, z], r * 1.25, r), E([x, 0.016, z + 0.010], [r * 1.15, 0.016, r * 1.6])], [[x - 0.045, -0.004, z - 0.05], [x + 0.045, 0.20, z + 0.06]], 0.006, (a, y) => pel ? degrade(clara, cor, lim((y - 0.04) / 0.1)) : f > 0 && y < 0.02 ? clara : cor, [x, 0.15, z]); return m; });
    this.rabo = esculpe(pel ? [C([0, 0.22, -0.125], [0, 0.30, -0.165], 0.030, 0.034), E([0, 0.32, -0.15], [0.036, 0.040, 0.040])] : [C([0, 0.215, -0.115], [0, 0.275, -0.165], 0.013, 0.010), C([0, 0.275, -0.165], [0, 0.325, -0.150], 0.010, 0.007)], [[-0.06, 0.16, -0.23], [0.06, 0.38, -0.07]], 0.006, () => pel ? '#c4b8a4' : cor, [0, 0.215, -0.115]);
    if (pel) for (const [m, k] of [[corpo, 1], [cabeca, 0.75], [this.rabo, 1.1]]) { const c = m.geometry.clone(), f = fios(c, { camadas: 11, celula: 0.0052, comp: (x, y, z) => m === cabeca && z > 0.075 ? 0.003 : 0.026 * k, dens: () => 1, sentido: (x, y, z) => [x * 3, -0.5, -0.9], raiz: '#8f8475', ponta: '#efe5d2', deitado: 0.5, brilho: 0.9 }); m.add(f); }
    this.tronco = new THREE.Group(); this.tronco.add(corpo, H, col, med, this.rabo); this.g.add(this.tronco, ...this.pernas); this.g.scale.setScalar(1.28);
  }
  passo(dt) {
    this.t += dt; const t = this.t, v = this.vel, corre = v > 0.2, f = t * (v > 1.6 ? 15 : 11), T = this.tronco, e = this.estado; this.alegre = max(0, this.alegre - dt * 0.4);
    let y = corre ? abs(sin(f)) * 0.035 : this.alegre > 0 ? abs(sin(t * 9)) * 0.06 : 0, inc = corre ? sin(f) * 0.09 : 0, cx = sin(t * 1.3) * 0.06, cz = sin(t * 0.7) * 0.1, rp = [0, 0, 0, 0];
    if (corre) rp = [sin(f), sin(f + 0.5), sin(f + PI), sin(f + PI + 0.5)].map(q => q * 0.85);
    if (e === 'cavar') { inc = 0.32; rp = [sin(t * 24) * 0.8 - 0.6, -sin(t * 24) * 0.8 - 0.6, 0.1, 0.1]; cx = 0.35; }
    if (e === 'sentado') { inc = -0.42; y = -0.045; rp = [0, 0, -1.25, -1.25]; cx = 0.36 + cx * 0.5; }
    if (e === 'latir') cx = -0.18 + max(0, sin(t * 13)) * -0.25;
    T.rotation.x = lerp(T.rotation.x, inc, min(1, dt * 14)); T.position.y = lerp(T.position.y, y, min(1, dt * 20)); this.pernas.forEach((p, i) => { p.rotation.x = lerp(p.rotation.x, rp[i], min(1, dt * 25)); p.position.y = 0.15 + (corre || this.alegre > 0 ? y : 0); });
    this.cab.rotation.set(cx - inc * 0.4, 0, cz); this.rabo.rotation.z = sin(t * (this.tipo === 'peludinho' ? 13 : 19)) * (0.35 + this.alegre * 0.3); for (const [i, o] of this.orelhas.entries()) o.rotation.x = corre ? -0.35 : sin(t * 2 + i) * 0.05; this.lingua.visible = corre || this.alegre > 0 || sin(t * 0.5) > 0;
  }
  segue(alvo, dt, dist = 0.75, lado = 1) { const a = alvo.g.rotation.y + PI + lado * 0.6, x = alvo.pos.x + sin(a) * dist, z = alvo.pos.z + cos(a) * dist, d = hypot(x - this.pos.x, z - this.pos.z); if (d > (this.vel ? 0.12 : 0.4)) this.ir(x, z, min(3.6, 0.8 + d * 2), dt); else { this.vel = 0; this.virar(alvo.pos.x, alvo.pos.z, min(1, dt * 4)); } }
}

const URSOS = { mel: ['#d99a4e', '#f3cf95'], panda: ['#f7f4ee', '#ffffff'], marrom: ['#8a5434', '#d3a273'] };
export class Urso extends Bicho {
  constructor(tipo, tam = 1) {
    super(); this.tipo = tipo; this.tam = tam; const [cor, clara] = URSOS[tipo], pd = tipo === 'panda', esc = pd ? '#26242a' : cor;
    const pelo = () => { const t = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(pd ? '#777' : clara) }); return t; };
    const P = (fs, l, tin, pv) => { const m = esculpe(fs, l, 0.0125, tin, pv); m.material = pelo(); return m; };
    this.tronco = new THREE.Group(); this.tronco.position.y = 0.22; const T = this.tronco;
    T.add(P([E([0, 0.40, 0], [0.195, 0.215, 0.165]), E([0, 0.32, 0.012], [0.205, 0.15, 0.175])], [[-0.24, 0.14, -0.2], [0.24, 0.64, 0.22]], (x, y, z) => hypot(x / 0.135, (y - 0.36) / 0.155) < 1 && z > 0.05 ? clara : pd && y > 0.50 ? esc : cor, [0, 0.22, 0]).translateY(-0.22));
    const H = this.cab = new THREE.Group(); H.position.set(0, 0.36, 0);
    H.add(P([E([0, 0.77, 0], [0.205, 0.178, 0.175]), E([0, 0.71, 0.045], [0.165, 0.11, 0.135]), ...[-1, 1].flatMap(s => [F(elip([s * 0.155, 0.925, -0.01], [0.062, 0.062, 0.038]), null, 0.02), F(elip([s * 0.155, 0.925, 0.03], [0.036, 0.036, 0.022]), null, 0.01, true)]), F(elip([0, 0.715, 0.155], [0.082, 0.062, 0.058]), null, 0.025)], [[-0.25, 0.54, -0.21], [0.25, 1.03, 0.25]], (x, y, z) => abs(x) > 0.1 && y > 0.875 ? (z > 0.012 && !pd ? clara : esc) : hypot(x / 0.085, (y - 0.715) / 0.066) < 1 && z > 0.13 ? clara : pd && hypot((abs(x) - 0.078) / 0.043, (y - 0.785 + (abs(x) - 0.078) * 0.6) / 0.053) < 1 && z > 0.05 ? esc : cor, [0, 0.58, 0]).translateY(-0.58));
    for (const s of [-1, 1]) { H.add(olho(0.021, [s * 0.072, 0.21, 0.158])); if (!pd) H.add(Object.assign(peca(geo.esf(0.03, 12), '#f29a86', [s * 0.125, 0.145, 0.137], { transparent: true, opacity: 0.55 }), { castShadow: false })); }
    const nz = peca(geo.esf(0.027, 14), '#2a1a16', [0, 0.163, 0.212], { roughness: 0.3 }); nz.scale.set(1.25, 0.85, 0.7); H.add(nz); const bo = peca(new THREE.TorusGeometry(0.03, 0.0055, 8, 16, PI), '#2a1a16', [0, 0.126, 0.2085]); bo.rotation.z = PI; bo.rotation.x = 0.18; H.add(bo); T.add(H);
    this.bracos = [-1, 1].map(s => { const m = P([C([s * 0.165, 0.53, 0], [s * 0.30, 0.36, 0.02], 0.058, 0.066), E([s * 0.31, 0.34, 0.025], [0.068, 0.07, 0.066])], [[min(s * 0.08, s * 0.42), 0.24, -0.1], [max(s * 0.08, s * 0.42), 0.62, 0.13]], (x, y) => esc, [s * 0.165, 0.53, 0]); m.position.y -= 0.22; T.add(m); return m; });
    this.pernas = [-1, 1].map(s => { const m = P([C([s * 0.10, 0.22, 0], [s * 0.112, 0.07, 0.01], 0.082, 0.074), E([s * 0.112, 0.045, 0.045], [0.076, 0.047, 0.10])], [[min(s * -0.01, s * 0.22), -0.01, -0.11], [max(s * -0.01, s * 0.22), 0.33, 0.17]], () => esc, [s * 0.10, 0.22, 0]); this.g.add(m); return m; });
    this.g.add(T); this.g.scale.setScalar(tam); this.maos = [-1, 1].map((s, i) => { const o = new THREE.Group(); o.position.set(s * 0.15, -0.20, 0.03); this.bracos[i].add(o); return o; });
    this.p = { b: [0.1, 0.1], ab: [0, 0], pe: [0, 0], inc: 0, vira: 0, y: 0, cab: 0, tomba: 0 };
  }
  faixa(cor) { if (!this.fx) { this.fx = new THREE.Group(); const r = peca(new THREE.TorusGeometry(0.2, 0.024, 10, 36), new THREE.MeshStandardMaterial({ roughness: 0.8 }), [0, 0.08, 0.004]); r.rotation.x = PI / 2; r.scale.set(1.0, 0.86, 1.3); this.fx.add(r); for (const s of [-1, 1]) { const p = peca(geo.cx(0.04, 0.13, 0.016, 0.006), r.material, [s * 0.03, 0.01, 0.198]); p.rotation.z = s * 0.35; this.fx.add(p); } this.fx.add(peca(geo.esf(0.03, 12), r.material, [0, 0.08, 0.195])); this.tronco.add(this.fx); this.fx.mat = r.material; } this.fx.visible = !!cor; if (cor) this.fx.mat.color.set(cor); return this; }
  luvas(cor) { if (!this.lv) this.lv = this.maos.map(o => { const m = peca(geo.esf(0.092, 18), new THREE.MeshStandardMaterial({ roughness: 0.5 })); m.scale.set(1, 1.05, 0.75); o.add(m); return m; }); for (const m of this.lv) { m.visible = !!cor; if (cor) m.material.color.set(cor); } return this; }
  passo(dt) {
    this.t += dt; const t = this.t, k = min(1, dt * 13), p = this.p, s = this.estado, a = { b: [0.1, 0.1], ab: [0, 0], pe: [0, 0], inc: 0, vira: 0, y: abs(sin(t * 1.8)) * 0.008, cab: sin(t * 1.2) * 0.05, tomba: 0 }; // b: braço para a frente; ab: abrir
    if (this.vel > 0.15) { const f = t * 9; a.pe = [sin(f) * 0.7, -sin(f) * 0.7]; a.b = [-sin(f) * 0.6, sin(f) * 0.6]; a.y = abs(cos(f)) * 0.03; a.tomba = sin(f) * 0.06; }
    if (s === 'goleiro') { a.ab = [0.75, 0.75]; a.b = [0.5, 0.5]; a.y = abs(sin(t * 6)) * 0.03; a.tomba = sin(t * 6) * 0.05; }
    if (s === 'pega') { a.b = [1.35, 1.35]; a.inc = 0.12; }
    if (s === 'caido') { a.ab = [1.3, 1.3]; a.pe = [0.5 + sin(t * 9) * 0.25, 0.5 - sin(t * 9) * 0.25]; a.cab = 0.2; }
    if (s === 'danca') { const f = t * 7; a.ab = [1.6 + sin(f) * 0.5, 1.6 - sin(f) * 0.5]; a.tomba = sin(f) * 0.16; a.y = abs(sin(f)) * 0.06; a.pe = [max(0, sin(f)) * 0.7, max(0, -sin(f)) * 0.7]; }
    if (s === 'viva') { a.ab = [2.4, 2.4]; a.y = abs(sin(t * 9)) * 0.12; a.cab = -0.15; }
    if (s === 'reverencia') { a.inc = 0.75; a.cab = 0.2; a.b = [0.5, 0.5]; }
    if (s === 'padel') { a.b = [0.9, 0.7]; a.inc = 0.12; a.y = abs(sin(t * 5)) * 0.02; }
    if (this.bate > 0) { this.bate -= dt; a.b[0] = 2.2 - this.bate * 6; a.vira = 0.5 - this.bate * 2; }
    if (s === 'triste') { a.inc = 0.2; a.cab = 0.4; }
    if (s === 'riso') { a.cab = -0.15 + sin(t * 22) * 0.05; a.y = abs(sin(t * 11)) * 0.02; a.b = [0.8, 0.8]; }
    for (const q of ['inc', 'vira', 'y', 'cab', 'tomba']) p[q] = lerp(p[q], a[q], k); for (const q of ['b', 'ab', 'pe']) for (const i of [0, 1]) p[q][i] = lerp(p[q][i], a[q][i], k);
    const T = this.tronco; T.rotation.set(p.inc, p.vira, p.tomba); T.position.y = 0.22 + p.y; this.cab.rotation.set(p.cab, 0, sin(t * 0.9) * 0.05); this.bracos.forEach((m, i) => m.rotation.set(-p.b[i], 0, (i ? 1 : -1) * p.ab[i])); this.pernas.forEach((m, i) => { m.rotation.x = -p.pe[i]; m.position.y = 0.22 + (s === 'viva' || s === 'danca' ? p.y * 0.7 : 0); });
  }
}

export class QueroQuero extends Bicho {
  constructor() {
    super(); const cinza = '#9a8d86', preto = '#1d1c22', branco = '#fbfaf6';
    const T = this.corpo = new THREE.Group(); T.position.y = 0.30; this.g.add(T);
    T.add(esculpe([E([0, 0, 0], [0.105, 0.105, 0.165]), E([0, 0.035, 0.075], [0.086, 0.095, 0.085]), C([0, 0.02, -0.12], [0, 0.035, -0.235], 0.05, 0.028, 0.05)], [[-0.13, -0.13, -0.28], [0.13, 0.15, 0.19]], 0.0085, (x, y, z) => z < -0.20 ? preto : z > 0.045 && y > -0.035 && y < 0.085 ? preto : y < -0.02 ? branco : cinza));
    const H = this.cab = new THREE.Group(); H.position.set(0, 0.095, 0.105); T.add(H);
    H.add(esculpe([E([0, 0.075, 0.015], [0.078, 0.076, 0.078]), C([0, -0.02, 0], [0, 0.05, 0], 0.052, 0.05)], [[-0.1, -0.09, -0.1], [0.1, 0.17, 0.12]], 0.0075, (x, y, z) => z > 0.055 && abs(x) < 0.042 ? preto : z > 0.035 && abs(x) < 0.062 ? branco : y < -0.005 && z > 0 ? preto : cinza));
    const bico = new Monte(); bico.add(geo.cone(0.021, 0.075), '#e8506a', [0, 0.062, 0.122], [PI / 2, 0, 0]).add(geo.cone(0.0115, 0.036), preto, [0, 0.062, 0.146], [PI / 2, 0, 0]); H.add(bico.fim());
    for (const s of [-1, 1]) { const a = peca(geo.esf(0.0235, 16), '#e23b45', [s * 0.058, 0.092, 0.055]); a.scale.set(0.7, 1, 1); H.add(a, olho(0.0165, [s * 0.066, 0.092, 0.062])); }
    const crista = new Monte(); for (const [i, l] of [[0, 0.11], [1, 0.09], [2, 0.07]]) crista.add(geo.cap(0.0065, l), preto, [(i - 1) * 0.008, 0.155 + l * 0.1 - i * 0.006, -0.065 - l * 0.32], [-0.95 - i * 0.22, 0, 0]); this.crista = crista.fim(); H.add(this.crista);
    this.asas = [-1, 1].map(s => { const m = esculpe([F(elip([s * 0.13, 0, -0.02], [0.13, 0.016, 0.085]), null, 0), F(elip([s * 0.25, 0, -0.045], [0.105, 0.012, 0.062]), null, 0.02)], [[min(s * -0.01, s * 0.37), -0.03, -0.13], [max(s * -0.01, s * 0.37), 0.03, 0.09]], 0.0085, (x, y, z) => abs(x) > 0.235 ? preto : abs(x) > 0.165 ? branco : cinza, [0, 0, 0]); m.position.set(s * 0.085, 0.055, 0); T.add(m); return m; });
    this.pernas = [-1, 1].map(s => { const m = new Monte(); m.add(geo.cil(0.0085, 0.0085, 0.2, 10), '#e0566a', [0, -0.1, 0]).add(geo.esf(0.014, 10), '#e0566a', [0, -0.1, 0]); for (const a of [-0.5, 0, 0.5]) m.add(geo.cap(0.0068, 0.05), '#e0566a', [sin(a) * 0.03, -0.197, cos(a) * 0.03], [PI / 2, 0, -a]); const q = m.fim(); q.position.set(s * 0.045, 0.205 - 0.30 + 0.0, 0); T.add(q); return q; });
    this.taca = taca(0.9); this.taca.position.set(0, -0.62, 0.02); T.add(this.taca); this.taca.visible = false; this.estado = 'chao'; this.g.scale.setScalar(1.15);
  }
  passo(dt) {
    this.t += dt; const t = this.t, voa = this.estado === 'voa', k = min(1, dt * 10); const f = voa ? sin(t * 15) * 0.85 + 0.15 : this.estado === 'bravo' ? 0.6 + sin(t * 18) * 0.3 : null;
    this.asas.forEach((m, i) => { const s = i ? 1 : -1; m.rotation.z = lerp(m.rotation.z, s * (f === null ? -0.35 : f), min(1, dt * 30)); m.rotation.y = lerp(m.rotation.y, f === null ? s * 1.32 : 0, k); m.scale.x = lerp(m.scale.x, f === null ? 0.62 : 1, k); });
    const T = this.corpo; T.rotation.x = lerp(T.rotation.x, voa ? 0.12 : this.estado === 'cansado' ? 0.3 : -0.12, k); T.position.y = 0.30 + (voa ? sin(t * 15 + 1.6) * 0.02 : this.estado === 'cansado' ? -0.06 + abs(sin(t * 6)) * 0.02 : 0) + (this.alegre ? abs(sin(t * 10)) * 0.08 : 0); this.cab.rotation.set((voa ? -0.1 : 0.1) + sin(t * 2.1) * 0.1, sin(t * 0.9) * 0.45 * (voa ? 0.3 : 1), 0); this.crista.rotation.x = sin(t * 5) * 0.06; this.pernas.forEach((m, i) => { m.rotation.x = lerp(m.rotation.x, voa ? (this.taca.visible ? 0.1 : 1.1) : this.vel > 0.1 ? sin(t * 14 + i * PI) * 0.6 : 0, k); });
  }
}
export function filhote() { const G = new THREE.Group(), m = new Monte(); m.add(geo.esf(0.075, 20), '#f2d79a', [0, 0.075, 0]).add(geo.esf(0.056, 20), '#f7e3b4', [0, 0.165, 0.015]).add(geo.cone(0.014, 0.04), '#e8506a', [0, 0.158, 0.082], [PI / 2, 0, 0]); for (const s of [-1, 1]) m.add(geo.esf(0.011, 10), '#17120f', [s * 0.028, 0.178, 0.058]).add(geo.esf(0.035, 12), '#e6c37c', [s * 0.07, 0.085, 0], [0, 0, 0], [0.4, 1, 1.1]); for (let i = 0; i < 3; i++) m.add(geo.cap(0.004, 0.025), '#6b5030', [(i - 1) * 0.01, 0.23, -0.01], [-0.4, 0, (1 - i) * 0.3]); G.add(m.fim()); return G; }
export const sapo = () => { const m = new Monte(); m.add(geo.esf(0.1, 20), '#5bbf4a', [0, 0.08, 0], [0, 0, 0], [1.1, 0.8, 1]).add(geo.esf(0.075, 18), '#d8f0a8', [0, 0.062, 0.04], [0, 0, 0], [1, 0.7, 1]); for (const s of [-1, 1]) m.add(geo.esf(0.034, 14), '#5bbf4a', [s * 0.05, 0.155, 0.035]).add(geo.esf(0.026, 14), '#fff', [s * 0.052, 0.16, 0.052]).add(geo.esf(0.015, 10), '#17120f', [s * 0.054, 0.162, 0.073]).add(geo.esf(0.045, 12), '#4cab3c', [s * 0.1, 0.035, 0.0], [0, 0, 0], [0.8, 0.7, 1.5]); return m.fim({ roughness: 0.4 }); };
