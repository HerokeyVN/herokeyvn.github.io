# Agent Instructions

Current runtime: Nuxt 4 + Vue 3 + GSAP + Three.js cinematic V7 portfolio.
Read `docs/architecture.md` first.

- Facts live in `app/data/portfolio.ts`. Public identity is HerokeyVN.
- Preserve the nine V7 scene IDs/order, real particle morph (ASCII pitch 6.5, rim 2.5), Outro Shield/V, and deterministic reverse/seek. Never crossfade scenes.
- One native-scroll clock (`app/scripts/chapter-clock.ts`) syncs particles, DOM and HUD.
- Non-adjacent chapter navigation uses the particle morph jump, not scroll-through.
- Chapter copy/plain links have transparent backgrounds; do not re-add opaque backplates.
- Project demos are temporarily hidden until the owner picks a presentation; keep demo code intact.
- Reduced-motion, no-JS and no-WebGL fallbacks must stay readable.
- Use npm with the committed `package-lock.json`. `npm run check` typechecks, `npm run build` prerenders and exports `dist`.
- Commit messages: `TYPE(scope): summary`, TYPE uppercase, scope lowercase, English imperative, no trailing period. Never include Co-Authored-By.
- Preserve unrelated working-tree changes. Do not merge or deploy without explicit owner approval.
