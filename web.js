// Installazione, inoltro, schermo intero e uso senza rete.
const $ = i => document.getElementById(i), dice = t => { $('webstato').textContent = t; };
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const android = /Android/.test(navigator.userAgent);
let invito = null;
const mostraInstalla = () => { $('installa').hidden = app || !(ios || android || invito); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invito = e; mostraInstalla(); });
addEventListener('appinstalled', () => { invito = null; mostraInstalla(); });
$('installa').onclick = async () => {
  if (invito) { invito.prompt(); invito = null; mostraInstalla(); return; }
  const c = $('webcome'); c.hidden = !c.hidden;
  c.innerHTML = android ? 'Apri questa pagina in Chrome, tocca il menu <b>⋮</b> in alto a destra, poi <b>Installa app</b> o <b>Aggiungi a schermata Home</b> e conferma. Da quella icona si apre a schermo intero.'
    : 'In Safari tocca <b>Condividi</b> (se non lo vedi, tocca prima <b>•••</b>), poi <b>Aggiungi alla schermata Home</b> e conferma. Da quella icona si apre a schermo intero.';
  if (!c.hidden) c.scrollIntoView({ block: 'nearest' });
};
$('inoltra').onclick = async () => {
  const url = new URL('./', location.href).href;
  try { if (navigator.share) { await navigator.share({ title: 'Human Body', text: 'Atlante 3D del corpo umano', url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); dice('Link copiato: incollalo in un messaggio.'); } catch { dice(url); }
};
const radice = document.documentElement;
$('intero').hidden = app || ios || !radice.requestFullscreen;
$('intero').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : radice.requestFullscreen()).catch(() => { });
document.addEventListener('fullscreenchange', () => { $('intero').textContent = document.fullscreenElement ? 'Esci da schermo intero' : 'Schermo intero'; });
$('scarica').hidden = !('serviceWorker' in navigator);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { $('scarica').hidden = true; });
$('scarica').onclick = async () => {
  const b = $('scarica'); b.disabled = true; dice('Preparo il download, circa 30 MB.');
  navigator.storage?.persist?.().catch(() => { });
  const r = await navigator.serviceWorker.ready, c = new MessageChannel();
  c.port1.onmessage = ({ data: d }) => {
    if (d.tot) dice(`Scarico i modelli: ${d.n} di ${d.tot}`);
    if (d.fine) { dice('Fatto. Ora funziona anche senza rete, con il dettaglio normale.'); b.hidden = true; }
    if (d.errore) { dice('Download interrotto. Controlla la rete e riprova: riparte da dove era arrivato.'); b.disabled = false; }
  };
  r.active.postMessage('scarica', [c.port2]);
};
mostraInstalla();
