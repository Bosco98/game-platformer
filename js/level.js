/* Emberwick — parses an ASCII map into a queryable Level. */

import { TILE } from "./config.js";

const key = (col, row) => `${col},${row}`;

export class Level {
  constructor(def) {
    this.def = def;
    this.id = def.id;
    this.world = def.world;
    this.name = def.name;
    this.dark = def.dark ?? 0;
    this.boss = def.boss ?? null;

    this.rows = def.map.length;
    this.cols = Math.max(...def.map.map((r) => r.length));
    this.pixelWidth = this.cols * TILE;
    this.pixelHeight = this.rows * TILE;

    this.solids = new Set();
    this.oneWay = new Set();
    this.brittle = new Set();   // still-intact cracked tiles
    this.doors = new Set();     // still-closed flare doors
    this.spikes = new Set();
    this.water = new Set();
    this.wind = new Map();      // key → -1 | 1
    this.updraft = new Set();

    this.spawn = { x: 2 * TILE, y: 2 * TILE };
    this.exit = null;
    this.beacon = null;
    this.bossTrigger = null;
    this.candle = null;
    this.letter = null;

    this.lanterns = [];      // {col,row,lit}
    this.arenaLanterns = []; // boss fight lanterns {col,row,lit}
    this.torches = [];       // {col,row,lit}
    this.vents = [];         // {col,row,activeUntil}
    this.movers = [];        // {x,y,w,axis,dir,min,max}
    this.motes = [];         // {x,y,taken}
    this.shards = [];        // {x,y,index,taken}
    this.pickups = [];       // {x,y,kind,taken}
    this.enemySpawns = [];   // {col,row,type}
    this.hintSigns = [];     // {col,row,text}

    let hintIndex = 0;
    let shardIndex = 0;

    for (let row = 0; row < this.rows; row++) {
      const line = def.map[row];
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        const cx = col * TILE + TILE / 2;
        const cy = row * TILE + TILE / 2;
        switch (ch) {
          case "#": this.solids.add(key(col, row)); break;
          case "x": this.brittle.add(key(col, row)); break;
          case "D": this.doors.add(key(col, row)); break;
          case "=": this.oneWay.add(key(col, row)); break;
          case "^": this.spikes.add(key(col, row)); break;
          case "~": this.water.add(key(col, row)); break;
          case ">": this.wind.set(key(col, row), 1); break;
          case "<": this.wind.set(key(col, row), -1); break;
          case "u": this.updraft.add(key(col, row)); break;
          case "P": this.spawn = { x: col * TILE + 6, y: row * TILE - 4 }; break;
          case "E": this.exit = { col, row }; break;
          case "B": this.beacon = { col, row }; break;
          case "R": this.bossTrigger = { col, row }; break;
          case "C": this.candle = { col, row }; break;
          case "M": this.letter = { col, row, used: false }; break;
          case "L": this.lanterns.push({ col, row, lit: false }); break;
          case "l": this.arenaLanterns.push({ col, row, lit: false }); break;
          case "T": this.torches.push({ col, row, lit: false }); break;
          case "V": this.vents.push({ col, row, activeUntil: 0 }); break;
          case "o": this.movers.push(makeMover(col, row, "x")); break;
          case "O": this.movers.push(makeMover(col, row, "y")); break;
          case ".": this.motes.push({ x: cx, y: cy, taken: false }); break;
          case "S": this.shards.push({ x: cx, y: cy, index: shardIndex++, taken: false }); break;
          case "c": this.pickups.push({ x: cx, y: cy, kind: "shield", taken: false }); break;
          case "f": this.pickups.push({ x: cx, y: cy, kind: "feather", taken: false }); break;
          case "y": this.pickups.push({ x: cx, y: cy, kind: "firefly", taken: false }); break;
          case "m": this.pickups.push({ x: cx, y: cy, kind: "magnet", taken: false }); break;
          case "?": this.hintSigns.push({ col, row, text: def.hints?.[hintIndex++] ?? "" }); break;
        }
      }
    }
  }

  solidAt(col, row) {
    if (col < 0 || col >= this.cols) return true; // level edges are walls
    const k = key(col, row);
    return this.solids.has(k) || this.brittle.has(k) || this.doors.has(k);
  }

  oneWayAt(col, row) {
    return this.oneWay.has(key(col, row));
  }

  spikeAt(col, row) { return this.spikes.has(key(col, row)); }
  waterAt(col, row) { return this.water.has(key(col, row)); }
  windAt(col, row) { return this.wind.get(key(col, row)) ?? 0; }
  updraftAt(col, row) { return this.updraft.has(key(col, row)); }

  breakBrittle(col, row) {
    return this.brittle.delete(key(col, row));
  }

  openDoor(col, row) {
    return this.doors.delete(key(col, row));
  }
}

function makeMover(col, row, axis) {
  const range = 3 * TILE;
  return {
    x: col * TILE - TILE, // 3-tile platform centered on its marker
    y: row * TILE,
    w: 3 * TILE,
    h: 16,
    axis,
    dir: 1,
    min: (axis === "x" ? col * TILE - TILE : row * TILE) - range,
    max: (axis === "x" ? col * TILE - TILE : row * TILE) + range,
    dx: 0,
    dy: 0,
  };
}
