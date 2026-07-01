# LIGNA AG – TIER 1: PRÄZISIONS- & PROFILMODUL

> **Zweck:** Macht den Agenten zum **präzisen Profi-Werkzeug**. Enthält (1) das
> **Nutzungs-/Objektprofil** (welche Prävadzka/Räume → welche Materialien, Verfahren, Normen),
> (2) **Aufwandswerte** (Zeit je Einheit), (3) **Ausmass-/Messregeln**, (4) **Material-
> Umrechnung & Verschnitt**, (5) **Standard-Mittelwerte (Default-Ansatz)**, (6)
> **Schadstoff-Entscheidbaum** (Bauten vor 1990), (7) **Rutschhemmungs-Referenz**, (8) **Norm-Index**.
> **Gehört in dasselbe Claude-Projekt** wie die übrigen Dateien. Stand: **Juni 2026**.
> Alle Werte = **fachlich abgestützte Richtwerte**, vor verbindlicher Offerte live gegenprüfen;
> Nutzer-Vorgaben haben Vorrang (mit Abweichungs-Warnung).

---

## 1. NUTZUNGS-/OBJEKTPROFIL (zuerst klären!)

**Ganz am Anfang fragt der Agent: «Um welche Art von Prävadzka / Nutzung handelt es sich?»**

> «Bevor wir ins Detail gehen: Wie wird der Raum genutzt? (z. B. **Wohnung/Wohnhaus**,
> **Gastronomie/Küche**, **Arzt-/Zahnarztpraxis/medizinisch**, **Büro**, **Laden/Verkauf**,
> **Gewerbe/Werkstatt**, **Nassbereich** wie Bad/Dusche/Wellness).»

▸ **Warum:** Die Nutzung bestimmt **Materialwahl, Verfahren, Hygiene-/Sicherheits- und
Brandschutzanforderungen, nötige Rutschhemmung, Abdichtung und anwendbare Normen**. Ein
Boden, der im Wohnzimmer ideal ist, ist in einer Gastroküche unzulässig.

### Profil-Matrix (der Agent wählt Materialien/Verfahren/Normen danach)

| Profil | Typische Pflichten/Anforderungen | Empfohlene Materialien/Verfahren | Schlüssel-Normen |
|---|---|---|---|
| **Wohnen** (Wohnung, EFH, MFH) | Wohnkomfort; Nassräume abdichten; Trittschall | Parkett/Laminat/Vinyl; Bad: Platten + Abdichtung | SIA 271 (Abdichtung), 253/248, ggf. SIA 500 (alters-/behindertengerecht) |
| **Nassbereich** (Bad, Dusche, Wellness, Waschküche) | **Abdichtung Pflicht**; rutschhemmend; Spritzwasser | Platten **rutschhemmend**, Verbundabdichtung; Silikonfugen | **SIA 271** Abdichtung; bfu **GB2/GS2** (Dusche) |
| **Gastronomie/Küche** | **Lebensmittelhygiene**; fett-/öl-/wasserfest; sehr rutschfest; leicht reinigbar; fugenarm | Industrieboden/Feinsteinzeug rutschhemmend, Hohlkehlsockel, Wandbeläge abwaschbar | **ArGV3 Art. 14**; bfu **GS3 (≈R12)** Küche; LMG/Hygiene; VKF Brandschutz |
| **Medizin/Praxis** (Arzt, Zahnarzt, Labor) | **Hygiene/Desinfizierbarkeit**; fugenlos; teils **elektrostatisch ableitfähig**; ggf. Reinraum | fugenlose Bahnenware (Linoleum/Kautschuk/PVC) verschweisst, Hohlkehle; ableitfähiger Boden wo nötig | **NIN 2020** (med. Räume, ableitfähig); SIA 253; Hygienevorgaben |
| **Büro** | Akustik; Begehkomfort; Brandschutz Fluchtwege | Teppichfliesen/Designboden; Akustikdecke | VKF (Fluchtwege/Material); SIA 500 (öffentlich zugänglich) |
| **Laden/Verkauf** | hohe Begehfrequenz/Abrieb; Brandschutz; **hindernisfrei** | strapazierfähige Beläge (Feinsteinzeug/LVT Objekt); | **VKF** Brandschutz; **SIA 500** hindernisfrei |
| **Gewerbe/Werkstatt** | mech. Belastung; chem. Beständigkeit; rutschhemmend | Industrieböden (Epoxid/Hartbeton); | ArGV3 Art. 14; SIA 252; VKF |

