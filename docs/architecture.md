# Architecture

Nuxt 4 static portfolio.

## Layers

- `app/data/` - portfolio facts (`portfolio.ts`), scene IDs (`chapters.ts`), case notes.
- `app/pages/` - home chapter composition and case detail routes.
- `app/components/` - inspector link, precision cursor, project visuals/widgets, technical story.
- `app/scripts/chapter-clock.ts` - the single motion clock: scroll milestones, DOM timelines, HUD state, chapter navigation (adjacent scroll, non-adjacent particle morph jump), hero idle rotation.
- `app/scripts/preloader.ts` - resource-aware skippable opening.
- `app/scripts/roll-hover.ts` - header-style letter-roll labels.
- `app/lib/particles/stage.ts` - persistent ASCII glyph particle stage (pitch 6.5, rim 2.5), deterministic morph between scenes.
- `app/lib/v7/source-engine.js` - canonical V7 scene evaluators, kept as one vendored engine file by design; do not split or substitute scenes.
- `app/plugins/motion-director.client.ts` - shared-media case route transitions.
- CSS: `base.css` (tokens/base), `sections.css`, `case.css`, `cinematic-v7.css` (film chapters, stage, HUD, mobile layout).

## Rules

- Particle morph is real spatial travel; never crossfade or opacity-only scene swaps.
- One scroll clock syncs Three.js, GSAP DOM timelines and HUD; reverse/seek deterministic.
- Reduced motion and no-WebGL fall back to readable static layout with posters.
- Facts live in `app/data/portfolio.ts`; FIDT is public-safe conceptual only.
