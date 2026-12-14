# The JL Universe V6

Interactive, high-fidelity recreation of the approved sparse constellation render (December 15, 2026). Lives in `/Portfolio/universe-v6/` and does **not** replace the portfolio homepage or JL Town.

## Files

- `index.html` — semantic page, story panels, chat controls, navigation.
- `styles.css` — visual system, crisp stars, Orbit rings, mobile responsive rules.
- `app.js` — Canvas starfield, SVG constellations, animated trails, pan/zoom, intro, camera focus, accessibility, chat.
- `content.js` — visitor-facing copy, seven semantic story groups and 23 existing published portfolio star records.

The default viewport shows the full Explore overview, matching the reference composition. No third-party JavaScript or exposed AI keys are required. Fonts load from Google Fonts with fallback families.

## Layout language

- Vast near-black negative space.
- Corporate = silver-white; Orbit = violet; Job = blue; Code = teal; Creative = gold; Civic = rose.
- A blue visitor spark travels toward Orbit, with a secondary “A New Spark” marker.
- Thin dotted connective trails, precise orbit rings and a restrained wireframe polyhedron.
- Small anchor stars with tight halos; ambient star points stay faint.

## Interactions

- Click/tap a star or its title to open real portfolio facts.
- Drag the map to pan; scroll or pinch to zoom.
- Keyboard Left/Right moves between semantic constellations; Home resets; Escape closes panels.
- Seven progress dots act as direct story navigation.
- Top **Intro** plays an optional guided tour; **Skip intro** returns to the overview.
- Bottom question bar provides source-backed answers from content.js. Voice dictation is offered only where browser speech recognition exists. This is **not** a generative AI chatbot.
- Optional ambient sound begins only after a user clicks the sound control.
- Work-with-me links use mailto:justineluisinacay@gmail.com.
- The experience pauses its drawing loop in hidden tabs and honors prefers-reduced-motion.

## Edit your content

All portfolio story records and division summaries are in `content.js`. Keep statuses factual: Live, In development, Vision, Delivered, or unconfirmed. Do not insert unverified results or employer names excluded from the public résumé.

## Deployment

The four files can be committed directly to `universe-v6/` in the existing GitHub Pages repository. No build tools required. Preview:
https://justineinacay.github.io/Portfolio/universe-v6/

## Quality and limitations

Source syntax, data wiring, and static path checks were performed when V6 was authored. **Live device testing and rendered screenshot comparison against the approved mockup were not possible in the authoring environment.** The page is a crisp 2.5D SVG/Canvas constellation with camera pan/zoom, not the continuous Three.js particle-morph film from older JL Universe versions. A later production pass can extend it with depth and camera spline movement while retaining this art-directed overview. Text answer quality is limited to the published portfolio facts; questions outside the data are answered with an explicit uncertainty disclaimer.

For visual QA, test desktop 1440×900, tablet 768×1024, and mobile 390×844, including panel opening, closing, navigation, chat, reduced motion, touch pinch and browser console.
