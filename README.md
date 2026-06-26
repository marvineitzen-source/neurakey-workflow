# 🔄 Neurakey Workflow-Automation

Vollständiger BPMN 2.0 Workflow für Lead-Generierung und Order-Fulfillment-Automation.

## 📊 Workflow-Übersicht

Dieses Diagramm zeigt den kompletten Automatisierungs-Fluss:

- **Email Agent (Anfrage)** — Eingehende Emails kategorisieren und weiterleiten
- **Beratung Email Agent** — Beratungsanfragen in HubSpot-Deals konvertieren  
- **Order Automation (Phase 1)** — Bestellungen aus Emails/PDFs extrahieren
- **JTL Fulfillment (Phase 2)** — Bestellungen in JTL einpflegen und versenden

## 🔧 Integrierte Systeme

- **Email:** Outlook
- **CRM:** HubSpot
- **Database:** Airtable
- **Fulfillment:** JTL FFN
- **Logging:** Google Sheets
- **Notifications:** Telegram
- **AI:** OpenAI (GPT-4o)
- **Graph API:** Microsoft Graph

## 🌐 Live-View

Öffne `index.html` im Browser oder besuche die GitHub Pages URL.

### Lokal testen
```bash
# Mit Python
python3 -m http.server 8000

# Mit Node.js
npx serve .

# Mit Live Server (VS Code)
# Extension installieren → "Go Live" Button
```

Dann unter `http://localhost:8000` aufrufen.

## 📝 Anpassungen

Das Workflow-Diagramm basiert auf BPMN 2.0 und wird mit bpmn.io dargestellt.

Für Änderungen:
1. Original-Datei in Business Atlas öffnen
2. Als BPMN-XML exportieren
3. In ein BPMN-Editor-Tool importieren
4. Änderungen speichern
5. Neu rendern

## 📞 Support

Bei Fragen zum Workflow-Diagramm → Marvin Eitzen (marvin.eitzen@neurakey.de)

---

**© 2026 Neurakey**
