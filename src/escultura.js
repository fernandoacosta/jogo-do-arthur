// Escultura: formas matemáticas (SDF) que se fundem como massinha e viram malha lisa.
// Cada forma pode pertencer a um osso; daí sai sozinho o peso da pele no esqueleto.
import * as THREE from 'three';

const { abs, min, max, sqrt, hypot, exp, sign } = Math;
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smin = (a, b, k) => { if (k <= 0) return min(a, b); const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k / 4; };
export const smax = (a, b, k) => -smin(-a, -b, k);

// ---------- formas ----------
const girar = (f, c, rot) => {
  if (!rot) return f;
  const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot.map(g => g * Math.PI / 180))).transpose().elements;
  return (x, y, z) => {
    x -= c[0]; y -= c[1]; z -= c[2];
    return f(m[0] * x + m[4] * y + m[8] * z + c[0], m[1] * x + m[5] * y + m[9] * z + c[1], m[2] * x + m[6] * y + m[10] * z + c[2]);
  };
};
export const elip = (c, r, rot) => girar((x, y, z) => {
  x -= c[0]; y -= c[1]; z -= c[2];
  const a = hypot(x / r[0], y / r[1], z / r[2]);
  const b = hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return b < 1e-6 ? -min(r[0], r[1], r[2]) : a * (a - 1) / b;
}, c, rot);
export const cap = (a, b, ra, rb = ra) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz || 1e-9;
  return (x, y, z) => {
    x -= a[0]; y -= a[1]; z -= a[2];
    const h = clamp((x * dx + y * dy + z * dz) / q);
    x -= dx * h; y -= dy * h; z -= dz * h;
    return sqrt(x * x + y * y + z * z) - (ra + (rb - ra) * h);
  };
};
// cilindro de pontas retas (bom para mangas, barras e canos)
export const tubo = (a, b, ra, rb = ra, r = 0.006) => {
  const L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), d = [0, 1, 2].map(i => (b[i] - a[i]) / L);
  return (x, y, z) => {
    x -= a[0]; y -= a[1]; z -= a[2];
    const t = x * d[0] + y * d[1] + z * d[2];
    const rad = sqrt(max(0, x * x + y * y + z * z - t * t));
    const u = rad - mix(ra, rb, clamp(t / L)) + r, v = abs(t - L / 2) - L / 2 + r;
    return min(max(u, v), 0) + hypot(max(u, 0), max(v, 0)) - r;
  };
};
export const caixa = (c, h, r = 0.01, rot) => girar((x, y, z) => {
  const a = abs(x - c[0]) - h[0] + r, b = abs(y - c[1]) - h[1] + r, d = abs(z - c[2]) - h[2] + r;
  return min(max(a, b, d), 0) + hypot(max(a, 0), max(b, 0), max(d, 0)) - r;
}, c, rot);
export const anel = (c, R, r, rot, ex = 1) => girar((x, y, z) => {
  x = (x - c[0]) / ex; y -= c[1]; z -= c[2];
  return hypot(hypot(x, z) - R, y) - r;
}, c, rot);

// peça de forma: f, osso, k = maciez da fusão, menos = subtrai
export const F = (f, osso, k = 0.02, menos = false) => ({ f, osso, k, menos });
export const juntar = (formas, mod) => {
  const n = formas.length;
  const g = (x, y, z) => {
    let d = 1e3;
    for (let i = 0; i < n; i++) { const p = formas[i], e = p.f(x, y, z); d = p.menos ? smax(d, -e, p.k) : smin(d, e, p.k); }
    return mod ? mod(d, x, y, z) : d;
  };
  g.formas = formas;
  return g;
};

