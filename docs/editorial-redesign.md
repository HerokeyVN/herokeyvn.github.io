# Editorial portfolio rebuild — 2026-12-05

## Authority and content

The user explicitly requested starting over and supplied a new implementation brief. It replaces Concept 03, black cinematic project installations, the empty aperture, and outlined headline tracing. Astro, npm, the committed lockfile, native scrolling, accessibility, verified professional facts, and the open-path topology invariant remain applicable. No deploy, push, or Pages changes are authorized.

The former design components/scripts and its complete tests remain available for reference. `src/scripts/site-thread.ts` already had user edits at task start and has not been touched by this rebuild. Other pre-existing untracked files are also preserved.

Professional facts still live in `src/data/portfolio.ts`. Existing employment dates, responsibilities and project stack records are unchanged. The new brief supplies Lâm as the display name, the homepage ordering and eight-project index. Public project notes are added to the same data source. No numeric success claims, CV button, incomplete case-study route, or unverified contribution claims are shown.

## Design and implementation

- Warm ivory paper, charcoal Space Grotesk, occasional Georgia italic, deep red thread. Product color is confined to project media.
- Hero exposes name, role and Work directly. Sky Sheet Store is a large opening project; E2EE and Piano follow in two desktop columns / three stacked cards on mobile. Every project has its own direct link, summary, role, technical decision and evidence.
- All project cards remain in the DOM; there is no project carousel or hover-only interaction.
- FIDT follows Selected Work. Its public simplified flow explicitly separates end-user authorization in the integrating backend from application/service authorization in the Admin API. `admin_access: true` is shown inside the JWT claim representation.
- Other Work exposes SkyCheckScam and four individual repository links in Messaging and Sky tooling. The report example uses only `demo-player-01` and is explicitly labelled sample data; it makes no image-analysis or detection claims.

## Motion storyboard

| Beat | Reading target | Resting composition / driver | Reverse and fallback |
| --- | --- | --- | --- |
| Hero | Lâm, Backend Developer, View work | Three loose crossing loops in a dedicated right panel; 40% present on arrival, completed through early scroll | Same distance mapping in reverse; full local SVG without JS |
| Selected Work | Lead product and technical decision | An outlined eighth note in heading negative space; then a reserved right gutter | One continuous prefix, no project-state dependency |
| FIDT | Role, progression and authorization responsibility | An open key outline with large bow, shaft and two teeth beside the heading | Same clock and fixed geometry |
| Contact | Email and GitHub | Quiet terminal loop beside heading; links below remain clear | Completed static line with reduced motion |

`src/data/editorial-thread.ts` owns the manual art. `ThreadArt.astro` renders complete fallback illustrations. `src/scripts/editorial-thread.ts` places those unchanged proportions into one document-coordinate path with one M and only C commands. Gutter connectors are authored for the reserved right corridor. One root ScrollTrigger owns the reveal; there is no scroll smoothing, pinning, moving geometry, or per-project draw controller.

At refresh, the controller measures layout and exact path prefixes, then maps ordered heading milestones to arc length. Each connector reserves at least 120 scroll pixels and each non-terminal motif at least 140 before the final reachable-scroll clamp; the regression matrix guards against collapsed intervals. This matters on mobile, where the next heading can already be inside the reading line when the hero finishes. Tick work only reads scroll and writes dash styles. It performs no layout measurement, path-length measurement, or tween creation per update. Partial paint uses a growing dash and a full-length gap with zero offset; completed paths remove the dash. This retains Round 6's no-suffix invariant. `vector-effect` and `pathLength` are intentionally absent so dash and geometry both use document CSS-pixel units.

Refresh runs after fonts and on resize. Reduced-motion changes re-render the complete route. Page-hide cleanup removes its owned trigger/listeners and restores local illustrations; BFCache return reloads the static document to avoid stale disposed state.

## Source and media provenance

Reviewed 2026-12-05:

- [Sky Sheet Store browsing page](https://skysheet.store/sheets): actual browser capture, English UI, 1440×1000. `scripts/inspect-project-media.mjs` produces `public/media/sky-sheet-store.jpg`. The image is a dated product view, not evidence of personal user/download metrics. Footer credits HerokeyVN and Darki9900. Source is private per the brief.
- [FB-Messenger-E2EE README](https://github.com/HerokeyVN/FB-Messenger-E2EE): v0.1.10 removes bundled FCA and requires `loginFca` / `fcaApi`; persistent DeviceStore, Signal and Noise boundaries are documented. The homepage diagram is explicitly conceptual, not a product screenshot. It is not a runnable login example and contains no credentials.
- [Sky Auto Piano source](https://github.com/HerokeyVN/Sky-Auto-Piano/tree/af73abce4244af583c3dd16b31d8cb83b1d6cf40): package version 1.3.14. README confirms the Electron edition is discontinued and points to [NullVoid780/SkyAutoPianoCpp](https://github.com/NullVoid780/SkyAutoPianoCpp). No native-rewrite authorship is claimed. The capture uses the original MIT-licensed HTML/CSS editor renderer pinned to that commit, with a sample melody and original grid DOM structure. Electron services are not executed. Caption explicitly says renderer / sample sheet. Reproduce with `scripts/capture-piano-media.mjs`. This is not a screenshot of a running Windows executable.
- [SkyCheckScam](https://skycheckscam.com/): URL supplied by the user; only community lookup/report framing from the brief is published.
- The four supporting repository URLs are supplied by the user. Detailed technical/ownership claims are omitted pending verification.

## Validation

See `design-explorations/screenshots/editorial/README.md` for actual build, browser, viewport, screenshot and recording results. The active tests retain content, no-JS, accessibility, collision, resize, reverse-scroll, deep-link and rendered-prefix coverage for the new structure. Old glyph counts and stage-specific selectors are preserved as historical tests rather than misreported as passing against a different design.
