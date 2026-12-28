// Apertura: l'Uomo Vitruviano. Si tocca una parte, poi si sceglie l'apparato sul cerchio.
import { SISTEMI, ZONE } from './dati.js';
const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg';
const P = (x, y) => [200 + (x - 64) * .514, 113 + (y - 125) * .527];
const C = [347, 226.5], R = 179;
// tratti del disegno: zona, lato (1 sinistro, 2 destro), estremi, raggio. La figura ci guarda: il suo lato sinistro è a destra.
const T = [['testa', 0, 350, 155, 350, 175, 48], ['collo', 0, 350, 205, 350, 218, 26], ['torace', 0, 350, 245, 350, 285, 58], ['addome', 0, 350, 315, 350, 375, 50], ['bacino', 0, 350, 400, 350, 420, 55]];
for (const [s, a] of [[2, [['spalla', 288, 235, 288, 228, 24], ['braccio', 280, 236, 212, 232, 20], ['avambraccio', 205, 232, 135, 228, 17], ['mano', 122, 227, 68, 222, 17], ['braccio', 278, 212, 212, 190, 20], ['avambraccio', 205, 187, 140, 153, 17], ['mano', 130, 147, 88, 128, 17], ['coscia', 325, 430, 318, 525, 28], ['ginocchio', 317, 545, 319, 552, 24], ['gamba', 319, 565, 328, 650, 22], ['piede', 332, 672, 336, 688, 20], ['coscia', 305, 430, 270, 505, 26], ['ginocchio', 262, 516, 258, 522, 22], ['gamba', 250, 532, 202, 618, 20], ['piede', 190, 632, 175, 640, 16]]],
[1, [['spalla', 412, 235, 412, 228, 24], ['braccio', 420, 236, 485, 232, 20], ['avambraccio', 492, 232, 565, 228, 17], ['mano', 580, 227, 634, 222, 17], ['braccio', 422, 212, 488, 190, 20], ['avambraccio', 495, 187, 560, 153, 17], ['mano', 570, 147, 614, 128, 17], ['coscia', 375, 430, 362, 525, 28], ['ginocchio', 361, 545, 361, 552, 24], ['gamba', 362, 565, 368, 650, 22], ['piede', 375, 672, 425, 686, 18], ['coscia', 395, 430, 432, 505, 26], ['ginocchio', 438, 516, 442, 522, 22], ['gamba', 450, 532, 498, 618, 20], ['piede', 508, 632, 530, 636, 16]]]]) for (const [z, ...q] of a) T.push([z, s, ...q]);
const tratti = T.map(([z, l, x1, y1, x2, y2, r]) => [z, l, ...P(x1, y1), ...P(x2, y2), r * .52]);
const dist = (x, y, [, , x1, y1, x2, y2, r]) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - x1 - t * dx, y - y1 - t * dy) - r; };
export const scritta = z => z ? ZONE[z.z][0] + (z.l ? (z.l === 1 ? ' (sinistra del corpo)' : ' (destra del corpo)') : '') : '';

export function casa(apri) {
  const svg = $('vitruvio'), luce = $('luce'), giro = $('giro'); let zona = null, aperto = false;
  const trova = (x, y) => { let m = null, d = 7; for (const t of tratti) { const k = dist(x, y, t); if (k < d) { d = k; m = t; } } return m; };
  const punto = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return trova(p.x, p.y); };
  const accendi = t => { luce.innerHTML = ''; if (!t) return; for (const q of tratti) if (q[0] === t[0] && q[1] === t[1]) { const l = document.createElementNS(NS, 'line'); ['x1', 'y1', 'x2', 'y2'].forEach((k, i) => l.setAttribute(k, q[i + 2] + (i === 2 && q[2] === q[4] ? .01 : 0))); l.setAttribute('stroke-width', q[6] * 2); luce.append(l); } };
  const misura = () => {
    const w = svg.clientWidth, h = svg.clientHeight; if (!w) return; const stretto = w < 760; giro.classList.toggle('elenco', stretto);
    // il cerchio di Leonardo resta sempre intero, con spazio ai lati per i nomi
    const mw = stretto ? 372 : 372 + 2 * 172 * Math.max(1, 1), k = Math.min(w / (stretto ? mw : Math.min(mw, 700)), h / (stretto ? 372 : 392));
    const vw = w / k, vh = h / k; svg.setAttribute('viewBox', `${C[0] - vw / 2} ${C[1] - vh / 2} ${vw} ${vh}`);
    [...giro.children].forEach((b, i) => {
      if (stretto) { b.style.cssText = ''; return; }
      const des = i >= 7, y = -1 + 2 * ((i % 7) + .75) / 7.5, yy = C[1] + y * (R - 6), x = C[0] + (des ? 1 : -1) * (Math.sqrt(R * R - (yy - C[1]) ** 2) + 5);
      b.style.left = ((x - C[0]) * k + w / 2) + 'px'; b.style.top = ((yy - C[1]) * k + h / 2) + 'px'; b.classList.toggle('des', des); b.style.transitionDelay = (i % 7) * 35 + 'ms';
    });
  };
  giro.innerHTML = SISTEMI.map(s => `<button data-k="${s.k}">${s.t}</button>`).join('');
  const mostra = z => { zona = z; aperto = true; document.body.classList.add('scelta'); $('dove').textContent = scritta(z); $('invito').textContent = 'Ora scegli un apparato'; giro.inert = false; if (giro.classList.contains('elenco')) giro.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  giro.inert = true;
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !zona) { const t = punto(e); accendi(t); svg.style.cursor = t ? 'pointer' : ''; $('dove').textContent = t ? ZONE[t[0]][0] : ''; } });
  svg.addEventListener('click', e => { const t = punto(e); accendi(t); if (t) mostra({ z: t[0], l: t[1] }); else { zona = null; if (aperto) mostra(null); } });
  $('tutto').onclick = () => { accendi(null); mostra(null); };
  giro.onclick = e => { const b = e.target.closest('button'); if (b) apri(b.dataset.k, zona); };
  new ResizeObserver(misura).observe(svg); misura();
}
