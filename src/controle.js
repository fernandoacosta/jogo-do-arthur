// Controle PS5 / Xbox (Gamepad API) + teclado + clique, todos com os mesmos nomes.
// Botões: x (✕/A) · o (○/B) · q (□/X) · t (△/Y) · Direções: esq dir cima baixo · pausa · L R
const TECLAS = { Space: 'x', Enter: 'x', KeyJ: 'q', KeyK: 't', KeyL: 'o', ArrowLeft: 'esq', ArrowRight: 'dir', ArrowUp: 'cima', ArrowDown: 'baixo', KeyA: 'esq', KeyD: 'dir', KeyW: 'cima', KeyS: 'baixo', Escape: 'pausa', KeyP: 'pausa', KeyQ: 'L', KeyE: 'R', Tab: 'R', KeyM: 'mudo', KeyZ: 'esq2', KeyX: 'dir2', KeyC: 'cima2' };
const BOTOES = { 0: 'x', 1: 'o', 2: 'q', 3: 't', 4: 'L', 5: 'R', 9: 'pausa', 12: 'cima', 13: 'baixo', 14: 'esq', 15: 'dir' };
export class Controle {
  constructor(aoMudar) {
    this.tec = new Set(); this.ant = []; this.fila = []; this.agora = new Set(); this.mudar = aoMudar; this.tipo = 'teclado'; this.mov = [0, 0]; this.cam = [0, 0]; this.corre = false; this.dir = null; this.parado = 0; this.robo = null;
    addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey) return; const n = TECLAS[e.code]; if (n) e.preventDefault(); if (e.repeat) return; this.tec.add(e.code); this.definir('teclado'); if (n) this.fila.push(n); });
    addEventListener('keyup', e => this.tec.delete(e.code)); addEventListener('blur', () => this.tec.clear());
    addEventListener('gamepadconnected', e => this.definir(this.marca(e.gamepad))); addEventListener('gamepaddisconnected', () => { this.definir('teclado'); this.fila.push('pausa'); });
  }
  marca(g) { return /dualsense|dualshock|playstation|054c|wireless controller/i.test(g.id) && !/xbox/i.test(g.id) ? 'ps' : 'xbox'; }
  definir(t) { if (t !== this.tipo) { this.tipo = t; this.mudar(t); } }
  aperta(n) { this.fila.push(n); }
  ap(...n) { return n.some(k => this.agora.has(k)); }
  // qualquer botão de ação serve
  get ok() { return this.ap('x', 'o', 'q', 't'); }
  limpa() { this.agora.clear(); this.fila.length = 0; }
  ler(dt = 0.016) {
    const k = c => this.tec.has(c); let x = (k('KeyD') || k('ArrowRight')) - (k('KeyA') || k('ArrowLeft')), y = (k('KeyS') || k('ArrowDown')) - (k('KeyW') || k('ArrowUp')), cx = 0, cy = 0;
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.corre = k('ShiftLeft') || k('ShiftRight');
    const g = [...(navigator.getGamepads?.() || [])].find(q => q && q.connected && q.buttons.length > 9) || [...(navigator.getGamepads?.() || [])].find(q => q && q.connected); this.g = g;
    if (g) {
      const eixo = (a, b) => { const X = g.axes[a] || 0, Y = g.axes[b] || 0, m = Math.hypot(X, Y); return m < 0.2 ? [0, 0] : [X / m * Math.min(1, (m - 0.2) / 0.7), Y / m * Math.min(1, (m - 0.2) / 0.7)]; };
      const e = eixo(0, 1); [cx, cy] = eixo(2, 3); if (e[0] || e[1]) { [x, y] = e; this.definir(this.marca(g)); }
      const forte = Math.hypot(...e) > 0.62 ? (Math.abs(e[0]) > Math.abs(e[1]) ? (e[0] > 0 ? 'dir' : 'esq') : e[1] > 0 ? 'baixo' : 'cima') : null; if (forte && forte !== this.dir) this.fila.push(forte); if (forte || Math.hypot(...e) < 0.4) this.dir = forte;
      g.buttons.forEach((b, i) => { if (b.pressed && !this.ant[i]) { this.definir(this.marca(g)); if (BOTOES[i]) this.fila.push(BOTOES[i]); } this.ant[i] = b.pressed; });
      const d = i => g.buttons[i]?.pressed ? 1 : 0; if (!x && !y) { x = d(15) - d(14); y = d(13) - d(12); } this.corre ||= !!(d(7) || d(6));
    }
    if (this.robo) { const q = this.robo(dt) || {}; if (q.mov) [x, y] = q.mov; if (q.ap) this.fila.push(...q.ap); }
    this.mov = [x, y]; this.cam = [cx, cy]; this.agora = new Set(this.fila); this.fila.length = 0; this.parado = this.agora.size || x || y ? 0 : this.parado + dt;
  }
  vibrar(forte = 0.6, ms = 130) { this.g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: forte, weakMagnitude: forte * 0.7 }).catch(() => { }); }
}
