// Efterbehandling af hvert billede (kun på pc): glød om det, der lyser (bloom), lysstråler i disen
// (volumetrisk lys, regnet i skærmbilledet), mørkere hjørner og en anelse filmkorn.
// Det bløde (glød og stråler) regnes i små billeder. Kun det sidste trin kører i fuld størrelse, og det samler alt i ét.
// Før lå der seks trin i fuld størrelse med kantudglatning på hvert, og de tog dobbelt så lang tid som selve kortet.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

const VERTEX = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
// Scenen er regnet i lineært lys. Her bliver den til skærmfarver, præcis som three.js selv gør det.
const FARVER = `
  #include <tonemapping_pars_fragment>
  vec3 skaerm(vec3 c){
    #ifdef ACES
      c = ACESFilmicToneMapping(c);
    #endif
    return sRGBTransferOETF(vec4(c, 1.0)).rgb;
  }
  float lysstyrke(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
  float tilf(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`;
const lav = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms: { ...uniforms, toneMappingExposure: { value: 1 } }, vertexShader: VERTEX, fragmentShader: FARVER + fragmentShader, depthTest: false, depthWrite: false });

export class Efterbehandling {
  constructor(renderer) {
    this.r = renderer; const maal = (o) => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o });
    this.scenen = maal({ type: THREE.HalfFloatType, samples: 4, depthBuffer: true }); this.halv = maal(); this.straale = maal();
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.6, 1.0);
    this.ned = lav({ t: { value: this.scenen.texture } }, 'uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor = vec4(skaerm(texture2D(t, vUv).rgb), 1.0); }');
    this.straaler = lav({ t: { value: this.halv.texture }, sol: { value: new THREE.Vector2(0.5, 1.2) }, taerskel: { value: 0.7 }, tid: { value: 0 } }, `uniform sampler2D t; uniform vec2 sol; uniform float taerskel, tid; varying vec2 vUv;
      void main(){ // gå fra punktet mod solen og saml det lys, der ligger på vejen
        vec2 trin = (sol - vUv) / 28.0 * 0.9; vec2 p = vUv + trin * tilf(vUv + tid); float sum = 0.0, vaegt = 1.0;
        for (int i = 0; i < 28; i++) { p += trin; vec2 q = clamp(p, 0.0, 1.0); vec2 a = (q - sol) * vec2(1.6, 1.0); sum += max(lysstyrke(texture2D(t, q).rgb) - taerskel, 0.0) * vaegt * exp(-dot(a, a) * 3.0); vaegt *= 0.955; }
        gl_FragColor = vec4(vec3(sum / 28.0), 1.0);
      }`);
    this.sidste = lav({ t: { value: this.scenen.texture }, gloed: { value: this.bloom.renderTargetsHorizontal[0].texture }, st: { value: this.straale.texture }, solFarve: { value: new THREE.Color(1, 1, 1) }, straaler: { value: 0 }, hjoerner: { value: 0.3 }, korn: { value: 0.03 }, maetning: { value: 1 }, tid: { value: 0 } }, `uniform sampler2D t, gloed, st; uniform vec3 solFarve; uniform float straaler, hjoerner, korn, maetning, tid; varying vec2 vUv;
      void main(){
        vec3 c = skaerm(texture2D(t, vUv).rgb) + texture2D(gloed, vUv).rgb;
        if (straaler > 0.0) c += solFarve * texture2D(st, vUv).r * straaler;
        float g = lysstyrke(c); c = mix(vec3(g), c, maetning);
        vec2 d = vUv - 0.5; c *= 1.0 - hjoerner * smoothstep(0.25, 0.85, dot(d, d) * 2.0);
        c *= 1.0 + (tilf(vUv * 913.0 + tid) - 0.5) * korn;
        gl_FragColor = vec4(c, 1.0);
      }`);
    this.flade = new FullScreenQuad(); this.v = new THREE.Vector3();
  }
  saet(scene, kamera, S, solRetning) {
    this.scene = scene; this.kamera = kamera; this.solRetning = solRetning; const f = S.film, u = this.sidste.uniforms, aces = this.r.toneMapping === THREE.ACESFilmicToneMapping;
    for (const m of [this.ned, this.straaler, this.sidste]) { m.defines = aces ? { ACES: 1 } : {}; m.uniforms.toneMappingExposure.value = this.r.toneMappingExposure; m.toneMapped = false; m.needsUpdate = true; }
    this.bloom.strength = f.gloed; this.bloom.radius = f.gloedRadius; this.bloom.threshold = f.gloedFra;
    u.solFarve.value.set(S.sol.farve); this.styrke = f.straaler; this.straaler.uniforms.taerskel.value = f.straalerFra; u.hjoerner.value = f.hjoerner; u.korn.value = f.korn; u.maetning.value = f.maetning;
  }
  stoerrelse(b, h, pr) { const B = Math.round(b * pr), H = Math.round(h * pr), d = n => [Math.max(2, Math.round(B / n)), Math.max(2, Math.round(H / n))]; this.scenen.setSize(B, H); this.halv.setSize(...d(2)); this.straale.setSize(...d(4)); this.bloom.setSize(...d(2)); }
  pas(materiale, maal) { this.flade.material = materiale; this.r.setRenderTarget(maal); this.flade.render(this.r); }
  tegn(tid) {
    const u = this.sidste.uniforms, v = this.v.copy(this.solRetning).multiplyScalar(50000).add(this.kamera.position).project(this.kamera), s = this.straaler.uniforms;
    s.sol.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); u.straaler.value = v.z < 1 ? this.styrke * Math.max(0, 1 - Math.max(0, Math.hypot(v.x, v.y) - 1) * 0.35) : 0; u.tid.value = s.tid.value = tid % 10;
    this.r.setRenderTarget(this.scenen); this.r.render(this.scene, this.kamera);
    this.pas(this.ned, this.halv);
    if (this.bloom.strength > 0) this.bloom.render(this.r, null, this.halv);
    if (u.straaler.value > 0.001) this.pas(this.straaler, this.straale);
    this.pas(this.sidste, null);
  }
}
