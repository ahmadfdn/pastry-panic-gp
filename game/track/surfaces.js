// Authoritative surface classification: road, curb, offroad, honey, boost, shortcut.

import { CURB_WIDTH, SURFACE } from '../core/constants.js';
import { queryShortcut } from './shortcuts.js';

export function buildSurfaceZones(spline) {
  const boostPads = (spline.def.boostPads || []).map((pad) => {
    const frame = spline.sampleAt(pad.s);
    const latOffset = pad.lateral * (spline.halfWidth - 2.4);
    return {
      s: pad.s,
      x: frame.x + frame.rx * latOffset,
      y: frame.y + 0.04,
      z: frame.z + frame.rz * latOffset,
      tx: frame.tx,
      tz: frame.tz,
      rx: frame.rx,
      rz: frame.rz,
      halfLen: 2.9,
      halfWid: 1.9,
    };
  });

  const honeyPools = (spline.def.honeyPools || []).map((pool) => {
    const frame = spline.sampleAt(pool.s);
    const latOffset = pool.lateral * (spline.halfWidth - 1.6);
    return {
      s: pool.s,
      x: frame.x + frame.rx * latOffset,
      y: frame.y + 0.03,
      z: frame.z + frame.rz * latOffset,
      radius: pool.radius || 4.0,
    };
  });

  return { boostPads, honeyPools };
}

export function classifySurface(spline, shortcuts, zones, x, z, hintS = null) {
  const scHit = queryShortcut(shortcuts, x, z);
  if (scHit) {
    const proj = spline.project(x, z, scHit.shortcut.startS + (scHit.shortcut.endS - scHit.shortcut.startS) * scHit.t);
    return {
      surface: SURFACE.SHORTCUT,
      groundY: scHit.y,
      proj,
      shortcut: scHit.shortcut,
      shortcutT: scHit.t,
    };
  }

  const proj = spline.project(x, z, hintS);
  const groundY = proj.frame.y;

  for (const pad of zones.boostPads) {
    const dx = x - pad.x;
    const dz = z - pad.z;
    const u = dx * pad.tx + dz * pad.tz;
    const v = dx * pad.rx + dz * pad.rz;
    if (Math.abs(u) <= pad.halfLen && Math.abs(v) <= pad.halfWid) {
      return { surface: SURFACE.BOOST, groundY, proj, shortcut: null, shortcutT: 0 };
    }
  }

  for (const pool of zones.honeyPools) {
    const dx = x - pool.x;
    const dz = z - pool.z;
    if (dx * dx + dz * dz <= pool.radius * pool.radius) {
      return { surface: SURFACE.HONEY, groundY, proj, shortcut: null, shortcutT: 0 };
    }
  }

  if (proj.absLateral <= spline.halfWidth) {
    return { surface: SURFACE.ROAD, groundY, proj, shortcut: null, shortcutT: 0 };
  }
  if (proj.absLateral <= spline.halfWidth + CURB_WIDTH) {
    return { surface: SURFACE.CURB, groundY, proj, shortcut: null, shortcutT: 0 };
  }
  return { surface: SURFACE.OFFROAD, groundY, proj, shortcut: null, shortcutT: 0 };
}
