# Scroll-driven slideshow — final evidence, 2026-12-11

Implemented directly in the existing portfolio, preserving the approved ordered-dither art direction and real professional facts. Current contract: `docs/ordered-redesign.md`, section “Current motion contract”. No push, commit, deploy or Pages changes were made.

## What is implemented

Desktop >700px with normal motion: one outer pinned deck, one GSAP master timeline, one ScrollTrigger, four complete panels, exactly three vertical transitions. Hero contains only Lâm and the original sculpture. The other panels pair project text/CTA with the actual Sky Sheet Store capture, labeled E2EE boundary diagram and pinned Piano v1.3.14 renderer capture. Content follows the real existing destinations. Engineering detail remains in native details elements, initially closed only in slideshow mode. Mobile/reduced/no-JS default to the complete stacked document with notes open and original posters.

The master clock has four reading labels at times 0, 1.85, 3.9 and 5.95. A hold precedes/follows each transition; the final hold ends at time 7. Three transition windows are .85–1.85, 2.9–3.9 and 4.95–5.95. `scrub:true`; scroll remains native. Snap is intentionally absent, so wheel/trackpad-style input and reverse seeking retain control. A desktop 1440×900 deck consumes about 3596px of pin scroll with visible panel content throughout, then releases immediately before FIDT.

Sky Sheet Store's four-point polygon opens inside a fixed image frame between times 1.15 and 1.85 and reverses with the same timeline. E2EE alone uses a separate .6s ScrambleText tween at its reading zone, with the exact supplied chars/text. Skipping or leaving its reading zone kills/restores the true title. Piano has an external repository CTA and no corresponding internal case-study route, so no fictitious shared-element transition was added. The hero's 3D pose follows the same master clock; there is no extra hero ScrollTrigger.

Inactive panels are inert and aria-hidden. Work/View work and project hashes resolve to actual reading labels, including direct loads. Native navigation after the deck accounts for the sticky header so FIDT labels remain readable. The pin, transforms, notes, focusability, clip, decode, listeners, observers and GPU resources restore on media change/component disposal.

## Actual commands and results

- `npm run check`: **0 errors, 0 warnings, 10 hints** in retained earlier probes/components/concept scripts.
- `npm run build`: passes. Existing dynamic Three.js chunk still produces Vite's >500kB chunk-size warning; no warning threshold was suppressed and mobile/reduced motion do not initialize/load the scene.
- Final `npx playwright test --reporter=line`: **14 passed in 30.7s**, desktop/mobile projects, two workers, against the final built app. An earlier complete run passed 14 in 26.1s before the sticky-anchor offset refinement; the final run includes that refinement.
- `git diff --check`: passes.

The 14 tests preserve professional content/destinations, no-JS/reduced fallbacks, the 15-viewport matrix, GPU binary 3px cells, reverse 3D pose, live resize, context loss, unmount/remount, keyboard focus and Axe WCAG A/AA checks. New assertions verify all three half-transitions: outgoing panel ≈−half-stage height, incoming panel ≈+half-stage height, both opacity 1. Seeking backward returns to the exact same positions. A real browser wheel event over the project frame advances/reverses the document rather than being trapped. They also verify Work navigation, off-panel inert state, ScrambleText reentry/cancellation, direct project hashes, pin removal/restoration and the gap into FIDT (<80px).

`normal-matrix.json` additionally records all 15 viewport sizes at normal motion. For each desktop size, every reading label reaches panel top 101px and exposes its CTA; no wrong stops, hidden CTA, horizontal overflow or page errors. Mobile sizes have zero pin spacers and zero canvases. Resize verification waits for ScrollTrigger's refresh to update the stage/label measurements before seeking; old pre-refresh label coordinates are not treated as current coordinates.

## Fixes found during verification

- ScrollTrigger temporarily renders/reverts the clock while refreshing pins. This initially let the 3D canvas report/render a zero pose during measurement. Global refreshInit/refresh guards now retain the pose/focus/decode state until the final restored clock is available. The 3D pose is also derived directly from timeline time, and panel tween endpoints are explicit, making reverse/refresh deterministic. The strict same-position pose assertion was retained and now passes.
- Panel translation is rounded to CSS pixels to keep square dithering crisp during the panel slide; this never changes the scroll coordinate or introduces snap.
- Removed scroll-chain containment from panel overflow so real wheel input reaches the document at closed scene boundaries. Open notes can scroll naturally and then pass input onward.
- Native section anchor offsets now include the sticky navigation height; FIDT's introductory label no longer sits behind the header.
- Sky Sheet Store's polygon now finishes at its exact reading label, rather than slightly into its reading hold.

## Saved renders and visual review

The final images were captured from the production app at port 4331 with actual browser scrolling. No panel transforms were manually set for screenshots.

- `desktop-hero.png`: hero at rest, no project preview in hero.
- `desktop-transition-1-mid.png`: hero traveling upward and Sky Sheet Store entering from below in the same viewport.
- `desktop-sky.png`: first project at its reading label with fully opened image.
- `desktop-transition-2-mid.png`, `desktop-transition-3-mid.png`: the other two actual halfway transitions.
- `desktop-e2ee-decoded.png`: E2EE at rest after the title has decoded to its true name.
- `desktop-piano.png`: real pinned editor-renderer media, accurate version caption and repository CTA.
- `desktop-fidt-after-pin.png`: normal-flow FIDT after exiting the final hold.
- `desktop-work-nav.png`: Work link lands at Sky Sheet Store.
- `wide-*.png`: same key states at 1920×927.
- `mobile-stacked.png`, `mobile-fidt.png`: final 390×844/emulated-touch document after traversal, no pin/canvas/inert panels.
- `reduced-stacked.png`, `no-js-stacked.png`: complete fallback layouts with full images and links.

Hero, midpoint, Sky, E2EE, Piano, FIDT and fallback renders were visually inspected. `evidence.json` stores scroll bounds, exact panel rectangles at each midpoint and zero page errors. `hero-initial.png` and other `*-initial.png` files are earlier diagnostic captures, not the final review frames.

## Recordings

- `design-explorations/recordings/slideshow/desktop-three-transitions.webm`, 1440×900.
- `design-explorations/recordings/slideshow/wide-three-transitions.webm`, 1920×927.
- `design-explorations/recordings/slideshow/mobile-stacked-forward-reverse.webm`, 390×844 with mobile/touch emulation.

Desktop recordings traverse each transition forward at 0/25/50/75/100% and immediately backward, reach decoded E2EE/Piano, use wheel input and continue through FIDT/Contact. Mobile recording traverses the native stacked document forward/backward and uses the FIDT anchor. Recording frames were extracted with ffmpeg for visual review; `wide-recording-contact-sheet.png` and `mobile-recording-contact-sheet.png` are review surfaces. Pixel sharpness itself is verified by GPU readback, since scaled/compressed video thumbnails cannot prove cell uniformity.

Reproduce desktop/fallback captures with `node scripts/capture-slideshow.mjs` while serving the current `dist/` on port 4331. Desktop screenshots include the whole live viewport below/with the fixed navigation. No preview-switch widget exists in this design.

## Remaining limits

Tests and captures use bundled Chromium, automated wheel events, desktop viewports and emulated mobile/touch. No physical trackpad, Safari/Firefox or physical-phone heat/battery test is claimed. Snap was not enabled. Mobile intentionally uses the approved static poster. All existing actual links/facts remain; no internal Piano case-study route was invented. No deployment has been performed.
