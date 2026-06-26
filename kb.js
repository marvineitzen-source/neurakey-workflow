/* ============================================================
   Neurakey Workflow — Wissensbasis
   Speist: BPMN-Highlighting, vereinfachte Übersicht, Tour, Assistent
   ============================================================ */

/* Knoten:
   bpmnId  → Element im Detail-(BPMN-)Diagramm zum Hervorheben (null = keins)
   cat     → Kategorie für Farbe/Übersicht: entry|a|b|p|c
   x,y     → Position (Mittelpunkt) in der vereinfachten Übersicht
   decision→ Entscheidungspunkt (amber markiert)
*/
const NODES = {
  kunde:      { title:"Kunde sendet E-Mail",                ref:"Kunde · extern", bpmnId:null,          cat:"entry", x:560, y:40,
                desc:"Eine Bestellung oder Anfrage trifft per E-Mail ein – als Freitext, mit PDF-Anhang (GHX / Pagero) oder als Shopify-Benachrichtigung." },
  spam:       { title:"info@ · Spam-Filter",                ref:"info@",          bpmnId:"PEmail_n106", cat:"entry", x:560, y:158,
                desc:"Jede eingehende Mail läuft zuerst durch den Spam-Filter. Nur echte Vorgänge gehen weiter." },
  klass:      { title:"KI-Klassifizierung",                 ref:"info@",          bpmnId:"PEmail_n13",  cat:"entry", x:560, y:276, decision:true,
                desc:"Die KI liest die Mail und entscheidet die Art des Vorgangs: Anfrage / Beratung, Bestellung oder ein anderes Anliegen. Ab hier teilt sich der Weg." },
  beratung:   { title:"beratung@ · eigenes Postfach",       ref:"beratung@",      bpmnId:"PBerat_n0",   cat:"a",     x:210, y:276,
                desc:"Beratungs- und Vertriebsmails laufen über ein eigenes Postfach mit identischer Logik in dieselbe Anfragen-Pipeline." },
  a_contact:  { title:"Anfrage · Kontakt-Abgleich",         ref:"Anfragen",       bpmnId:"PEmail_n92",  cat:"a",     x:210, y:410,
                desc:"Gesucht wird über die E-Mail-Adresse – der zuverlässige Schlüssel. Kontakt wird gefunden oder neu angelegt." },
  a_deal:     { title:"Anfrage-Deal anlegen",              ref:"Anfragen",       bpmnId:"PEmail_n95",  cat:"a",     x:210, y:528,
                desc:"Ein Deal in der Anfragen-Pipeline wird erstellt, der Kontakt verknüpft, Dateien und eine Notiz mit dem Mailtext angehängt. Danach übernimmt der Vertrieb manuell." },
  a_cr:       { title:"Vollständige Feldbefüllung",         ref:"Change-Request", bpmnId:null,          cat:"a",     x:210, y:646,
                desc:"Das automatische Befüllen aller Anfrage-Felder ist ein beauftragbarer Zusatz und bewusst außerhalb von Phase 1." },
  c_other:    { title:"Technik / Buchhaltung / Logistik",   ref:"Sonstiges",      bpmnId:"PEmail_n27",  cat:"c",     x:910, y:410,
                desc:"Andere Anliegen werden als Entwurf erstellt und an das zuständige Team weitergeleitet – kein Deal, keine Bestellverarbeitung." },
  b_fwd:      { title:"Bestellung erkannt → Weiterleitung", ref:"Bestellungen",   bpmnId:"PEmail_n57",  cat:"b",     x:560, y:410,
                desc:"Erkennt info@ eine Bestellung, leitet es die Mail samt Original-Anhängen an das Bestell-Postfach weiter." },
  b_trigger:  { title:"Trigger Phase 1",                    ref:"Phase 1",        bpmnId:"PPhase1_n15", cat:"b",     x:560, y:528,
                desc:"Die weitergeleitete Mail weckt den Phase-1-Workflow (Outlook-Trigger, alle 60 Sekunden)." },
  b_extract:  { title:"Erkennen · OCR · KI-Extraktion",     ref:"Phase 1",        bpmnId:"PPhase1_n12", cat:"b",     x:560, y:646, decision:true,
                desc:"Phase 1 prüft, ob eine Bestellung vorliegt, liest PDFs per OCR und extrahiert die Bestelldaten. Eine Konfidenzschwelle steuert die automatische Weiterverarbeitung." },
  b_dedup:    { title:"Kontakt-Abgleich per E-Mail",        ref:"Phase 1",        bpmnId:"PPhase1_n55", cat:"b",     x:560, y:764,
                desc:"Wie bei Anfragen ist der Schlüssel die E-Mail-Adresse zur eindeutigen Zuordnung." },
  b_deal:     { title:"Bestellungen-Deal → VALIDIERT",      ref:"Phase 1",        bpmnId:"PPhase1_n39", cat:"b",     x:560, y:882,
                desc:"Der Deal wird in der Bestellungen-Pipeline angelegt und als VALIDIERT markiert. VALIDIERT ist das Signal, das Phase 2 auslöst." },
  b_catalog:  { title:"Artikel-Matching · HubSpot-Katalog", ref:"Phase 1",        bpmnId:"PPhase1_n71", cat:"b",     x:440, y:1014,
                desc:"Die KI gleicht die Positionen gegen den HubSpot-Produktkatalog ab. Ohne Treffer folgt eine Telegram-Warnung." },
  b_lineitems:{ title:"Positionen / Mengen",                ref:"Phase 1",        bpmnId:"PPhase1_n67", cat:"b",     x:440, y:1132,
                desc:"Pro Position wird ein Line Item angelegt. Menge und Verkaufseinheit werden hier gesetzt." },
  b_company:  { title:"Firma finden / anlegen",             ref:"Phase 1",        bpmnId:"PPhase1_n79", cat:"b",     x:440, y:1250,
                desc:"30-Sekunden-Pause gegen Dubletten, dann Suche und Anlegen bzw. Aktualisieren der Firma samt Adresse aus der Bestellmail." },
  p_start:    { title:"Phase 2 Start (JTL)",                ref:"Phase 2",        bpmnId:"PPhase2_n0",  cat:"p",     x:690, y:1014,
                desc:"VALIDIERT löst Phase 2 aus. Die Bestellung wird aus Airtable geladen – Phase 2 läuft eigenständig, unabhängig vom restlichen HubSpot-Aufbau." },
  p_jtl:      { title:"Artikel-Matching · JTL-Katalog",     ref:"Phase 2",        bpmnId:"PPhase2_n7",  cat:"p",     x:690, y:1132,
                desc:"Phase 2 führt ein eigenes Matching gegen den JTL-FFN-Katalog durch." },
  p_stock:    { title:"Bestand / Machbarkeit",             ref:"Phase 2",        bpmnId:"PPhase2_n12", cat:"p",     x:690, y:1250,
                desc:"Bestände werden aus JTL geholt und die Machbarkeit der Lieferung berechnet, bevor der Auftrag ausgelöst wird." },
  p_outbound: { title:"Outbound → Auftragsbestätigung",     ref:"Phase 2",        bpmnId:"PPhase2_n15", cat:"p",     x:690, y:1368,
                desc:"Der Outbound-Auftrag wird in JTL angelegt, der Status auf AN_FULFILLMENT gesetzt und die Auftragsbestätigung an den Kunden gesendet." },
  p_ship:     { title:"Versand → Won → Versandbestätigung", ref:"Phase 2",        bpmnId:"PPhase2_n22", cat:"p",     x:690, y:1486,
                desc:"Ein Poller prüft alle 30 Minuten den Versandstatus. Bei Versand: Deal auf Won, Versandbestätigung an den Kunden." }
};

