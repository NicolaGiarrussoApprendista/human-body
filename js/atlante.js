// Atlante: elenco, modello 3D e scheda della struttura scelta.
import { TOCCO, TIPI, durata, nodiDi, perStruttura, MASSAGGI } from './massaggi.js';
import { D, SISTEMI, STRATI, ZONE, PERCORSI, bambini, meshDi, nome, lato, dove, facolt, sistemaDi, sis, inZona, piatto, esc, maiusc } from './dati.js';
import { sezioni, trovaVia, trovaZona, TINTE } from './sezioni.js';
import { segnaRisposta } from './memoria.js';
const $ = i => document.getElementById(i);
export const A = { sis: 'muscoli', strati: {}, sel: -1, solo: false, via: [], zona: null, giro: null, mas: null, inserzioni: false, parte: 'a', sfida: null, alta: null, liv: [], lato: 0, completo: false };
let S, vaiImpara;
const dietro = /posterior|dorsal|dorsi|gluteal|gluteus|trapezius|rhomboid|spin|calcaneal|soleus|gastrocnemius|biceps femoris|semi(tend|memb)|erector|longissimus|iliocostalis|occipital|lumbar|sacr|triceps|infraspin|supraspin|teres|popliteal|scapul|vertebra|coccyx|kidney|multifid|splenius|extensor (carpi|digit|indicis|pollicis)|back|piriformis|sciatic|olecran|anconeus/i, davanti = /tibialis anterior|extensor (digitorum|hallucis) (longus|brevis)$|subscapularis|anterior|transversospinalis|sphenoid/i;
export const verso = i => { const e = nome(i).en, l = D.nodes[i][2], x = l === 1 ? .45 : l === 2 ? -.45 : .15; return dietro.test(e) && !davanti.test(e) ? [x, .1, -1] : /plantar|sole\b|plantae/i.test(e) ? [x, -1, .5] : [x, .1, 1]; };
export const qualita = s => A.alta === true ? 'alta' : A.alta === false ? 'leggera' : (innerWidth < 760 || s === 'muscular') ? 'leggera' : 'alta';
const strato = k => k === 'organi' ? D.organi : k === 'fasce' ? D.fasce : sis(k).mesh;
const modoStrato = k => A.strati[k] ?? 0;
const mioStrato = () => A.strati[A.sis] !== 0;

// livelli: si entra in una sezione colorata alla volta, fino ai singoli nomi
const qui = () => A.liv.reduce((q, j) => q.figli[j], sezioni(A.sis));
const esplora = () => A.sel < 0 && !A.mas && !A.giro;
const delLato = f => f.nodi.filter(i => !A.lato || !D.nodes[i][2] || D.nodes[i][2] === A.lato);
let colori = new Map();
function vaiA(v, l = 0) {
  A.liv = v; const n = qui().nodi, laterale = v.length && n.every(i => D.nodes[i][2]) && n.reduce((s, i) => s + Math.abs(D.box[D.nodes[i][3]][0]), 0) / n.length > 60;
  A.lato = laterale ? l || A.lato || 1 : 0;
}
function entra(j, l) {
  if (!mioStrato()) delete A.strati[A.sis]; const f = qui().figli[j]; if (!f) return;
  if (f.foglia) { scegli(f.nodi.find(i => D.nodes[i][2] === (l || A.lato || 1)) ?? f.nodi[0], { vola: true, rivela: true }); mostraLato('scheda', 'mezzo'); return; }
  vaiA([...A.liv, j], l); mostraLivello();
}
function mostraLivello() { A.sel = -1; A.solo = false; A.inserzioni = false; A.sfida = null; ridipingi(true); scheda(); elenco(); $('lista').scrollTop = 0; inquadraTutto(); }
function risali(n) { chiudiMassaggio(); A.giro = null; if (n === undefined) { if (A.sel < 0) vaiA(A.liv.slice(0, -1)); } else vaiA(A.liv.slice(0, n)); mostraLivello(); }
function sentiero() {
  const el = $('sentiero'), v = [sezioni(A.sis)]; for (const j of A.liv) v.push(v[v.length - 1].figli[j]); el.hidden = !!A.mas || !!A.giro; if (el.hidden) return;
  if (v.length < 2 && A.sel < 0) { el.innerHTML = '<p>Tocca una parte colorata per entrare</p>'; return; }
  el.innerHTML = '<button data-su="indietro" aria-label="Torna indietro di un livello">‹</button>' + v.map((q, n) => n === v.length - 1 && A.sel < 0 ? `<b>${esc(q.t)}</b>` : `<button data-su="${n}">${esc(q.t)}</button>`).join('<span>›</span>') + (A.sel < 0 ? A.lato ? `<button data-su="lato">Vai al lato ${A.lato === 1 ? 'destro' : 'sinistro'}</button>` : '' : `<span>›</span><b>${esc(nome(A.sel).it)}</b>`);
  el.scrollLeft = 9999;
}
// targhette: i nomi delle sezioni accanto al corpo, collegati da una linea
const T = { v: [], rifai: true };
const breve = t => maiusc(t.replace(/^Muscol[oi] /, ''));
function targhe() {
  const el = $('targhe'); if (document.body.dataset.v !== 'atlante') return;
  const spente = !esplora() || !mioStrato() || !colori.size; el.hidden = spente; if (spente) { T.rifai = true; return; }
  el.classList.toggle('via', !!S.volo); if (S.volo) { T.rifai = true; return; }
  const su = $('alto').offsetTop + $('alto').offsetHeight + 8, giu = S.h - $('barra').offsetHeight - 18, punto = b => S.proietta(b);
  if (T.rifai) {
    T.rifai = false; const f = qui().figli, posti = Math.max(1, Math.floor((giu - su) / 40)) * 2;
    let v = f.map((q, j) => {
      const n = delLato(q), ancora = l => { const w = n.filter(i => D.nodes[i][2] === l).map(i => D.box[D.nodes[i][3]]); if (!w.length) return null; const c = [0, 1, 2].map(e => w.reduce((s, b) => s + b[e], 0) / w.length); return [w.reduce((a, b) => Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) < Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) ? b : a), l]; };
      const c = ancora(0), p = c ? [c] : [ancora(1), ancora(2)].filter(Boolean); return { q, j, p, peso: q.foglia ? D.box[D.nodes[n[0]][3]][3] : 1e4 + q.n };
    });
    const fuori = v.length - posti; if (fuori > 0) v = v.sort((a, b) => b.peso - a.peso).slice(0, posti - 1); $('altri').hidden = fuori <= 0; $('altri').textContent = `Altri ${fuori + 1} nell'elenco`;
    const x = a => punto(a[0])[0], soli = v.filter(t => t.p.length === 1).sort((a, b) => x(a.p[0]) - x(b.p[0])); let sx = 0, dx = 0;
    soli.forEach((t, k) => { t.a = t.p[0]; t.des = k >= soli.length / 2; t.des ? dx++ : sx++; });
    v.filter(t => t.p.length > 1).sort((a, b) => punto(a.p[0][0])[1] - punto(b.p[0][0])[1]).forEach(t => { t.des = dx < sx; t.des ? dx++ : sx++; t.p.sort((a, b) => x(a) - x(b)); t.a = t.p[t.des ? 1 : 0]; });
    $('nomi').innerHTML = v.map(t => `<button data-j="${t.j}" data-l="${t.a[1]}" class="${t.des ? 'des' : ''}" style="--c:${TINTE[t.j % TINTE.length]}">${esc(breve(t.q.t))}</button>`).join('');
    [...$('nomi').children].forEach((b, k) => { v[k].b = b; v[k].h = b.offsetHeight; v[k].w = b.offsetWidth; }); T.v = v;
  }
  let linee = '';
  for (const des of [false, true]) {
    const c = T.v.filter(t => t.des === des); for (const t of c) t.xy = punto(t.a[0]); c.sort((a, b) => a.xy[1] - b.xy[1]);
    let y = su; for (const t of c) { t.y = Math.max(y, t.xy[1] - t.h / 2); y = t.y + t.h + 5; }
    y = giu; for (const t of [...c].reverse()) { t.y = Math.min(t.y, y - t.h); y = t.y - 5; }
    for (const t of c) { t.b.style.top = t.y + 'px'; const x = des ? S.w - 8 - t.w : 8 + t.w, k = TINTE[t.j % TINTE.length]; linee += `<path d="M${x} ${t.y + t.h / 2}L${t.xy[0]} ${t.xy[1]}" stroke="${k}"/><circle cx="${t.xy[0]}" cy="${t.xy[1]}" r="4" fill="${k}"/>`; }
  }
  $('linee').innerHTML = linee;
}

