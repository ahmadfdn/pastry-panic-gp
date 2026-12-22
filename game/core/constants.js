// Core simulation constants shared across physics, AI, rendering and HUD.

export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05;
export const TOTAL_LAPS = 3;
export const KART_COUNT = 8;
export const TRACK_COUNT = 3;
export const ITEM_BOX_RESPAWN_SEC = 4.5;

export const TRACK_HALF_WIDTH = 9.5;
export const CURB_WIDTH = 1.15;
export const WALL_OFFSET = 14.2;

export const KART_RADIUS = 1.15;
export const KART_MAX_SPEED = 42;
export const KART_ACCEL = 34;
export const KART_BRAKE = 44;
export const KART_REVERSE_MAX = 14;
export const KART_COAST_DRAG = 0.92;
export const KART_TURN_RATE = 2.05;
export const KART_DRIFT_TURN_RATE = 2.65;

export const OFFROAD_SPEED_MULT = 0.62;
export const HONEY_SPEED_MULT = 0.44;
export const BOOST_PAD_MULT = 1.38;
export const BOOST_PAD_DURATION = 0.95;

// Glaze Heat 3-tier drift charge thresholds (seconds of clean drifting).
export const GLAZE_TIER_1_SEC = 0.45;
export const GLAZE_TIER_2_SEC = 1.05;
export const GLAZE_TIER_3_SEC = 1.75;
export const GLAZE_OVERHEAT_SEC = 2.65;

export const GLAZE_BOOST_MULTS = [1.0, 1.22, 1.36, 1.50];
export const GLAZE_BOOST_SECS = [0, 0.72, 1.22, 1.75];

// Spin-out invariant: every hit or burnout rotates exactly 1 full turn (2*PI).
export const SPIN_DURATION_SEC = 0.78;
export const SPIN_INVULN_SEC = 1.35;
export const FULL_SPIN_RAD = Math.PI * 2;

export const CHILI_BOOST_MULT = 1.48;
export const CHILI_BOOST_SEC = 1.55;
export const WHISK_SHIELD_SEC = 7.0;
export const SYRUP_LIFETIME_SEC = 24.0;
export const SYRUP_RADIUS = 2.15;
export const CROISSANT_SPEED = 64;
export const CROISSANT_LIFETIME_SEC = 5.5;
export const CROISSANT_RADIUS = 1.45;

export const COUNTDOWN_SEC = 3.0;
export const RACE_SPEED_DISPLAY_SCALE = 3.1;

export const ITEM_TYPES = /** @type {const} */ ([
  'chili',
  'syrup',
  'croissant',
  'whisk',
]);

export const PHASE = /** @type {const} */ ({
  TITLE: 'title',
  COUNTDOWN: 'countdown',
  RACING: 'racing',
  PAUSED: 'paused',
  FINISHED: 'finished',
});

export const SURFACE = /** @type {const} */ ({
  ROAD: 'road',
  CURB: 'curb',
  OFFROAD: 'offroad',
  HONEY: 'honey',
  BOOST: 'boost',
  SHORTCUT: 'shortcut',
});
