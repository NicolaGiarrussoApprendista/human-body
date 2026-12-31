// Discesa per livelli: dal corpo intero a poche grandi sezioni, poi zone, gruppi e infine i singoli nomi.
import { D, ZONE, nome, sis, facolt } from './dati.js';

export const TINTE = ['#d9583b', '#2f7fb8', '#e0a526', '#3f9a62', '#8a5bb5', '#1fa3a0', '#c94f86', '#7d8f2a', '#5566c9', '#b9763a', '#52aee0', '#a83a3a'];
const TC = 'Testa e collo', TR = 'Tronco', AS = 'Braccio e mano', AI = 'Gamba e piede';
const DI = { [TC]: ['testa', 'collo'], [TR]: ['torace', 'addome', 'bacino'], [AS]: ['spalla', 'braccio', 'avambraccio', 'mano'], [AI]: ['bacino', 'coscia', 'ginocchio', 'gamba', 'piede'] };
const dist = (z, b) => { const [, x1, y1, x2, y2, r] = ZONE[z], px = Math.abs(b[0]) / 1000, py = b[1] / 1000, dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l)) : 0; return Math.hypot(px - x1 - t * dx, py - y1 - t * dy) - r; };
const vicina = (b, q) => q.reduce((a, z) => dist(z, b) < dist(a, b) ? z : a);
const BGF = 'Borse, guaine e fasce';
const Z = (macro, z, ...g) => [macro, { t: macro === AI && z === 'bacino' ? 'Glutei e anca' : ZONE[z][0], z }, ...g];

