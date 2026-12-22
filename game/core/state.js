// Authoritative race state container and event feed helpers.

import { COUNTDOWN_SEC, PHASE, TOTAL_LAPS } from './constants.js';

export function createInitialRaceState({ trackIndex = 0, seed = 1, playerKartId = 'berry' } = {}) {
  return {
    phase: PHASE.TITLE,
    trackIndex,
    seed,
    playerKartId,
    totalLaps: TOTAL_LAPS,
    raceTime: 0,
    countdownTimer: COUNTDOWN_SEC,
    countdownBeat: 3,
    finishedCount: 0,
    wrongWay: false,
    karts: [],
    itemBoxes: [],
    hazards: [],
    projectiles: [],
    effects: [],
    banners: [],
    nextEntityId: 1,
    stats: {
      surgesTriggered: 0,
      shortcutsTaken: 0,
      itemsCollected: 0,
      itemsUsed: 0,
      hitsLanded: 0,
      hitsTaken: 0,
      burnouts: 0,
    },
    results: null,
  };
}

export function pushBanner(state, text, tone = 'info', duration = 1.6) {
  state.banners.push({
    id: state.nextEntityId++,
    text,
    tone,
    ttl: duration,
    maxTtl: duration,
  });
  if (state.banners.length > 3) state.banners.shift();
}

export function pushEffect(state, kind, x, y, z, color = '#FFFFFF', count = 12) {
  state.effects.push({
    id: state.nextEntityId++,
    kind,
    x,
    y,
    z,
    color,
    count,
  });
}

export function tickBanners(state, dt) {
  for (let i = state.banners.length - 1; i >= 0; i--) {
    state.banners[i].ttl -= dt;
    if (state.banners[i].ttl <= 0) state.banners.splice(i, 1);
  }
}

export function computeStandings(karts) {
  return [...karts]
    .sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.totalProgress - a.totalProgress;
    })
    .map((kart, idx) => ({
      place: idx + 1,
      id: kart.id,
      name: kart.name,
      num: kart.num,
      body: kart.body,
      isPlayer: kart.isPlayer,
      finished: kart.finished,
      finishTime: kart.finishTime,
      bestLap: kart.bestLap,
      lap: Math.min(TOTAL_LAPS, kart.lap + 1),
      surges: kart.surges,
      hitsLanded: kart.hitsLanded,
      progress: kart.totalProgress,
    }));
}
