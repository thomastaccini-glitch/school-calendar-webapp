# Analisi dei Requisiti — School Calendar WebApp

## 1. Contesto e Obiettivo
L'Istituto "Belluzzi da Vinci" ha bisogno di una web application **PWA (Progressive Web App)** integrabile nel portale scolastico per automatizzare la lettura e la consultazione in calendario delle circolari scolastiche (PDF, Word/DOCX, immagini PNG/JPG da Argo) e degli impegni comunicati tramite email o testo dalla comunità docente e studentesca.

### Vincoli fondamentali
- **Nessun utilizzo di AI** (niente LLM o modelli AI generativi) per leggere, interpretare o fare parsing di PDF, Word, immagini o testo: tutto deve avvenire tramite estrazione deterministica/OCR locale e regole/pattern.
- **PWA** installabile e con supporto offline di base.
- **Pubblicazione** su GitHub e deploy su Vercel.

## 2. Perimetro (Scope)
- **In Scope (MVP):**
  - Caricamento file `.pdf`, `.docx`, `.png`, `.jpg` e inserimento/incolla di testo da mail o circolari.
  - Estrazione del testo e parsing basato su regole (regex, dizionari scolastici, riconoscimento date/orari/classi/categorie).
  - Schermata di verifica/modifica prima di salvare l'evento nel calendario.
  - Calendario consultabile con filtri (classe, categoria, ricerca) e gestione manuale degli eventi.
  - Configurazione PWA (`manifest.json` e `Service Worker`) e deploy su GitHub / Vercel.
- **Out of Scope (prima versione):**
  - Integrazione diretta via API proprietarie chiuse di Argo (se non disponibili) o lettura automatica della casella Gmail senza esportazione/incolla.
  - Funzionalità basate su intelligenza artificiale.

## 3. Requisiti Funzionali
- **RF-01 — Importazione circolari e impegni:** possibilità di caricare file PDF, DOCX, PNG/JPG oppure incollare il testo di una circolare/mail.
- **RF-02 — Estrazione testo deterministica:** estrazione del testo da documenti e immagini tramite librerie deterministiche e OCR senza AI.
- **RF-03 — Parsing automatico a regole:** estrazione di titolo, data/periodo, ora inizio/fine, classi coinvolte, categoria impegno e testo di riferimento tramite pattern, regex e regole di dominio scolastico.
- **RF-04 — Revisione prima del salvataggio:** visualizzazione dei campi estratti con possibilità di correggerli manualmente e segnalazione dei campi da controllare.
- **RF-05 — Calendario e filtri:** visualizzazione eventi in calendario, filtri per classe/categoria/testo, creazione/modifica/eliminazione manuale di impegni.
- **RF-06 — PWA e persistenza:** installabilità come app, cache delle risorse principali e salvataggio degli eventi in locale.

## 4. Requisiti Non Funzionali
- **RNF-01 — Zero AI:** conformità totale al vincolo di assenza di AI nel parsing.
- **RNF-02 — Usabilità e leggibilità:** interfaccia chiara e rapida da usare per i docenti, sia su desktop che su dispositivi mobili.
- **RNF-03 — Tracciabilità:** collegamento dell'evento alla circolare/fonte originale per verificare velocemente il testo.
- **RNF-04 — Affidabilità del deploy:** build pulita e funzionante su Vercel a partire dal repository GitHub.
