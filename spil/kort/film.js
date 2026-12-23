// Efterbehandling af hvert billede (kun på pc): glød om det, der lyser (bloom), lysstråler i disen
// (volumetrisk lys, regnet i skærmbilledet), mørkere hjørner og en anelse filmkorn.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const FilmShader = {
  uniforms: { tDiffuse: { value: null }, sol: { value: new THREE.Vector2(0.5, 1.2) }, solFarve: { value: new THREE.Color(1, 1, 1) }, straaler: { value: 0 }, taerskel: { value: 0.7 }, hjoerner: { value: 0.3 }, korn: { value: 0.03 }, maetning: { value: 1.0 }, tid: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 sol; uniform vec3 solFarve; uniform float straaler, taerskel, hjoerner, korn, maetning, tid; varying vec2 vUv;
    float lysstyrke(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
    float tilf(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (straaler > 0.0) { // gå fra punktet mod solen og saml det lys, der ligger på vejen
        vec2 trin = (sol - vUv) / 28.0 * 0.9; vec2 p = vUv + trin * tilf(vUv + tid); float sum = 0.0, vaegt = 1.0;
        for (int i = 0; i < 28; i++) { p += trin; vec2 q = clamp(p, 0.0, 1.0); vec2 a = (q - sol) * vec2(1.6, 1.0); sum += max(lysstyrke(texture2D(tDiffuse, q).rgb) - taerskel, 0.0) * vaegt * exp(-dot(a, a) * 3.0); vaegt *= 0.955; }
        c += solFarve * sum / 28.0 * straaler;
      }
      float g = lysstyrke(c); c = mix(vec3(g), c, maetning);
      vec2 d = vUv - 0.5; c *= 1.0 - hjoerner * smoothstep(0.25, 0.85, dot(d, d) * 2.0);
      c *= 1.0 + (tilf(vUv * 913.0 + tid) - 0.5) * korn;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export class Efterbehandling {
  constructor(renderer) {
    this.maal = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.c = new EffectComposer(renderer, this.maal);
    this.scenePas = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.4, 0.6, 1.0);
    this.film = new ShaderPass(FilmShader);
    // Farveomsætningen ligger FØR gløden, så grænserne i stilarter.js er tal mellem 0 og 1, som de ses på skærmen.
    this.c.addPass(this.scenePas); this.c.addPass(new OutputPass()); this.c.addPass(this.bloom); this.c.addPass(this.film);
    this.v = new THREE.Vector3();
  }
  saet(scene, kamera, S, solRetning) {
    this.scenePas.scene = scene; this.scenePas.camera = kamera; this.kamera = kamera; this.solRetning = solRetning;
    const f = S.film, u = this.film.uniforms;
    this.bloom.strength = f.gloed; this.bloom.radius = f.gloedRadius; this.bloom.threshold = f.gloedFra;
    u.solFarve.value.set(S.sol.farve); this.straaler = f.straaler; u.taerskel.value = f.straalerFra; u.hjoerner.value = f.hjoerner; u.korn.value = f.korn; u.maetning.value = f.maetning;
  }
  stoerrelse(b, h, pr) { this.c.setPixelRatio(pr); this.c.setSize(b, h); }
  tegn(tid) {
    const u = this.film.uniforms, v = this.v.copy(this.solRetning).multiplyScalar(50000).add(this.kamera.position).project(this.kamera);
    const foran = v.z < 1; u.sol.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); u.straaler.value = foran ? this.straaler * Math.max(0, 1 - Math.max(0, Math.hypot(v.x, v.y) - 1) * 0.35) : 0; u.tid.value = tid % 10;
    this.c.render();
  }
}
