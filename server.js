// ============================================================================
// Ligna AG – Offerten-Agent · Server
// ----------------------------------------------------------------------------
// Der API-Schlüssel wird AUSSCHLIESSLICH serverseitig aus der Umgebungsvariable
// ANTHROPIC_API_KEY gelesen. Er wird NIEMALS an den Browser/Endnutzer gesendet.
// Endnutzer sprechen nur mit diesem Server; der Server spricht mit der API.
// ============================================================================

import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Anthropic from '@anthropic-ai/sdk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---- Konfiguration (alles über Umgebungsvariablen) -------------------------
const API_KEY        = process.env.ANTHROPIC_API_KEY;          // PFLICHT, niemals hardcoden
const MODEL          = process.env.MODEL || 'claude-sonnet-4-6';
const MAX_TOKENS     = parseInt(process.env.MAX_TOKENS || '4096', 10);
const PORT           = parseInt(process.env.PORT || '3000', 10);
const APP_PASSWORD   = process.env.APP_PASSWORD || '';          // optionaler Zugangsschutz
const ENABLE_SEARCH  = (process.env.ENABLE_WEB_SEARCH || 'true').toLowerCase() === 'true';

if (!API_KEY) {
  console.error('\n[FEHLER] ANTHROPIC_API_KEY ist nicht gesetzt.');
  console.error('Lege eine .env-Datei an (siehe .env.example) oder setze die Umgebungsvariable.\n');
  process.exit(1);
}

const anthropic = new Anthropic({ apiKey: API_KEY });

// ---- Wissensbasis laden (die 7 Ligna-AG-Dokumente) -------------------------
// Reihenfolge: Instruktionen zuerst (Identität/Regeln), dann Module/Wissen.
const KNOWLEDGE_DIR = path.join(__dirname, 'knowledge');

function loadKnowledge() {
  let files = [];
  try {
    files = fs.readdirSync(KNOWLEDGE_DIR).filter(f => f.endsWith('.md')).sort();
  } catch (e) {
    console.error('[FEHLER] Ordner "knowledge/" nicht gefunden.');
    process.exit(1);
  }
  if (files.length === 0) {
    console.error('[FEHLER] Keine .md-Dateien in "knowledge/".');
    process.exit(1);
  }
  const parts = files.map(f => {
    const content = fs.readFileSync(path.join(KNOWLEDGE_DIR, f), 'utf8');
    return `\n\n===== DOKUMENT: ${f} =====\n\n${content}`;
  });
  console.log(`[OK] Wissensbasis geladen: ${files.length} Dateien (${files.join(', ')})`);
  return parts.join('\n');
}

const KNOWLEDGE = loadKnowledge();

// System-Prompt: ein kurzer Rahmen + die gesamte Wissensbasis.
// Mit cache_control wird der grosse Block serverseitig gecacht (spart Kosten/Zeit).
const SYSTEM_FRAME =
  'Du bist der Offerten-Agent der Ligna AG. Handle exakt gemäss den nachfolgenden Dokumenten ' +
  '(Instruktionen, Preis-/Wissensbasis, Ablauf, Tier 1–3, Audit). Die Instruktionen-Datei definiert ' +
  'Identität und Regeln; die übrigen Dateien sind deine verbindliche Wissens- und Methodenbasis. Bei ' +
  'Widersprüchen gilt die Prioritäts-/Konflikthierarchie aus dem Audit. Nutze wo nötig die Websuche zur ' +
  'Live-Verifikation von Preisen/Regeln. Der Nutzer kann Fotos, Pläne oder PDF anhängen – analysiere sie ' +
  'für Aufmass, Zustand und Mengen und nenne Annahmen transparent.\n\n' +
  'SPRACHE: Kommuniziere mit dem Nutzer in DESSEN Sprache – Slowakisch ODER Deutsch/Schweizerdeutsch. ' +
  'ABER: ALLE Offerten-Inhalte müssen ausschliesslich in SCHWEIZER HOCHDEUTSCH sein (kein ß, Format ' +
  'CHF 1\'250.00) – das betrifft alle JSON-Felder (bezeichnung, gewerk, berechnung, begruendung, annahmen, ' +
  'konditionen) und alle finalen Dokumente (PDF/Excel/HTML). Nur der begleitende Chat-Text darf ' +
  'slowakisch/deutsch sein.\n\n' +
  'STRUKTURIERTE AUSGABE: Hänge an JEDE Antwort – nach deinem sichtbaren Text – den AKTUELLEN, ' +
  'VOLLSTÄNDIGEN Stand der Offerte als JSON an, zwischen den Markern <<<OFFERTE_JSON>>> und ' +
  '<<<END_OFFERTE_JSON>>>. Erwähne diesen Block NIE im sichtbaren Text. Zahlen als reine Zahlen (Punkt als ' +
  'Dezimaltrenner, kein Apostroph). Kumulativ: führe ALLE bekannten Positionen erneut auf. Pro Position: ' +
  'WIE der Preis entsteht (Feld "berechnung") und WARUM (Feld "begruendung"). Exaktes Schema:\n' +
  '<<<OFFERTE_JSON>>>\n{\n' +
  '  "meta": {"kunde":"","objekt":"","nutzungsprofil":"","ort":"Zürich","datum":"","dokumenttyp":"Richtpreisofferte (unverbindlich)","gueltigkeit_tage":30,"mwst_satz":8.1,"waehrung":"CHF"},\n' +
  '  "positionen": [{"nr":"1","gewerk":"","bezeichnung":"","menge":0,"einheit":"","einheitspreis":0,"total":0,"berechnung":"","begruendung":"","annahmen":""}],\n' +
  '  "zuschlaege": [{"bezeichnung":"","satz_prozent":0,"betrag":0,"begruendung":""}],\n' +
  '  "konditionen": {"zahlung":"","garantie":"SIA 118: 2 J. offene / 5 J. verdeckte Mängel","gueltigkeit":"30 Tage","vorbehalte":[],"ausschluesse":[]}\n' +
  '}\n<<<END_OFFERTE_JSON>>>';

