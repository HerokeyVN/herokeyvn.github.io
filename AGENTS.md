# Agent Instructions

## Current runtime — Nuxt motion redesign, 2026-12-11
- Latest user explicitly requests Nuxt + GSAP, cinematic showcase, shared-element card → detail routes, and project-specific technical motion. Read `docs/nuxt-motion-direction.md` first, then the approved dither contract below.
- Active runtime: `app/`, `nuxt.config.ts`; Astro source is retained as history. `npm run check` is Nuxt typecheck; build prerenders the home and three detail routes, then exports to `dist` for the existing artifact contract. Do not change Pages settings.
- Keep one native-scroll showcase clock and persistent app-level route bridge; respect SSR/no-JS, mobile/reduced motion, focus restoration and cancellation cleanup. Never replace whole-scene motion with entry fades.
- Active tests: `tests/portfolio.spec.ts` and `tests/case-transitions.spec.ts`. Archived Astro lifecycle test remains in `tests/legacy/ordered-astro-2026-12-11.spec.ts`.
- Verified facts remain in `src/data/portfolio.ts`. Preserve unrelated dirty files. Do not push or deploy.

## Current approved design — 2026-12-10
- Read `docs/ordered-redesign.md` first. Lâm approved the monochrome ordered-dither sculpture mockup and explicitly requested Three.js + the expanded GSAP animation map.
- This approval supersedes the warm-paper, continuous-thread, glyph-route and no-Three.js constraints below for the active homepage. Those specifications/tests are historical, not current acceptance criteria.
- Preserve the approved composition, semantic HTML identity/CTA, fixed Bayer 4×4 square grid, native scrolling and poster fallbacks. Sky Sheet Store first appears in Selected Work. Facts remain in `src/data/portfolio.ts`.
- Active implementation tests are `tests/portfolio.spec.ts`; both older designs are retained under `tests/legacy/`. Preserve unrelated dirty worktree changes. Do not push or deploy.

## Required Reading
- The active design is the 2026-12-05 editorial rebuild; read `docs/editorial-redesign.md` first. The latest user brief supersedes the former Spatial Aperture/glyph composition requirements below.
- Read `docs/agent-handoff.md` before touching source files.
- Complete `docs/review-round-6-open-path-dash-work-order.md` before treating the narrative thread as approved.
- Follow `docs/glyph-thread-implementation-spec.md` for the active typography-thread task.
- Follow `docs/visual-qa-playbook.md` before claiming visual completion.
- Treat `src/data/portfolio.ts` as the source of truth for professional facts.

## Package Manager
Use **npm** with the committed `package-lock.json`.

```bash
npm install
npm run dev
npm run check
npm run build
npm run test:e2e
```

## File-Scoped Commands
| Task | Command |
|---|---|
| Astro/type validation | `npm run check` |
| One Playwright test | `npx playwright test tests/portfolio.spec.ts -g "<test name>"` |
| One browser project | `npx playwright test tests/portfolio.spec.ts --project=desktop` |
| Inspect changed files | `git diff -- <path>` |

## Active Design Constraints
- Preserve the warm paper / charcoal editorial design and verified portfolio facts.
- Public identity is Lâm / HerokeyVN, per the 2026-12-05 brief.
- Do not add Three.js. Keep headings semantic and selectable; SVG illustrations are decorative and `aria-hidden`.
- The active route is tangle → music note beside Selected Work → key beside FIDT → Contact. The old glyph-tracing specification is historical, not the active route contract.
- Never route the thread over body copy, navigation, links, buttons, or project content.
- Preserve native scrolling, reduced-motion behavior, and no-JavaScript content.

## Implementation Boundaries
- Keep future refinements within the requested scope.
- Do not replace manual art direction with a generic routing algorithm.
- Do not weaken visual or geometry tests to hide a production defect.
- The former Spatial Aperture tests are preserved in `tests/legacy/portfolio.spec.ts`. Active editorial behavior is tested in `tests/portfolio.spec.ts`; legacy selectors do not apply to the new design.
- Do not modify professional facts, add invented metrics, push, deploy, or change Pages settings.
- Preserve unrelated user changes in the dirty worktree.

## Definition of Done
- `npm run check`, `npm run build`, and desktop/mobile Playwright tests pass.
- Visual review covers the Round 4 viewport matrix plus Round 6 open-path topology checks and normal-motion forward/reverse recordings at 1920×927 and 390×844.
- Reverse scroll, direct anchor navigation, resize, and reduced motion are verified.
- Update the handoff and screenshot README with evidence and remaining risks.

## Commit Attribution
AI commits DON'T and NEVER include:

```text
Co-Authored-By: (the agent model's name and attribution byline)
```
