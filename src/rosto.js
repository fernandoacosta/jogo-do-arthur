// Rosto desenhado: olhos, sobrancelhas, nariz e boca viram um adesivo sobre a cabeça (unidades em milímetros).
// Trocar de expressão é só redesenhar.
import * as THREE from 'three';
import { acaso } from './pelos.js';

// boca: c = canto, u/l = borda de cima e de baixo da abertura, w = largura, dentes
export const EXPRESSOES = {
  serio: { boca: { c: 0, u: 0, l: 0, w: 1 }, sob: 0 },
  feliz: { boca: { c: -3.5, u: 0.5, l: 0.5, w: 1.1 }, sob: 0.1 },
  sorrisao: { boca: { c: -5, u: -1, l: 7, w: 1.14, dentes: 1 }, sob: 0.25, olho: 0.94 },
  uau: { boca: { c: 2, u: -7, l: 13, w: 0.66 }, sob: 1, olho: 1.14 },
  forca: { boca: { c: 1, u: -4, l: 6, w: 1.12, dentes: 2 }, sob: -1, olho: 0.8 },
  concentrado: { boca: { c: 1, u: 0, l: 0, w: 0.92 }, sob: -0.7, olho: 0.86 },
  rindo: { boca: { c: -7, u: -2.5, l: 12.5, w: 1.2, dentes: 1 }, sob: 0.6, fechado: true },
};

