# The JL Universe V6

Interactive, high-fidelity recreation of the approved sparse constellation render (December 15, 2026). Lives in `/Portfolio/universe-v6/` and does **not** replace the portfolio homepage or JL Town.

## Files

- `index.html` — semantic page, story panels, chat controls, navigation.
- `styles.css` — visual system, crisp stars, Orbit rings, mobile responsive rules.
- `app.js` — master film timeline, linked constellation camera, SVG trails, pan/zoom, keyboard controls and chat.
- `portrait-data.js` — 8,000 approved portrait mask points recovered from the prior JL Universe film.
- `cinematic-particles.js` — one continuous WebGL2/Canvas2D point cloud morphing spark → portrait → mind → galaxies.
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
- **First visit:** the cinematic particle film starts automatically unless reduced motion is enabled. **Skip film** jumps directly to Explore Mode.
- **Replay:** click Replay film, or open `https://justineinacay.github.io/Portfolio/universe-v6/?film=1` to force it on return visits.
- The 45-second base timeline synchronizes the portrait/mind/galaxy morphs, camera travel and subtitles. Optional speech requires the visitor to enable sound and may extend a beat by up to four seconds.
- Bottom question bar provides source-backed answers from content.js. Voice dictation is offered only where browser speech recognition exists. This is **not** a generative AI chatbot.
- Optional ambient sound begins only after a user clicks the sound control.
- Work-with-me links use mailto:justineluisinacay@gmail.com.
- The experience pauses its drawing loop in hidden tabs and honors prefers-reduced-motion.

## Edit your content

All portfolio story records and division summaries are in `content.js`. Keep statuses factual: Live, In development, Vision, Delivered, or unconfirmed. Do not insert unverified results or employer names excluded from the public résumé.

## Deployment

The four files can be committed directly to `universe-v6/` in the existing GitHub Pages repository. No build tools required. Preview:
https://justineinacay.github.io/Portfolio/universe-v6/

## V7 celestial-lighting pass

The V6 page now uses `stellar-atmosphere-v7.js`, a two-layer Canvas renderer beneath the existing portrait morph and SVG constellation atlas.

- Approximately 1,420 distant points and 350 middle-distance points on desktop, in addition to concentrated supporting particles attached to Corporate, Orbit, the four Collectives and the visitor's star.
- Dense regions use spiral/filament sampling with a heavily weighted luminosity distribution, so most points remain extremely faint and only rare stars get bright optical cores.
- Rare bright stars receive tight cached halos and short diffraction spikes, rather than broad blurry light blobs.
- Distant stars have mild parallax while supporting particles follow their associated real story anchors.
- Thin connecting routes now carry both a traveling core and a subdued light aura.
- Mobile uses fewer points, capped pixel density, and a smaller glow treatment.
- Reduced motion stops twinkling and animated lighting; the atlas remains usable.

**Inspect the new sky directly:** https://justineinacay.github.io/Portfolio/universe-v6/?explore=1

**Play the film:** https://justineinacay.github.io/Portfolio/universe-v6/?film=1

These changes improve visual depth and star-light composition. They do not convert the map into a fully volumetric 3D star simulation; full 3D camera and GPU-selective bloom remain a separate production milestone.

## Quality and limitations

Source syntax, data wiring, 8,000 portrait points, film beats and static paths have been checked. **Live GPU/browser screenshot testing and frame-rate measurement were not possible in the authoring environment.** The film uses a persistent 8,000-point WebGL2 particle renderer (4,000 on mobile) with a Canvas2D fallback. The constellation world uses smooth 2.5D camera pan/zoom; this is not yet a full Three.js depth-based spline flight or a verified Kerago-level production rendering. Text answer quality is limited to the published portfolio facts; questions outside the data are answered with an explicit uncertainty disclaimer.

For visual QA, test desktop 1440×900, tablet 768×1024, and mobile 390×844, including panel opening, closing, navigation, chat, reduced motion, touch pinch and browser console.