// ---------- SDF -> malha (surface nets) ----------
export function malha(f, caixaLim, h, { ao = null, aoForca = 1, tinta = null, pesos = null, ossos = null, pesoK = 0.02, uv = null } = {}) {
  const [a, b] = caixaLim, N = [0, 1, 2].map(i => Math.ceil((b[i] - a[i]) / h / 4) * 4 + 1), [nx, ny, nz] = N;
  const D = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k), B = 4, folga = h * B * 1.9;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(a[0] + (i + 2) * h, a[1] + (j + 2) * h, a[2] + (k + 2) * h), longe = abs(c) > folga;
    for (let r = k; r < min(k + B, nz); r++) for (let q = j; q < min(j + B, ny); q++) for (let p = i; p < min(i + B, nx); p++)
      D[id(p, q, r)] = longe ? sign(c) : f(a[0] + p * h, a[1] + q * h, a[2] + r * h);
  }
  const V = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const quinas = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const arestas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0;
    for (let q = 0; q < 8; q++) { v[q] = D[id(i + quinas[q][0], j + quinas[q][1], k + quinas[q][2])]; if (v[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [p, q] of arestas) if ((v[p] < 0) !== (v[q] < 0)) {
      const t = v[p] / (v[p] - v[q]);
      x += mix(quinas[p][0], quinas[q][0], t); y += mix(quinas[p][1], quinas[q][1], t); z += mix(quinas[p][2], quinas[q][2], t); n++;
    }
    V[id(i, j, k)] = pos.length / 3;
    pos.push(a[0] + (i + x / n) * h, a[1] + (j + y / n) * h, a[2] + (k + z / n) * h);
  }
  const quad = (p, q, r, s, inv) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; inv ? idx.push(p, r, q, p, s, r) : idx.push(p, q, r, p, r, s); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const d = D[id(i, j, k)] < 0;
    if (d !== D[id(i + 1, j, k)] < 0) quad(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], !d);
    if (d !== D[id(i, j + 1, k)] < 0) quad(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], !d);
    if (d !== D[id(i, j, k + 1)] < 0) quad(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], !d);
  }
  const n = pos.length / 3, nor = new Float32Array(n * 3), e = h * 0.6;
  const grad = (x, y, z) => {
    const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = hypot(gx, gy, gz) || 1;
    return [gx / l, gy / l, gz / l, l / (2 * e)];
  };
  const cor = new Float32Array(n * 3).fill(1), C = new THREE.Color();
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], g = grad(x, y, z);
    const passo = clamp(f(x, y, z) / max(g[3], 0.5), -h, h) * 0.8;
    x -= g[0] * passo; y -= g[1] * passo; z -= g[2] * passo; g = grad(x, y, z);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    nor[i * 3] = g[0]; nor[i * 3 + 1] = g[1]; nor[i * 3 + 2] = g[2];
    if (tinta) { C.set(tinta(x, y, z, g)); cor[i * 3] = C.r; cor[i * 3 + 1] = C.g; cor[i * 3 + 2] = C.b; }
    if (ao) {
      let o = 0;
      for (let s = 1; s <= 4; s++) { const t = 0.012 * s * s * 0.6 + 0.004; o += max(0, t - ao(x + g[0] * t, y + g[1] * t, z + g[2] * t)) / t / s; }
      const s = 1 - clamp(o / 2.08) * 0.62 * aoForca;
      cor[i * 3] *= s; cor[i * 3 + 1] *= mix(s, s * s, 0.35); cor[i * 3 + 2] *= mix(s, s * s, 0.45);
    }
  }
  let geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
  if (pesos) {
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    const dona = pesos.filter(p => p.osso && !p.menos);
    for (let i = 0; i < n; i++) {
      const w = new Map();
      for (const p of dona) {
        const q = exp(-max(p.f(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), -pesoK) / pesoK), o = ossos.indexOf(p.osso);
        w.set(o, max(w.get(o) || 0, q));
      }
      const t = [...w].sort((p, q) => q[1] - p[1]).slice(0, 4), s = t.reduce((p, q) => p + q[1], 0) || 1;
      t.forEach(([o, q], j) => { si[i * 4 + j] = o; sw[i * 4 + j] = q / s; });
    }
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  }
  geo.setIndex(idx);
  if (uv) geo = projetar(geo, uv);
  return geo;
}

// Textura "carimbada" de frente e de costas: metade esquerda da imagem = frente, direita = costas.
function projetar(geo, [x0, y0, x1, y1]) {
  geo = geo.toNonIndexed();
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let t = 0; t < p.count; t += 3) {
    const frente = n.getZ(t) + n.getZ(t + 1) + n.getZ(t + 2) >= 0;
    for (let i = t; i < t + 3; i++) {
      const u = (p.getX(i) - x0) / (x1 - x0);
      uv[i * 2] = frente ? u * 0.5 : 0.5 + (1 - u) * 0.5;
      uv[i * 2 + 1] = (p.getY(i) - y0) / (y1 - y0);
    }
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

// Adesivo: uma folha que cola na superfície vista de frente (usada no rosto).
export function adesivo(f, [x0, y0, x1, y1], zMax, n = 56, afasta = 0.0025) {
  const pos = [], nor = [], uv = [], idx = [], ok = [], e = 0.004;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x = mix(x0, x1, i / n), y = mix(y0, y1, j / n); let z = zMax, d = 1, s = 0;
    while (s++ < 60 && (d = f(x, y, z)) > 0.0004 && z > -0.05) z -= d * 0.7;
    const g = new THREE.Vector3(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize();
    pos.push(x + g.x * afasta, y + g.y * afasta, z + g.z * afasta); nor.push(g.x, g.y, g.z); uv.push(i / n, j / n);
    ok.push(d < 0.004 && g.z > 0.12);
  }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    if (ok[a] && ok[b] && ok[c] && ok[d]) idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