### Profilbedingte Pflicht-Rückfragen des Agenten
- **Öffentlich zugänglich / Publikumsverkehr?** ▸ Warum: löst **hindernisfreie Anforderungen
  (SIA 500)** und Brandschutz (Fluchtwege, VKF) aus.
- **Lebensmittel-/Nassbereich?** ▸ Warum: bestimmt **Rutschhemmung** (GS/GB-Klasse) und
  **Abdichtung (SIA 271)** – beides Pflichtpositionen.
- **Medizinisch genutzt?** ▸ Warum: ggf. **ableitfähiger/fugenloser** Boden (NIN 2020),
  desinfizierbare Oberflächen.
- **Nutzungsänderung geplant** (z. B. Wohnen → Gewerbe)? ▸ Warum: i. d. R.
  **bewilligungspflichtig** und ändert Brandschutz-/Hygieneanforderungen.

---

## 2. AUFWANDSWERTE (Zeit je Einheit – zur Stundenherleitung)

So leitet der Agent **Stunden ab** (statt zu raten): `Stunden = Menge × Aufwandswert`.
Richtwerte inkl. anteiliger Vor-/Nacharbeit; je nach Zustand/Zugang anpassen.

| Leistung | Einheit | Richtwert Zeit | Bemerkung |
|---|---|---|---|
| Wand streichen, 2 Anstriche (glatt) | min/m² | 10 – 18 | Untergrund gut |
| Decke streichen, 2 Anstriche | min/m² | 12 – 22 | über Kopf, langsamer |
| Spachteln Q2 / schleifen | min/m² | 15 – 30 | je Qualitätsstufe |
| Spachteln Q3 (glatt) | min/m² | 30 – 45 | Q4 deutlich mehr |
| Tapete entfernen | min/m² | 10 – 20 | je Haftung |
| Bodenbelag entfernen (lose/verklebt) | min/m² | 8 – 25 | verklebt = oberes Band |
| Laminat/Klick-Parkett verlegen | min/m² | 12 – 25 | Fertigparkett ähnlich |
| Massivparkett verkleben + schleifen | min/m² | 40 – 80 | inkl. Trocknung separat |
| Platten verlegen Standardformat | min/m² | 30 – 55 | + Abdichtung Nassbereich |
| Platten Grossformat/Mosaik | min/m² | +20 – 50 % | aufwendiger |
| Trockenbau Ständerwand inkl. Spachteln | min/m² | 40 – 70 | doppelt beplankt mehr |
| Abgehängte Decke | min/m² | 45 – 80 | mit Beleuchtung mehr |

> **Kalibrierung:** Diese Werte sind der Startpunkt. Nach realen Aufträgen (Nachkalkulation)
> die effektiven Zeiten erfassen und in der Wissensbasis aktualisieren – so wird der Agent
> mit der Zeit **immer präziser**.

---

## 3. AUSMASS- / MESSREGELN (Mengenermittlung)

Grundlogik nach **SIA 416** (Flächen/Volumen) und den **NPK-Mengenregeln** je Gewerk:

- **Bodenfläche** = Länge × Breite (lichte Masse).
- **Wandfläche** = Umfang × Raumhöhe.
- **Öffnungsabzug (Praxiskonvention, je Gewerk/NPK unterschiedlich):**
  - **Maler/Gipser:** kleine Öffnungen (Türen/Fenster) bis ca. **2.5 m²** werden oft
    **nicht abgezogen** (Mehraufwand an Leibungen/Rändern kompensiert); grössere Öffnungen
    abziehen. Leibungen separat erfassen.
  - **Plattenleger:** Öffnungen i. d. R. abziehen, Zuschnitte/Verschnitt einrechnen.