export function avvia(scena, impara) {
  S = scena; vaiImpara = impara;
  $('sistema').innerHTML = SISTEMI.map(s => `<option value="${s.k}">${s.x}</option>`).join('');
  $('sistema').onchange = e => apri(e.target.value, A.zona);
  $('strati').onclick = e => { const b = e.target.closest('button'); if (b?.dataset.k) tocca(b.dataset.k); else if (b) { const v = velati(); for (const k of altri()) A.strati[k] = v ? 2 : 1; ridipingi(true); } };
  $('sentiero').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset.su; if (q === 'indietro') risali(); else if (q === 'lato') { A.lato = 3 - A.lato; mostraLivello(); } else risali(+q); };
  $('nomi').onclick = e => { const b = e.target.closest('button'); if (b) entra(+b.dataset.j, +b.dataset.l); };
  $('altri').onclick = () => mostraLato('elenco', 'mezzo'); $('completo').onclick = () => { A.completo = !A.completo; elenco(); };
  S.dopo = targhe; S.mossa = giu => { if (!giu) { T.rifai = true; S.sporca(); } };
  $('albero').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.j) { entra(+b.dataset.j); return; } const i = +b.dataset.i;
    if (b.classList.contains('apri')) { const l = b.closest('li'), giu = l.classList.toggle('giu'); b.setAttribute('aria-expanded', giu); if (giu && !l.querySelector('ul')) l.insertAdjacentHTML('beforeend', ramo(bambini[i])); return; }
    scegli(i, { vola: true, rivela: true }); mostraLato('scheda', 'mezzo');
  };
  $('cerca').oninput = () => elenco(); $('cercaTutto').onchange = () => elenco();
  $('zona').onclick = () => { A.zona = null; elenco(); };
  $('scheda').onclick = azioni; $('barra').onclick = comandi; $('togliscelta').onclick = () => { ritorna(); };
  $('linguette').onclick = e => { const b = e.target.closest('button'); if (!b || trascinato) return; const f = $('atlante').dataset.foglio;
    if (b.id === 'foglio') livello(f === 'basso' ? 'mezzo' : 'basso'); else mostraLato(b.dataset.l, f === 'basso' ? 'mezzo' : b.getAttribute('aria-selected') === 'true' ? 'basso' : f); };
  // sul telefono il pannello si alza e si abbassa trascinando la sua barra
  let y0 = null, trascinato = false;
  $('linguette').addEventListener('pointerdown', e => { y0 = e.clientY; trascinato = false; });
  addEventListener('pointerup', e => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; if (Math.abs(d) < 24) return; trascinato = true; setTimeout(() => { trascinato = false; }, 60); const l = ['basso', 'mezzo', 'alto']; livello(l[Math.max(0, Math.min(2, l.indexOf($('atlante').dataset.foglio) - Math.sign(d)))]); });
  addEventListener('pointercancel', () => { y0 = null; });
  $('cerca').addEventListener('focus', () => { if (innerWidth < 900) livello('alto'); });
  tocchi(S.c, (x, y) => { if (document.body.dataset.v !== 'atlante') return; const m = S.tocca(x, y); if (m < 0) return; const i = D.perMesh[m]; if (A.scava) { A.via.push(meshDi(i)); ridipingi(); return; } if (esplora() && colori.has(m)) { entra(colori.get(m), D.nodes[i][2]); return; } scegli(i); mostraLato('scheda'); });
  let ultimo = 0; S.c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || document.body.dataset.v !== 'atlante') return; const t = performance.now(); if (t - ultimo < 60) return; ultimo = t; const m = S.tocca(e.clientX, e.clientY); S.accarezza(m); const f = $('fumetto'); S.c.style.cursor = m >= 0 ? 'pointer' : ''; if (m < 0) { f.hidden = true; return; } const i = D.perMesh[m]; f.textContent = esplora() && colori.has(m) ? qui().figli[colori.get(m)].t : nome(i).it + (lato(i) ? ' · ' + dove(i) : ''); f.hidden = false; const b = S.c.getBoundingClientRect(); f.style.left = Math.min(e.clientX - b.left + 14, b.width - f.offsetWidth - 8) + 'px'; f.style.top = Math.max(8, e.clientY - b.top - 34) + 'px'; });
  S.c.addEventListener('pointerleave', () => { $('fumetto').hidden = true; S.accarezza(-1); });
  addEventListener('keydown', e => { if (document.body.dataset.v !== 'atlante' || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape') risali(); if (A.mas && A.sel < 0 && e.key === 'ArrowRight') passoMassaggio(1); if (A.mas && A.sel < 0 && e.key === 'ArrowLeft') passoMassaggio(-1); if (A.giro && e.key === 'ArrowRight') passo(1); if (A.giro && e.key === 'ArrowLeft') passo(-1); });
}
export function tocchi(c, f) { let g = null; c.addEventListener('pointerdown', e => { g = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; }); c.addEventListener('pointerup', e => { if (g && Math.hypot(e.clientX - g[0], e.clientY - g[1]) < 7 && performance.now() - g[2] < 600) f(e.clientX, e.clientY, e); g = null; }); }
// un tocco accende o spegne uno strato, anche quello dell'apparato aperto
const altri = () => STRATI.map(s => s[0]).filter(k => k !== A.sis && modoStrato(k));
const velati = () => altri().some(k => modoStrato(k) === 1);
function tocca(k) {
  const mio = k === A.sis, acceso = mio ? mioStrato() : modoStrato(k) > 0;
  if (acceso) { A.strati[k] = 0; const m = A.sel >= 0 ? meshDi(A.sel)[0] : -1; if (m >= 0 && (mio ? sis(k).mesh : strato(k)).includes(m)) { A.sel = -1; A.solo = false; A.inserzioni = false; A.giro = null; scheda(); segna(); elenco(); } }
  else A.strati[k] = mio ? 2 : /pelle|fasce/.test(k) || (altri().length && altri().every(x => modoStrato(x) === 1)) ? 1 : 2;
  ridipingi(true);
}
function mettiStrati() {
  const l = [STRATI.find(s => s[0] === A.sis) || [A.sis, sis(A.sis).t], ...STRATI.filter(s => s[0] !== A.sis)];
  $('strati').innerHTML = l.map(([k, t]) => { const q = k === A.sis ? (mioStrato() ? 2 : 0) : modoStrato(k); return `<button data-k="${k}" data-m="${q}" aria-pressed="${q > 0}" title="${['Tocca per mostrare', 'In trasparenza, tocca per togliere', 'Tocca per togliere'][q]}"><i></i>${t}</button>`; }).join('') + `<button aria-pressed="${velati()}"${altri().length ? '' : ' disabled'} title="Rende trasparenti gli altri strati">Trasparenza</button>`;
}
function livello(f) { const era = $('atlante').dataset.foglio; $('atlante').dataset.foglio = f; if (era !== f && S.w && innerWidth < 900) { S.misura(); if (A.sel < 0 && !A.mas) inquadraTutto(); } $('foglio').setAttribute('aria-expanded', f !== 'basso'); }
function mostraLato(l, foglio) { if (foglio) livello(foglio); $('atlante').dataset.lato = l; document.querySelectorAll('#linguette [data-l]').forEach(b => b.setAttribute('aria-selected', b.dataset.l === l)); }

export async function apri(k, zona = null, i = -1) {
  chiudiMassaggio(); A.sis = k; A.zona = zona; A.liv = []; A.lato = 0; A.completo = false; A.sel = -1; A.solo = false; A.via = []; A.giro = null; A.inserzioni = false; A.scava = false; A.strati = { ...(sis(k).base || {}) };
  if (sis(k).fem) A.strati = {};
  const v = zona && trovaZona(k, zona.z); if (v) { vaiA(v, zona.l); A.zona = null; }
  $('sistema').value = k; $('cerca').value = ''; $('strati').hidden = !!sis(k).fem; mostraLato(i >= 0 ? 'scheda' : 'elenco', i >= 0 ? 'mezzo' : 'basso'); elenco(); scheda();
  S.stato(() => { }); inquadraTutto(true);
  await ridipingi(true); if (i >= 0) scegli(i, { vola: true, rivela: true });
}
function inquadraTutto(subito) {
  const s = sis(A.sis), z = A.zona && ZONE[A.zona.z];
  if (A.liv.length && !A.zona) {
    const n = delLato(qui()), d = [0, 0, 0]; for (const i of n) verso(i).forEach((x, e) => { d[e] += x / n.length; });
    const dir = Math.hypot(d[1], d[2]) < .45 ? [A.lato === 2 ? -.7 : .7, .1, .8] : [A.lato ? d[0] : .1, d[1], d[2]];
    S.inquadra(n.map(i => D.nodes[i][3]), { largo: S.w < 600 ? 1.5 : 1.3, dir, subito }); return;
  }
  if (z) { const v = A.zona.l === 2 ? -1 : 1; S.vola([(z[1] + z[3]) / 2 * v, (z[2] + z[4]) / 2, 0], Math.hypot(z[3] - z[1], z[4] - z[2]) / 2 + z[5] * 1.15, [0, .05, 1], subito); return; }
  if (['pelle', 'muscoli', 'ossa', 'giunture', 'nervi', 'cuore', 'linfa'].includes(A.sis)) { const k = Math.min(1.6, S.h / Math.max(120, S.h - $('alto').offsetHeight - $('barra').offsetHeight - 26)); S.vola([0, .87, .02], .9 * k, [0, .03, 1], subito, .37, .1); }
  else if (s.fem) S.vola([0, 1.02, 0], .42, [.35, .05, 1], subito); else S.inquadra(s.mesh, { largo: 1.15, dir: [.3, .05, 1], subito });
}
function ritorna() { if (A.sel < 0) { A.liv = []; A.lato = 0; } chiudiMassaggio(); A.sel = -1; A.solo = false; A.inserzioni = false; A.giro = null; A.via = []; ridipingi(true); scheda(); elenco(); inquadraTutto(); segna(); }

// colora il modello secondo sistema, strati, scelta e parti tolte
let turno = 0;
export async function ridipingi(carica) {
  const g = A.mas && A.sel < 0 ? A.mas : null, mio = ++turno, servono = new Set(sis(A.sis).mesh);
  for (const [k] of STRATI) if (modoStrato(k)) strato(k).forEach(m => servono.add(m));
  if (g) [...g.oro, ...g.rosso].forEach(m => servono.add(m));
  if (A.sel >= 0) meshDi(A.sel).forEach(m => servono.add(m)); if (A.inserzioni === 'n') nerviDi(A.sel).forEach(m => servono.add(m)); else if (A.inserzioni) { D.inserzioni.forEach(m => servono.add(m)); sis('ossa').mesh.forEach(m => servono.add(m)); }
  const dipingi = () => {
    if (document.body.dataset.v !== 'atlante') return;
    const scelti = new Set(A.sel >= 0 ? meshDi(A.sel) : g ? g.oro : []), via = new Set(A.via.flat()), nv = A.inserzioni === 'n' && A.sel >= 0 ? nerviDi(A.sel) : [], at = A.inserzioni && A.inserzioni !== 'n' && A.sel >= 0 ? D.att[D.nodes[A.sel][0]] : null, l = A.sel >= 0 ? D.nodes[A.sel][2] : 0, fem = sis(A.sis).fem;
    colori = new Map(); if (esplora() && !A.zona && mioStrato()) qui().figli.forEach((f, j) => delLato(f).forEach(i => colori.set(D.nodes[i][3], j)));
    S.velo.forza.value = A.solo && A.sis === 'muscoli' ? .4 : 1;
    S.stato(metti => {
      const modo = new Map();
      for (const [k] of STRATI) { const q = k === A.sis ? 0 : modoStrato(k); if (q) for (const m of strato(k)) if (!facolt(D.perMesh[m]) && (k === 'fasce' || !D.velanti.has(m))) modo.set(m, q); }
      if (mioStrato()) for (const m of sis(A.sis).mesh) { const i = D.perMesh[m]; if (facolt(i) || D.velanti.has(m)) continue; modo.set(m, A.solo || (colori.size && !colori.has(m)) ? 1 : fem && !/uter|ovar|fallop|vagin|breast/.test(D.fem[m - 4000].k.replace('ureter', '')) ? 1 : 2); }
      if (A.solo && !at) for (const [m, q] of modo) if (q === 2) modo.set(m, 1);
      if (at && A.strati.ossa !== 0) for (const m of sis('ossa').mesh) modo.set(m, 2);
      for (const m of via) modo.delete(m);
      for (const m of scelti) modo.set(m, 2);
      for (const [m, q] of modo) metti(m, q, scelti.has(m) && q === 2 && !nv.length ? 1 : 0, colori.has(m) && q === 2 ? colori.get(m) % TINTE.length + 1 : 0);
      for (const m of nv) metti(m, 2, 8);
      if (g) for (const m of g.rosso) metti(m, 2, g.sopra.has(m) ? 7 : 6);
      if (at) for (const [q, c] of [['o', 9], ['i', 10]]) if (q === A.inserzioni) for (const [m, s] of at[q]) if (!s || !l || s === l) metti(m, 2, c);
    });
    mettiStrati(); sentiero(); T.rifai = true;
    $('annulla').disabled = !A.via.length; $('scava').setAttribute('aria-pressed', !!A.scava); $('togliscelta').hidden = A.sel < 0 && !A.mas && !A.via.length && !A.liv.length; $('fine').textContent = A.alta === true || (A.alta === null && qualita(sis(A.sis).u[0]?.split('.')[0]) === 'alta') ? 'Dettaglio alto' : 'Dettaglio leggero';
  };
  dipingi();
  if (carica) { try { await S.servi([...servono], qualita, (a, t) => attesa(a, t)); attesa(1, 1); } catch (e) { $('attesa').hidden = false; $('attesa').textContent = 'Il modello non si è caricato. Controlla la connessione e riapri l\'apparato.'; return; } if (mio === turno) dipingi(); }
}
export function attesa(a, t) { const e = $('attesa'); e.hidden = a >= t; if (a < t) { e.innerHTML = `Carico il modello <progress max="${t}" value="${a}"></progress> ${(a / 1e6).toFixed(1).replace('.', ',')} di ${(t / 1e6).toFixed(1).replace('.', ',')} MB`; } }

const riga = i => { const n = nome(i), q = bambini[i].length; return `<li${''}><div>${q ? `<button class="apri" data-i="${i}" aria-expanded="false" aria-label="Apri ${esc(n.it)}"></button>` : ''}<button class="nome${q ? ' gruppo' : ''}" data-i="${i}">${esc(n.it)}${lato(i) ? `<small>${dove(i)}</small>` : ''}</button></div></li>`; };
const ramo = l => `<ul>${l.map(riga).join('')}</ul>`;
function elenco() {
  const q = piatto($('cerca').value.trim()), z = $('zona'), a = $('albero'); z.hidden = !A.zona; if (A.zona) z.textContent = ZONE[A.zona.z][0] + ' ×'; $('dovunque').hidden = !q; $('completo').hidden = !!q || !!A.zona; $('completo').textContent = A.completo ? 'Torna alle sezioni' : 'Elenco completo';
  if (q) {
    const tutto = $('cercaTutto').checked, r = [], visti = new Set(), pa = q.split(/\s+/);
    const fuori = new Set(discendenti(D.ids.insertions)), nudo = t => piatto(t).replace(/^(muscol[oi]|osso|nervo|arteria|vena) /, '');
    const base = tutto ? D.nodes.map((_, i) => i) : sis(A.sis).r.flatMap(discendenti);
    for (const i of base) { const n = nome(i), t = piatto(n.it + ' ' + (n.la || '') + ' ' + n.en); if (fuori.has(i) || !pa.every(p => t.includes(p))) continue; const k = D.nodes[i][0] + ':' + D.nodes[i][2]; if (visti.has(k)) continue; visti.add(k); r.push([nudo(n.it) === nudo(q) ? 0 : nudo(n.it).startsWith(nudo(q)) ? 1 : piatto(n.it).includes(q) ? 2 : 3, i]); }
    r.sort((x, y) => x[0] - y[0]); $('conta').textContent = r.length === 1 ? '1 risultato' : r.length + ' risultati';
    const testo = extra(tutto).filter(e => pa.every(p => piatto(e.it + ' ' + e.la).includes(p)));
    a.innerHTML = ramo(r.slice(0, 120).map(x => x[1])) + (testo.length ? blocco(testo) : '') || ''; if (!r.length && !testo.length) a.innerHTML = '<p>Nessuna struttura con questo nome. Prova con il nome latino o cerca in tutti gli apparati.</p>'; return;
  }
  if (A.zona) {
    const v = sis(A.sis).r.flatMap(discendenti).filter(i => { const m = D.nodes[i][3]; return m >= 0 && D.box[m] && inZona(A.zona.z, A.zona.l, D.box[m]); }).sort((x, y) => nome(x).it.localeCompare(nome(y).it, 'it'));
    $('conta').textContent = v.length + ' strutture in questa zona'; a.innerHTML = v.length ? ramo(v) : '<p>Nessuna struttura di questo apparato in questa zona. Tocca il nome della zona qui sopra per vedere tutto l\'apparato.</p>'; return;
  }
  if (!A.completo) {
    const l = qui(); $('conta').textContent = A.liv.length ? `${l.t}: ${l.n} nomi` : 'Dal grande al piccolo: scegli una sezione';
    a.innerHTML = `<ul class="sez">${l.figli.map((f, j) => `<li><button class="nome" data-j="${j}"${f.foglia ? ` data-i="${f.nodi.find(i => D.nodes[i][2] === (A.lato || 1)) ?? f.nodi[0]}"` : ''}><i style="background:${TINTE[j % TINTE.length]}"></i><span>${esc(f.t)}</span>${f.foglia ? '' : `<small>${f.n} nomi ›</small>`}</button></li>`).join('')}</ul>`; segna(); return;
  }
  const s = sis(A.sis), r = s.r.length === 1 ? bambini[s.r[0]] : s.r, u = new Set(s.r.flatMap(discendenti).filter(i => D.nodes[i][3] >= 0).map(i => D.nodes[i][0]));
  $('conta').textContent = `${u.size} strutture diverse nel modello`; a.innerHTML = ramo(r) + blocco(extra(false));
}
const discendenti = i => [i, ...bambini[i].flatMap(discendenti)];
const extra = t => t ? Object.values(D.extra).flat() : D.extra[A.sis] || [];
const blocco = l => l.length ? `<h3>Non visibili nel modello 3D</h3><div class="extra">${l.map(e => `<details><summary>${esc(e.it)}</summary>${corpo(e)}</details>`).join('')}</div>` : '';
const corpo = n => n.m ? `<dl>${['Origine', 'Inserzione', 'Innervazione', 'Azione', 'Nella pratica'].map((t, k) => `<div${k === 4 ? ' class="prat"' : ''}><dt>${t}</dt><dd>${esc(n.m[k])}${/[.!?]$/.test(n.m[k]) ? '' : '.'}</dd></div>`).join('')}</dl>` : `<p>${esc(n.d || '')}</p>`;

export function scegli(i, { vola = false, rivela = false } = {}) {
  const s = sistemaDi(i); A.sel = i; A.inserzioni = false; A.parte = 'a'; A.sfida = null; if (rivela) A.solo = true;
  if (s && s.k !== A.sis && !sis(A.sis).mesh.includes(meshDi(i)[0]) && rivela) { A.sis = s.k; $('sistema').value = s.k; A.strati = { ...(s.base || {}) }; $('strati').hidden = !!s.fem; A.via = []; A.liv = []; A.lato = 0; elenco(); }
  const m0 = meshDi(i)[0], v = m0 === undefined ? null : trovaVia(A.sis, D.perMesh[m0]); if (v) { const era = A.liv.join(); vaiA(v, D.nodes[i][2]); if (era !== A.liv.join() && !$('cerca').value) elenco(); }
  ridipingi(true); scheda(); segna(); if (vola) S.inquadra(meshDi(i), { largo: bambini[i].length ? 1.15 : 1.45, dir: verso(i) });
}
function segna() { document.querySelectorAll('#albero .nome').forEach(b => b.classList.toggle('ora', +b.dataset.i === A.sel)); }
export function schedaHTML(i) {
  const n = nome(i), s = sistemaDi(i);
  return `<h2>${esc(n.it)}</h2><p class="lat"><i>${esc(n.la || '')}</i>${n.la ? ' · ' : ''}<span lang="en">${esc(n.en)}</span></p>${lato(i) ? `<p class="lato">Lato ${lato(i)}</p>` : ''}${corpo(n)}`;
}
function scheda(fermo) {
  const el = $('scheda'), i = A.sel; if (!fermo) el.scrollTop = 0; $('atlante').classList.toggle('vuota', i < 0 && !A.mas);
  document.querySelector('#linguette [data-l=scheda]').textContent = i >= 0 ? nome(i).it : A.mas ? A.mas.m.n : 'Scheda';
  if (i < 0 && A.mas) { schedaMassaggio(el); return; }
  if (i < 0 && A.liv.length) { const q = qui(), d = typeof q.id === 'number' && D.names[q.id].d; el.innerHTML = `<h2>${esc(q.t)}</h2>${d ? `<p>${esc(d)}</p>` : ''}<p class="nota">${q.n} nomi in questa sezione. Toccane una parte per continuare.</p><div class="gettoni">${q.figli.map((f, j) => `<button data-a="sez" data-j="${j}">${esc(f.t)}</button>`).join('')}</div>`; return; }
  if (i < 0) { const s = sis(A.sis), n = s.r.length === 1 ? nome(s.r[0]) : { d: { sensi: 'Vista, udito ed equilibrio nel modello 3D; gusto, olfatto e tatto nelle schede in fondo all\'elenco.', nervi: nome(D.perEn['Nervous system & Sense organs'][0]).d, respiro: nome(D.perEn['Respiratory system'][0]).d, digerente: nome(D.perEn['Digestive system'][0]).d, ormoni: nome(D.perEn['Endocrine glands'][0]).d }[A.sis] }; el.innerHTML = `<h2>${s.x}</h2><p>${esc(n.d || '')}</p><p class="nota">Tocca una struttura sul modello, oppure cercala nell'elenco. Trascina per girare, usa due dita o la rotella per avvicinarti.</p><div class="az"><button class="pieno" data-a="impara">Mettiti alla prova</button><button data-a="caso">Sorprendimi</button></div>${s.fem ? '' : `<h3>Comincia da qui</h3><div class="gettoni">${sezioni(s.k).figli.map((f, j) => `<button data-a="sez" data-j="${j}">${esc(f.t)}</button>`).join('')}</div>`}${{ muscoli: 1, nervi: 1 }[A.sis] ? `<h3>Massaggi per questo apparato</h3>${legami(MASSAGGI.filter(m => (m.t === 'n') === (A.sis === 'nervi')))}` : ''}`; return; }
  const n = nome(i), sp = i, pa = []; let p = D.nodes[i][1]; while (p >= 0) { pa.unshift(p); p = D.nodes[p][1]; }
  const altro = D.nodes[i][2] ? (D.perEn[n.en] || []).find(k => D.nodes[k][2] === 3 - D.nodes[i][2] && D.nodes[k][0] === D.nodes[i][0]) : null, g = A.giro;
  const figli = bambini[i], ha = meshDi(i).length;
  const [si, no] = perStruttura(n.en);
  el.innerHTML = (A.mas ? `<button class="pieno" data-a="torna">Torna al massaggio</button>` : '') + (g ? `<div class="giro"><button data-a="prima" aria-label="Precedente">‹</button><span>${esc(PERCORSI[g.p].n)}: ${g.k + 1} di ${g.v.length}</span><button data-a="dopo" aria-label="Successiva">›</button></div>` : pa.length ? `<nav class="su">${pa.slice(-2).map(k => `<button data-a="vai" data-i="${k}">${esc(nome(k).it)}</button>`).join('<span>›</span>')}</nav>` : '')
    + `<h2>${esc(n.it)}</h2><p class="lat"><i>${esc(n.la || '')}</i>${lato(i) ? ` · lato ${lato(i)}` : ''}</p>` + (n.m ? tessere(i) : inBreve(n))
    + `<div class="az"><button data-a="solo" aria-pressed="${A.solo}">${A.solo ? 'Mostra il contesto' : 'Metti in evidenza'}</button>${ha ? '<button data-a="togli">Togli dal modello</button><button data-a="avvicina">Avvicina</button>' : ''}${altro !== null && altro !== undefined ? `<button data-a="vai" data-i="${altro}">Vai al lato ${lato(altro)}</button>` : ''}</div>`
    + sfida(i) + vicini(i)
    + (si.length ? `<h3>Massaggi per questa zona</h3>${legami(si)}` : '') + (no.length ? `<h3>Non premere qui durante</h3>${legami(no)}` : '')
    + (figli.length ? `<h3>Comprende</h3><div class="figli">${unici(figli).map(k => `<button data-a="vai" data-i="${k}">${esc(nome(k).it)}</button>`).join('')}</div>` : '');
}
const unici = l => { const v = new Set(); return l.filter(i => !v.has(D.nodes[i][0]) && v.add(D.nodes[i][0])); };
function azioni(e) {
  const l = e.target.closest('a[href^="#massaggio-"]'); if (l && l.hash === location.hash) { e.preventDefault(); massaggia(MASSAGGI.find(m => '#massaggio-' + m.k === l.hash)); return; }
  const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'torna') { A.sel = -1; A.inserzioni = false; passoMassaggio(0); segna(); } if (a === 'mPrima') passoMassaggio(-1); if (a === 'mDopo') passoMassaggio(1); if (a === 'tempo') cronometro();
  if (a === 'vai') { A.giro = null; scegli(+b.dataset.i, { vola: true, rivela: true }); }
  if (a === 'sez') entra(+b.dataset.j);
  if (a === 'solo') { A.solo = !A.solo; ridipingi(); scheda(); }
  if (a === 'parte') { A.parte = b.dataset.q; mostraParte(); }
  if (a === 'caso') { const l = sis(A.sis).r.flatMap(discendenti).filter(k => D.nodes[k][3] >= 0 && !facolt(k)); scegli(l[Math.random() * l.length | 0], { vola: true, rivela: true }); }
  if (a === 'sfida') { const f = A.sfida; if (f.r !== undefined) return; f.r = +b.dataset.o; segnaRisposta(nome(A.sel).en, f.o[f.r] === f.g); scheda(true); }
  if (a === 'togli') { A.via.push(meshDi(A.sel)); A.sel = -1; A.solo = false; A.inserzioni = false; ridipingi(); scheda(); segna(); }
  if (a === 'avvicina') S.inquadra(meshDi(A.sel), { largo: 1.25 });
  if (a === 'impara') vaiImpara(A.sis); if (a === 'prima') passo(-1); if (a === 'dopo') passo(1);
}
function comandi(e) {
  const b = e.target.closest('button[data-c]'); if (!b) return; const c = b.dataset.c;
  const v = { davanti: [0, .03, 1], dietro: [0, .03, -1], sinistra: [1, .03, 0], destra: [-1, .03, 0] }[c]; if (v) S.vista(v);
  if (c === 'grande') { const g = $('atlante').classList.toggle('grande'); b.setAttribute('aria-pressed', g); b.textContent = g ? 'Riduci' : 'Ingrandisci'; S.misura(); if (A.sel < 0 && !A.mas) inquadraTutto(); }
  if (c === 'piu') S.zoom(.7); if (c === 'meno') S.zoom(1.4);
  if (c === 'annulla') { A.via.pop(); ridipingi(); } if (c === 'scava') { A.scava = !A.scava; ridipingi(); }
  if (c === 'fine') { A.alta = $('fine').textContent !== 'Dettaglio alto'; ridipingi(true); }
}
// visita guidata di un percorso, una struttura alla volta
export async function visita(p) {
  const v = unici(PERCORSI[p].nodi), s = sistemaDi(v[0]); await Promise.resolve(); chiudiMassaggio(); A.zona = null; A.liv = []; A.lato = 0; A.via = []; A.sis = s.k; A.strati = { ...(s.base || {}) }; $('sistema').value = s.k; $('strati').hidden = false; $('cerca').value = ''; elenco(); A.giro = { p, k: 0, v }; mostraLato('scheda', 'mezzo'); passo(0);
}
function passo(d) { const g = A.giro; g.k = (g.k + d + g.v.length) % g.v.length; const r = g; scegli(g.v[g.k], { vola: true, rivela: true }); A.giro = r; scheda(); }

// massaggio guidato: ogni passaggio accende in oro i muscoli da lavorare e in rosso le parti da evitare
const legami = l => `<div class="figli">${l.map(m => `<a href="#massaggio-${m.k}">${esc(m.n)}<small>${TIPI.find(t => t[0] === m.t)[1]} · ${durata(m)} min</small></a>`).join('')}</div>`;
const VISTA = { d: [.2, .12, -1], f: [.2, .1, 1], s: [.15, -1, .45], l: [1, .12, .35] };
function chiudiMassaggio() { if (A.mas) clearInterval(A.mas.timer); A.mas = null; }
export function pausa() { const g = A.mas; if (g?.timer) { clearInterval(g.timer); g.timer = 0; if (A.sel < 0) scheda(); } }
export async function massaggia(m) {
  chiudiMassaggio(); A.sis = m.t === 'n' ? 'nervi' : 'muscoli'; A.liv = []; A.lato = 0; A.zona = null; A.sel = -1; A.solo = true; A.via = []; A.giro = null; A.inserzioni = false; A.scava = false; A.strati = { ossa: 1 };
  if (m.t === 'n') A.strati.muscoli = 1;
  $('sistema').value = A.sis; $('strati').hidden = false; $('cerca').value = ''; elenco(); mostraLato('scheda', 'mezzo');
  A.mas = { m, k: 0, oro: [], rosso: nodiDi(m.e).flatMap(meshDi), sopra: new Set(m.nervo && m.k !== 'plesso' ? nodiDi([m.nervo]).flatMap(meshDi) : []), timer: 0, resta: 0 }; passoMassaggio(0);
}
function passoMassaggio(d) {
  const g = A.mas; if (!g) return; const k = Math.max(0, Math.min(g.m.p.length - 1, g.k + d)); if (k !== g.k || !g.resta) { g.k = k; g.resta = g.m.p[k][1] * 60; g.fine = Date.now() + g.resta * 1000; }
  const p = g.m.p[g.k], n = nodiDi(p[5]); g.oro = n.flatMap(meshDi); A.sel = -1; A.solo = true;
  ridipingi(true); scheda(); S.inquadra((g.m.uno ? n.filter(i => D.nodes[i][2] !== 2) : n).flatMap(meshDi), { largo: 1.55, dir: VISTA[p[4]] });
}
const orologio = s => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
function cronometro() {
  const g = A.mas; if (g.timer) { clearInterval(g.timer); g.timer = 0; scheda(); return; }
  g.fine = Date.now() + g.resta * 1000;
  g.timer = setInterval(() => {
    g.resta = Math.max(0, Math.round((g.fine - Date.now()) / 1000)); const o = $('orologio');
    if (o) o.textContent = orologio(g.resta);
    if (g.resta) return;
    if (g.k + 1 < g.m.p.length) { if (A.sel >= 0) { A.sel = -1; segna(); } passoMassaggio(1); } else { clearInterval(g.timer); g.timer = 0; g.finito = true; g.resta = g.m.p[g.k][1] * 60; if (A.sel < 0) scheda(); }
  }, 250); scheda();
}
function schedaMassaggio(el) {
  const g = A.mas, m = g.m, p = m.p[g.k], ultimo = g.k === m.p.length - 1;
  el.innerHTML = `<nav class="su"><a href="#massaggi">Massaggi</a><span>›</span><span>${TIPI.find(t => t[0] === m.t)[1]}</span></nav><h2>${esc(m.n)}</h2>`
    + (g.k === 0 ? `<p>${esc(m.d)}</p><p class="nota">${esc(m.pos)}</p>` : '')
    + `<div class="giro"><button data-a="mPrima" aria-label="Passaggio precedente"${g.k ? '' : ' disabled'}>‹</button><span>Passaggio ${g.k + 1} di ${m.p.length}</span><button data-a="mDopo" aria-label="Passaggio successivo"${ultimo ? ' disabled' : ''}>›</button></div>
    <h3>${esc(p[0])}</h3><p>${esc(p[3])}</p><p class="tocco"><span aria-hidden="true">${[1, 2, 3].map(x => `<i${x <= p[2] ? ' class="on"' : ''}></i>`).join('')}</span>${TOCCO[p[2]]}</p>
    <div class="tempo"><b id="orologio" role="timer" aria-live="off">${orologio(g.resta)}</b><button class="pieno" data-a="tempo">${g.timer ? 'Pausa' : g.finito ? 'Ripeti il passaggio' : 'Avvia il tempo'}</button></div><small>${g.finito && !g.timer ? 'Massaggio finito.' : 'Allo scadere si passa da solo al passaggio dopo.'}</small>
    <p class="chiave"><span class="oro">Lavora qui</span>${g.rosso.length ? '<span class="o">Non premere</span>' : ''}</p>
    <div class="prat"><dt>Cautele</dt><p>${esc(m.c)}</p></div><h3>Che cosa aspettarsi</h3><p>${esc(m.b)}</p>`;
}

// scheda a tessere: ogni domanda si tocca e, dove il modello lo permette, si accende sul corpo
const ICONE = { o: '<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>', i: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>', n: '<path d="M13 3 6 13h6l-1 8 7-10h-6z"/>', a: '<path d="M5 17c0-7 4-10 11-10M12 3l5 4-5 4"/>', p: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v8c0 5-2 8-5 8s-4-2-7-7c-1-2 1-3 3-1z"/>' };
const PARTI = [['a', 'Che cosa fa', 3], ['o', 'Da dove parte', 0], ['i', 'Dove arriva', 1], ['n', 'Chi lo comanda', 2], ['p', 'Come trattarlo', 4]];
const TERMINE = { o: 'Origine', i: 'Inserzione', n: 'Innervazione', a: 'Azione', p: 'Nella pratica' };
const punto = t => /[.!?]$/.test(t) ? t : t + '.';
let NERVI = null;
const ALIAS = [[/^nervi pettorali/, ['Medial pectoral nerve', 'Lateral pectoral nerve']], [/^nervi sottoscapolari/, ['Superior subscapular nerve', 'Inferior subscapular nerve']], [/interosseo anteriore/, ['Anterior interosseous nerve of forearm']], [/interosseo posteriore/, ['Posterior interosseous nerve of forearm']], [/per il piriforme/, ['Nerve to piriformis muscle']], [/per il quadrato del femore/, ['Nerve to quadratus femoris muscle']]];
function nerviDi(i) {
  const m = nome(i).m; if (!m) return []; const t = piatto(m[2]), l = D.nodes[i][2];
  NERVI ??= [...new Set(sis('nervi').r.flatMap(discendenti).map(k => D.nodes[k][0]))].map(k => [piatto(D.names[k].it).replace(/ \(.*/, ''), D.names[k].en]).filter(x => /^(nerv[oi]|plesso) /.test(x[0]) && !/venoso|corioideo/.test(x[0]));
  let e = NERVI.filter(x => new RegExp('\\b' + x[0].replace(/[^a-z0-9' ]/g, '.') + '\\b').test(t)); e = e.filter(x => !e.some(y => y !== x && y[0].length > x[0].length && y[0].includes(x[0]))).map(x => x[1]);
  if (!e.length) for (const [r, v] of ALIAS) if (r.test(t)) e.push(...v);
  return nodiDi(e).filter(k => !l || !D.nodes[k][2] || D.nodes[k][2] === l).flatMap(meshDi);
}
const zoneDi = (i, q) => { const at = D.att[D.nodes[i][0]], l = D.nodes[i][2]; return at ? at[q].filter(x => !l || !x[1] || x[1] === l).map(x => x[0]) : []; };
const inModello = (i, q) => q === 'n' ? nerviDi(i).length > 0 : q === 'o' || q === 'i' ? zoneDi(i, q).length > 0 : false;
function tessere(i) {
  const m = nome(i).m, q = A.parte, k = PARTI.find(p => p[0] === q)[2], acceso = inModello(i, q);
  const risposta = `<div class="risposta t-${q}" role="status"><small>${TERMINE[q]}</small><p>${esc(punto(m[k]))}</p>${acceso ? '<em>Guarda il corpo: è la parte colorata.</em>' : 'oin'.includes(q) ? '<em>Questo punto non è segnato sul modello 3D.</em>' : ''}</div>`;
  return `${risposta}<div class="tessere">${PARTI.filter(p => m[p[2]]).map(([x, t]) => `<button class="t-${x}" data-a="parte" data-q="${x}" aria-pressed="${x === q}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONE[x]}</svg><b>${t}</b></button>`).join('')}</div>`;
}
function mostraParte() {
  const i = A.sel, q = A.parte; A.inserzioni = inModello(i, q) ? q : false; if (A.inserzioni) A.solo = true; ridipingi(true); scheda(true);
  if (A.inserzioni === 'o' || A.inserzioni === 'i') { const z = zoneDi(i, q); S.inquadra(z, { largo: z.length > 1 ? 1.8 : 3, min: .05, dir: verso(i) }); } else S.inquadra(meshDi(i), { largo: q === 'n' ? 1.7 : 1.4, dir: verso(i) });
}
function inBreve(n) {
  const d = n.d || '', p = (d.match(/^[^]*?[.!?](?=\s+[A-ZÈ]|$)/) || [d])[0], r = d.slice(p.length).trim();
  return `<p class="breve">${esc(p)}</p>${r ? `<p>${esc(r)}</p>` : ''}`;
}
const caso = a => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [a[k], a[j]] = [a[j], a[k]]; } return a; };
function sfida(i) {
  const m = nome(i).m; if (!m) return '';
  if (!A.sfida) {
    const c = Math.random() * 2 | 0, g = m[c], pa = D.nodes[i][1], altri = [...new Set([...caso(bambini[pa] || []), ...caso(sis('muscoli').r.flatMap(discendenti))].map(k => nome(k).m?.[c]).filter(t => t && t !== g))].slice(0, 2);
    A.sfida = { c, g, o: caso([g, ...altri]) };
  }
  const f = A.sfida, dato = f.r !== undefined;
  return `<div class="sfida"><h3>Sfida: ${['da dove parte?', 'dove arriva?'][f.c]}</h3><p>Rispondi senza guardare le tessere.</p><div class="opz">${f.o.map((t, k) => `<button data-a="sfida" data-o="${k}"${dato ? ` disabled class="${t === f.g ? 'si' : k === f.r ? 'no' : ''}"` : ''}>${esc(t)}</button>`).join('')}</div>${dato ? `<p role="status"><b>${f.o[f.r] === f.g ? 'Giusto!' : 'Non ancora: la risposta è in verde.'}</b></p>` : ''}</div>`;
}
function vicini(i) {
  const m = D.nodes[i][3], b = m >= 0 && D.box[m]; if (!b) return ''; const s = sistemaDi(i); if (!s) return '';
  const l = s.mesh.filter(x => x !== m && D.box[x] && !facolt(D.perMesh[x]) && !D.velanti.has(x)).map(x => [Math.hypot(D.box[x][0] - b[0], D.box[x][1] - b[1], D.box[x][2] - b[2]), D.perMesh[x]]).sort((x, y) => x[0] - y[0]).map(x => x[1]).filter(k => D.nodes[k][0] !== D.nodes[i][0]);
  return `<h3>Che cosa c'è vicino</h3><div class="gettoni">${unici(l).slice(0, 5).map(k => `<button data-a="vai" data-i="${k}">${esc(nome(k).it)}</button>`).join('')}</div>`;
}
