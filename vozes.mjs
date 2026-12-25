// Grava as falas de src/falas.js na pasta "vozes". Uso: npm run vozes (só grava o que mudou)
//   node vozes.mjs --refaz gol1,mu8   grava essas de novo      node vozes.mjs --mac   usa as vozes do Mac, sem internet
//   node vozes.mjs --so-medir         só mede (depois de gravar a sua voz por cima de vozes/<nome>.m4a)
// As vozes são do ElevenLabs, com a mesma chave do comando "media" (Keychain do Mac, ELEVENLABS_API_KEY).
import { execFileSync as x, spawnSync } from 'node:child_process'; import { existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'; import { tmpdir, homedir } from 'node:os'; import { pathToFileURL } from 'node:url';
import { FALAS } from './src/falas.js';
const MODELO = 'eleven_v4', VOZ = { N: ['Sarah', 'EXAVITQu4vr4xnSDxMaL', 'warmly'], P: ['Eric', 'cjVigY5qzO86Huf0OWal', 'warmly'], Q: ['Jessica', 'cgSgspJ2msm6clMCkdW9', 'playful'], U: ['Brian', 'nPczCjzI2devNBz1zQrb', 'cheerful'] };
const MAC = { N: ['Luciana', 172], P: ['Reed (Português (Brasil))', 172], Q: ['Sandy (Português (Brasil))', 165], U: ['Grandpa (Português (Brasil))', 165] };
const TOM = { excited: 'intro7 m6 pq7 pq9 pq11 pq13 pq14 def2 gol1 gol2 gol3 fu5 fu7 ju3 ju4 ju9 ju10 mu3 mu4 mu5 mu6 mu7 mu8 mu9 mu10 pa6 pa7 pa9 fe3 fe5 co1 co3 co5 co6 co7 co8 fi6 fi7', curious: 'intro6 pq4 pq6 pq8 pq12 fi1', apologetic: 'fi2' }, tom = (id, q) => Object.keys(TOM).find(t => TOM[t].split(' ').includes(id)) || VOZ[q][2];
const arg = n => process.argv.includes(n), refaz = arg('--refaz') ? process.argv[process.argv.indexOf('--refaz') + 1].split(',') : [], so = arg('--so-medir'), mac = arg('--mac');
mkdirSync('vozes', { recursive: true }); const F = 'vozes/textos.json', feitas = existsSync(F) ? JSON.parse(readFileSync(F)) : {}, dur = {}, fila = [], marca = (id, q, t) => mac ? `${MAC[q].join('|')}|${t}` : `${VOZ[q][0]}|${tom(id, q)}|${t}`; let n = 0, gasto = 0, chave;
for (const [id, [q, t, ler]] of Object.entries(FALAS)) if (!so && (refaz.length ? refaz.includes(id) : feitas[id] !== marca(id, q, ler || t) || !existsSync(`vozes/${id}.m4a`))) fila.push([id, q, ler || t]);
if (fila.length && !mac) chave = (await import(pathToFileURL(`${homedir()}/codes/scripts/lib/keychain.mjs`))).getKey('ELEVENLABS_API_KEY');
// corta o silêncio das pontas e deixa todas na mesma altura
const corta = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse';
async function grava([id, q, t]) {
  const a = `${tmpdir()}/fala-${process.pid}-${id}.${mac ? 'aiff' : 'mp3'}`, m = `vozes/${id}.m4a`;
  if (mac) { x('say', ['-v', MAC[q][0], '-r', String(MAC[q][1]), '-o', a, t]); x('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '48000', a, m]); }
  else {
    let r; for (let k = 0; k < 4; k++) { r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOZ[q][1]}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': chave, 'content-type': 'application/json' }, body: JSON.stringify({ text: `[${tom(id, q)}] ${t}`, model_id: MODELO, language_code: 'pt' }) }); if (r.status !== 429 && r.status < 500) break; await new Promise(s => setTimeout(s, 1500 * (k + 1))); }
    if (!r.ok) throw new Error(`${id}: ElevenLabs ${r.status} ${(await r.text()).slice(0, 300)}`); gasto += +(r.headers.get('character-cost') || 0); writeFileSync(a, Buffer.from(await r.arrayBuffer()));
    const vol = +(spawnSync('ffmpeg', ['-hide_banner', '-i', a, '-af', `${corta},volumedetect`, '-f', 'null', '-']).stderr.toString().match(/mean_volume: (-?[\d.]+)/)?.[1] ?? -18);
    x('ffmpeg', ['-y', '-v', 'error', '-i', a, '-af', `${corta},volume=${(-17 - vol).toFixed(1)}dB,alimiter=limit=0.89:level=false`, '-ac', '1', '-c:a', 'aac', '-b:a', '80k', '-movflags', '+faststart', m]);
  }
  rmSync(a); feitas[id] = marca(id, q, t); n++; writeFileSync(F, JSON.stringify(feitas, null, 1));
}
try { await Promise.all(Array.from({ length: mac ? 1 : 3 }, async () => { while (fila.length) await grava(fila.shift()); })); } finally { if (gasto) console.log(`${gasto} créditos do ElevenLabs usados`); }
for (const id in feitas) if (!FALAS[id]) delete feitas[id]; writeFileSync(F, JSON.stringify(feitas, null, 1));
for (const [id, [q]] of Object.entries(FALAS)) dur[id] = +(+x('afinfo', [`vozes/${id}.m4a`]).toString().match(/estimated duration: ([\d.]+)/)[1] / (q === 'Q' ? 1.28 : 1)).toFixed(2);
writeFileSync('src/vozes.json', JSON.stringify(dur)); const d = Object.values(dur).sort((a, b) => a - b); console.log(`${n} falas gravadas, ${d.length} no total, ${d.reduce((a, b) => a + b, 0).toFixed(0)} s de voz (menor ${d[0]}, maior ${d.at(-1)})`);
