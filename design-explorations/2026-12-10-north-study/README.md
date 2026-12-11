# North reference study — stage 1, 2026-12-10

Status: two new directions for user selection; neither approved. This brief supersedes the previous three-option review. No production component, route, data file, dependency, lockfile or animation was changed during this exploration. Existing dirty worktree preserved.

Open `index.html` through a static repository-root server (port 4330 in this session). A is `a-magazine.html`; B is `b-dossier.html`. These are HTML/CSS prototypes, with no JavaScript required. Stage 2 is explicitly waiting for Lâm's choice.

## Audience and comparison

Recruiters should identify Lâm as Backend Developer and reach work immediately. Technical readers should see a real product and a verified engineering decision. Both options use identical hero copy, primary CTA, project order, facts and destinations. A uses image-led asymmetric editorial composition; B uses a compact introduction and project rows with previews. Recommendation: A for early real product visibility and its own visual character.

Read `/home/key/.codex/skills/gsap-portfolio-motion/SKILL.md`, design-first, portfolio-design, backend-portfolio and verification references. Repository authority and current implementation notes were consulted. No thread approval is claimed or needed for these separate static concepts.

## Direct observations

North Cloud inspected live with Chromium at 1440×900 and 390×844. Reference page: https://north.cloud/ . Captures in `reference/` show the desktop/mobile hero and the scrolled Intelligence section. The headline is split into offset groups on a near-black hero, with bright lavender CTA; mobile rearranges the two groups vertically. The subsequent layered content changes to light gray with ruled grids and intersection marks. Signal bars and point-cloud graphics sit beside the intelligence explanation, communicating input signals and layers rather than a shipped application screenshot. Actual assets and layouts from North are not reused.

The existing production build was viewed locally at both primary viewport sizes, served with `dist` as its root so absolute CSS/media paths work. Reference captures `current-desktop.png` and `current-mobile.png` preserve this observation. This is an existing build inspection, not a new app build or production acceptance run. Identity/CTA are readable but the first view is primarily typography and thread; mobile reaches only the Selected Work heading before the first fold. New prototypes put real product media in the hero (A) or a directly adjacent project row (B).

## Facts and media

- `src/data/portfolio.ts` is the source of truth: profile, employers, contribution notes, dates and outbound destinations. Both options include Sky Sheet Store → FB-Messenger-E2EE → Sky Auto Piano; FIDT; SkyCheckScam and all four supporting repositories. No CV is exposed because no verified file is available.
- `public/media/sky-sheet-store.jpg`: actual product browse capture, December 2026; see `docs/editorial-redesign.md`. Reused as an editorial crop in A and project preview in B. Visible website counters are part of the actual product capture, not personal impact claims.
- Sheet verification flow is a simplified diagram based on verified hashing/fingerprinting content verification; encryption is stated separately for protection. No invented internal API steps.
- `public/media/sky-auto-piano.jpg`: pinned v1.3.14 editor HTML/CSS renderer with sample melody, explicitly captioned. It is not a screenshot of a running Windows executable; the Electron project is discontinued. Existing provenance is in `docs/editorial-redesign.md`.
- E2EE uses a labeled conceptual boundary with mock labels, not a runnable TypeScript API. It preserves `loginFca` / `fcaApi`, DeviceStore, Signal message encryption and Noise transport boundaries from verified project notes.
- FIDT keeps end-user authorization at the integrating app; Admin API authorizes application/service access; `admin_access: true` is explicitly a JWT claim. No private endpoints, credentials or business data.
- B's original SVG beat-sequence illustration derives from music tooling. It is decorative and aria-hidden, local to its figure, not a claimed architecture or continuous page thread.
- Manrope uses the existing concept-v2 local font files; Space Grotesk uses the already-installed fontsource assets. No download or dependency addition in this round.

## Motion proposals, not implementation

A: one opening-image clip reveal, once on entry, about 650ms. Static state is the fully visible authored crop; text and CTA remain fixed. B: a single 700ms cobalt emphasis through the local rhythmic sequence, resting at the complete artwork. Both proposals preserve native scroll; reduced motion and no JS retain full content/art. No GSAP or other dependency was added to prototypes. Stage 2 will first match the chosen static design, then implement one chosen effect and verify slow/fast scrolling and resize; consult GSAPify at that stage as requested.

## Capture and review

Run `node design-explorations/2026-12-10-north-study/capture.mjs` while serving the repository root at port 4330. Four PNGs in `renders/` run from header through the first complete project; width 1440 or 390. `*-first-view.png` are additional fold evidence, not substitutes for the four full review frames. Complete HTML previews include the remaining content for working navigation.

`renders/verification.json` records width, frame height, Work section position, font readiness, images, anchor availability, overflow and page errors. All four main views visually inspected. Mobile is recomposed: A stacks introduction/image/case; B reduces the illustration into a horizontal strip and stacks overview → product preview → backend flow. Additional responsive checks at 320, 700, 768 and 1024 px validate no horizontal overflow and successful image loading, not full visual approval at every size.

No production check/build/E2E results are claimed for this isolated design package. Motion, full accessibility auditing, real-device testing and production visual acceptance remain stage-2 work after selection.
