// Dati dell'atlante: nomi, albero delle strutture, apparati, zone del corpo e percorsi di studio.
export let D, bambini = [];
export const SISTEMI = [
  { k: 'pelle', t: 'Pelle e regioni', u: ['regions'], x: 'Apparato tegumentario' },
  { k: 'muscoli', t: 'Muscoli', u: ['muscular'], x: 'Apparato muscolare', base: { ossa: 2 } },
  { k: 'ossa', t: 'Ossa', u: ['skeletal'], x: 'Apparato scheletrico' },
  { k: 'giunture', t: 'Articolazioni', u: ['joints'], x: 'Apparato articolare', base: { ossa: 2 } },
  { k: 'nervi', t: 'Sistema nervoso', u: ['nervous.central_nervous_system', 'nervous.peripheral_nervous_system'], x: 'Sistema nervoso', base: { ossa: 1 } },
  { k: 'sensi', t: 'Organi di senso', u: ['nervous.sense_organs', 'skeletal.auditory_ossicles'], x: 'Organi di senso', base: { ossa: 1 } },
  { k: 'cuore', t: 'Cuore e vasi', u: ['cardiovascular'], x: 'Apparato cardiovascolare', base: { ossa: 1 } },
  { k: 'linfa', t: 'Sistema linfatico', u: ['lymphoid'], x: 'Sistema linfatico e immunitario', base: { ossa: 1 } },
  { k: 'respiro', t: 'Respirazione', u: ['visceral.respiratory_system', 'visceral.thoracic_cavity', 'skeletal.laryngeal_cartilages', 'skeletal.nasal_cartilages'], x: 'Apparato respiratorio', base: { ossa: 1 } },
  { k: 'digerente', t: 'Digestione', u: ['visceral.digestive_system', 'visceral.abdominopelvic_cavity', 'skeletal.teeth'], x: 'Apparato digerente', base: { ossa: 1 } },
  { k: 'urinario', t: 'Apparato urinario', u: ['visceral.urinary_system'], x: 'Apparato urinario', base: { ossa: 1 } },
  { k: 'ormoni', t: 'Sistema endocrino', u: ['visceral.endocrine_glands', 'visceral.pancreas', 'visceral.testis', 'lymphoid.primary_lymphoid_organs'], x: 'Sistema endocrino', base: { ossa: 1 } },
  { k: 'maschile', t: 'Genitale maschile', u: ['visceral.male_genital_system'], x: 'Apparato genitale maschile', base: { ossa: 1 } },
  { k: 'femminile', t: 'Genitale femminile', u: [], x: 'Apparato genitale femminile', fem: true },
];
export const STRATI = [['pelle', 'Pelle'], ['fasce', 'Fasce'], ['muscoli', 'Muscoli'], ['ossa', 'Ossa'], ['giunture', 'Legamenti'], ['cuore', 'Vasi'], ['nervi', 'Nervi'], ['organi', 'Organi']];
const ORGANI = ['visceral'];
export const sis = k => SISTEMI.find(s => s.k === k);

// Zone: segmento [x1,y1,x2,y2] e raggio in metri nel modello; il lato 1 (sinistro) è a x positiva.
export const ZONE = {
  testa: ['Testa', 0, 1.6, 0, 1.67, .15], collo: ['Collo', 0, 1.44, 0, 1.53, .1], torace: ['Torace', 0, 1.18, 0, 1.38, .18],
  addome: ['Addome', 0, .98, 0, 1.12, .16], bacino: ['Bacino e anca', 0, .86, 0, .95, .19], spalla: ['Spalla', .17, 1.36, .16, 1.42, .11],
  braccio: ['Braccio', .17, 1.36, .21, 1.16, .08], avambraccio: ['Gomito e avambraccio', .21, 1.13, .25, .92, .07], mano: ['Polso e mano', .25, .9, .29, .74, .08],
  coscia: ['Coscia', .1, .82, .08, .54, .11], ginocchio: ['Ginocchio', .078, .43, .078, .49, .08], gamba: ['Gamba', .08, .4, .085, .12, .08], piede: ['Caviglia e piede', .087, .08, .1, .02, .12],
};
export function inZona(z, lato, box) {
  const [, x1, y1, x2, y2, r] = ZONE[z], s = x1 ? (lato === 2 ? -1 : 1) : 1, px = box[0] / 1000 * s, py = box[1] / 1000;
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l)) : 0;
  return Math.hypot(px - x1 - t * dx, py - y1 - t * dy) < r;
}

