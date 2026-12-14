# JL Universe V8 — Three-Dimensional Starlight

This is a standalone, non-destructive 3D preview of the JL Universe. It is published separately from the existing personal portfolio, JL Town, and V6.

**Preview:** https://justineinacay.github.io/Portfolio/universe-v8/

## Why this version exists

The V6 atlas uses layered 2D Canvas and SVG elements. It cannot convincingly reproduce the depth, changing focus and camera parallax of the reference universe.

V8 replaces those background layers with a single real Three.js perspective scene. Star coordinates exist in X, Y and Z; thin filaments and semantic constellations occupy the same 3D space.

## Built-in optical design

- **13,000+ distant sharp points on desktop** and **4,300+ on phones**. Most points are nearly invisible; only a very small fraction are prominent.
- **Rare defocused foreground or background points** with a soft Gaussian point shader, creating bokeh instead of uniform blur.
- **Crisp stellar cores** with hard shader falloff, plus tiny exceptional anchor meshes.
- **Selective UnrealBloomPass**, with a high .95 threshold, low radius and restrained intensity. This is designed to avoid turning all stars into clouds.
- **Meaningful densities** around Corporate, Orbit and the four Collectives, plus visitor blue.
- **Real portfolio satellites** sourced from the 23 established content records, each with a clickable 3D hit target and a factual detail panel.
- **Thin 3D curved constellation links**, dotted trail points and moving light signals.
- **Perspective parallax**: camera orbiting and zooming changes relative position of near and distant points.
- **Adaptive quality**: pixel ratio reduces after prolonged slow frame times, and rendering pauses in hidden tabs.
- **Reduced motion**: automatic shimmer and the guided flight are disabled when requested.

## Files

- `index.html` — semantic shell, pinned Three.js import map, fallback and controls
- `content.js` — preserved, edited-safe V6 portfolio data
- `styles.css` — cinematic typography, overlay navigation and responsive panels
- `starfield.js` — volumetric point shaders, 3D galaxy, real story anchor geometry
- `ui.js` — portfolio navigation, fact panels, source-backed answers, settings
- `universe.js` — Three.js renderer, controls, bloom, raycasting and guided camera spline

No API key or AI service is exposed. Chat currently uses the published content snapshot, **not a generative AI model**.

Three.js is pinned to `0.187.0` via an import map. This preview requires network access to jsDelivr to load the package. A production Vite build should bundle dependencies locally and carry a lockfile.

## Controls

- Drag: orbit camera.
- Scroll or pinch: zoom.
- Click or tap large constellation labels or stars: open stories.
- Home: return to overview.
- Left/right arrow: move through available story groups.
- Escape: close a panel.
- Guided flight: smoothly visit Corporate, Orbit, Job, Code, Creative, Civic and the visitor star using a continuous CatmullRomCurve3 camera path.
- Atmosphere settings: tune glow and star density independently; turn cinematic depth blur and shimmer on/off.
- Chat field: search published professional and project information.

## Publishing and project safety

V8 does not modify `/Portfolio/index.html`, `/Portfolio/jl-town/`, or `/Portfolio/universe-v6/`.

## Test requirements before promoting

1. Open at 1920×1080, 1440×900, 768×1024 and 390×844.
2. Check console and shader compilation; the screen should show crisp stars and brighter nodes within a dark background.
3. Test Atmosphere density 15–100% and glow 0–100%.
4. Confirm distant stars shift less than nearby product nodes while orbiting.
5. Click the visible labels and some individual small stars; their panels must show source-backed stories.
6. Test drag, pinch, scroll zoom, guided flight, Escape, keyboard navigation and reduced-motion mode.
7. Measure frame times (desktop target 60 FPS, phone target 30 FPS), check pixel-ratio adaptation and pause-on-hidden.
8. Verify all descriptive claims against current résumé and product readiness.
9. Validate the mobile bottom sheet, labels, safe areas and chat.
10. Inspect the star field against the user-supplied screenshot. Prefer dark negative space and rare luminous objects over uniformly bright particles.

**Verification note:** Source-level syntax and file wiring have been checked, but the assistant could not obtain a live GPU screenshot or measure actual device FPS during this build. Until those tests pass, this is a production-style development preview, not a finished benchmark-verified reproduction.

## Next production milestone

Port V8 into Vite with pinned npm dependencies and a real `dist/`; then integrate the V6 portrait-to-mind-to-universe morph into this same 3D renderer. The current V8 flight is a world tour, not a claim that the prior 45-second portrait film has already been ported.
