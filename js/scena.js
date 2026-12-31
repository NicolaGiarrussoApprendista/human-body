// Scena 3D: un solo oggetto per file di modello; lo stato di ogni struttura sta in una piccola texture.
import * as T from '../lib/three.module.js';
import { OrbitControls } from '../lib/OrbitControls.js';
import { D } from './dati.js';
import { TINTE } from './sezioni.js';

const W = 128, H = 32;
const VERT = `
attribute vec2 aid; uniform sampler2D uStato, uTinte; uniform float uPasso; uniform vec4 uFini; uniform float uPixel;
flat varying vec4 vS; flat varying vec3 vC; flat varying float vId; varying vec3 vN; varying vec3 vP;
void main(){
  int i=int(aid.x+.5); vS=texelFetch(uStato,ivec2(i%${W},i/${W}),0); vId=aid.x;
  vC=texelFetch(uTinte,ivec2(int(aid.y+.5),0),0).rgb;
  vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; vN=normalMatrix*normal;
  // linfonodi e nervi sono sottilissimi: da lontano si ingrossano di un paio di pixel, da vicino tornano a misura
  float px=aid.x>=uFini.x&&aid.x<uFini.y?2.2:aid.x>=uFini.z&&aid.x<uFini.w?.6:0.;
  if(vS.g*255.>8.5) px=3.; // origini e inserzioni accese
  if(px>0.) p.xyz+=normalize(vN)*px*uPixel*-p.z;
  gl_Position=projectionMatrix*p;
  float modo=vS.r<.25?0.:vS.r<.75?1.:2.;
  // il nervo cercato o da evitare resta visibile anche sotto il muscolo
  if(vS.g*255.>6.5) gl_Position.z=gl_Position.z*.02-gl_Position.w*.97;
  if(modo!=uPasso) gl_Position=vec4(2.,2.,2.,1.);
}`;
const FRAG = `
flat varying vec4 vS; flat varying vec3 vC; flat varying float vId; varying vec3 vN; varying vec3 vP; uniform float uPasso; uniform vec3 uVelo; uniform float uForza; uniform vec3 uSez[${TINTE.length}];
void main(){
  vec3 n=normalize(vN); vec3 v=normalize(-vP); if(dot(n,v)<0.) n=-n;
  float fr=1.-max(dot(n,v),0.);
  if(uPasso<1.5){ gl_FragColor=vec4(uVelo,(.03+.34*pow(fr,2.2))*uForza); return; }
  vec3 c=pow(vC,vec3(2.2)); float g=vS.g*255.; int z=int(vS.b*255.+.5);
  if(z>0) c=mix(c,uSez[z-1],.8);
  if(g>.5){ vec3 h=g<1.5?vec3(1.,.55,.02):g<2.5?vec3(.85,.03,.03):g<3.5?vec3(.02,.2,.85):g<4.5?mix(c,vec3(1.,.8,.4),.4):g<5.5?vec3(.05,.5,.16):g>9.5?vec3(.02,.2,.85):g>8.5?vec3(.85,.03,.03):g>7.5?vec3(1.,.62,.0):vec3(.7,.02,.1); c=g>3.5&&g<4.5?h:mix(c,h,.82); }
  float k=max(dot(n,normalize(vec3(-.45,.65,.75))),0.), f=max(dot(n,normalize(vec3(.8,.1,.5))),0.), a=.5+.5*n.y;
  vec3 o=c*(k*1.25*vec3(1.,.97,.92)+f*.32*vec3(.8,.88,1.)+mix(vec3(.15,.12,.11),vec3(.36,.37,.4),a));
  o+=pow(max(dot(reflect(-normalize(vec3(-.45,.65,.75)),n),v),0.),28.)*.1;
  o*=1.-.38*pow(fr,3.);
  gl_FragColor=vec4(o,1.);
  #include <colorspace_fragment>
}`;
const PICK = `flat varying vec4 vS; flat varying vec3 vC; flat varying float vId; varying vec3 vN; varying vec3 vP;
void main(){ float i=floor(vId+.5)+1.; gl_FragColor=vec4(mod(i,256.)/255.,floor(i/256.)/255.,0.,1.); }`;

let decod;
async function decoder() {
  if (decod) return decod;
  try { const m = await import('../lib/meshopt_decoder.js'); if (!m.MeshoptDecoder.supported) throw 0; await m.MeshoptDecoder.ready; decod = m.MeshoptDecoder; }
  catch { decod = (await import('../lib/meshopt_decoder_reference.js')).MeshoptDecoder; }
  return decod;
}

