# Portfolio design review — second round

Status: **awaiting user feedback / selection**. The user rejected all three first-round options. No direction is approved for implementation.

The original request remains: three distinct concepts, each showing desktop and mobile from Hero through the first project, using real portfolio facts and available project media, then stop for the user to choose. `gsap-portfolio-motion` remains the design workflow. Work is isolated in this directory; production source and professional facts have not changed.

## Interpretation of feedback

The user said all three options were unsatisfactory but did not identify a specific cause. A non-blocking question asked whether layout, type, color or project presentation was the main issue. These second-round studies are a design hypothesis, not a claim to know the user's taste.

The first round leaned on large typography plus boxed product screenshots. The new round changes the opening medium, page structure, media treatment and transition into Work:

- **A / Open Worlds:** actual project artwork fills the opening canvas. Identity is left-aligned in the landscape; the first project is named within that image. The next section shifts to readable technical copy and real UI evidence. Most atmospheric, but it risks making the portfolio feel game-oriented.
- **B / The Engine Room:** an original SVG illustration of folded code brackets and a key establishes code/identity as the visual idea. The light product-evidence section contrasts with the charcoal introduction. This is a conceptual brand illustration, not an actual FIDT architecture or a WebGL/Three.js scene.
- **C / Independent Practice:** a persistent profile sidebar stands beside the first project. The work gets a large graphic cover with an original note silhouette and an actual UI crop. On mobile the sidebar becomes a compact introduction. This is the current recommendation because backend identity and project presentation remain independently readable.

All three are static, use native scrolling, and show the same verified employment/project facts. There is no continuous red thread, fake metric, fabricated CV or unfinished case-study link. No GSAP motion or production acceptance is claimed at this stage.

## Preview and artifacts

From the repository root:

```bash
python3 -m http.server 4330 --bind 127.0.0.1
node design-explorations/2026-12-10-concepts-v2/capture.mjs
```

Open `http://localhost:4330/design-explorations/2026-12-10-concepts-v2/` for the comparison surface, rationale, trade-offs and individual responsive prototypes.

`renders/{a,b,c}-{desktop,mobile}.png` are the six full-span mockups, at desktop width 1440 and mobile width 390. `*-first-view.png` files show the actual first viewport separately (1440×900 / 390×844). `renders/comparison.png` puts all six on one board. Exact capture heights and browser checks are in `renders/verification.json`.

## Evidence and provenance

- Professional facts: `src/data/portfolio.ts`, unchanged.
- Product screenshot: `/public/media/sky-sheet-store.jpg`, the existing actual browse capture from 2026-12-05.
- Project artwork: `https://skysheet.store/hero/bg_day-1280.jpg` and `bg_night-1280.jpg`, downloaded from the actual project website. Day artwork is used in A; night is an unused exploration asset. This is Sky game artwork used on the product, not art claimed to have been drawn by Lâm.
- Illustration B and the note in C: original inline SVG for these design studies, kept distinct from product evidence.
- Manrope font: Google Fonts / Google Fonts' official Manrope source; the SIL Open Font License is included in `assets/OFL-Manrope.txt`.

## Review performed

All six full mockups and the comparison board were rendered and visually reviewed for hierarchy, image crops, mobile rearrangement and first-project presentation. All six have no horizontal page overflow, all images load, visible internal-anchor targets resolve, and browser console/page errors are empty. The hidden mobile Experience anchor in C was fixed by moving the actual target to a visible employment strip below the case study. Source text joining at hidden line breaks was corrected.

These are design artifacts, not an implemented redesign. No production build, production regression suite, full accessibility audit, motion recording, real-device check, push or deployment was performed for this round. The user's selection is the next required input.
