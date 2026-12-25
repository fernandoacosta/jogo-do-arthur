// Palco: um chão redondo que muda com a roupa (tatame, quadra, ringue, padel, parque) e as bolas.
import * as THREE from 'three';
import { FONTE } from './pintura.js';
const T = 1024, M = T / 5.2, R = 2.45; // px por metro
const desenhos = {
  tatame(g) { g.fillStyle = '#f0c419'; g.fillRect(-3, -3, 6, 6); const l = 0.9; for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) { g.fillStyle = (i === -2 || i === 1) ? '#e8447c' : '#33363c'; g.fillRect(i * l + 0.006, j * l + 0.006, l - 0.012, l - 0.012); g.fillStyle = 'rgba(255,255,255,.035)'; for (let k = 0; k < 9; k++) g.fillRect(i * l, j * l + k * 0.1, l, 0.05); } },
  quadra(g) { g.fillStyle = '#1c86d1'; g.fillRect(-3, -3, 6, 6); g.fillStyle = '#ffffff0a'; for (let i = -30; i < 30; i++) if (i & 1) g.fillRect(-3, i * 0.1, 6, 0.1); g.strokeStyle = '#fff'; g.lineWidth = 0.055; g.beginPath(); g.arc(0, 0, 1.25, 0, 7); g.moveTo(-3, 0); g.lineTo(3, 0); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 0.07, 0, 7); g.fill(); g.strokeStyle = '#ffd60a'; g.beginPath(); g.moveTo(-3, 1.75); g.lineTo(3, 1.75); g.stroke(); },
  ringue(g) { g.fillStyle = '#c81f2c'; g.fillRect(-3, -3, 6, 6); g.fillStyle = '#efe9dc'; g.fillRect(-1.62, -1.62, 3.24, 3.24); g.strokeStyle = '#f2c230'; g.lineWidth = 0.05; g.strokeRect(-1.5, -1.5, 3, 3); g.fillStyle = '#c81f2c'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i & 1 ? 0.42 : 0.95; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); },
  padel(g) { g.fillStyle = '#1f5fd0'; g.fillRect(-3, -3, 6, 6); for (let i = 0; i < 5000; i++) { g.fillStyle = i & 1 ? 'rgba(255,255,255,.05)' : 'rgba(0,20,60,.08)'; g.fillRect(Math.random() * 6 - 3, Math.random() * 6 - 3, 0.012, 0.03); } g.strokeStyle = '#fff'; g.lineWidth = 0.055; g.beginPath(); g.moveTo(-3, 1.45); g.lineTo(3, 1.45); g.moveTo(0, 1.45); g.lineTo(0, -3); g.stroke(); },
  parque(g) { g.fillStyle = '#63b44a'; g.fillRect(-3, -3, 6, 6); g.fillStyle = '#6fc054'; for (let i = -6; i < 6; i++) if (i & 1) g.fillRect(i * 0.5, -3, 0.5, 6); for (let i = 0; i < 2600; i++) { g.fillStyle = i & 1 ? 'rgba(30,90,20,.13)' : 'rgba(230,255,170,.12)'; g.fillRect(Math.random() * 6 - 3, Math.random() * 6 - 3, 0.012, 0.045); } },
};
const CEU = { tatame: ['#ffd8c4', '#ff8f7a'], quadra: ['#d8f1ff', '#62b8ea'], ringue: ['#ffe6b0', '#f0a040'], padel: ['#e4f7c0', '#8fcf5c'], parque: ['#d9f3ff', '#86cdea'] };
export class Palco {
  constructor(cena) {
    this.cena = cena; this.tex = {}; this.R = R;
    const lat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.7 }), topo = this.topo = new THREE.MeshStandardMaterial({ roughness: 0.72, envMapIntensity: 0.5 });
    const d = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.985, 0.16, 96), lat); d.position.y = -0.0801; d.receiveShadow = true;
    const c = new THREE.Mesh(new THREE.CircleGeometry(R - 0.035, 96), topo); c.rotation.x = -Math.PI / 2; c.position.y = 0.0006; c.receiveShadow = true;
    // o círculo usa uv 0..1; a textura é desenhada em metros
    const base = new THREE.Mesh(new THREE.CircleGeometry(9, 64), this.sombraMat = new THREE.ShadowMaterial({ opacity: 0.16 })); base.rotation.x = -Math.PI / 2; base.position.y = -0.162; base.receiveShadow = true;
    this.G = new THREE.Group(); this.G.add(d, c, base); cena.add(this.G); this.bola = this.fazBola(); this.bolinha = this.fazBolinha(); cena.add(this.bola, this.bolinha);
  }
  usar(nome) {
    if (this.nome === nome) return; this.nome = nome;
    if (!this.tex[nome]) { const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d'); g.translate(T / 2, T / 2); const e = T / (2 * (R - 0.035)); g.scale(e, e); desenhos[nome](g); const t = this.tex[nome] = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; }
    this.topo.map = this.tex[nome]; this.topo.needsUpdate = true;
  }
  ceu() { return [CEU[this.nome][1], CEU[this.nome][0]];
  }
  fazBola() {
    const f = (1 + Math.sqrt(5)) / 2, v = []; for (const a of [-1, 1]) for (const b of [-f, f]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
    const V = v.map(q => new THREE.Vector3(...q).normalize()), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), im = g.createImageData(512, 256), p = new THREE.Vector3();
    for (let y = 0; y < 256; y++) for (let x = 0; x < 512; x++) { const t = y / 256 * Math.PI, a = x / 512 * 2 * Math.PI; p.set(-Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)); const d = V.map(q => q.dot(p)).sort((m, n) => n - m), i = (y * 512 + x) * 4, s = d[0] > 0.935 ? 28 : d[0] - d[1] < 0.02 && d[0] < 0.94 ? 188 : 250; im.data.set([s, s, s + 3, 255], i); }
    g.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 40, 28), new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 })); m.castShadow = true; m.visible = false; m.userData = { vel: new THREE.Vector3(), livre: 0, r: 0.1 }; return m;
  }
  fazBolinha() { const m = new THREE.Mesh(new THREE.SphereGeometry(0.036, 24, 18), new THREE.MeshStandardMaterial({ color: '#d8f53a', roughness: 0.8, emissive: '#5a6a00', emissiveIntensity: 0.25 })); m.castShadow = true; m.visible = false; m.userData = { vel: new THREE.Vector3(), livre: 0, r: 0.036 }; return m; }
  mover(b, dt) {
    const u = b.userData; if (u.livre <= 0) return; u.livre -= dt; u.vel.y -= 9 * dt; b.position.addScaledVector(u.vel, dt); b.rotateOnWorldAxis(new THREE.Vector3(u.vel.z, 0, -u.vel.x).normalize(), Math.hypot(u.vel.x, u.vel.z) / u.r * dt * 0.6);
    if (b.position.y < u.r && u.vel.y < 0 && Math.hypot(b.position.x, b.position.z) < R) { b.position.y = u.r; u.vel.y *= -0.6; u.vel.multiplyScalar(0.86); }
    if (b.position.y < -6) b.visible = false;
  }
}
