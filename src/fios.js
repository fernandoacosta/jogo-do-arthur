// Fios: cabelo e barba feitos de camadas finas ("shell fur"). Cada camada mostra só os pontinhos
// onde passa um fio; empilhadas e deslocadas no sentido do penteado, viram cabelo.
import * as THREE from 'three';

export function fios(geo, { camadas = 18, celula = 0.0026, comp, dens, sentido, raiz = '#0d0908', ponta = '#3a2a22', deitado = 0.8, brilho = 0.5 }) {
  const p = geo.attributes.position, n = geo.attributes.normal, N = p.count, c = new Float32Array(N), d = new Float32Array(N), s = new Float32Array(N * 3), v = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); q.set(n.getX(i), n.getY(i), n.getZ(i));
    c[i] = comp(x, y, z); d[i] = dens(x, y, z); v.set(...sentido(x, y, z)); v.addScaledVector(q, -v.dot(q)).normalize(); s.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; g.attributes = { ...geo.attributes }; g.instanceCount = camadas;
  g.setAttribute('comp', new THREE.BufferAttribute(c, 1)); g.setAttribute('dens', new THREE.BufferAttribute(d, 1)); g.setAttribute('sentido', new THREE.BufferAttribute(s, 3));
  g.setAttribute('raizPos', new THREE.BufferAttribute(p.array.slice(), 3)); g.setAttribute('camada', new THREE.InstancedBufferAttribute(Float32Array.from({ length: camadas }, (_, i) => i / (camadas - 1)), 1));
  const m = new THREE.MeshStandardMaterial({ roughness: brilho, envMapIntensity: 0.22, alphaToCoverage: true });
  const u = m.userData.u = { uCel: { value: celula }, uRaiz: { value: new THREE.Color(raiz) }, uPonta: { value: new THREE.Color(ponta) }, uDeita: { value: deitado }, uBoca: { value: new THREE.Vector4(0, -9, 1, 1) } };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute float comp, dens, camada; attribute vec3 sentido, raizPos; uniform float uDeita; varying vec3 vR, vSv; varying float vH, vD;`)
      .replace('#include <begin_vertex>', `vec3 transformed = position + (normal * camada * (1.0 - 0.35 * uDeita * camada) + sentido * camada * camada * uDeita * 1.5) * comp;
      vR = raizPos; vH = camada; vD = dens; vSv = normalize(normalMatrix * sentido);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uCel; uniform vec3 uRaiz, uPonta; uniform vec4 uBoca; varying vec3 vR, vSv; varying float vH, vD; float fioH;
      vec3 h3(vec3 p){ p = fract(p * vec3(.1031,.1030,.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`)
      .replace('#include <color_fragment>', `
      vec3 pc = vR / uCel, id = floor(pc), hs = h3(id + 7.0), mecha = h3(floor(vR / (uCel * 4.5)) + 3.0);
      float larg = clamp(length(fwidth(vR)) / uCel, 0.0, 1.2), dist = length(fract(pc) - 0.5 - (hs - 0.5) * 0.45);
      float alto = mix(0.5, 1.0, hs.x) * mix(0.72, 1.0, mecha.y); fioH = vH;
      float raio = (0.66 * (1.0 - 0.62 * vH / alto) + larg * 0.16) * mix(0.45, 1.0, smoothstep(0.1, 0.9, vD));
      float ponto = (1.0 - smoothstep(raio - 0.14 - larg * 0.2, raio + 0.06, dist)) * step(vH, alto) * smoothstep(hs.z * 0.9, hs.z * 0.9 + 0.10, vD);
      float a = vH < 0.02 ? max(ponto, smoothstep(0.55, 1.0, vD)) : ponto;
      vec2 bo = (vR.xy - uBoca.xy) / uBoca.zw; a *= smoothstep(0.92, 1.12, length(bo) + (hs.y - 0.5) * 0.12);
      if (a < 0.06) discard;
      diffuseColor.rgb = mix(uRaiz, uPonta, pow(vH, 1.2) * mix(0.55, 1.15, hs.y)) * mix(0.75, 1.15, mecha.x); diffuseColor.a = a;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(normal + vSv * (hs.y - 0.35) * 0.75 * vH + cross(normal, vSv) * (hs.x - 0.5) * 0.9 * vH);`);
  };
  const malha = new THREE.Mesh(g, m); malha.receiveShadow = true; malha.frustumCulled = false; malha.renderOrder = 3; malha.userData.fios = u;
  return malha;
}