const M = (n, d, l) => ({ n, d, l });
export const PERCORSI = [
  M('Collo e nuca', 'I muscoli che si tendono davanti al computer.', ['Descending part of trapezius muscle', 'Levator scapulae', 'Sternocleidomastoid muscle', 'Splenius capitis muscle', 'Splenius colli muscle', 'Scalenus anterior muscle', 'Scalenus medius muscle', 'Scalenus posterior muscle', 'Rectus posterior major capitis muscle', 'Rectus posterior minor capitis muscle', 'Obliquus inferior capitis muscle', 'Obliquus superior capitis muscle', 'Longissimus capitis muscle', 'Platysma']),
  M('Schiena', 'Dallo strato superficiale ai muscoli profondi della colonna.', ['Transverse part of trapezius muscle', 'Ascending part of trapezius muscle', 'Latissimus dorsi muscle', 'Rhomboid major muscle', 'Rhomboid minor muscle', 'Serratus posterior superior muscle', 'Serratus posterior inferior muscle', 'Iliocostalis lumborum muscle', 'Iliocostalis thoracis muscle', 'Longissimus thoracis muscle', 'Spinalis thoracis muscle', 'Multifidus lumborum muscle', 'Quadratus lumborum muscle', 'Posterior layer of thoracolumbar fascia']),
  M('Spalla', 'Deltoide, cuffia dei rotatori e muscoli della scapola.', ['Acromial part of deltoid muscle', 'Clavicular part of deltoid muscle', 'Scapular spinal part of deltoid muscle', 'Supraspinatus muscle', 'Infraspinatus muscle', 'Teres minor muscle', 'Subscapularis muscle', 'Teres major muscle', 'Pectoralis minor muscle', 'Clavicular head of pectoralis major muscle', 'Sternocostal head of pectoralis major muscle', 'Serratus anterior muscle']),
  M('Braccio, avambraccio e mano', 'Flessori, estensori e muscoli del pollice.', ['Long head of biceps brachii', 'Short head of biceps brachii', 'Brachialis muscle', 'Coracobrachialis muscle', 'Long head of triceps brachii', 'Lateral head of triceps brachii', 'Medial head of triceps brachii', 'Brachioradialis muscle', 'Superficial head of pronator teres', 'Flexor carpi radialis', 'Palmaris longus muscle', 'Extensor digitorum', 'Extensor carpi radialis longus', 'Extensor carpi radialis brevis', 'Supinator', 'Abductor pollicis brevis', 'Opponens pollicis muscle']),
  M('Addome e petto', 'Parete addominale, respirazione e muscoli del torace.', ['Rectus abdominis muscle', 'External abdominal oblique muscle', 'Internal abdominal oblique muscle', 'Transversus abdominis muscle', 'Diaphragm', 'External intercostal muscles', 'Internal intercostal muscles', 'Sternocostal head of pectoralis major muscle', 'Serratus anterior muscle', 'Linea alba']),
  M('Anca e glutei', 'Glutei, rotatori profondi e flessori dell\'anca.', ['Gluteus maximus muscle', 'Gluteus medius muscle', 'Gluteus minimus muscle', 'Tensor fasciae latae', 'Piriformis muscle', 'Superior gemellus muscle', 'Inferior gemellus muscle', 'Obturator internus', 'Quadratus femoris muscle', 'Psoas major', 'Iliacus muscle', 'Iliotibial tract']),
  M('Coscia', 'Quadricipite, ischiocrurali e adduttori.', ['Rectus femoris muscle', 'Vastus lateralis muscle', 'Vastus medialis muscle', 'Vastus intermedius muscle', 'Sartorius muscle', 'Long head of biceps femoris', 'Short head of biceps femoris', 'Semitendinosus muscle', 'Semimembranosus muscle', 'Adductor longus', 'Adductor magnus', 'Gracilis muscle', 'Pectineus muscle']),
  M('Gamba e piede', 'Polpaccio, loggia anteriore e pianta del piede.', ['Medial head of gastrocnemius', 'Lateral head of gastrocnemius', 'Soleus muscle', 'Calcaneal tendon', 'Tibialis anterior muscle', 'Tibialis posterior muscle', 'Extensor digitorum longus', 'Extensor hallucis longus', 'Fibularis longus muscle', 'Fibularis brevis muscle', 'Flexor hallucis longus', 'Popliteus muscle', 'Flexor digitorum brevis', 'Abductor hallucis', 'Plantar aponeurosis']),
  M('Viso', 'Muscoli mimici e della masticazione.', ['Frontalis muscle', 'Orbital part of orbicularis oculi', 'Orbicularis oris muscle', 'Zygomaticus major muscle', 'Zygomaticus minor muscle', 'Levator labii superioris', 'Bucinator', 'Mentalis muscle', 'Depressor anguli oris', 'Superficial part of masseter', 'Temporalis muscle', 'Corrugator supercilii', 'Procerus muscle']),
  M('Punti ossei da palpare', 'Le ossa che servono per orientarsi sul corpo.', ['Clavicle', 'Scapula', 'Manubrium of sternum', 'Body of sternum', 'Humerus', 'Radius', 'Ulna', 'Vertebra C7', 'Vertebra T8', 'Vertebra L4', 'Sacrum', 'Hip bone', 'Femur', 'Patella', 'Tibia', 'Fibula', 'Calcaneus', 'Navicular bone']),
  M('Zone di cautela', 'Dove vasi, nervi e organi sono poco protetti: qui la pressione va evitata o ridotta.', ['Carotid triangle', 'Greater supraclavicular fossa', 'Medial bicipital groove', 'Cubital fossa', 'Axillary artery', 'Xiphoid process', 'Twelfth rib', 'Kidney', 'Abdominal aorta', 'Femoral triangle', 'Popliteal fossa', 'Common fibular nerve', 'Sciatic nerve', 'Great saphenous vein', 'Vertebral artery']),
];