/* Verbindungen in der Übersicht (Quelle → Ziel) */
const EDGES = [
  ["kunde","spam"],["spam","klass"],
  ["klass","a_contact"],["klass","b_fwd"],["klass","c_other"],
  ["beratung","a_contact"],["a_contact","a_deal"],["a_deal","a_cr"],
  ["b_fwd","b_trigger"],["b_trigger","b_extract"],["b_extract","b_dedup"],
  ["b_dedup","b_deal"],["b_deal","b_catalog"],["b_catalog","b_lineitems"],["b_lineitems","b_company"],
  ["b_deal","p_start"],["p_start","p_jtl"],["p_jtl","p_stock"],["p_stock","p_outbound"],["p_outbound","p_ship"]
];

/* Kategorien: Label + Farbe (für Übersicht & Legende) */
const CATS = {
  entry: { label:"Eingang",     color:"#c7ccd6" },
  a:     { label:"Anfragen",    color:"#2BB8D6" },
  b:     { label:"Phase 1 · Bestellung", color:"#2273EE" },
  p:     { label:"Phase 2 · Fulfillment", color:"#6E8BFF" },
  c:     { label:"Sonstiges",   color:"#747980" }
};
const DECISION_COLOR = "#E8B84B";

/* Geführte Tour */
const STEPS = [
  { node:"kunde",      cat:"Eingang",      title:"Eingang per E-Mail",
    body:"Alles beginnt mit einer E-Mail an info@. Egal ob Freitext-Bestellung, PDF von einer EDI-Plattform oder Shopify-Hinweis – der Eingangskanal bestimmt, wie weiter gelesen wird." },
  { node:"spam",       cat:"Eingang",      title:"info@ · Spam-Filter",
    body:"Bevor irgendetwas verarbeitet wird, prüft der Spam-Filter die Mail. Nur echte Vorgänge laufen weiter." },
  { node:"klass",      cat:"Eingang",      title:"KI-Klassifizierung",
    body:"Die KI liest Inhalt und Kontext und teilt die Mail einer von drei Bahnen zu: Anfrage / Beratung, Bestellung oder ein anderes Anliegen. Ab hier teilt sich der Weg." },
  { node:"a_contact",  cat:"Anfragen",     title:"Anfragen · Kontakt-Abgleich",
    body:"Anfragen kommen aus zwei Postfächern – info@ und beratung@ – mit identischer Logik. Der Kontakt wird über die E-Mail-Adresse gesucht oder neu angelegt." },
  { node:"a_deal",     cat:"Anfragen",     title:"Anfrage-Deal in der Pipeline „Anfragen“",
    body:"Es entsteht ein Deal in der Anfragen-Pipeline, der Kontakt wird verknüpft, Dateien und eine Notiz mit dem Mailtext angehängt. Danach übernimmt der Vertrieb manuell." },
  { node:"a_cr",       cat:"Anfragen",     title:"Hinweis · Change-Request",
    body:"Das automatische Befüllen sämtlicher Anfrage-Felder ist ein separater, beauftragbarer Ausbau." },
  { node:"b_fwd",      cat:"Bestellungen", title:"Bestellung erkannt → Weiterleitung",
    body:"Erkennt info@ eine Bestellung, wird die Mail samt Original-Anhängen an das Bestell-Postfach weitergeleitet." },
  { node:"b_trigger",  cat:"Bestellungen", title:"Trigger Phase 1",
    body:"Die weitergeleitete Mail weckt den Phase-1-Workflow, der das Bestell-Postfach im 60-Sekunden-Takt abfragt." },
  { node:"b_extract",  cat:"Bestellungen", title:"Erkennen · OCR · KI-Extraktion",
    body:"Phase 1 bestätigt, dass eine Bestellung vorliegt, liest PDFs per OCR und extrahiert die Bestelldaten. Eine Konfidenzschwelle entscheidet über die automatische Weiterverarbeitung." },
  { node:"b_dedup",    cat:"Bestellungen", title:"Kontakt-Abgleich per E-Mail",
    body:"Auch hier ist die E-Mail-Adresse der Schlüssel zur Zuordnung." },
  { node:"b_deal",     cat:"Bestellungen", title:"Bestellungen-Deal → VALIDIERT",
    body:"Der Deal wird in der Bestellungen-Pipeline angelegt und als VALIDIERT markiert." },
  { node:"b_catalog",  cat:"Bestellungen", title:"Artikel-Matching · HubSpot-Katalog",
    body:"Die KI gleicht die Positionen gegen den HubSpot-Produktkatalog ab; ohne Treffer folgt eine Warnung." },
  { node:"b_lineitems",cat:"Bestellungen", title:"Positionen / Mengen",
    body:"Für jede Position wird ein Line Item angelegt; Menge und Verkaufseinheit werden gesetzt." },
  { node:"b_company",  cat:"Bestellungen", title:"Firma finden / anlegen",
    body:"Eine 30-Sekunden-Pause verhindert Dubletten, dann wird die Firma gesucht und mit Adresse aus der Bestellmail angelegt oder aktualisiert." },
  { node:"p_start",    cat:"Phase 2",      title:"Phase 2 Start (JTL)",
    body:"VALIDIERT löst Phase 2 aus. Die Bestellung wird aus Airtable geladen und läuft eigenständig weiter – unabhängig davon, dass Phase 1 parallel noch Positionen und Firma anhängt." },
  { node:"p_jtl",      cat:"Phase 2",      title:"Artikel-Matching · JTL-Katalog",
    body:"Phase 2 führt ein eigenes Matching gegen den JTL-FFN-Katalog durch." },
  { node:"p_stock",    cat:"Phase 2",      title:"Bestand / Machbarkeit",
    body:"Bestände werden aus JTL geholt und die Lieferbarkeit berechnet, bevor der Auftrag ausgelöst wird." },
  { node:"p_outbound", cat:"Phase 2",      title:"Outbound → Auftragsbestätigung",
    body:"Der Outbound-Auftrag wird in JTL angelegt, der Status auf AN_FULFILLMENT gesetzt und die Auftragsbestätigung an den Kunden gesendet." },
  { node:"p_ship",     cat:"Phase 2",      title:"Versand → Won → Versandbestätigung",
    body:"Ein Poller prüft alle 30 Minuten den Versandstatus. Bei Versand wird der Deal auf Won gesetzt und die Versandbestätigung verschickt." },
  { node:"c_other",    cat:"Sonstiges",    title:"Sonstiges → an das Team",
    body:"Anliegen aus Technik, Buchhaltung oder Logistik werden als Entwurf vorbereitet und an die zuständige Abteilung weitergeleitet – ohne Deal-Anlage." }
];

