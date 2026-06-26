# 🔄 Neurakey Workflow-Automation

Interaktiver BPMN 2.0 Viewer für den kompletten Lead-Gen- und Order-Fulfillment-Prozess.

## 🌐 Live

**Viewer:** https://marvineitzen-source.github.io/neurakey-workflow/

Vollständig interaktiv:
- **Zoom** per Scrollrad oder +/− Buttons
- **Verschieben** per Drag (Maus gedrückt halten)
- **Alles anzeigen** per ⤢ Button (Fit-to-Viewport)
- Volle Auflösung, kein Bild — echtes vektorbasiertes BPMN-Rendering

## 📊 Enthaltene Workflows

- **Email Agent (Anfrage)** — Inbound-Routing, Kategorisierung, Auto-Antwort
- **Beratung Email Agent** — Beratungs-/Vertriebsanfragen → HubSpot-Deals
- **Order Automation (Phase 1)** — Bestellungen aus Email/PDF extrahieren
- **JTL Fulfillment (Phase 2)** — Outbound anlegen, Versand triggern

## 🔧 Integrierte Systeme

Outlook · HubSpot · Airtable · JTL FFN · Google Sheets · Telegram · OpenAI (GPT-4o) · Microsoft Graph

## 🛠️ Technik

- Statische Single-Page-App
- [bpmn-js](https://bpmn.io) (NavigatedViewer) zum Rendern
- BPMN 2.0 XML in `diagram.bpmn`
- Gehostet auf GitHub Pages

### Lokal testen
```bash
python3 -m http.server 8000
# → http://localhost:8000
```

### Diagramm aktualisieren
Neue `diagram.bpmn` einspielen und committen — der Viewer lädt sie automatisch.

---

**© 2026 Neurakey** · marvin.eitzen@neurakey.de
