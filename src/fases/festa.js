// Festa gaúcha: chula no ritmo da gaita, em volta do fogo.
import { V, sin, abs, min, max, PI, chapeu, sorte } from '../base.js';
import { som, musica, relogio, BPM } from '../som.js';
import { ganhaEstrela } from '../historia.js';
const TECLA = { esq: ['esq', 'q'], dir: ['dir', 'o'], ok: ['x', 't', 'cima'] };
export const festa = {
  nome: 'Festa gaúcha', cenario: 'festa', musica: null,
  *jogar(J) {
    const A = J.arthur, P = J.pai, H = J.hud, C = J.ctl, U = J.ursos; A.b.vestir('gaucho'); P.b.vestir('passeio'); A.por(0, 0.9, 0); P.por(-1.3, 0.35, 0.25); J.sombra(4); J.focoSol = V(0, 0, 0); A.base = 'parado';
    if (!P.chap) { P.chap = chapeu(1.18); P.chap.position.set(0, 0.268, -0.02); P.chap.rotation.x = -0.1; P.b.o.cabeca.add(P.chap); P.extras = [...(P.extras || []), P.chap]; } P.chap.visible = true; [['mel', 1.35, 0.25, 0.85], ['panda', 2.15, -0.5, 1], ['marrom', -2.3, -0.5, 1.25]].forEach(([k, x, z, e]) => { const u = U[k]; u.g.visible = true; u.pos.set(x, 0.02, z); u.g.scale.setScalar(e); u.g.rotation.y = -x * 0.15; }); [[J.pretinha, -0.72, 1.55], [J.peludo, 0.78, 1.5]].forEach(([b, x, z]) => { b.g.visible = true; b.pos.set(x, 0.02, z); b.g.rotation.y = -x * 0.3; b.estado = 'sentado'; });
    J.camera([2.5, 2.4, 7.5], [0, 1.6, -1], { ja: true }); J.abre(); musica('festa1'); const geral = () => J.camera([0, 1.42, 5.6], [0, 0.62, 0.2], { fov: 31, k: 1.3 }); geral(); yield* J.fala('fe1'); P.tocar('acenar'); yield* J.fala('fe2'); const turma = v => { for (const u of Object.values(U)) u.estado = v ? 'danca' : 'parado'; P.base = v ? 'dancar' : 'parado'; };
    let anima = 0; J.cadaVez((dt, t) => { J.pretinha.alegre = J.peludo.alegre = anima > 0.35 ? 1 : 0; if (Math.random() < dt * (1 + anima * 5)) J.part.solta(sorte(-0.2, 0.2), 0.6, -2.5, sorte(-0.4, 0.4), sorte(1.2, 2.4), 0, '#ffb84a', 0.035, 1.4, -0.4, 0.5); });
    function* danca(nome, lista, meta) {
      const s = 60 / BPM[nome], notas = lista.map(([t, b]) => ({ t: t * s, b })), fim = notas.at(-1).t + 1.4; musica(null); yield 0.35; musica(nome); turma(true); A.base = 'dancar'; let tm = 0, br = 0, cor = '#fff', certas = 0, seguidas = 0; C.limpa(); J.sug = () => { const n = notas.find(q => !q.feita && q.t > tm - 0.25); return n && n.t - tm < 0.05 ? { ap: [TECLA[n.b][0]] } : null; };
      yield dt => {
        tm += dt; const r = relogio(); if (r !== null && abs(r - tm) < 2) tm += (r - tm) * min(1, dt * 6); br = max(0, br - dt * 4);
        for (const b in TECLA) if (C.ap(...TECLA[b])) { const n = notas.find(q => !q.feita && abs(q.t - tm) < 0.33); if (n && n.b === b) { n.feita = true; certas++; seguidas++; br = 1; cor = '#7dff9a'; const p = V(0, 0.15, 1.0); som(seguidas % 4 === 0 ? 'plim' : 'moeda'); J.brilho(p, 10, '#ffcf2e', 0.8); A.tocar(b === 'ok' ? 'puloD' : b === 'esq' ? 'passoD' : 'passoE', 0.05); C.vibrar(0.4, 70); if (seguidas % 8 === 0) { H.grande(['Bah!', 'Tchê!', 'Olha só!'][(seguidas / 8 - 1) % 3]); som('viva'); J.confete(V(0, 1.4, 0.6), 30); } break; } else if (n) { seguidas = 0; cor = '#ff8a7d'; } }
        for (const n of notas) if (!n.feita && !n.foi && n.t < tm - 0.34) { n.foi = true; seguidas = 0; cor = '#fff'; } anima = certas / notas.length; H.medidor(min(1, certas / meta), '#ffcf2e'); H.ritmo(notas, tm, br, cor); return tm > fim;
      }; document.querySelector('#ritmo').classList.add('some'); turma(false); A.base = 'parado'; H.medidor(); som('torcida'); som('viva'); J.confete(V(0, 1.6, 0.6), 60); A.tocar('comemorar'); for (const u of Object.values(U)) u.estado = 'viva'; yield 1.8; for (const u of Object.values(U)) u.estado = 'parado';
    }
    const L1 = []; let t = 8; for (const b of 'EDEDEEDDEDEDEEDDEEDDEDED') { L1.push([t, b === 'E' ? 'esq' : 'dir']); t += 2; } yield* danca('festa1', L1, 18);
    yield* J.fala('fe3'); J.diz('fe4'); yield 2.6; const L2 = []; t = 8; for (const b of 'E.D.E.D.P..E.D.E.D.P..EDE.DED.P..E.D.P..EEDD..P..EDE.DED.P..E.D.E.D.P.P') { if (b !== '.') L2.push([t, b === 'E' ? 'esq' : b === 'D' ? 'dir' : 'ok']); t += 1; } J.camera([0, 1.3, 5.0], [0, 0.6, 0.3], { fov: 31, k: 1 }); yield* danca('festa2', L2, 28);
    for (let i = 0; i < 4; i++) { som('fogos'); J.confete(V(sorte(-3, 3), 3.2, -1.5), 50); yield 0.3; } J.focoSol = null; for (const u of Object.values(U)) u.estado = 'viva'; P.base = 'torce'; yield* ganhaEstrela(J, { fala: 'fe5' });
  },
};
