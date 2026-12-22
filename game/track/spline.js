// Closed Catmull-Rom spline builder with uniform arc-length lookup.

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

function wrap01(s) {
  const r = s % 1;
  return r < 0 ? r + 1 : r;
}

export function buildTrackSpline(trackDef) {
  const pts = trackDef.points;
  const count = pts.length;
  const denseCount = count * 32;
  const dense = [];
  const cumLen = [0];

  for (let i = 0; i < denseCount; i++) {
    const u = (i / denseCount) * count;
    const seg = Math.floor(u);
    const localT = u - seg;
    const p0 = pts[(seg - 1 + count) % count];
    const p1 = pts[seg % count];
    const p2 = pts[(seg + 1) % count];
    const p3 = pts[(seg + 2) % count];
    const x = catmullRom(p0[0], p1[0], p2[0], p3[0], localT);
    const y = catmullRom(p0[1], p1[1], p2[1], p3[1], localT);
    const z = catmullRom(p0[2], p1[2], p2[2], p3[2], localT);
    dense.push({ x, y, z });
    if (i > 0) {
      const prev = dense[i - 1];
      cumLen.push(cumLen[i - 1] + Math.hypot(x - prev.x, y - prev.y, z - prev.z));
    }
  }
  const closeDx = dense[0].x - dense[denseCount - 1].x;
  const closeDy = dense[0].y - dense[denseCount - 1].y;
  const closeDz = dense[0].z - dense[denseCount - 1].z;
  const totalLength = cumLen[denseCount - 1] + Math.hypot(closeDx, closeDy, closeDz);

  const samples = trackDef.samples || 240;
  const frames = [];
  let cursor = 0;

  for (let i = 0; i < samples; i++) {
    const targetDist = (i / samples) * totalLength;
    while (cursor < denseCount - 1 && cumLen[cursor + 1] < targetDist) {
      cursor++;
    }
    const nextIdx = (cursor + 1) % denseCount;
    const d0 = cumLen[cursor];
    const d1 = nextIdx === 0 ? totalLength : cumLen[nextIdx];
    const f = d1 > d0 ? (targetDist - d0) / (d1 - d0) : 0;
    const a = dense[cursor];
    const b = dense[nextIdx];
    frames.push({
      s: i / samples,
      x: a.x + (b.x - a.x) * f,
      y: a.y + (b.y - a.y) * f,
      z: a.z + (b.z - a.z) * f,
      tx: 0, ty: 0, tz: 0,
      rx: 1, rz: 0,
    });
  }

  for (let i = 0; i < samples; i++) {
    const prev = frames[(i - 1 + samples) % samples];
    const next = frames[(i + 1) % samples];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const tz = next.z - prev.z;
    const lenXZ = Math.hypot(tx, tz) || 1;
    frames[i].tx = tx / lenXZ;
    frames[i].ty = ty / Math.max(lenXZ, 1);
    frames[i].tz = tz / lenXZ;
    // Right vector perpendicular to forward tangent on XZ plane.
    frames[i].rx = -frames[i].tz;
    frames[i].rz = frames[i].tx;
  }

  function sampleAt(s) {
    const w = wrap01(s);
    const fIdx = w * samples;
    const i0 = Math.floor(fIdx) % samples;
    const i1 = (i0 + 1) % samples;
    const t = fIdx - Math.floor(fIdx);
    const a = frames[i0];
    const b = frames[i1];
    const tx = a.tx + (b.tx - a.tx) * t;
    const tz = a.tz + (b.tz - a.tz) * t;
    const tLen = Math.hypot(tx, tz) || 1;
    const ntx = tx / tLen;
    const ntz = tz / tLen;
    return {
      s: w,
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t,
      tx: ntx,
      ty: a.ty + (b.ty - a.ty) * t,
      tz: ntz,
      rx: -ntz,
      rz: ntx,
    };
  }

  function project(x, z, hintS = null) {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    if (hintS !== null) {
      const center = Math.floor(wrap01(hintS) * samples);
      for (let d = -18; d <= 18; d++) {
        const i = (center + d + samples) % samples;
        const fr = frames[i];
        const dx = x - fr.x;
        const dz = z - fr.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestIdx = i;
        }
      }
      if (bestDistSq > 900) hintS = null;
    }
    if (hintS === null) {
      for (let i = 0; i < samples; i++) {
        const fr = frames[i];
        const dx = x - fr.x;
        const dz = z - fr.z;
        const distSq = dx * dx + dz * dz;
        if (distSq < bestDistSq) {
          bestDistSq = distSq;
          bestIdx = i;
        }
      }
    }
    const fr = frames[bestIdx];
    const dx = x - fr.x;
    const dz = z - fr.z;
    const lateral = dx * fr.rx + dz * fr.rz;
    const along = dx * fr.tx + dz * fr.tz;
    const s = wrap01(fr.s + along / totalLength);
    return {
      s,
      lateral,
      absLateral: Math.abs(lateral),
      frame: sampleAt(s),
    };
  }

  return {
    def: trackDef,
    totalLength,
    samples,
    frames,
    halfWidth: trackDef.halfWidth,
    wallOffset: trackDef.wallOffset,
    sampleAt,
    project,
  };
}
