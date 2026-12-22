// Fixed-timestep accumulator and tabular clock formatters.

import { FIXED_DT, MAX_FRAME_DT } from './constants.js';

export function createFixedClock(step = FIXED_DT, maxDt = MAX_FRAME_DT) {
  let accumulator = 0;
  let lastMs = 0;
  let started = false;
  return {
    reset() {
      accumulator = 0;
      lastMs = 0;
      started = false;
    },
    advance(nowMs, onStep) {
      if (!started) {
        started = true;
        lastMs = nowMs;
        return 0;
      }
      const rawDt = Math.max(0, (nowMs - lastMs) / 1000);
      lastMs = nowMs;
      accumulator += Math.min(rawDt, maxDt);
      let steps = 0;
      while (accumulator >= step && steps < 6) {
        onStep(step);
        accumulator -= step;
        steps++;
      }
      return steps;
    },
    getAlpha() {
      return accumulator / step;
    },
  };
}

export function formatRaceTime(seconds) {
  const clamped = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const tenths = Math.floor((clamped % 1) * 10);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function ordinal(place) {
  const n = Math.max(1, Math.floor(place));
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}TH`;
  const rem10 = n % 10;
  if (rem10 === 1) return `${n}ST`;
  if (rem10 === 2) return `${n}ND`;
  if (rem10 === 3) return `${n}RD`;
  return `${n}TH`;
}
