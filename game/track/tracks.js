// Declarative definitions for the 3 sunlit bakery kart circuits.

export const TRACKS = [
  {
    id: 'countertop',
    name: 'Countertop Classic',
    subtitle: 'Butcher-block circuit & spatula bridge',
    themeKey: 'countertop',
    halfWidth: 9.8,
    wallOffset: 15.2,
    samples: 240,
    points: [
      [0, 0, 0],
      [0, 0, -48],
      [18, 0, -86],
      [58, 0.8, -94],
      [94, 1.4, -68],
      [96, 0.6, -24],
      [68, 0, 2],
      [64, 0, 34],
      [90, 0.8, 66],
      [64, 0.6, 98],
      [18, 0, 92],
      [-6, 0, 56],
    ],
    // Boost pads: normalized s (0..1) and lateral offset (-1..1 of halfWidth).
    boostPads: [
      { s: 0.08, lateral: 0 },
      { s: 0.25, lateral: -0.35 },
      { s: 0.56, lateral: 0.28 },
      { s: 0.80, lateral: -0.25 },
      { s: 0.93, lateral: 0 },
    ],
    // Sticky honey pools: clear golden visual & slowdown unless boosting.
    honeyPools: [
      { s: 0.19, lateral: 0.55, radius: 4.1 },
      { s: 0.44, lateral: -0.45, radius: 4.4 },
      { s: 0.69, lateral: 0.52, radius: 4.2 },
    ],
    // Rows of rainbow sugar item boxes across the road.
    itemRows: [
      { s: 0.11, count: 4 },
      { s: 0.36, count: 4 },
      { s: 0.62, count: 4 },
      { s: 0.86, count: 4 },
    ],
    // Shortcut bridge cutting the mid-track hairpin.
    shortcuts: [
      {
        id: 'spatula-cut',
        label: 'Spatula Bridge',
        startS: 0.43,
        endS: 0.56,
        halfWidth: 3.4,
      },
    ],
    arches: [0.0, 0.31, 0.72],
    centerpiece: { x: 34, y: 0, z: 2, kind: 'cake' },
  },
  {
    id: 'oven',
    name: 'Oven Archway',
    subtitle: 'Golden baking-sheet sweepers & biscuit ramp',
    themeKey: 'oven',
    halfWidth: 9.4,
    wallOffset: 14.8,
    samples: 240,
    points: [
      [0, 0, 0],
      [0, 0, -56],
      [-28, 1.5, -96],
      [-74, 2.2, -92],
      [-102, 1.0, -48],
      [-72, 0.2, -16],
      [-92, 0.8, 28],
      [-78, 1.6, 78],
      [-32, 0.8, 98],
      [10, 0, 74],
      [8, 0, 38],
    ],
    boostPads: [
      { s: 0.09, lateral: 0.2 },
      { s: 0.28, lateral: -0.25 },
      { s: 0.52, lateral: 0.0 },
      { s: 0.76, lateral: 0.32 },
      { s: 0.92, lateral: 0 },
    ],
    honeyPools: [
      { s: 0.22, lateral: -0.45, radius: 4.3 },
      { s: 0.48, lateral: 0.48, radius: 4.0 },
      { s: 0.67, lateral: -0.42, radius: 4.5 },
      { s: 0.84, lateral: 0.45, radius: 3.8 },
    ],
    itemRows: [
      { s: 0.12, count: 4 },
      { s: 0.38, count: 4 },
      { s: 0.60, count: 4 },
      { s: 0.82, count: 4 },
    ],
    shortcuts: [
      {
        id: 'biscuit-ramp',
        label: 'Biscuit Ramp',
        startS: 0.37,
        endS: 0.50,
        halfWidth: 3.3,
      },
    ],
    arches: [0.0, 0.24, 0.68],
    centerpiece: { x: -42, y: 0, z: 0, kind: 'stand' },
  },
  {
    id: 'jam',
    name: 'Jam Terraces',
    subtitle: 'Berry-garden twists & picnic plank cut',
    themeKey: 'jam',
    halfWidth: 9.2,
    wallOffset: 14.6,
    samples: 240,
    points: [
      [0, 0, 0],
      [0, 0, -50],
      [34, 1.2, -88],
      [84, 2.0, -78],
      [104, 1.0, -32],
      [70, 0.4, -4],
      [36, 0.2, -26],
      [16, 0.8, 12],
      [58, 1.6, 42],
      [82, 0.8, 86],
      [32, 0.2, 102],
      [-6, 0, 62],
    ],
    boostPads: [
      { s: 0.07, lateral: -0.2 },
      { s: 0.24, lateral: 0.3 },
      { s: 0.44, lateral: 0 },
      { s: 0.66, lateral: -0.3 },
      { s: 0.88, lateral: 0.15 },
    ],
    honeyPools: [
      { s: 0.18, lateral: 0.5, radius: 4.0 },
      { s: 0.35, lateral: -0.5, radius: 4.2 },
      { s: 0.55, lateral: 0.46, radius: 4.1 },
      { s: 0.78, lateral: -0.45, radius: 4.3 },
    ],
    itemRows: [
      { s: 0.10, count: 4 },
      { s: 0.31, count: 4 },
      { s: 0.52, count: 4 },
      { s: 0.74, count: 4 },
      { s: 0.90, count: 4 },
    ],
    shortcuts: [
      {
        id: 'picnic-plank',
        label: 'Picnic Plank',
        startS: 0.34,
        endS: 0.47,
        halfWidth: 3.3,
      },
      {
        id: 'jam-chord',
        label: 'Berry Chord',
        startS: 0.64,
        endS: 0.75,
        halfWidth: 3.1,
      },
    ],
    arches: [0.0, 0.29, 0.58, 0.85],
    centerpiece: { x: 48, y: 0, z: -24, kind: 'teapot' },
  },
];

export function getTrackDef(index) {
  const safe = ((Math.floor(index) % TRACKS.length) + TRACKS.length) % TRACKS.length;
  return TRACKS[safe];
}
