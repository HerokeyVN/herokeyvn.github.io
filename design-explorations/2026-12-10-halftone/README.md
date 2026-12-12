# Halftone concept review — 2026-12-10

Status: superseded during exploration by the user's explicit ordered-dithering clarification. Current review is `../2026-12-10-ordered-dither/`, one curved sculpture rendered with Bayer 4×4, desktop/mobile. These circle-based studies were not approved. No production files, professional facts, dependencies, package manifest or lockfile changed. No runtime library is included at this stage.

## Skill installation

Installed all 13 skills from https://github.com/CloudAI-X/threejs-skills at commit `0e181866f095b5f06d005133876e926515390d95` using the system skill-installer helper and an intermediate staging directory. Prior versions were moved to `/home/key/.codex/skill-backups/threejs-install-20261210-205225/previous`. Verified installed skill names: animation, asset-pipeline, fundamentals, geometry, interaction, lighting, loaders, materials, performance, postprocessing, react-three-fiber, shaders, textures (all prefixed `threejs-`). The pre-existing separate legacy `threejs-skills` umbrella file is not an upstream package member and was preserved.

Read updated geometry/shaders guidance and fundamentals camera setup. No shader or WebGL is implemented in these concepts. The package will be available for discovery on the next user turn; its local instructions were readable immediately. Also followed gsap-portfolio-motion's design-first, art direction and verification references.

## Reference and original decisions

North Cloud https://north.cloud/ is the primary art-direction reference. Its desktop/mobile captures from direct inspection in the previous stage remain in `../2026-12-10-north-study/reference/`. Relevant principles: near-black field, oversized quiet typography, structured halftone forms and dramatic contrast. No North asset, geometry, trademark or layout was copied. Both original options use one lime accent (#b9f47e), pale neutral green-white dots, no background noise, no floating particle field, and no text/image overlap.

A / Lamina: three offset open curved leaves. The analytic u/v grid follows the curvature; circles vary in radius/brightness using the surface normal, directional light and position across the surface. Distinct negative space separates all three leaves. Text left / art right on desktop; text and CTA first / art below on mobile. The rhythmic layers refer loosely to music and system boundaries, not to a claimed product architecture.

B / Crossfield: three orthogonal bounded planes. An oblique orthographic camera reveals intersections and depth; points behind another plane are removed by analytic ray-plane occlusion. Surface values differ, and perimeter samples are brighter. Art left in a dedicated field / text right on desktop; artwork first / identity and CTA next on mobile, with both name and CTA visible in the initial 844px frame. The header identifies Lâm immediately.

Recommendation: A. The three open bands have a softer, more ownable musical rhythm and clean mobile silhouette. B is more architectural, with potential ambiguity at its center when animated; later motion review must preserve its face separation.

## Assets and geometry

`make-art.mjs` is the source of all artwork. It creates deterministic projected SVG circles from 3D coordinates; this is a genuine 3D geometry study exported as a static poster, not a running Three.js scene. `art/geometry.json` records point counts, camera vector and projection. A has 10,101 desktop points / 4,425 mobile points; B has 7,225 visible desktop points / 3,032 mobile points after occlusion. Separate mobile sampling uses the same geometry/camera/bounds with fewer rows and larger circles. SVGs remain sharp at high pixel ratios.

`art/a.svg`, `art/b.svg` and `*-mobile.svg` are local decorative posters. These are suitable static/no-JS/reduced-motion fallbacks; later runtime geometry should retain their camera, silhouette and negative space. The decorative figures are aria-hidden. No gradients, bitmaps, glow or random particle placement are used within the object.

`public/media/sky-sheet-store.jpg` is the actual existing product browse capture (see `docs/editorial-redesign.md`). It is used only in the first Selected Work entry, never hero. Existing source facts, project links and employer dates come from `src/data/portfolio.ts`. No CV asset was found under public, so no CV button is shown. Fonts reuse already present local Manrope and Space Grotesk assets; no new font or library installed in the project.

## Motion storyboard, not implemented

| Option | One main motion | Driver | Static / reduced / mobile | Boundary |
| --- | --- | --- | --- | --- |
| A | Slightly separate the three leaves | Short native-scroll range, reversible, spacing increase at most ~10% | Complete poster matching resting silhouette | No pinning, no text movement, no ambient rotation |
| B | Rotate the whole assembly ~6 degrees | Short native-scroll range, reversible | Complete poster at current oblique angle | Preserve face/edge visibility at both ends, no perpetual orbit |

After selection, first build the static page and compare desktop/mobile against these approved frames; only then consider Three.js point buffers/instancing and one GSAP-controlled property. User explicitly asks to wait. No interactive 3D performance or motion acceptance is claimed here.

## Reproduce / review

Serve the repository root at port 4330. Open `/design-explorations/2026-12-10-halftone/` for the comparison gallery, or `a-lamina.html` / `b-crossfield.html` for usable previews. Run:

```
node design-explorations/2026-12-10-halftone/make-art.mjs
node design-explorations/2026-12-10-halftone/capture.mjs
```

Four primary frames are `renders/a-desktop.png`, `a-mobile.png`, `b-desktop.png`, `b-mobile.png`, at exact widths 1440 and 390. Each spans header to first project content. Additional first-view captures are 1440×900 / 390×844. Gallery links original PNGs and full HTML previews. `art/*-detail.png` gives a closer view of the dots at actual rendered scale, not a replacement for mobile checks.

`renders/verification.json` records successful image/anchor loading, no overflow or page errors, object bounds, CTA position and absence of project previews in hero. Final primary desktop/mobile views and artwork crops were visually inspected. Extra checks cover no-JS/reduced motion, no art/text intersection and overflow at 320, 390, 700, 768, 1024 and 1440; this is responsive prototype verification, not full production accessibility or motion acceptance. Independent blind silhouette recognition remains for the user review. No production build/check/E2E suite was run for this isolated HTML/SVG package.
