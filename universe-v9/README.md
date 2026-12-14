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
- About 13,900 desktop background points, 105 bokeh points, 5,950 spiral-galaxy points and regional concentrations. Mobile reduces those counts.
- Curved 3D trails, traveling light signals, fine corporate rings and the violet Orbit polyhedron.
- Appearance sliders for glow and density, plus focus and shimmer toggles.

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