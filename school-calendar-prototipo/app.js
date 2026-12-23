const $ = s => document.querySelector(s);
const COLORI = { 'Collegio docenti':'#173f73', 'Consiglio di classe':'#0f7c6c', 'Assemblea':'#8a4bb3',
  'Uscita didattica':'#3f8a28', 'Scadenza':'#c2352b', 'Riunione':'#b7770a', 'Altro':'#5b6675' };
const colora = (el, e) => el.style.setProperty('--c', COLORI[e.categoria] || COLORI.Altro);
const form = $('#form'), campi = ['titolo','data','inizio','fine','categoria','classi','testo'];
let eventi = [], corrente = null, mese = new Date();
try { eventi = JSON.parse(localStorage.getItem('eventi')) || []; } catch {}

[...Object.keys(CATEGORIE), 'Altro'].forEach(c => {
  $('#fCat').add(new Option(c)); form.categoria.add(new Option(c));
});

async function ocr(sorgente) {
  if (!window.Tesseract) throw new Error('OCR non disponibile, controlla la connessione');
  const { data } = await Tesseract.recognize(sorgente, 'ita', { logger: m => {
    if (m.status === 'recognizing text') $('#stato').textContent = `Lettura immagine: ${Math.round(m.progress * 100)}%`;
  } });
  return data.text;
}
async function estrai(file) {
  const tipo = file.name.split('.').pop().toLowerCase();
  if ((tipo === 'docx' && !window.mammoth) || (tipo === 'pdf' && !window.pdfjsLib))
    throw new Error('libreria non caricata, controlla la connessione e ricarica la pagina');
  if (tipo === 'docx')
    return (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
  if (['png','jpg','jpeg'].includes(tipo)) return ocr(file);
  if (tipo !== 'pdf') throw new Error('formato non supportato');
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  let testo = '';
  for (let n = 1; n <= pdf.numPages; n++) {
    const pagina = await pdf.getPage(n);
    const { items } = await pagina.getTextContent();
    let t = items.map(i => i.str + (i.hasEOL ? '\n' : '')).join('');
    if (t.trim().length < 20) { // pagina scansionata
      const vista = pagina.getViewport({ scale: 2 });
      const c = Object.assign(document.createElement('canvas'), { width: vista.width, height: vista.height });
      await pagina.render({ canvasContext: c.getContext('2d'), viewport: vista }).promise;
      t = await ocr(c);
    }
    testo += t + '\n';
  }
  return testo;
}

function apri(ev, dubbi = [], date = []) {
  corrente = ev;
  campi.forEach(k => {
    form[k].value = ev[k] || '';
    form[k].classList.toggle('dubbio', dubbi.includes(k === 'inizio' ? 'orario' : k));
  });
  $('#avviso').textContent = dubbi.length ? 'Controlla i campi evidenziati prima di salvare.' : '';
  $('#altre').replaceChildren(...(date.length > 1 ? date : []).map(d => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'Usa ' + d.split('-').reverse().join('/');
    b.onclick = () => form.data.value = d;
    return b;
  }));
  $('#elimina').hidden = !ev.id;
  $('#scheda').returnValue = '';
  $('#scheda').showModal();
}
function proponi(testo) {
  if (!testo.trim()) { $('#stato').textContent = 'Nessun testo trovato. Prova con un altro file o incolla il testo.'; return; }
  const r = analizza(testo);
  $('#stato').textContent = '';
  apri({ ...r, testo }, r.dubbi, r.date);
}

$('#scheda').onclose = () => {
  const azione = $('#scheda').returnValue;
  if (azione !== 'salva' && azione !== 'elimina') return;
  const nuovo = { id: corrente.id || crypto.randomUUID() };
  campi.forEach(k => nuovo[k] = form[k].value);
  eventi = eventi.filter(e => e.id !== nuovo.id);
  if (azione === 'salva') {
    eventi.push(nuovo);
    mese = new Date(nuovo.data + 'T12:00');
  }
  try { localStorage.setItem('eventi', JSON.stringify(eventi)); }
  catch { $('#stato').textContent = 'Salvataggio non riuscito: memoria del browser piena o bloccata.'; }
  disegna();
};

