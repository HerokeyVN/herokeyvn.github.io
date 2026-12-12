# Nuxt motion direction — 2026-12-11

User requests design analysis, motion direction, then a full Nuxt/GSAP implementation with cinematic project scenes, card-to-detail shared elements and meaningful technical motion. This supersedes the Astro-only runtime; facts and approved ordered-dither art remain authoritative.

## Audit and options

Existing app: Astro 7, GSAP 3.15, Three.js r186. Four pinned desktop scenes use a single native-scroll scrub clock and opaque vertical covers. Semantic HTML and posters work without JS. Local product images exist for Sky Sheet Store and Piano; E2EE uses a conceptual diagram. There are no internal detail routes; existing project links lead externally, so a shared-element route transition is currently impossible. Eight project destinations and FIDT facts live in `src/data/portfolio.ts`.

A — Cinematic chapters (recommended/implemented): preserve monochrome grotesk type and three-plate Bayer hero. Native vertical scroll stages each complete project; its media becomes the opening media of a real Nuxt detail route. Best continuity with the approved composition.

B — Projection reel: horizontal editorial filmstrip; previews move across the screen and open full-bleed detail. More product-led, but changes the approved navigation/layout.

C — System atlas: spatial service nodes expand into technical pages. Strong backend metaphor, but downplays actual product imagery.

## Creative brief

Audience: hiring collaborators who need to understand Lâm's backend thinking and inspect real products. Signature: cinematic, precise, legible. One dominant beat per viewport. Hero remains identity + original sculpture; Sky first appears in Selected Work. High motion in scene navigation, medium in explanatory diagrams, quiet reading pages. No invented metrics or cryptographic claims, no ambient loops in reading areas.

## Shot list / effect map

| Beat | Before → action → rest | Trigger / owner | Reference / fallback |
|---|---|---|---|
| Identity | lines rise 14–18px, sculpture arrives; CTA always active | short page context timeline | G004 + G014; static HTML/poster |
| Showcase | full incoming opaque scene covers from below; outgoing surface recedes .94 | G016, one pin/scrub timeline, 3 covers with reading holds | stacked mobile/reduced/noJS |
| Open case | capture selected media rect; outgoing copy recedes; persistent media travels to full detail hero; new content settles | G029 shared element, persistent client director; commit actual Nuxt route while bridge survives | immediate native route for reduced motion, direct loads/noJS |
| Return | current detail media travels back into corresponding project media; restore reading label and focus | same director, saved selected-project destination | native Back/anchor if no matching visible media |
| Sheet verification | sample sheet → hash/fingerprint → verification, ordered connectors/packet | G059/G062/G066 scoped detail timeline | all labels and final flow visible |
| E2EE | caller login stays separate; sample plaintext transforms at Signal boundary, Noise carries the packet | G010 + G062; sample labelled, not real encryption | readable final state, no scramble |
| Piano | sample beat advances; playback step lights a corresponding key | G066 conceptual timing diagram; one sequence/replay | static labelled sample |
| FIDT | end-user check in integrating backend → JWT → service-level Admin API check | existing G059/G062 sequence | labels never hidden |
| Links | underline follows hover/focus | G039 | visible focus and normal touch links |

## Route contract

Persistent app-level transition controller (not page-local entrance masquerading as navigation). Clone only the selected media visual; never the accessible action. Keep bridge pointer-events:none, z-index above content/below navigation. Snapshot before Nuxt unmount; page mount/nextTick/fonts/image readiness precede destination measurement. One current operation token; cancel stale animation and remove its clone on new navigation, route error, resize, reduced-motion change or unmount. Use bounded readiness wait; never block navigation indefinitely. Focus destination title or returning project link after settling. Native modified-click behavior remains.

Tokens: hover .2s, outgoing .18s, shared travel .72s power3.inOut, incoming .35s overlapped, reduced instant. Native document scroll; no wheel interception or snap. Real selected preview and detail opening media must match; E2EE diagram is shared consistently.

## Runtime / QA

Nuxt SSR/static prerender for home + three detail routes; facts imported from existing TypeScript data. Components own GSAP contexts, matchMedia and disposal. Existing Astro files are retained as history, not used as the runtime. Tests must cover actual four-scene geometry, shared media in transit, correct destination/Back, rapid navigation, deep links/noJS, keyboard, reduced motion, resize and no duplicate pins. Capture desktop1920×927 and mobile390×844 and a real shared-element intermediate frame/video.
