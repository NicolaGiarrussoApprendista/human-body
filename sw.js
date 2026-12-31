// Human Body senza rete: l'app si conserva all'apertura, i modelli 3D quando si usano.
const BASE = 'hb-base-3301b8fdeb', MOD = 'hb-modelli-80debb2994', FILE = ["./", "ATTRIBUZIONI.txt", "data/atlante.json", "font/0.woff2", "font/1.woff2", "font/2.woff2", "font/3.woff2", "font/4.woff2", "font/5.woff2", "font/font.css", "icone/180.png", "icone/192.png", "icone/512.png", "icone/maschera.png", "img/vitruviano.jpg", "js/atlante.js", "js/casa.js", "js/dati.js", "js/impara.js", "js/main.js", "js/massaggi.js", "js/memoria.js", "js/scena.js", "js/sezioni.js", "lib/OrbitControls.js", "lib/meshopt_decoder.js", "lib/meshopt_decoder_reference.js", "lib/three.core.js", "lib/three.module.js", "manifest.webmanifest", "style.css", "web.css", "web.js"];
const LEGGERI = ["m/femminile.json", "m/l/00.json", "m/l/01.json", "m/l/02.json", "m/l/03.json", "m/l/04.json", "m/l/05.json", "m/l/06.json", "m/l/07.json", "m/l/08.json", "m/l/09.json", "m/l/10.json", "m/l/11.json", "m/l/12.json", "m/l/13.json", "m/l/14.json", "m/l/15.json", "m/l/16.json", "m/l/17.json", "m/l/18.json", "m/l/19.json", "m/l/20.json", "m/l/21.json", "m/l/22.json", "m/l/23.json", "m/l/24.json", "m/l/25.json", "m/l/26.json", "m/l/27.json", "m/l/28.json", "m/l/29.json", "m/l/30.json", "m/l/31.json", "m/l/32.json", "m/l/33.json", "m/l/34.json", "m/l/35.json", "m/l/36.json", "m/l/37.json", "m/l/38.json", "m/l/39.json", "m/l/40.json", "m/l/41.json", "m/l/42.json", "m/l/43.json", "m/l/44.json", "m/l/45.json", "m/l/46.json", "m/l/47.json", "m/l/48.json", "m/l/49.json", "m/l/50.json", "m/l/51.json", "m/l/52.json", "m/l/53.json", "m/l/54.json", "m/l/55.json", "m/l/56.json", "m/l/57.json", "m/l/58.json", "m/l/59.json", "m/l/60.json", "m/l/61.json", "m/l/62.json", "m/l/63.json", "m/l/64.json", "m/l/65.json"];
addEventListener('install', e => e.waitUntil(caches.open(BASE).then(c => c.addAll(FILE.map(f => new Request(f, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('hb-') && n !== BASE && n !== MOD).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const chiave = e.request.mode === 'navigate' ? './' : e.request, c = await caches.match(chiave, { ignoreSearch: true }); if (c) return c;
    const r = await fetch(e.request);
    if (r.ok && /\/m\/([al]\/)?\w+\.json$/.test(u.pathname)) { const copia = r.clone(); e.waitUntil(caches.open(MOD).then(m => m.put(e.request, copia)).catch(() => { })); }
    return r;
  })());
});
// "Usa senza rete": scarica tutti i modelli nella versione leggera e racconta a che punto è.
addEventListener('message', e => {
  if (e.data !== 'scarica') return; const porta = e.ports[0];
  e.waitUntil((async () => {
    try {
      const m = await caches.open(MOD); let n = 0; const coda = [...LEGGERI];
      await Promise.all(Array.from({ length: 4 }, async () => { for (let f; (f = coda.shift());) { if (!await m.match(f)) await m.add(f); porta.postMessage({ n: ++n, tot: LEGGERI.length }); } }));
      porta.postMessage({ fine: true });
    } catch { porta.postMessage({ errore: true }); }
  })());
});
