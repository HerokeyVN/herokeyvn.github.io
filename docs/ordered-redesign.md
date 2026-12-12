# Ordered-dither portfolio — approved 2026-12-10

Lâm approved the static design with “chốt, oke đó”, then explicitly requested direct implementation and the expanded GSAP animation map. The approved artifacts are `design-explorations/2026-12-10-ordered-dither/renders/desktop.png` and `mobile.png`. This supersedes the warm-paper editorial thread, Spatial Aperture, glyph-route and no-Three.js constraints for the active homepage. Previous components, scripts, work orders and tests remain historical references; no thread is present or newly approved.

## Cover-transition correction — 2026-12-11

The confirmed user viewport is **1920×927**. The latest request changes the push transition to an opaque cover: the incoming complete scene (background, headings, media and links) moves from `yPercent:100` to `0` above the old scene. The outgoing outer panel remains full stage; its separate `.scene-surface` moves up 5% and shrinks to .94 by 65% of the transition. Explicit per-scene z-index avoids the former nested `nth-child` tie. No panel opacity tween substitutes for movement.

Three.js renders the original geometry and Bayer pass to a hidden WebGL source, then immediately copies the frame to a retained 2D presentation canvas. This fixes a Chromium compositor defect observed under repeated wheel scrolling/video capture when a transformed WebGL canvas is partially occluded. There is one WebGL context, no image encoding/readback in the render path, no continuous render loop, and both canvases are disposed together. Poster/context-loss behavior remains intact.

A short Bayer-pattern edge uses fixed 3px squares in `transition-edge.svg`, attached to each incoming panel at −30px. Clip-path reveals and retracts the strip without scaling its cells. Three identical transitions retain the existing labels/reading holds and one pin+scrub timeline. Scroll reversal restores the same panel/surface/edge/image states. Mobile remains stacked; reduced motion and initialization failure restore the complete vertical document.

Before editing, temporary markers proved a normal-motion desktop breakpoint, one pin, and master progress changing from 0 to .1883 after a real 700px wheel scroll. Reduced motion removed the pin. Markers are absent from the final source. First-transition captures preceded extension to the other projects. Current evidence and wheel recording: `design-explorations/screenshots/scene-cover/README.md`; the earlier slideshow artifacts below document the previous implementation.

## Current motion contract — scroll slideshow, 2026-12-11

The latest user request explicitly replaces viewport-entry project fades with a desktop scroll-driven slideshow. Keep the same art direction, typography, palette, original sculpture and facts. `src/scripts/slideshow.ts` owns one `portfolio-slideshow` timeline and one ScrollTrigger for the complete Hero → Sky Sheet Store → FB-Messenger-E2EE → Sky Auto Piano cluster. It pins the outer deck below the sticky 101px navigation; internal panels translate vertically. Four reading labels at times 0, 1.85, 3.9 and 5.95; transitions at .85–1.85, 2.9–3.9 and 4.95–5.95; a final hold ends at time 7. `scrub:true`, no snap, no custom scroller or wheel interception. Pin scroll distance is 4.5 times the stage height. After the final hold, the pin ends immediately before normal-flow FIDT, Other Work and Contact.

`slideshow.css` is enhancement-only: vertical HTML is the default; `.is-slideshow` is added only when GSAP mounts and removed on teardown/error. Project notes remain present in native details elements, open in fallback and closed initially in slideshow to keep each scene concise. Inactive panels are inert and aria-hidden; the scene currently occupying most of the frame owns focusability. Focus transfers if scrolling removes the focused panel. Work/View work and project hash anchors map to actual timeline labels, including direct loads and history navigation. Cleanup restores original details, accessibility attributes, image clip, transforms and normal document layout, removing the pin spacer, local listeners, decode tween and GPU resources.

| Scene | Scroll-owned action | Separate short action |
| --- | --- | --- |
| Hero | Same master clock lightly rotates/spreads/lifts the original sculpture during its departure. No independent sculpture ScrollTrigger. | Existing short HTML identity entrance; CTA never hidden/disabled |
| Sky Sheet Store | Whole panel enters from below; image polygon opens from 8% to 100% using four vertices in both polygons, between times 1.15 and 1.85 | None: reveal reverses with the master timeline |
| E2EE | Whole diagram/copy panel slides on the same clock | Only this project's title uses ScrambleText, chars `§¶•†‡ÆØÅ`, text `FB-Messenger-E2EE`, duration .6s; reentry to the reading rest retriggers it. Skipping/leaving kills the tween and restores the true name; accessible label stays stable |
| Piano | Whole panel carries the actual v1.3.14 renderer capture | Ordinary external repository link: no matching internal case-study route/shared-element transition exists |

Panel translation is rounded to CSS pixels to preserve the dither raster during vertical slides; this does not snap the scroll position. Expensive geometry/measurement work stays outside frame updates. Global refreshInit/refresh hooks suppress transient zero-clock renders while ScrollTrigger temporarily reverts pins for measurement, then synchronize 3D/focus/decode to the final restored timeline time. The pose is a pure function of the master clock, so the same scroll coordinate returns the same geometry in either direction.

Outside the deck, FIDT keeps stationary labels and a sequential connector trace (integrating backend end-user authorization → JWT claim → Admin API service authorization). Other Work cascades SkyCheckScam first, then Messaging and Sky tooling with y24px/scale .96 and a reading-order stagger. Nav, project and contact links use focus/hover underline slides. Mobile ≤700px, reduced motion, no JS and failed initialization use the stacked document, full images, real titles and all links; there is no pin or active canvas in the first three fallback modes.

