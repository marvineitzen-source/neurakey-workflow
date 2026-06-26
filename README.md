# 🔄 Neurakey · Auftragsautomatisierung

Interaktiver BPMN-2.0-Viewer mit geführter Tour und Frage-Assistent für den kompletten Lead-Gen- und Order-Fulfillment-Prozess.

## 🌐 Live

**Viewer:** https://marvineitzen-source.github.io/neurakey-workflow/

### Funktionen
- **Interaktives Diagramm** — Zoom per Scrollrad/Buttons, Verschieben per Drag, volle Vektor-Auflösung (kein Bild)
- **Geführte Tour** — 20 erklärte Schritte; jeder Schritt hebt die passende Stelle im Diagramm hervor
- **Frage-Assistent** — beantwortet Fragen zum Ablauf aus hinterlegtem Wissen und zeigt die zugehörige Stelle im Diagramm (läuft komplett im Browser, kein Server, kein API-Key)

## 📊 Enthaltene Workflows

- **Email Agent (Anfrage)** — Inbound-Routing, Spam-Filter, KI-Klassifizierung, Auto-Antwort
- **Beratung Email Agent** — Beratungs-/Vertriebsanfragen → HubSpot-Deals
- **Phase 1 · Order Automation** — Bestellungen aus E-Mail/PDF extrahieren (OCR + KI), validieren
- **Phase 2 · JTL Fulfillment** — Outbound anlegen, Bestand prüfen, Versand triggern

## 🔧 Integrierte Systeme

Outlook · HubSpot · Airtable · JTL FFN · Google Sheets · Telegram · OpenAI (GPT-4o) · Microsoft Graph

## 🗂️ Aufbau

| Datei | Zweck |
|-------|-------|
| `index.html` | Viewer-UI (bpmn-js), Tour-Logik, Assistent |
| `kb.js` | Wissensbasis: Knoten, Tour-Schritte, FAQ |
| `diagram.bpmn` | Das BPMN-2.0-Diagramm |
| `favicon.svg` | Neurakey-Icon |

### Diagramm aktualisieren
Neue `diagram.bpmn` einspielen und committen — der Viewer lädt sie automatisch. Die Knoten-IDs in `kb.js` (`bpmnId`) müssen zum Diagramm passen, damit das Highlighting stimmt.

### Inhalte/Antworten pflegen
Tour-Texte, Knoten-Beschreibungen und FAQ-Antworten stehen in `kb.js` — dort bearbeiten, committen, fertig.

---

**© 2026 neurakey** · marvin.eitzen@neurakey.de
