# Portfolio concepts — 2026-12-10

Status: **all three directions rejected by the user**. Do not implement these options. The next review is in `../2026-12-10-concepts-v2/`.

The user requested three substantially different options, each covering Hero through the first project on desktop and mobile. `gsap-portfolio-motion` guided the concept-first workflow. All prototypes, styles, screenshots and review notes are isolated in this directory. Production routes, components, styles, animation code, data and tests have not been edited for this task.

## Preview

From the repository root:

```bash
python3 -m http.server 4330 --bind 127.0.0.1
```

Open `http://localhost:4330/design-explorations/2026-12-10-concepts/` for the comparison surface, rationale, trade-offs and links to all six full-size mockups. Individual HTML prototypes are responsive and have direct project, email and in-document links. This local static server uses the repository's existing fonts and media; it is not a deployment.

## Brief and diagnosis

- Audience: recruiters and backend engineers.
- Primary action: reach actual work and inspect one concrete engineering decision.
- Core content: Lâm / HerokeyVN, Backend Developer, identity services, messaging tools, community products; FIDT identity/Admin API experience; lead project Sky Sheet Store.
- Current first view: oversized role text and a decorative knot occupy most of the screen; actual product evidence begins much later. The new options vary how evidence enters the first view and how Hero hands off to Work.
- Source of professional facts: `src/data/portfolio.ts`. No metrics, CV or unfinished internal case study was invented.

## Distinct structures

| Direction | First view | First project | Mobile reorganization | Main trade-off |
| --- | --- | --- | --- | --- |
| 01 / Product Focus | Compact left introduction + oversized actual product at right | Image already introduced; two-column editorial explanation follows | Introduction → compact employment context → product cover → case-study copy | Requires strong product media to sustain the presentation |
| 02 / Engineering Index | Serif name masthead + concise specialization + FIDT strip | Left index and right screenshot/evidence pane | Index becomes short stacked link rows before first-project media | Fastest to scan, less gallery-like and expressive |
| 03 / Resonance | Centered identity + gallery triptych, Sheet Store dominant | Large chapter title below the shared gallery, then product/engineering context | Only the central product remains; secondary media move to later chapters in a full build | Strongest music/project personality, more care needed to keep backend emphasis |

01 and 02 use no thread. 03 uses a local red musical mark at the Work transition, not a continuous site-wide route. Static mockups are the deliverable; GSAP choreography and production animation acceptance have not been implemented or claimed.

Recommendation: **01 / Product Focus**. The real product occupies the first desktop view while role, context and the Work action remain clear. The case-study continuation makes the backend decision visible without relying on animation. This offers the strongest balance for the intended audience.

## Media provenance

- All three use `public/media/sky-sheet-store.jpg`: the actual English browsing-page capture made on 2026-12-05, already in the workspace. It is not a fabricated UI or a new claim about project metrics.
- 03 also uses `public/media/sky-auto-piano.jpg`: the original v1.3.14 editor renderer populated with a sample sheet, explicitly captioned as such. It is not a running Windows application capture.
- 03's E2EE panel is an original, labelled conceptual Signal/Noise boundary illustration based on verified project facts, not a product screenshot.
- Existing contributor credit for Darki9900 is retained. No ownership claim is made about the separate native Piano rewrite.

## Visual review and verification

Run `node design-explorations/2026-12-10-concepts/capture.mjs` while the static server is running. It generates:

- `renders/01-desktop.png` and `01-mobile.png`.
- `renders/02-desktop.png` and `02-mobile.png`.
- `renders/03-desktop.png` and `03-mobile.png`.
- `renders/comparison.png`: all six mockups on one board.
- `renders/review-page.png`: full comparison-page capture.
- `renders/verification.json`: actual browser findings.

Each desktop render is 1440 CSS pixels wide; mobile is 390 CSS pixels. Full-page captures end after the first project and the small prototype review footer. All six renders were visually inspected for hierarchy, image crops, long names and mobile rearrangement. The three designs differ in first-view composition, media arrangement, work navigation, type treatment and section rhythm, rather than only their palette.

Browser checks: all six have no horizontal overflow, all image assets load, fonts settle, internal anchors resolve, Hero and Work are present, and no browser console/page errors were recorded. Mobile word-joining caused by hidden line breaks was corrected. 02 retains a compact three-project index on mobile. 03's side panels are intentionally removed on mobile to preserve one dominant product image.

No production build, end-to-end regression suite, motion recording, real-device test or production accessibility certification is claimed for these static concepts. Those belong to implementation after selection. The user's existing dirty worktree remains untouched outside this new exploration directory.