export class Rosto {
  constructor(spec) {
    this.s = spec; const [x0, y0, x1, y1] = spec.regiao;
    this.c = document.createElement('canvas'); this.c.width = 1280; this.c.height = Math.round(1280 * (y1 - y0) / (x1 - x0)); this.g = this.c.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const r = acaso(spec.semente || 11); this.pelos = Array.from({ length: 260 }, () => [r(), r(), r(), r()]);
    this.expr = 'feliz'; this.pisca = 0; this.olhar = [0, 0]; this.chave = ''; this.desenhar();
  }
  set(expr, pisca, olhar) {
    const k = expr + (pisca * 6 | 0) + olhar.map(v => Math.round(v * 8)).join(); if (k === this.chave) return;
    this.chave = k; this.expr = expr; this.pisca = (pisca * 6 | 0) / 6; this.olhar = olhar; this.desenhar();
  }
  desenhar() {
    const { g, c, s } = this, [x0, , x1, y1] = s.regiao, u = c.width / (x1 - x0) / 1000, e = EXPRESSOES[this.expr];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(u, 0, 0, u, -x0 * 1000 * u, y1 * 1000 * u); g.lineCap = g.lineJoin = 'round';
    const nuvem = (x, y, rx, ry, cor, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const r = g.createRadialGradient(0, 0, 0, 0, 0, rx); r.addColorStop(0, `rgba(${cor},${a})`); r.addColorStop(0.5, `rgba(${cor},${a * 0.55})`); r.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = r; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore(); };
    const b = s.bochecha, o = s.olho, n = s.nariz;
    for (const l of [-1, 1]) {
      nuvem(l * b.x, -b.y, b.r, b.r * 0.85, '205,80,60', b.a);
      nuvem(l * (o.x - 2), -o.y - 1, o.rx * 1.55, o.ry * 2.1, '120,55,35', 0.2); // sombra suave em volta do olho
    }
    nuvem(0, -n.y + 5, n.l * 1.2, 7, '120,50,30', 0.3); // sombra embaixo do nariz
    for (const l of [-1, 1]) {
      g.fillStyle = 'rgba(58,20,14,.8)'; g.save(); g.translate(l * n.x, -n.y); g.rotate(l * 0.3); g.beginPath(); g.ellipse(0, 0, n.r * 1.35, n.r * 0.72, 0, 0, 7); g.fill(); g.restore();
      g.strokeStyle = 'rgba(130,60,38,.38)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(l * n.l * 0.94, -n.y - 9); g.quadraticCurveTo(l * n.l * 1.13, -n.y - 3, l * n.l * 0.86, -n.y + 1.5); g.stroke();
      this.olho(l, e); this.sobrancelha(l, e);
    }
    this.boca(e.boca, nuvem); this.tex.needsUpdate = true; this.aoMudar?.(e.boca, s.boca);
  }
  olho(l, e) {
    const { g, s } = this, o = s.olho, ab = (1 - this.pisca) * (e.olho || 1), rx = o.rx, ry = o.ry * ab;
    g.save(); g.translate(l * o.x, -o.y); g.scale(l, 1); // +x = canto de fora
    const cimaL = f => { g.moveTo(-rx, 3.2); g.bezierCurveTo(-rx * 0.72, -ry * 1.05 - f, rx * 0.36, -ry * 1.5 - f, rx, -1.4 - f * 0.25); };
    if (e.fechado || ab < 0.22) {
      const h = e.fechado ? -o.ry * 0.95 : o.ry * 0.62; g.strokeStyle = s.tinta; g.lineWidth = o.cilio * 1.3; g.beginPath(); g.moveTo(-rx * 0.94, 3); g.quadraticCurveTo(0, 2 + h * 1.6, rx * 0.98, 0); g.stroke();
      g.lineWidth = o.cilio * 0.6; for (const t of [0.62, 0.8, 0.96]) { g.beginPath(); g.moveTo(rx * t, 1 + h * (1 - t) * 1.2); g.lineTo(rx * (t + 0.12), 1 + h * (1 - t) * 1.2 + (e.fechado ? -4 : 4)); g.stroke(); }
      g.restore(); return;
    }
    const forma = () => { g.beginPath(); cimaL(0); g.bezierCurveTo(rx * 0.66, ry * 1.02, -rx * 0.42, ry * 1.28, -rx, 3.2); g.closePath(); };
    g.save(); forma(); const br = g.createLinearGradient(0, -ry, 0, ry); br.addColorStop(0, '#cfc3bd'); br.addColorStop(0.45, '#fbf7f3'); br.addColorStop(1, '#f6eeea'); g.fillStyle = br; g.fill(); g.clip();
    g.fillStyle = 'rgba(206,110,98,.6)'; g.beginPath(); g.ellipse(-rx * 0.97, 3, 3.2, 2.4, 0, 0, 7); g.fill();
    const R = o.iris, ix = this.olhar[0] * l * rx * 0.3 - rx * 0.02, iy = this.olhar[1] * -o.ry * 0.25 - o.ry * 0.10;
    const gr = g.createRadialGradient(ix, iy + R * 0.5, R * 0.1, ix, iy, R); gr.addColorStop(0, s.iris[0]); gr.addColorStop(0.62, s.iris[1]); gr.addColorStop(1, s.iris[2]);
    g.fillStyle = gr; g.beginPath(); g.arc(ix, iy, R, 0, 7); g.fill();
    g.strokeStyle = 'rgba(190,120,75,.16)'; g.lineWidth = 0.7; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.beginPath(); g.moveTo(ix + Math.cos(a) * R * 0.5, iy + Math.sin(a) * R * 0.5); g.lineTo(ix + Math.cos(a) * R * 0.86, iy + Math.sin(a) * R * 0.86); g.stroke(); }
    g.fillStyle = '#080404'; g.beginPath(); g.arc(ix, iy, R * 0.46, 0, 7); g.fill();
    g.save(); g.translate(0, 0); g.beginPath(); cimaL(0); g.lineTo(rx, -40); g.lineTo(-rx, -40); g.closePath(); g.shadowColor = 'rgba(35,12,8,.75)'; g.shadowBlur = 16; g.shadowOffsetY = 7; g.fillStyle = '#000'; g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - l * R * 0.30, iy - R * 0.30, R * 0.25, R * 0.28, 0, 0, 7); g.fill(); g.globalAlpha = 0.45; g.beginPath(); g.ellipse(ix + l * R * 0.34, iy + R * 0.46, R * 0.2, R * 0.11, -0.5 * l, 0, 7); g.fill(); g.globalAlpha = 1;
    g.restore();
    // pálpebra de cima: linha que engrossa para fora, com cílios e dobrinha
    g.fillStyle = s.tinta; g.beginPath(); cimaL(0); g.lineTo(rx * 1.07, -2.8); g.bezierCurveTo(rx * 0.42, -ry * 1.52 - o.cilio * 1.5, -rx * 0.7, -ry * 1.08 - o.cilio * 0.7, -rx, 3.2); g.fill();
    g.strokeStyle = s.tinta; g.lineWidth = 1.15; if (o.cilios !== 0) for (const t of [0.7, 0.85, 1]) { const x = rx * t, y = -ry * (1.22 - t * 0.98) - 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1.4, y - 1, x + 3, y - 1.8); g.stroke(); }
    g.strokeStyle = 'rgba(105,48,32,.5)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-rx * 0.8, -ry * 0.62 - 3.5); g.bezierCurveTo(-rx * 0.4, -ry * 1.3 - 5, rx * 0.4, -ry * 1.42 - 5.5, rx * 1.08, -ry * 0.35 - 4); g.stroke();
    g.strokeStyle = 'rgba(110,50,38,.42)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-rx * 0.85, ry * 0.62 + 1.6); g.bezierCurveTo(-rx * 0.35, ry * 1.2 + 0.8, rx * 0.55, ry * 0.98 + 0.8, rx * 0.98, 0.2); g.stroke();
    if (o.ruga) { g.strokeStyle = 'rgba(110,50,38,.3)'; for (const a of [-3, 3]) { g.beginPath(); g.moveTo(rx * 1.35, a); g.lineTo(rx * 1.68, a * 1.9); g.stroke(); } }
    g.restore();
  }
  sobrancelha(l, e) { // pelinho por pelinho, mais cheia perto do nariz
    const { g, s } = this, b = s.sobr, k = e.sob, w = b.w, h = b.h;
    g.save(); g.translate(l * b.x, -b.y - Math.max(0, k) * 5); g.scale(l, 1); g.rotate(Math.min(0, k) * -0.2 * -1 * -1 + b.rot); if (k < 0) g.translate(k * 1.5, -k * 3.5);
    const eixo = t => [-w + 2 * w * t, h * 0.12 - Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.72) * h * 0.62 + Math.max(0, t - 0.62) * h * 2.6], gros = t => h * (t < 0.12 ? 0.62 + t * 3 : 0.98 - Math.max(0, t - 0.4) * 1.25);
    g.fillStyle = s.cabelo; g.globalAlpha = 0.5; g.filter = 'blur(5px)'; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) { const [x, y] = eixo(t); g.lineTo(x, y - gros(t) * 0.5); } for (let t = 1; t >= -0.001; t -= 0.05) { const [x, y] = eixo(t); g.lineTo(x, y + gros(t) * 0.5); } g.closePath(); g.fill(); g.filter = 'none';
    g.strokeStyle = s.cabelo;
    for (const [a, q, c, d] of this.pelos) { const t = a * 0.93, [x, y] = eixo(t), yy = y + (q - 0.5) * gros(t) * 0.95, an = -1.0 * (1 - t) ** 2 + (q - 0.5) * -0.5 + (t - 0.4) * 0.9 + (c - 0.5) * 0.2, L = (4.2 + d * 2.6) * (1 - t * 0.35); g.globalAlpha = (0.22 + c * 0.38) * Math.min(1, 0.45 + t * 3.2); g.lineWidth = 0.55 + d * 0.45; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + Math.cos(an) * L * 0.6, yy + Math.sin(an) * L * 0.6, x + L, yy + Math.sin(an) * L * 0.7); g.stroke(); }
    g.globalAlpha = 1; g.restore();
  }
  boca(m, nuvem) {
    const { g, s } = this, b = s.boca, w = b.w * m.w, tu = b.cima, tl = b.baixo, aberta = m.l - m.u > 2;
    g.save(); g.translate(0, -b.y);
    nuvem(0, m.l + tl + 5, w * 0.6, 5, '120,50,35', b.barba ? 0 : 0.26);
    // lábios
    const cor = g.createLinearGradient(0, m.u - tu, 0, m.l + tl); cor.addColorStop(0, b.cor[0]); cor.addColorStop(Math.min(0.5, tu / (tu + tl + m.l - m.u)), b.cor[1]); cor.addColorStop(1, b.cor[2]);
    g.fillStyle = cor; g.beginPath(); g.moveTo(-w, m.c);
    g.bezierCurveTo(-w * 0.62, m.c * 0.6 + (m.u - tu) * 0.55, -w * 0.34, m.u - tu * 1.06, -w * 0.17, m.u - tu * 1.04); g.quadraticCurveTo(0, m.u - tu * 0.62, w * 0.17, m.u - tu * 1.04);
    g.bezierCurveTo(w * 0.34, m.u - tu * 1.06, w * 0.62, m.c * 0.6 + (m.u - tu) * 0.55, w, m.c); g.bezierCurveTo(w * 0.66, m.l + tl * 1.16, w * 0.3, m.l + tl * 1.28, 0, m.l + tl * 1.28); g.bezierCurveTo(-w * 0.3, m.l + tl * 1.28, -w * 0.66, m.l + tl * 1.16, -w, m.c); g.fill();
    const W = w * 0.93, vao = () => { g.beginPath(); g.moveTo(-W, m.c + 0.4); g.bezierCurveTo(-W * 0.45, m.u + (m.u - m.c) * 0.25, W * 0.45, m.u + (m.u - m.c) * 0.25, W, m.c + 0.4); g.bezierCurveTo(W * 0.72, m.l * 1.12, W * 0.35, m.l * 1.22, 0, m.l * 1.22); g.bezierCurveTo(-W * 0.35, m.l * 1.22, -W * 0.72, m.l * 1.12, -W, m.c + 0.4); g.closePath(); };
    if (aberta) {
      vao(); g.fillStyle = '#4e1615'; g.fill(); g.save(); g.clip();
      g.fillStyle = '#c9605b'; g.beginPath(); g.ellipse(0, m.l * 1.2, W * 0.52, (m.l - m.u) * 0.36, 0, 0, 7); g.fill();
      if (m.dentes) this.dentes(W, m, m.dentes === 2 ? (m.l - m.u) * 0.62 : Math.min(s.dentes === 'aparelho' ? 6.4 : 4.9, (m.l - m.u) * 0.56));
      g.restore();
    } else { g.strokeStyle = '#6d2f29'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-w * 0.99, m.c); g.bezierCurveTo(-w * 0.5, m.u + 1.6, -w * 0.18, m.u - 0.6, 0, m.u + 1); g.bezierCurveTo(w * 0.18, m.u - 0.6, w * 0.5, m.u + 1.6, w * 0.99, m.c); g.stroke(); }
    g.fillStyle = 'rgba(255,235,228,.34)'; g.beginPath(); g.ellipse(-w * 0.06, m.l + tl * 0.62, w * 0.3, tl * 0.2, 0, 0, 7); g.fill();
    for (const l of [-1, 1]) nuvem(l * (w + 2), m.c, 6, 6, '110,45,30', 0.4); // cantinhos
    g.restore();
  }
  dentes(W, m, h) {
    const { g, s } = this, ap = s.dentes === 'aparelho', n = 8, t = (ap ? 1.6 : 1.34) * W / n, y = x => m.u + (m.c - m.u) * (x / W) ** 2 * 0.9 - 0.5, cx = (x, a, b, c, r) => { g.beginPath(); g.roundRect(x, a, b, c, r); g.fill(); };
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2) * t, meio = Math.abs(i - n / 2 + 0.5); let H = h * (1 - meio * 0.07); const f = ap ? 0.25 : 0.3;
      if (s.dentes === 'janelinha' && i === n / 2 - 1) H *= 0.55; // o dente da frente que ainda está nascendo
      const c = g.createLinearGradient(0, y(x), 0, y(x) + H); c.addColorStop(0, '#d9cfc4'); c.addColorStop(0.45, '#fdf9f1'); g.fillStyle = c; cx(x + f, y(x + t / 2) - 6, t - f * 2, H + 6, [0, 0, 1.9, 1.9]);
      if (m.dentes === 2) cx(x + f, y(x + t / 2) + H + 0.7, t - f * 2, 14, [1.6, 1.6, 0, 0]); // dentes de baixo, quando ele faz força
    }
    if (ap) { const yy = x => y(x) + h * 0.5; g.strokeStyle = '#8e99a5'; g.lineWidth = 0.9; g.beginPath(); for (let x = -W; x <= W; x += 3) g.lineTo(x, yy(x)); g.stroke(); for (let i = 0; i < n; i++) { const x = (i - n / 2 + 0.5) * t; g.fillStyle = '#77828f'; cx(x - 1.6, yy(x) - 1.8, 3.2, 3.6, 0.7); g.fillStyle = '#e6ecf1'; cx(x - 1, yy(x) - 1.3, 2, 1.3, 0.4); } }
  }
}
