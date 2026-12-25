import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import f8 from '@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2';
import f6 from '@fontsource/baloo-2/files/baloo-2-latin-600-normal.woff2';
import { Boneco } from './corpo.js';
import { ARTHUR } from './arthur.js';
import { PAI } from './pai.js';
import { ANIM } from './animacoes.js';
import { Controle } from './controle.js';
import { Palco } from './palco.js';
import { Hud } from './hud.js';
import { Motor, Ator } from './motor.js';
import { Cachorro, Urso, QueroQuero } from './bichos.js';
import { jogo, progresso } from './historia.js';
import { FASES } from './fases.js';
import { ctx, congela, alternaMudo, som, semSom, musica, cala } from './som.js';

const $ = s => document.querySelector(s), dorme = () => new Promise(r => setTimeout(r)), { min, max } = Math;
(async () => {
  await Promise.all([[f8, 800], [f6, 600]].map(async ([u, w]) => { const f = new FontFace('Baloo 2', `url(${u})`, { weight: w }); document.fonts.add(await f.load()); }));
  const r = new THREE.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' }); let nitidez = min(devicePixelRatio, 2); r.setPixelRatio(nitidez); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.98;
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 120), pm = new THREE.PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const sol = new THREE.DirectionalLight('#fff1dc', 2.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.014; sol.shadow.radius = 4; const contra = new THREE.DirectionalLight('#bfe0ff', 1.2); contra.position.set(-2.6, 2.4, -3.2); const hemi = new THREE.HemisphereLight('#ffffff', '#c9a78c', 0.9); cena.add(sol, sol.target, contra, hemi);
  const q = new URLSearchParams(location.search), teste = q.has('foto') && JSON.parse(q.get('foto')), specs = { arthur: ARTHUR, pai: PAI }, barra = $('#barra i'), hud = new Hud(), ctl = new Controle(t => hud.controle(t)); let n = 0; const passoB = async () => { barra.style.width = `${++n / 20 * 100}%`; await dorme(); };
  const J = window.jogo = new Motor(r, cena, cam, { sol, contra, hemi }, ctl, hud), B = {}; J.palco = new Palco(cena); J.bola = J.palco.bola; J.bolinha = J.palco.bolinha; J.palcoVe = v => { J.palco.G.visible = v; if (J.cen) J.cen.G.visible = !v; J.cena.fog = null; J.bola.visible = J.bolinha.visible = false; if (v) cena.add(J.bola, J.bolinha); }; J.dpad = d => { const b = ctl.g?.buttons; return b && (d ? b[d === 'dir' ? 15 : 14].pressed && ctl.ap(d) : b[14].pressed || b[15].pressed); }; J.palcoVe(false);
  for (const id of ['arthur', 'pai']) { if (teste && teste.quem && teste.quem !== id) continue; await passoB(); const b = new Boneco(specs[id]); J[id] = B[id] = new Ator(J, b, id); J.atores.push(B[id]); await passoB(); for (const k of teste ? [teste.roupa || Object.keys(specs[id].roupas)[0]] : Object.keys(specs[id].roupas)) { b.preparar(k); await passoB(); } cena.add(b.grupo); b.vestir(teste?.roupa || Object.keys(specs[id].roupas)[0]); b.grupo.visible = false; }
  if (!teste) { J.pretinha = new Cachorro('pretinha'); await passoB(); J.peludo = new Cachorro('peludinho'); await passoB(); J.ursos = {}; for (const t of ['mel', 'panda', 'marrom']) { J.ursos[t] = new Urso(t); await passoB(); } J.quero = new QueroQuero(); await passoB(); J.turma = [J.pretinha, J.peludo, ...Object.values(J.ursos), J.quero]; for (const b of J.turma) { b.g.visible = false; b.g.traverse(m => { m.frustumCulled = false; }); cena.add(b.g); } }
  const tam = () => { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', tam); tam();
  Object.assign(J, { ANIM, THREE, FASES, progresso, semSom, desenha: () => r.render(cena, cam) });
  // foto de conferência de um personagem (index.html?foto={...})
  if (teste) { const { quem = 'arthur', anim = 'parado', t = 0, de, para, expr, fov = 27, piso } = teste, a = B[quem]; J.palcoVe(true); J.palco.usar(piso || specs[quem].roupas[a.b.roupa].piso); J.solPos = new THREE.Vector3(2.2, 4.6, 3.6).multiplyScalar(2); J.ceu(...J.palco.ceu()); cena.environmentIntensity = 0.55; J.sombra(2.8); a.g.visible = true; a.a.k = 1; a.a.nome = anim; a.a.t = t; a.a.disparou = 3; a.a.atualizar(0); a.b.rosto.set(expr || ANIM[anim].rosto || 'sorrisao', 0, [0, 0]); J.camera(de, para, { fov, ja: true }); J.enquadra(); $('#carrega').remove(); $('#iris').remove(); r.setAnimationLoop(() => r.render(cena, cam)); return; }

  // pausa
  let menuP = null, espP = null; J.recomeca = (direto) => J.rodar(jogo(J, direto)); const pausar = v => { J.pausado = v; hud.veu(v); congela(v); if (v) { menuP = hud.menu(ctl, [['volta', 'Continuar'], ['mapa', 'Voltar ao mapa'], ['mudo', 'Ligar ou desligar o som'], ['inicio', 'Sair para o início']], { meio: true }); espP = menuP.next().value; } else { hud.fechaMenu(); menuP = null; } };
  J.antes = () => {
    if (ctl.ap('mudo')) alternaMudo(); if (!J.pausado && J.podePausar && ctl.ap('pausa')) { pausar(true); return true; } if (!J.pausado) return false; if (ctl.ap('pausa')) { pausar(false); ctl.limpa(); return true; }
    if (espP()) { const o = menuP.next().value; if (o === 'mudo') { alternaMudo(); pausar(false); } else { pausar(false); if (o !== 'volta') { hud.limpa(); musica(null); J.irisV = 0; J.irisA = 0; hud.iris(0); J.recomeca(o === 'mapa'); } } ctl.limpa(); } return true;
  };
  r.domElement.addEventListener('pointerdown', () => { ctx(); if (!J.palco.G.visible) ctl.aperta('x'); }); addEventListener('keydown', () => ctx()); addEventListener('gamepadconnected', () => ctx()); document.addEventListener('visibilitychange', () => { if (document.hidden && J.podePausar && !J.pausado && !J.semPausa) pausar(true); });
  J.recomeca(false); hud.iris(0); J.carregou = performance.now(); $('#carrega').remove(); if (q.has('fase')) { const i = +q.get('fase'); J.rodar((function* () { J.limpa(); J.podePausar = true; const f = FASES[i]; J.cenario(f.cenario); musica(f.musica); yield* f.jogar(J); J.acabou = true; yield* J.fecha(); J.recomeca(true); })()); }
  // se o computador for mais fraco, baixa a nitidez sozinho
  let t0 = performance.now(), soma = 0, qd = 0; r.setAnimationLoop(() => { const t = performance.now(), dtB = (t - t0) / 1000, dt = min(0.05, dtB); t0 = t; if (J.manual) return; J.passo(dt); r.render(cena, cam); if (dtB < 0.25 && !document.hidden) { soma += dtB; if (++qd === 90) { const fps = 90 / soma; if (fps < 42 && nitidez > 0.8) { nitidez = max(0.75, nitidez * 0.8); r.setPixelRatio(nitidez); tam(); if (nitidez < 1.2 && sol.shadow.mapSize.x > 1024) { sol.shadow.mapSize.set(1024, 1024); sol.shadow.map?.dispose(); sol.shadow.map = null; } } soma = qd = 0; } } });
})().catch(e => { console.error(e); const p = $('#carrega p'); if (p) p.textContent = 'Algo deu errado: ' + e.message; });
