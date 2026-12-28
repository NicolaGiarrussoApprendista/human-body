// Massaggi guidati: dati, pagina con l'elenco e passaggi mostrati sul modello 3D.
import { D, esc } from './dati.js';

export const TOCCO = ['', 'Tocco leggero', 'Pressione media', 'Pressione profonda, sempre sopportabile'];
export const TIPI = [
  ['d', 'Decontratturanti', 'Per muscoli tesi e doloranti: si scalda, si lavora il punto teso, si distende.'],
  ['r', 'Rilassanti', 'Ritmo lento e pressione leggera, per sciogliere la tensione di tutto il corpo.'],
  ['n', 'Zone dei nervi', 'Si lavorano i muscoli intorno al nervo, mai il nervo. In rosso vedi dove passa.'],
];
const NUCA = ['Semispinalis colli muscle', 'Splenius capitis muscle', 'Splenius colli muscle', 'Longissimus capitis muscle'];
const SOTTONUCA = ['Rectus posterior major capitis muscle', 'Rectus posterior minor capitis muscle', 'Obliquus inferior capitis muscle', 'Obliquus superior capitis muscle'];
const TRAPEZIO = ['Descending part of trapezius muscle', 'Transverse part of trapezius muscle', 'Ascending part of trapezius muscle'];
const ERETTORI = ['Iliocostalis lumborum muscle', 'Iliocostalis thoracis muscle', 'Longissimus thoracis muscle', 'Spinalis thoracis muscle'];
const DELTOIDE = ['Acromial part of deltoid muscle', 'Clavicular part of deltoid muscle', 'Scapular spinal part of deltoid muscle'];
const PETTORALE = ['Clavicular head of pectoralis major muscle', 'Sternocostal head of pectoralis major muscle'];
const FLESSORI = ['Flexor carpi radialis', 'Palmaris longus muscle', 'Humeral head of flexor carpi ulnaris', 'Humero-ulnar head of flexor digitorum superficialis', 'Superficial head of pronator teres'];
const ESTENSORI = ['Extensor digitorum', 'Extensor carpi radialis longus', 'Extensor carpi radialis brevis', 'Humeral head of extensor carpi ulnaris', 'Brachioradialis muscle'];
const TENAR = ['Abductor pollicis brevis', 'Opponens pollicis muscle', 'Superficial head of flexor pollicis brevis'];
const POLPACCIO = ['Medial head of gastrocnemius', 'Lateral head of gastrocnemius'];
const ISCHIO = ['Long head of biceps femoris', 'Short head of biceps femoris', 'Semitendinosus muscle', 'Semimembranosus muscle'];
const QUADRI = ['Rectus femoris muscle', 'Vastus lateralis muscle', 'Vastus medialis muscle'];
const PIEDE = ['Plantar aponeurosis', 'Flexor digitorum brevis', 'Abductor hallucis'];
const COLLO_ROSSO = ['Left common carotid artery', 'Right common carotid artery', 'Vertebral artery'];

