# JL Universe V11 — The Living Universe

Production candidate for the portfolio of Justine Luis Inacay. The standalone URL is:

https://justineinacay.github.io/Portfolio/universe-v11/

Previous versions remain untouched at `../universe-v10/` and `../universe-v9/`.

## Authentic spoken narration (V11.13 — owner recordings published)

The cinematic story now contains complete, first-person English narration from the portrait through Corporate, Job, Code, Creative, Civic, Orbit, the unfinished universe, and the invitation to the next story. The lines live in `story-v11.js` and are also the exact reading prompts in the recording studio.

**Authentic owner recordings, now published.** The user supplied a complete 12-segment voicepack and authorized its deployment. The production manifest `narration/justine-voice.json` contains all 12 enhanced, noise-reduced original performances, re-encoded as AAC LC in `audio/mp4` containers for broad desktop and iPhone browser compatibility. No synthetic voice or generic text-to-speech replacement is used. Public audio is available after a visitor enables narration through the existing sound control.

### Record your voice in the browser

1. Open `https://justineinacay.github.io/Portfolio/universe-v11/?voice-studio=1` in Safari or Chrome on an HTTPS connection. This on-device recording mode stops the 3D rendering loop, which helps microphone quality. **It is not password-protected**; anyone who knows the URL can open a recorder in their own browser, but cannot access your locally stored clips.
2. Permit microphone access and record each of the **12 parts** using the script displayed on screen: one short portrait opening and eleven galaxy chapters. The opening line must fit within about 5.6 seconds so it transitions into the three-dimensional story.
3. Listen to any clip, rerecord it, or delete it. The recordings stay in browser IndexedDB. No microphone audio is transmitted to a server. If the browser storage is cleared or the device changes, local recordings are lost unless you have exported a backup.
4. Choose **Export voicepack** to download a single `justine-voice.json` containing the 12 encoded audio clips and their actual recorded durations. Review this package before publication. Import the same file to resume on another supported browser/device.
5. **Published narration is active.** `universe-v11/narration/justine-voice.json` already contains the owner-approved noise-reduced recordings. To publish future changes, export a new voicepack and replace that repository file. **Published audio is publicly accessible and downloadable**; there is no private voice-cloning backend.
6. Start `?story=1` and tap **Hear Justine's voice + sound** (or the speaker control) to authorize playback. Browsers typically block autoplay audio until a direct interaction. Visitors who do not authorize playback still see the existing cinematic captions and can explore normally.

### Camera and sound synchronization

`voice-narration-v11.js` loads a published voicepack plus any local recording previews. Its `onPortraitPhase('formed')` starts the short spoken introduction as the star portrait appears. In the actual galaxy journey, the camera director calls `onChapter(beat)` once for each authored scene. When a recording is longer than the originally estimated chapter, the director automatically **extends that camera beat** by its recorded duration plus a natural one-second tail. The existing Web Audio atmosphere softly ducks while the voice is speaking, then returns. Stop, Skip, mute, or switching tabs properly pauses/stops narration. No generic text-to-speech voice is presented as Justine.

All 12 enhanced recordings are now committed to the production voicepack. The original enhanced WebM/Opus package was preserved as a separate downloadable source file; the public site serves AAC versions of those same cleaned performances to improve support across Safari, Chrome, Firefox, and iPhone browsers. On the public portfolio, the published enhanced recordings take precedence over any earlier raw takes cached in the visitor's browser; the recording studio still prefers local clips for editing and preview. The player revalidates `justine-voice.json?v=3`, recovers the current chapter after slow loading, and uses the existing visitor-gesture sound control. Studio recording support continues to use built-in `MediaRecorder`, microphone permission and local `IndexedDB`. **A complete live browser playback check remains necessary**; repository verification and simulated player tests do not establish device-specific audio compatibility.

## Continuous star-to-universe handoff (V11.11)

The portrait introduction no longer uses a simultaneous 2D star dispersal and separate 3D dispersal that could diverge and produce a visual cut. It is now one overlapping, renderer-to-renderer transition:

1. **Portrait forms and holds:** the original V6-derived photo mask remains 8,000 visible points (4,000 on mobile) with no photographic backdrop.
2. **Same-position crossfade:** from about 5.0 to 6.3 seconds, the Canvas2D dots stay at their original screen coordinates while the exact corresponding Three.js 3D source points become visible there. The underlying space appears through a gradually clearing veil. Only opacity changes at this stage.
3. **One real 3D dispersal:** the GPU star mesh begins moving into the persistent galaxy at about 6.1 seconds. The Canvas2D face is fully transparent by about 6.3 seconds. The GPU executes the actual movement; there is no second independently animated 2D scatter.
4. **Continuous camera push:** the real camera begins a restrained approach through the dispersing stars from about 6.4 seconds and enters the existing cinematic camera rail before the overlay is removed. The narration stays visible over the live universe and fades away gently. No full-screen flash, scene replacement, or center-line reset is used.
5. **Release into the story:** the 3D scene continues running below the transparent opening layer, then the full 11-chapter camera flight takes over without snapping the camera back to the home pose.

The normal portrait cinematic is approximately **9.4 seconds**. There is no progress bar. Audio follows the existing opt-in system, including the soft portrait-release sweep. Source WebGL initialization has a bounded hold rather than making the stars disappear into an empty sky: if a scene never initializes, the legacy 2D scatter fallback releases the UI rather than trapping visitors. Reduced-motion preferences continue to bypass automatic cinematic playback.

**Engineering and performance:** `galaxy.js` has a `uHandoff` alpha uniform for the portrait continuum, independent of `uTravel` world-space dispersal. `portrait-v11.js` controls both on the same timeline, including the veil and caption. `app.js` owns the real camera approach and prevents the automatic corporate panel from obscuring an active film. Once the 2D canvas is fully transparent, its thousands of dots stop redrawing, leaving the GPU and camera with the frame budget.

**Verify in a real browser:** test the full `?story=1` entry, fast and slow 3D load, replay from an already-explored constellation, Skip during the opening and final transparent frames, resizing/mobile, reduced motion, and Safari WebGL. The renderer implementation and timing can be unit-simulated, but visual continuity and GPU timing require actual browser inspection.

## Career-panel polish and narrative project inquiries (V11.10)

### Corporate and professional experience

The career panel has been redesigned for readability. Company names, roles and periods now occupy **separate, wrapped lines** in full-width brand rows, with clearer vertical rhythm, smaller decorative ornaments, restrained glass and an accessible sticky footer. This fixes the overflowing compressed two-column company cards seen on smaller screens.

The four career tabs now have genuinely different views:

- **Overview:** concise, role-aware editorial summary and grounded metrics with a link into the complete list.
- **Brands:** full-width list of organizations and roles, without compressed overlapping labels.
- **Experience:** readable role-by-role chronology and portfolio descriptions.
- **Impact:** authored career facts with an explicit evidence/verifiability caution.

The portfolio retains the original corporate roles and dates; no achievements or results have been invented. The division entrypoints now use the owner-specified GitHub Pages websites:

- Job: https://ourjobcollectives.github.io/home/
- Code: https://ourcodecollectives.github.io/home/
- Creative: https://ourcreativecollectives.github.io/home/

Division websites open in a new tab so visitors retain their position in JL Universe. Civic and Orbit continue pointing to the parent Collectives website until dedicated destinations are provided.

### “Tell me your story” inquiry, inside the galaxy

The **A New Spark** visitor panel now opens an in-page modal rather than a `mailto:` email client. Its first, largest field is an open-ended storytelling prompt. Name and reply email are required; project name, type, timing and reference URL are optional. The modal includes keyboard focus management, Escape-to-close, a clear privacy/third-party-delivery consent checkbox, live validation, a spam honeypot, rate limiting, and tab-session draft recovery. Project/collaboration questions in the embedded portfolio guide can also open the same form.

**Delivery configuration and verification:** `project-inquiry-v11.js` sends JSON with `fetch` to the FormSubmit AJAX endpoint associated with the existing public portfolio address. GitHub Pages cannot receive submissions itself. **FormSubmit requires a one-time owner email-address activation** before messages can be forwarded. The portfolio owner must submit a legitimate test through the published form and use the verification message from the service to activate the recipient. Until this is done, **do not represent submissions as confirmed delivered to the owner**. The client only shows success after an explicit acceptance response from the form service and accurately distinguishes acceptance from final inbox delivery. This integration has been tested with a mocked successful provider response; actual end-to-end deliverability has not yet been verified.

