# School Calendar WebApp — Istituto "Belluzzi da Vinci"

Web application **PWA** (Progressive Web App) per la digitalizzazione, l'estrazione automatica e la consultazione in calendario delle circolari scolastiche (PDF, DOCX, immagini) e degli impegni/mail della comunità scolastica.

## Vincoli e requisiti chiave
- **Nessun utilizzo di AI** per lettura o parsing di PDF, Word, immagini o testo: estrazione tramite librerie deterministiche/OCR locale e regole/pattern.
- **PWA** installabile e con supporto offline di base, integrabile nel portale scolastico.
- **Pubblicazione** su GitHub e deploy su Vercel.

## Funzioni del prototipo
- Caricamento di PDF, Word (DOCX) e immagini, o testo incollato da una mail
- Riconoscimento a regole di titolo, data, orari, classi e categoria
- Controllo e correzione dei campi prima del salvataggio
- Calendario mensile con colori per categoria e filtri
- Elenco dei prossimi impegni
- Esportazione del calendario in formato `.ics`

## Tecnologie
HTML, CSS, JavaScript, PDF.js, Mammoth, Tesseract.js. Gli eventi sono salvati nel browser (`localStorage`).

## Come avviarlo
1. Scaricare il repository.
2. Aprire `school-calendar-prototipo/index.html` nel browser, con internet attivo.

Per le funzioni PWA l'app va aperta da un server web:

```bash
cd school-calendar-prototipo
python -m http.server 8000
```

Poi aprire `http://localhost:8000`.

## Documentazione
- [Analisi dei Requisiti](docs/01-analisi-requisiti.md)
- [Progettazione Preliminare](docs/02-progettazione-preliminare.md)
- [Flussi e architettura](docs/diagrams/flussi-e-architettura.md)

## Stato attuale
- [x] Creazione repository GitHub
- [x] Analisi dei requisiti e progettazione preliminare
- [x] Diagrammi di architettura e flusso
- [x] Primo prototipo con parser a regole
- [ ] Prove con circolari reali
- [ ] Deploy su Vercel e verifica PWA
- [ ] Relazione tecnica e video (max 2 min)
