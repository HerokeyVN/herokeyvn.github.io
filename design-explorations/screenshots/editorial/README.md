# Editorial portfolio evidence

Date: 2026-12-05 (Asia/Ho_Chi_Minh). Working-tree rebuild over `1f45264`; not committed or deployed.

Design authority: [editorial-redesign.md](../../../docs/editorial-redesign.md). Old glyph captures are historical and are not evidence for this rebuild.

## Reproduce

```bash
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4322
npx playwright test
node scripts/capture-editorial.mjs
node scripts/review-editorial-matrix.mjs
```

The evidence server is Astro production preview, not the development server. Chromium 156 / Playwright 1.64.1 on Linux; desktop and emulated mobile. No physical touch device or Safari/Firefox run is claimed.

## Automated result

- Check: 0 errors, 0 warnings, 9 hints in pre-existing scripts/components.
- Build: passes, one static page.
- Playwright: **18 / 18 passed, 54.4s**, default two workers. Nine checks per desktop/mobile project.
- Content: eight independently linked projects; correct lead-project order; FIDT immediately after Selected Work; explicit authorization boundary; no fake CV or case-study link; local media loads; no page/console errors; no canvas.
- Accessibility: axe WCAG 2.0/2.1 A/AA has no violations. Keyboard focus, skip link, native anchors and no-JS content pass.
- Geometry: every path sample at 3px intervals stays 6px clear of protected text, controls and media at all 15 viewports. One M per assembled route. All authored cubic join tangents align. No horizontal page overflow.
- Timing: each non-terminal interval has at least 100 scroll pixels in the entire matrix. The implementation reserves 120px for connector travel and 140px for motifs; terminal anchors clamp to reachable scroll.
- Normal motion: a 101-position sweep stays monotonic; reverse states match the same forward positions to 0.001px distance. Rendered topology at six partial states per gutter uses 401 `getPointAtLength` / `isPointInStroke` samples: exactly one painted group, starting at zero, no detached suffix, far endpoint unpainted. Two samples are allowed only at the leading cap per Round 6.

## Capture inventory

| Files | Viewports / state | Review |
| --- | --- | --- |
| `1440-{full,hero,work,experience,contact}.png` | 1440×900, reduced-motion complete route | Desktop hierarchy, actual lead product, two secondary projects, readable FIDT diagram and clear contact links |
| `390-{full,hero,work,experience,contact}.png` | 390×844, reduced-motion complete route | Stacked project cards, complete diagrams, labelled sample media, direct CTAs |
| `768-{full,hero,work,experience,contact}.png` | 768×1024, reduced-motion complete route | Compressed desktop layout and stable media |
| `320-{full,hero,work,experience,contact}.png` | 320×700, reduced-motion complete route | Narrowest supported layout, wrapped copy and no tangle/copy collision |
| `<width>-normal-hero.png` | 1920×927, 1440×900, 1280×720, 1180×760, 1024×768, 768×1024, 701×800, 700×800, 601×800, 600×800, 576×800, 430×820, 390×844, 360×800, 320×700 | Normal-motion initial drawing; these are separate from reduced-motion evidence |
| `viewport-matrix.png` | All 15 normal-motion Hero captures in one review sheet | Viewed across desktop, tablet, breakpoint-adjacent and narrow widths |
| `<1920 or 390>-<tangle,note,key,end>-complete-<0.1,0.5,0.95,1>.png` | Early, middle, late and completed landmark states | 32 normal-motion frames. Filename fraction is the landmark's scroll window, not global path fraction. Exact scrollY and drawn distance are in `motion.json` |
| `1920-motion-contact.jpg`, `390-motion-contact.jpg` | 2fps samples extracted from the final recordings | Sampled forward/reverse review; not a claim that every encoded frame was independently inspected |
| `layout.json`, `motion.json` | Runtime layout, measured scroll stops and per-shot scrollY/drawn distances | Authoritative positions; no guessed section offsets |

## Recordings

- `../../recordings/editorial/1920x927-forward-reverse.webm`
- `../../recordings/editorial/390x844-forward-reverse.webm`

Each recording first seeks landmark states for the screenshots, then includes a nine-second continuous native-scroll forward pass and a nine-second reverse pass. The script uses one deterministic scroll clock with no scrub lag. Preview selection is not involved: all projects are normal linked cards.

The initial capture exposed a real mobile defect: knot completion at 160 and note entry at 161 caused a rapid connector draw. Final evidence is regenerated after reserving a 120px connector interval; mobile note entry is now 280. Automated pacing and reverse tests were rerun after this repair. Normal-state captures round scroll upward so a completed frame actually reaches its landmark.

## Visual findings and limits

The knot retains separated loops, the note has its head/stem/flag, and the key has a clear bow and two teeth. Full paths and interrupted states were inspected at real display sizes. Layout corrections are in production, not hidden by test tolerance changes. The E2EE frame no longer clips its lower protocol boxes; 1024px media stays within its grid; 320px hero copy clears the thread.

Piano is an actual pinned editor renderer with sample data, **not a screenshot of a running Windows executable**. No CV was supplied. Supporting shared-repository ownership details and native Piano rewrite authorship are not asserted. Independent human silhouette recognition, real-device performance, and other browser engines remain unverified. Video contact sheets sample the recordings; exhaustive frame-by-frame review is not claimed. User art-direction approval is still separate from implementation verification.
