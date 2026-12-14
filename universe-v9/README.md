# JL Universe V9 — Starlight

The reference is the approved cinematic star-atlas render: silver Corporate at left, violet Orbit near center, the four Collectives on the right, and a bright blue visitor star at lower left.

Preview: https://justineinacay.github.io/Portfolio/universe-v9/

V9 is independent of JL Town and previous universe versions. It renders a real 3D starfield instead of displaying the approved image as a flat backdrop.

## Source files
- index.html: page shell, accessible controls, text and fallback.
- styles.css: cinematic type, labels, panel, mobile dock.
- content.js: seven primary constellations and 23 existing portfolio facts.
- galaxy.js: 3D geometry and shader for deep sharp stars, selected bokeh, spiral regions, semantic constellations and links.
- ui.js: content-grounded portfolio Q&A and interactive star panels.
- app.js: perspective camera, controls, curved guided flight, bloom, focus, optional audio and adaptive performance.

## Visual differences from V8
- Deliberate 7-node art direction based on the reference, but mapped into real X/Y/Z space.
- Brightness follows a long-tailed distribution; most stars are almost invisible, with exceptional rare luminous points.
- Camera-dependent focus distance softens selected foreground and background points; regular stellar cores remain sharp.
- The background now samples 22,500 candidate desktop points (6,500 mobile), plus 120 selectively defocused desktop stars, 7,600 spiral-galaxy points and brighter local concentrations. Actual retained background count is lower because deep voids intentionally remain empty.
- Curved 3D trails, traveling light signals, fine corporate rings and the violet Orbit polyhedron.
- Appearance sliders for glow and density, plus focus and shimmer toggles.

## V9.1 refinement: light, hierarchy and project labels

- **Softer constellation lines:** Each connecting line uses a crisp, thinner core and two extremely faint spatially displaced strands. Additional travel dots use slight defocus, so the line gains a subtle feathered edge without turning into a thick neon beam.
- **More stars, not more noise:** The candidate deep-space field increases from 13,900 to 22,500 on desktop and from 4,600 to 6,500 on mobile. Spiral-galaxy particles and star density around Corporate and the four Collectives have also increased. Most new stars remain extremely faint.
- **Brighter primary narratives:** Corporate and the four Collectives have larger white stellar cores, stronger localized glow and a separate low-intensity atmospheric halo. Orbit retains its own violet color and central connector role.
- **Smaller project labels:** All 47 products have actual keyboard-accessible HTML labels mapped to their real 3D positions. On overview, a small curated set is visible; more appear when the camera focuses on a division, with basic collision avoidance so the seven primary constellation names remain visually dominant. Mobile defaults to a very small number of project labels.
- **Orbit infrastructure cluster:** Nexus, Atmosphere SDK and Constellation are deliberately positioned near Orbit, with a fine violet connection specifically linking Nexus and Atmosphere SDK. The global Atmosphere settings control remains in the header.
- The star counts and optical improvements are static implementation facts, **not measured browser rendering or FPS results**. Visually compare with the approved render and check 390×844 mobile before release.

## Project catalogue added

Each Collective now includes a scrollable project directory with a short definition, project category, development status and individual selectable cards. Project details also exist as distinct **3D stars** around their parent constellation; selecting one flies the camera toward it. Some stars glow more brightly because they are featured projects, but brightness does **not** imply launch status.

The catalogue is defined in `content.js` as `window.JL_V9_DATA.projects`. It is separate from legacy résumé and case-study `facts` so the distinction between professional evidence and product concepts remains clear.

Projects by division:
- Orbit (connector, not a fifth division): 12
- Job Collectives: 3
- Code Collectives: 18
- Creative Collectives: 11
- Civic Collectives: 3

**47 projects total.** The data deliberately uses conservative labels such as In development, Concept, Vision, Design work, Prototype reported, and Status to verify. Do not interpret them as independently verified live deployments or financial outcomes.

The project-aware question guide now answers individual project-name queries and lists projects within a selected division. Direct, shareable links are supported, such as:
- `?collective=code`
- `?collective=civic`
- `?project=project-axis`
- `?project=project-balangayos`

Only add an external project URL if its destination is known to belong to that project. Otherwise, panel actions link to the parent division.

## Controls
Drag to orbit; scroll or pinch to zoom. Select stars or their accessible text labels. Explore resets the overview. Intro launches a guided flight with subtitles. Atmosphere opens appearance controls. The portfolio question field responds from published facts rather than a generative AI service. The contact action uses mailto:justineluisinacay@gmail.com.

Keyboard interaction supports Tab, Enter, Home, Left/Right and Escape. Reduced-motion preferences disable autonomous shimmer and guided flight. Ambient sound begins only after a deliberate click.

## Deployment
Static GitHub Pages build with relative local paths and Three.js ESM pinned to 0.187.0 from jsDelivr. Browsers require import map support, WebGL and network access for the Three.js modules. A future Vite production package should install locally pinned dependencies and include a lockfile.

## Performance
Desktop DPR cap: 1.85. Mobile DPR cap: 1.45. Sustained slow frames trigger a lower quality DPR. Rendering pauses on hidden tabs. These are implementation provisions, not benchmark evidence.

## Verification
Source syntax, DOM selectors and local file references are checked. Live GPU output, shader compilation in a browser, frame rate and exact visual fidelity have NOT been measured. Test at 1920×1080, 1440×900, 768×1024, 390×844 with actual screenshots before promoting.

The original photographic portrait-to-mind cinematic morph has not been ported into V9 yet. V9 concentrates on the approved realistic Explore scene. Previous portfolio versions remain untouched.