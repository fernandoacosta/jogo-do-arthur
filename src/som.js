// Som: efeitos e músicas feitos na hora (sem arquivos) + as falas gravadas da pasta "vozes".
import DUR from './vozes.json';
let c, mestre, mus, fx, mudo = false;
const { sin, PI } = Math;
export const ctx = () => {
  try { if (!c) { c = new AudioContext(); const k = c.createDynamicsCompressor(); mestre = c.createGain(); mestre.gain.value = mudo ? 0 : 0.9; mestre.connect(k).connect(c.destination); mus = c.createGain(); mus.gain.value = 0.42; mus.connect(mestre); fx = c.createGain(); fx.connect(mestre); } if (c.state === 'suspended' && !document.hidden) c.resume(); } catch { } return c;
};
export const ligado = () => c?.state === 'running';
const nota = (f, t, d, tipo = 'sine', v = 0.12, f2, onde, abs) => { const a = ctx(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), s = abs ?? a.currentTime + t; o.type = tipo; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(v, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, s + d); o.connect(g).connect(onde || fx); o.start(s); o.stop(s + d + 0.02); };
let ruido; const chiado = (d, v, corte, tipo = 'lowpass', onde, abs, t = 0) => { const a = ctx(); if (!a) return; if (!ruido) { ruido = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = ruido.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), q = abs ?? a.currentTime + t; s.buffer = ruido; f.type = tipo; f.frequency.value = corte; g.gain.setValueAtTime(v, q); g.gain.exponentialRampToValueAtTime(0.0001, q + d); s.connect(f).connect(g).connect(onde || fx); s.start(q, Math.random() * 0.5); s.stop(q + d + 0.02); };
const lista = (fs, dt, d, tipo, v) => fs.forEach((f, i) => nota(f, i * dt, d, tipo, v));
const SONS = {
  pular: () => nota(260, 0, 0.18, 'triangle', 0.12, 620), plim: () => { nota(784, 0, 0.16); nota(1175, 0.09, 0.3); }, viva: () => lista([523, 659, 784, 1047], 0.09, 0.22, 'triangle', 0.13),
  tum: () => { nota(170, 0, 0.13, 'sine', 0.35, 55); chiado(0.09, 0.25, 1800); }, pancada: () => { nota(120, 0, 0.3, 'sine', 0.45, 38); chiado(0.22, 0.4, 700); }, chute: () => { nota(210, 0, 0.12, 'sine', 0.35, 70); chiado(0.06, 0.2, 2600); }, raquete: () => { nota(420, 0, 0.09, 'triangle', 0.3, 180); chiado(0.05, 0.25, 4200); }, sapato: () => { nota(190, 0, 0.06, 'triangle', 0.22, 90); chiado(0.03, 0.2, 3200); }, troca: () => { nota(440, 0, 0.08, 'triangle', 0.1); nota(660, 0.06, 0.12, 'triangle', 0.1); },
  pega: () => { nota(988, 0, 0.08, 'triangle', 0.13); nota(1319, 0.06, 0.22, 'triangle', 0.13); }, moeda: () => { nota(1175, 0, 0.06, 'triangle', 0.09); nota(1568, 0.05, 0.15, 'triangle', 0.09); }, estoura: () => { chiado(0.12, 0.45, 3000); nota(700, 0, 0.1, 'triangle', 0.2, 200); }, errou: () => { nota(300, 0, 0.16, 'triangle', 0.13, 220); nota(220, 0.14, 0.24, 'triangle', 0.13, 150); },
  latido: () => { for (const t of [0, 0.2]) { nota(620, t, 0.09, 'sawtooth', 0.09, 330); chiado(0.07, 0.1, 1800, 'bandpass', null, null, t); } }, quero: () => { for (const t of [0, 0.26, 0.52]) { nota(1250, t, 0.09, 'square', 0.035, 1900); nota(1900, t + 0.09, 0.12, 'square', 0.035, 1350); } }, coaxa: () => { for (const t of [0, 0.16]) nota(150, t, 0.12, 'square', 0.07, 95); }, urso: () => nota(150, 0, 0.35, 'sawtooth', 0.07, 95), riso: () => { for (let i = 0; i < 5; i++) nota(300 - i * 14, i * 0.11, 0.08, 'triangle', 0.13, 230); },
  asa: () => chiado(0.13, 0.12, 900), folhas: () => { chiado(0.16, 0.14, 4200, 'highpass'); chiado(0.14, 0.1, 5200, 'highpass', null, null, 0.12); }, cavar: () => chiado(0.1, 0.2, 1300, 'bandpass'), puxa: () => nota(230, 0, 0.09, 'triangle', 0.13, 290), apito: () => { nota(2300, 0, 0.3, 'square', 0.05, 2350); nota(2300, 0.35, 0.4, 'square', 0.05, 2350); }, sobe: () => nota(320, 0, 0.5, 'triangle', 0.13, 1300), desce: () => nota(1000, 0, 0.5, 'triangle', 0.12, 240),
  torcida: () => { chiado(1.5, 0.16, 1100, 'bandpass'); chiado(1.3, 0.1, 2000, 'bandpass', null, null, 0.1); for (let i = 0; i < 7; i++) nota(480 + Math.random() * 420, Math.random() * 0.35, 0.5, 'triangle', 0.022, 760 + Math.random() * 300); }, fogos: () => { nota(300, 0, 0.45, 'sine', 0.06, 1500); chiado(0.6, 0.4, 1400, 'lowpass', null, null, 0.45); }, estrela: () => { lista([523, 659, 784, 1047, 1319, 1568], 0.085, 0.45, 'triangle', 0.13); lista([1047, 1319, 1568, 2093], 0.12, 0.7, 'sine', 0.07); }, menu: () => nota(620, 0, 0.07, 'triangle', 0.1), ok: () => { nota(660, 0, 0.08, 'triangle', 0.13); nota(990, 0.07, 0.18, 'triangle', 0.13); }, tic: () => nota(880, 0, 0.06, 'triangle', 0.12), vai: () => nota(1320, 0, 0.35, 'triangle', 0.16),
};
export const som = n => { if (!J_mudoTeste) SONS[n]?.(); };
let J_mudoTeste = false; export const semSom = v => { J_mudoTeste = v; };

