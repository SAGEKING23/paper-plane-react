# Paper Plane: Power-ups, Weather, and Wind

## Intent

Make each flight more varied and readable without replacing the existing one-button paper-plane game. The player should be able to see what the air is doing, react to weather, and choose whether to detour for a power-up.

## Goals

- Add four collectible power-ups: **Boost** (extra speed), **Shield** (absorbs one tree collision), **Glider** (reduced gravity and a stronger lift boost), and **Tailwind** (temporary wind immunity plus forward speed).
- Cycle through **clear, rain, storm, and fog**, with smooth visual transitions and distinct effects on wind and handling.
- Visualize wind using animated streaks, drifting weather particles, gusts, thermals, and a live HUD compass/readout.
- Give wind meaningful two-dimensional physics: headwinds and tailwinds change horizontal motion, vertical gusts affect lift, and storm turbulence adds movement without making input unresponsive.
- Show collected power-ups and remaining duration/charges in the HUD.

## Non-goals

- No menus, backend, asset pipeline, sound system, or additional libraries.
- No replacement of the existing paper-plane art, tree obstacles, day/night cycle, scoring, or one-button controls.
- No unavoidable procedural obstacle/power-up arrangements.

## Constraints

- Preserve the single self-contained HTML file using React 18 and Canvas 2D.
- Keep the game playable with keyboard, mouse, and touch.
- Avoid per-frame React rendering for decorative particles where practical; existing rendering and state conventions remain.
- Respect reduced-motion preferences for decorative HUD animation.

## Approaches

1. **Full integrated system (selected):** four power-ups, four weather states, weather-aware physics, and layered wind visualization. More gameplay variety and visual feedback, but the largest change.
2. **Minimal system:** two power-ups, two weather states, simple wind arrows, and a stronger wind multiplier. Smaller, but does not deliver the selected depth.
3. **Visual-first system:** emphasize particles and cinematic effects with subtle physics. Attractive, but less responsive to the request for wind-driven gameplay.

The full integrated system was selected.

## Design

### Weather and wind

Weather is chosen by distance bands and cross-fades rather than snapping. Clear weather is calm; rain adds moderate gusts and reduced lift; fog is calm but obscures distant scenery; storms have stronger wind, turbulence, dark skies, rain, and occasional non-damaging lightning. Wind changes smoothly toward a target, with short gust envelopes and localized rising thermals. The plane's horizontal velocity remains within safe playable limits, and its angle follows its actual flight direction.

### Power-ups

Power-ups spawn in open air between obstacle collision zones. They bob gently, glow, and display simple symbols. Collection creates a burst and a short text notification. Timed effects pause when flight is not active and reset on restart. Shield consumes one charge on collision and grants brief invulnerability so the plane cannot immediately collide again. Effects are capped and do not create unlimited forward acceleration.

### Rendering and UI

The canvas draws back-to-front: weather-tinted sky, distant precipitation/fog, wind streaks and thermals, clouds, power-ups, obstacles, ground, particles, plane and shield, foreground weather. The existing HUD gains compact weather and wind displays plus active-effect chips. Instructions briefly explain collectible effects.

### Robustness

Keep arrays bounded, remove off-screen/expired objects, reset all new state on restart, use elapsed time for durations, and avoid spawning collectibles inside trees or outside the playable vertical range. Existing best-distance storage and game-over behavior remain.

## Builder choices

Exact tuning values, collectible spawn spacing, effect colors, and particle counts are left to implementation and will be checked for playability and performance. Verification will include JavaScript syntax validation and a browser smoke test if browser tooling is available.