// alcune strutture speculari hanno le normali verso l'interno: per ingrossarle bene vanno girate verso l'esterno
function raddrizza(g) {
  const p = g.attributes.position, n = g.attributes.normal, q = g.attributes.aid, x = g.index.array, V = new Map();
  const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), u = new T.Vector3(), w = new T.Vector3(), nn = new T.Vector3();
  for (let k = 0; k < x.length; k += 3) {
    a.fromBufferAttribute(p, x[k]); b.fromBufferAttribute(p, x[k + 1]); c.fromBufferAttribute(p, x[k + 2]); const id = q.getX(x[k]); let v = V.get(id); if (!v) V.set(id, v = { o: a.clone(), vol: 0, acc: 0 });
    a.sub(v.o); b.sub(v.o); c.sub(v.o); v.vol += a.dot(u.crossVectors(b, c)); w.crossVectors(b.sub(a), c.sub(a)); v.acc += w.dot(nn.fromBufferAttribute(n, x[k]));
  }
  for (let k = 0; k < n.count; k++) { const v = V.get(q.getX(k)); if (v && v.vol * v.acc < 0) n.setXYZ(k, -n.getX(k), -n.getY(k), -n.getZ(k)); }
}

export class Scena {
  constructor(canvas) {
    this.c = canvas; this.pezzi = new Map(); this.attesa = new Map();
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(28, 1, .01, 20); this.cam.position.set(0, .95, 4.2);
    this.o = new OrbitControls(this.cam, canvas); this.o.target.set(0, .88, 0); this.o.enableDamping = true; this.o.dampingFactor = .12; this.o.minDistance = .06; this.o.maxDistance = 6.6; this.o.zoomToCursor = true;
    this.o.addEventListener('change', () => this.sporca()); this.o.addEventListener('start', () => { this.volo = null; this.mossa?.(true); }); this.o.addEventListener('end', () => this.mossa?.(false));
    this.dati = new Uint8Array(W * H * 4); this.st = new T.DataTexture(this.dati, W, H); this.st.needsUpdate = true;
    const pal = new Uint8Array(256 * 4), n = D.pal.length; D.tinteFem = n;
    // le tinte del modello femminile hanno una tavolozza propria
    const pf = new Uint8Array(256 * 4); const met = (a, i, h) => { const x = parseInt(h.slice(1), 16); a.set([x >> 16, x >> 8 & 255, x & 255, 255], i * 4); };
    D.pal.forEach((h, i) => met(pal, i, h));
    const tf = { uterus: '#c2566a', ovary_l: '#e9b7a6', ovary_r: '#e9b7a6', fallopian_tubes: '#d98391', vagina: '#b9596e', breast_l: '#e6bd8f', breast_r: '#e6bd8f', bladder: '#d8b45c', skin: '#d9aa90', pelvic_floor: '#a9473d', colon: '#c58f79' };
    D.fem.forEach((f, i) => met(pf, i, tf[f.k] || (/pelvis|spine|rib|femur|stern/.test(f.k) ? '#e6dcc2' : f.c)));
    const tx = a => { const t = new T.DataTexture(a, 256, 1); t.needsUpdate = true; return t; };
    this.velo = { value: new T.Color(.45, .38, .3), forza: { value: 1 } };
    const fini = k => { const c = D.chunks.filter(x => x.s === k); return [Math.min(...c.map(x => x.a)), Math.max(...c.map(x => x.a + x.n))]; };
    const uf = { uSez: { value: TINTE.map(h => new T.Color(h)) }, uFini: { value: new T.Vector4(...fini('lymphoid'), ...fini('nervous')) }, uPixel: this.pixel = { value: 0 } };
    const mat = (p, t) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: T.DoubleSide, transparent: p === 1, depthWrite: p !== 1, uniforms: { uStato: { value: this.st }, uTinte: { value: t }, uPasso: { value: p }, uVelo: this.velo, uForza: this.velo.forza, ...uf } });
    const a = tx(pal), b = tx(pf); this.m = [[mat(2, a), mat(1, a)], [mat(2, b), mat(1, b)]];
    this.mp = new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: PICK, side: T.DoubleSide, uniforms: { uStato: { value: this.st }, uTinte: { value: a }, uPasso: { value: 2 }, ...uf } });
    this.rt = new T.WebGLRenderTarget(1, 1); this.px = new Uint8Array(4);
    this.ro = new ResizeObserver(() => this.misura()); this.sporco = true;
    const giro = t => { requestAnimationFrame(giro); if (!this.c.isConnected || !this.w) return; this.passo(t); }; requestAnimationFrame(giro);
  }
  monta(el) { if (this.c.parentNode === el) return; this.ro.disconnect(); el.prepend(this.c); this.ro.observe(el); this.misura(); }
  misura() { const e = this.c.parentNode; if (!e) return; this.w = e.clientWidth; this.h = e.clientHeight; if (!this.w || !this.h) return; this.r.setSize(this.w, this.h, false); this.cam.aspect = this.w / this.h; this.pixel.value = 2 * Math.tan(this.cam.fov * Math.PI / 360) / this.h; this.cam.updateProjectionMatrix(); this.sporca(); }
  sporca() { this.sporco = true; }
  passo(t) {
    if (this.volo) {
      const v = this.volo, u = Math.min(1, (t - (v.t0 ??= t)) / v.ms), e = 1 - (1 - u) ** 3;
      this.o.target.lerpVectors(v.a, v.b, e); const d = v.da.clone().lerp(v.db, e); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); d.normalize().multiplyScalar(v.la + (v.lb - v.la) * e);
      this.cam.position.copy(this.o.target).add(d); if (u >= 1) this.volo = null; this.sporco = true;
    }
    this.o.update();
    if (this.sporco) { this.sporco = false; this.r.render(this.s, this.cam); this.dopo?.(); }
  }
  // stato: modo 0 nascosto, 1 velato, 2 pieno; luce 1 scelto, 2 origine, 3 inserzione, 4 sotto il puntatore, 5 giusto, 6 sbagliato
  stato(f) { this.dati.fill(0); f((m, modo, luce = 0, sez = 0) => { const i = m * 4; this.dati[i] = [0, 128, 255][modo]; this.dati[i + 1] = luce; this.dati[i + 2] = sez; }); this.st.needsUpdate = true; this.velati = null; this.sopra = -1; this.sporca(); }
  luce(m, l) { if (m >= 0) { this.dati[m * 4 + 1] = l; this.st.needsUpdate = true; this.sporca(); } }
  accarezza(m) { if (m === this.sopra) return; if (this.sopra >= 0 && this.dati[this.sopra * 4 + 1] === 4) this.luce(this.sopra, 0); this.sopra = m; if (m >= 0 && !this.dati[m * 4 + 1]) this.luce(m, 4); }
  tocca(x, y) {
    const b = this.c.getBoundingClientRect(), k = this.cam; if (!b.width) return -1;
    k.setViewOffset(b.width, b.height, x - b.left, y - b.top, 1, 1);
    this.s.overrideMaterial = this.mp; this.r.setRenderTarget(this.rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.s, k);
    this.r.readRenderTargetPixels(this.rt, 0, 0, 1, 1, this.px);
    this.r.setRenderTarget(null); this.s.overrideMaterial = null; k.clearViewOffset(); this.sporca();
    return this.px[0] + this.px[1] * 256 - 1;
  }
  inquadra(meshes, { largo = 1.25, dir = null, min = .05, subito = false } = {}) {
    let a = [9, 9, 9], z = [-9, -9, -9], n = 0;
    for (const m of meshes) { const b = D.box[m]; if (!b) continue; n++; const r = b[3] / 1000; for (let e = 0; e < 3; e++) { const c = b[e] / 1000; const q = meshes.length > 1 ? r * .75 : r; a[e] = Math.min(a[e], c - q); z[e] = Math.max(z[e], c + q); } }
    if (!n) return; const y = z[1] - a[1], x = Math.max(z[0] - a[0], z[2] - a[2]), sotto = dir && Math.abs(dir[1]) > .6, m = Math.max(x, y);
    this.vola([0, 1, 2].map(e => (a[e] + z[e]) / 2), Math.max(min, (sotto ? m : Math.max(y, x * .6)) / 2) * largo, dir, subito, Math.max(min, (sotto ? m : Math.max(x, y * .3)) / 2) * largo);
  }
  // r è mezza altezza e rw mezza larghezza da far stare nell'inquadratura
  vola(c, r, dir, subito, rw = r, aria = .3) {
    const f = this.cam.fov * Math.PI / 360, l = Math.min(6.4, Math.max(r, rw / (this.cam.aspect * .95)) / Math.tan(f) + Math.max(r, rw) * aria), da = this.cam.position.clone().sub(this.o.target);
    const quieto = subito || matchMedia('(prefers-reduced-motion:reduce)').matches;
    const db = (dir ? new T.Vector3(...dir) : da.clone()).normalize();
    // girando di 180° il percorso passa di lato, non attraverso il corpo
    if (db.dot(da.clone().normalize()) < -.95) da.add(new T.Vector3(da.z || 1, 0, -da.x).multiplyScalar(.3));
    this.volo = { a: this.o.target.clone(), b: new T.Vector3(...c), da: da.clone().normalize(), db, la: da.length(), lb: l, ms: quieto ? 1 : 750 };
    this.sporca();
  }
  vista(d) { const v = this.volo, l = this.cam.position.distanceTo(this.o.target); const c = (v ? v.b : this.o.target).toArray(); const da = this.cam.position.clone().sub(this.o.target); const db = new T.Vector3(...d).normalize(); if (db.dot(da.clone().normalize()) < -.95) da.add(new T.Vector3(da.z || 1, 0, -da.x).multiplyScalar(.3)); this.volo = { a: this.o.target.clone(), b: new T.Vector3(...c), da: da.normalize(), db, la: l, lb: v ? v.lb : l, ms: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 750 }; this.sporca(); }
  zoom(k) { const d = this.cam.position.clone().sub(this.o.target); this.volo = { a: this.o.target.clone(), b: this.o.target.clone(), da: d.clone().normalize(), db: d.clone().normalize(), la: d.length(), lb: Math.max(.08, Math.min(5.8, d.length() * k)), ms: 220 }; this.sporca(); }
  proietta(b) { const v = new T.Vector3(b[0] / 1000, b[1] / 1000, b[2] / 1000).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  schermo(m) { const b = D.box[m]; if (!b) return null; const v = new T.Vector3(b[0] / 1000, b[1] / 1000, b[2] / 1000).project(this.cam); return v.z > 1 ? null : [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }

  // carica i file che contengono le mesh richieste
  async servi(meshes, quale, avanza) {
    const lista = [];
    D.chunks.forEach((c, i) => { if (meshes.some(m => m >= c.a && m < c.a + c.n)) lista.push([i, `m/${quale(c.s)[0]}/${c.f}`, quale(c.s) === 'alta' ? c.B : c.b]); });
    if (meshes.some(m => m >= 4000)) lista.push(['f', 'm/femminile.json', 1295440]);
    const manca = lista.filter(([i, u]) => this.pezzi.get(i)?.u !== u), tot = manca.reduce((s, x) => s + x[2], 0); let fatti = 0;
    if (manca.length) avanza?.(0, tot);
    await Promise.all(manca.map(([i, u, n]) => {
      const k = u; let p = this.attesa.get(k);
      if (!p) { p = this.scarica(i, u, d => { fatti += d; avanza?.(Math.min(fatti, tot), tot); }).finally(() => this.attesa.delete(k)); this.attesa.set(k, p); }
      return p;
    }));
  }
  async scarica(i, u, piu) {
    const r = await fetch(u); if (!r.ok) throw new Error(u + ': ' + r.status);
    // i modelli viaggiano in base64 dentro un JSON: così si aprono anche da un link pubblico
    const l = r.body.getReader(), td = new TextDecoder(); let testo = ''; for (;;) { const { done, value } = await l.read(); if (done) break; testo += td.decode(value, { stream: true }); piu(value.length * .75); }
    const b = Uint8Array.from(atob(JSON.parse(testo).glb), c => c.charCodeAt(0));
    const dv = new DataView(b.buffer), jl = dv.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(b.subarray(20, 20 + jl))), bin = b.subarray(28 + jl), dec = await decoder();
    const viste = {}, vista = k => viste[k] ??= (() => { const x = j.bufferViews[k].extensions.EXT_meshopt_compression, o = new Uint8Array(x.count * x.byteStride); dec.decodeGltfBuffer(o, x.count, x.byteStride, bin.subarray(x.byteOffset || 0, (x.byteOffset || 0) + x.byteLength), x.mode, x.filter); return { o, s: x.byteStride }; })();
    const TT = { 5120: Int8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
    const at = k => { const a = j.accessors[k], { o, s } = vista(a.bufferView), C = TT[a.componentType], z = C.BYTES_PER_ELEMENT; return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(new C(o.buffer, 0, o.byteLength / z), s / z), +a.type[3], (a.byteOffset || 0) / z, !!a.normalized); };
    const pr = j.meshes[0].primitives[0], g = new T.BufferGeometry(); g.setAttribute('position', at(pr.attributes.POSITION)); g.setAttribute('normal', at(pr.attributes.NORMAL)); g.setAttribute('aid', at(pr.attributes._ID));
    const ia = j.accessors[pr.indices], iv = vista(ia.bufferView), IC = TT[ia.componentType]; g.setIndex(new T.BufferAttribute(new IC(iv.o.buffer, ia.byteOffset || 0, ia.count), 1));
    if (D.chunks[i] && /lymph|nerv/.test(D.chunks[i].s)) raddrizza(g);
    const nd = j.nodes.find(x => x.mesh === 0), gr = new T.Group(); if (nd.translation) gr.position.fromArray(nd.translation); if (nd.scale) gr.scale.fromArray(nd.scale);
    const mt = this.m[i === 'f' ? 1 : 0], pieno = new T.Mesh(g, mt[0]), velo = new T.Mesh(g, mt[1]); pieno.frustumCulled = velo.frustumCulled = false; velo.renderOrder = 2; velo.layers.set(0); gr.add(pieno, velo);
    // il velo non partecipa alla scelta con il tocco
    velo.onBeforeRender = () => { }; gr.userData = { velo };
    const v = this.pezzi.get(i); if (v) { this.s.remove(v.g); v.geo.dispose(); }
    this.pezzi.set(i, { g: gr, geo: g, u }); this.s.add(gr); this.sporca();
  }
}
