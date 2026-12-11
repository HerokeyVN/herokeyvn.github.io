# Visual QA playbook

## Current runtime — Nuxt case transitions, 2026-12-11

Keep the whole-scene cover checks below. Additionally open every project into its real `/work/:slug` route: the same media must visibly move/resize while the old page unmounts and new page mounts. Test Back and return links restore the correct reading scene and CTA focus, with one pin on desktop home and zero pins/GPU on detail. Resize and rapid next-case navigation must remove stale bridges; reduced motion navigates immediately. Direct deep links/no-JS need all case content and media. Verify technical connector progress changes with scroll (SVG paths with zero geometric height are tested by their SVG frame and dash offset, not a Playwright path bounding-box visibility assertion). Capture normal motion at1920×927 and390×844 using `scripts/capture-nuxt-motion.mjs`. Evidence: `design-explorations/screenshots/nuxt-motion/README.md`.

## Current motion acceptance — 2026-12-11 slideshow

The Hero–Work cluster now uses one desktop pinned clock (four scenes, exactly three vertical transitions). Verify actual panel geometry at times 1.35, 3.4 and 5.45: outgoing outer top = stageTop, incoming top ≈stageTop+stageHeight/2, and outgoing inner surface shifted upward and scaled. At transition fractions .35 and .65, incoming top is stageTop + stageHeight × (1−fraction); outgoing surface reaches scale .94 at .65. Verify explicit increasing z-index, opaque backgrounds, the travelling square-cell edge and its retraction at the reading rest. Both panels must have opacity 1 and reverse to the same positions at identical scroll coordinates. Record hero, first midpoint, full Sky Sheet Store, decoded E2EE and FIDT after pin release. Verify the polygon clip reverses too, title scramble is E2EE-only and returns real text on fast skips, Work navigation targets its label, and Tab cannot enter hidden panels. Real wheel deltas must propagate through closed project panels without trapping the page. No snap is currently enabled.

At ≤700px, reduced motion and no-JS verify zero pin spacers, no inert scene panels, full images and restored notes. Check resize during transitions and component unmount/remount. Preserve the approved shader's binary 3px raster and original viewport matrix. Latest evidence: `design-explorations/screenshots/scene-cover/README.md`; use `node scripts/capture-scene-cover.mjs` on the production build for artifacts. Physical trackpad/hardware touch performance remains distinct from automated wheel/emulated-mobile checks.

## Active design — 2026-12-10 ordered dithering

Use `docs/ordered-redesign.md` and the approved desktop/mobile frames in `design-explorations/2026-12-10-ordered-dither/renders/`. Compare 1440×900 and 390×844 static composition first; then inspect normal-motion slow/fast forward/reverse, anchor loads, Tab/focus, live resize, WebGL loss and reduced-motion changes. Retain the viewport matrix below. Glyph topology checks apply only to the archived designs because there is no current thread.

New rendering acceptance: fixed 3 CSS-pixel square cells anchored in screen space; two RGB values 0 / 226; same silhouette and camera as approved poster; no art/text intersection; CTA visible/clickable immediately. GPU pixel readback at several forward/reverse positions must verify palette and cell uniformity. Mobile and reduced motion must have no active canvas and show the approved poster. View section screenshots and forward/reverse recordings at 1920×927 and 390×844. Evidence: `design-explorations/screenshots/ordered/README.md`.

## Active design (2026-12-05)

The user-authorized editorial rebuild replaces the old glyph composition. Use `docs/editorial-redesign.md` and `design-explorations/screenshots/editorial/README.md` for the active storyboard and evidence. Retain the viewport matrix, content-clearance, single-prefix, forward/reverse, anchors, resize, reduced-motion and no-JS checks below. Old glyph-specific capture names, counts and aperture requirements apply only to historical rounds. Active normal-motion states are captured at each tangle/note/key/terminal milestone using the controller's measured scroll stops, not guessed section offsets.

## Required environments

Primary art-direction captures:

| Name | Viewport | Purpose |
|---|---:|---|
| Desktop | 1440×900 | Approved Concept 03 composition |
| Mobile | 390×844 | Intentional mobile composition |

Secondary engineering checks:

| Name | Viewport | Purpose |
|---|---:|---|
| Playwright desktop | Project default, commonly 1280×720 | One-line headline and adaptive connector count |
| Resize desktop | 1180×760 | Responsive rebuild |
| Resize mobile | 430×820 | Mobile reflow and baseline alignment |

Responsive thread regression matrix:

| Viewport | Purpose |
|---:|---|
| 1920×927 | Real-browser wide viewport reported by the user |
| 1024×768 | Compressed desktop composition |
| 701×800 / 700×800 | Both sides of the shared responsive threshold |
| 601×800 / 600×800 | Guard against the former Hero/About breakpoint mismatch |
| 576×800 | Narrow-window regression reported by the user |
| 320×700 | Supported minimum width |

At every matrix width, inspect normal motion. Reduced motion is a separate accessibility state and must not be used as evidence that normal-motion dash geometry is continuous.