**Data:** Drafts stay only in `sessionStorage` in the browser tab and are cleared after a service-accepted submission. The story, name and contact address are sent to FormSubmit, a third-party processor. No passwords or confidential commercial details should be submitted. The form does not require opening an external email app, downloading a file, or leaving JL Universe.

### QA

Check at 375 px, 430 px, tablet and desktop widths. In Corporate, confirm company/role/period wrapping, all four tabs, no unreachable buttons, and the pinned external link. Open A New Spark, type a project narrative, close and reopen it, confirm draft recovery, test invalid email and missing consent, then run a real submission **only after the owner activates the provider**. Inspect both navigation and contact links, keyboard focus trapping, inline submission errors, the confirmation state and preservation of the Three.js world behind the modal.

## The guiding spark and open-space subtitles (V11.9)

The story now has **one leading star** rather than only a moving virtual camera. `story-spark-v11.js` creates a persistent luminous Three.js sprite with a short fading trail; its color follows the official division hues. The guide begins at **the original portrait's first indexed star**, whose 3D destination is anchored to the galaxy center. When the portrait gives way to space, that same point becomes the leading light and travels toward the next constellation slightly *ahead* of the camera. The camera's continuous 3D rail adjusts its look target to follow the spark while retaining constellation-focused compositions. The spark flies into the center of the universe and fades at the final shot. This is an actual world-space point rather than a 2D overlay or a replacement for the portrait's original particles.

The original narration overlay was visually blocking the world, especially at mid-size laptop viewports. `story-v11.css` now places restrained cinematic subtitles near the **bottom left** with a maximum width of 385 px (345 px for tablets, 335 px for phones), smaller type, a light transparent gradient, and no large centered glass panel. The main constellation labels and world-space spark stay visually dominant. The Skip control remains accessible and no progress bar, counter, or timer appears.

**Technical checks:** The same 11-beat camera journey was simulated with a leading spark across 1,071 frames. The head travelled immediately in the opening beat, continued through all authored destinations, and finished at the galaxy center. An isolated Three.js-object lifecycle test checked color changes, motion history, fade out and resource disposal. Visual layout and shader fidelity must still be checked in a real browser.

## Continuous narrative and in-universe awareness (V11.8)

### What was learned from the 67-second visual reference

The submitted recording shows a luminous seed resolving into a particle portrait (approximately 0–9 seconds), a brain-shaped visual metaphor forming from those particles (about 12–19 seconds), and then a transition into a constellation network (roughly 21–50 seconds). A single cinematic visual language carries camera movements, short captions, spatial constellations, and an invitation to interact at the end (roughly 51–67 seconds). **The uploaded .mov contains only an H.264 video stream and no audio stream**; claims about its audio playback cannot be verified from that file.

JL Universe keeps its own subject and meaning: a photographic-point-cloud star portrait of Justine; a career-shaped universe; Job, Code, Creative and Civic Collectives; Orbit as the central connector; and a visitor invited into the same portfolio space. The reference was used to critique continuity, not to copy its graphic identity or content.

### What has now changed in the implementation

- **Continuous 3D camera rail**: `app.js` now uses time-aware, cubic-Hermite interpolation for both camera position and camera target. Each destination shares a first derivative (velocity) with its neighbors, avoiding ease-to-zero at every chapter. Authored offsets give different side, height and depth perspectives around the same actual stars. The opening and finale remain within the same Three.js scene; no HTML-page cuts are made.
- **Sound follows motion**: `cinema-audio-v11.js` adds a low-volume filtered-noise travel layer tied to real camera velocity in addition to the existing formation, dispersal and chapter chimes. It is synthesized locally and entirely opt-in. Browser user-gesture and mute restrictions continue to apply.
- **Location-aware presentation**: A quiet “YOU ARE IN JL UNIVERSE” indicator displays the currently watched constellation, brand, project or wide-space overview. This state derives from the real film beat, selected portfolio star and camera target—not inferred user location, invented data, or a fictional AI service.
- **Contextual on-page guide**: “Where am I?”, “Tell me about this constellation” and “Where can I go next?” use the current real scene context and the existing authored career/project catalogue. The guide remains a deterministic, portfolio-grounded interface; it is **not a live LLM or spoken AI agent**.
- **An ending that stays inside the galaxy**: The conclusion leaves the visitor at the wide-universe camera view, then reveals the on-page question input. There is no redirect, progress bar, hard reset or new page to discover the next story.
- **Previous commitments preserved**: Original portrait-to-3D point identities, 1-million-star desktop dataset, reduced clutter and consistent deep-space background, optional sound, accessible Skip and Replay, and the four official Collectives colors.