export async function carica() {
  D = await (await fetch('data/atlante.json')).json();
  D.nodes.forEach((n, i) => { bambini[i] = []; });
  D.nodes.forEach((n, i) => { if (n[1] >= 0) bambini[n[1]].push(i); });
  D.perEn = {}; D.perMesh = [];
  D.nodes.forEach((n, i) => { (D.perEn[D.names[n[0]].en] ??= []).push(i); if (n[3] >= 0) D.perMesh[n[3]] = i; });
  // il modello femminile entra nello stesso schema, con numeri di mesh da 4000 in poi
  const rad = D.nodes.length;
  D.names.push({ it: 'Apparato genitale femminile', en: 'Female genital system', la: 'Systemata genitalia feminina', d: 'Organi che producono gli ovociti, accolgono la gravidanza e nutrono il neonato, mostrati in un corpo femminile.' });
  D.nodes.push([D.names.length - 1, -1, 0, -1]); bambini[rad] = [];
  D.fem.forEach((f, i) => {
    D.names.push({ it: f.it, en: 'Female ' + f.k.replace(/_[lr]$/, '').replace(/_/g, ' '), la: f.la, d: f.d });
    const id = D.nodes.length; D.nodes.push([D.names.length - 1, rad, f.s, 4000 + i]); bambini[id] = []; bambini[rad].push(id);
    D.box[4000 + i] = f.b; D.perMesh[4000 + i] = id;
  });
  const idNodo = k => D.ids[k] ?? D.perEn[{ 'visceral.pancreas': 'Pancreas', 'visceral.testis': 'Testis' }[k]];
  for (const s of SISTEMI) s.r = s.fem ? [rad] : s.u.flatMap(idNodo).filter(x => x !== undefined);
  for (const s of SISTEMI) s.mesh = s.r.flatMap(meshDi);
  D.organi = ORGANI.flatMap(idNodo).flatMap(meshDi);
  // le fasce che avvolgono i muscoli li coprirebbero: stanno in uno strato a parte, spento all'inizio
  D.fasce = meshDi(D.perEn.Fasciae[0]).filter(m => { const e = nome(D.perMesh[m]).en; return /fascia|septum/i.test(e) && !/thoracolumbar/i.test(e); }); D.velanti = new Set(D.fasce);
  D.inserzioni = meshDi(D.ids.insertions);
  for (const p of PERCORSI) p.nodi = p.l.flatMap(e => D.perEn[e] || []);
  return D;
}
const memo = new Map();
export function meshDi(i) {
  if (memo.has(i)) return memo.get(i);
  const o = []; const giu = k => { const n = D.nodes[k]; if (n[3] >= 0) o.push(n[3]); bambini[k].forEach(giu); }; giu(i); memo.set(i, o); return o;
}
export const nome = i => D.names[D.nodes[i][0]];
export const lato = i => ['', 'sinistro', 'destro'][D.nodes[i][2]];
export const dove = i => ['', 'a sinistra', 'a destra'][D.nodes[i][2]];
export const facolt = i => D.nodes[i][4] === 1;
export function sistemaDi(i) { let r = i; while (D.nodes[r][1] >= 0 && !SISTEMI.some(s => s.r.includes(r))) r = D.nodes[r][1]; return SISTEMI.find(s => s.r.includes(r)) || null; }
export const piatto = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const maiusc = s => s ? s[0].toUpperCase() + s.slice(1) : s;
