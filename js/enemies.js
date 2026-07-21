/* Emberwick — the eight things that live in the dark.
 * 1 Gustling  2 Sootmite  3 Magpie  4 Drip Shade
 * 5 Wind Knight  6 Gloomaw  7 Cinder Bat  8 Squall Herald */

import { TILE, GRAVITY } from "./config.js";
import { moveBody, overlaps, tilesUnder } from "./engine.js";
import { playerCenter } from "./player.js";

const TYPES = {
  "1": { kind: "gustling",     w: 42, h: 38 },
  "2": { kind: "sootmite",     w: 46, h: 28 },
  "3": { kind: "magpie",       w: 46, h: 38 },
  "4": { kind: "dripshade",    w: 38, h: 44 },
  "5": { kind: "windknight",   w: 44, h: 56 },
  "6": { kind: "gloomaw",      w: 50, h: 48 },
  "7": { kind: "cinderbat",    w: 36, h: 28 },
  "8": { kind: "squallherald", w: 44, h: 56 },
};

export function spawnEnemy(code, col, row) {
  const t = TYPES[code];
  if (!t) return null;
  return {
    kind: t.kind,
    x: col * TILE + (TILE - t.w) / 2,
    y: row * TILE + TILE - t.h,
    w: t.w, h: t.h,
    vx: 0, vy: 0,
    dir: Math.random() < 0.5 ? -1 : 1,
    t: Math.random() * 2,
    state: "idle",
    homeX: col * TILE + TILE / 2,
    homeY: row * TILE + TILE / 2,
    stolen: 0,
    dead: false,
    onGround: false,
    droppingUntil: 0,
    hitWall: 0,
  };
}

export function updateEnemy(e, world, dt, now) {
  const level = world.level;
  e.t += dt;
  const target = nearestPlayer(e, world);

  switch (e.kind) {
    case "gustling": {
      e.vx = e.dir * 85;
      if (e.onGround && e.t > 1.7) { e.vy = -430; e.t = 0; }
      e.vy += GRAVITY * dt;
      moveBody(e, level, dt, now);
      if (e.hitWall) e.dir *= -1;
      else if (e.onGround && atLedge(e, level)) e.dir *= -1;
      break;
    }
    case "sootmite": {
      e.vx = e.dir * 175;
      e.vy += GRAVITY * dt;
      moveBody(e, level, dt, now);
      if (e.hitWall) e.dir *= -1;
      else if (e.onGround && atLedge(e, level)) e.dir *= -1;
      break;
    }
    case "magpie": {
      // Hovers near home; swoops when a shiny pouch of motes walks by.
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
      if (e.state === "flee") {
        flyToward(e, e.homeX, e.homeY, 320, dt);
        if (Math.hypot(cx - e.homeX, cy - e.homeY) < 40) e.state = "idle";
      } else if (target && world.motes > 0 && dist(e, target) < 330) {
        const c = playerCenter(target);
        flyToward(e, c.x, c.y, 250, dt);
      } else {
        e.x += Math.cos(e.t * 1.8) * 40 * dt;
        e.y += Math.sin(e.t * 2.6) * 34 * dt;
      }
      break;
    }
    case "dripshade": {
      if (e.state === "idle") {
        // Clings to the ceiling until someone passes underneath.
        if (target) {
          const c = playerCenter(target);
          if (Math.abs(c.x - (e.x + e.w / 2)) < TILE * 1.4 && c.y > e.y) {
            e.state = "drop";
            world.fx.drip(e);
          }
        }
      } else if (e.state === "drop") {
        e.vy += GRAVITY * dt;
        moveBody(e, level, dt, now);
        if (e.onGround) { e.state = "ghost"; e.t = 0; }
      } else if (e.state === "ghost") {
        if (target) {
          const c = playerCenter(target);
          e.vx = Math.sign(c.x - e.x) * 105;
        }
        e.vy += GRAVITY * dt;
        moveBody(e, level, dt, now);
        if (e.t > 5) { e.dead = true; world.fx.evaporate(e); }
      }
      break;
    }
    case "windknight":
    case "squallherald": {
      if (e.state === "lunge") {
        e.vx = e.dir * 430;
        e.vy += GRAVITY * dt;
        moveBody(e, level, dt, now);
        if (e.t > 0.5 || e.hitWall) { e.state = "idle"; e.t = 0; }
      } else if (e.state === "windup") {
        e.vx = 0;
        e.vy += GRAVITY * dt;
        moveBody(e, level, dt, now);
        if (e.t > 0.45) { e.state = "lunge"; e.t = 0; }
      } else {
        e.vx = e.dir * 80;
        e.vy += GRAVITY * dt;
        moveBody(e, level, dt, now);
        if (e.hitWall) e.dir *= -1;
        else if (e.onGround && atLedge(e, level)) e.dir *= -1;
        if (target) {
          const c = playerCenter(target);
          const facingTarget = Math.sign(c.x - e.x) === e.dir;
          if (e.kind === "windknight" && facingTarget && Math.abs(c.x - e.x) < 270 && Math.abs(c.y - e.y) < 90 && e.t > 1.4) {
            e.state = "windup"; e.t = 0;
          }
          if (e.kind === "squallherald" && e.t > 3) {
            e.t = 0;
            world.spawnGust(e.x + e.w / 2, e.y + e.h / 3, Math.sign(c.x - e.x) || e.dir);
          }
        }
      }
      break;
    }
    case "gloomaw": {
      // A thing of the dark: torch and lantern light burn it back.
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
      const lit = world.inCarvedLight(cx, cy);
      if (lit) {
        const away = world.nearestLightDir(cx, cy);
        e.x -= away.x * 170 * dt;
        e.y -= away.y * 170 * dt;
      } else if (target) {
        const c = playerCenter(target);
        flyToward(e, c.x, c.y, 125, dt);
      } else {
        e.y += Math.sin(e.t * 2) * 30 * dt;
      }
      break;
    }
    case "cinderbat": {
      e.x += e.dir * 155 * dt;
      e.y = e.homeY - e.h / 2 + Math.sin(e.t * 3.2) * 70;
      const col = Math.floor((e.dir > 0 ? e.x + e.w : e.x) / TILE);
      const row = Math.floor((e.y + e.h / 2) / TILE);
      if (level.solidAt(col, row)) e.dir *= -1;
      if (Math.abs(e.x - e.homeX) > TILE * 6) e.dir = Math.sign(e.homeX - e.x);
      break;
    }
  }
}

