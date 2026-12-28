// Imparare: percorsi, quattro tipi di esercizio e ripasso a distanza di giorni.
import { D, SISTEMI, PERCORSI, meshDi, nome, lato, sis, sistemaDi, facolt, esc, bambini } from './dati.js';
import { schedaHTML, verso, qualita, tocchi, attesa } from './atlante.js';
import { segnaRisposta, daRipassare, livello } from './memoria.js';
const $ = i => document.getElementById(i); let S, visita, Q = null;
const PASSI = 10, mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const unici = l => { const v = new Set(); return l.filter(i => D.nodes[i][3] >= 0 && !facolt(i) && !v.has(D.nodes[i][0]) && v.add(D.nodes[i][0])); };
const discendenti = i => [i, ...bambini[i].flatMap(discendenti)];
const fonte = v => v[0] === 'p' ? { t: PERCORSI[+v.slice(1)].n, n: unici(PERCORSI[+v.slice(1)].nodi) } : v === 'oggi' ? { t: 'Ripasso di oggi', n: unici(daRipassare().flatMap(e => D.perEn[e] || [])) } : { t: sis(v).x, n: unici(sis(v).r.flatMap(discendenti)).filter(i => !D.velanti.has(D.nodes[i][3])) };
const MODI = [['trova', 'Trova', 'Leggi un nome e tocca la struttura sul corpo.'], ['riconosci', 'Riconosci', 'Guarda la parte accesa e scegli il suo nome.'], ['teoria', 'Origine, azione, nervo', 'Domande sulla scheda di ogni muscolo.'], ['carte', 'Carte di ripasso', 'Prova a ricordare, poi gira la carta.']];

