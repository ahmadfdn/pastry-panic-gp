// Deterministic bakery diorama prop placement on both sides plus bunting rope spans.

import { createRng } from '../core/rng.js';
import { queryShortcut } from './shortcuts.js';

export function buildPropsLayout(spline, shortcuts, seed = 1) {
  const rng = createRng(seed + spline.def.id.length * 97);
  const props = [];
  const bollards = [];

  function isClear(x, z, minClear) {
    const proj = spline.project(x, z);
    if (proj.absLateral < spline.halfWidth + minClear) return false;
    return !queryShortcut(shortcuts, x, z);
  }

  for (let i = 0; i < spline.samples; i += 10) {
    const fr = spline.frames[i];
    if (fr.s < 0.03 || fr.s > 0.97) continue;
    for (const side of [-1, 1]) {
      const dist = spline.halfWidth + 3.0;
      const bx = fr.x + fr.rx * side * dist;
      const bz = fr.z + fr.rz * side * dist;
      if (queryShortcut(shortcuts, bx, bz)) continue;
      if (spline.project(bx, bz, fr.s).absLateral < spline.halfWidth + 2.4) continue;
      bollards.push({ x: bx, y: fr.y, z: bz, side, kind: (i / 10) % 2 === 0 ? 'flag' : 'cinnamon', colorIndex: (i / 10 + (side > 0 ? 1 : 0)) % 6 });
    }
  }

  // Dense both-sides bakery silhouettes (lemon trees, donuts, cupcakes, umbrellas, macarons, cookies).
  const kinds = ['lemonTree', 'donut', 'cupcake', 'macaron', 'umbrella', 'lemonTree', 'cookieStack'];
  for (let i = 0; i < spline.samples; i += 10) {
    const fr = spline.frames[i];
    for (const side of [-1, 1]) {
      const dist = spline.wallOffset + rng.range(6.5, 21);
      const px = fr.x + fr.rx * side * dist;
      const pz = fr.z + fr.rz * side * dist;
      if (!isClear(px, pz, spline.wallOffset + 2.2)) continue;
      props.push({
        x: px, y: 0, z: pz,
        rotY: Math.atan2(fr.x - px, fr.z - pz) + rng.range(-0.5, 0.5),
        scale: rng.range(0.9, 1.48),
        kind: rng.pick(kinds),
        colorIndex: rng.int(0, 5),
      });
    }
  }

  if (spline.def.centerpiece) {
    props.push({ ...spline.def.centerpiece, rotY: 0.4, scale: 1.0, colorIndex: 0 });
  }

  return { props, bollards, buntingS: [0.06, 0.22, 0.59, 0.77] };
}