/* Result of a player touching this enemy. */
export function touchResult(e, p) {
  const stomp = p.vy > 140 && p.y + p.h < e.y + e.h * 0.6;
  switch (e.kind) {
    case "sootmite":
      return p.dashing > 0 ? "kill" : "hurt"; // spiky back — no stomping
    case "windknight": {
      if (p.dashing > 0) {
        // Dashing into his shield bounces you off; flank or stomp him.
        const side = Math.sign((p.x + p.w / 2) - (e.x + e.w / 2)) || 1;
        return side === e.dir ? "deflect" : "kill";
      }
      return stomp ? "kill" : "hurt";
    }
    case "magpie":
      return p.dashing > 0 || stomp ? "kill" : "steal";
    default:
      return p.dashing > 0 || stomp ? "kill" : "hurt";
  }
}

function nearestPlayer(e, world) {
  let best = null, bestD = Infinity;
  for (const p of world.players.values()) {
    if (p.ghost || p.deadT > 0) continue;
    const d = dist(e, p);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

function dist(e, p) {
  return Math.hypot((e.x + e.w / 2) - (p.x + p.w / 2), (e.y + e.h / 2) - (p.y + p.h / 2));
}

function flyToward(e, x, y, speed, dt) {
  const dx = x - (e.x + e.w / 2), dy = y - (e.y + e.h / 2);
  const d = Math.hypot(dx, dy) || 1;
  e.x += (dx / d) * speed * dt;
  e.y += (dy / d) * speed * dt;
  e.dir = dx >= 0 ? 1 : -1;
}

function atLedge(e, level) {
  const aheadX = e.dir > 0 ? e.x + e.w + 4 : e.x - 4;
  const col = Math.floor(aheadX / TILE);
  const row = Math.floor((e.y + e.h + 6) / TILE);
  return !level.solidAt(col, row) && !level.oneWayAt(col, row);
}
