// Closed Catmull-Rom spline builder with uniform arc-length lookup.

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

const wrap01 = (s) => { const r = s % 1; return r < 0 ? r + 1 : r; };

export function buildTrackSpline(trackDef) {
  const pts = trackDef.points, count = pts.length, denseCount = count * 32;
  const dense = [], cumLen = [0];
  for (let i = 0; i < denseCount; i++) {
    const u = (i / denseCount) * count, seg = Math.floor(u), t = u - seg;
    const p0 = pts[(seg - 1 + count) % count], p1 = pts[seg % count], p2 = pts[(seg + 1) % count], p3 = pts[(seg + 2) % count];
    const x = catmullRom(p0[0], p1[0], p2[0], p3[0], t);
    const y = catmullRom(p0[1], p1[1], p2[1], p3[1], t);
    const z = catmullRom(p0[2], p1[2], p2[2], p3[2], t);
    dense.push({ x, y, z });
    if (i > 0) { const pr = dense[i - 1]; cumLen.push(cumLen[i - 1] + Math.hypot(x - pr.x, y - pr.y, z - pr.z)); }
  }
  const totalLength = cumLen[denseCount - 1] + Math.hypot(dense[0].x - dense[denseCount - 1].x, dense[0].y - dense[denseCount - 1].y, dense[0].z - dense[denseCount - 1].z);

  const samples = trackDef.samples || 240, frames = [];
  let cursor = 0;
  for (let i = 0; i < samples; i++) {
    const target = (i / samples) * totalLength;
    while (cursor < denseCount - 1 && cumLen[cursor + 1] < target) cursor++;
    const nextIdx = (cursor + 1) % denseCount, d0 = cumLen[cursor], d1 = nextIdx === 0 ? totalLength : cumLen[nextIdx];
    const f = d1 > d0 ? (target - d0) / (d1 - d0) : 0, a = dense[cursor], b = dense[nextIdx];
    frames.push({ s: i / samples, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, tx: 0, ty: 0, tz: 0, rx: 1, rz: 0 });
  }
  for (let i = 0; i < samples; i++) {
    const prev = frames[(i - 1 + samples) % samples], next = frames[(i + 1) % samples];
    const tx = next.x - prev.x, ty = next.y - prev.y, tz = next.z - prev.z, len = Math.hypot(tx, tz) || 1;
    frames[i].tx = tx / len; frames[i].ty = ty / Math.max(len, 1); frames[i].tz = tz / len;
    frames[i].rx = -frames[i].tz; frames[i].rz = frames[i].tx;
  }

  function sampleAt(s) {
    const w = wrap01(s), fIdx = w * samples, i0 = Math.floor(fIdx) % samples, i1 = (i0 + 1) % samples, t = fIdx - Math.floor(fIdx);
    const a = frames[i0], b = frames[i1], tx = a.tx + (b.tx - a.tx) * t, tz = a.tz + (b.tz - a.tz) * t, len = Math.hypot(tx, tz) || 1;
    const ntx = tx / len, ntz = tz / len;
    return { s: w, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, tx: ntx, ty: a.ty + (b.ty - a.ty) * t, tz: ntz, rx: -ntz, rz: ntx };
  }

  function project(x, z, hintS = null) {
    let bestIdx = 0, bestSq = Infinity;
    if (hintS !== null) {
      const c = Math.floor(wrap01(hintS) * samples);
      for (let d = -18; d <= 18; d++) {
        const i = (c + d + samples) % samples, fr = frames[i], sq = (x - fr.x) ** 2 + (z - fr.z) ** 2;
        if (sq < bestSq) { bestSq = sq; bestIdx = i; }
      }
      if (bestSq > 900) hintS = null;
    }
    if (hintS === null) {
      for (let i = 0; i < samples; i++) {
        const fr = frames[i], sq = (x - fr.x) ** 2 + (z - fr.z) ** 2;
        if (sq < bestSq) { bestSq = sq; bestIdx = i; }
      }
    }
    const fr = frames[bestIdx], dx = x - fr.x, dz = z - fr.z;
    const lateral = dx * fr.rx + dz * fr.rz, along = dx * fr.tx + dz * fr.tz;
    const s = wrap01(fr.s + along / totalLength);
    return { s, lateral, absLateral: Math.abs(lateral), frame: sampleAt(s) };
  }

  return { def: trackDef, totalLength, samples, frames, halfWidth: trackDef.halfWidth, wallOffset: trackDef.wallOffset, sampleAt, project };
}
