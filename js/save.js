/* Emberwick — progress persistence (host-side localStorage). */

const KEY = "emberwick:save:v1";

const DEFAULTS = {
  levelIndex: 0,       // furthest level reached
  motesBanked: 0,      // lifetime motes (drives flame milestones)
  shards: {},          // levelId → [bool, bool, bool]
  lettersRead: [],     // beat ids seen
  finished: false,
  assistAirJumps: null, // null = use the config default; set by the J key
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function writeSave(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* private mode etc. — game still runs, progress just won't persist */
  }
}

export function shardCount(save) {
  let n = 0;
  for (const arr of Object.values(save.shards)) for (const got of arr) if (got) n++;
  return n;
}
