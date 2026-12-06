# Background motion

All pages share a transparent Canvas 2D background. Home, Blog, Talks, Projects, Music, and Art use soft blue, lavender, amber, violet, teal, and rose colors with gently drifting particle paths. Detail pages inherit their section's pattern. The reading area has much lower particle opacity than the edges. Dots have a 1.2–2.6 CSS-pixel radius and fade within 24 CSS pixels of the viewport boundary so that they remain visible in narrow page gutters. The Projects pattern retains a slow horizontal drift in addition to its gentle oscillation.

The footer's **Background motion** button remembers the visitor's choice in local storage. Mobile layouts below the site's `md` breakpoint (48rem, normally 768px) never create the drawing context or start animation timers. The canvas and control are hidden on mobile. Without JavaScript, both remain hidden on every layout.

| Resource | Limit |
| --- | --- |
| Desktop particles | 64 |
| Mobile-layout particles | 0 |
| Limited-device desktop particles | 28 |
| Blog particles | 20 |
| Desktop frame rate | At most 16 FPS |
| Mobile-layout frame rate | 0 FPS |
| Limited-device desktop frame rate | At most 12 FPS |
| Canvas pixel count | 750,000 maximum |
| Pixel ratio | At most 1; reduced further to meet the pixel budget |

The pixel cap represents at most 3 MB of RGBA pixel data, before browser/compositor overhead. The backing buffer follows the viewport, never the document's scroll height. There is no WebGL, particle library, mouse tracking, blur, shadow, or pairwise particle calculation.

Timers request animation frames only when a draw is due. Drawing pauses while the document is hidden, the browser window lacks focus, scrolling is active, or resizing is active. Mobile layouts, reduced-motion preferences, supported data-saver settings, and the footer's off setting disable animation and reset the backing buffer to zero pixels. Resizing across the mobile breakpoint stops or resumes the desktop effect while preserving the visitor's saved choice. Section navigation tears down the old timers, animation frame, event listeners, and theme observer before creating the next background.

Implementation: `src/components/ParticleBackground.astro` and `src/lib/particle-background.ts`.

## Browser verification

Evidence: `output/playwright/background-motion/2026-12-06/`.

The initial production-build desktop run at 1920 × 1080 averaged 0.071 ms of drawing JavaScript per frame at 15.82 FPS. These are measurements from this machine, not whole-browser CPU or GPU costs or guarantees for other hardware. The original mobile measurements in that evidence folder predate the change to disable mobile effects entirely.

Mobile-disabled verification is recorded under `output/playwright/background-motion/2026-12-06-mobile-disabled/`: initial mobile load and navigation must create no drawing context, no animation timer, and no backing pixels; crossing the 768px breakpoint must stop or resume the desktop effect without overriding the saved motion preference.

Desktop visibility was subsequently checked on the local Projects page at 1280 × 900. The original effect was running, but its small dots and broad edge fade left very little visible contrast. The visibility adjustment retains the same particle, frame-rate, and bitmap caps. The adjusted drawing callback averaged 0.097 ms per frame in that development-browser run, and a fresh mobile context still initialized no canvas or animation. Light/dark screenshots, before/after contrast measurements, and browser checks are under `output/playwright/background-motion/2026-12-06-visibility/`.

A later color/motion adjustment enriched the section hues and increased drift and oscillation rates without changing particle size, opacity, or resource caps. Median particle movement on Projects at 1280 × 900 increased from 2.35 to 4.52 CSS pixels per second. The browser check still observed at most 64 particles and 749,232 backing pixels, and mobile initialized no canvas or animation. Evidence is under `output/playwright/background-motion/2026-12-06-color-motion/`.

Browser checks covered the on/off control and its persistence, live reduced-motion changes, emulated data saver, inactive-window pausing, emulated hidden-document changes, scroll pausing, both color themes, mobile layout, and eight client-side page changes without accumulating canvases or timers. The first hidden-tab attempt was retained as a failed check: the browser checker opens pages in separate visible windows. The passing run separately tested real window blur and an explicitly emulated hidden-document event.
