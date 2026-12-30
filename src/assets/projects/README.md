# Project previews

Screenshots are stored locally as resized WebP images. Astro generates responsive variants during the build.

Each project's `preview` and `previewAlt` supply the detail-page image and the default card preview. Use an optional `cardPreview` object with `image` and `alt` to give the card its own illustration while retaining the original screenshot on the detail page.

The 16:10 illustrations for the IntelliJ IDEA widget, GeoQuest, Airwaves, Neon Crystal Collector, 2048, Solitaire, Minesweeper, Metronome, KaossEffect, LoFi, Frex, Stemr, Window Resizer, and Plasma follow the existing Ketris style: dark gradient, project title, monospace subtitle, and geometric artwork. Regenerate them with:

```sh
node scripts/generate-project-previews.mjs
```

The project and talk generators share their canvas, typography, and colors through `scripts/lib/preview-artwork.mjs`.

| Asset | Original image |
| --- | --- |
| `intellij-interactive-widget.webp` | [Widget screenshot](https://github.com/antonarhipov/intellij-interactive-widget/blob/main/docs/screenshots/agent-sessions.png) |
| `geoquest.webp` | [GeoQuest public English preview](https://geomillionaire-quiz.fly.dev/og-en.png) |
| `airwaves.webp` | [Airwaves Studio screenshot](https://github.com/antonarhipov/airwaves/blob/main/docs/images/preview-studio-amber.png) |
| `neon-crystal-game.webp` | [Desktop gameplay screenshot](https://github.com/antonarhipov/neon-crystal-game/blob/main/neon-crystal-screenshot.png) |
| `metronome.webp` | [Metronome screenshot](https://github.com/antonarhipov/metronome/blob/main/metronome.png) |
| `2048.webp` | [2048 screenshot](https://github.com/antonarhipov/2048/blob/main/img/2048.png) |
| `compose-solitaire.webp` | [Solitaire screenshot](https://github.com/antonarhipov/compose-solitaire/blob/main/screenshots/solitaire.png) |
| `minesweeper-with-compose.webp` | [Minesweeper screenshot](https://github.com/antonarhipov/minesweeper-with-compose/blob/main/screenshots/minesweeper1.png) |
| `kaoss-effect.webp` | [KaossEffect screenshot](https://github.com/antonarhipov/KaossEffect/blob/main/images/kaosseffect1.png) |
| `lofi.webp` | [Lo-Fi Beat Maker screenshot](https://github.com/antonarhipov/lofi/blob/main/lofi.png) |
| `frex.webp` | [Frex screenshot](https://github.com/antonarhipov/frex/blob/main/docs/screenshot.png) |
| `window-resizer.webp` | [Window Resizer screenshot](https://github.com/antonarhipov/window-resizer/blob/main/window-resizer.png) |
| `stemr.webp` | [Stemr mixer screenshot](https://github.com/antonarhipov/stemr/blob/main/docs/screenshots/mixer.png) |
| `plasma.webp` | [Plasma website](https://antonarhipov.com/plasma/), screenshot of the home page |

All SVG previews are illustrations rather than application screenshots. `ketris.svg` is the original game-board illustration. `minispec.svg` is a wordmark illustration based on [minispec.dev](https://minispec.dev/).
