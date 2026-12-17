# SnapStory

SnapStory is a web-based photobooth for a touchscreen kiosk. React + TypeScript + Vite + Tailwind CSS + react-konva + Zustand.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run lint
```

Use Chrome or Edge. The camera needs a secure page: `localhost` works, a plain `http://<ip>` address does not.
On Windows with an iPhone: start Camo Studio first, then pick the Camo camera on the Camera Setup page.

## Flow

Welcome → Camera Setup → Photo Capture → Photo Editor → Final Preview → Export (PNG, 300 DPI).

## Where things live

| Path | What |
|---|---|
| `src/data/frames.ts` | Frame designs (add an entry to add a frame) |
| `src/data/layouts.ts` | Photo slot layouts per paper size and photo count |
| `src/data/papers.ts` | Paper sizes (2×6 = 600×1800 px, 4×6 = 1200×1800 px) |
| `src/data/filters.ts` | Filter presets and slider ranges |
| `src/assets/stickers/<category>/*.svg` | Stickers: drop in an SVG with a `viewBox` and it appears in the panel |
| `src/lib/fonts.ts` | Bundled fonts (local, via @fontsource) |
| `src/lib/filterPipeline.ts` | Pixel filters (shared by preview and export) |
| `src/lib/exportPng.tsx` | Off-screen full-resolution export |
| `src/store/` | Zustand stores: app navigation, camera session, editor (with undo/redo) |

## Notes

- Captured photos are never modified; filters and crops are applied to copies.
- Filters are per photo: in the editor's Filters tab, pick "All" or one photo (or tap a photo on the strip), then choose a preset and sliders. "Use this look on all photos" copies one photo's filter to the rest.
- Undo/redo covers design, stickers, text and filters. Typing and slider drags merge into one step.
- Not implemented on purpose: QRIS payment and real printing.
