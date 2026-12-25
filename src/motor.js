// Motor: roteiro em "generators" (cada yield espera segundos ou uma condição), atores, câmera, cenário e partículas.
import * as THREE from 'three';
import { Animador, ANIM } from './animacoes.js';
import { V, sin, cos, max, min, abs, PI, atan2, hypot, lim, mist, suave, difAng, geo, estrela, placa, trocaPlaca } from './base.js';
import { CENARIOS } from './cenarios.js';
import { FALAS } from './falas.js';
import { som, musica, voz, cala, duracao, baixa } from './som.js';

export class Ator {
  constructor(J, b, id) { this.J = J; this.b = b; this.id = id; this.a = new Animador(b); this.g = b.grupo; this.vel = 0; this.base = 'parado'; this.expr = null; this.olha = null; this.pisca = 2; this.prox = 1; this.olhar = [0, 0]; this.passoK = b.spec.passo; this.aoEvento = null; }
  get pos() { return this.g.position; }
  get frente() { return V(sin(this.g.rotation.y), 0, cos(this.g.rotation.y)); }
  ocupado() { return this.a.ocupado; }
  tocar(n, f = 0.1) { this.a.tocar(n, f, true); return this; }
  por(x, z, ang = 0, y = 0) { this.pos.set(x, y, z); this.g.rotation.set(0, ang, 0); this.vel = 0; this.g.visible = true; return this; }
  virar(x, z, k = 1) { this.g.rotation.y += difAng(atan2(x - this.pos.x, z - this.pos.z), this.g.rotation.y) * k; }
  ir(x, z, v, dt, perto = 0.08) { const dx = x - this.pos.x, dz = z - this.pos.z, d = hypot(dx, dz); if (d < perto) { this.vel = 0; return true; } this.virar(x, z, min(1, dt * 10)); const p = min(d, v * dt); this.pos.x += dx / d * p; this.pos.z += dz / d * p; this.vel = v; return false; }
  *anda(x, z, v = 1.3, ang) { let t = 0; yield dt => (t += dt) > 12 || this.ir(x, z, v, dt); this.vel = 0; if (ang !== undefined) yield dt => { const d = difAng(ang, this.g.rotation.y); this.g.rotation.y += d * min(1, dt * 10); return abs(d) < 0.05; }; }
  *faz(n, f) { this.tocar(n, f); yield () => this.a.nome !== n; }
  passo(dt) {
    const a = this.a; if (!a.ocupado) a.tocar(this.vel > 1.7 ? 'correr' : this.vel > 0.12 ? 'andar' : this.base, 0.16);
    if (this.olha) { const p = this.olha.pos || this.olha.position || this.olha, d = difAng(atan2(p.x - this.pos.x, p.z - this.pos.z), this.g.rotation.y) * 180 / PI, h = hypot(p.x - this.pos.x, p.z - this.pos.z), alt = this.b.p.cabeca + 0.1; a.olhaY += (max(-55, min(55, d)) - a.olhaY) * min(1, dt * 6); a.olhaX += (max(-32, min(28, atan2(alt - (p.y + (this.olhaH ?? 0.6)), h) * 180 / PI)) - a.olhaX) * min(1, dt * 6); } else { a.olhaY *= 1 - min(1, dt * 7); a.olhaX *= 1 - min(1, dt * 7); }
    a.atualizar(a.nome === 'andar' ? dt * max(0.6, this.vel / 0.95) * this.passoK : a.nome === 'correr' ? dt * this.passoK * max(0.8, min(1.35, this.vel / 2.6)) : dt, n => { if (!this.aoEvento?.(n)) som(n); });
    this.pisca -= dt; if (this.pisca < -0.16) this.pisca = 1.6 + Math.random() * 3.2; this.prox -= dt; if (this.prox < 0) { this.prox = 1 + Math.random() * 2.5; this.olhar = Math.random() < 0.6 ? [0, 0] : [(Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 0.7]; }
    const p = this.pisca < 0 ? 1 - abs(this.pisca + 0.08) / 0.08 : 0; if (this.g.visible) this.b.rosto.set(this.expr || ANIM[a.nome].rosto || (this.id === 'arthur' ? 'sorrisao' : 'feliz'), min(1, p * 1.4), a.ocupado ? [0, 0] : this.olhar);
  }
}

class Particulas {
  constructor(cena) { const n = this.n = 420; this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); this.m.frustumCulled = false; this.p = Array.from({ length: n }, () => ({ v: 0 })); this.i = 0; this.O = new THREE.Object3D(); this.C = new THREE.Color(); this.O.scale.setScalar(0); this.O.updateMatrix(); for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, this.O.matrix); this.m.setColorAt(i, this.C); } cena.add(this.m); }
  solta(x, y, z, vx, vy, vz, cor, tam, vida, g = 5, ar = 1.2) { const i = this.i = (this.i + 1) % this.n; this.p[i] = { x, y, z, vx, vy, vz, tam, v: vida, V: vida, g, ar, r: Math.random() * 6, w: (Math.random() - 0.5) * 14 }; this.m.setColorAt(i, this.C.set(cor)); this.m.instanceColor.needsUpdate = true; this.viva = 1; }
  passo(dt) { if (!this.viva) return; this.viva = 0; const O = this.O; this.p.forEach((q, i) => { if (q.v <= 0) return; this.viva = 1; q.v -= dt; const k = 1 - min(1, q.ar * dt); q.vx *= k; q.vz *= k; q.vy = q.vy * k - q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < 0.012 && q.g > 0) { q.y = 0.012; q.vy = q.vx = q.vz = q.w = 0; } O.position.set(q.x, q.y, q.z); O.rotation.set(q.r += q.w * dt, q.r * 0.7, q.r * 0.3); O.scale.setScalar(q.v > 0 ? q.tam * min(1, q.v / 0.3) : 0); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}
const FESTA = ['#ff5a4d', '#ffcf2e', '#35a7ff', '#43c66b', '#ff8ac2', '#ffffff'];

export class Motor {
  constructor(r, cena, cam, luzes, ctl, hud) {
    Object.assign(this, { r, cena, cam, ctl, hud, ...luzes }); this.t = 0; this.atores = []; this.turma = []; this.cada = new Set(); this.cache = {}; this.co = null; this.esp = undefined; this.pv = V(0, 1, 5); this.pl = V(0, 0.7, 0); this.av = V(0, 1, 5); this.al = V(0, 0.7, 0); this.fov = this.afov = 32; this.kc = 3; this.treme = 0; this.lento = 1; this.irisV = 0; this.irisA = 0; this.part = new Particulas(cena); this.G = new THREE.Group(); cena.add(this.G); this.estr = estrela(0.17); this.estr.visible = false; cena.add(this.estr);
    this.domo = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } }, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 a,b; varying float h; void main(){ gl_FragColor = vec4(mix(b,a,smoothstep(-.02,.55,h)),1.);\n#include <colorspace_fragment>\n}' })); this.domo.renderOrder = -10; cena.add(this.domo);
    const an = this.alvoAnel = new THREE.Mesh(new THREE.RingGeometry(0.30, 0.38, 48), new THREE.MeshBasicMaterial({ color: '#ffe100', transparent: true, opacity: 0.95, depthWrite: false })); an.rotation.x = -PI / 2; an.visible = false; cena.add(an);
  }
  // ----- cenário -----
  cenario(nome) {
    if (this.cen) this.cen.G.visible = false; let c = this.cache[nome]; if (!c) { const G = new THREE.Group(); c = this.cache[nome] = { nome, G, ...CENARIOS[nome](G) }; this.cena.add(G); } c.G.visible = true; this.cen = c;
    const S = (l, q) => { l.color.set(q[0]); l.intensity = q[1]; }; S(this.sol, c.sol); this.solPos = V(...c.sol[2]).normalize().multiplyScalar(12); S(this.contra, c.contra); this.hemi.color.set(c.hemi[0]); this.hemi.groundColor.set(c.hemi[1]); this.hemi.intensity = c.hemi[2]; this.cena.environmentIntensity = c.env; this.ceu(...c.ceu); this.cena.fog = c.nevoa ? new THREE.Fog(c.ceu[1], ...c.nevoa) : null; this.sombra(3.2); return c;
  }
  ceu(a, b) { this.domo.material.uniforms.a.value.set(a); this.domo.material.uniforms.b.value.set(b); if (this.cena.fog) this.cena.fog.color.set(b); }
  sombra(q) { const s = this.sol.shadow.camera; Object.assign(s, { left: -q, right: q, top: q, bottom: -q, near: 1, far: 30 }); s.updateProjectionMatrix(); this.sombraQ = q; }
  // ----- câmera -----
  camera(de, para, { fov = 32, k = 3, ja = false } = {}) { this.segue = null; this.av.set(...de); this.al.set(...para); this.afov = fov; this.kc = k; if (ja) { this.pv.copy(this.av); this.pl.copy(this.al); this.fov = fov; } }
  // ----- roteiro -----
  rodar(gen) { this.co = gen; this.esp = undefined; }
  avanca(dt) { if (!this.co) return; if (typeof this.esp === 'number') { this.esp -= dt; if (this.esp > 0) return; this.esp = undefined; } let v; if (typeof this.esp === 'function') { v = this.esp(dt); if (!v) return; this.esp = undefined; } const co = this.co, q = co.next(v); if (co !== this.co) return; if (q.done) this.co = null; else this.esp = q.value; }
  cadaVez(f) { this.cada.add(f); return () => this.cada.delete(f); }
  *junto(...gs) { const E = gs.map(g => ({ g, e: 0, v: undefined })); yield dt => { for (const x of E) { if (x.fim) continue; if (typeof x.e === 'number') { x.e -= dt; if (x.e > 0) continue; } else if (typeof x.e === 'function') { x.v = x.e(dt); if (!x.v) continue; } const q = x.g.next(x.v); x.v = undefined; if (q.done) x.fim = true; else x.e = q.value; } return E.every(x => x.fim); }; }
  // ----- falas -----
  *fala(id) { const [q, t] = FALAS[id], d = duracao(id) + 0.4; this.dizT = 0; this.hud.legenda(q, t); voz(id, q); if (q === 'P') this.falaPai = d - 0.4; let n = 0, pulou = false; yield dt => (n += dt) >= d || (n > 1.2 && this.ctl.ok && (pulou = true)); if (pulou) { cala(); this.falaPai = 0; } this.hud.legenda(); }
  diz(id, forca = true) { if (!forca && this.dizT > 0) return; const [q, t] = FALAS[id]; this.hud.legenda(q, t); voz(id, q); this.dizT = duracao(id) + 0.5; if (q === 'P') this.falaPai = this.dizT - 0.5; }
  lembrar(id, s = 11) { this.lemb = id && { id, s, t: 0 }; }
  // ----- transição redonda -----
  *fecha() { this.irisA = 0; yield () => this.irisV < 0.002; yield 0.05; }
  abre() { this.irisA = 1; }
  limpa() { this.cada.clear(); this.G.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose?.(); }); this.G.clear(); this.sug = null; this.focoSol = null; for (const u of Object.values(this.ursos || {})) if (u.raq) u.raq.visible = false; this.hud.limpa(); this.lembrar(null); this.dizT = 0; this.falaPai = 0; cala(); this.lento = 1; this.treme = 0; this.estr.visible = false; this.alvoAnel.visible = false; this.segue = null; this.domo.position.set(0, 0, 0); for (const a of this.atores) { a.g.visible = false; a.base = 'parado'; a.expr = null; a.olha = null; a.aoEvento = null; a.olhaH = undefined; a.b.segura = a.b.comMedalha = false; a.a.tocar('parado', 0.01, true); a.g.scale.setScalar(1); a.vel = 0; for (const o of a.extras || []) o.visible = false; } for (const b of this.turma) { b.g.visible = false; b.estado = 'parado'; b.vel = 0; b.alegre = 0; b.g.rotation.set(0, 0, 0); b.faixa?.(null); b.luvas?.(null); } }
  // ----- enfeites -----
  confete(p, n = 60, f = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (0.6 + Math.random() * 2) * f; this.part.solta(p.x, p.y, p.z, cos(a) * v, (2.5 + Math.random() * 3) * f, sin(a) * v, FESTA[i % 6], 0.045 + Math.random() * 0.035, 2 + Math.random(), 4.2, 1.3); } }
  chuva(p, n = 4) { for (let i = 0; i < n; i++) this.part.solta(p.x + (Math.random() - 0.5) * 5, p.y + 3, p.z + (Math.random() - 0.5) * 3, 0, -0.3, 0, FESTA[i % 6 | 0], 0.06, 4, 1.2, 1.1); }
  brilho(p, n = 14, cor = '#ffe36b', f = 1) { for (let i = 0; i < n; i++) { const a = i / n * 6.28, v = (1 + Math.random()) * f; this.part.solta(p.x, p.y, p.z, cos(a) * v, sin(a) * v + 0.6, (Math.random() - 0.5) * v, i % 3 ? cor : '#ffffff', 0.05, 0.5 + Math.random() * 0.3, 1.5, 3); } }
  poeira(p, n = 8, cor = '#e8d2a6') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.part.solta(p.x, p.y + 0.05, p.z, cos(a) * 1.1, 0.4 + Math.random() * 0.8, sin(a) * 1.1, cor, 0.07, 0.45, 1, 3); } }
  bate(forca = 0.02) { this.treme = max(this.treme, forca); this.ctl.vibrar(min(1, forca * 28), 110 + forca * 3500); }
  // controle livre de um ator, relativo à câmera fixa (norte = -Z)
  guia(at, dt, { v = 2.2, R = 99, col = [], x = null, z = null } = {}) { const [mx, my] = this.ctl.mov, m = hypot(mx, my); const pula = at.a.nome === 'pular'; if (at.a.ocupado && !pula) { at.vel = 0; return; } if (!pula && this.ctl.ok) { at.tocar('pular', 0.06); som('pular'); } at.enc = max(0, (at.enc || 0) - dt); if (m > 0.05) at.g.rotation.y += difAng(atan2(mx, my), at.g.rotation.y) * min(1, dt * 13); const al = m > 0.05 ? v * m : 0; at.vel += (al - at.vel) * min(1, dt * 12); const f = at.frente; at.pos.addScaledVector(f, at.vel * dt); for (const [cx, cz, r] of col) { const dx = at.pos.x - cx, dz = at.pos.z - cz, d = hypot(dx, dz), q = r + 0.17; if (d < q && d > 0.001) { at.pos.x = cx + dx / d * q; at.pos.z = cz + dz / d * q; if (m > 0.05) { if (!at.enc) at.lad = (f.x * dz - f.z * dx) > 0 ? -1 : 1; at.enc = 0.4; const w = at.vel * dt * 0.75 * at.lad; at.pos.x += dz / d * w; at.pos.z -= dx / d * w; } } } const h = hypot(at.pos.x, at.pos.z); if (h > R) { at.pos.x *= R / h; at.pos.z *= R / h; } if (x) at.pos.x = lim(at.pos.x, ...x); if (z) at.pos.z = lim(at.pos.z, ...z); }
  // ----- cada quadro -----
  passo(dtR) {
    const c = this.ctl; c.ler(dtR); if (this.antes?.(dtR)) return; const dt = dtR * this.lento; this.t += dt;
    if (this.dizT > 0 && (this.dizT -= dtR) <= 0) this.hud.legenda(); if (this.lemb) { const l = this.lemb; l.t = c.parado > 0 ? l.t + dtR : 0; if (l.t > l.s) { l.t = 0; this.diz(l.id, false); } }
    this.avanca(dt); for (const f of [...this.cada]) f(dt, this.t);
    for (const a of this.atores) if (a.g.visible) a.passo(dt); for (const b of this.turma) if (b.g.visible) b.passo(dt); if (this.falaPai > 0) { this.falaPai -= dtR; const P = this.pai; if (!P.a.ocupado) P.b.rosto.set(sin(this.t * 17) > 0 ? 'sorrisao' : 'feliz', 0, [0, 0]); }
    this.cen?.passo(dt, this.t); this.part.passo(dt); const E = this.estr; if (E.visible) E.rotation.y += dt * 2.4; if (this.alvoAnel.visible) { const s = 1 + sin(this.t * 5) * 0.08; this.alvoAnel.scale.set(s, s, 1); }
    this.segue?.(dt); const k = 1 - Math.exp(-this.kc * dtR); this.pv.lerp(this.av, k); this.pl.lerp(this.al, k); this.fov += (this.afov - this.fov) * k; this.treme *= 1 - min(1, dtR * 9); this.enquadra();
    if (this.irisV !== this.irisA) { this.irisV += lim(this.irisA - this.irisV, -dtR * 1.9, dtR * 1.7); this.hud.iris(suave(this.irisV)); }
  }
  enquadra() { const C = this.cam, as = C.aspect; C.fov = 2 * Math.atan(Math.tan(this.fov * PI / 360) * max(1, min(2.2, 1.55 / as))) * 180 / PI; C.updateProjectionMatrix(); C.position.copy(this.pv); C.position.y += sin(this.t * 70) * this.treme; C.position.x += cos(this.t * 57) * this.treme * 0.6; C.lookAt(this.pl); this.domo.position.copy(C.position); this.sol.target.position.copy(this.focoSol || this.pl); this.sol.target.position.y = 0; this.sol.position.copy(this.sol.target.position).add(this.solPos); this.sol.target.updateMatrixWorld(); }
}