Use the production build for final evidence:

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 4322
```

## Five required thread states

Capture every state at desktop and mobile, for ten final images:

1. `before`: Hero approach exists but no glyph contour is visible.
2. `entry`: first routed glyph is actively drawing.
3. `mid`: roughly half the headline route is complete.
4. `exit`: final routed glyph is actively drawing or has just completed.
5. `after`: all glyph contours/connectors are complete and continuation toward Experience has begun.

Store final files as:

```text
design-explorations/screenshots/glyph-trace/
  desktop-before.png
  desktop-entry.png
  desktop-mid.png
  desktop-exit.png
  desktop-after.png
  mobile-before.png
  mobile-entry.png
  mobile-mid.png
  mobile-exit.png
  mobile-after.png
  README.md
```

Move experiments into an explicitly named `diagnostics/` folder or remove only files generated by this task. Never delete user-owned reference material.

## Determining capture positions

Do not guess positions from section offsets alone. Inspect runtime state:

- `before`: all `[data-glyph-contour]` paths have `visibility:hidden`.
- `entry`: the earliest route contour has a partial dash.
- `mid`: accumulated visible CSS-pixel length is nearest 50% of headline weight.
- `exit`: final route contour is partial.
- `after`: all contours have `strokeDasharray:none`; visible connectors have approximately zero offset.

Record every capture's `scrollY` in the screenshot README.

## Static composition review

- The outlined phrase dominates the About composition.
- All letters read as one phrase, not fragmented decorative marks.
- Red supports hierarchy instead of overpowering the ivory outline.
- Same-line connectors occupy deliberate negative space.
- No connector forms an accidental bar across multiple glyphs.
- The hidden line break reads naturally; no diagonal slash joins lines.
- Hero-to-About and About-to-Experience continuations feel related.
- The central Hero aperture remains available for a future 3D model.
- Completed Hero path segments reach their transformed endpoints without floating gaps.
- The Hero-to-About boundary uses a short deliberate handoff, not a long horizontal or viewport-edge cable.
- Exactly one responsive Hero path set is visible, including at breakpoint-adjacent widths.

## Motion review

Perform these manually at both primary viewports:

1. Slow forward scroll through the full headline.
2. Slow reverse scroll back to the Hero.
3. Rapidly alternate direction three times during one contour.
4. Jump directly to `#experience`, then return to `#about`.
5. Resize while stopped at mid-trace.
6. Reload at the resized viewport.
7. Enable `prefers-reduced-motion: reduce`.

For Hero-to-About work, record normal-motion forward and reverse scroll at 1920×927 and 390×844. Inspect the recordings frame by frame. The required sequence is: attached Hero tail → attached short seam handoff → fully hidden travel → endpoint re-entry on the first glyph. Static screenshots cannot approve this sequence.

For every open-path drawing stage, pause at early, middle, and late partial progress. One active open segment must read as one growing stroke from its authored start. Explicitly inspect the path's far endpoint: it must remain unpainted until the growing prefix reaches it. A detached suffix that shrinks while the prefix grows is dash wrapping, not a second intentional thread.

Reject the implementation if:

- the endpoint jumps across the screen;
- completed contours erase out of order;
- a contour starts before the preceding segment reaches its junction;
- resize leaves paths offset from HTML outlines;
- line wrapping changes but connectors use the old route;
- reverse state differs from forward state at the same position;
- the trace finishes after the headline leaves the viewport.
- a completed boundary handoff remains exposed after its marker disappears;
- the handoff and first glyph are visible simultaneously;
- a stroke disappears in uncovered empty space instead of behind the header, outside the viewport, or behind an existing mask;
- document-space endpoints match but the screen recording still reads as separate Hero, edge-stroke, and glyph animations.
- a partially drawn open path contains more than one painted interval, exposes its far endpoint early, or shows a detached suffix shrinking backward.

## Readability and collision review

Protected elements include:

```text
p, a, button, nav, .initiative-card, .skill-row, .education
```

The collision test samples global paths every 4 CSS pixels with a 6-pixel safety margin. Keep that check, then manually inspect near misses, tangencies, and strokes that visually merge with rules or underlines.

## Automated validation

Fast iteration:

```bash
npm run check
npx playwright test tests/portfolio.spec.ts -g "continuous thread system|generated Syne contours|direct navigation and resizing|full glyph trace"
```

Final validation:

```bash
npm run build
npx playwright test
```

Required assertions:

- no console or page errors;
- no axe-core violations;
- essential content works without JavaScript;
- no canvas or Three.js dependency;
- full glyph/contour counts are correct;
- geometry stays aligned after resize;
- global thread avoids protected content;
- scroll progress reverses cleanly.
- for visible partial open paths, dense `SVGGeometryElement.isPointInStroke()` sampling finds one contiguous painted interval beginning at normalized path distance 0 and no painted samples beyond expected progress plus line-cap tolerance.

Do not fix a flaky geometry test by increasing timeout or relaxing a multi-pixel tolerance until logs prove runtime geometry is correct and only test scheduling is wrong.

## Screenshot README template

```markdown
# Full glyph-trace validation

Build: `<commit or working-tree description>`
Date: `<ISO date>`

| Viewport | State | scrollY | Result | Notes |
|---|---|---:|---|---|
| 1440×900 | before | | pass/fail | |
| ... | ... | | | |

## Automated checks
- `npm run check`: pass/fail
- `npm run build`: pass/fail
- `npx playwright test`: `<passed>/<total>`

## Known limitations
- `<none, or exact remaining issue>`
```
