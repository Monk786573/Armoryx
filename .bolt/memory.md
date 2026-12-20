# Project memory

## Product intent & audience

- Product: **ArmoryX** — minimalist monochromatic single-page site with "armory" theme; native Vite + React app (not iframe/Kage template) for full control and smooth scrolling.
- Prior CyberShield AI page exists as a file but is unused.
- Sleek, production-quality single-page experience with loading/reveal intro and interactive 3D background.

## Brand personality & voice

- Monochromatic minimalist: black/white with a single red accent (`#e11d2e`).
- Distinctive but restrained — effects borrowed from colorful references are always re-constrained to the monochrome/red palette.
- Light theme must feel designed, not inverted: off-white background, near-black text, same minimalist feel; red accent persists in both themes.

## Visual design & UX direction

- Dark theme: pure black background, white text; light theme: soft off-white background, near-black text.
- Red accent reserved for the "X" in the wordmark, section numbers, and hover highlights (hover styling identical in both themes).
- Fixed full-page 3D neon-tubes canvas behind content; tubes follow cursor, re-roll colors on background click (not links/buttons) within the active theme's palette; light theme uses darker tube/light colors for contrast.
- Theme system: CSS variables for all colors; page-wide smooth color transition on toggle; sun/moon toggle in the nav; preference persisted in browser, first visit respects device dark/light preference; loader adapts to active theme.
- Scroll-reactive motion on all devices: tube cluster glides vertically with gentle side sway through momentum scroll; touch devices also idle-drift when still; real cursor/finger takes priority over sway; touch drag steers tubes directly.
- Loading screen: line-drawn bot above thin progress line with red marker ("Arming ArmoryX"), runs once per visit, then site zooms out and fades in.
- Smooth scrolling site-wide; scroll-triggered text/card reveals with staggered timing per section.
- Favicon, tab title, footer branded ArmoryX.
- Top nav is a solid bar (blur removed for performance).

## Decisions, constraints & rationale

- Tubes effect loads from CDN (`threejs-components@0.0.19`) via dynamic import; graceful fallback on load failure; requires internet on first visit.
- Theme changes recolor tubes/lights in place via palette transition — they do not re-initialize the 3D scene (avoids jarring restart).
- **Performance fixes (user reported lag/slow site)**:
  - Capped canvas pixel ratio; standard resolution on desktop, slightly reduced on mobile.
  - Reduced bloom strength (cheaper shader; suits minimalist look).
  - Replaced nav's blur backdrop with solid dark bar (blur caused full-page repaints over 3D canvas).
  - Throttled scroll-follow/touch-steer signals to ~30/s.
- Scroll reaction un-gated from touch-device check; synthetic pointer events filtered by trust.
- Scroll and idle-drift loops share one animation handle with proper cleanup.
- Migrated from iframe template to native React; old binary-particle field and Three.js scene components removed.
- Icon/UI stack: default Lucide-only convention per `.bolt/prompt`; no extra UI/icon packages.
- Auth requirements: none encountered.

## Open questions & assumptions

- Light theme shades are first-pass and untested visually by the assistant — user asked to verify both themes; individual shades may need tuning.
- If performance is still insufficient: next levers are pausing animation when tab is hidden or lowering mobile resolution further — offered, not yet requested.
- Old CyberShield landing file retained but unused — deletion candidate, unconfirmed.
- Click-to-randomize palette behavior within themes — unconfirmed scope.
- Loader duration/copy not user-tuned; motion tuning values (idle-drift speed, touch sensitivity, scroll glide) are first-pass.