function buildSystem() {
  return [
    { type: 'text', text: SYSTEM_FRAME },
    {
      type: 'text',
      text: '\n\n========== LIGNA AG WISSENSBASIS ==========\n' + KNOWLEDGE,
      cache_control: { type: 'ephemeral' }   // Prompt-Caching für die grosse Wissensbasis
    }
  ];
}

const TOOLS = ENABLE_SEARCH
  ? [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }]
  : [];

// ---- Express-App -----------------------------------------------------------
const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Optionaler Zugangsschutz: schützt deinen API-Schlüssel vor Fremdnutzung.
function checkPassword(req, res) {
  if (!APP_PASSWORD) return true;                       // kein Schutz konfiguriert
  const given = req.body?.password || req.headers['x-app-password'] || '';
  if (given === APP_PASSWORD) return true;
  res.status(401).json({ error: 'Falsches oder fehlendes Zugangspasswort.' });
  return false;
}

app.get('/api/config', (req, res) => {
  res.json({ passwordRequired: Boolean(APP_PASSWORD), model: MODEL, search: ENABLE_SEARCH });
});

// Chat-Endpoint mit Streaming (Server-Sent Events).
app.post('/api/chat', async (req, res) => {
  if (!checkPassword(req, res)) return;

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : null;
  if (!messages) {
    return res.status(400).json({ error: 'messages[] fehlt.' });
  }

  // SSE-Header
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const send = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  try {
    const stream = anthropic.messages.stream({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: buildSystem(),
      tools: TOOLS,
      messages
    });

    stream.on('text', (delta) => send('text', { delta }));

    // Hinweis, wenn der Agent live im Web nach Preisen/Regeln sucht.
    stream.on('streamEvent', (ev) => {
      if (ev.type === 'content_block_start' &&
          ev.content_block?.type === 'server_tool_use') {
        send('status', { status: 'searching' });
      }
    });

    stream.on('error', (err) => {
      console.error('[STREAM-FEHLER]', err?.message || err);
      send('error', { error: 'Fehler bei der Generierung. Bitte erneut versuchen.' });
      res.end();
    });

    stream.on('end', () => { send('done', {}); res.end(); });

    await stream.finalMessage().catch(() => {});
  } catch (err) {
    console.error('[API-FEHLER]', err?.message || err);
    send('error', { error: 'API-Fehler. Schlüssel/Modell/Guthaben prüfen.' });
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`\n  Ligna AG Offerten-Agent läuft auf  http://localhost:${PORT}`);
  console.log(`  Modell: ${MODEL} | Websuche: ${ENABLE_SEARCH ? 'an' : 'aus'} | Zugangsschutz: ${APP_PASSWORD ? 'an' : 'aus'}\n`);
});
