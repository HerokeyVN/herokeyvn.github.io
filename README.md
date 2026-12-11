# HerokeyVN portfolio

A static portfolio for Lâm / HerokeyVN, built with Nuxt 4, Vue, TypeScript, GSAP and an original Three.js sculpture rendered with ordered dithering. Approved design: 2026-12-10.

## Local development

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run check
npm run build
npm run test:e2e
```

## Architecture

- Nuxt prerenders the homepage and three project detail routes to complete static HTML for SEO and no-JavaScript resilience.
- Portfolio facts live in `src/data/portfolio.ts`; components only present that data.
- `app/app.vue`, `app/pages/`, `app/components/` and the existing `src/styles/ordered*.css` implement the approved monochrome composition. Astro components are retained as history.
- `app/plugins/motion-director.client.ts` retains a GSAP Flip media bridge across route changes; project-specific technical timelines live in `TechnicalStory.vue`.
- `src/scripts/sculpture.ts` renders the curved plates to grayscale, then applies a screen-anchored Bayer 4×4 shader with fixed 3px square cells. Three.js is imported on desktop with normal motion only; mobile and reduced motion use the approved static posters.
- `src/scripts/ordered-motion.ts` scopes the GSAP entrance, FIDT connector sequence and group/contact cascade. GPU rendering happens on demand, without an idle render loop.
- `src/scripts/slideshow.ts` controls one pinned desktop Hero → Sheet Store → E2EE → Piano timeline with three vertical transitions, reversible polygon reveal, E2EE-only ScrambleText and accessible hash/focus handling. Mobile/reduced/no-JS use the stacked document; FIDT follows the deck in native flow.
- Native scrolling, selectable headings, reduced motion and complete no-JavaScript content are preserved. Project previews begin at Selected Work.
- Sky Sheet Store uses a local capture of the real browsing page. E2EE uses a labelled conceptual diagram. Piano uses the actual v1.3.14 editor renderer with a sample melody, not a running Windows executable.
- The former Spatial Aperture and editorial-thread implementations remain for reference. Their tests are preserved under `tests/legacy/`; the current contract lives in `tests/portfolio.spec.ts` and `tests/case-transitions.spec.ts` and its production preview uses port 4326.

## Deployment

The GitHub Pages workflow builds `dist/` on pushes to `main`. The repository must use **GitHub Actions** as its Pages source. No server runtime is required.

## Design and implementation notes

See [the approved design and current slideshow map](docs/ordered-redesign.md) and [slideshow evidence](design-explorations/screenshots/slideshow/README.md). Earlier design rounds remain in the handoff as historical records.

Latest scene-cover correction, actual 1920×927 wheel-scroll recording and validation: [scene-cover evidence](design-explorations/screenshots/scene-cover/README.md). Reproduce with `node scripts/capture-scene-cover.mjs` against the production build at port 4331.

## Nuxt cinematic cases

Active direction and storyboard: [motion direction](docs/nuxt-motion-direction.md). Native-scroll four-scene showcase opens three actual `/work/:slug` case routes via a persistent GSAP Flip media bridge. Each detail explains a technical boundary using labelled sample data.

`npm run check` runs Nuxt type validation. `npm run build` statically prerenders all four routes and copies `.output/public` to `dist`; the existing static artifact path is preserved. `npm run preview -- --port 4332` serves the generated site. Node22.20 is supported by the pinned Nuxt4.4.2 runtime. Astro source remains as historical reference.

New route evidence: [Nuxt motion captures](design-explorations/screenshots/nuxt-motion/README.md).
