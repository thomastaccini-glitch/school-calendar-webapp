# Progettazione Preliminare — School Calendar WebApp

## 1. Architettura ad Alto Livello
L'applicazione è progettata come una **PWA modulare** con separazione netta tra interfaccia calendario, estrazione testo, motore di parsing a regole e persistenza dati:

1. **UI & PWA Shell:** calendario, pannello di importazione file/testo, form di anteprima/correzione evento, filtri, `manifest.json` e `Service Worker`.
2. **Estrattore Testo (No-AI):**
   - **PDF:** estrazione testo nativo e fallback OCR per pagine scansionate.
   - **DOCX:** estrazione testo e paragrafi dal documento Word.
   - **Immagini (PNG/JPG):** OCR deterministico locale (es. Tesseract).
3. **Motore di Parsing Deterministico (Rule Engine):**
   - Pulizia e normalizzazione del testo.
   - Regole/regex per date (`gg/mm/aaaa`, `gg-mm-aaaa`, date con mesi in italiano), orari (`hh:mm`, intervalli orari), classi scolastiche (es. `1A`–`5Z`) e categorie (`collegio docenti`, `consiglio di classe`, `assemblea`, `uscita didattica`, `scadenza`, ecc.).
   - Generazione dell'evento proposto con flag sui campi incerti da controllare.
4. **Persistenza:** salvataggio su storage locale del browser (`localStorage` / `IndexedDB`) per l'uso immediato e offline della PWA.

## 2. Modello dei Dati Principale
- **Circolare / Fonte (`CircularDocument`):** `id`, `nomeFile`, `tipoFonte` (`pdf` | `docx` | `image` | `mail_text`), `testoEstratto`, `dataCaricamento`.
- **Evento Calendario (`CalendarEvent`):** `id`, `titolo`, `descrizione`, `dataInizio`, `dataFine`, `tuttoIlGiorno`, `categoria`, `classi` (lista), `idCircolare` (opzionale), `daVerificare` (booleano).

## 3. Flussi Principali
- **Flusso importazione circolare:** caricamento file o incolla testo -> estrazione testo -> applicazione regole di parsing -> revisione campi a schermo -> salvataggio nel calendario.
- **Flusso consultazione:** apertura PWA -> caricamento eventi salvati -> filtraggio per classe o categoria -> ispezione dettagli e circolare collegata.

## 4. Rischi e Mitigazioni
- **Impaginazione complessa o tabelle nelle circolari:** il testo estratto può risultare disordinato. *Mitigazione:* mostrare sempre la schermata di revisione prima del salvataggio.
- **Scansioni poco nitide:** l'OCR può alterare cifre o date. *Mitigazione:* evidenziare i campi dubbi (`daVerificare`) per una correzione rapida.