Reference inspected: [GSAPify animation collection](https://gsapify.com/gsap-animations/), effects 016, 014, 031, 010, 029 (conditional), 059, 062, 035 and 039. Current evidence: `design-explorations/screenshots/slideshow/README.md`; older ordered screenshots below describe the pre-slideshow version.

## Static contract

Near-black background, monochrome hero, Manrope body and Space Grotesk headings. Lâm / HerokeyVN, Backend Developer, exact requested supporting sentence and View work remain semantic HTML. No CV link without a real file. Three original curved plates with thickness and visible negative space make the hero artwork. Desktop places art beside type; mobile puts type/CTA before the static poster. Sky Sheet Store screenshot, logo and preview first appear in Selected Work. Maintain the existing professional facts and all eight real project destinations in `src/data/portfolio.ts`.

The original static build was captured and compared before motion; its Work top was y≈783.45 / 754.44 at desktop/mobile. The latest desktop slideshow deliberately fills the available viewport with one scene at a time. Preserve the original posters at `/media/ordered/desktop-dither.png` and `/media/ordered/mobile-dither.png`. The source software renderer and exact grayscale → Bayer pipeline remain in the approved concept directory.

## Source ownership

- `src/pages/index.astro` delegates to `OrderedHome.astro`.
- `src/components/OrderedHome.astro` owns semantic sections, real project media, contribution notes and the public FIDT authorization diagram.
- `src/layouts/OrderedLayout.astro`, `src/styles/ordered.css` and `ordered-sections.css` own metadata, typography, composition and local interaction states. Fonts and license are in `public/fonts`; Space Grotesk uses installed fontsource assets.
- `src/scripts/ordered-motion.ts` owns media-query lifecycle and motion outside the deck; `slideshow.ts` owns its one pinned master clock; `src/styles/slideshow.css` owns enhancement/fallback layout.
- `src/scripts/sculpture.ts` owns the Three.js mesh, camera, GPU grayscale target, fixed Bayer postprocess, resize and GPU resource disposal.

The uncommitted prior homepage is preserved in `design-explorations/archive/editorial-2026-12-10/index.astro.txt`; its old layout/styles/scripts are unchanged. Previous editorial tests are preserved in `tests/legacy/editorial-2026-12-05.spec.ts` with only their relative import adjusted after relocation. Active tests now exercise the approved design rather than retired thread selectors. The unrelated pre-existing `src/scripts/site-thread.ts`, portfolio data and other user changes were not reset.

## Rendering contract

Three.js 0.186.0 and matching development types are pinned through npm/package-lock. The Three.js bundle is dynamically imported only for desktop >700px and normal motion. Mobile/reduced-motion contexts never initialize WebGL. Native scrolling is preserved.

The live scene reconstructs the original analytic plates with the same camera, thickness, vertex luminance and depth occlusion as the approved poster. A nearest-filtered render target holds grayscale + alpha. A fullscreen shader samples at the center of fixed 3 CSS-pixel square cells and applies the Bayer matrix:

```
0  8  2 10
12 4 14  6
3 11  1  9
15 7 13  5
```

The matrix is anchored in screen coordinates with top-left origin. A cell outputs RGB 0 or RGB 226, alpha 0 only outside the silhouette. No circle sprites, randomized particles, blur or bloom. Pixel ratio 1 is deliberate; CSS uses pixelated sampling, so high-DPR screens retain whole square cells. No canvas overlay covers text or controls. If WebGL creation/import fails or context is lost, the unchanged poster remains/returns. Context loss is guarded on subsequent draw calls too.

There is no permanent requestAnimationFrame/render loop. GSAP's property update and ResizeObserver render on demand; no layout reads, geometry rebuilding or new tweens occur per scroll tick. Disposal removes the observer, listeners, canvas and local trigger, and releases materials, geometry, targets and renderer. Async initialization is cancellable across media-query changes.

## Previous section-reveal animation map (superseded by slideshow above)

| Section | Timeline / labels | One main action | Rest / interruption |
| --- | --- | --- | --- |
| Hero | hero-entrance / identity | Name, two role lines and description rise 12–18px; artwork fades alongside over ~0.95s | CTA is never hidden, translated, disabled or gated |
| Sculpture | sculpture-scroll / reveal-depth → handoff | Short native-scroll scrub: rotate 0.06 radians, separate plates 0.06 units, reduce scale 1.5%, then lift scene 0.07 units | Same scroll position gives same geometry in either direction; no pointer controller |
| Sky Sheet Store | sheet-reveal / image → copy | Fixed frame, clip-path opens actual image once, then short text/CTA stagger | Settles to original crop; no repeated erasing on reverse |
| E2EE / Piano | project-N / preview → copy | Compact opacity/12px preview entry and quick copy stagger | All projects stay in DOM with stable destinations; no preview switcher introduced |
| FIDT | fidt-blueprint / end-user → jwt → admin-api | Two local vertical connectors draw in sequence | Labels remain stationary; integrating backend checks end-user permissions, JWT contains admin_access claim, Admin API checks service access |
| Other Work | other-work / groups | Two repo groups enter with a short stagger | All links stay operable |
| Contact | contact / arrival | Heading rises 14px lightly | Links remain visible/clickable; CSS underline works on hover and focus |

All nonessential motion is created inside GSAP matchMedia/context and reverted on reduced-motion changes. Under reduced motion the page immediately exposes all content, full artwork, image and diagram, with no scroll-bound animation. Mobile retains section reveals and a static sculpture poster. No preview switching exists in the approved layout, so repeated selection-race tests do not apply; project links are tested for stable destinations.

## Evidence

See `design-explorations/screenshots/ordered/README.md` for actual final checks, captures, recordings, fixes and limitations. Run `npm run check`, `npm run build`, `npm run test:e2e`. Test preview uses port 4326 to avoid reusing an unrelated existing development server on 4322. No commit, push, deployment or Pages setting change is authorized or performed.
