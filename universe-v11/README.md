# JL Universe V11 — The Living Universe

Production candidate for the portfolio of Justine Luis Inacay. The standalone URL is:

https://justineinacay.github.io/Portfolio/universe-v11/

Previous versions remain untouched at `../universe-v10/` and `../universe-v9/`.

## What is implemented

- **Actual WebGL galaxy** using Three.js. A procedurally distributed, slowly rotating central spiral contains 14,200 desktop or 2,850 mobile shader-rendered stars; the galaxy is not a screenshot.
- **One million faint, spatially scattered stars on desktop:** a separate GPU layer contains exactly 1,000,000 positions, packed in typed arrays and drawn as one shader-based points draw call. Its distribution now fills a 3D spherical volume (150–470 world units) rather than a rectangular camera viewing plane, eliminating the unnatural square border. Subtle desaturated colors and much lower alpha keep these distant stars behind the principal constellations visually. The secondary ambient layer is also scattered spherically. Mobile uses 60,000 additional far stars, and performance mode hides the expensive layer. The density slider changes the percentage displayed.
- **Shooting stars:** intermittent meteor heads and moving trailing lines are actual scene objects with a toggle in Atmosphere. They stop with motion disabled or when the page is not active.
- **Simplified visual hierarchy:** the central JL Universe subtitle and the horizon arc are removed. Translucent panels now transmit more of the starlight behind them.
- **Living starlight:** animated stellar radiance, microglints, moving path lights, nebula wisps, distant starfield and local constellation dust. Motion pauses when the tab is hidden and respects the system's reduced-motion preference.
- **Responsive constellation layout:** Corporate, Orbit, Job, Code, Creative, Civic, and Visitor; Orbit remains the connector, not another business division.
- **Corporate experience:** Twelve authored brand records, navigable 3D stars, and separate Overview, Brands, Experience, and Impact views. The Impact view explicitly identifies résumé-reported information.
- **Cinematic camera tour:** Seven authored scenes, keyboard-accessible navigation, start/skip controls, a timed camera path and synchronized on-screen narration. No generated spoken voice is implied.
- **Light-reactive glass:** pointer-driven specular highlights, transparent modal surfaces and optically layered panels.
- **Visitor Observatory:** 47 catalogued projects, 12 named brands, saved client-side constellation progress and a recorded count **only if real analytics are configured**. The count is labelled browser sessions or page views based on the actual backend field returned. A count of distinct people is **not** inferred.
- **Starlight Passport:** saves discovered groups in the current browser using `localStorage`; offers a read-only view of exploration progress and a copyable summary.
- **Atmosphere:** existing 3-circle symbol, star luminosity and density sliders, cinematic depth, twinkling, galactic core visibility, shooting star toggle and a true lower-resolution/lower-density performance mode, with preferences persisted locally.
- **Universal Collectives Access:** existing official Collectives master mark and external link retained.

## Files

- `index.html`: semantic navigation, accessible overlays and interface.
- `styles.css` / `immersive-v10.css`: inherited design tokens and living glass.
- `immersive-v11.css`: responsive V11 presentation, nebula lighting and atmospheric horizon.
- `immersive-v11.js`: navigation state, Observatory, Passport, portfolio proof and settings.
- `galaxy.js`: actual 3D stars, nebulae, galactic core and animated filaments.
- `app.js`: camera, cinematic journey, WebGL scene rendering and adaptive performance.
- `ui.js`: portfolio navigation, authentic project content and saved discoveries.
- `content.js`: career, project catalogue and named corporate experiences.

## Analytics integration needed

The existing first-party analytics code is referenced at `../assets/portfolio-analytics.js`, and its configurable endpoint is `../assets/analytics-config.js`.

**The endpoint is not configured yet.** No traffic total should be displayed until a working service is connected. When configured, the Observatory reads the already-authorized `GET ?mode=count` endpoint. The function may return `total_views` or `unique_sessions`; the UI uses the field's correct label. This avoids presenting page views as distinct people.

## Quality and accessibility

- Reduced-motion media queries disable decorative rotations.
- Core and performance switches have real effects on the Three.js scene.
- All major actions use native buttons; the world also supports pan, orbit, zoom and star selection.
- 3D failure falls back to navigable portfolio content.
- Mobile hides the heavy planetary horizon and moves controls above the dock.
- Visitor Passport data stays on the user's browser, with no claim of server-side sync.

## Suggested manual production checks

1. Open in Chrome, Safari and on iPhone, allow the initial three.js shader compilation, then verify that Corporate opens automatically at desktop width.
2. Select each of the seven constellation labels; verify camera focus, keyboard focus, role descriptions and project cards.
3. Open the corporate Brand, Experience and Impact tabs; ensure they show distinct sets of authored content.
4. Complete or skip the camera journey and confirm the top nav returns to Explore.
5. Open Observatory: project and brand counts should populate; the traffic count should be an em dash until a genuine backend is configured.
6. Visit at least two constellations, reload, and open Passport; discoveries should persist in that browser.
7. Turn off the galaxy core and enable performance mode in Atmosphere to confirm visible scene changes. Check that distant stars reduce. Disable shooting stars and confirm the short meteor trails disappear.
8. Check the universe without the central text and horizon arc, confirming that the broad distracting line is no longer present.
9. Inspect FPS on older desktop GPUs, confirm reduced-motion behavior, and verify the fuller transparent glass retains readable text.
10. Verify the official Collectives link and official JL monogram asset.

Source-file syntax and required element IDs were checked during authoring. A browser-based rendering session has not yet been completed; visual behavior still requires device verification.
