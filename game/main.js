// Pastry Panic GP — browser entrypoint uniting simulation, Three.js renderer, audio and UI.

import * as THREE from 'three';
import { createSoundEngine } from './core/audio.js';
import { createFixedClock } from './core/clock.js';
import { PHASE } from './core/constants.js';
import { TRACK_THEMES } from './core/palette.js';
import { parseQuerySeed } from './core/rng.js';
import { buildBakeryProps } from './render/bakeryProps.js';
import { buildBuntingRopes } from './render/bunting.js';
import { createChaseCamera } from './render/chaseCamera.js';
import { createItemMeshManager } from './render/itemMesh.js';
import { createKartRig, syncKartRig } from './render/kartMesh.js';
import { createMinimap } from './render/minimap.js';
import { createParticleSystem } from './render/particles.js';
import { buildBakeryScenery } from './render/scenery.js';
import { createSceneSetup } from './render/sceneSetup.js';
import { createSkidMarks } from './render/skidMarks.js';
import { buildTrackMeshes } from './render/trackMesh.js';
import { resetRace, stepRaceSimulation } from './sim/raceDirector.js';
import { prepareShotState } from './sim/snapshot.js';
import { TRACKS } from './track/tracks.js';
import { createHudController } from './ui/hud.js';
import { createInputController } from './ui/input.js';
import { createPauseOverlay } from './ui/overlays.js';
import { createResultsView } from './ui/resultsView.js';
import { createTitleView } from './ui/titleView.js';

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const initialTrack = Math.max(0, Math.min(TRACKS.length - 1, Number(params.get('track') || 0)));
const initialSeed = parseQuerySeed(window.location.search);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const setup = createSceneSetup(document.getElementById('viewport'));
const { scene, camera, renderer } = setup;
const chaseCam = createChaseCamera(camera);
const particles = createParticleSystem(scene);
const skidMarks = createSkidMarks(scene);
const itemMeshes = createItemMeshManager(scene);
const input = createInputController();
const sound = createSoundEngine();
const clock = createFixedClock();

const worldRoot = new THREE.Group();
scene.add(worldRoot);

let state = null, world = null, rng = null, kartRigs = [], trackLights = [], boostTex = null;
let prevPhase = PHASE.TITLE, timeSec = 0;

function clearWorldGroup() {
  while (worldRoot.children.length > 0) worldRoot.remove(worldRoot.children[0]);
  kartRigs = []; trackLights = []; boostTex = null;
  itemMeshes.clear(); particles.clear(); skidMarks.clear();
}

function loadRace(trackIndex, seed, playerKartId, startPhase = PHASE.COUNTDOWN) {
  clearWorldGroup();
  ({ state, world, rng } = resetRace(trackIndex, seed, playerKartId, startPhase));
  prevPhase = startPhase;

  const theme = TRACK_THEMES[world.trackDef.themeKey] || TRACK_THEMES.countertop;
  setup.applyTheme(theme);

  const trackBuilt = buildTrackMeshes(world, theme);
  trackLights = trackBuilt.lightMeshes; boostTex = trackBuilt.boostTex;
  worldRoot.add(trackBuilt.group, buildBakeryProps(world.layout), buildBakeryScenery(theme), buildBuntingRopes(world.spline, world.layout.buntingS || []));
  kartRigs = state.karts.map((k) => { const r = createKartRig(k); worldRoot.add(r.root); return r; });

  if (shotMode) {
    prepareShotState(shotMode, state, world, rng, () => {
      for (const k of state.karts) skidMarks.recordKart(k);
      skidMarks.update(0.017);
    });
    const player = state.karts.find((k) => k.isPlayer);
    if (shotMode === 'finish' && player) { particles.emitConfetti(player.x, player.y, player.z); particles.update(0.18); }
    else if (shotMode === 'action' && player) { particles.spawn(player.x, player.y + 0.35, player.z, player.driftTier >= 2 ? '#F59E0B' : '#38BDF8', 18, 8, 5, 0.7); particles.update(0.06); }
    else if (shotMode === 'item') {
      const victim = state.karts.find((k) => k.spinTimer > 0);
      if (victim) particles.spawn(victim.x, victim.y + 0.8, victim.z, '#F59E0B', 20, 10, 8, 0.65);
      particles.update(0.08);
    }
  }
  chaseCam.snapTo(state, world);
  syncAllVisuals(0.016);
  updateUi();
}

const hud = createHudController(document.getElementById('hudRoot'), {
  onUseItem: () => input.queueItem(), onCamera: () => input.queueCamera(),
  onMute: () => input.queueMute(), onPause: () => input.queuePause(),
});
const minimap = createMinimap(hud.minimapCanvas);

