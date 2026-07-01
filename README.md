# Ligna AG – Offerten-Agent (webová aplikácia)

Kompletný, nasaditeľný AI agent na tvorbu švajčiarskych cenových ponúk (Offerten).
Beží na **Anthropic API**, má v sebe zabudovaných **7 dokumentov Ligna AG** (inštrukcie,
ceny, postup, Tier 1–3, audit) a vie **živé vyhľadávanie cien** na webe. Ostatní používatelia
ho používajú cez **webovú adresu** — tvoj API kľúč zostáva bezpečne len na serveri.

## Funkcie
- 💬 Chat s agentom (streamovanie), komunikácia **po slovensky alebo nemecky**
- 🇨🇭 Všetky výstupy a obsah ponuky **výhradne v švajčiarskej Hochdeutsch**
- 📋 **Trvalý prehľad ponuky** pod chatom, ktorý sa **postupne plní položkami** (klik = „ako & prečo")
- ⬇︎ Export **PDF (zákazník)**, **HTML (zákazník)** a **Excel (interný s vysvetlením cien)**
- 📎 **Vkladanie súborov** (fotky, pôdorysy, PDF) na analýzu
- 💾 **Automatická záloha po každom kroku** (localStorage) — po zatvorení pokračuješ, kde si skončil
- ↩︎ **Krok späť (undo)**
- 🔎 Živé vyhľadávanie cien/predpisov · 🔒 voliteľná ochrana **heslom**

---

## ⚠️ BEZPEČNOSŤ API KĽÚČA — čítaj ako prvé

- Kľúč sa zadáva **iba** do súboru `.env` ako `ANTHROPIC_API_KEY` (resp. do premenných
  prostredia u hostingu). **Nikdy** ho nedávaj do kódu, do frontendu, do gitu ani nikomu cez chat.
- `.env` je v `.gitignore` — necommituj ho.
- Kľúč **nikdy neopúšťa server**. Prehliadač používateľa komunikuje len s tvojím serverom;
  server volá Anthropic API. Používateľ kľúč nevidí.
- **Dôrazne nastav `APP_PASSWORD`** (prístupové heslo). Inak by ktokoľvek, kto pozná URL,
  míňal tvoj API kredit.

---

## 1. Predpoklady

- **Node.js 18+** (`node -v`).
- **Anthropic API kľúč** z `console.anthropic.com` (s dobíjacím kreditom).
- Priečinok s touto aplikáciou (vrátane `knowledge/` so 7 dokumentmi — už je súčasťou balíka).

---

## 2. Lokálne spustenie (test na tvojom počítači)

```bash
# 1) Inštalácia závislostí
npm install

# 2) Konfigurácia
cp .env.example .env
#   …a v .env vyplň ANTHROPIC_API_KEY a (odporúčane) APP_PASSWORD

# 3) Štart
npm start
```

Otvor v prehliadači **http://localhost:3000**. Hotovo.

---

## 3. Ako ho sprístupniť ostatným používateľom (nasadenie online)

Cieľ: appka beží na serveri 24/7, ľudia k nej pristupujú cez URL, kľúč drží server.

### Možnosť A — Hosting jedným klikom (najjednoduchšie)
Služby ako **Render**, **Railway** alebo **Fly.io** vedia spustiť Node aplikáciu z gitu:
1. Nahraj priečinok do svojho Git repozitára (bez `.env` a `node_modules`).
2. Vytvor novú „Web Service" z repozitára.
3. **Build command:** `npm install` · **Start command:** `npm start`.
4. V nastaveniach služby pridaj **Environment Variables**:
   - `ANTHROPIC_API_KEY` = tvoj kľúč
   - `APP_PASSWORD` = zvolené heslo pre používateľov
   - (voliteľne `MODEL`, `MAX_TOKENS`, `ENABLE_WEB_SEARCH`)
5. Deploy → dostaneš verejnú URL. Tú + heslo rozdáš používateľom.

### Možnosť B — Vlastný server / VPS
1. Skopíruj priečinok na server, `npm install`.
2. Nastav premenné prostredia (alebo `.env`).
3. Spusti cez správcu procesov, napr. **pm2**:
   ```bash
   npm install -g pm2
   pm2 start server.js --name ligna-agent
   pm2 save
   ```
4. Pred aplikáciu daj reverznú proxy (nginx) s HTTPS (napr. Let's Encrypt).

### Prístup používateľov
- Pošleš im **URL + prístupové heslo** (`APP_PASSWORD`).
- Otvoria stránku, zadajú heslo, a používajú agenta. Žiadna inštalácia na ich strane.

---

## 4. Konfigurácia (premenné prostredia)

| Premenná | Default | Popis |
|---|---|---|
| `ANTHROPIC_API_KEY` | — | **Povinné.** Tvoj API kľúč. |
| `APP_PASSWORD` | (prázdne) | Prístupové heslo. Prázdne = bez ochrany (len lokálne!). |
| `MODEL` | `claude-sonnet-4-6` | Model. Alternatívy napr. `claude-opus-4-8` (silnejší, drahší), `claude-haiku-4-5-20251001` (rýchly, lacný). |
| `MAX_TOKENS` | `4096` | Max. dĺžka odpovede. |
| `PORT` | `3000` | Port servera. |
| `ENABLE_WEB_SEARCH` | `true` | Živé vyhľadávanie cien/predpisov. `false` = vypnuté (lacnejšie). |

---

## 5. Ako to funguje (architektúra)

```
Používateľ (prehliadač)  →  TVOJ SERVER (server.js)  →  Anthropic API
   chat UI                   - drží API kľúč (env)        - model + websearch
   (public/)                 - načíta 7 dokumentov
                             - prompt caching
                             - voliteľné heslo
```

- Pri štarte sa všetkých 7 `.md` z `knowledge/` načíta do **systémového promptu** (s
  **prompt cachingom** — šetrí náklady aj čas pri opakovaných dopytoch).
- Odpovede sa **streamujú** (píšu sa naživo).
- Keď agent overuje ceny naživo, hore sa zobrazí „🔍 Live-Preisrecherche".

---

## 6. Kontrola nákladov (dôležité)

- **Vždy nastav `APP_PASSWORD`** — zabráni cudziemu míňaniu kreditu.
- Na `console.anthropic.com` si nastav **limit útrat (usage limit)** a sleduj spotrebu.
- Lacnejšia prevádzka: `MODEL=claude-haiku-4-5-20251001` a/alebo `ENABLE_WEB_SEARCH=false`.
- Web search a dlhé konverzácie zvyšujú spotrebu tokenov.

---

## 7. Aktualizácia znalostí agenta

Agent číta dokumenty z priečinka **`knowledge/`**. Keď chceš zmeniť ceny, sadzby alebo
pravidlá:
1. Uprav príslušný `.md` súbor v `knowledge/` (napr. `02_Preis-und-Wissensbasis.md`).
2. Reštartuj server (`pm2 restart ligna-agent`, resp. nový deploy).

> Poradie načítania je podľa názvu súboru (preto prefixy `01_…`, `02_…`). `01_Instruktionen.md`
> je „mozog" (identita a pravidlá), zvyšok je znalostná/metodická báza.

---

## 8. Riešenie problémov

| Problém | Riešenie |
|---|---|
| `ANTHROPIC_API_KEY ist nicht gesetzt` | Chýba kľúč v `.env` / premenných prostredia. |
| 401 / „Falsches Passwort" | Zadané heslo ≠ `APP_PASSWORD`. Reload a zadaj správne. |
| „API-Fehler" v chate | Skontroluj platnosť kľúča, kredit na účte a názov modelu. |
| Web search nefunguje | Daj `ENABLE_WEB_SEARCH=false`, alebo over, či máš nástroj na účte povolený. |
| Appka beží, ale ceny pôsobia staro | To je vlastnosť: agent dáva Richtwerte; nechaj ho overiť naživo a aktualizuj `knowledge/`. |

---

## 9. Právne / prevádzkové poznámky

- Výstup sú **Richtwerte / nezáväzná Richtpreisofferta**, kým nie je obhliadka a zameranie
  (švajčiarsky OR: *Offerte* je záväzná, *KV* nie). Doplň reálne firemné údaje Ligna AG
  do `knowledge/01_Instruktionen.md` (§0), inak je výstup bez platných identifikátorov.
- Spracúvané údaje zákazníkov drž dôverne (revDSG).
- Ceny/normy v dokumentoch sú orientačné a treba ich pravidelne overovať.

---

### Štruktúra balíka
```
ligna-agent/
├─ server.js            # backend (drží API kľúč, volá API)
├─ package.json
├─ .env.example         # vzor konfigurácie (skopíruj na .env)
├─ .gitignore
├─ knowledge/           # 7 dokumentov agenta (.md) – „mozog" + znalosti
│  ├─ 01_Instruktionen.md
│  ├─ 02_Preis-und-Wissensbasis.md
│  ├─ 03_Offerten-Ablauf.md
│  ├─ 04_Tier1.md
│  ├─ 05_Tier2.md
│  ├─ 06_Tier3.md
│  └─ 07_Audit-Master.md
└─ public/              # frontend (chat)
   ├─ index.html
   ├─ styles.css
   └─ app.js
```
