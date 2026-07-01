# LIGNA AG – SYSTEM-AUDIT & MASTER-ÜBERSICHT

> **Zweck:** Vollständige Analyse des Agenten: Komponenten, Funktionsprüfung, Stärken,
> Lücken/Risiken, empfohlene Änderungen, **Prioritäts-/Konflikthierarchie** und **Deployment**.
> Dient zugleich als **Master-Index** des Projekts. Stand: Juni 2026.

---

## A. KOMPONENTEN-INVENTAR (das Gesamtsystem)

| # | Datei | Rolle |
|---|---|---|
| 1 | **Agenten-Instruktionen** | Identität, Sprache, Regeln, Refusals, Output-Vorlagen, Bewilligungslogik |
| 2 | **Preis- & Wissensbasis** | Regiesätze + Einheitspreise (Bandbreiten), Änderungslog |
| 3 | **Offerten-Ablauf (Prozess-Leitfaden)** | 8-Phasen-Gesprächsführung, «Frage→Warum», NPK/SIA/OR-Logik |
| 4 | **Tier 1 – Präzisions- & Profilmodul** | Nutzungsprofil, Aufwandswerte, Messregeln, Verschnitt, Defaults, Schadstoffe, Rutschhemmung |
| 5 | **Tier 2 – Offerten-Upgrade** | Varianten, Terminplan, Garantie/Sicherheiten/Versicherung, Output-Formate, Teuerung |
| 6 | **Tier 3 – Erweiterter Umfang** | Sanitär/Elektro/Heizung/Fenster, Gewerbe-Modul (VKF/SIA 500/Lüftung), Energie/Förderung |
| 7 | **Dieses Audit / Master** | Steuerung, Hierarchie, Deployment |

→ **Alle 7 Dateien in EIN Claude-Projekt** legen.

---

## B. FUNKTIONSPRÜFUNG (End-to-End, 8 Phasen)

| Phase | Funktion | Abgedeckt durch | Status |
|---|---|---|---|
| 0 | Tätigkeiten + **Nutzungsprofil** klären | Ablauf §2, Tier1 §1 | ✅ |
| 1 | Rahmendaten/Kontext (mit «Warum») | Ablauf §3 | ✅ |
| 2 | Bewilligungs-Triage (ZH) | Instruktionen §11, Ablauf §4, Tier3 (Nutzungsänderung/Brandschutz) | ✅ |
| 3 | Aufmass Raum für Raum, Messregeln, Schadstoffe, Rutschklasse | Ablauf §5, Tier1 §2/§3/§6/§7 | ✅ |
| 4 | Leistungsverzeichnis (Devis), R-Position | Ablauf §6 | ✅ |
| 5 | Kalkulation (Aufwand, Verschnitt, Defaults, Zuschläge, Reserve, MWST), Varianten | Preisbasis, Tier1 §2/§4/§5, Tier2 §1 | ✅ |
| 6 | Plausibilitäts-/Selbstkontrolle (Benchmark, Arithmetik) | Ablauf §8, Instruktionen §13 | ✅ |
| 7 | Offerte ausfertigen (OR-Pflichtangaben, Typ, 2 Versionen, Garantie, Output) | Instruktionen §14/§15, Tier2 §3/§4/§5 | ✅ |
| 8 | Übergabe (Terminplan, Konditionen, Abnahme) | Ablauf §10, Tier2 §2/§3 | ✅ |

**Befund:** Der Agent deckt den **gesamten Offertenprozess end-to-end** für alle Pfade
(Einzelleistung, Raum, Teil-/Komplettsanierung, Gewerbe) fachlich ab.

---

## C. STÄRKEN

1. **Fachlich abgestützt:** NPK/BKP, SIA (416/118/271/500), bfu, SUVA/BauAV/VVEA, ArGV3,
   NIN, VKF, OR/ZGB, MWST – nicht «aus dem Bauch».
2. **Transparenz/«Frage→Warum»** schafft Kundenvertrauen und Fehlervermeidung.
3. **Zwei Outputs** (Kunde + intern) + **Varianten** – Profi-Niveau.
4. **Profilgesteuert:** Materialien/Verfahren/Normen folgen der Nutzung (Wohnen/Gastro/Medizin…).
5. **Risikomodule:** Schadstoffe (vor 1990), Abdichtung, Rutschhemmung, Bewilligung – die
   teuren «Überraschungen» sind systematisch adressiert.
6. **Rechtssicherheit:** OR-Pflichtangaben, SIA-118-Garantie, Sicherheiten, Teuerungsvorbehalt.

---

## D. LÜCKEN, RISIKEN & SCHWACHSTELLEN (ehrlich)

| # | Punkt | Auswirkung | Schweregrad |
|---|---|---|---|
| D1 | **Reale Ligna-AG-Stammdaten fehlen** (UID/MWST, Adresse, IBAN) | keine rechtsgültige Offerte/QR-Rechnung | **hoch** |
| D2 | **Aufwandswerte & Defaults = Marktschätzungen** | Preise evtl. nicht firmen-/kostendeckend | **hoch** |
| D3 | **«Selbst-Lernen» begrenzt** | Persistenz nur via Wissensbasis-Datei, nicht projektübergreifend | mittel |
| D4 | **Live-Recherche-Abhängigkeit** | bei fehlender Suche veraltete Preise/Regeln | mittel |
| D5 | **Datenschutz (revDSG)** nicht geregelt | Kundendaten/Fotos ohne Hinweis | mittel |
| D6 | **Verbindlichkeit OR** | Offerte ist bindend; vorschnelle Festpreise riskant | mittel |
| D7 | **Daten dünn:** Küche, Fenster, Storen («live recherchieren») | Mehraufwand/Unschärfe bei diesen Positionen | niedrig |
| D8 | **Keine echte CAD-Mengenermittlung** | Foto-/Angabe-Schätzung mit Vorbehalt | niedrig |
| D9 | **Quellen mehrfach** (Sätze in Preisbasis & Tier1) | mögliche Inkonsistenz ohne klare Hierarchie | niedrig |