// ---------- músicas: 16 passos por compasso; números = graus da escala; "-" segura a nota ----------
const ESC = { maior: [0, 2, 4, 5, 7, 9, 11], menor: [0, 2, 3, 5, 7, 8, 10], penta: [0, 3, 5, 7, 10] };
const T = {
  mapa: { bpm: 100, tom: 60, esc: 'maior', ac: [1, 6, 4, 5], mel: ['5---3-5-8---7-5-', '6---5-3-1-------', '4---6-8-a---8-6-', '7---5-7-9-------'], b: 'x.....x.x.......', h: '..x...x...x...x.', baixo: 'r.....r.5.....5.', v: 'sine', arp: 1 },
  parque: { bpm: 112, tom: 62, esc: 'maior', ac: [1, 1, 4, 5, 1, 6, 4, 5], mel: ['1.3.5...5.6.5...', '3.5.8.......5...', '6.6.8.6.5...4...', '5---....2.3.4...', '3.5.8...8.9.8...', '6.8.a.......8...', '9.8.6.5.6...4...', '5.4.3.2.1.......'], b: 'x.......x.......', c: '....x.......x...', h: '..x...x...x...x.', baixo: 'r...5...r...5...', v: 'triangle' },
  futsal: { bpm: 116, tom: 57, esc: 'maior', ac: [1, 4, 5, 1, 6, 4, 5, 5], mel: ['5..5..6.5.3.1...', '6..6..8.6.4.....', '7..7..9.7.5.2...', '3..2..1.........', '8..8..a.8.6.....', '6..8..6.4.6.....', '5.5.6.7.9..7..5.', '7---....5.6.7...'], b: 'x..x..x.x..x..x.', c: '..x..x.x..x..x.x', h: 'x.xxx.xxx.xxx.xx', baixo: 'r..r..5.r..r..5.', v: 'triangle', surdo: 1 },
  judo: { bpm: 94, tom: 57, esc: 'penta', ac: [1, 1, 3, 4], mel: ['1...3.4.5---4.3.', '4.3.1-------....', '5...6.5.4---3.4.', '3.1.2.1---------'], b: 'x.....x.x.x.....', t: '....x.......x.xx', baixo: 'r-------r-------', v: 'triangle', grave: 1 },
  muay: { bpm: 126, tom: 55, esc: 'penta', ac: [1, 1, 4, 5], mel: ['1.1.3.1.4.3.1...', '5.5.4.3.4.......', '6.6.5.4.5.4.3...', '4.3.1.3.1.......'], b: 'x...x...x...x...', c: '....x.......x...', t: '..x...x...x..xx.', h: 'x.x.x.x.x.x.x.x.', baixo: 'r.r.r.5.r.r.r.5.', v: 'square', vol: 0.55 },
  padel: { bpm: 122, tom: 60, esc: 'maior', ac: [1, 5, 6, 4], mel: ['5.8.5.3.5...3...', '7.5.7.9.7.......', '6.8.a.8.6...5...', '4.6.8.6.5.4.3.2.'], b: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...xx', baixo: 'r..r..r.5..5..r.', v: 'triangle', arp: 1 },
  festa1: { bpm: 84, tom: 57, esc: 'maior', ac: [1, 5, 5, 1, 1, 4, 5, 1], mel: ['5.5.5.6.5.3.1...', '2.2.2.3.4.2.....', '5.4.5.6.7.6.5.4.', '3.4.3.2.1.......', '8.8.8.7.8.5.3...', '6.6.8.6.5.4.....', '5.5.4.4.3.3.2.2.', '1...5...1.......'], b: 'x..x..x.x..x..x.', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', baixo: 'r..5..r.r..5..r.', gaita: 1 },
  festa2: { bpm: 104, tom: 59, esc: 'maior', ac: [1, 1, 5, 5, 4, 1, 5, 1], mel: ['8.7.8.9.8.5.3.5.', '8.7.8.9.a...8...', '9.8.9.a.9.7.5.7.', '9.8.7.6.5.......', '6.8.6.8.a.8.6.8.', '5.8.5.8.9.8.5.3.', '4.5.6.7.8.7.6.7.', '8...5...8.......'], b: 'x..x..x.x..x..x.', c: '....x..x....x..x', h: 'x.xxx.xxx.xxx.xx', baixo: 'r..5..r.r..5..r.', gaita: 1 },
  corrida: { bpm: 142, tom: 60, esc: 'maior', ac: [1, 5, 6, 4, 1, 5, 4, 5], mel: ['8...5.8.9...8...', '7...5.7.9.......', '8.a.8.6.8...6...', '6.8.6.4.6.......', 'a...8.a.b...a...', '9...7.9.b.......', 'a.8.6.8.a.8.6.4.', '5.6.7.8.9.......'], b: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.', baixo: 'r.r.5.r.r.r.5.r.', v: 'triangle', arp: 1 },
  final: { bpm: 108, tom: 62, esc: 'maior', ac: [1, 4, 1, 5, 6, 4, 5, 1], mel: ['5---5.6.8---....', '8---a.8.6---....', '5.6.8.9.a---8...', '9-----------....', 'a---a.9.8---6...', '8---6.5.6---....', '7.7.7.8.9---7...', '8---------------'], b: 'x.......x.x.....', c: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', baixo: 'r...r...5...r...', v: 'triangle', arp: 1 },
};
export const BPM = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, v.bpm]));
let atual = null, passoN = 0, prox = 0, timer = 0, inicio = 0;
const hz = m => 440 * 2 ** ((m - 69) / 12), grau = (m, g) => { const e = ESC[m.esc], i = g - 1; return m.tom + e[((i % e.length) + e.length) % e.length] + 12 * Math.floor(i / e.length); };
const gaita = (f, s, d, v) => { for (const k of [0.996, 1.004]) nota(f * k, 0, d, 'sawtooth', v * 0.5, null, filtroG, s); };
let filtroG;
function toca(m, n, s) {
  const comp = Math.floor(n / 16), p = n % 16, d = 60 / m.bpm / 4, ac = m.ac[comp % m.ac.length], mel = m.mel[comp % m.mel.length], V = m.vol || 1, on = k => m[k]?.[p] === 'x';
  if (on('b')) { nota(m.grave ? 95 : 130, 0, 0.2, 'sine', m.surdo ? 0.4 : 0.34, m.grave ? 48 : 45, mus, s); if (m.grave) chiado(0.06, 0.12, 500, 'lowpass', mus, s); }
  if (on('c')) chiado(0.09, m.surdo ? 0.09 : 0.14, 1900, 'bandpass', mus, s); if (on('h')) chiado(0.035, 0.05, 7500, 'highpass', mus, s); if (on('t')) nota(210, 0, 0.13, 'sine', 0.2, 120, mus, s);
  const bx = m.baixo[p]; if (bx === 'r' || bx === '5') nota(hz(grau(m, ac + (bx === '5' ? (m.esc === 'penta' ? 3 : 4) : 0)) - 24), 0, d * 3.2, 'triangle', 0.3, null, mus, s);
  const q = parseInt(mel[p], 13); if (q > 0) { let l = 1; while (mel[p + l] === '-') l++; const f = hz(grau(m, q)); m.gaita ? gaita(f, s, d * (l + 1.1), 0.17) : (nota(f, 0, d * (l + 1.6), m.v, 0.19 * V, null, mus, s), nota(f * 2, 0, d * (l + 0.6), 'sine', 0.05 * V, null, mus, s)); }
  if (m.arp && p % 2 === 0) nota(hz(grau(m, ac + [0, 2, 4, 2][(p / 2) % 4])), 0, d * 1.8, 'sine', 0.05, null, mus, s); if (m.gaita && (p % 8 === 4)) for (const k of [0, 2, 4]) gaita(hz(grau(m, ac + k)), s, d * 1.8, 0.05);
}
export function musica(nome) {
  if (atual === nome) return; atual = nome; clearInterval(timer); if (!nome || J_mudoTeste) return; const a = ctx(); if (!a) return; if (!filtroG) { filtroG = a.createBiquadFilter(); filtroG.type = 'lowpass'; filtroG.frequency.value = 2600; filtroG.connect(mus); }
  const m = T[nome], d = 60 / m.bpm / 4; passoN = 0; prox = inicio = a.currentTime + 0.12; timer = setInterval(() => { if (a.state !== 'running') return; if (prox < a.currentTime - 0.3) { const k = Math.ceil((a.currentTime - prox) / d); passoN += k; prox += k * d; } while (prox < a.currentTime + 0.22) { toca(m, passoN++, prox); prox += d; } }, 50);
}
// segundos desde o começo da música (null se o som estiver travado pelo navegador)
export const relogio = () => atual && c?.state === 'running' && !J_mudoTeste ? c.currentTime - inicio - (c.outputLatency || c.baseLatency || 0) : null;
export const baixa = v => { if (mus) mus.gain.setTargetAtTime(v ? 0.17 : 0.42, c.currentTime, 0.12); };
export const congela = v => { if (!c) return; v ? c.suspend() : c.resume(); if (falando) v ? falando.pause() : falando.play().catch(() => { }); };
export const alternaMudo = () => { mudo = !mudo; if (mestre) mestre.gain.value = mudo ? 0 : 0.9; if (falando) falando.muted = mudo; return mudo; };

// ---------- falas ----------
let falando = null; const cache = {};
export const duracao = id => DUR[id] || 2.2;
export function voz(id, quem) { cala(); if (J_mudoTeste || !DUR[id]) return; const a = cache[id] ||= new Audio(`vozes/${id}.m4a`); a.currentTime = 0; a.preservesPitch = false; a.playbackRate = quem === 'Q' ? 1.28 : 1; a.muted = mudo; falando = a; baixa(true); a.onended = () => { if (falando === a) { falando = null; baixa(false); } }; a.play().catch(() => { falando = null; baixa(false); }); }
export const cala = () => { if (falando) { falando.pause(); falando = null; baixa(false); } };
