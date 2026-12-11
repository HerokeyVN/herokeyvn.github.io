# Piano panel fit — 2026-12-11

The closed Piano scene overflowed its inner surface by11px on tall desktops, producing the user's unwanted nested scrollbar. Image max-height now reserves space for the entire panel chrome and caption. The compact-height sizing stays unchanged. Scrollbars are not cosmetically hidden; actual closed surface scrollHeight equals clientHeight.

`geometry.json`: six desktop sizes from701×800 to1920×927 have no inner overflow; mobile390×844 remains a normal stacked document with open notes and no horizontal overflow. Screenshots at1920×927,1905×919 and390×844 were captured on the generated site. Expanded engineering notes retain their explicit reading behavior.

Validation: Nuxt check and build pass; `npx playwright test -g 'all cases deep-link|opaque scenes|responsive matrix'` passes **6 tests (25.1s)** across desktop/mobile. The active scene regression now checks closed Piano fit and confirms a wheel gesture over its media advances document scroll. Existing card/detail and reverse-scroll checks pass. `git diff --check` passes.