### Quality checks

The 11-beat camera path was simulated at 20-ms intervals and completed all destinations. Boundary speeds remained nonzero and close on either side of every internal chapter transition. The journey returned to the intended wide-universe home shot; the existing on-page guide was tested with region-aware questions and the audio API tested with a mocked Web Audio environment. Source syntax was validated. These tests do **not** replace a visual/frame-rate check in an actual browser and do not demonstrate that a sound can start without an explicit browser gesture.

## The opening portrait has been restored

The opening sequence in V11 uses the **original approved Justine studio-photo point cloud from V6**, not a synthetic replacement face. It reads `../universe-v6/portrait-data.js` (8,000 points). **No photograph or background bitmap is rendered in the portrait sequence.** Only the original particle coordinates define Justine's face.

- On the first eligible visit in each browser tab/session, the portrait assembles automatically into Justine's likeness from moving stars, holds for identification, then scatters into the main 3D galaxy after a ~7.5 second introduction.
- **The opening now continues directly into a complete, 11-chapter autobiographical galaxy film**, using the real 3D camera and the existing seven portfolio anchor groups. The authored story lasts about 53.5 seconds after the photo, around 61 seconds total, and can be skipped at any point.
- **Skip to universe** during the portrait and **Skip to universe** during the film immediately restore the interactive portfolio without restarting the animation.
- **My Story / Watch My Story** and the star-shaped replay icon in the header replay the story **starting with the original photographic portrait**. A direct link with `?story=1`, `?portrait=1`, or `?film=1` forces the opening even if already visited.
- `?explore=1`, deep links to a brand/project/collective and `?tour=1` bypass the automatic introduction so navigation is immediate.
- Reduced-motion preferences bypass automatic motion; a requested replay presents the still portrait in a short accessible sequence.
- On mobile the portrait uses 4,000 of the original points to reduce canvas load; the full 8,000 points are shown on desktop. The existing Three.js universe renders behind the overlay and is not replaced.
- The skip and replay controls are actual buttons and the universe is inert during the portrait dialog so keyboard navigation stays focused.

The restored portrait now introduces **“I am Justine Inacay.”** as its central identity line. The following caption introduces his curiosity about how ideas create value; its final thought naturally hands over to the first galaxy caption, which begins **“There, I learned…”**. The camera makes a gentle push into the galaxy before visiting Corporate, removing the earlier pause and repeated introduction.

### The personal story, in order

The first-person chapters now flow from **A Beginning** and **The Work**, through What I Learned, A New Question, People (Job Collectives), Technology (Code Collectives), Creativity (Creative Collectives), Service (Civic Collectives), One Purpose (Orbit), Still Growing (Visitor), and Every Star Has a Story (wide galaxy finale). The scene headings are deliberately **not numbered on screen**.

The film is grounded in the public portfolio's real corporate experience, current project statuses and four division structure. Civic platforms are **explored and developed**, not claimed to be deployed. The film does not invent early childhood experiences, business figures, client results or a recorded voiceover.

**Story timing and direct links:** The opening contains ~7.5 seconds of portrait assembly and release, then 53.5 seconds of timed camera movements and chapter captions. **No timer, progress bar, chapter counter, or visible percentage is shown during the film.** Deep links to specific brands/projects continue to bypass the automatic opening. `?explore=1` opens the atlas immediately; `?tour=1` runs the galaxy portion only.

**Screenplay files:** `story-v11.js` stores the 11 editable chapter texts, timings and camera anchors. `story-v11.css` styles the unhurried responsive narration overlay and subtle skip control, with no cinematic progress indicator. `app.js` directs the actual Three.js camera; `portrait-v11.js` hands off to that story only after the photo's natural completion. The initial portrait and full film are deliberately accessible as separate phases.

