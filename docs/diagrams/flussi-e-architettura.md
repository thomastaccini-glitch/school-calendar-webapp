# Diagrammi di Progettazione Preliminare

## 1. Architettura ad alto livello (PWA + Parsing senza AI)
```mermaid
flowchart TD
    A[Portale / Argo / Gmail] -->|File PDF, DOCX, PNG/JPG o Testo| B[PWA Web App]
    B --> C[Estrattore Testo No-AI]
    C --> D[Rule Engine Regex e Dizionari]
    D --> E[Schermata Revisione Docente]
    E --> F[Calendario e Filtri]
    F --> G[Storage Locale / Service Worker]
```

## 2. Flusso di elaborazione circolare
```mermaid
sequenceDiagram
    participant U as Docente
    participant P as PWA
    participant X as Estrattore No-AI
    participant R as Parser a Regole
    U->>P: Carica circolare o incolla testo
    P->>X: Estrae testo (PDF/DOCX/OCR)
    X->>R: Invia testo normalizzato
    R-->>P: Restituisce bozza evento + campi da verificare
    U->>P: Conferma o corregge i campi
    P-->>U: Mostra evento salvato in calendario
```
