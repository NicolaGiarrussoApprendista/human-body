// Progressi di studio: scatole con intervalli crescenti, salvate su questo dispositivo.
const K = 'hb-progressi', GIORNI = [0, 1, 3, 7, 16, 35], DI = 864e5;
let P = {}, avviso = () => { };
try { P = JSON.parse(localStorage.getItem(K)) || {}; } catch { P = {}; }
const unisci = a => { let c = false; for (const [k, v] of Object.entries(a || {})) if (v && typeof v.u === 'number' && (!P[k] || P[k].u < v.u)) { P[k] = { b: +v.b || 0, t: +v.t || 0, u: v.u }; c = true; } return c; };
const locale = () => { try { localStorage.setItem(K, JSON.stringify(P)); } catch { } };
// Un'altra scheda aperta può avere risposte più recenti: si uniscono.
export function collega(f) { avviso = f; addEventListener('storage', e => { if (e.key !== K) return; try { if (unisci(JSON.parse(e.newValue))) avviso(); } catch { } }); }
const salva = locale;
export function segnaRisposta(en, ok) { const v = P[en] || { b: 0 }, b = ok ? Math.min(5, v.b + 1) : 0, o = new Date(); o.setHours(0, 0, 0, 0); P[en] = { b, t: ok ? +o + GIORNI[b] * DI : 0, u: Date.now() }; salva(); }
export const daRipassare = () => Object.entries(P).filter(([, v]) => v.t <= Date.now()).map(([k]) => k);
export const livello = en => P[en]?.b || 0;
