# Paper Plane Weather & Wind Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add power-ups, weather system, wind visualization, and enhanced wind physics to the existing single-file paper-plane-react.html.

**Architecture:** Extend the existing React + Canvas 2D codebase by augmenting CONFIG, adding weather/power-up state in useGameState, creating weather/wind/power-up hooks, extending the physics loop for wind zones/gusts/thermals, adding render components for weather particles and wind streaks, and updating the HUD.

**Tech Stack:** Single-file HTML with React 18 (UMD), Babel standalone, Canvas 2D. No new dependencies.

**Spec:** docs/superpowers/specs/2026-12-10-paper-plane-weather-design.md

## Global Constraints

- Preserve single self-contained HTML file with React 18 and Canvas 2D.
- Keep playable with keyboard, mouse, and touch.
- Respect prefers-reduced-motion.
- Keep arrays bounded; remove off-screen/expired objects.
- Reset all new state on restart.
- Use elapsed time for durations.
- Avoid spawning collectibles inside trees or outside playable vertical range.
- Preserve existing best-distance storage and game-over behavior.

## Review Focus

1. Power-up spawn inside tree collision zone → ensure spawn validation rejects overlap.
2. Weather transition snap instead of cross-fade → verify lerp on all weather colors.
3. Wind gusts exceed playable vx range → clamp after wind application.
4. Shield consumed but plane still collides immediately → invulnerability frames after hit.
5. Storm lightning/fog performance drops → cap particle counts, early-out culling.

---

### Task 1: Extend CONFIG and Add Weather/Power-Up Types

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:325-345`

**Interfaces:**
- Consumes: existing CONFIG object
- Produces: extended CONFIG with weather types, power-up configs, wind zone configs, physics multipliers

- [ ] **Step 1: Add weather types enum and transition config**

```javascript
const WEATHER_TYPES = { CLEAR: 0, RAIN: 1, STORM: 2, FOG: 3 };
const WEATHER_TRANSITION_DURATION = 2000;
```

- [ ] **Step 2: Add power-up type definitions**

```javascript
const POWERUP_TYPES = { BOOST: 0, SHIELD: 1, GLIDER: 2, TAILWIND: 3 };
const POWERUP_CONFIG = {
  [POWERUP_TYPES.BOOST]: { duration: 3000, color: '#22d3ee', symbol: '⚡', effect: 'speed' },
  [POWERUP_TYPES.SHIELD]: { charges: 1, color: '#a855f7', symbol: '🛡', effect: 'shield' },
  [POWERUP_TYPES.GLIDER]: { duration: 5000, color: '#22c55e', symbol: '🪂', effect: 'glide' },
  [POWERUP_TYPES.TAILWIND]: { duration: 4000, color: '#fbbf24', symbol: '💨', effect: 'tailwind' },
};
```

- [ ] **Step 3: Add wind zone and gust configs**

```javascript
const WIND_ZONE_CONFIG = {
  thermalStrength: -0.8,
  thermalRadius: 120,
  gustStrength: 0.8,
  gustDuration: 1500,
  gustInterval: 8000,
  streakDensity: 0.3,
};
```

- [ ] **Step 4: Extend CONFIG with new physics multipliers**

Add: `weatherWindMultiplier`, `stormTurbulence`, `rainLiftReduction`, `fogVisibility`, `powerupSpawnDistance`, `powerupSpawnChance`, `maxPowerups`.

- [ ] **Step 5: Verify syntax**

Open file in browser, check console for errors.

---

### Task 2: Add Weather State and Weather Transition Logic

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:398-495` (useGameState hook)

**Interfaces:**
- Consumes: stateRef with distance, weather state
- Produces: state.weather, state.weatherTarget, state.weatherTransition, weather color lerping helpers

- [ ] **Step 1: Add weather state fields to initial state**

Add: `weather: WEATHER_TYPES.CLEAR`, `weatherTarget: WEATHER_TYPES.CLEAR`, `weatherTransition: 0`, `weatherTransitionProgress: 0`.

- [ ] **Step 2: Add getWeatherForDistance helper**

Distance bands: 0-3000 CLEAR, 3000-6000 RAIN, 6000-9000 STORM, 9000-12000 FOG, then cycle.

- [ ] **Step 3: Add weather transition update in game loop**

Lerp weatherTransitionProgress toward 1 over WEATHER_TRANSITION_DURATION when target changes; lerp colors in getTimeColors using progress.

- [ ] **Step 4: Add getCurrentWeatherColors function**

Returns lerped colors between current and target weather palettes.

