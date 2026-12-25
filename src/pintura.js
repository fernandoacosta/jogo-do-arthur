// Pintura de tecidos: desenha em coordenadas do mundo (metros), frente e costas.
import * as THREE from 'three';
export const FONTE = '"Baloo 2", "Arial Rounded MT Bold", sans-serif';

export function tecido(regiao, pintar, { lado = 1024 } = {}) {
  const [x0, y0, x1, y1] = regiao, c = document.createElement('canvas'), e = lado / (x1 - x0);
  c.width = lado * 2; c.height = Math.round((y1 - y0) * e);
  const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const costas of [false, true]) {
    const X = x => (x - x0) * e + (costas ? lado : 0), Y = y => (y1 - y) * e;
    const via = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); };
    const T = {
      g, costas, e, X, Y,
      fundo: cor => { g.fillStyle = cor; g.fillRect(costas ? lado : 0, 0, lado, c.height); },
      ret: (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(X(x), Y(y + h), w * e, h * e); },
      poli: (pts, cor) => { via(pts); g.closePath(); g.fillStyle = cor; g.fill(); },
      linha: (pts, cor, w, tracejado) => { via(pts); g.strokeStyle = cor; g.lineWidth = w * e; g.setLineDash(tracejado ? [w * e * 3, w * e * 3] : []); g.stroke(); g.setLineDash([]); },
      curva: (a, b, d, cor, w) => { g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(b[0]), Y(b[1]), X(d[0]), Y(d[1])); g.strokeStyle = cor; g.lineWidth = w * e; g.stroke(); },
      circ: (x, y, r, cor, borda, w = 0) => { g.beginPath(); g.arc(X(x), Y(y), r * e, 0, 7); if (cor) { g.fillStyle = cor; g.fill(); } if (borda) { g.strokeStyle = borda; g.lineWidth = w * e; g.stroke(); } },
      estrela: (x, y, r, cor) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = (i % 2 ? 0.45 : 1) * r * e; g.lineTo(X(x) + Math.cos(a) * q, Y(y) + Math.sin(a) * q); } g.closePath(); g.fillStyle = cor; g.fill(); },
      texto: (s, x, y, tam, cor, { rot = 0, borda, w = 0.004, peso = 800 } = {}) => {
        g.save(); g.translate(X(x), Y(y)); g.rotate(-rot * Math.PI / 180); g.font = `${peso} ${tam * e}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        if (borda) { g.strokeStyle = borda; g.lineWidth = w * e; g.strokeText(s, 0, 0); }
        g.fillStyle = cor; g.fillText(s, 0, tam * e * 0.06); g.restore();
      },
    };
    g.save(); g.beginPath(); g.rect(costas ? lado : 0, 0, lado, c.height); g.clip(); pintar(T); g.restore();
  }
  // trama leve, para não parecer plástico
  g.globalAlpha = 0.016; g.fillStyle = '#000'; for (let y = 0; y < c.height; y += 4) g.fillRect(0, y, c.width, 1.5); g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