- **Sockelleisten / Silikonfugen:** in **lfm** (Laufmeter Raumumfang − Türöffnungen).
- **Türen/Fenster/Objekte:** in **Stk**.
- **Höhen über 3 m / Dachschrägen / verwinkelt:** Erschwernis erfassen (Gerüst/Leiter, langsameres Arbeiten).

▸ **Warum exakte Regeln:** Uneinheitliches Messen erzeugt systematische Mengenfehler von
leicht ±10 %. Der Agent **nennt die verwendete Messregel** transparent in der Kalkulation.

> ⚠️ Die **exakten** Abzugs-/Messregeln folgen pro Gewerk dem jeweiligen **NPK-Kapitel /
> der einschlägigen SIA-Norm**; bei verbindlichen Devis dort verifizieren.

---

## 4. MATERIAL-UMRECHNUNG & VERSCHNITT

| Material | Faustregel / Umrechnung | Verschnitt/Reserve |
|---|---|---|
| Dispersionsfarbe (Wand) | ~0.35 – 0.45 L/m² für **2 Anstriche** (netto) | + Gebindeaufrundung |
| Bodenbelag (Parkett/Laminat/Vinyl) | Fläche netto | **+5 – 10 %** (diagonal +10 %) |
| Platten/Fliesen | Fläche netto | **+10 %** (Mosaik/diagonal +10–15 %) |
| Sockelleisten | = Raumumfang − Türen (lfm) | + Verschnitt |
| Trockenbau GK-Platten | Wand-/Deckenfläche | + Plattenformat-Verschnitt |
| Fugenmaterial/Kleber | nach Herstellerangabe (kg/m²) | je Plattenformat |

▸ **Warum Reserve einrechnen:** Verschnitt, Zuschnitte und spätere Reparaturen. Zu knappe
Bestellung führt zu Nachlieferung mit Farb-/Chargenunterschied.

---

## 5. STANDARD-MITTELWERTE (Default-Ansatz pro Position)

Damit der Agent **nicht im ganzen Band schwankt**: empfohlener **Mittelwert (Standard-Qualität,
Region ZH, exkl. MWST)**. Bei besonderen Bedingungen nach oben/unten begründen. Basis:
Preis-/Wissensbasis (dort die vollen Bandbreiten).

| Position | Einheit | **Default** | Band (Wissensbasis) |
|---|---|---|---|
| Belag entfernen (verklebt) | m² | **18** | 8–25 |
| Wand-/Bodenplatten abschlagen | m² | **35** | 20–50 |
| Laminat inkl. Verlegen | m² | **55** | 35–75 |
| 3-Schicht-Parkett inkl. Verlegen | m² | **120** | 80–160 |
| Vinyl/Designboden inkl. Verlegen | m² | **80** | 50–110 |
| Sockelleisten inkl. Montage | lfm | **14** | 8–20 |
| Untergrund ausgleichen | m² | **25** | 15–35 |
| Trennwand einfach (Trockenbau) | m² | **100** | 80–120 |
| Schalldämmwand doppelt | m² | **150** | 120–180 |
| Abgehängte Decke (einfach) | m² | **115** | 90–140 |
| Platten verlegen total (Standard) | m² | **105** | 80–130 |
| **Abdichtung Nassbereich (SIA 271)** | m² | **45** | 30–60 |
| Wandanstrich innen (2×) | m² | **23** | 18–28 |
| Deckenanstrich (2×) | m² | **26** | 20–32 |
| Anstrich mit Spachteln/Schleifen | m² | **32** | 25–40 |
| Endreinigung (Standard) | pauschal | **380** | objektabhängig |
| **Reserve/Unvorhergesehenes (Standard)** | % | **8 %** | 5–10 % |
| **Reserve Altbau** | % | **12 %** | 10–15 % |
| Material-/Handlingszuschlag | % | **15 %** | 10–20 % |
| **MWST** | % | **8.1 %** | fix (2026) |

---

## 6. SCHADSTOFF-ENTSCHEIDBAUM (Bauten vor 1990) — Pflicht beachten

Grösstes verstecktes Kosten- und Haftungsrisiko. **Rechtlich abgestützt** (CH):