// k chiave, t tipo, n nome, d a cosa serve, pos posizione, b benefici provati, c cautele, e strutture da evitare, uno = inquadra un solo lato
// p passaggi: titolo, minuti, tocco, istruzioni, vista (d dietro, f davanti, s sotto, l di lato), strutture
export const MASSAGGI = [
  { k: 'cervicale', t: 'd', n: 'Collo e trapezi', d: 'Per il collo rigido e le spalle contratte.', pos: 'Persona prona con il viso nel foro del lettino, oppure seduta con la fronte appoggiata.',
    b: 'Le prove sono incerte: una revisione del 2024 trova poca o nessuna differenza rispetto a un trattamento finto. Un beneficio è possibile con almeno 8 sedute da 30 minuti o più in quattro settimane.',
    c: 'Mai pressione sulla parte davanti e di lato del collo: lì passano le carotidi. Niente rotazioni forzate della testa. Fermati se compaiono capogiri o nausea. Vista doppia, difficoltà a parlare o a camminare, oppure un dolore al collo improvviso, forte e mai provato: chiama il 112.', e: COLLO_ROSSO,
    p: [['Scalda i trapezi', 3, 1, 'Con il palmo intero scivola dal collo verso la spalla, un lato alla volta. Movimenti lenti e continui.', 'd', TRAPEZIO],
      ['Impasta il trapezio superiore', 4, 2, 'Prendi il bordo del muscolo tra pollice e dita e impastalo piano, dalla base del collo alla spalla. Resta sul muscolo, lontano dalla gola.', 'd', ['Descending part of trapezius muscle']],
      ['Tieni premuto il punto teso', 3, 3, 'Trova il punto più duro sopra la scapola. Premi con il pollice finché il fastidio è sopportabile, tieni da 10 a 30 secondi e lascia piano quando si attenua. Due volte per punto, non di più.', 'd', ['Levator scapulae', 'Descending part of trapezius muscle']],
      ['Scorri lungo la nuca', 3, 2, 'Con i polpastrelli scendi ai lati della colonna, mai sopra le vertebre, dalla testa alla base del collo.', 'd', NUCA],
      ['Chiudi con carezze lunghe', 2, 1, 'Torna al palmo intero e rallenta fino a fermarti. Chiedi come va.', 'd', TRAPEZIO]] },
  { k: 'nuca', t: 'd', n: 'Nuca, tempie e mandibola', d: 'Per la testa pesante e per chi stringe i denti.', pos: 'Persona supina, tu seduto dietro la testa.',
    b: 'Sul mal di testa gli studi sono pochi e discordanti: in uno sulla cefalea tensiva il massaggio non ha fatto meglio di un trattamento finto. Consideralo un aiuto a rilassarsi, non una cura.',
    c: 'Un mal di testa improvviso e fortissimo, oppure con febbre, collo rigido, confusione o debolezza, richiede il 112. Dopo i 50 anni, un dolore nuovo alle tempie con cuoio capelluto dolente, dolore a masticare o disturbi della vista va visto subito da un medico: niente massaggio.', e: ['Vertebral artery', 'Facial nerve (VII)'],
    p: [['Appoggia la testa sulle dita', 3, 2, 'Metti i polpastrelli sotto il bordo dell\'osso occipitale e lascia che sia il peso della testa a fare pressione. Non spingere e non tirare.', 'd', SOTTONUCA],
      ['Distendi la nuca', 3, 1, 'Scivola con le dita dalla base del collo verso la testa, una mano dopo l\'altra.', 'd', NUCA],
      ['Cerchi sulle tempie', 2, 1, 'Piccoli cerchi lenti con due dita. Sposta la pelle sul muscolo, senza premere.', 'l', ['Temporalis muscle']],
      ['Sciogli il massetere', 3, 2, 'Chiedi di tenere i denti staccati. Cerchi lenti sulla guancia, tra lo zigomo e l\'angolo della mandibola, un lato alla volta.', 'l', ['Superficial part of masseter', 'Deep part of masseter']],
      ['Liscia la fronte', 2, 1, 'Dal centro verso le tempie, con i pollici, sempre più piano.', 'f', ['Frontalis muscle']]] },
  { k: 'scapole', t: 'd', n: 'Tra le scapole', d: 'Per il dolore da scrivania a metà schiena.', pos: 'Persona prona, braccia lungo i fianchi.',
    b: 'I muscoli premuti sopportano meglio la pressione subito dopo. Un effetto certo sul dolore non è dimostrato.',
    c: 'Un dolore tra le scapole che compare con affanno, sudore freddo o peso al petto richiede il 112. Non premere sulle vertebre.', e: [],
    p: [['Scalda la schiena alta', 3, 1, 'Scivola con i palmi dal basso verso le spalle, ai lati della colonna, e torna giù di lato.', 'd', ['Transverse part of trapezius muscle', 'Ascending part of trapezius muscle', 'Longissimus thoracis muscle']],
      ['Segui il bordo della scapola', 4, 2, 'Con i pollici o i polpastrelli scorri lungo il margine interno della scapola, dall\'alto in basso.', 'd', ['Rhomboid major muscle', 'Rhomboid minor muscle']],
      ['Premi i punti tesi', 3, 3, 'Pressione ferma da 10 a 30 secondi sul punto dolente, poi rilascio lento.', 'd', ['Rhomboid major muscle', 'Levator scapulae']],
      ['Apri il petto', 3, 1, 'Persona supina. Con il palmo distendi dallo sterno verso la spalla, per completare il lavoro anche davanti.', 'f', PETTORALE],
      ['Chiudi', 2, 1, 'Carezze lunghe e lente su tutta la schiena alta.', 'd', TRAPEZIO]] },
  { k: 'lombare', t: 'd', n: 'Zona lombare', d: 'Per la schiena bassa rigida, senza dolore che scende nella gamba.', pos: 'Persona prona, un cuscino sotto la pancia.',
    b: 'Può ridurre il dolore per un periodo breve. Le prove sono di qualità bassa o molto bassa: restare in movimento resta importante.',
    c: 'Niente colpi né pressione forte sotto le ultime coste, dove ci sono i reni, e mai sulle vertebre. Mal di schiena con febbre, dopo una caduta, con perdita di peso o dopo un tumore: prima il medico. Se si perde sensibilità tra genitali e ano o il controllo di urina e feci, chiama il 112.', e: ['Kidney'],
    p: [['Scalda i lombi', 3, 1, 'Palmi piatti dal bacino verso le coste, ai lati della colonna.', 'd', ERETTORI],
      ['Allarga verso i fianchi', 4, 2, 'Con la base della mano spingi piano dai muscoli vicino alla colonna verso l\'esterno.', 'd', ['Iliocostalis lumborum muscle', 'Longissimus thoracis muscle']],
      ['Lavora sopra la cresta del bacino', 3, 2, 'Con i pollici, di lato alla colonna e appena sopra l\'osso del bacino. Spingi verso il bacino, non verso le coste.', 'd', ['Quadratus lumborum muscle']],
      ['Sciogli i glutei', 4, 2, 'Con il pugno morbido fai cerchi ampi: spesso la schiena bassa si allenta da qui.', 'd', ['Gluteus maximus muscle', 'Gluteus medius muscle']],
      ['Chiudi con le mani ferme', 2, 1, 'Appoggia i palmi sui lombi, resta per qualche respiro e togli le mani lentamente.', 'd', ERETTORI]] },
  { k: 'spalla', t: 'd', n: 'Spalla', d: 'Per la spalla affaticata da lavoro o sport.', pos: 'Persona sdraiata sul fianco opposto o seduta, braccio appoggiato.', uno: true,
    b: 'Sul dolore alla spalla può aiutare, ma per poco tempo.',
    c: 'Non entrare nell\'ascella: lì passano nervi e vasi del braccio. Se la spalla è gonfia, deformata o non si solleva dopo un trauma, niente massaggio e visita medica.', e: ['Axillary artery', 'Axillary nerve'],
    p: [['Avvolgi il deltoide', 3, 1, 'Con entrambe le mani scivola dal gomito verso la spalla e intorno al muscolo.', 'l', DELTOIDE],
      ['Impasta', 3, 2, 'Solleva e strizza piano il deltoide, un fascio alla volta: davanti, di lato, dietro.', 'l', DELTOIDE],
      ['Lavora sulla scapola', 4, 2, 'Con i pollici fai piccoli tratti sul piatto della scapola, dal bordo interno verso la spalla.', 'd', ['Infraspinatus muscle', 'Teres minor muscle']],
      ['Punto teso dietro la spalla', 2, 3, 'Se trovi un punto dolente sulla scapola, premi da 10 a 30 secondi e lascia piano.', 'd', ['Infraspinatus muscle']],
      ['Distendi il petto', 2, 1, 'Dallo sterno verso la spalla, con il palmo. Fermati prima dell\'ascella.', 'f', PETTORALE]] },
  { k: 'avambraccio', t: 'd', n: 'Avambraccio e mano', d: 'Per chi usa molto le mani, massaggiatori compresi.', pos: 'Persona seduta, avambraccio appoggiato su un cuscino.', uno: true,
    b: 'Aiuta a rilassare i muscoli stanchi. Le prove su un effetto duraturo sono poche.',
    c: 'Non premere all\'interno del gomito né dietro, tra l\'osso interno e la punta: lì il nervo ulnare è quasi scoperto. Sul lato esterno, appena sotto il gomito, resta leggero: in profondità passa un ramo del nervo radiale.', e: ['Ulnar nerve', 'Median nerve', 'Deep branch of radial nerve'],
    p: [['Scalda', 2, 1, 'Dal polso verso il gomito, con tutto il palmo, sopra e sotto.', 'f', [...FLESSORI, ...ESTENSORI]],
      ['Estensori', 4, 2, 'Palmo della mano in giù. Con il pollice risali piano la parte esterna dell\'avambraccio, dal polso al gomito.', 'd', ESTENSORI],
      ['Flessori', 3, 2, 'Palmo in su. Tratti lenti e larghi sulla parte carnosa, più leggeri vicino al polso.', 'f', FLESSORI],
      ['Base del pollice', 2, 2, 'Impasta tra pollice e indice il cuscinetto alla base del pollice.', 'f', TENAR],
      ['Chiudi', 1, 1, 'Carezze dalle dita al gomito.', 'f', FLESSORI]] },
  { k: 'coscia', t: 'd', n: 'Coscia', d: 'Per cosce dure dopo sport o molte ore in piedi.', pos: 'Prima prona con un cuscino sotto le caviglie, poi supina.', uno: true,
    b: 'Dopo lo sforzo può ridurre l\'indolenzimento e la stanchezza dei giorni successivi.',
    c: 'Evita la parte alta e interna della coscia, dove passano arteria, vena e nervo femorale, e il cavo dietro il ginocchio. Dopo uno strappo o una botta forte con livido niente massaggio sulla zona finché un medico non l\'ha vista.', e: ['Femoral artery', 'Femoral nerve', 'Sciatic nerve'],
    p: [['Scalda dietro', 3, 1, 'Dal ginocchio verso il gluteo, con i palmi. Salta il cavo del ginocchio.', 'd', ISCHIO],
      ['Impasta dietro', 4, 2, 'Solleva i muscoli con entrambe le mani e strizzali piano, spostandoti dal basso verso l\'alto.', 'd', ISCHIO],
      ['Scalda davanti', 3, 1, 'Persona supina. Dal ginocchio verso l\'anca, restando al centro e all\'esterno.', 'f', QUADRI],
      ['Lato esterno', 3, 2, 'Con la base della mano, tratti lenti sul muscolo esterno. Sul tratto ileotibiale, che è teso come un nastro, resta leggero.', 'l', ['Vastus lateralis muscle', 'Iliotibial tract']],
      ['Chiudi', 2, 1, 'Carezze lunghe dal ginocchio verso l\'alto.', 'f', QUADRI]] },
  { k: 'polpaccio', t: 'd', n: 'Polpaccio', d: 'Per polpacci duri e affaticati.', pos: 'Persona prona, un cuscino sotto le caviglie.', uno: true,
    b: 'Dà sollievo alla sensazione di durezza. Non è dimostrato che prevenga i crampi.',
    c: 'Un solo polpaccio gonfio, caldo, dolente, arrossato o più scuro può essere una trombosi: niente massaggio e medico in giornata. Con affanno o dolore al petto chiama il 112. Non premere dietro il ginocchio.', e: ['Tibial nerve', 'Common fibular nerve', 'Popliteal artery'],
    p: [['Scalda', 3, 1, 'Dalla caviglia verso il ginocchio. Fermati quattro dita sotto il cavo del ginocchio.', 'd', POLPACCIO],
      ['Impasta i due capi', 4, 2, 'Prendi il muscolo tra le mani e strizzalo piano, prima il lato interno e poi l\'esterno.', 'd', POLPACCIO],
      ['Scendi sul soleo', 3, 2, 'Più in basso e più in profondità. Con i pollici affiancati, tratti lenti verso l\'alto.', 'd', ['Soleus muscle']],
      ['Distendi il tendine', 2, 1, 'Scorri con due dita ai lati del tendine d\'Achille, senza pizzicarlo.', 'd', ['Calcaneal tendon']],
      ['Muovi la caviglia', 1, 1, 'Porta piano la punta del piede verso il ginocchio e tieni 20 secondi, senza dolore.', 'd', [...POLPACCIO, 'Soleus muscle']]] },
  { k: 'piede', t: 'd', n: 'Pianta del piede', d: 'Per piedi stanchi e arco teso.', pos: 'Persona supina o seduta, piede appoggiato sulle tue gambe.', uno: true,
    b: 'Dà un sollievo immediato alla stanchezza. Per la fascite plantare le linee guida puntano su allungamento e rinforzo; il massaggio, anche al polpaccio, è un aiuto in più.',
    c: 'Con il diabete o con poca sensibilità ai piedi usa solo tocco leggero, controlla la pelle e chiedi prima al medico.', e: ['Medial plantar nerve', 'Lateral plantar nerve'],
    p: [['Avvolgi il piede', 2, 1, 'Tienilo tra le mani e scivola dalle dita alla caviglia.', 's', PIEDE],
      ['Scorri sulla pianta', 4, 2, 'Con i pollici, dal tallone verso le dita, in tre linee: interna, centrale, esterna.', 's', PIEDE],
      ['Premi vicino al tallone', 2, 3, 'Pressione ferma da 10 a 30 secondi sul punto teso davanti al tallone, poi lascia piano.', 's', ['Plantar aponeurosis']],
      ['Muovi le dita', 2, 1, 'Fletti e distendi le dita una alla volta, con calma.', 's', ['Flexor digitorum brevis']]] },

  { k: 'schiena-relax', t: 'r', n: 'Schiena intera', d: 'Il massaggio rilassante di base.', pos: 'Persona prona, stanza calda, olio scaldato tra le mani.',
    b: 'Aiuta a rilassarsi e può alleviare per un po\' la tensione.',
    c: 'Non premere sulla colonna e non dare colpi sotto le ultime coste.', e: [],
    p: [['Mani ferme', 1, 1, 'Appoggia una mano tra le scapole e una sui lombi. Segui il respiro della persona.', 'd', [...ERETTORI, ...TRAPEZIO]],
      ['Onde lunghe', 5, 1, 'Dal bacino alle spalle ai lati della colonna, poi giù lungo i fianchi. Un giro completo dura circa dieci secondi.', 'd', [...ERETTORI, 'Latissimus dorsi muscle']],
      ['Ventaglio', 4, 1, 'Con i pollici apri piccoli ventagli dalla colonna verso l\'esterno, risalendo.', 'd', ERETTORI],
      ['Spalle', 4, 2, 'Impasta piano i trapezi, senza cercare punti dolenti.', 'd', TRAPEZIO],
      ['Rallenta', 3, 1, 'Ripeti le onde sempre più lente e leggere, poi appoggia le mani e fermati.', 'd', [...ERETTORI, ...TRAPEZIO]]] },
  { k: 'viso-relax', t: 'r', n: 'Viso e testa', d: 'Breve, adatto a fine seduta o prima di dormire.', pos: 'Persona supina, tu seduto dietro la testa.',
    b: 'Serve a rilassarsi: non cura il mal di testa.',
    c: 'Nessuna pressione sugli occhi. Con le lenti a contatto, falle togliere prima.', e: [],
    p: [['Fronte', 3, 1, 'Con i pollici dal centro verso le tempie, come per lisciare un foglio.', 'f', ['Frontalis muscle']],
      ['Tempie', 2, 1, 'Cerchi lentissimi con due dita.', 'l', ['Temporalis muscle']],
      ['Guance e mandibola', 3, 1, 'Dal mento verso le orecchie, denti staccati.', 'l', ['Superficial part of masseter', 'Zygomaticus major muscle', 'Bucinator']],
      ['Cuoio capelluto', 3, 1, 'Muovi la pelle sull\'osso con i polpastrelli, come in uno shampoo lento.', 'd', ['Occipitalis muscle', 'Epicranial aponeurosis', 'Temporoparietalis muscle']]] },
  { k: 'gambe-relax', t: 'r', n: 'Gambe e piedi', d: 'Per gambe stanche a fine giornata.', pos: 'Persona supina, un cuscino sotto le ginocchia.',
    b: 'Dà una sensazione di leggerezza. Non cura gonfiore o vene varicose.',
    c: 'Non massaggiare sopra le vene varicose. Una gamba sola gonfia, calda o dolente va vista da un medico in giornata. Se manca il respiro o fa male il petto, chiama il 112.', e: ['Great saphenous vein'],
    p: [['Piedi', 4, 1, 'Avvolgi il piede e scorri con i pollici sulla pianta.', 's', PIEDE],
      ['Gambe', 4, 1, 'Dalla caviglia al ginocchio con i palmi, sempre verso l\'alto.', 'f', ['Tibialis anterior muscle', ...POLPACCIO]],
      ['Cosce', 4, 1, 'Dal ginocchio verso l\'anca, sulla parte davanti ed esterna.', 'f', QUADRI],
      ['Tutta la gamba', 3, 1, 'Un\'unica carezza lunga dal piede alla coscia, sempre più lenta.', 'f', ['Tibialis anterior muscle', ...QUADRI]]] },

  { k: 'sciatico', t: 'n', n: 'Zona del nervo sciatico', d: 'Per la tensione di gluteo e coscia che accompagna la sciatica.', pos: 'Persona sul fianco sano, un cuscino tra le ginocchia.', uno: true, nervo: 'Sciatic nerve',
    b: 'Può allentare i muscoli intorno al nervo. Non agisce sulla causa, spesso un disco della colonna. Restare in movimento conta di più.',
    c: 'Chiama il 112 se ci sono: dolore in entrambe le gambe, debolezza o intorpidimento che peggiorano, perdita di sensibilità tra genitali e ano, difficoltà nuove a urinare o a trattenere urina e feci. Se il dolore non migliora in qualche settimana, serve il medico.', e: ['Sciatic nerve'],
    p: [['Scalda il gluteo', 3, 1, 'Cerchi ampi con il palmo, dalla cresta del bacino verso l\'esterno.', 'd', ['Gluteus maximus muscle', 'Gluteus medius muscle']],
      ['Lavora in alto e di lato', 4, 2, 'Con il pugno morbido, sulla parte alta ed esterna del gluteo, lontano dalla linea rossa.', 'd', ['Gluteus medius muscle', 'Tensor fasciae latae']],
      ['Avvicinati al piriforme', 3, 2, 'Premi largo, con il palmo e mai con il gomito, tra l\'osso sacro e il fianco. Se parte una scossa o un formicolio verso la gamba, spostati subito.', 'd', ['Piriformis muscle']],
      ['Dietro la coscia', 3, 1, 'Carezze larghe dal ginocchio verso il gluteo, senza premere al centro.', 'd', ISCHIO],
      ['Chiudi', 1, 1, 'Mani ferme sul gluteo per qualche respiro. Poi fai fare due passi.', 'd', ['Gluteus maximus muscle']]] },
  { k: 'mediano', t: 'n', n: 'Zona del nervo mediano', d: 'Per avambraccio e mano affaticati, con formicolio alle prime dita.', pos: 'Persona seduta, avambraccio appoggiato con il palmo in su e il polso dritto.', uno: true, nervo: 'Median nerve',
    b: 'Per il tunnel carpale le prove sono poche e di qualità molto bassa. Può rilassare i muscoli, non sostituisce tutore e visita.',
    c: 'Non premere sul centro del polso né alla base del palmo. Formicolio continuo, perdita di forza o oggetti che cadono di mano: serve una visita.', e: ['Median nerve'],
    p: [['Scalda l\'avambraccio', 3, 1, 'Dal polso al gomito, con il palmo intero.', 'f', FLESSORI],
      ['Allarga i flessori', 4, 2, 'Nella metà vicina al gomito, tratti lenti con i pollici ai due lati della linea rossa, sempre verso l\'esterno.', 'f', FLESSORI],
      ['Base del pollice', 2, 1, 'Impasta leggero il cuscinetto del pollice, restando sul lato esterno.', 'f', TENAR],
      ['Dorso dell\'avambraccio', 3, 2, 'Gira il braccio e scorri dal polso al gomito.', 'd', ESTENSORI]] },
  { k: 'plesso', t: 'n', n: 'Zona del plesso brachiale', d: 'Per la tensione tra collo, petto e spalla.', pos: 'Persona supina, braccio lungo il fianco.', uno: true, nervo: 'Brachial plexus',
    b: 'Rilassa i muscoli vicini ai nervi del braccio. Un effetto sul formicolio non è dimostrato.',
    c: 'Non premere sopra la clavicola, nell\'ascella o davanti al collo. Braccio che perde forza, cambia colore o si gonfia: serve subito un medico.', e: ['Brachial plexus', 'Axillary artery', 'Left common carotid artery', 'Right common carotid artery'],
    p: [['Scalda il petto', 3, 1, 'Dallo sterno verso la spalla, sotto la clavicola, con il palmo.', 'f', PETTORALE],
      ['Allenta il grande pettorale', 3, 2, 'Con la base della mano, piccoli tratti verso la spalla. Fermati prima dell\'ascella.', 'f', PETTORALE],
      ['Trapezio superiore', 4, 2, 'Impasta il bordo del muscolo da dietro, tra collo e spalla.', 'd', ['Descending part of trapezius muscle']],
      ['Tra le scapole', 3, 2, 'Persona sul fianco. Scorri lungo il bordo interno della scapola.', 'd', ['Rhomboid major muscle', 'Rhomboid minor muscle']],
      ['Respiro', 1, 1, 'Mani ferme sulle spalle per cinque respiri lenti.', 'f', DELTOIDE]] },
  { k: 'ulnare', t: 'n', n: 'Zona del nervo ulnare', d: 'Per l\'avambraccio teso, con formicolio a mignolo e anulare.', pos: 'Persona seduta, gomito appena piegato su un cuscino.', uno: true, nervo: 'Ulnar nerve',
    b: 'Può rilassare i muscoli dell\'avambraccio. Le prove su questo nervo sono scarse: conta di più non tenere il gomito piegato o appoggiato a lungo.',
    c: 'Mai pressione dietro il lato interno del gomito né sul lato mignolo del polso. Se la mano perde forza o si assottiglia, serve una visita.', e: ['Ulnar nerve'],
    p: [['Scalda', 3, 1, 'Dal polso verso il gomito, con il palmo. Fermati quattro dita prima del gomito.', 'f', FLESSORI],
      ['Flessori', 3, 2, 'Impasta piano la parte carnosa dell\'avambraccio, lontano dalla linea rossa. Sul lato del mignolo, dove passa il nervo, resta leggero.', 'f', ['Flexor carpi radialis', 'Palmaris longus muscle', 'Superficial head of pronator teres']],
      ['Tricipite', 3, 2, 'Impasta la parte dietro del braccio, dal centro verso la spalla.', 'd', ['Long head of triceps brachii', 'Lateral head of triceps brachii']],
      ['Chiudi', 1, 1, 'Carezze leggere da polso a spalla, sul lato esterno.', 'd', ['Brachioradialis muscle', 'Lateral head of triceps brachii']]] },
];
export const durata = m => m.p.reduce((s, x) => s + x[1], 0);
export const massaggio = k => MASSAGGI.find(m => m.k === k);
export const nodiDi = l => l.flatMap(e => D.perEn[e] || []);
export const perStruttura = en => [MASSAGGI.filter(m => m.p.some(p => p[5].includes(en))), MASSAGGI.filter(m => m.e.includes(en))];

export function pagina(el) {
  el.innerHTML = TIPI.map(([t, n, d]) => `<section class="fascia"><h2>${n}</h2><p>${d}</p><ul class="mas">${MASSAGGI.filter(m => m.t === t).map(m => `<li><a href="#massaggio-${m.k}"><b>${esc(m.n)}</b><span>${esc(m.d)}</span><small>${durata(m)} minuti · ${m.p.length} passaggi</small></a></li>`).join('')}</ul></section>`).join('');
}
