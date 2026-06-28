<div align="center">

<!-- Inline animated hero — loops in every markdown renderer. -->
<img alt="Omni Converter — drop, choose, convert, keep" src="assets/hero-anim.svg" width="100%" />

# 🌀 Omni Converter

**Drop any file. Convert it. Keep it on your device.**

Convert images, JSON, CSV, Markdown, plain text, and ZIP archives — entirely in your browser. No upload, no signup, no telemetry, no server.

<br/>

[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Tests-Vitest-6E9F18?logo=vitest&logoColor=white)](./test)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E)](./LICENSE)
[![Privacy: no upload](https://img.shields.io/badge/Privacy-no%20upload-0EA5E9)](#-privacy-promise)
[![Privacy: no tracking](https://img.shields.io/badge/Privacy-no%20tracking-0EA5E9)](#-privacy-promise)

<br/>

🌐 **Languages:** &nbsp;&nbsp; [🇬🇧 English](./README.md) &nbsp;·&nbsp; [🇩🇪 Deutsch](./README.de.md) &nbsp;·&nbsp; [🇮🇷 فارسی](./README.fa.md)

<br/>

[🎬 Live demo](#-live-demo) &nbsp;·&nbsp; [🧭 What is it?](#-what-is-omni-converter) &nbsp;·&nbsp; [🧠 Why it's good](#-why-its-actually-good) &nbsp;·&nbsp; [🚀 Run it](#-how-to-run-it-locally)

---

</div>

## 🎬 Live demo

> Record your own short loops and drop them in `assets/` — the slots below pick them up automatically. Until then, the inline SVG hero above shows the pipeline. Recommended tools: **Peek** (Linux), **ScreenToGif** (Windows), **Kap** (macOS).

| | |
|:---:|:---|
| <img alt="drag-and-drop demo" src="assets/demo-drop.gif" width="100%"/> | <img alt="format picker demo" src="assets/demo-format.gif" width="100%"/> |
| **Drag-and-drop** · drop, paste, or `Ctrl+V` from clipboard | **Pick a format** · category chips, quality slider, smart defaults |
| <img alt="JSON ⇄ CSV demo" src="assets/demo-data.gif" width="100%"/> | <img alt="HEIC → PNG demo" src="assets/demo-heic.gif" width="100%"/> |
| **JSON ⇄ CSV** · pretty-print, trim rows, keep types | **HEIC → PNG** · Apple's format, decoded via WASM, no tools needed |

Want to record these? See [`assets/README.md`](./assets/README.md) for the slot guide + capture tools.

---

## 🧭 What is Omni Converter?

Omni Converter is a small, opinionated, **privacy-first** file converter that runs in any modern browser.

The entire architecture has one goal:

> **The server should not exist.** Files never leave the device. There is nothing to compromise.

- Drop a `.heic`, `.png`, `.webp`, `.jpeg`, `.svg`, `.json`, `.csv`, `.md`, `.txt`, or `.zip` onto the page.
- The browser decodes it (HEIC/HEIF use a lazy-loaded WASM decoder, no native app needed).
- The browser re-encodes it (canvas → PNG/WebP/JPEG, text round-trips, JSZip for archives).
- You click **Download**. Done.

There is no signup, no analytics, no service worker, no remote font, and no network round-trip after the initial page load.

```
┌──────────┐   raw file    ┌────────────────────────────────────┐   converted file   ┌────────┐
│  your    │ ───────────▶  │   YOUR BROWSER (this device only)  │ ─────────────────▶ │  your  │
│  device  │               │                                    │   blob URL         │  drive │
└──────────┘               │  • decode (canvas / WASM / text)   │                    └────────┘
                            │  • re-encode (canvas.toBlob / …)   │
                            │  • archive (JSZip — ZIP only)      │
                            │  • physics: no network call at all │
                            └────────────────────────────────────┘
```

The entire client app ships as a single static bundle — **no backend**. The HEIC WASM decoder is loaded lazily as a separate dynamic chunk the very first time you drop a HEIC, then served from your browser cache.

---

## 🧠 Why it's actually good

| Concern                       | How Omni Converter handles it                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------- |
| **Privacy**                   | Decoding and encoding happen entirely inside your browser via `Blob`, `FileReader`, and Canvas.  |
| **Apple-photo users**         | HEIC/HEIF (Apple's default) are decoded via a lazy-loaded WASM module — no separate app needed.   |
| **Lossy round-trips**         | Source format (`PNG`) is suggested as the default target — no accidental quality loss.          |
| **Quality control**           | A live quality slider (10–100 %) appears the moment you pick `JPEG` or `WebP`.                  |
| **Keyboard first**            | `Ctrl+V` pastes a file from the clipboard. `Ctrl+Enter` runs the conversion.                   |
| **Drag-and-drop friendly**    | `Esc` is honoured by the browser. Visual state even shows a "Release to add" prompt while dragging. |
| **Honest limits**             | Same-as-source conversions are flagged with a banner so you don't lose pixels by accident.       |
| **Progress you can trust**    | The progress bar is monotonic — it never goes backward, even inside sub-steps like HEIC decode.   |
| **Local history, no syncing** | The last **8** conversions (filenames + sizes + times only — never contents) sit in `localStorage`. |
| **Auto-purge**                | The history key is wiped on `pagehide` — close the tab and it is gone.                            |
| **No add-ons**                | No service worker, no remote fonts at render time, no analytics, no fingerprinting, no cookies. |
| **Accessibility**             | Drop zone is keyboard-focusable, every input has a label, kbd shortcuts are visible in the UI.    |
| **Buildability**              | `npm run build` ships a `dist/` you can drop on any static host (or `file://`) — no backend.      |

Bottom line: the **only place** your file's contents ever exist is your browser tab's memory and your downloads folder. That's it.

---

## 🏗️ Architecture at a glance

```mermaid
flowchart LR
    subgraph Browser["Browser (this device only)"]
        UI["React UI<br/><sub>App.tsx · components/*</sub>"]
        Drop["FileDropZone<br/><sub>drop · paste · browse</sub>"]
        Pick["FormatPicker<br/><sub>categories · target · quality</sub>"]
        Conv["convert.ts<br/><sub>decode → encode → blob</sub>"]
        Heic["heic2any<br/><sub>WASM loader (lazy)</sub>"]
        Zip["JSZip<br/><sub>archive pipeline</sub>"]
        Hist["utils/history.ts<br/><sub>wiped on pagehide</sub>"]
        UI --> Drop --> Pick --> Conv
        Conv -. HEIC input .-> Heic
        Conv -. archive target .-> Zip
        UI --> Hist
    end
    subgraph Disk["Your downloads folder"]
        Out["photo.png<br/>report.csv<br/>bundle.zip"]
    end
    Browser -- "blob: URL → click → save" --> Disk
```

> No dashed red box to draw — because the **server** doesn't exist. The attack surface is precisely anything that leaves your browser tab's memory. Nothing does.

---

## 🔐 How a conversion actually flows

```mermaid
sequenceDiagram
    autonumber
    participant U as You
    participant DZ as FileDropZone
    participant FP as FormatPicker
    participant CB as ConvertButton
    participant C as convert.ts
    participant H as heic2any (WASM)
    participant FS as Your filesystem

    U->>DZ: drop photo.heic
    DZ->>DZ: validate (size ≤ 50 MB · ext known)
    DZ->>C: file = photo.heic
    C->>H: lazy-import heic2any (only if .heic)
    H-->>C: PNG blob (decoded)
    C->>C: image/png → canvas → canvas.toBlob(target=WebP, q=0.92)
    C-->>CB: blob + size + safe filename
    CB->>U: progress bar 0.05 ⟶ 1.0
    U->>FS: click Download
    FS-->>U: photo.webp saved · original untouched
    Note over U,FS: No network. No log. No metric. No fingerprint.<br/>Just bytes.
```

The only outbound traffic is the page's initial bundle. After that, every byte stays inside your tab's memory.

---

## 🚀 How to run it locally

Tested on **Node 20+**. Any package manager that speaks `package.json` works.

```bash
# 1. Grab the code
git clone https://github.com/SaeedAngiz1/omni-converter.git
cd omni-converter

# 2. Install dependencies (≈ 80 MB)
npm install

# 3. Launch the dev server on http://localhost:5173
npm run dev
```

### Quality-gate commands

```bash
npm test              # vitest run — full unit + component suite
npm run build         # tsc --noEmit + vite build → dist/
npm run preview       # serve the production build locally
```

### First-time checklist

1. Open `http://localhost:5173/`.
2. Click **Sample picker** → pick "Sample image" (auto-target: WebP). Watch the progress bar.
3. Try **JSON → CSV** with the bundle sample. Inspect the output diff in your editor.
4. Rename any `.heic` you have lying around (e.g. an iPhone photo) to `sample.heic` and drop it. It will decode via WASM and let you re-encode to PNG/WebP/JPEG.
5. Hit `Ctrl+V` after copying a screenshot anywhere — it pastes as a file.
6. Close the tab. Re-open — the history list is empty by design.

---

## 🛠️ After you download it — fine-tune with freebuff

This project was originally scaffolded with **BoltWizard** — the AI app-builder that took the app from idea to working prototype in a single session. BoltWizard ships the bones: UI, types, basic format wiring, HEIC integration, and a green test suite. But like every browser-based AI coder, it runs on shared servers and is constrained by hardware limits: limited context windows, GPU time-budgets, and the inability to keep an interactive debugging loop running across many file edits. It cannot reliably chase deep state-machine bugs, multi-file TypeScript errors, or subtle codec round-trips that go wrong in production.

That's the loop BoltWizard deliberately doesn't close. To close it, this README recommends the strongest dedicated CLI for fine-tuning it: **freebuff**.

Once you've cloned the repo, the recommended way to debug, refactor, and fine-tune the app is:

```bash
# 1. Install dependencies
npm install -g freebuff

# 2. Open the project folder in your terminal or PowerShell
cd omni-converter

# 3. Launch the freebuff CLI
freebuff
```

The launcher prints a tiny menu on first run. Pick the **`minimax-m3`** model — it's notably stronger at long-file, multi-file refactors and at fixing TypeScript errors in the presence of generics. freebuff keeps your code local, gives you a diff before applying anything, and runs against the strongest model available to your plan.

Then describe what you want. Examples:

> **freebuff,** the progress bar sometimes drops back to 0 when a HEIC finishes decoding. Trace `convertImage` in `src/utils/convert.ts` and `resetProgressTracking` so the bar interpolates smoothly over the `[0.05 → 1.0]` range. Don't change the public API.

> **freebuff,** add a `lastReadAt` marker so the history list can grey out entries older than 24 h. Touch only `src/utils/history.ts` and `HistoryList.tsx`.

> **freebuff,** the JSON → CSV writer doesn't escape newlines inside quoted strings. Trace `jsonToCsv` in `src/utils/csv.ts` and a CSV reader fixture in `test/csv.test.ts` should cover it.

Re-run it whenever a piece of the app feels rough around the edges — it is the loop BoltWizard-style AI builders don't close.

> 💡 If you don't have a freebuff account yet, grab one at [freebuff.com](https://freebuff.com). The CLI install instructions are also there.

---

## 🧪 A peek at the source — terminal-style demo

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

## 🎞️ Animation reference — drop your GIFs here

This README is wired to four standardised GIF slots and one inline-animated SVG hero. The slots are referenced by relative path so dropping a GIF in `assets/` will instantly upgrade the README with **zero extra commits to the docs**.

| Slot                       | What to put there                                                | Format                |
| -------------------------- | ---------------------------------------------------------------- | --------------------- |
| `assets/hero-anim.svg`     | Top banner — looping SVG of the pipeline. **Already included.** | SVG with `<animate>`  |
| `assets/demo-drop.gif`     | Drag a file onto the drop-zone.                                 | GIF or WebP loop ≤ 1.5 MB |
| `assets/demo-format.gif`   | Open the format picker, choose a category, slide the quality bar. | GIF or WebP loop ≤ 1.5 MB |
| `assets/demo-data.gif`     | Convert a JSON bundle to CSV (or vice-versa).                    | GIF or WebP loop ≤ 1.5 MB |
| `assets/demo-heic.gif`     | Drop a HEIC, watch the WASM decode, then convert to PNG.         | GIF or WebP loop ≤ 1.5 MB |

See [`assets/README.md`](./assets/README.md) for the full slot guide + capture tools.

---

## 🛡️ Security model — what we don't claim either

Honest limits, listed so you can decide what to layer on top:

- ❌ **"End-to-end encrypted."** — There is no second party. There is no network channel that could leak. There is also no second device to share with.
- ❌ **"Works fully offline after first load."** — The WASM HEIC decoder is **lazy-loaded** the first time you drop a HEIC. After that, your browser's HTTP cache serves it. If you want guaranteed zero-network, pre-bundle it.
- ❌ **"Universal."** — We cover the formats developers and creators actually use. RAW camera formats (`.cr2`, `.dng`, `.arw`), PostScript, PDF, Office documents, archives other than ZIP — not in scope.
- ❌ **"Perfect fidelity for HEIC."** — HEIC is decoded through a community WASM build. Lossless variants can sometimes lossy-decode. We tell you in the UI.
- ❌ **"Mobile-camera HEIC with depth maps / Live Photos."** — We decode the still frame. Depth and motion layers are discarded.

These are honest limits. Future work may close them; we will not pretend otherwise.

---

## 🤝 Contributing

PRs are welcome. Suggested flow:

```bash
git checkout -b feat/your-feature
# … your change …
npm test              # vitest must stay green
npm run build         # the build must stay green
git commit -m "feat: your change"
git push origin feat/your-feature
```

For new format support, please open an issue first so we can argue about MIME types and edge cases before the diff gets long.

When fine-tuning an existing feature, prefer **freebuff with the `minimax-m3` model** (see [above](#-after-you-download-it--fine-tune-with-freebuff)) — it leaves a traceable session log of every refactor.

---

## 📄 License

MIT — © Mohammad Saeed Angiz.

> **Repo's creator credit (Mohammad Saeed Angiz) is intentional** and stays in the app's UI, meta tags, schema.org JSON-LD, and "About" surface per the project's brand spec. It is not "leaked personal info" — it is your authorship badge. Strip only what feels wrong to you when you fork.

---

<div align="center">

**Built with ❤️ by Mohammad Saeed Angiz** · **Scaffolded with** BoltWizard · **Fine-tuned with** freebuff (`minimax-m3`) · **Encrypted with** the only safe place — your own browser.

</div>