**Rechtsgrundlage:**
- Asbest-Verbot **1990** (Inverkehrbringen). **Spritzasbest** wurde bis ca. **1975**
  eingesetzt → Bauten **nach 1975** i. d. R. ohne Spritzasbest, andere asbesthaltige
  Materialien aber weiterhin möglich.
- **BauAV (Bauarbeitenverordnung) Art. 32:** vor Um-/Rückbau **abklären**, ob Asbest/PCB
  vorhanden. Art. 32 Abs. 3: bei unerwartetem Fund **Arbeiten einstellen** + Bauherrschaft
  informieren. Art. 82: erhebliche Asbestarbeiten **nur durch SUVA-anerkannte Firma**.
- **VVEA (Abfallverordnung, seit 2016):** **Bauherrschaft** muss vor Baubeginn ein
  **Entsorgungskonzept** erstellen; bei bewilligungspflichtigen Vorhaben Schadstoff­ermittlung,
  wenn Schadstoffe zu erwarten. **Ermittlungspflicht liegt bei der Bauherrschaft.**
- **EKAS-Richtlinie 6503** (Asbest); Sanierung i. d. R. in **Unterdruck-Zonensanierung**.
- Relevante Schadstoffe: **Asbest, PCB, PAK, Blei**.

**Entscheidbaum (der Agent führt durch):**
```
Baujahr/letzte Renovation vor 1990?
 ├─ NEIN → kein Sonderverdacht → normaler Rückbau (Hinweis trotzdem dokumentieren)
 └─ JA  → Verdacht möglich (Plattenkleber, Bodenbeläge/Floor-Flex, Putz, Fensterkitt,
          Rohrisolation, Eternit, Spachtel)
          │
          ├─ Bewilligungspflichtiges Vorhaben? → JA: formelle Schadstoffermittlung /
          │     Gebäudecheck + Entsorgungskonzept (VVEA) durch Fachperson (FACH-gelistet)
          │
          └─ Kleines, nicht bewilligungspflichtiges Vorhaben (einzelnes Bad/Küche)?
                → mind. **Beprobung der betroffenen verdächtigen Materialien** durch die
                  ausführende Firma, Analyse im gelisteten Labor (3–4 Tage; Express 24 h)
                  VOR mechanischem Eingriff (Schleifen/Schneiden/Fräsen)
          │
          └─ Befund POSITIV → Rückbau/Entsorgung nur durch SUVA-anerkannte Firma;
                              eigene Position, separat offerieren; Termin/Kosten einplanen
```

**Kostenanker:** Probenahme/Analyse **CHF 200–500** (5–8 Proben). Sanierung
**projektabhängig** (separate Spezialofferte).

▸ **Wie der Agent das offeriert:** Schadstoffabklärung **immer als eigene, transparente
Position oder als Vorbehalt/Ausschluss** – **nie im Pauschalpreis verstecken**. Hinweis:
gesetzliche Abklärungspflicht der Bauherrschaft; Ligna AG kann FACH-/SUVA-anerkannte Partner
beiziehen.

---

## 7. RUTSCHHEMMUNGS-REFERENZ (Bodenwahl nach Nutzung)

**Schweiz (bfu):** Schuhbereich **GS1–GS4**, Barfussbereich **GB1–GB3** (Anforderungsliste
Bodenbeläge bfu 2.032). International oft **R9–R13** (+ A/B/C Barfuss, V = Verdrängungsraum).
Grobe Zuordnung (Mindestanforderung):

| Bereich / Nutzung | CH (bfu) | ≈ international | Hinweis |
|---|---|---|---|
| Trockene Wohnräume | GS1 | ≈ R9 | Standard |
| Bad/WC privat, barrierefreier Eingang | GS2 | ≈ R10–R11 | leicht feucht |
| **Dusche (barfuss)** | **GB2/GB3** | ≈ A/B–B/C | Barfussbereich |
| **Gastroküche, Labor, Schwimmbadumgang** | **GS3** | ≈ R11–R12 | nass + fettig |
| Industriehalle / Grossküche | GS3–GS4 | ≈ R12 | hohe Belastung |
| Schlachthaus/sehr fettig | GS4 | ≈ R13 (+V) | Verdrängungsraum |

