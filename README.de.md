<div align="center">

<!-- Inline animiertes Hero-Banner, schleift in jedem Markdown-Renderer. -->
<img alt="Omni Converter — ablegen, wählen, umwandeln, behalten" src="assets/hero-anim.svg" width="100%" />

# 🌀 Omni Converter

**Datei ablegen. Umwandeln. Auf dem Gerät behalten.**

Bilder, JSON, CSV, Markdown, Klartext und ZIP-Archive direkt im Browser umwandeln — ohne Upload, ohne Anmeldung, ohne Telemetrie, ohne Server.

<br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)](./test)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E)](./LICENSE)
[![Privacy: kein Upload](https://img.shields.io/badge/Datenschutz-kein%20Upload-0EA5E9)](#datenschutzversprechen)

<br/>

🌐 **Sprachen:** &nbsp;&nbsp; [🇬🇧 English](./README.md) &nbsp;·&nbsp; [🇩🇪 Deutsch](./README.de.md) &nbsp;·&nbsp; [🇮🇷 فارسی](./README.fa.md)

<br/>

[🎬 Live-Demo](#-live-demo) &nbsp;·&nbsp; [🧭 Was ist das?](#-was-ist-omni-converter) &nbsp;·&nbsp; [🧠 Warum es gut ist](#-warum-es-wirklich-gut-ist) &nbsp;·&nbsp; [🚀 Lokal starten](#-so-startest-du-es-lokal)

---

</div>

## 🎬 Live-Demo

> Nimm deine eigenen kurzen Loops auf und lege sie in `assets/` ab — die unten verlinkten Plätze greifen sie automatisch auf. Bis dahin zeigt das eingebettete SVG-Hero oben die Verarbeitungskette. Empfohlene Tools: **Peek** (Linux), **ScreenToGif** (Windows), **Kap** (macOS).

| | |
|:---:|:---|
| <img alt="Drag-and-Drop-Demo" src="assets/demo-drop.gif" width="100%"/> | <img alt="Format-Auswahl-Demo" src="assets/demo-format.gif" width="100%"/> |
| **Drag-and-Drop** · ablegen, einfügen oder `Strg+V` aus der Zwischenablage | **Format wählen** · Kategorie-Chips, Qualitätsregler, smarte Vorschläge |
| <img alt="JSON ⇄ CSV-Demo" src="assets/demo-data.gif" width="100%"/> | <img alt="HEIC → PNG-Demo" src="assets/demo-heic.gif" width="100%"/> |
| **JSON ⇄ CSV** · pretty-print, Zeilen kürzen, Typen erhalten | **HEIC → PNG** · Apples Format über WASM dekodiert, keine Zusatztools |

Mehr Details findest du in [`assets/README.md`](./assets/README.md).

---

## 🧭 Was ist Omni Converter?

Omni Converter ist ein kleiner, kompromissloser, **datenschutzfreundlicher** Datei-Konverter, der in jedem modernen Browser läuft.

Die gesamte Architektur folgt einem einzigen Ziel:

> **Es gibt keinen Server.** Dateien verlassen das Gerät nicht. Es gibt schlicht nichts zu kompromittieren.

- Lege eine Datei mit Endung `.heic`, `.png`, `.webp`, `.jpeg`, `.svg`, `.json`, `.csv`, `.md`, `.txt` oder `.zip` auf der Seite ab.
- Der Browser dekodiert sie (HEIC/HEIF über eine **lazy** geladene WASM-Bibliothek — keine zusätzliche App nötig).
- Der Browser kodiert sie neu (Canvas → PNG/WebP/JPEG, Text-Roundtrips, JSZip für Archive).
- Du klickst auf **Download**. Fertig.

Kein Account, keine Analytics, kein Service Worker, keine externen Schriftarten zur Renderzeit, kein Netzwerk-Roundtrip nach dem initialen Laden der Seite.

```
┌──────────┐   Rohdatei   ┌────────────────────────────────────┐ konvertierte Datei ┌────────┐
│  dein    │ ───────────▶ │  DEIN BROWSER (nur dieses Gerät)   │ ─────────────────▶ │  deine │
│  Gerät   │              │                                    │   blob-URL         │  Platte│
└──────────┘              │  • decode (Canvas / WASM / Text)   │                    └────────┘
                           │  • re-encode (canvas.toBlob / …)  │
                           │  • archive (JSZip — nur ZIP)       │
                           │  • Physik: kein einziger Netzanruf │
                           └────────────────────────────────────┘
```

Die gesamte Client-App wird als ein einziges statisches Bundle ausgeliefert — **kein Backend**. Der HEIC-WASM-Decoder wird beim ersten HEIC-Drop als separater dynamischer Chunk nachgeladen und anschließend aus dem Browser-Cache bedient.

---

## 🧠 Warum es wirklich gut ist

| Anliegen                       | Wie Omni Converter das löst                                                                       |
| ------------------------------ | -------------------------------------------------------------------------------------------------- |
| **Datenschutz**                | Dekodieren und Enkodieren finden vollständig im Browser statt — via `Blob`, `FileReader`, Canvas.  |
| **Apple-Foto-Nutzer:innen**    | HEIC/HEIF (Apples Standard) werden über einen lazy geladenen WASM-Decoder geöffnet — kein App-Download. |
| **Verlustfreie Roundtrips**    | Das Quellformat (z. B. `PNG`) wird als Default-Ziel vorgeschlagen — kein versehentlicher Qualitätsverlust. |
| **Qualitätskontrolle**         | Sobald du `JPEG` oder `WebP` wählst, erscheint ein Qualitätsregler (10–100 %).                     |
| **Tastaturfreundlich**         | `Strg+V` fügt eine Datei aus der Zwischenablage ein. `Strg+Enter` startet die Konvertierung.       |
| **Drag-and-Drop-tauglich**     | Beim Ziehen zeigt die UI „Loslassen, um hinzuzufügen" — auch per Tastatur bedienbar.                |
| **Ehrliche Grenzen**           | Eine Konvertierung in sich selbst (z. B. PNG → PNG) wird mit Banner markiert — keine Pixel-Verluste durch Zufall. |
| **Fortschritt, dem du trauen kannst** | Der Fortschrittsbalken ist **monoton** — er geht nie zurück, auch nicht zwischen HEIC-Sub-Phasen. |
| **Lokale Historie, kein Sync**  | Die letzten **8** Konvertierungen (nur Namen + Größen + Zeiten, nie Inhalte) liegen in `localStorage`. |
| **Auto-Purge**                 | Der History-Schlüssel wird bei `pagehide` gelöscht — Tab zu, Geschichte weg.                      |
| **Keine Add-ons**               | Kein Service Worker, keine Remote-Fonts beim Rendern, keine Analytics, kein Fingerprinting, keine Cookies. |
| **Barrierefreiheit**           | Drop-Zone ist tastaturfokussierbar, jedes Eingabefeld hat ein Label, Tastenkürzel sind in der UI sichtbar. |
| **Build-fähig**                | `npm run build` erzeugt ein `dist/`, das auf jeden statischen Host (oder `file://`) passt — kein Backend. |

Kurz gesagt: der **einzige Ort**, an dem deine Datei-Inhalte jemals existieren, ist der Speicher deines Browser-Tabs und dein Download-Ordner. Punkt.

---

## 🏗️ Architektur auf einen Blick

```mermaid
flowchart LR
    subgraph Browser["Browser (nur dieses Gerät)"]
        UI["React UI<br/><sub>App.tsx · components/*</sub>"]
        Drop["FileDropZone<br/><sub>drop · paste · browse</sub>"]
        Pick["FormatPicker<br/><sub>Kategorien · Ziel · Qualität</sub>"]
        Conv["convert.ts<br/><sub>decode → encode → blob</sub>"]
        Heic["heic2any<br/><sub>WASM-Loader (lazy)</sub>"]
        Zip["JSZip<br/><sub>Archiv-Pipeline</sub>"]
        Hist["utils/history.ts<br/><sub>bei pagehide gelöscht</sub>"]
        UI --> Drop --> Pick --> Conv
        Conv -. HEIC-Eingang .-> Heic
        Conv -. Archiv-Ziel .-> Zip
        UI --> Hist
    end
    subgraph Disk["Dein Download-Ordner"]
        Out["foto.png<br/>report.csv<br/>bundle.zip"]
    end
    Browser -- "blob: URL → Klick → speichern" --> Disk
```

> Es gibt keine rot gestrichelte Box zu zeichnen — denn der **Server** existiert nicht. Die Angriffsfläche ist genau das, was den Speicher deines Browser-Tabs verlässt. Nichts tut das.

---

## 🔐 Wie eine Konvertierung tatsächlich abläuft

```mermaid
sequenceDiagram
    autonumber
    participant U as Du
    participant DZ as FileDropZone
    participant FP as FormatPicker
    participant CB as ConvertButton
    participant C as convert.ts
    participant H as heic2any (WASM)
    participant FS as Dein Dateisystem

    U->>DZ: foto.heic ablegen
    DZ->>DZ: validieren (Größe ≤ 50 MB · Endung bekannt)
    DZ->>C: file = foto.heic
    C->>H: lazy-import heic2any (nur bei .heic)
    H-->>C: PNG-Blob (dekodiert)
    C->>C: image/png → Canvas → canvas.toBlob(Ziel=WebP, q=0.92)
    C-->>CB: Blob + Größe + sicherer Dateiname
    CB->>U: Fortschrittsbalken 0.05 ⟶ 1.0
    U->>FS: Klick auf Download
    FS-->>U: foto.webp gespeichert · Original unverändert
    Note over U,FS: Kein Netzwerk. Kein Log. Keine Metrik. Kein Fingerabdruck.<br/>Nur Bytes.
```

Der einzige ausgehende Traffic ist das initiale Page-Bundle. Danach bleibt jedes Byte im Speicher deines Tabs.

---

## 🚀 So startest du es lokal

Getestet mit **Node 20+**. Jeder Paketmanager, der `package.json` spricht, funktioniert.

```bash
# 1. Repository klonen
git clone https://github.com/SaeedAngiz1/omni-converter.git
cd omni-converter

# 2. Abhängigkeiten installieren (≈ 80 MB)
npm install

# 3. Dev-Server starten auf http://localhost:5173
npm run dev
```

### Qualitäts-Gates

```bash
npm test              # vitest run — komplette Unit- + Komponentensuite
npm run build         # tsc --noEmit + vite build → dist/
npm run preview       # Production-Build lokal ausliefern
```

### Erste Schritte

1. Öffne `http://localhost:5173/`.
2. Klick auf **Sample picker** → wähle „Sample image" (Auto-Ziel: WebP). Beobachte den Fortschrittsbalken.
3. Probiere **JSON → CSV** mit dem Beispiel. Vergleiche die Ausgabe im Editor.
4. Benenne ein beliebiges `.heic` (z. B. ein iPhone-Foto) in `sample.heic` um und lege es ab. Es wird via WASM dekodiert und du kannst es nach PNG/WebP/JPEG re-encoden.
5. Drücke `Strg+V`, nachdem du einen Screenshot kopiert hast — er wird als Datei eingefügt.
6. Schließe den Tab. Öffne ihn erneut — die Historie ist leer, genau so gewollt.

---

## 🛠️ Nach dem Download — fine-tune mit freebuff

Dieses Projekt wurde ursprünglich mit **BoltWizard** gescaffoldet — dem KI-App-Builder, der die App in einer einzigen Session von der Idee zum funktionierenden Prototyp gebracht hat. BoltWizard liefert die Knochen: UI, Typen, grundlegendes Format-Wiring, HEIC-Integration und eine grüne Test-Suite. Aber wie jede browserbasierte KI-Codemaschine läuft sie auf geteilten Servern und ist durch Hardware-Limits eingeschränkt: begrenzte Kontextfenster, GPU-Zeitbudgets und die Unfähigkeit, eine interaktive Debug-Schleife über viele Datei-Edits hinweg am Laufen zu halten. Tiefe State-Machine-Bugs, mehrteilige TypeScript-Fehler oder subtile Codec-Roundtrips, die in Produktion brechen, lassen sich damit nicht zuverlässig jagen.

Das ist genau die Schleife, die BoltWizard bewusst nicht schließt. Um sie zu schließen, empfiehlt dieses README die stärkste dedizierte CLI dafür: **freebuff**.

Nach dem Klonen ist der empfohlene Weg, die App zu debuggen, zu refaktorieren und feinzujustieren:

```bash
# 1. Abhängigkeiten installieren
npm install -g freebuff

# 2. Projektordner im Terminal oder PowerShell öffnen
cd omni-converter

# 3. freebuff-CLI starten
freebuff
```

Der Launcher zeigt beim ersten Lauf ein kleines Menü. Wähle das Modell **`minimax-m3`** — es ist deutlich stärker bei Long-File-/Multi-File-Refactors und beim Beheben von TypeScript-Fehlern mit Generics. freebuff hält deinen Code lokal, zeigt dir vor jeder Anwendung einen Diff und nutzt das stärkste in deinem Plan verfügbare Modell.

Beschreib dann einfach, was du willst. Beispiele:

> **freebuff,** der Fortschrittsbalken fällt manchmal auf 0 zurück, sobald ein HEIC fertig dekodiert ist. Trace `convertImage` in `src/utils/convert.ts` und `resetProgressTracking`, sodass der Balken gleichmäßig über `[0.05 → 1.0]` interpoliert. Ändere die Public API nicht.

> **freebuff,** füge einen `lastReadAt`-Marker ein, damit die Historie Einträge älter als 24 h ausgrauen kann. Ändere nur `src/utils/history.ts` und `HistoryList.tsx`.

> **freebuff,** der JSON → CSV-Writer escapet keine Newlines innerhalb von Anführungszeichen. Trace `jsonToCsv` in `src/utils/csv.ts`, und eine CSV-Reader-Fixture in `test/csv.test.ts` sollte das abdecken.

Führe freebuff immer wieder aus, wenn eine Stelle der App sich rau anfühlt — es ist genau die Schleife, die BoltWizard-artige KI-Builder nicht schließen.

> 💡 Wenn du noch keinen freebuff-Account hast, hol dir einen auf [freebuff.com](https://freebuff.com). Dort stehen auch die CLI-Installationsschritte.

---

## 🧪 Ein Blick auf den Quellcode — Terminal-Demo

```text
$ npm test

 ✓ src/utils/format.test.ts
 ✓ src/utils/csv.test.ts
 ✓ src/utils/convert.test.ts
 ✓ test/components/heic.test.ts
 ✓ test/components/HistoryList.test.tsx
 ✓ test/components/ConvertButton.test.tsx
 ✓ test/components/FormatPicker.test.tsx

Test Files  7 passed (7)
Tests       51 passed (51)
Duration    ~2.1s
```

---

## 🎞️ Animations-Referenz — lege deine GIFs hier ab

Dieses README ist auf vier standardisierte GIF-Plätze und ein eingebettetes animiertes SVG-Hero verdrahtet. Die Plätze referenzieren relative Pfade — sobald du ein GIF in `assets/` ablegst, upgraded es das README mit **null zusätzlichen Doku-Commits**.

| Slot                       | Was du dort ablegst                                                  | Format                |
| -------------------------- | -------------------------------------------------------------------- | --------------------- |
| `assets/hero-anim.svg`     | Oberes Banner — schleifendes SVG der Pipeline. **Schon enthalten.** | SVG mit `<animate>`   |
| `assets/demo-drop.gif`     | Drag-and-Drop einer Datei in die Drop-Zone.                          | GIF/WebP ≤ 1,5 MB     |
| `assets/demo-format.gif`   | Format-Picker öffnen, Kategorie wählen, Qualitätsregler schieben.    | GIF/WebP ≤ 1,5 MB     |
| `assets/demo-data.gif`     | JSON-Bundle zu CSV (oder umgekehrt).                                 | GIF/WebP ≤ 1,5 MB     |
| `assets/demo-heic.gif`     | HEIC ablegen, WASM-Dekodierung starten, dann nach PNG konvertieren.  | GIF/WebP ≤ 1,5 MB     |

Vollständiger Slot-Guide in [`assets/README.md`](./assets/README.md).

---

## 🛡️ Sicherheitsmodell — worauf wir uns nicht berufen

Ehrliche Grenzen, damit du weißt, was du oben drauf legen willst:

- ❌ **"Ende-zu-Ende-verschlüsselt."** — Es gibt keine zweite Partei. Es gibt keinen Netzwerk-Kanal, der lecken könnte. Es gibt aber auch kein zweites Gerät zum Teilen.
- ❌ **"Funktioniert nach dem ersten Laden komplett offline."** — Der WASM-HEIC-Decoder wird **lazy** beim ersten HEIC-Drop nachgeladen. Danach liefert dein HTTP-Cache. Für garantiert zero-network: vorher bündeln.
- ❌ **"Universell."** — Wir decken die Formate ab, die Entwickler:innen und Creator tatsächlich nutzen. RAW-Kamera-Formate (`.cr2`, `.dng`, `.arw`), PostScript, PDF, Office-Dokumente, andere Archive als ZIP — out of scope.
- ❌ **"Verlustfrei für HEIC."** — HEIC wird über einen Community-WASM-Build dekodiert. Verlustfreie Varianten können gelegentlich verlustbehaftet decodieren. Wir sagen es dir in der UI.
- ❌ **"Mobile-Kamera-HEIC mit Depth-Maps / Live-Fotos."** — Wir dekodieren das Standbild. Depth- und Motion-Layer werden verworfen.

Ehrliche Grenzen. Zukünftige Arbeit kann sie schließen — wir tun nicht so, als wäre das schon erledigt.

---

## 🤝 Mitwirken

PRs sind willkommen. Empfohlener Flow:

```bash
git checkout -b feat/dein-feature
# … deine Änderung …
npm test              # vitest muss grün bleiben
npm run build         # der Build muss grün bleiben
git commit -m "feat: dein Feature"
git push origin feat/dein-feature
```

Für neue Format-Unterstützung öffne bitte zuerst ein Issue, damit wir über MIME-Types und Edge-Cases diskutieren können, bevor der Diff lang wird.

Für Feintuning bevorzugt **freebuff mit dem `minimax-m3` Modell** (siehe [oben](#-nach-dem-download--fine-tune-mit-freebuff)) — es hinterlässt ein nachvollziehbares Session-Log jedes Refactors.

---

## 📄 Lizenz

MIT — © Mohammad Saeed Angiz.

> **Die Urheber-Nennung (Mohammad Saeed Angiz) ist Absicht** und bleibt in der App-UI, den Meta-Tags, schema.org JSON-LD und der „Über"-Oberfläche gemäß Brand-Spec. Es ist kein „geleakter Personenbezug" — es ist dein Autoren-Badge. Streiche nur, was sich für dich beim Forken falsch anfühlt.

---

<div align="center">

**Built with ❤️ by Mohammad Saeed Angiz** · **Geskafoldet mit** BoltWizard · **Feinjustiert mit** freebuff (`minimax-m3`) · **Verschlüsselt durch** den einzigen sicheren Ort — deinen eigenen Browser.

</div>
