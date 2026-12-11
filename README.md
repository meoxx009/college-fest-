# ORIENTAL × IIT (BHU) KASHIYATRA ’27 — Live LED Wall Studio

Offline-ready 1920×1080 dual-window live LED-wall visual studio for **MR. & MISS ORIENTAL · FASHION SHOW · SEASON 2** (Oriental Institute of Science & Technology, Bhopal — Department of AIML, in association with IIT (BHU) KashiYatra ’27).

## Structure

- `index.html` — Operator Studio control console and 16:9 / 18:9 stage preview
- `output.html` — Clean 1920×1080 LED display output window (zero controls or overlays)
- `styles.css` — Operator dock and responsive layout styling
- `js/state.js` — 7-phase / 21-scene state model and palette tokens
- `js/bundled-assets.js` — Origin-clean inline PNG asset for offline `file://` & canvas recording compatibility
- `js/motifs.js` — Typography, textures, living textile ribbons, mandalas, and celebration particle engine
- `js/scenes.js` — Scene renderers across Phases 1–7
- `js/studio.js` — Operator controls, cross-window sync bridge, guest/award management, and WebM recording
- `js/output.js` — Clean LED output receiver and timer/asset sync
- `assets/fonts/` — Locally bundled fonts (`fonts.css` + `.woff2` files, zero external CDN dependencies)
- `assets/logos/` — Logo assets
- `Launch Studio (Offline).bat` — One-click Windows offline launcher

## Running Offline

- Double-click **`Launch Studio (Offline).bat`** (starts a local HTTP server if Python is installed, or opens `index.html` directly), **or**
- Serve the directory locally (for example, `python -m http.server 8765`) and open `http://localhost:8765/index.html`, then click **OPEN LED OUTPUT** to launch `output.html` on the extended LED display.
