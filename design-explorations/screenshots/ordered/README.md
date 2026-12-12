# Approved ordered-dither implementation — evidence

Design approved 2026-12-10; implemented locally, not deployed. Contract and animation map: `docs/ordered-redesign.md`. The prior editorial/glyph work is historical. Existing user changes, professional facts and all real project links were preserved.

## Checks actually run

- `npm run check`: 0 errors, 0 warnings; 10 existing diagnostic hints in historical probes/components/concept capture scripts.
- `npm run build`: passes. Production output is static Astro. Vite reports the >500kB Three.js chunk; it is already a separate dynamic import loaded only by desktop normal-motion scenes. Main GSAP chunk is about 116kB, Three.js scene chunk about 516kB uncompressed. No size warning was silenced.
- `npm run test:e2e`: 12 passed in 22.6s before the final lifecycle tightening.
- Final production build/check after lifecycle change passed. The tool session running its appended tests was terminated by the execution environment, so it is not claimed as a completed suite. Re-running the full `npx playwright test --reporter=line` against that exact final production build then completed: **12 passed in 19.6s**, desktop/mobile projects, two workers. This includes added component-unmount/remount coverage.
- Axe WCAG 2 A/AA + 2.1 AA: no violations in both projects. Tab, skip link, visible focus, native in-page navigation and direct Experience anchors verified.
- Normal-motion viewport matrix: all 15 sizes 320–1920px pass no overflow, no art/text intersection and correct canvas lifecycle. `normal-matrix.json` records one canvas above 700px and none at/below 700px, zero page errors. The active tests run the same matrix in reduced motion too.
- GPU pixel readback at scrollY 0, 190, 380, then 190: zero values outside RGB 0/226, zero unequal channels and zero nonuniform 3×3 cells. Shapes remain visible. Reverse scroll yields exactly the same scene rotation at the same scroll coordinate.
- Live resize 1440 → 390 → 1440; reduced-motion toggles; component `astro:before-swap` → `astro:page-load`; WebGL context loss: no duplicate canvas; cleanup removes the old canvas; renderer reinstates once; lost context returns the visible approved poster. Further draw calls guard against a lost context.
- No-JS: all text, media, CTA and links render from HTML. Mobile and reduced motion never initialize WebGL. Reduced motion immediately restores the complete un-clipped product image.
- Rapid scroll/reversal through work and contact: reveals settle, CTA remains reachable, project link destinations remain correct. There is no preview switching widget in the approved design; no selection-race check is claimed.

An initial responsive test read a picture's image state immediately after changing its media source at 700px. It now waits for that image to finish loading before applying the same nonzero-size assertions; no geometry, overflow or loading assertion was removed or relaxed. An intermediate intrinsic-width overflow in the prototype translation was fixed with bounded grid columns before the final production captures.

## Static comparison and actual renders

`static-desktop.png` / `static-mobile.png` capture the first production build before motion; `static-*-full.png` show the complete static layout. These were visually compared against approved mockups. Work top matches the approved composition at approximately y783.45 (1440×900) / y754.44 (390×844). Posters are byte-identical to the approved PNGs; no redraw or palette substitution was introduced for fallbacks.

`desktop-hero.png`, `wide-hero.png`, `mobile-hero.png`: actual final normal-motion resting hero at 1440×900, 1920×927 and 390×844. `*-scroll-160.png` and `*-scroll-320.png`: real scroll positions, including the returning reverse pass. These are scroll captures, not CSS transforms simulating scrolling.

`*-work.png`, `*-secondary-project.png`, `*-identity-diagram.png`, `*-repo-groups.png`, `*-contact.png` show section states. A tall `*-work.png` captures below-viewport projects before their entry trigger; use the individual section captures or final `*-full.png` after traversal to review settled reveals. The below-viewport dim entries in the early tall capture are not the final reading state.

`desktop-full.png`, `wide-full.png`, `mobile-full.png`: entire page after scrolling all sections; visually reviewed. E2EE/Piano diagrams/images, FIDT claims and end-user/service separation, sample-only SkyCheckScam illustration and real supporting links remain legible. `*-returned.png` show return to hero; `*-reduced.png` show the static preference result. `matrix-1024.png`, `matrix-701.png`, `matrix-700.png`, `matrix-320.png` supplement the main views.

Reproduce with `node scripts/capture-ordered.mjs` while serving the final `dist/` at port 4331. `capture.json` records zero page errors and zero canvases after reduced motion for all primary capture contexts.

## Recordings reviewed

- `design-explorations/recordings/ordered/wide-forward-reverse.webm` — 1920×927 normal motion.
- `design-explorations/recordings/ordered/mobile-forward-reverse.webm` — 390×844 normal motion, static sculpture poster plus section reveals.
- `design-explorations/recordings/ordered/desktop-forward-reverse.webm` — 1440×900 additional review.

All traverse small forward/reverse hero positions [80,160,240,320,240,160,80,0], subsequent sections, fast wheel direction changes and resize/preference changes. Actual recording frames were extracted with ffmpeg at 1fps for visual review; `wide-recording-contact-sheet.png` and `mobile-recording-contact-sheet.png` preserve that review surface. Dither cells were additionally validated by GPU readback because reduced-size/video-compressed frames cannot prove individual pixel sharpness.

## Remaining limits

Verification uses bundled Chromium with desktop and emulated mobile viewport/input settings on this machine. Physical phone heat/battery, Safari and Firefox, real touch hardware and sustained GPU performance are not measured. Mobile deliberately uses the approved lightweight poster. There is no continuous idle WebGL render loop. Fallback poster remains available if WebGL/import fails. No deployment, push, Pages setting or commit was made.
