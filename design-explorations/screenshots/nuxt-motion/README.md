# Nuxt cinematic chapters — 2026-12-11

Implemented direction A after auditing the existing Astro app and proposing three distinct directions. Preserve the approved monochrome ordered-dither hero; extend the portfolio into real Nuxt case routes. Full audit, alternatives, effect map and choreography: `docs/nuxt-motion-direction.md`.

## Current evidence

Production static build at http://localhost:4331/. Captured by `node scripts/capture-nuxt-motion.mjs` after final source/build validation.

- [Desktop recording / 1920×927](../../recordings/nuxt-motion/desktop-shared-cases.webm): actual wheel input into a cover midpoint, reverse to hero, continue through all three scene covers, open/return from all three real case routes, then release the pin into FIDT.
- [Mobile recording / 390×844](../../recordings/nuxt-motion/mobile-shared-cases.webm): stacked showcase, shared media route changes, technical diagrams and return links.
- [Hero](desktop-hero.png), [whole-scene cover midpoint](desktop-scene-cover-midpoint.png), [reversed hero](desktop-hero-reverse.png), [showcase](desktop-showcase.png).
- [Shared-route midpoint extracted from the actual recording at 6.1s](shared-route-midpoint-from-video.png).
- [Sky shared media in flight](desktop-sky-sheet-store-shared.png), [Sky detail](desktop-sky-sheet-store-detail.png), [verification flow](desktop-sky-sheet-store-technical.png).
- [E2EE shared media](desktop-fb-messenger-e2ee-shared.png), [detail](desktop-fb-messenger-e2ee-detail.png), [Signal/Noise flow](desktop-fb-messenger-e2ee-technical.png).
- [Piano shared media](desktop-sky-auto-piano-shared.png), [detail](desktop-sky-auto-piano-detail.png), [sample playback](desktop-sky-auto-piano-technical.png).
- [Mobile hero](mobile-hero.png), [Sky detail](mobile-sky-sheet-store-detail.png), [E2EE detail](mobile-fb-messenger-e2ee-detail.png), [Piano detail](mobile-sky-auto-piano-detail.png).
- [Reduced-motion detail](reduced-detail.png): immediate route navigation, no bridge or pin.

`evidence.json` records 19 desktop and 15 mobile states, zero page errors and zero horizontal overflow in every recorded state. Shared preview/detail figures use the same media component. The bridge is decorative/pointer-transparent and persists outside NuxtPage; it is not a CSS entrance on an already-replaced page. Return captures restore the selected project; the tests additionally verify focus and pin counts.

## Final checks actually run

- `npm run check`: Nuxt typecheck passes.
- `npm run build`: passes; home + three project routes and standard fallback pages prerender successfully. Output is copied into `dist` for the existing static artifact contract.
- `npx playwright test`: **22 passed in 44.4s**, desktop and mobile projects.
- `git diff --check`: passes.

Tests cover exact 35%/65% scene geometry and reverse scroll, binary 3px Bayer cells and composed artwork visibility, every project destination/fact, direct hashes, Work navigation, E2EE fast-skip decode restoration, real route commit while bridge is present and resizing, all three cases and browser Back, correct returned CTA focus, GPU/pin disposal and remount, actual technical connector progress, rapid case navigation, resize cancellation, reduced motion, no-JS detail routes, keyboard, axe and the 15-viewport composition matrix.

Visual review fixed a misaligned SVG progression line caused by its default aspect fitting. A return-focus defect was fixed by refreshing ScrollTrigger before focusing the project CTA. One wheel-geometry run stopped 0.1px outside the unchanged test tolerance; the helper now waits for the exact requested scroll coordinate rather than stopping up to two scroll pixels early. No production geometry threshold was relaxed.

## Runtime and limits

Nuxt4.4.2 is pinned for Node22.20; Vue Router5 matches Nuxt. Separate payload extraction is disabled for this small four-route site, avoiding the older renderer's root-key cache incompatibility with the current unstorage guard. HTML remains prerendered and complete. Astro source and its synthetic lifecycle tests are retained as history; actual Nuxt navigation now tests teardown/remount. Facts and the pre-existing site-thread diff are unchanged by this migration. No workflow/Pages setting was changed.

Sky uses the real site image and verified source notes. E2EE diagrams and text scrambling are conceptual, not real encryption. Piano uses the existing labelled v1.3.14 editor renderer and a sample note sequence. The diagram is not a capture of live Windows playback.

Automated Chromium/wheel and emulated mobile were reviewed. Physical trackpad, touch-device heat, other browser engines, slow-network hardware behavior and deployment were not tested. The build has a Three.js lazy-chunk size notice and a Nuxt module-preload sourcemap warning; both typecheck and build succeed. There is no idle GPU render loop or scroll hijacking.