/* Kuratierte FAQ für den Assistenten */
const FAQ = [
  { q:"Welche Systeme sind angebunden? Wo kommen die Daten her?",
    keywords:["system","systeme","tools","angebunden","integration","daten","woher","quelle","software","hubspot","airtable","jtl","outlook","telegram","openai","graph"],
    node:null,
    a:"Eingang: Outlook (info@ und beratung@). Klassifizierung & Extraktion: OpenAI (GPT-4o) inkl. OCR für PDFs. CRM & Deals: HubSpot (Kontakte, Deals, Produktkatalog, Line Items, Firmen). Bestelldaten-Speicher: Airtable. Versand/Lager: JTL FFN. Benachrichtigungen: Telegram. Anhänge: Microsoft Graph. Protokoll: Google Sheets." },
  { q:"Warum entstehen manchmal zwei Kontakte oder Firmen (Dubletten)?",
    keywords:["zwei","doppelt","dublette","duplikat","mehrfach","kontakt","firma","dubletten"],
    node:"b_company",
    a:"Kontakte und Firmen werden über die E-Mail-Adresse abgeglichen. Treffen zwei Bestellungen fast zeitgleich ein, kann es kurz zu Dubletten kommen. Deshalb gibt es vor dem Firmen-Anlegen eine 30-Sekunden-Pause als Dubletten-Schutz. Abweichende Schreibweisen der Absenderadresse können dennoch selten zu einem zweiten Eintrag führen." },
  { q:"Was passiert beim Artikel-Matching?",
    keywords:["artikel","matching","produkt","position","katalog","zuordnen","match"],
    node:"b_catalog",
    a:"Die KI gleicht jede Bestellposition gegen den Produktkatalog ab – in Phase 1 gegen den HubSpot-Katalog, in Phase 2 zusätzlich gegen den JTL-FFN-Katalog. Findet sie keinen passenden Artikel, wird eine Telegram-Warnung ausgelöst, damit jemand manuell prüfen kann." },
  { q:"Was bedeutet der Status VALIDIERT?",
    keywords:["validiert","status","valid","freigabe","trigger phase 2"],
    node:"b_deal",
    a:"VALIDIERT markiert eine vollständig erkannte und geprüfte Bestellung. Dieser Status ist gleichzeitig das Signal, das Phase 2 (JTL-Fulfillment) automatisch startet." },
  { q:"Wie schnell läuft das? Welche Zeit-Intervalle gibt es?",
    keywords:["schnell","dauer","zeit","intervall","takt","minuten","sekunden","lange","poller","wann"],
    node:"b_trigger",
    a:"Phase 1 fragt das Bestell-Postfach alle 60 Sekunden ab. Vor dem Firmen-Anlegen gibt es eine 30-Sekunden-Pause gegen Dubletten. Der Versandstatus wird in Phase 2 alle 30 Minuten geprüft." },
  { q:"Was passiert mit einer Bestellung als PDF?",
    keywords:["pdf","anhang","ocr","scan","dokument","ghx","pagero","edi"],
    node:"b_extract",
    a:"PDF-Anhänge (z. B. von GHX oder Pagero) werden per OCR gelesen und die Bestelldaten von der KI extrahiert. Eine Konfidenzschwelle entscheidet, ob automatisch weiterverarbeitet wird oder ein Mensch prüfen soll." },
  { q:"Was, wenn ein Artikel nicht gefunden wird?",
    keywords:["gefunden","fehlt","treffer","unbekannt","warnung"],
    node:"b_catalog",
    a:"Findet das Matching keinen passenden Katalog-Artikel, wird der Vorgang nicht still verworfen, sondern eine Telegram-Warnung ausgelöst – so kann das Team gezielt nacharbeiten." },
  { q:"Was passiert mit Mails an Technik, Buchhaltung oder Logistik?",
    keywords:["technik","buchhaltung","logistik","sonstiges","abteilung","team","weiterleiten","anliegen"],
    node:"c_other",
    a:"Anliegen, die keine Anfrage und keine Bestellung sind, werden als E-Mail-Entwurf vorbereitet und an die zuständige Abteilung weitergeleitet. Es wird kein Deal angelegt und keine Bestellverarbeitung gestartet." },
  { q:"Was ist der Unterschied zwischen Anfrage und Bestellung?",
    keywords:["unterschied","anfrage","bestellung","beratung","pipeline","unterscheiden"],
    node:"klass",
    a:"Die KI-Klassifizierung trennt beides: Anfragen/Beratung landen als Deal in der Anfragen-Pipeline (danach übernimmt der Vertrieb manuell). Bestellungen werden an das Bestell-Postfach weitergeleitet und in Phase 1 vollautomatisch verarbeitet." },
  { q:"Was passiert ganz am Ende, beim Versand?",
    keywords:["versand","ende","abschluss","won","versandbestätigung","fertig","abgeschlossen"],
    node:"p_ship",
    a:"Sobald JTL den Versand meldet (geprüft per Poller alle 30 Minuten), wird der Deal in HubSpot auf Won gesetzt und der Kunde erhält automatisch eine Versandbestätigung." }
];
