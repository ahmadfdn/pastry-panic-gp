// Monotonic sector/lap tracker and wrong-way indicator.

import { TOTAL_LAPS } from '../core/constants.js';

export function updateKartProgress(kart, spline, surfaceResult) {
  const prevS = kart.trackS;
  const newS = surfaceResult.proj.s;

  // Shortest signed delta along closed loop (-0.5..0.5).
  let deltaS = newS - prevS;
  if (deltaS < -0.5) deltaS += 1;
  if (deltaS > 0.5) deltaS -= 1;

  kart.trackS = newS;

  // Mark 3 forward sectors so reversing across start never grants a lap.
  if (newS >= 0.20 && newS < 0.42) kart.sectorMask |= 1;
  if (newS >= 0.42 && newS < 0.68) kart.sectorMask |= 2;
  if (newS >= 0.68 && newS < 0.90) kart.sectorMask |= 4;

  const headingDot =
    Math.sin(kart.heading) * surfaceResult.proj.frame.tx +
    Math.cos(kart.heading) * surfaceResult.proj.frame.tz;
  kart.wrongWay = kart.speed > 5 && headingDot < -0.45;

  let lapCompleted = false;
  let finishedNow = false;

  if (prevS > 0.85 && newS < 0.15 && deltaS > 0 && kart.sectorMask === 7) {
    lapCompleted = true;
    const lapDuration = kart.currentLapTime;
    if (lapDuration > 4 && (kart.bestLap === null || lapDuration < kart.bestLap)) {
      kart.bestLap = lapDuration;
    }
    kart.currentLapTime = 0;
    kart.lap += 1;
    kart.sectorMask = 0;
    if (kart.lap >= TOTAL_LAPS && !kart.finished) {
      kart.finished = true;
      finishedNow = true;
    }
  }

  // Smooth continuous progress for live rankings.
  const effectiveS = kart.sectorMask === 0 && newS > 0.82 ? newS - 1 : newS;
  kart.totalProgress = kart.finished
    ? TOTAL_LAPS + 1 + Math.max(0, 1 - kart.finishTime / 1000)
    : kart.lap + Math.max(0, effectiveS);

  return { lapCompleted, finishedNow, deltaS };
}
