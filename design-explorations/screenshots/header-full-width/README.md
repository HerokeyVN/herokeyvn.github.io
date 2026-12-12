# Full-width header — 2026-12-11

User reported the header background cut short at both sides. The sticky outer header now spans the viewport, with a separate inner content container aligning logo/navigation to the main grid. Main content keeps its original container. No new animation or header height change.

Production screenshots:
- `desktop-fidt.png` / `desktop-detail.png`: 1920×927.
- `reported-browser-fidt.png` / `reported-browser-detail.png`: 1905×919 usable content area, matching the supplied 1920×1080 screenshot after browser chrome and the 15px scrollbar.
- `mobile-fidt.png` / `mobile-detail.png`: 390×844.

`geometry.json` confirms header left0/rightviewportWidth, matching logo/content left alignment, no horizontal overflow, and header hit-testing at both edges. Height remains101px desktop and83px mobile. Actual FIDT and detail renderings were reviewed.

Nuxt check/build and `git diff --check` passed. Complete existing desktop/mobile suite: **22 passed (45.2s)**.
