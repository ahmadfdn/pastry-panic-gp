// Deterministic bakery diorama prop placement guaranteed clear of the roadway.

import { createRng } from '../core/rng.js';
import { queryShortcut } from './shortcuts.js';

export function buildPropsLayout(spline, shortcuts, seed = 1) {
  const rng = createRng(seed + spline.def.id.length * 97);
  const props = [];
  const bollards = [];

  function isClear(x, z, minClear) {
    const proj = spline.project(x, z);
    if (proj.absLateral < spline.halfWidth + minClear) return false;
    if (queryShortcut(shortcuts, x, z)) return false;
    return true;
  }

  // Trackside cinnamon bollards & pastel bunting flags along outer curves.
  const step = 12;
  for (let i = 0; i < spline.samples; i += step) {
    const fr = spline.frames[i];
    if (fr.s < 0.03 || fr.s > 0.97) continue;
    for (const side of [-1, 1]) {
      const dist = spline.halfWidth + 3.2;
      const bx = fr.x + fr.rx * side * dist;
      const bz = fr.z + fr.rz * side * dist;
      if (queryShortcut(shortcuts, bx, bz)) continue;
      const proj = spline.project(bx, bz, fr.s);
      if (proj.absLateral < spline.halfWidth + 2.5) continue;
      bollards.push({
        x: bx,
        y: fr.y,
        z: bz,
        side,
        kind: (i / step) % 3 === 0 ? 'flag' : 'cinnamon',
        colorIndex: (i / step + (side > 0 ? 1 : 0)) % 4,
      });
    }
  }

  // Hero background diorama pieces placed safely beyond the wall edge.
  const kinds = ['cupcake', 'macaron', 'jar', 'meringue', 'whiskPole', 'cookieStack'];
  for (let i = 0; i < spline.samples; i += 9) {
    const fr = spline.frames[i];
    const side = i % 2 === 0 ? 1 : -1;
    const dist = spline.wallOffset + rng.range(8, 28);
    const px = fr.x + fr.rx * side * dist;
    const pz = fr.z + fr.rz * side * dist;
    if (!isClear(px, pz, spline.wallOffset + 2.5)) continue;
    props.push({
      x: px,
      y: 0,
      z: pz,
      rotY: rng.range(0, Math.PI * 2),
      scale: rng.range(0.85, 1.55),
      kind: rng.pick(kinds),
      colorIndex: rng.int(0, 5),
    });
  }

  // Signature centerpiece sculpture inside the main loop.
  if (spline.def.centerpiece) {
    props.push({
      x: spline.def.centerpiece.x,
      y: spline.def.centerpiece.y,
      z: spline.def.centerpiece.z,
      rotY: 0.4,
      scale: 1.0,
      kind: spline.def.centerpiece.kind,
      colorIndex: 0,
    });
  }

  return { props, bollards };
}