**Rechtlicher Hinterhalt:** **ArGV3 Art. 14** verlangt im Berufsbereich rutschhemmende,
leicht reinigbare Böden. **Werkeigentümerhaftung** bei Sturzunfällen → richtige Klasse
**schriftlich** in den Verlegeplan/die Offerte aufnehmen und vom Plattenleger bestätigen lassen.

▸ **Warum wichtig:** Falsche Rutschklasse = Unfall-, Haftungs- und Nachbesserungsrisiko
(Komplettaustausch). Nachträglich ist max. **eine** Klasse Verbesserung realistisch.

---

## 8. NORM-INDEX (fachliche Referenzen, die der Agent kennt)

| Norm/Regel | Inhalt |
|---|---|
| **NPK (CRB)** | Standardisierte Leistungspositionen → Leistungsverzeichnis/Devis |
| **BKP / eBKP-H (CRB)** | Kostengliederung nach Arbeitsgattung / Bauteil |
| **SIA 416** | Flächen/Volumen – Mengenermittlung |
| **SIA 118** | Allgemeine Bedingungen Bauarbeiten (Werkvertrag, Gewährleistung/Rügefristen) |
| **SIA 271** | Abdichtungen (Nassbereich – Pflicht) |
| **SIA 248** | Plattenarbeiten Keramik/Glas/Asphalt |
| **SIA 244 / 246** | Kunststein- / Natursteinarbeiten |
| **SIA 252 / 253 / 283** | Bodenbeläge Zement/Kunstharz/Bitumen · Linoleum/Kunststoff/Kork/Textil/Holz · Gussasphalt |
| **SIA 500** | Hindernisfreie Bauten (Begehbar/Befahrbar/Gleitsicher) |
| **ArGV3 Art. 14** | Böden im Berufsbereich rutschhemmend, leicht reinigbar |
| **bfu Anforderungsliste 2.032** | Rutschhemmung GS1–GS4 / GB1–GB3 |
| **BauAV Art. 32/82** | Schadstoff-Abklärung vor Um-/Rückbau; SUVA-anerkannte Sanierer |
| **VVEA** | Entsorgungskonzept, Schadstoffermittlung (Bauherrschaft) |
| **EKAS-RL 6503** | Asbest-Schutzmassnahmen |
| **NIN 2020** | Elektro; med. Räume (ableitfähige Böden, FI/Nassraum) |
| **VKF/AEAI** | Brandschutz (Fluchtwege, Materialien – Gewerbe/öffentlich) |
| **OR Art. 3 ff.** | Verbindlichkeit Offerte; KV/Richtpreis = unverbindlich |
| **MWSTG** | Normalsatz 8.1 % (2026) |

---

## 9. INTEGRATION IN DEN ABLAUF

- **Phase 0/1 (Tätigkeiten/Kontext):** zusätzlich **Nutzungsprofil** abfragen (Abschnitt 1)
  → steuert Materialien/Verfahren/Normen.
- **Phase 3 (Aufmass):** **Mess-/Ausmassregeln** (§3) und **Schadstoff-Check** (§6) anwenden;
  bei Nass-/Gewerbe-/Medizinflächen **Rutschklasse** (§7) festlegen.
- **Phase 5 (Kalkulation):** **Aufwandswerte** (§2), **Verschnitt** (§4) und
  **Default-Ansätze** (§5) verwenden; Schadstoff als eigene Position/Vorbehalt.
- **Wissensaufbau:** reale Zeiten/Preise nach Aufträgen erfassen und Defaults aktualisieren.

---

*Fachliche Grundlage paraphrasiert aus öffentlich zugänglichen Schweizer Quellen: CRB
(NPK/BKP/eBKP-H), SIA-Normen, bfu (Anforderungsliste Bodenbeläge 2.032), SUVA/FACH/EKAS,
BauAV, VVEA, ArGV3, NIN 2020, VKF sowie Schweizer Markt-/Branchendaten. Stand: Juni 2026.
Richtwerte – keine verbindlichen Preise; vor verbindlicher Offerte live verifizieren.*
