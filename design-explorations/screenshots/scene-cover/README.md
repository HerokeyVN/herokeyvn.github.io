# Opaque scene-cover verification — 2026-12-11

Confirmed user viewport: **1920×927**. Production build served at http://localhost:4331/. This evidence supersedes the previous push-style slideshow captures.

## Before editing

Temporary ScrollTrigger markers verified desktop normal-motion mode, four marker elements, one pin and changing master progress: real wheel scrollY700 → progress .188324 / time1.3183, stage top101px. Reduced motion restored zero pins. See `before-diagnostics.json`, `before-markers-hero.png` and `before-markers-scrolled.png`. Final source/captures contain no markers.

## Final actual scrolling

[Wheel-scroll recording](../../recordings/scene-cover/1920x927-wheel-covers-forward-reverse.webm): pause during the first cover, reverse to Hero, then traverse all three covers/reading rests and release the pin into FIDT. Captured with real Playwright wheel input in 40px increments, without setting timeline progress or panel styles. A final Work click returns to Sky Sheet Store. `evidence.json` records 12 captured states and zero page errors.

- [Hero](hero-0.png)
- [35% first cover](hero-sky-35.png): the new complete opaque scene enters from below.
- [65% first cover](hero-sky-65.png): old surface is .94 scale; artwork and identity remain visible above the travelling boundary.
- [Hero after reverse wheel](hero-reversed.png)
- [Sky Sheet Store at rest](sky-rest.png): frame is fixed, image fully revealed, edge retracted.
- [Second midpoint](transition-2-50.png), [E2EE after decoding](e2ee-decoded.png)
- [Third midpoint](transition-3-50.png), [Piano at rest](piano-rest.png)
- [FIDT after all three covers](fidt-after-three-covers.png)
- [Work navigation](work-nav.png)

The `first-*.png` files are intermediate first-transition diagnostics made before extending the cover to the other two transitions; use the final files above for review.

## Fix found by visual review

The composed recording exposed a blank WebGL layer at 65%, although GPU readback contained the sculpture. Direct seeks did not reliably reproduce it. Three.js now renders the original Bayer shader into a hidden source canvas and copies immediately into a retained 2D presentation canvas. No image encoding/readback or continuous render loop is added. The actual recorded artwork stays visible under the opaque moving scene. The test now checks bright artwork pixels in a composed screenshot after incremental wheel input as well as exact GPU palette/cell geometry.

## Fallbacks and limits

`mobile-stacked.png` (390×844), `reduced-stacked.png` and `no-js-stacked.png` show complete vertical content. Each has zero pins, zero inert panels, zero visible moving bands and zero canvases. Mobile keeps the approved poster rather than running the pinned desktop effect.

Automated Chromium wheel scrolling and emulated mobile were used; physical trackpad, touch-device heat and other browser engines were not tested. No snap is enabled. Piano retains its existing external project link and labelled renderer capture. No deployment was performed.

## Final checks actually run

- `npm run check`: passes, 0 errors, 0 warnings, 10 hints.
- `npm run build`: passes; current artifacts served from `dist`.
- `npx playwright test tests/portfolio.spec.ts`: **14 passed in 32.1s**, desktop and mobile projects.
- `git diff --check`: passes.

Tests include all three covers at 35% and 65%, exact reverse positions, .94 outgoing scale, opaque backgrounds and increasing z-order; real wheel movement; composed visible artwork; fixed Bayer square/binary GPU pixels; Work/direct anchors; E2EE skip/reentry and title restoration; Tab/focus isolation; pin exit gap; breakpoint resize; lifecycle disposal/remount; WebGL loss; no-JS/reduced motion; accessibility and the responsive matrix. Source/presentation canvas counts are both checked on mount and both return to zero on teardown.