const titleView = createTitleView(document.getElementById('titleRoot'), {
  onSelectTrack: (idx) => { sound.unlock(); loadRace(idx, state.seed, state.playerKartId, PHASE.TITLE); },
  onSelectKart: (id) => { sound.unlock(); loadRace(state.trackIndex, state.seed, id, PHASE.TITLE); },
  onStart: (idx, id) => { sound.unlock(); loadRace(idx, state.seed + 1, id, PHASE.COUNTDOWN); },
});
const pauseView = createPauseOverlay(document.getElementById('pauseRoot'), {
  onResume: () => { if (state.phase === PHASE.PAUSED) state.phase = prevPhase; updateUi(); },
  onRestart: () => loadRace(state.trackIndex, state.seed + 1, state.playerKartId, PHASE.COUNTDOWN),
  onMenu: () => loadRace(state.trackIndex, state.seed, state.playerKartId, PHASE.TITLE),
});
const resultsView = createResultsView(document.getElementById('resultsRoot'), {
  onNextTrack: () => loadRace((state.trackIndex + 1) % TRACKS.length, state.seed + 1, state.playerKartId, PHASE.COUNTDOWN),
  onRetry: () => loadRace(state.trackIndex, state.seed + 1, state.playerKartId, PHASE.COUNTDOWN),
  onMenu: () => loadRace(state.trackIndex, state.seed, state.playerKartId, PHASE.TITLE),
});

function updateUi() {
  titleView.setVisible(state.phase === PHASE.TITLE);
  pauseView.setVisible(state.phase === PHASE.PAUSED);
  if (state.phase === PHASE.FINISHED) resultsView.show(state); else resultsView.hide();
  hud.update(state, world.trackDef.name, sound.isMuted());
  if (!document.getElementById('hudLayer').hidden) minimap.draw(state, world);
}

function syncCountdownLights() {
  for (let i = 0; i < trackLights.length; i++) {
    const mat = trackLights[i].material;
    if (state.phase === PHASE.COUNTDOWN) {
      const lit = Math.ceil(state.countdownTimer) <= 3 - i;
      mat.emissive.set(lit ? '#EF4444' : '#000000'); mat.emissiveIntensity = lit ? 1.8 : 0.1;
    } else if (state.phase === PHASE.RACING && state.raceTime < 1.5) {
      mat.emissive.set('#22C55E'); mat.emissiveIntensity = 1.8;
    } else if (state.phase === PHASE.FINISHED) {
      mat.emissive.set(['#22C55E', '#FBBF24', '#22C55E'][i % 3]); mat.emissiveIntensity = 1.6;
    } else mat.emissiveIntensity = 0.05;
  }
}

function syncAllVisuals(dt) {
  for (let i = 0; i < state.karts.length; i++) syncKartRig(kartRigs[i], state.karts[i], timeSec);
  itemMeshes.sync(state, timeSec);
  syncCountdownLights();
  if (boostTex && !reducedMotion) boostTex.offset.y = -(timeSec * 0.9) % 1;
  particles.update(dt); skidMarks.update(dt);
  chaseCam.update(state, world, dt, timeSec, reducedMotion);
}

window.__PASTRY_GP__ = {
  getState: () => state,
  startRace: (t = 0) => loadRace(t, initialSeed, state.playerKartId, PHASE.COUNTDOWN),
};

loadRace(initialTrack, initialSeed, 'berry', shotMode ? PHASE.COUNTDOWN : PHASE.TITLE);
titleView.setSelection(initialTrack, 'berry');

function frame(nowMs) {
  requestAnimationFrame(frame);
  if (shotMode) { renderer.render(scene, camera); return; }
  const meta = input.consumeMeta();
  if (meta.mute) sound.toggleMute();
  if (meta.camera) chaseCam.cycleMode();
  if (meta.pause) {
    if (state.phase === PHASE.RACING || state.phase === PHASE.COUNTDOWN) { prevPhase = state.phase; state.phase = PHASE.PAUSED; }
    else if (state.phase === PHASE.PAUSED) state.phase = prevPhase;
  }
  let stepped = false;
  const beforePhase = state.phase;
  clock.advance(nowMs, (dt) => {
    stepped = true; timeSec += dt;
    stepRaceSimulation(state, world, rng, input.readDrive(), dt, sound);
    while (state.effects.length > 0) {
      const fx = state.effects.shift();
      if (fx.kind === 'confetti') particles.emitConfetti(fx.x, fx.y, fx.z);
      else particles.spawn(fx.x, fx.y, fx.z, fx.color, fx.count);
    }
    const p = state.karts.find((k) => k.isPlayer);
    if (p) {
      if (!reducedMotion) skidMarks.recordKart(p);
      if (p.drifting && p.driftTier > 0 && !reducedMotion) {
        particles.spawn(p.x, p.y + 0.25, p.z, p.driftTier === 3 ? '#EF4444' : p.driftTier === 2 ? '#F59E0B' : '#38BDF8', 1, 4, 2, 0.28);
      }
      sound.updateDrive(Math.abs(p.speed) / 42, p.drifting, state.phase === PHASE.RACING);
    }
    if (beforePhase !== PHASE.FINISHED && state.phase === PHASE.FINISHED && p) particles.emitConfetti(p.x, p.y, p.z);
  });
  if (!stepped && state.phase === PHASE.TITLE) timeSec += 0.016;
  syncAllVisuals(0.016); updateUi(); renderer.render(scene, camera);
}
requestAnimationFrame(frame);
