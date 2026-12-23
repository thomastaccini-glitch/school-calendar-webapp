// Motore di parsing a regole (nessuna AI)
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const CATEGORIE = {
  'Collegio docenti': /collegio\s+(dei\s+)?docenti/i,
  'Consiglio di classe': /consigli?o?\s+di\s+classe|scrutini/i,
  'Assemblea': /assemblea/i,
  'Uscita didattica': /uscita\s+didattica|visita\s+(guidata|d['’]istruzione)|viaggio\s+d['’]istruzione/i,
  'Scadenza': /entro\s+(e\s+non\s+oltre\s+)?(il|le)|scadenza/i,
  'Riunione': /riunione|incontro|dipartiment/i
};
const iso = (a, m, g) => {
  const d = new Date(a, m - 1, g);
  return d.getMonth() === m - 1 && d.getDate() === +g
    ? `${a}-${String(m).padStart(2,'0')}-${String(g).padStart(2,'0')}` : null;
};
// Senza anno: anno scolastico (settembre-agosto)
const annoScolastico = (m, oggi) => {
  const inizio = oggi.getMonth() >= 8 ? oggi.getFullYear() : oggi.getFullYear() - 1;
  return m >= 9 ? inizio : inizio + 1;
};
function trovaDate(testo, oggi) {
  // Esclude protocollo e intestazione "Città, 3 dicembre 2026"
  const pulito = testo.split('\n')
    .filter(r => !/\bprot\b|^\s*[A-ZÀ-Ù][a-zà-ù]+,\s*(lì\s*)?\d/i.test(r)).join('\n');
  const re = new RegExp(`\\b(\\d{1,2})(?:[/.-](\\d{1,2})[/.-](\\d{4}|\\d{2})\\b|[°º]?\\s+(${MESI.join('|')})(?:\\s+(\\d{4}))?)`, 'gi');
  const out = [];
  for (const x of pulito.matchAll(re)) {
    const m = x[2] ? +x[2] : MESI.indexOf(x[4].toLowerCase()) + 1;
    let a = x[3] || x[5];
    a = a ? (a.length === 2 ? 2000 + +a : +a) : annoScolastico(m, oggi);
    const d = iso(a, m, +x[1]);
    if (d && !out.includes(d)) out.push(d);
  }
  return out;
}
// gg/mm senza anno, solo se introdotto da una parola
function dateBrevi(testo, oggi) {
  return [...testo.matchAll(/\b(?:il|al|entro|giorno|dì)\s+(\d{1,2})\/(\d{1,2})(?![\/\d])/gi)]
    .map(x => iso(annoScolastico(+x[2], oggi), +x[2], +x[1])).filter(Boolean);
}
function trovaOrari(testo) {
  const re = /\b(?:ore|dalle|alle)\s+(\d{1,2})(?:[:.](\d{2}))?(?![\d/])|\b(\d{1,2}):(\d{2})\b/gi;
  return [...testo.matchAll(re)]
    .map(x => [+(x[1] ?? x[3]), +(x[2] ?? x[4] ?? 0)])
    .filter(([h, m]) => h >= 7 && h <= 22 && m < 60)
    .map(([h, m]) => `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
}
function analizza(testo, oggi = new Date()) {
  const righe = testo.split('\n').map(r => r.trim()).filter(Boolean);
  const oggetto = righe.find(r => /^oggetto\s*:/i.test(r));
  const titolo = (oggetto ? oggetto.replace(/^oggetto\s*:\s*/i, '') : righe[0] || '').slice(0, 100);
  const date = [...new Set([...trovaDate(testo, oggi), ...dateBrevi(testo, oggi)])], orari = trovaOrari(testo);
  const classi = [...new Set([...testo.matchAll(/\b([1-5])[ªa^°]?([A-Z]{1,3})\b/g)].map(x => x[1] + x[2]))];
  const categoria = Object.keys(CATEGORIE).find(c => CATEGORIE[c].test(titolo))
    || Object.keys(CATEGORIE).find(c => CATEGORIE[c].test(testo)) || 'Altro';
  const dubbi = [];
  if (date.length !== 1) dubbi.push('data');
  if (!orari.length && categoria !== 'Scadenza') dubbi.push('orario');
  if (!oggetto) dubbi.push('titolo');
  return { titolo, data: date[0] || '', inizio: orari[0] || '', fine: orari[1] || '',
    classi: classi.join(', '), categoria, date, dubbi };
}
if (typeof module !== 'undefined') module.exports = { analizza, CATEGORIE };
