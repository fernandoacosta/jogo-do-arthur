// Peças de brinquedo: formas simples coladas numa malha só, estrela, taça, balão, placas de botão.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { FONTE } from './pintura.js';

export const { sin, cos, max, min, abs, PI, hypot, atan2, floor } = Math;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const lim = (x, a = 0, b = 1) => min(b, max(a, x));
export const mist = (a, b, t) => a + (b - a) * t;
export const suave = t => { t = lim(t); return t * t * (3 - 2 * t); };
export const sorte = (a, b) => a + Math.random() * (b - a);
export const difAng = (a, b) => ((a - b + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
export const semente = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const cacheM = {};
export const M = (cor, o = {}) => cacheM[cor + JSON.stringify(o)] ||= new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75, envMapIntensity: 0.5, ...o });
export const geo = {
  esf: (r = 1, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), cil: (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 20) => new THREE.ConeGeometry(r, h, n),
  cx: (x, y, z, r = 0.03) => new RoundedBoxGeometry(x, y, z, 2, min(r, x / 2.01, y / 2.01, z / 2.01)), cap: (r, h) => new THREE.CapsuleGeometry(r, h, 5, 12), rosca: (R, r) => new THREE.TorusGeometry(R, r, 10, 28), torno: p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 32),
};
export const peca = (g, cor, p = [0, 0, 0], o = {}) => { const m = new THREE.Mesh(g, cor.isMaterial ? cor : M(cor, o)); m.position.set(...p); m.castShadow = m.receiveShadow = true; return m; };

// Junta muitas formas coloridas numa malha só (leve para a placa de vídeo)
export class Monte {
  constructor() { this.l = []; }
  add(g, cor, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
    g = (g.index ? g.toNonIndexed() : g.clone()); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.morphAttributes = {};
    g.applyMatrix4(new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)));
    const c = new THREE.Color(cor), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.l.push(g); return this;
  }
  fim({ sombra = true, ...o } = {}) { const m = new THREE.Mesh(mergeGeometries(this.l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, envMapIntensity: 0.45, ...o })); m.castShadow = sombra; m.receiveShadow = true; this.l = []; return m; }
}

export const tela = (w, h, f, repete) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); } return t; };

export function estrela(r = 0.18, cor = '#ffd21f') {
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 + PI / 2, q = i & 1 ? r * 0.52 : r; s[i ? 'lineTo' : 'moveTo'](cos(a) * q, sin(a) * q); } s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: r * 0.22, bevelEnabled: true, bevelSize: r * 0.16, bevelThickness: r * 0.16, bevelSegments: 4 }); g.center();
  return peca(g, new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.35, roughness: 0.3, metalness: 0.2, envMapIntensity: 1 }));
}
export function taca(e = 1) {
  const G = new THREE.Group(), ouro = new THREE.MeshStandardMaterial({ color: '#ffc21a', metalness: 0.75, roughness: 0.22, envMapIntensity: 1.7, side: THREE.DoubleSide });
  G.add(peca(geo.torno([[0, 0.13], [0.03, 0.13], [0.035, 0.17], [0.09, 0.20], [0.125, 0.27], [0.14, 0.38], [0.148, 0.385], [0.140, 0.39], [0.128, 0.38], [0.11, 0.28], [0, 0.21]]), ouro), peca(geo.torno([[0, 0.05], [0.075, 0.05], [0.07, 0.07], [0.03, 0.09], [0.028, 0.13], [0, 0.13]]), ouro), peca(geo.cx(0.17, 0.055, 0.17, 0.012), '#5a2f1d', [0, 0.027, 0]));
  for (const s of [-1, 1]) { const a = peca(new THREE.TorusGeometry(0.058, 0.013, 10, 24, PI * 1.25), ouro, [s * 0.135, 0.30, 0]); a.rotation.z = s > 0 ? -PI * 0.62 : PI * 0.37; G.add(a); }
  G.estrelas = Array.from({ length: 6 }, (_, i) => { const a = (i - 2.5) * 0.42, m = estrela(0.024, '#fff6cf'); m.position.set(sin(a) * 0.137, 0.315, cos(a) * 0.137); m.rotation.y = a; G.add(m); return m; });
  G.scale.setScalar(e); return G;
}
export function balao(cor) { const G = new THREE.Group(), m = peca(geo.esf(0.2, 24), cor, [0, 0, 0], { roughness: 0.25, envMapIntensity: 1 }); m.scale.y = 1.15; G.add(m, peca(geo.cone(0.03, 0.05), cor, [0, -0.245, 0])); return G; }
export function osso() { const m = new Monte(); m.add(geo.cap(0.032, 0.15), '#fff6e3', [0, 0, 0], [0, 0, PI / 2]); for (const x of [-1, 1]) for (const y of [-1, 1]) m.add(geo.esf(0.044, 14), '#fff6e3', [x * 0.095, y * 0.034, 0]); return m.fim({ emissive: '#6b5a30', emissiveIntensity: 0.35 }); }
export function chapeu(e = 1) { const m = new Monte(); m.add(geo.torno([[0, 0.075], [0.06, 0.08], [0.10, 0.065], [0.115, 0.0], [0.2, -0.008], [0.235, 0.012], [0.238, 0.004], [0.2, -0.018], [0, -0.012]]), '#2b2421').add(geo.cil(0.1165, 0.1185, 0.022, 32), '#8a5a33', [0, 0.014, 0]); const q = m.fim({ side: THREE.DoubleSide }); q.scale.setScalar(e); return q; }

