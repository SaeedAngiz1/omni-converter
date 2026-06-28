# 📁 `assets/` — README drop-slots

The README at the project root is wired to four standardised GIF slots and one
inline-animated SVG hero. Drop your own recordings in here and they will appear
on the README without any extra edits.

| Slot                          | What to put there                                     | Format                | Recommended size |
| ----------------------------- | ----------------------------------------------------- | --------------------- | ---------------- |
| `assets/hero-anim.svg`        | Top banner — a looping SVG that shows the pipeline    | SVG with `<animate>`  | ≤ 30 KB          |
| `assets/demo-drop.gif`        | Drag a file onto the drop-zone                        | GIF or WebP loop      | ≤ 1.5 MB         |
| `assets/demo-format.gif`      | Open the format picker, choose a category, slide quality | GIF or WebP loop   | ≤ 1.5 MB         |
| `assets/demo-data.gif`        | Convert JSON → CSV (or CSV → JSON)                    | GIF or WebP loop      | ≤ 1.5 MB         |
| `assets/demo-heic.gif`        | Drop a HEIC, watch it decode and convert to PNG       | GIF or WebP loop      | ≤ 1.5 MB         |

## Recommended capture tools

| OS      | Tool                       | Notes                                                  |
| ------- | -------------------------- | ------------------------------------------------------ |
| Linux   | [Peek](https://github.com/phw/peek) | Lightweight, exports GIF/APNG directly           |
| Windows | [ScreenToGif](https://www.screentogif.com/) | Editor + recorder — trim before exporting    |
| macOS   | [Kap](https://getkap.co/)  | Native, exports GIF/MP4                                 |
| Any     | [LICEcap](https://www.iceberg-flame.com/licecap/) | Cross-platform, single-window capture         |

## Why we use SVG for the hero

- Lossless at any resolution (renders crisp on Retina and GitHub mobile)
- Loops without bandwidth cost
- Animates on every renderer that GitHub uses — no JavaScript, no autoplay warnings
- Easy to edit with any text editor — no After Effects required

## Quick recipe: drop → push

```bash
# 1. record your four short loops into the slots above
# 2. confirm:
git add assets/
git status                # ← should ONLY show the assets you added
git commit -m "docs: add demo recordings"
git push
```

That's it — the README refreshes on GitHub within a minute.