### Continuous portrait stars and the one shared galaxy (V11.6)

- The 8,000 original portrait point IDs are also used in one persistent **Three.js Points** mesh. On mobile, both the overlay and scene use 4,000 matching IDs for performance.
- The particle overlay sends the **same indexed 2D destination projections** to the actual 3D galaxy mesh during its release. The animation uses synchronized progress, crossfading the veil over the *existing* sky. At completion the real 3D point mesh remains in the galaxy instead of disappearing or being replaced with a separate photo effect.
- `galaxy.js` owns the permanent 3D star morph in `makeStellarContinuum`; `portrait-v11.js` drives the morph and visual veil; `app.js` binds the shared camera and replay lifecycle.
- All stages share the same deep-space background `#010207` and the real starfield. A receding translucent portrait veil gives way to the already-rendering galaxy.
- The million-position distant starfield is preserved, but **the first-view visible density defaults to 75%**, and secondary ambient stars, decorative spiral particles, nebula wisps and dust clouds are less concentrated. The main Corporate, Orbit, Job, Code, Creative and Civic star identities remain separate and readable.
- **Original procedural cinematic sound design**: optional soft drones, ascending portrait shimmer, formation chimes, dispersal sweeps, and musical-tone transition cues at each of the 11 chapters. Cinematic sound effects are synthesized with Web Audio; optional spoken narration now uses Justine's original recorded voice segments. Sound is **off until the visitor presses Enable cinematic sound in the portrait or uses the speaker button**. This is required by browser audio-autoplay restrictions. The sounds remain silent when disabled, and pause if the page is hidden.
- Atmospheric effects remain configurable; reduced-motion and performance settings are respected.

### Opening scene files

`portrait-v11.css` contains the isolated full-screen particle scene, receding atmospheric veil and optional audio toggle. `portrait-v11.js` handles the indexed particle morph, lifecycle, replay, skip and handoff. `cinema-audio-v11.js` supplies the original Web Audio sound design. No photographic layer is rendered or altered.

## What is implemented

- **Actual WebGL galaxy** using Three.js. A procedurally distributed, slowly rotating central spiral contains 14,200 desktop or 2,850 mobile shader-rendered stars; the galaxy is not a screenshot.
- **One million faint, spatially scattered stars on desktop:** a separate GPU layer contains exactly 1,000,000 positions, packed in typed arrays and drawn as one shader-based points draw call. Its distribution now fills a 3D spherical volume (150–470 world units) rather than a rectangular camera viewing plane, eliminating the unnatural square border. Subtle desaturated colors and much lower alpha keep these distant stars behind the principal constellations visually. The secondary ambient layer is also scattered spherically. Mobile uses 60,000 additional far stars, and performance mode hides the expensive layer. The density slider changes the percentage displayed.
- **Shooting stars:** intermittent meteor heads and moving trailing lines are actual scene objects with a toggle in Atmosphere. They stop with motion disabled or when the page is not active.
- **Simplified visual hierarchy:** the central JL Universe subtitle and the horizon arc are removed. Translucent panels now transmit more of the starlight behind them.
- **Living starlight:** animated stellar radiance, microglints, moving path lights, nebula wisps, distant starfield and local constellation dust. Motion pauses when the tab is hidden and respects the system's reduced-motion preference.
- **Responsive constellation layout:** Corporate, Orbit, Job, Code, Creative, Civic, and Visitor; Orbit remains the connector, not another business division.
- **Corporate experience:** Twelve authored brand records, navigable 3D stars, and separate Overview, Brands, Experience, and Impact views. The Impact view explicitly identifies résumé-reported information.
- **Cinematic camera tour:** Eleven carefully timed authored chapters, keyboard-accessible navigation, replay/skip controls, scene-directed Three.js camera movements and synchronized on-screen captions. A recorded spoken voiceover is **not** included.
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

1. Open in Chrome, Safari and on iPhone: confirm the initial star portrait resembles the original V6 image, stars disperse into the 3D atlas, and the skip/replay buttons work. Test a new tab, refresh, \`?portrait=1\` and reduced-motion mode. After the portrait finishes, verify Corporate opens automatically at desktop width.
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
