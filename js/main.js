import { carica, D, sis } from './dati.js';
import { Scena } from './scena.js';
import * as At from './atlante.js';
import * as Im from './impara.js';
import { pagina, massaggio } from './massaggi.js';
import { casa } from './casa.js';
import { collega } from './memoria.js';
const $ = i => document.getElementById(i), b = document.body; let S, pronto;
const vai = v => { b.dataset.v = v; document.querySelectorAll('header nav a').forEach(a => a.toggleAttribute('aria-current', a.dataset.v === v || (v === 'prova' && a.dataset.v === 'impara'))); };
pronto = carica().then(() => {
  const tela = document.createElement('canvas'); tela.setAttribute('aria-label', 'Modello 3D del corpo umano'); tela.tabIndex = -1;
  try { S = new Scena(tela); } catch { $('attesa').hidden = false; $('attesa').textContent = 'Questo browser non riesce a mostrare il modello 3D. Attiva l\'accelerazione grafica o prova un altro browser.'; throw 0; }
  pagina($('elencoMassaggi')); At.avvia(S, k => { location.hash = 'impara'; Im.materia(k); });
  Im.avvia(S, async p => { atlante(); location.hash = 'atlante'; At.visita(p); }); Im.aggiorna(); collega(() => Im.aggiorna());
  window.HB = { S, At, D };
}).catch(e => { console.error(e); });
const atlante = () => { vai('atlante'); S.monta($('palco')); };
let aperto = null, daCasa = false;
async function apri(k, zona) { vai('atlante'); await pronto; if (!S) return; daCasa = true; aperto = k; atlante(); if (location.hash !== '#' + k) location.hash = k; scrollTo(0, 0); await At.apri(k, zona); }
casa(apri);
async function strada() {
  const h = location.hash.slice(1); if (S) At.pausa();
  if (!h || h === 'inizio') { vai('casa'); return; }
  if (h === 'fonti') { vai('fonti'); scrollTo(0, 0); return; }
  if (h === 'impara') { vai('impara'); scrollTo(0, 0); await pronto; Im.aggiorna(); return; }
  if (h === 'massaggi') { vai('massaggi'); scrollTo(0, 0); return; }
  if (h === 'prova') { if (b.dataset.v !== 'prova') location.hash = 'impara'; return; }
  await pronto; if (!S) { vai('atlante'); return; }
  if (sis(h)) { if (daCasa) { daCasa = false; return; } aperto = h; atlante(); At.apri(h); return; }
  const m = h.startsWith('massaggio-') && massaggio(h.slice(10));
  if (m) { aperto = m.t === 'n' ? 'nervi' : 'muscoli'; atlante(); At.massaggia(m); return; }
  if (h === 'atlante') { atlante(); if (!At.A.giro && !aperto) { aperto = 'muscoli'; At.apri('muscoli'); } else At.ridipingi(true); }
}
addEventListener('hashchange', strada); strada();