export function avvia(scena, v) {
  S = scena; visita = v;
  $('percorsi').onclick = e => { const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p; if (b.dataset.a === 'visita') visita(p); else { $('materia').value = 'p' + p; aggiorna(); $('scegli').scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  $('materia').innerHTML = `<optgroup label="Percorsi">${PERCORSI.map((p, i) => `<option value="p${i}">${p.n}</option>`).join('')}</optgroup><optgroup label="Apparati interi">${SISTEMI.map(s => `<option value="${s.k}">${s.x}</option>`).join('')}</optgroup>`;
  $('materia').onchange = aggiorna; $('modi').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) comincia($('materia').value, b.dataset.m); };
  $('ripasso').onclick = () => comincia('oggi', 'carte'); $('domanda').onclick = clic;
  tocchi(S.c, (x, y) => { if (document.body.dataset.v !== 'prova' || !Q || Q.modo !== 'trova' || Q.fatto) return; const m = S.tocca(x, y); if (m >= 0) rispondiTrova(D.perMesh[m]); });
}
export function materia(k) { if (k) $('materia').value = k; aggiorna(); }
export function aggiorna() {
  $('percorsi').innerHTML = PERCORSI.map((p, i) => { const n = unici(p.nodi), s = n.filter(k => livello(nome(k).en) >= 3).length; return `<li><div><h3>${p.n}</h3><p>${p.d}</p><span class="avanza"><i style="width:${100 * s / n.length}%"></i></span><small>${s} su ${n.length} imparate</small></div><div class="az"><button data-a="visita" data-p="${i}">Studia</button><button data-a="prova" data-p="${i}">Esercitati</button></div></li>`; }).join('');
  const f = fonte($('materia').value), mu = f.n.filter(i => nome(i).m).length, n = daRipassare().length;
  $('modi').innerHTML = MODI.map(([k, t, d]) => { const no = k === 'teoria' && mu < 4; return `<button data-m="${k}"${no ? ' disabled' : ''}><b>${t}</b><span>${no ? 'Disponibile dove ci sono muscoli.' : d}</span></button>`; }).join('');
  $('quanti').textContent = `${f.n.length} strutture`;
  $('ripasso').disabled = !n; $('ripassoTesto').textContent = n ? (n === 1 ? 'Oggi hai 1 struttura da ripassare.' : `Oggi hai ${n} strutture da ripassare.`) : 'Per oggi non c\'è nulla da ripassare. Le strutture degli esercizi tornano qui al momento giusto.';
}
async function comincia(v, modo) {
  const f = fonte(v); let n = f.n; if (modo === 'teoria') n = n.filter(i => nome(i).m); if (!n.length) return;
  // prima quelle meno conosciute
  n = mescola(n).sort((a, b) => livello(nome(a).en) - livello(nome(b).en)).slice(0, PASSI);
  Q = { v, modo, f, l: mescola(n), k: -1, giuste: 0, sbagliate: [] };
  location.hash = 'prova'; document.body.dataset.v = 'prova'; S.monta($('campo')); $('domanda').innerHTML = ''; prossima();
}
async function prossima() {
  Q.k++; Q.fatto = false; if (Q.k >= Q.l.length) return fine();
  const i = Q.i = Q.l[Q.k], q = Q; let testa = `<p class="conto">${esc(Q.f.t)} · ${Q.k + 1} di ${Q.l.length}</p><span class="avanza"><i style="width:${100 * Q.k / Q.l.length}%"></i></span>`;
  const n = nome(i);
  if (Q.modo === 'trova') testa += `<h2>Trova: ${esc(n.it)}</h2><p class="lat"><i>${esc(n.la || '')}</i></p><p>Gira il corpo e tocca la struttura. ${D.nodes[i][2] ? 'Vale su entrambi i lati.' : ''}</p><button data-a="nonso">Non lo so</button>`;
  if (Q.modo === 'riconosci') { const o = opzioni(i, k => nome(k).it); testa += `<h2>Che cos'è la parte accesa?</h2>${lista(o)}`; Q.o = o; Q.g = n.it; }
  if (Q.modo === 'teoria') { const c = Math.random() * 4 | 0, o = opzioni(i, k => nome(k).m?.[c]); testa += `<h2>${['Da dove origina', 'Dove si inserisce', 'Quale nervo comanda', 'Che cosa fa'][c]} il ${esc(n.it.toLowerCase())}?</h2>${lista(o)}`.replace(/ il ((?:capo|parte|muscoli|diaframma|platisma|ventre)[^?]*)\?/, (_, r) => (r.startsWith('parte') ? ' la ' : r.startsWith('muscoli') ? ' i ' : ' il ') + r + '?'); Q.o = o; Q.g = n.m[c]; }
  if (Q.modo === 'carte') testa += `<h2>Che cos'è la parte accesa?</h2><p>Prova a dire nome${n.m ? ', origine, inserzione e azione' : ' e funzione'}.</p><button class="pieno" data-a="gira">Mostra la risposta</button>`;
  $('domanda').innerHTML = testa; dipingi();
  const m = [...new Set([...Q.f.n.flatMap(k => tuttiILati(k)), ...sis('ossa').mesh, ...meshDi(i)])];
  try { await S.servi(m, qualita, (a, t) => attesa(a, t)); attesa(1, 1); } catch { attesa(1, 1); }
  if (q !== Q || document.body.dataset.v !== 'prova') return;
  if (Q.modo === 'trova') { if (Q.k === 0) S.inquadra(Q.f.n.flatMap(k => meshDi(k)), { largo: 1.15, dir: [.2, .05, 1] }); } else S.inquadra(meshDi(i), { largo: 2.4, dir: verso(i), min: .07 });
}
const tuttiILati = i => (D.perEn[nome(i).en] || [i]).filter(k => D.nodes[k][0] === D.nodes[i][0]).flatMap(meshDi);
function dipingi(luci = {}) {
  const ossa = sis('ossa').mesh, po = Q.f.n, i = Q.i, fem = po.some(k => D.nodes[k][3] >= 4000);
  S.velo.forza.value = po.length > 40 ? .4 : 1;
  S.stato(metti => {
    if (!fem) for (const m of ossa) metti(m, po.some(k => sistemaDi(k)?.k === 'muscoli' || sistemaDi(k)?.k === 'giunture') ? 2 : 1);
    for (const k of po) for (const m of tuttiILati(k)) metti(m, Q.modo === 'trova' && !(m >= 4000 && /skin/.test(D.fem[m - 4000].k)) ? 2 : 1);
    if (Q.modo !== 'trova') for (const m of meshDi(i)) metti(m, 2, 1);
    for (const [m, l] of Object.entries(luci)) metti(+m, 2, l);
  });
}
function opzioni(i, f) {
  const g = f(i), v = new Set([g]), o = [], pa = D.nodes[i][1];
  const vicini = mescola(Q.f.n).sort((a, b) => (D.nodes[b][1] === pa) - (D.nodes[a][1] === pa)), s = sistemaDi(i), altri = vicini.length < 12 && s ? mescola(unici(s.r.flatMap(discendenti))) : [];
  for (const k of [...vicini, ...altri]) { const t = f(k); if (t && !v.has(t)) { v.add(t); o.push(t); if (o.length === 3) break; } } return mescola([g, ...o]);
}
const lista = o => `<div class="opz">${o.map((t, k) => `<button data-o="${k}">${esc(t)}</button>`).join('')}</div>`;
function esito(ok, extra = '') {
  Q.fatto = true; if (ok) Q.giuste++; else Q.sbagliate.push(Q.i); segnaRisposta(nome(Q.i).en, ok);
  $('domanda').insertAdjacentHTML('beforeend', `<div class="esito ${ok ? 'si' : 'no'}" role="status"><b>${ok ? 'Giusto' : 'Non ancora'}</b>${extra}</div><button class="pieno" data-a="avanti">${Q.k + 1 < Q.l.length ? 'Avanti' : 'Vedi il risultato'}</button><div class="scheda">${schedaHTML(Q.i)}</div>`); $('domanda').querySelector('[data-a=avanti]').focus({ preventScroll: true });
}
function rispondiTrova(k) {
  const ok = D.nodes[k][0] === D.nodes[Q.i][0], l = {}; if (!ok) meshDi(k).forEach(m => l[m] = 6); const v = ok ? meshDi(k) : meshDi(Q.i); v.forEach(m => l[m] = 5); dipingi(l);
  if (!ok) S.inquadra(meshDi(Q.i), { largo: 2.6, dir: verso(Q.i) }); $('domanda').querySelector('[data-a=nonso]')?.remove(); esito(ok, ok ? '' : ` Hai toccato: ${esc(nome(k).it)}. La risposta è in verde.`);
}
function clic(e) {
  const b = e.target.closest('button'); if (!b || !Q) return; const a = b.dataset.a;
  if (b.dataset.o !== undefined && !Q.fatto) { const t = Q.o[+b.dataset.o], ok = t === Q.g; document.querySelectorAll('#domanda .opz button').forEach((x, k) => { x.disabled = true; if (Q.o[k] === Q.g) x.classList.add('si'); else if (x === b) x.classList.add('no'); }); esito(ok); }
  if (a === 'nonso') { const l = {}; meshDi(Q.i).forEach(m => l[m] = 5); dipingi(l); S.inquadra(meshDi(Q.i), { largo: 2.6, dir: verso(Q.i) }); b.remove(); esito(false, ' La risposta è in verde.'); }
  if (a === 'gira') { b.outerHTML = `<div class="az"><button data-a="so">La sapevo</button><button data-a="no">Da ripassare</button></div><div class="scheda">${schedaHTML(Q.i)}</div>`; }
  if (a === 'so' || a === 'no') { segnaRisposta(nome(Q.i).en, a === 'so'); if (a === 'so') Q.giuste++; else Q.sbagliate.push(Q.i); prossima(); }
  if (a === 'avanti') prossima(); if (a === 'ancora') comincia(Q.v, Q.modo); if (a === 'esci') location.hash = 'impara';
}
function fine() {
  $('domanda').innerHTML = `<h2>${Q.giuste} su ${Q.l.length}</h2><p>${Q.giuste === Q.l.length ? 'Tutte giuste.' : 'Le strutture sbagliate torneranno nel ripasso di oggi.'}</p>${Q.sbagliate.length ? `<h3>Da rivedere</h3><ul class="rivedi">${Q.sbagliate.map(i => `<li>${esc(nome(i).it)}</li>`).join('')}</ul>` : ''}<div class="az"><button class="pieno" data-a="ancora">Altre domande</button><button data-a="esci">Torna ai percorsi</button></div>`;
}
