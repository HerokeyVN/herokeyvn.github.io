# Ordered dithering — static design review, 2026-12-10

Approved by Lâm: “chốt, oke đó”, 2026-12-10. The user then requested direct implementation and the expanded GSAP animation map. Current production contract: `docs/ordered-redesign.md`; evidence: `design-explorations/screenshots/ordered/README.md`. This review package remains unchanged as the approved static reference. The earlier circle-based A/B studies are superseded.

## Deliverables

- `concept.html`: usable HTML/CSS prototype; native scrolling, real anchors and real outbound links, no JavaScript needed.
- `index.html`: comparison page with both full review frames and visible grayscale → dither pipeline.
- `renders/desktop.png` at 1440px width; `renders/mobile.png` at 390px width. Both extend from header through the first Selected Work entry. Additional first-view PNGs show 1440×900 / 390×844.
- `art/desktop-grayscale.png` and `mobile-grayscale.png`: actual original software 3D grayscale renders.
- `art/desktop-dither.png` at 720×540 and `mobile-dither.png` at 346×282: final two-color posters.
- `art/render.json`: mesh count, camera, threshold matrix, palette and grid metadata.

Sky Sheet Store image, logo and preview first occur within Selected Work. Hero only introduces Lâm / HerokeyVN, Backend Developer, exact requested supporting sentence, View work CTA and the original sculptural artwork. No CV button: no verified file found under public. Desktop puts the object next to text; mobile puts identity/CTA before the object. Text, navigation and CTA remain semantic/selectable HTML outside any raster process.

## Actual rendering pipeline

`render-object.mjs` creates three offset curved plates with thickness: 25,974 vertices / 51,936 triangles. It projects the mesh through an oblique orthographic camera, rasterizes triangles, resolves visibility with a z-buffer and computes grayscale lighting from surface normals and a directional light. Top/bottom/edge surfaces produce the depth cues before any dithering. This is a software-rendered static 3D mesh, not an active Three.js scene.

The grayscale image is sampled at the center of each fixed 3×3 pixel cell. For a grid coordinate `(gx, gy)`:

```
Bayer4 = [[0,8,2,10], [12,4,14,6], [3,11,1,9], [15,7,13,5]]
threshold = ((Bayer4[gy % 4][gx % 4] + 0.5) / 16) * 255
cell = grayscale < threshold ? 0 : 226
```

Every covered cell is painted fully in one value; outside the silhouette the poster is transparent and exposes the dark hero. Black ink is RGB 0/0/0; light substrate is RGB 226/226/226. Square size never depends on lighting. No circle sprites, stippling, randomness, blur, bloom or noise. The dither matrix stays anchored at the poster's top-left. Mobile is re-rendered from the same mesh/camera at 346×282, then independently quantized on the same 3px grid; the desktop image is not merely shrunk. Both primary mockups display their poster at native dimensions. Other viewport widths preserve square proportions with pixelated image sampling; exact 3 CSS-pixel cells are only claimed at the supplied primary frames.

`build-art.mjs` executes the renderer in headless Chromium canvas, writes the pre-dither and post-dither PNGs and metadata. The prototype itself references the PNGs only: no canvas/script rendering, Three.js imports or new dependency.

## Art direction / source

Near-black hero, monochrome type/controls and a large original sculpture are informed by North Cloud https://north.cloud/ . Actual desktop/mobile reference inspection and captures remain in `../2026-12-10-north-study/reference/`. No reference artwork, mesh, brand, logo or layout was copied. The musical rhythm of the curved plates is original and only an abstract identity device, not a claim about deployed system architecture.

Professional content and URLs come from `src/data/portfolio.ts`. Existing `public/media/sky-sheet-store.jpg` is the genuine browse capture, dated December 2026; provenance in `docs/editorial-redesign.md`. Product colors are retained only in Selected Work. Existing local font assets and base prototype typography from the previous isolated concept are reused.

13 upstream Three.js skills were installed during this turn at `/home/key/.codex/skills`, pinned to CloudAI-X/threejs-skills commit `0e181866f095b5f06d005133876e926515390d95`. Existing versions were backed up to `/home/key/.codex/skill-backups/threejs-install-20261210-205225/previous`. The system helper performed the installation. Updated geometry/shaders and fundamentals instructions were read. The package is discoverable on the next turn; no project dependency was installed.

## Verification

Serve repository root at port 4330; run:

```
node design-explorations/2026-12-10-ordered-dither/build-art.mjs
node design-explorations/2026-12-10-ordered-dither/capture.mjs
```

Primary desktop/mobile render images were inspected visually for silhouette, negative space, reading order and the first project transition. `renders/verification.json` records no page errors, successful font/image loading and anchors, no horizontal overflow or art/text intersection, CTA visible in the first view and no project image in hero. `renders/responsive.json` additionally checks 320, 390, 700, 768, 1024 and 1440px with JavaScript disabled and reduced motion enabled. An intermediate-width overflow introduced by intrinsic image width was caught and corrected with bounded grid columns and responsive heading sizing before final capture.

`renders/dither-proof.json` records palette values exactly `[0,226]`, zero nonuniform cells, zero palette violations and zero Bayer-threshold mismatches for both poster sizes. Tests compare generated pixels with the requested algorithm; this verifies the effect itself, not merely file existence.

No production source, dependencies, lockfiles or professional facts changed. No production check/build/E2E or interactive WebGL performance acceptance is claimed. Current deliverable is the static review. Await user selection before app edits, Three.js or GSAP choreography. If approved, match static desktop/mobile composition first; test any later motion against these exact posters and preserve these fallbacks for mobile/reduced motion.