- [ ] **Step 5: Verify syntax and state shape**

Console.log state.weather and weatherTransition in loop.

---

### Task 3: Add Power-Up State, Spawning, and Collection

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:398-495` (useGameState), `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:550-817` (useGameLoop)

**Interfaces:**
- Consumes: stateRef with obstacles, plane position
- Produces: state.powerups array, state.activePowerups object, spawnPowerup, collectPowerup, updatePowerups

- [ ] **Step 1: Add power-up state fields**

`powerups: []`, `activePowerups: {}` with timer/charge tracking per type.

- [ ] **Step 2: Add spawnPowerup function**

Spawn between obstacle gaps, y in safe range (60 to groundY-100), respect powerupSpawnChance and maxPowerups. Store: x, y, type, bobOffset, collected: false.

- [ ] **Step 3: Add collectPowerup logic**

Check distance < 30 to plane; on collect: create burst particles, apply effect (set activePowerups[type] with timer/charges), show notification text, remove from array.

- [ ] **Step 4: Add updatePowerups in game loop**

Bob animation, decrement timers, expire effects, remove collected/off-screen, spawn new when camera advances.

- [ ] **Step 5: Verify spawn/collect works**

Test flight, watch console for powerup array changes.

---

### Task 4: Implement Power-Up Effects in Physics

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:550-817` (useGameLoop updatePhysics)

**Interfaces:**
- Consumes: state.activePowerups, state.plane
- Produces: modified vx, vy, gravity, boostForce, wind immunity

- [ ] **Step 1: Add active power-up flag checks**

`hasBoost`, `hasShield`, `hasGlider`, `hasTailwind` from activePowerups timers > 0.

- [ ] **Step 2: Apply BOOST effect**

Multiply vx by 1.4 while active; add extra boost particles.

- [ ] **Step 3: Apply GLIDER effect**

Reduce gravity to 0.15; increase boostForce magnitude to -7; reduce airResistance to 0.996.

- [ ] **Step 4: Apply TAILWIND effect**

Nullify negative wind (headwind) contribution to vx; add constant +1.5 vx; show wind immunity indicator.

- [ ] **Step 5: Apply SHIELD in collision check**

In checkObstacleCollisions: if hasShield, consume charge, trigger invulnerability (1000ms), spawn shield break particles, skip game over. Track invulnerability timer.

- [ ] **Step 6: Verify each effect in isolation**

Comment out other effects, test flight feel.

---

### Task 5: Add Wind Zones, Gusts, and Thermals

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:550-817` (useGameLoop)

**Interfaces:**
- Consumes: state.windZones, state.gusts, state.thermals, state.plane position
- Produces: dynamic wind vector per frame, thermal lift when in radius

- [ ] **Step 1: Add wind zone state fields**

`windZones: []`, `gusts: []`, `thermals: []`, `nextGustTime: 0`.

- [ ] **Step 2: Add spawnWindZones function**

Create zones at intervals ahead of camera: each has x, width, baseWindX, baseWindY, type (headwind/tailwind/crosswind/thermal). Spawn 3-5 zones ahead.

- [ ] **Step 3: Add gust system**

Periodic gusts: random direction, strength from WIND_ZONE_CONFIG.gustStrength, duration gustDuration. Apply as temporary windTarget override.

- [ ] **Step 4: Add thermal system**

Invisible rising air columns: when plane.x in [thermal.x - radius, thermal.x + radius] and plane.y > thermal.y, apply upward force thermalStrength.

- [ ] **Step 5: Integrate into physics loop**

Combine base wind + zone wind + gust wind for frame wind vector. Apply thermal lift if in thermal. Lerp plane.wind toward combined target.

- [ ] **Step 6: Verify wind feels varied but fair**

Test long flight, ensure vx stays in [minVx, maxVx].

---

### Task 6: Add Weather Particle Systems (Rain, Storm, Fog)

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:550-817` (useGameLoop), `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:1088-1219` (render components)

**Interfaces:**
- Consumes: state.weather, state.weatherTransitionProgress, state.camera
- Produces: state.weatherParticles (rain drops, storm debris, fog wisps), WeatherParticles render component

- [ ] **Step 1: Add weatherParticles to state**

Array of {x, y, vx, vy, size, life, type, opacity}.

- [ ] **Step 2: Add spawnWeatherParticles**

Per frame, spawn based on weather type and transition progress. Rain: drops with gravity. Storm: drops + leaves/debris with turbulence. Fog: slow horizontal wisps. Clear: none.

- [ ] **Step 3: Add updateWeatherParticles**