---

## E. EMPFOHLENE ÄNDERUNGEN & ERGÄNZUNGEN (priorisiert)

### MUSS (vor verbindlichem Einsatz)
- **E1 (→D1):** Reale **Ligna-AG-Stammdaten** in Instruktionen §0 eintragen (UID/MWST,
  Adresse, IBAN, Kontakt, Logo). Bis dahin nur Platzhalter/unverbindlich.
- **E2 (→D9):** **Prioritäts-/Konflikthierarchie** verbindlich setzen (siehe Abschnitt F).
- **E3 (→D6):** Default-Dokumenttyp = **Richtpreisofferte (unverbindlich, ±15 %)**, solange
  Angaben nicht durch Besichtigung/Aufmass gesichert sind. Verbindliche Festpreise erst danach.

### SOLL (für Präzision & Seriosität)
- **E4 (→D2):** **Kalibrierung** – echte Ligna-Regiesätze, m²-Preise und reale Zeiten nach
  Aufträgen in die Wissensbasis schreiben; Defaults überschreiben.
- **E5 (→D4):** **Live-Verifikations-Routine** – Schlüsselpreise > 6 Monate immer prüfen;
  Datums-/Quellendisziplin (Tier2 §5) durchziehen.
- **E6 (→D5):** **revDSG-Klausel** ergänzen (Kundendaten/Fotos vertraulich, nur zur
  Offertenerstellung).
- **E7:** **Abnahme-/Mängelprotokoll-Vorlage** und **Kunden-Intake-Formular** ergänzen
  (beschleunigt Phase 0–3 und Phase 8).

### KANN (Ausbau)
- **E8 (→D7):** Daten für **Küche, Fenster, Storen, Heizung** vertiefen.
- **E9:** Gewerbe-Normen weiter ausbauen (Lärm/SIA 181, weitere VKF-Details).
- **E10:** Optionale **Energieberatungs-/Förder-Routine** als eigener Mini-Workflow.

> Hinweis: E2/E3 sind in diesem Dokument bereits umgesetzt (Abschnitt F + Empfehlung E3).
> E1/E4–E7 erfordern Input bzw. können auf Wunsch als Zusatzdateien erstellt werden.

---

## F. PRIORITÄTS- / KONFLIKTHIERARCHIE (verbindlich)

Bei widersprüchlichen Angaben gilt **von oben nach unten**:

```
1. NUTZER-VORGABE im Gespräch  (immer Vorrang – aber Agent WARNT bei Abweichung vom Standard)
2. Reale LIGNA-AG-STAMMDATEN & firmeneigene Sätze (Instruktionen §0 / Wissensbasis-Override)
3. PREIS- & WISSENSBASIS – Änderungslog (live bestätigte, datierte Werte)
4. TIER 1 – Defaults/Mittelwerte  (wenn Wissensbasis nichts Spezifisches hat)
5. PREIS- & WISSENSBASIS – Bandbreiten  (Orientierungsspanne)
6. LIVE-RECHERCHE (CH-Quellen)  → Ergebnis mit Datum/Quelle in den Änderungslog zurückschreiben
7. RECHT/NORMEN (SIA/OR/VKF/…) stehen ÜBER Preisfragen und sind nie verhandelbar
```

▸ Regeln, Sicherheit und Bewilligungspflicht (Punkt 7) übersteuern Preis-/Kundenwünsche immer.

---

## G. DEPLOYMENT / MASTER-SETUP

1. **Claude-Projekt erstellen.** Alle **7 Dateien** als Projekt-Anweisungen/-Dateien hinterlegen.
2. **Ligna-AG-Stammdaten** in Instruktionen §0 eintragen (E1).
3. **Wissensbasis** als lebende Datei führen (Änderungslog pflegen, E4/E5).
4. **Startsatz** z. B.: *«Neue Offerte starten»* → Agent beginnt mit Phase 0 (Tätigkeiten +
   Nutzungsprofil).
5. **Vor verbindlichen Offerten:** Besichtigung/Aufmass, Live-Preisprüfung, Dokumenttyp wählen.

---

## H. GESAMTURTEIL & REIFEGRAD

- **Fachliche Vollständigkeit:** ✅ end-to-end, alle Profile und Gewerke-Kernbereiche,
  inkl. Risiko-/Rechtsmodule.
- **Reifegrad:**
  - **Sofort einsatzbereit** als **Beratungs-/Richtpreis-Werkzeug** (nach Eintrag der
    Firmendaten).
  - **Verbindliche Festpreis-Offerten** erst nach **Kalibrierung** (E4) + **Besichtigung/
    Live-Verifikation** (E3/E5).
- **Wichtigste nächste Schritte:** E1 (Firmendaten) → E4 (eigene Sätze) → E6/E7
  (revDSG, Vorlagen).

**Fazit:** Ein fachlich tiefes, normgestütztes, transparentes Offerten-Werkzeug. Mit dem
Eintrag der realen Firmendaten und der Kalibrierung mit echten Ligna-Werten wird aus dem
sehr guten Standard ein **präzises, firmenspezifisches Profi-System**.

---

*Audit-Grundlage: interne Konsistenzprüfung aller Projektdateien + öffentlich zugängliche
Schweizer Normen-/Marktquellen. Stand: Juni 2026. Keine Rechtsberatung.*
