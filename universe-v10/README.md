# JL Universe V10 — Living Starlight

This is the next iteration of the existing V9 3D universe portfolio, deployed as an independent directory to preserve V9.

Preview: https://justineinacay.github.io/Portfolio/universe-v10/

## What changed

- 12 named corporate employers/client brands, including Kovatron, Millscope, Chainsmoker, Sweet Heart Café, RemoteLineUS, IdeaHub Solutions, W. Bridges, Suzuki, MG, Jetour, DongFeng, and Estetika.
- Each brand has its own navigable stellar node, contextual label, detail panel, 3D camera focus and deep link such as `?brand=brand-kovatron`.
- The original 47 Collectives projects, 7 primary constellation anchors, interactive portfolio chat, and guided flight remain intact.
- Continuous multi-frequency stellar breathing and rare flares, plus a higher background star density, diffuse dust, wispy nebula filaments, and foreground depth.
- Original Atmosphere three-circle official mark, moved to a bottom-left hover-expand control; appearance controls remain functional.
- Universal Collectives Access at bottom right with the official 2026 Collectives master mark. Opens the real Collectives website.
- Semi-transparent glass panels with reduced opacity and blur so star light remains visible through them. Specular highlights respond to pointer position, and the night sky has a subtle, lagged, optical follow-light.
- Adaptive performance and reduced-motion guards remain.

## Travelers through the universe

The subtle header counter is prepared to show **recorded browser sessions**, not an estimated count of individual human beings. It never invents a number. It currently displays an em dash while the analytics API is unavailable.

The existing first-party analytics script (`../assets/portfolio-analytics.js`) uses `../assets/analytics-config.js`. In this repository, its endpoint is currently blank. To activate the counter, first configure and deploy a dedicated analytics service on an authorized server. The existing Supabase `portfolio-analytics` edge function and `portfolio_events` schema can be used; see the existing project setup guides.

The endpoint's public `?mode=count` response must contain a non-negative `unique_sessions` field. This can be computed as `count(distinct visitor_hash)` across events where `event_name = 'page_view'`. Such a count reflects browser sessions, **not reliably unique people**. Frontend only reads this aggregate, while event recording honors Do Not Track, Global Privacy Control, and local opt-out. Do not expose raw visitor identifiers, service role credentials, or row-level tables.

If no analytics endpoint is connected, the counter stays visibly unavailable instead of showing fictional totals. The existing public portfolio total page views may still be displayed elsewhere, but they must not be mislabeled as people.

## Files

- `index.html`: structure and headers.
- `content.js`: original groups/facts/projects plus a separate `brands` registry.
- `galaxy.js`: 3D geometry, shader, bloom stars, nebulous dust and brand nodes.
- `ui.js`: dynamic labels and navigation.
- `app.js`: camera, raycaster, animation loop and linked star fly-to behavior.
- `styles.css`: stable V9 interface foundation.
- `immersive-v10.css`: glass, controls and responsive refinements.
- `immersive-v10.js`: pointer-responsive glass and true traveler count bindings.
- `collectives-mark.svg`: official Collectives 2026 master mark, not substitute art.

## Testing notes

Check at desktop 1920×1080 and 1440×900, tablet 768×1024 and mobile 390×844. Verify mobile bottom floating controls are above the chat form, the starfield moves while idle, light transmits through open panels, reduced-motion disables autonomous breathing, and the 3D project/brand labels remain reachable.

Requires WebGL and Three.js 0.187.0 imported from the existing CDN. Live visual tests and actual FPS measurements are necessary before replacing an existing production portfolio URL.
