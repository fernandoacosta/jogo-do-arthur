// Judô: cumprimentar, puxar, apontar e... ippon! Três ursos amigos, cada um maior que o outro.
import { V, sin, cos, abs, min, max, PI, mist, suave, lim, estrela, sorte } from '../base.js';
import { som } from '../som.js';
import { ganhaEstrela } from '../historia.js';
const LUTAS = [['mel', 0.78, '#ffffff', 2], ['panda', 0.98, '#2f7bff', 3], ['marrom', 1.28, '#1d1a1c', 3]];
export const judo = {
  nome: 'Ippon!', cenario: 'dojo', musica: 'judo',
  *jogar(J) {
    const A = J.arthur, H = J.hud, C = J.ctl, T = J.cen.torcida, XA = -0.36; A.b.vestir('judo'); A.por(-2.2, 0, PI / 2); J.sombra(3); J.focoSol = V(0, 0, 0); const geral = (k = 2.4) => J.camera([0.05, 1.15, 4.4], [0.0, 0.70, 0], { fov: 26, k }); J.camera([0.8, 1.9, 5.6], [0, 0.9, -1], { ja: true }); J.abre(); geral(1.4);
    const tonto = [0, 1, 2, 3].map(() => { const e = estrela(0.06); e.visible = false; J.G.add(e); return e; }); let cai = null; J.cadaVez((_, t) => tonto.forEach((e, i) => { e.visible = !!cai; if (cai) { const a = t * 4 + i * PI / 2; e.position.set(cai.x + cos(a) * 0.26, cai.y + sin(a * 2) * 0.03, cai.z + sin(a) * 0.26); e.rotation.y = a; } }));
    yield* A.anda(XA, 0, 1.3, PI / 2); let primeira = true;
    for (const [L, [tipo, tam, cor, vezes]] of LUTAS.entries()) {
      const U = J.ursos[tipo], XB = 0.10 + tam * 0.34; U.g.rotation.order = 'ZYX'; U.g.visible = true; U.g.scale.setScalar(tam); U.faixa(cor); U.pos.set(3.4, 0, 0); if (L) J.diz(L === 1 ? 'ju5' : 'ju6'); som('urso'); yield dt => { if (tam > 1.2 && Math.random() < dt * 5) J.bate(0.012); return U.ir(XB + 0.25, 0, 1.7, dt); }; U.g.rotation.y = -PI / 2;
      if (primeira) yield* J.fala('ju1'); else yield 0.6; H.dica('ok', 'Cumprimentar'); C.limpa(); J.sug = () => ({ ap: ['x'] }); J.lembrar('ju1', 9); yield () => C.ok; H.dica(); A.tocar('reverencia'); yield 0.4; U.estado = 'reverencia'; yield 1.1; U.estado = 'parado'; yield 0.6; H.placar('faixa', vezes); som('apito'); yield 0.3;
      for (let k = 0; k < vezes; k++) {
        // desvio (Panda na última, Ursão sempre depois da primeira)
        if ((L === 1 && k === 2) || (L === 2 && k > 0)) {
          let t = 0; yield dt => U.ir(1.9, 0, 1.6, dt) || (t += dt) > 3; U.g.rotation.y = -PI / 2; A.base = 'guarda'; if (!J.jaDesvio) { J.jaDesvio = true; yield* J.fala('ju7'); } else J.diz('ju7'); const lado = Math.random() < 0.5 ? 'cima' : 'baixo', s = lado === 'cima' ? -1 : 1; H.dica(lado, 'Desviar!'); som('urso'); C.limpa(); J.sug = () => ({ ap: [lado] }); let foi = false; t = 0; J.lento = 0.55;
          yield dt => { t += dt; const perto = U.pos.x < 0.62; U.vel = 2; if (!perto || foi) U.pos.x -= dt * 1.5; else if (t > 7) foi = true; if (C.ap(lado) || (C.ok && t > 3)) foi = true; return foi; }; H.dica(); J.lento = 0.8; A.tocar('esquiva'); som('pular'); t = 0; yield dt => { t += dt; A.pos.z = s * 0.72 * suave(t * 4); U.pos.x -= dt * 3.4; return U.pos.x < -1.5; }; J.lento = 1; U.vel = 0; som('errou'); H.grande('Olé!', '#ffffff'); U.estado = 'triste'; T.vibra(1); som('torcida'); yield 0.7; U.estado = 'parado'; A.base = 'parado'; t = 0; yield dt => { t += dt; return U.ir(XB + 0.25, -s * 0.05, 3, dt) || t > 3; }; U.g.rotation.y = -PI / 2; yield* A.anda(XA, 0, 2, PI / 2);
        }
        // pegada e puxão
        let t = 0; yield dt => { t += dt * 3.5; U.pos.x = mist(U.pos.x, XB, min(1, t)); U.pos.z *= 0.8; return t >= 1; }; U.estado = 'pega'; A.base = 'pegando'; if (primeira) { yield* J.fala('ju2'); } J.lembrar('ju2', 7); H.dica('ok', 'Puxa! Puxa!'); let v = 0, f = 0, u0 = 0; C.limpa(); const ganho = [0.105, 0.085, 0.074][L]; J.sug = () => ({ ap: ['x'] });
        yield dt => { if (C.ok) { v += ganho; f = 0.3; som('puxa'); C.vibrar(0.25, 50); } v = max(0, v - dt * (f > 0 ? 0.03 : 0.10)); f -= dt; u0 += dt; A.base = f > 0 ? 'puxao' : 'pegando'; H.medidor(v, v > 0.7 ? '#43c66b' : '#ff5a4d'); const x = -v * 0.22 + sin(u0 * 16) * 0.012 * (f > 0 ? 1 : 0); A.pos.x = XA + x; U.pos.x = XB + x; U.g.rotation.z = v * 0.16; return v >= 1; }; H.medidor(); H.dica();
        // direção
        const dir = ['esq', 'baixo', 'dir', 'cima'][(k + L) % 4]; if (primeira) J.diz('ju3'); J.lento = 0.4; A.base = 'pegando'; H.dica(dir, 'Agora!'); som('plim'); C.limpa(); t = 0; J.sug = () => ({ ap: [dir] }); yield dt => { t += dt; if (C.ap('esq', 'dir', 'cima', 'baixo') && !C.ap(dir)) som('errou'); return C.ap(dir) || (t > 2.4 && C.agora.size); }; H.dica(); J.lento = 1; J.lembrar(null);
        // o voo
        let caiu = false; A.aoEvento = n => { if (n === 'pancada') { caiu = true; return true; } }; A.tocar('ippon', 0.08); U.estado = 'viva'; yield 0.38; J.camera([-0.45, 1.35, 4.7], [-0.45, 0.72, 0], { fov: 31, k: 4 }); som('sobe'); const x0 = U.pos.x, x1 = -0.75 - tam * 0.95; t = 0; J.lento = k === vezes - 1 ? 0.55 : 0.85;
        yield dt => { t += dt / 0.48; const u = min(1, t); U.pos.set(mist(x0, x1, u), sin(u * PI) * (0.75 + 0.3 * tam) + u * 0.16 * tam, 0.05); U.g.rotation.z = u * PI * 1.5; return u >= 1; }; J.lento = 1; A.aoEvento = null; U.estado = 'caido'; som('pancada'); J.bate(0.03 + tam * 0.02); J.poeira(V(x1 + tam * 0.5, 0, 0.1), 18, '#ffffff'); H.grande('Ippon!'); H.placar('faixa', vezes, k + 1); T.vibra(1.6); som('torcida'); cai = V(x1 + tam * 0.84, 0.42 * tam, 0.05); J.confete(V(x1 + 0.5, 0.8, 0), 34); J.diz('ju4', false); yield 1.0; A.tocar('comemorar', 0.2); yield 0.6; U.estado = 'riso'; som('riso'); if (L === 0 && k === 0) yield* J.fala('ju10'); else yield 0.7; cai = null; primeira = false;
        // levanta e volta
        t = 0; yield dt => { t += dt * 2.6; const u = min(1, t); U.g.rotation.z = mist(PI * 1.5, PI * 2, suave(u)); U.pos.y = 0.16 * tam * (1 - u) + sin(u * PI) * 0.15; return u >= 1; }; U.g.rotation.z = 0; U.pos.y = 0; U.estado = 'parado'; geral(); t = 0; yield dt => { t += dt; const p = t < 1.2 ? U.ir(-0.2, 0.85, 3, dt, 0.25) && (t = 1.2) : 0; if (t >= 1.2) return U.ir(XB + 0.25, 0, 3, dt) || t > 4; }; U.vel = 0; U.g.rotation.y = -PI / 2; A.pos.x = XA; A.g.rotation.y = PI / 2; A.base = 'parado';
      }
      H.placar(); yield 0.2; A.tocar('reverencia'); U.estado = 'reverencia'; yield 1.3; U.estado = 'parado'; if (L === 2) { U.estado = 'viva'; yield* J.fala('ju8'); } U.estado = 'parado'; let t = 0; if (L < 2) { yield dt => (t += dt) > 3.2 || U.ir(3.6, 0, 2.2, dt); U.g.visible = false; } A.base = 'parado';
    }
    J.focoSol = null; A.g.rotation.y = 0.5; yield* ganhaEstrela(J, { fala: 'ju9' });
  },
};