// ---------- placas de botão (3D), iguais às do controle ligado ----------
const CORES = { x: '#7aa7ff', o: '#ff6f6f', q: '#ff8fd0', t: '#48d6a8' }, SETA = { esq: PI, dir: 0, cima: -PI / 2, baixo: PI / 2 }, TECLA = { x: 'baixo', o: 'dir', q: 'esq', t: 'cima' }, XB = { x: ['A', '#5fd35a'], o: ['B', '#ff5b4d'], q: ['X', '#4aa3ff'], t: ['Y', '#ffcf3a'] };
export function pintaBotao(g, w, nome, tipo) {
  const c = w / 2, r = w * 0.44; g.clearRect(0, 0, w, w); g.fillStyle = '#17171b'; g.strokeStyle = '#fff'; g.lineWidth = w * 0.05; g.beginPath(); if (tipo === 'teclado') g.roundRect(c - r, c - r, r * 2, r * 2, w * 0.17); else g.arc(c, c, r, 0, 7); g.fill(); g.stroke(); g.lineCap = g.lineJoin = 'round';
  const seta = (a, cor) => { g.save(); g.translate(c, c); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(w * 0.25, 0); g.lineTo(-w * 0.02, -w * 0.23); g.lineTo(-w * 0.02, -w * 0.09); g.lineTo(-w * 0.23, -w * 0.09); g.lineTo(-w * 0.23, w * 0.09); g.lineTo(-w * 0.02, w * 0.09); g.lineTo(-w * 0.02, w * 0.23); g.closePath(); g.fill(); g.restore(); };
  if (SETA[nome] !== undefined) return seta(SETA[nome], '#ffd60a');
  if (nome === 'espaco' || (tipo === 'teclado' && nome === 'ok')) { g.fillStyle = '#ffd60a'; g.font = `800 ${w * 0.2}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Espaço', c, c + w * 0.02); return; }
  if (nome === 'ok') nome = 'x';
  if (tipo === 'teclado') return seta(SETA[TECLA[nome]], CORES[nome]);
  if (tipo === 'xbox') { g.fillStyle = XB[nome][1]; g.font = `800 ${w * 0.58}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(XB[nome][0], c, c + w * 0.04); return; }
  g.strokeStyle = CORES[nome]; g.lineWidth = w * 0.075; g.beginPath(); const q = w * 0.17;
  if (nome === 'x') { g.moveTo(c - q, c - q); g.lineTo(c + q, c + q); g.moveTo(c + q, c - q); g.lineTo(c - q, c + q); } else if (nome === 'o') g.arc(c, c, q * 1.2, 0, 7); else if (nome === 'q') g.rect(c - q, c - q, q * 2, q * 2); else { g.moveTo(c, c - q * 1.3); g.lineTo(c + q * 1.25, c + q * 0.85); g.lineTo(c - q * 1.25, c + q * 0.85); g.closePath(); } g.stroke();
}
const cacheB = {};
export function placa(nome, tipo, tam = 0.32) { const k = nome + tipo; cacheB[k] ||= tela(160, 160, (g, w) => pintaBotao(g, w, nome, tipo)); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cacheB[k], depthTest: false, transparent: true })); s.scale.setScalar(tam); s.renderOrder = 20; s.userData.tam = tam; return s; }
export const trocaPlaca = (s, nome, tipo) => { const k = nome + tipo; cacheB[k] ||= tela(160, 160, (g, w) => pintaBotao(g, w, nome, tipo)); s.material.map = cacheB[k]; };
export const urlBotao = (nome, tipo) => { const k = nome + tipo; cacheB[k] ||= tela(160, 160, (g, w) => pintaBotao(g, w, nome, tipo)); return cacheB[k].url ||= cacheB[k].image.toDataURL(); };