function disegna() {
  const a = mese.getFullYear(), m = mese.getMonth();
  $('#mese').textContent = mese.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  const cat = $('#fCat').value, classe = $('#fClasse').value.trim().toUpperCase(), q = $('#fTesto').value.toLowerCase();
  const visibili = eventi.filter(e =>
    (!cat || e.categoria === cat) &&
    (!classe || !e.classi || e.classi.toUpperCase().split(/[,\s]+/).includes(classe)) &&
    (e.titolo + e.testo).toLowerCase().includes(q))
    .sort((x, y) => x.inizio.localeCompare(y.inizio));
  const celle = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom'].map(g => Object.assign(document.createElement('b'), { textContent: g }));
  for (let i = (new Date(a, m, 1).getDay() + 6) % 7; i > 0; i--) celle.push(document.createElement('div'));
  for (let g = 1; g <= new Date(a, m + 1, 0).getDate(); g++) {
    const giorno = `${a}-${String(m+1).padStart(2,'0')}-${String(g).padStart(2,'0')}`;
    const cella = document.createElement('div');
    cella.textContent = g;
    if (new Date(a, m, g).toDateString() === new Date().toDateString()) cella.className = 'oggi';
    visibili.filter(e => e.data === giorno).forEach(e => {
      const b = document.createElement('button');
      b.textContent = b.title = `${e.inizio} ${e.titolo}`;
      b.onclick = () => apri(e);
      colora(b, e);
      cella.append(b);
    });
    celle.push(cella);
  }
  $('#griglia').replaceChildren(...celle);
  const oggi = new Date().toLocaleDateString('sv');
  const prossimi = visibili.filter(e => e.data >= oggi)
    .sort((x, y) => (x.data + x.inizio).localeCompare(y.data + y.inizio)).slice(0, 10);
  $('#elenco').replaceChildren(...prossimi.map(e => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.textContent = `${e.data.split('-').reverse().join('/')} ${e.inizio} – ${e.titolo} (${e.categoria}${e.classi ? ', ' + e.classi : ''})`;
    b.onclick = () => apri(e);
    colora(b, e);
    li.append(b); return li;
  }));
  if (!prossimi.length) $('#elenco').textContent = 'Nessun impegno in programma. Carica una circolare o crea un evento.';
}

$('#file').onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  $('#stato').textContent = 'Lettura di ' + file.name + '…';
  try { proponi(await estrai(file)); }
  catch (err) { $('#stato').textContent = 'File non letto: ' + err.message; }
  e.target.value = '';
};
$('#ics').onclick = () => {
  if (!eventi.length) { $('#stato').textContent = 'Non ci sono eventi da esportare.'; return; }
  const pulisci = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' ');
  const ora = (d, o) => d.replaceAll('-', '') + 'T' + o.replace(':', '') + '00';
  const righe = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Calendario circolari//IT'];
  const timbro = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  eventi.forEach(e => righe.push('BEGIN:VEVENT', `UID:${e.id}`, `DTSTAMP:${timbro}`,
    e.inizio ? `DTSTART:${ora(e.data, e.inizio)}` : `DTSTART;VALUE=DATE:${e.data.replaceAll('-', '')}`,
    ...(e.inizio && e.fine ? [`DTEND:${ora(e.data, e.fine)}`] : []),
    `SUMMARY:${pulisci(e.titolo)}`, 'END:VEVENT'));
  righe.push('END:VCALENDAR');
  const link = Object.assign(document.createElement('a'), { download: 'circolari.ics',
    href: URL.createObjectURL(new Blob([righe.join('\r\n')], { type: 'text/calendar' })) });
  link.click();
};
$('#analizza').onclick = () => proponi($('#testo').value);
$('#nuovo').onclick = () => apri({ categoria: 'Altro' });
$('#prec').onclick = () => { mese = new Date(mese.getFullYear(), mese.getMonth() - 1, 1); disegna(); };
$('#succ').onclick = () => { mese = new Date(mese.getFullYear(), mese.getMonth() + 1, 1); disegna(); };
['#fCat','#fClasse','#fTesto'].forEach(s => $(s).oninput = disegna);
disegna();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
