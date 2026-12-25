// Tudo que aparece por cima do jogo: legenda, botões, placar, medidor, menus, transição.
import { NOMES } from './falas.js';
import { urlBotao, pintaBotao, max, min } from './base.js';
import { som } from './som.js';
const $ = s => document.querySelector(s), mostra = (e, v) => e.classList.toggle('some', !v);
const ICONES = {
  estrela: '<path d="M20 2l5.3 11.4 12.4 1.5-9.2 8.5 2.4 12.3L20 29.6 9.1 35.7l2.4-12.3L2.3 14.9l12.4-1.5z" fill="#ffc400"/>', osso: '<path d="M8 9a5 5 0 0 1 8 5l10 8a5 5 0 1 1 5 8 5 5 0 0 1-8-5l-10-8a5 5 0 1 1-5-8z" fill="#ffe9bd"/>', bola: '<circle cx="20" cy="20" r="16" fill="#fff"/><path d="M20 12l7 5-3 8h-8l-3-8z" fill="#17171b"/>', balao: '<ellipse cx="20" cy="16" rx="12" ry="14" fill="#ff5a4d"/><path d="M20 30l-3 5h6z" fill="#ff5a4d"/>', faixa: '<path d="M3 15h34v9H3z" fill="#fff"/><path d="M16 13h8v13h-8zM15 24l-5 12 6 1 4-11 4 11 6-1-5-12z" fill="#ff5a4d"/>', ponto: '<circle cx="20" cy="20" r="14" fill="#d8f53a"/>', pena: '<path d="M8 34C8 18 18 6 33 5c1 14-9 25-22 25z" fill="#a89a92"/>', bicho: '<circle cx="20" cy="24" r="9" fill="#a86f4a"/><circle cx="9" cy="16" r="4.5" fill="#a86f4a"/><circle cx="16" cy="9" r="4.5" fill="#a86f4a"/><circle cx="25" cy="9" r="4.5" fill="#a86f4a"/><circle cx="31" cy="16" r="4.5" fill="#a86f4a"/>',
};
export class Hud {
  constructor() { this.tipo = 'teclado'; this.r = $('#ritmo'); this.rg = this.r.getContext('2d'); }
  controle(t) { this.tipo = t; document.body.dataset.controle = t; if (this.dc) this.dica(...this.dc); }
  limpa() { this.fechaMenu(); this.lado = this.dicaLado = false; this.legenda(); this.dica(); this.placar(); this.medidor(); this.placa(); mostra(this.r, false); mostra($('#titulo'), false); mostra($('#fim'), false); $('#grande').classList.remove('on'); }
  legenda(q, t) { const e = $('#legenda'); e.classList.toggle('on', !!t); if (t) { e.querySelector('b').textContent = NOMES[q]; e.querySelector('span').textContent = t; } }
  dica(b, t = '') { const e = $('#dica'); this.dc = b && [b, t]; e.classList.toggle('lado', !!this.dicaLado); mostra(e, b); if (b) { e.querySelector('img').src = urlBotao(b, this.tipo); e.querySelector('span').textContent = t; } }
  placar(icone, total, feito = 0) { const e = $('#placar'); mostra(e, icone); if (!icone) { e.dataset.k = ''; return; } const k = icone + total; if (e.dataset.k !== k) { e.dataset.k = k; e.innerHTML = Array(total).fill(`<svg viewBox="0 0 40 40" stroke="#17171b" stroke-width="3" stroke-linejoin="round">${ICONES[icone]}</svg>`).join(''); } [...e.children].forEach((s, i) => s.classList.toggle('on', i < feito)); }
  medidor(v, cor = '#ff5a4d') { const e = $('#medidor'); mostra(e, v !== undefined); if (v !== undefined) { const i = e.firstElementChild; i.style.transform = `scaleX(${min(1, max(0, v))})`; i.style.background = cor; } }
  grande(t, cor = '#ffd60a') { const e = $('#grande'); e.classList.toggle('lado', !!this.lado); e.classList.toggle('baixo', t === 'Estrela!'); e.textContent = t; e.style.color = cor; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
  placa(t) { const e = $('#placa'); e.classList.toggle('on', !!t); if (t) e.firstElementChild.textContent = t; }
  titulo(v) { mostra($('#titulo'), v); } fim(v) { mostra($('#fim'), v); } veu(v) { mostra($('#veu'), v); } aviso(v) { mostra($('#aviso'), v); } livre(v) { mostra($('#livre'), v); }
  iris(k) { const e = $('#iris'), d = Math.hypot(innerWidth, innerHeight) * 1.02 * k; e.style.width = e.style.height = d + 'px'; mostra(e, k < 0.999); }
  // menu: itens [[id, texto]]; devolve o id escolhido
  *menu(ctl, itens, { meio } = {}) {
    const e = $('#menu'); let i = 0, clicou = null; mostra(e, true); e.classList.toggle('meio', !!meio); const bs = itens.map(([id, t], n) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { clicou = n; b.blur(); }; b.onpointerenter = () => { i = n; pinta(); }; return b; }); e.replaceChildren(...bs); const pinta = () => bs.forEach((b, n) => b.classList.toggle('on', n === i)); pinta(); ctl.limpa();
    yield () => { if (ctl.ap('cima', 'baixo')) { i = (i + (ctl.ap('baixo') ? 1 : -1) + itens.length) % itens.length; pinta(); som('menu'); } if (clicou !== null) i = clicou; return clicou !== null || ctl.ok; };
    som('ok'); mostra(e, false); ctl.limpa(); return itens[i][0];
  }
  fechaMenu() { mostra($('#menu'), false); }
  // trilho da dança: notas [{t, b}] e o tempo atual da música
  ritmo(notas, agora, brilha = 0, cor = '#fff') {
    const c = this.r, W = innerWidth, H = 150, dpr = min(2, devicePixelRatio || 1); mostra(c, true); if (c.width !== Math.round(W * dpr)) { c.width = Math.round(W * dpr); c.height = H * dpr; } const g = this.rg; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const cx = W * 0.5, y = H / 2, v = min(330, W * 0.3); g.fillStyle = 'rgba(23,23,27,.72)'; g.beginPath(); g.roundRect(W * 0.05, y - 46, W * 0.9, 92, 46); g.fill(); g.strokeStyle = cor; g.lineWidth = 7 + brilha * 7; g.beginPath(); g.arc(cx, y, 52 + brilha * 10, 0, 7); g.stroke(); g.fillStyle = `rgba(255,214,10,${0.18 + brilha * 0.5})`; g.fill();
    for (const n of notas) { const x = cx + (n.t - agora) * v; if (x < W * 0.03 || x > W * 0.97 || n.feita) continue; const k = n.b + this.tipo; this.bt ||= {}; if (!this.bt[k]) { const q = document.createElement('canvas'); q.width = q.height = 160; pintaBotao(q.getContext('2d'), 160, n.b, this.tipo); this.bt[k] = q; } g.globalAlpha = x < cx - 40 ? 0.35 : 1; g.drawImage(this.bt[k], x - 40, y - 40, 80, 80); g.globalAlpha = 1; }
  }
}
