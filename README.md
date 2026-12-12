# Lâm / HerokeyVN — cinematic engineering portfolio

> **Quality status — 2026-12-12:** The user rejected the integrated site’s visual quality. Earlier build/test/performance results are technical checks, not design acceptance. See [the current quality review](design-reviews/cinematic-v7/quality-review-2026-12-12/README.md).

Nuxt 4 + Vue + GSAP + Three.js. Typography follows the coupled [design review](design-reviews/cinematic-v7/DESIGN_REVIEW.md); the latest correction restores the original V7 Hero and all scene evaluators. Project imagery begins at Selected Work.

```bash
npm install
npm run dev -- --port 4334
npm run check
npm run build
npm run preview -- --port 4335
npx playwright test
```

Node 22.20, npm and the committed lockfile. The build prerenders home and three `/work/:slug` pages, then exports to `dist/`; existing Pages settings are unchanged.

## Runtime

Latest source restoration: [V7 repair and evidence](design-reviews/cinematic-v7/restoration-2026-12-12/README.md). Current dev preview is **http://localhost:3000/**. Per the latest user instruction, do not run another production build.

- `app/lib/v7/source-engine.js`: original nine live V7 evaluators and unchanged Shield/V builder, extracted into a disposable module. Original Hero restored; no FIDT substitution.
- `app/lib/particles/stage.ts`: full-strength ASCII rendering plus deterministic moving glyphs between live-rendered surfaces. No frozen `.bin` pose runtime. ASCII 6.5 / rim 2.5.
- `app/scripts/chapter-clock.ts`: one measured native-scroll clock controls scene time, morph and HUD; separate cancellable replay. No ambient clock competing with scroll.
- `app/data/portfolio.ts`: verified professional facts. Electron Piano, private FIDT conceptual boundaries and actual project links remain.
- `app/plugins/motion-director.client.ts`: route-aware shared media transitions with cleanup and focus restoration.
- `app/assets/css/cinematic-v7.css`: approved typography and inspector controls; chapter-copy and plain-link backgrounds are transparent.

Mobile, reduced motion, no WebGL and no JS retain original-scene posters and readable semantic content. No iframe or new dependency was added.

## Evidence and remaining verification

[Production walkthrough and QA](design-reviews/cinematic-v7/production/README.md) · [Particle continuity audit](design-reviews/cinematic-v7/PARTICLE_CONTINUITY_AUDIT.md) · [Asset manifest](design-reviews/cinematic-v7/ASSET_MANIFEST.md).

The supplied V7 studio is preserved byte-for-byte under `reference-material/cinematic-v7/`. An independent local study harness retains original evaluators/export. Start it before rebuilding sampled fields:

```bash
python3 -m http.server 4333 --bind 127.0.0.1 --directory design-reviews/cinematic-v7
node scripts/bake-v7-fields.mjs
```

Production does not ship the studio iframe, Tailwind CDN or Three 0.160. Baking uses that original version; the app uses its existing Three r186. The former field baker is historical; the current app evaluates source geometry directly and restores the original Hero.

To reproduce browser evidence against the built site:

```bash
PREVIEW_URL=http://127.0.0.1:4335 node scripts/capture-cinematic-production.mjs
```

An Intel UHD2.5s probe measured16.58ms/frame at1920×927; [hardware video/profile/trace](design-reviews/cinematic-v7/production/README.md) are included. Sustained/device-wide performance, physical trackpad/touch and additional product media remain separate acceptance gates. No push or deployment was performed.