// muscoli: le logge anatomiche, chiamate con parole semplici
function muscolo(e, a, b) {
  const h = s => a.has(s), r = /./, t = [...a].join('|');
  const arto = /upper limb/.test(t) ? AS : /lower limb/.test(t) ? AI : null;
  if (/Bursa/i.test(t)) return Z(arto || AS, vicina(b, DI[arto || AS]), BGF, 'Borse');
  if (/sheath/i.test(t) || (h('Fasciae') && arto)) return Z(arto, vicina(b, DI[arto]), BGF, h('Fasciae') ? 'Fasce' : 'Guaine dei tendini');
  if (h('Epicranius muscle')) return Z(TC, 'testa', 'Fronte e cranio');
  if (h('Facial muscles')) return Z(TC, 'testa', /orbicularis oculi|supercilii/.test(e) ? 'Occhi e sopracciglia' : /nas|Procerus/i.test(e) ? 'Naso' : 'Bocca e guance');
  if (h('Masticatory muscles')) return Z(TC, 'testa', 'Masticazione');
  if (h('Extra-ocular muscles')) return Z(TC, 'testa', 'Muovono l\'occhio');
  if (h('Muscles of head')) return Z(TC, 'testa', 'Lingua e palato');
  if (/Infrahyoid|Suprahyoid/.test(t)) return Z(TC, 'collo', h('Infrahyoid muscles') ? 'Sotto l\'osso ioide' : 'Sopra l\'osso ioide');
  if (/Laryngeal|Pharyngeal/.test(t)) return Z(TC, 'collo', 'Laringe e faringe');
  if (h('Muscles of neck')) return Z(TC, 'collo', /Longus|Rectus/.test(e) ? 'Profondi, davanti alle vertebre' : 'Davanti e di lato');
  if (h('Suboccipital muscles')) return Z(TC, 'collo', 'Sotto la nuca');
  if (h('Epaxial muscles') && /coll|capitis/.test(e)) return Z(TC, 'collo', 'Nuca, strato profondo');
  const S = { t: 'Schiena', z: 'schiena' };
  if (h('Epaxial muscles')) return [TR, S, h('Erector spinae') ? 'Erettori della colonna' : 'Piccoli muscoli profondi'];
  if (h('Thoracolumbar fascia')) return [TR, S, 'Fascia toracolombare'];
  if (h('Dorsal part of muscular system')) return [TR, S, /Serratus/.test(e) ? 'Dentati posteriori' : /intertransvers/.test(e) ? 'Piccoli muscoli profondi' : 'Strato superficiale'];
  if (h('Muscles of abdomen')) return Z(TR, 'addome');
  if (h('Pelvic part of muscular system')) return [TR, 'Pavimento pelvico'];
  if (h('Thoracic part of muscular system')) return Z(TR, 'torace', /ector|Subclav|Serratus/.test(e) ? 'Petto e lato del torace' : e === 'Diaphragm' ? 'Diaframma' : 'Tra le costole');
  if (h('Fasciae')) return Z(TC, 'collo', 'Fasce');
  if (h('Scapulohumeral muscles')) return Z(AS, 'spalla', h('Rotator cuff muscles') ? 'Cuffia dei rotatori' : 'Deltoide e grande rotondo');
  if (h('Anterior compartment of arm')) return Z(AS, 'braccio', 'Davanti');
  if (h('Posterior compartment of arm')) return Z(AS, 'braccio', 'Dietro');
  if (/compartment of forearm/.test(t)) return Z(AS, 'avambraccio', (h('Anterior compartment of forearm') ? 'Lato del palmo' : 'Lato del dorso') + (/Deep part/.test(t) ? ', profondi' : ', superficiali'));
  if (h('Muscles of hand')) return Z(AS, 'mano', /pollic/.test(e) ? 'Pollice' : /digiti minimi/.test(e) ? 'Mignolo' : 'Centro della mano');
  if (h('Superficial gluteal muscles')) return Z(AI, 'bacino', 'Glutei');
  if (h('Deep gluteal muscles')) return Z(AI, 'bacino', 'Rotatori profondi');
  if (h('Iliopsoas muscle')) return Z(AI, 'bacino', 'Ileopsoas');
  if (/compartment of thigh/.test(t)) return Z(AI, 'coscia', h('Anterior compartment of thigh') ? 'Davanti' : h('Medial compartment of thigh') ? 'Interno coscia' : 'Dietro');
  if (/compartment of leg/.test(t)) return Z(AI, 'gamba', h('Anterior compartment of leg') ? 'Davanti' : h('Lateral compartment of leg') ? 'Lato esterno' : /Deep part/.test(t) ? 'Dietro, profondi' : 'Polpaccio, superficiali');
  if (h('Muscles of foot')) return Z(AI, 'piede', /Extensor/.test(e) ? 'Dorso del piede' : /halluc/.test(e) ? 'Alluce' : /digiti minimi/.test(e) ? 'Mignolo' : 'Pianta e centro del piede');
  return null;
}
function nervo(e, a) {
  const h = s => a.has(s);
  if (h('Brain')) return ['Encefalo'];
  if (h('Cranial nerves')) return ['Nervi della testa'];
  if (/Lumbosacral plexus|Lumbar nerves|Cauda equina/.test([...a].join('|'))) return ['Nervi di bacino e gamba'];
  if (/Brachial plexus|Cervical nerves/.test([...a].join('|'))) return ['Nervi di spalla e braccio'];
  return [h('Central nervous system') ? 'Midollo e meningi' : 'Nervi del tronco'];
}
const NZ = { testa: 'Nervi della testa', collo: 'Nervi di spalla e braccio', spalla: 'Nervi di spalla e braccio', braccio: 'Nervi di spalla e braccio', avambraccio: 'Nervi di spalla e braccio', mano: 'Nervi di spalla e braccio', torace: 'Nervi del tronco', addome: 'Nervi del tronco', bacino: 'Nervi di bacino e gamba', coscia: 'Nervi di bacino e gamba', ginocchio: 'Nervi di bacino e gamba', gamba: 'Nervi di bacino e gamba', piede: 'Nervi di bacino e gamba' };
function regione(k, e, a, b) {
  const t = [...a].join('|');
  if (k === 'pelle' && a.has('Hairs')) return ['Peli e capelli'];
  if (k === 'cuore') { if (/\bheart|Cardiac veins|ulmonary (arter|vein)/i.test(t)) return [/ulmonary/.test(t) && !a.has('Heart') ? 'Vasi dei polmoni' : 'Cuore']; }
  if (k === 'linfa' && !a.has('Lymph nodes')) return ['Milza, timo e tonsille'];
  const T = k === 'pelle' && /Regions of (head|neck|abdomen|back|thorax|perineum)/.exec(t), V = /Vertebral column|vertebral column|Regions of back/.test(t);
  if (k === 'giunture' && /Cartilaginous joints of vertebral/.test(t)) return [TR, { t: 'Colonna vertebrale', z: 'schiena' }, 'Dischi ' + ({ C: 'del collo', T: 'del torace', L: 'dei lombi' }[/ ([CTL])\d/.exec(D.names[D.nodes[D.perEn[e][0]][0]].it)?.[1]] || 'dei lombi')];
  if (V) return [TR, { t: k === 'pelle' ? 'Schiena' : 'Colonna vertebrale', z: 'schiena' }];
  if (T) return { head: Z(TC, 'testa'), neck: Z(TC, 'collo'), abdomen: Z(TR, 'addome'), thorax: Z(TR, 'torace'), perineum: Z(TR, 'bacino') }[T[1]];
  if (k === 'ossa' && !/lower limb/.test(t) && /Phalan|phalan|etacarpal|Bones of free part of upper/.test(t) && dist('mano', b) <= Math.min(...['spalla', 'braccio', 'avambraccio'].map(z => dist(z, b)))) return Z(AS, 'mano', /halan/.test(e) ? 'Falangi (dita)' : /etacarpal/.test(e) ? 'Metacarpo (palmo)' : 'Carpo (polso)');
  if (k === 'ossa' && a.has('Thoracic skeleton')) return Z(TR, 'torace');
  const m = /upper limb/i.test(t) ? AS : /lower limb/i.test(t) ? AI : /Cranium|Extracranial|Teeth|Joints of skull|ossicles|Nasal cart/i.test(t) ? TC : /[Tt]horacic (skel|joint)/.test(t) ? TR : null;
  if (/aryn/.test(t) && !m) return Z(TC, 'collo');
  if (k === 'ossa' && m === TC) return Z(TC, 'testa');
  const z = vicina(b, m ? DI[m] : Object.keys(ZONE)), M = m || Object.keys(DI).find(x => DI[x].includes(z)), g = k === 'cuore' ? [a.has('Venous system') ? 'Vene' : 'Arterie'] : [];
  return Z(M, z, ...g);
}