Move, fade, cull off-screen. Cap at 300 particles.

- [ ] **Step 4: Create WeatherParticles render component**

Draw rain as lines, storm debris as rotating rectangles, fog as low-opacity circles. Render after clouds, before obstacles.

- [ ] **Step 5: Verify performance and visuals**

Test each weather type, check particle count stays bounded.

---

### Task 7: Add Wind Visualization (Streaks, Gust Indicators, Thermals)

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:1088-1219` (render components)

**Interfaces:**
- Consumes: state.wind, state.windZones, state.gusts, state.thermals, state.camera
- Produces: WindStreaks, GustIndicators, ThermalIndicators render components

- [ ] **Step 1: Create WindStreaks component**

Animated lines flowing in wind direction. Density from WIND_ZONE_CONFIG.streakDensity. Color lerped by weather. Render after clouds, before obstacles.

- [ ] **Step 2: Create GustIndicators component**

Brief expanding rings at gust origin with directional arrow. Fade over gustDuration. Render above obstacles.

- [ ] **Step 3: Create ThermalIndicators component**

Subtle rising particle columns at thermal positions. Gentle pulsing. Render after ground, before plane.

- [ ] **Step 4: Integrate all three into render loop**

Call in correct z-order.

- [ ] **Step 5: Verify visibility and reduced-motion**

Check prefers-reduced-motion disables streak animation.

---

### Task 8: Update HUD for Weather, Wind, and Active Power-Ups

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:1221-1275` (GameCanvas JSX)

**Interfaces:**
- Consumes: state.weather, state.wind, state.activePowerups, state.weatherTransitionProgress
- Produces: updated HUD JSX with weather chip, wind compass, power-up effect chips

- [ ] **Step 1: Add weather display chip**

Show weather name (Clear/Rain/Storm/Fog) with icon, transitioning color during change.

- [ ] **Step 2: Enhance wind indicator**

Replace simple arrow with compass rose: N/E/S/W labels, needle pointing wind direction, length proportional to strength. Color by weather.

- [ ] **Step 3: Add active power-up chips**

Horizontal row below HUD: each shows icon, remaining time bar (or charge count for shield), colored by type. Fade out when expired.

- [ ] **Step 4: Add power-up collection notification**

Brief floating text at screen center: "POWER-UP: BOOST" etc. Queue multiple, stack vertically.

- [ ] **Step 5: Verify layout on mobile**

Test responsive widths, ensure chips don't overlap.

---

### Task 9: Extend Reset and Cleanup for New State

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:478-493` (resetGame), `C:\Users\Admin\Desktop\New folder\paper-plane-react.html:398-495` (useGameState init)

**Interfaces:**
- Consumes: all new state fields
- Produces: complete reset of weather, power-ups, wind zones, particles

- [ ] **Step 1: Reset all new fields in resetGame**

weather, weatherTarget, weatherTransition, weatherTransitionProgress, powerups, activePowerups, weatherParticles, windZones, gusts, thermals, nextGustTime, powerupNotificationQueue.

- [ ] **Step 2: Re-initialize on resize**

Ensure initClouds/initStars/initObstacles also re-seed wind zones and thermals for new width.

- [ ] **Step 3: Verify full restart cycle**

Play → crash → restart → verify no stale state, best distance persists.

---

### Task 10: Integration Testing and Polish

**Files:**
- Modify: `C:\Users\Admin\Desktop\New folder\paper-plane-react.html` (full file)

**Interfaces:**
- Consumes: all prior tasks
- Produces: playable build with all features working together

- [ ] **Step 1: Full playthrough test**

Fly 15km+ through all weather, collect all power-up types, verify effects apply and expire correctly.

- [ ] **Step 2: Edge case tests**

- Collect shield, hit tree immediately → invulnerability works.
- Collect glider + boost → gravity reduction + speed boost stack correctly.
- Storm turbulence + thermal → plane doesn't get stuck.
- Rapid weather transitions → no color flashing.
- Resize mid-flight → no state corruption.

- [ ] **Step 3: Performance check**

Console.profile during 5min flight; particle arrays bounded; 60fps on mid-tier device.

- [ ] **Step 4: Reduced motion test**

Toggle OS setting; HUD pulse, wind streaks, instructions pulse disabled.

- [ ] **Step 5: Final syntax validation**

Open in browser, zero console errors.

- [ ] **Step 6: Commit**

```bash
git add paper-plane-react.html
git commit -m "feat: add power-ups, weather system, wind visualization, and enhanced wind physics"
```