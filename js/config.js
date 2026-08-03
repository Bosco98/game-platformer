/* Emberwick — shared constants. */

export const TILE = 50;
export const VIEW_W = 1600;
export const VIEW_H = 900;

/* Movement */
export const GRAVITY = 2600;
export const MOVE_SPEED = 400;
export const ACCEL = 12;            // approach factor toward target vx
export const JUMP_VELOCITY = -1060;      // ~4.3-tile rise; early rooms were built for this
export const AIR_JUMP_VELOCITY = -950;   // steam jump, scaled to match
export const JUMP_CUT = 0.45;       // releasing A scales upward vy by this
export const COYOTE_S = 0.09;
export const BUFFER_S = 0.12;
/* Assist: air jumps granted to everyone from level 1, no unlock needed.
   0 restores the original design (single jump until STEAM JUMP at 2-b).
   Cycle it live on the host page with the J key. */
export const ASSIST_AIR_JUMPS = 2;
export const MAX_FALL = 1500;
export const GLIDE_FALL = 170;

/* Dash */
export const DASH_SPEED = 1050;
export const DASH_S = 0.17;
export const DASH_COOLDOWN_S = 0.6;

/* Flare */
export const FLARE_RADIUS = 470;

/* Player */
export const PLAYER_W = 38;
export const PLAYER_H = 52;
export const BASE_FLAME = 3;
export const MAX_FLAME = 5;
export const IFRAMES_S = 1.2;
export const MOTE_DROP_FRACTION = 0.2;

/* Environment */
export const WIND_FORCE = 950;
export const UPDRAFT_RISE = -470;
export const VENT_RISE = -560;
export const VENT_ACTIVE_S = 5;

/* Flame milestones: total motes banked that grow max flame by one. */
export const FLAME_MILESTONES = [150, 400];

export const PLAYER_COLORS = ["#ffb64a", "#7fd8ff", "#ff8ae0", "#9dff8a", "#c7a2ff", "#ffe084", "#8affd4", "#ff9a8a"];

/* Worlds: palette drives procedural tile texture; bg is the painted backdrop. */
export const WORLDS = [
  { name: "PROLOGUE",            bg: "assets/bg-vale.png",   ground: "#2c3140", groundTop: "#48506b", accent: "#7fae6a", sky0: "#141a2e", sky1: "#0b0d12" },
  { name: "WORLD 1 · HOLLOW VALE", bg: "assets/bg-vale.png",   ground: "#2c3140", groundTop: "#4a5a49", accent: "#7fae6a", sky0: "#141a2e", sky1: "#0b0d12" },
  { name: "WORLD 2 · SUNKEN MILL", bg: "assets/bg-mill.png",   ground: "#26343a", groundTop: "#3c5a58", accent: "#4fa8a0", sky0: "#0e1a1e", sky1: "#090d10" },
  { name: "WORLD 3 · GALE CLIFFS", bg: "assets/bg-cliffs.png", ground: "#2b3345", groundTop: "#4a5878", accent: "#6aa3d8", sky0: "#10182b", sky1: "#0a0c14" },
  { name: "WORLD 4 · CINDER MINES", bg: "assets/bg-mines.png",  ground: "#241f22", groundTop: "#463838", accent: "#e2703f", sky0: "#120d0e", sky1: "#080607" },
  { name: "WORLD 5 · STORM SPIRE", bg: "assets/bg-spire.png",  ground: "#2a2738", groundTop: "#4c4568", accent: "#a487d8", sky0: "#151226", sky1: "#0a0912" },
];

/* Abilities in unlock order. */
export const ABILITIES = ["dash", "steamjump", "glide", "flare"];
export const ABILITY_INFO = {
  dash:      { title: "EMBER DASH",     hint: "Press B to dash. Dashes light torches and break cracked walls." },
  steamjump: { title: "STEAM JUMP",     hint: "Press A again in the air for a second jump." },
  glide:     { title: "UPDRAFT GLIDE",  hint: "Hold A while falling to drift on the wind." },
  flare:     { title: "SOLAR FLARE",    hint: "Press X to burn everything nearby. Recharges at lanterns." },
};