// livelli dell'albero che non aiutano a orientarsi
const SALTA = new Set(['Peripheral nervous system', 'Central nervous system', 'Spinal nerves', 'Lumbosacral plexus', 'Brachial plexus', 'Cardiovascular system', 'Arterial system', 'Venous system', 'Systemic arteries', 'Systemic veins', 'Lymph nodes']);
const memo = {}, MAX = 9;
const nuova = (t, id, z) => ({ t, id, z, nodi: [], figli: new Map(), foglia: false });
export function sezioni(k) {
  if (memo[k]) return memo[k];
  const s = sis(k), radice = nuova(s.t, null), corpo = ['pelle', 'ossa', 'giunture', 'cuore', 'linfa'].includes(k);
  for (const m of s.mesh) {
    const i = D.perMesh[m]; if (facolt(i) || D.velanti.has(m) || (s.fem && !/uter|ovar|fallop|vagin|breast/.test(D.fem[m - 4000].k.replace('ureter', '')))) continue;
    const via = [], a = new Set(); for (let p = i; p >= 0; p = D.nodes[p][1]) { a.add(nome(p).en); if (p === i || !SALTA.has(nome(p).en)) via.unshift(p); }
    for (const r of [s.r[0]]) { const j = via.indexOf(r); if (j >= 0) via.splice(0, r === i ? j : j + 1); else { const w = via.findIndex(x => s.r.includes(x)); if (w > 0) via.splice(0, w); } }
    const e = nome(i).en, b = D.box[m], v = k === 'muscoli' ? muscolo(e, a, b) || ['Altri muscoli'] : k === 'nervi' ? nervo(e, a) : corpo ? regione(k, e, a, b) : [];
    let q = radice; q.nodi.push(i);
    for (const x of v) { const t = x.t || x, c = q.figli.get(t) || nuova(t, null, x.z); q.figli.set(t, c); q = c; q.nodi.push(i); }
    for (const p of via) { let id = D.nodes[p][0], t = D.names[id].it;
      if (k === 'cuore' && v.length > 2 && p !== i) { t = t.replace(/ (sinistr|destr)[ao]$/, '').replace(/ \(parte toracica\)/, ''); id = t; }
      const c = q.figli.get(id) || nuova(t, id); q.figli.set(id, c); q = c; q.nodi.push(i); }
    q.suo = true; (q.suoi ??= new Set()).add(i);
  }
  return memo[k] = ordina(radice);
}
// i gruppi piccoli mostrano subito i nomi; i livelli con un solo ramo si saltano
function ordina(q) {
  const nomi = new Set(q.nodi.map(i => D.nodes[i][0])); q.n = nomi.size;
  const foglie = () => [...nomi].map(id => ({ t: D.names[id].it, id, nodi: q.nodi.filter(i => D.nodes[i][0] === id), foglia: true, n: 1, figli: [] }));
  if (q.n === 1) { const id = [...nomi][0]; return { ...q, t: D.names[id].it, id, foglia: true, figli: [] }; }
  let f = [...q.figli.values()];
  while (f.length === 1 && !f[0].suo && f[0].figli.size) f = [...f[0].figli.values()];
  const virtuali = f.some(x => x.id === null);
  if (q.n <= MAX && (!virtuali || q.t === BGF)) q.figli = foglie();
  else {
    q.figli = f.map(ordina);
    if (q.suo) q.figli.unshift({ t: q.t, id: q.id, nodi: q.nodi.filter(i => q.suoi.has(i)), foglia: true, n: 1, figli: [] });
  }
  const alto = f => f.nodi.reduce((s, i) => s + D.box[D.nodes[i][3]][1], 0) / f.nodi.length;
  if (q.figli.some(f => !f.foglia)) q.figli.sort((x, y) => (x.t === BGF) - (y.t === BGF) || alto(y) - alto(x));
  return q;
}
// percorso di indici fino alla sezione che contiene direttamente la struttura
export function trovaVia(k, i) {
  let q = sezioni(k), v = []; if (!q.nodi.includes(i)) return null;
  for (;;) { const j = q.figli.findIndex(f => f.nodi.includes(i)); if (j < 0 || q.figli[j].foglia) return v; v.push(j); q = q.figli[j]; }
}
export function trovaZona(k, z) {
  const r = sezioni(k), n = k === 'nervi' ? NZ[z] : null;
  for (let a = 0; a < r.figli.length; a++) { const f = r.figli[a]; if (n && f.t === n) return [a]; for (let b = 0; b < f.figli.length; b++) if (f.figli[b].z === z) return f.figli[b].foglia ? [a] : [a, b]; }
  return null;
}
