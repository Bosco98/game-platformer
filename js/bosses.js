/* Emberwick — the Rustwheel and the Wind King. */

import { TILE, GRAVITY, VIEW_W } from "./config.js";
import { overlaps } from "./engine.js";
import { playerCenter } from "./player.js";

export function spawnBoss(kind, level) {
  const arenaLeft = 2 * TILE;
  const arenaRight = level.pixelWidth - 2 * TILE;
  const floorY = 16 * TILE;
  if (kind === "rustwheel") {
    return {
      kind, hp: 6, maxHp: 6, phase: 1,
      x: arenaRight - 260, y: floorY - 180, w: 180, h: 180,
      vx: 0, vy: 0, spin: 0,
      state: "telegraph", t: 0,
      arenaLeft, arenaRight, floorY,
      debris: [],
      dead: false, deathT: 0,
    };
  }
  return {
    kind, hp: 3, maxHp: 3, phase: 1,
    x: level.pixelWidth / 2 - 80, y: 3 * TILE, w: 160, h: 190,
    vx: 0, vy: 0,
    state: "hover", t: 0, volleyT: 0, snuffT: 0,
    roundsLit: 0, surviveT: 0,
    arenaLeft, arenaRight, floorY,
    windDir: 1,
    dead: false, deathT: 0,
  };
}

export function updateBoss(boss, world, dt) {
  boss.t += dt;
  if (boss.dead) {
    boss.deathT += dt;
    return;
  }
  if (boss.kind === "rustwheel") updateRustwheel(boss, world, dt);
  else updateWindKing(boss, world, dt);
}

/* ---------------------------------------------------------------- */
/* The Rustwheel — a possessed mill wheel                            */
/* ---------------------------------------------------------------- */

function updateRustwheel(b, world, dt) {
  const speed = b.phase === 1 ? 480 : 620;
  switch (b.state) {
    case "telegraph": {
      b.spin += dt * 3;
      if (b.t > 0.7) {
        b.state = "charge";
        b.t = 0;
        const target = anyPlayerCenter(world);
        b.vx = Math.sign((target?.x ?? b.arenaLeft) - b.x) * speed;
        world.fx.bossRoar(b);
      }
      break;
    }
    case "charge": {
      b.spin += dt * (b.vx > 0 ? 10 : -10);
      b.x += b.vx * dt;
      if (b.x < b.arenaLeft || b.x + b.w > b.arenaRight) {
        b.x = Math.max(b.arenaLeft, Math.min(b.arenaRight - b.w, b.x));
        b.state = "rest";
        b.t = 0;
        world.camera.shake = 14;
        world.fx.thud(b);
      }
      break;
    }
    case "rest": {
      // Vents open — this is the hit window (world.dashSweep checks vulnerable).
      b.vulnerable = true;
      if (b.t > 2.6) {
        b.vulnerable = false;
        b.state = b.phase === 2 && b.hp <= 3 ? "debris" : (Math.random() < 0.5 ? "debris" : "telegraph");
        b.t = 0;
      }
      break;
    }
    case "debris": {
      if (b.t < 0.5 && b.debris.length === 0) {
        const count = b.phase === 1 ? 3 : 5;
        for (let i = 0; i < count; i++) {
          b.debris.push({
            x: b.arenaLeft + Math.random() * (b.arenaRight - b.arenaLeft - 60),
            y: 2 * TILE + Math.random() * 40,
            w: 46, h: 46, vy: 0, warnT: 0.7 + i * 0.28, falling: false, done: false,
          });
        }
      }
      let allDone = true;
      for (const d of b.debris) {
        if (d.done) continue;
        allDone = false;
        if (!d.falling) {
          d.warnT -= dt;
          if (d.warnT <= 0) d.falling = true;
        } else {
          d.vy += GRAVITY * 0.9 * dt;
          d.y += d.vy * dt;
          if (d.y + d.h >= b.floorY) {
            d.done = true;
            world.camera.shake = Math.max(world.camera.shake, 6);
            world.fx.debrisLand(d);
          } else {
            for (const p of world.players.values()) {
              if (!p.ghost && p.deadT <= 0 && overlaps(d, p)) {
                world.damagePlayer(p, 1, d.x + d.w / 2);
                d.done = true;
              }
            }
          }
        }
      }
      if (allDone && b.t > 1.2) { b.debris = []; b.state = "telegraph"; b.t = 0; }
      break;
    }
  }
}

/* ---------------------------------------------------------------- */
/* The Wind King — endure him                                        */
/* ---------------------------------------------------------------- */

function updateWindKing(b, world, dt) {
  const centerX = (b.arenaLeft + b.arenaRight) / 2;

  if (b.phase === 1) {
    // Hover + volleys; periodic low swoop is the hit window.
    if (b.state === "hover") {
      b.x = centerX - b.w / 2 + Math.cos(b.t * 0.8) * 300;
      b.y = 3 * TILE + Math.sin(b.t * 1.7) * 40;
      b.volleyT += dt;
      if (b.volleyT > 2.4) {
        b.volleyT = 0;
        volley(b, world, 3);
      }
      if (b.t > 6) { b.state = "swoopTelegraph"; b.t = 0; }
    } else if (b.state === "swoopTelegraph") {
      world.fx.windRise(b);
      if (b.t > 0.8) {
        b.state = "swoop"; b.t = 0;
        b.swoopDir = b.x < centerX ? 1 : -1;
        b.vulnerable = true;
      }
    } else if (b.state === "swoop") {
      b.y += ((b.floorY - 240) - b.y) * Math.min(1, dt * 5);
      b.x += b.swoopDir * 430 * dt;
      if (b.x < b.arenaLeft || b.x + b.w > b.arenaRight) {
        b.state = "hover"; b.t = 0; b.vulnerable = false;
      }
    }
    if (b.hp <= 0) {
      b.phase = 2; b.hp = 2; b.maxHp = 2; b.vulnerable = false;
      b.state = "hover"; b.t = 0;
      for (const l of world.level.arenaLanterns) l.lit = false;
      world.fx.phaseShift(b);
    }
  } else if (b.phase === 2) {
    // Relight all four arena lanterns while he snuffs them.
    b.x = centerX - b.w / 2 + Math.cos(b.t * 0.6) * 340;
    b.y = 3 * TILE + Math.sin(b.t * 1.3) * 60;
    b.volleyT += dt;
    if (b.volleyT > 3.2) { b.volleyT = 0; volley(b, world, 2); }
    b.snuffT += dt;
    if (b.snuffT > 4.2) {
      b.snuffT = 0;
      const lit = world.level.arenaLanterns.filter((l) => l.lit);
      if (lit.length) {
        const target = lit[Math.floor(Math.random() * lit.length)];
        world.spawnSnuff(b, target);
      }
    }
    if (world.level.arenaLanterns.every((l) => l.lit)) {
      b.hp -= 1;
      world.fx.bossHit(b);
      for (const l of world.level.arenaLanterns) l.lit = false;
      if (b.hp <= 0) {
        b.phase = 3; b.t = 0; b.surviveT = 0;
        world.fx.phaseShift(b);
        world.igniteCandle();
      }
    }
  } else {
    // The Last Breath: survive while he blows himself out.
    b.surviveT += dt;
    b.windDir = Math.sin(b.surviveT * 0.7) > 0 ? 1 : -1;
    world.bossWind = b.windDir * (0.85 - Math.min(0.5, b.surviveT / 60));
    b.x = centerX - b.w / 2 + Math.cos(b.t * 2.2) * 120;
    b.y = 2.4 * TILE + Math.sin(b.t * 3) * 30;
    b.volleyT += dt;
    if (b.volleyT > 1.6) { b.volleyT = 0; volley(b, world, 2); }
    if (b.surviveT > 25) {
      b.dead = true;
      world.bossWind = 0;
      world.onBossDefeated(b);
    }
  }
}

function volley(b, world, count) {
  const target = anyPlayerCenter(world);
  if (!target) return;
  const ox = b.x + b.w / 2, oy = b.y + b.h / 2;
  const base = Math.atan2(target.y - oy, target.x - ox);
  for (let i = 0; i < count; i++) {
    const a = base + (i - (count - 1) / 2) * 0.22;
    world.spawnProjectile(ox, oy, Math.cos(a) * 330, Math.sin(a) * 330);
  }
  world.fx.volley(b);
}

function anyPlayerCenter(world) {
  for (const p of world.players.values()) {
    if (!p.ghost && p.deadT <= 0) return playerCenter(p);
  }
  return null;
}

/* A dash landed on the boss — returns true if it counted. */
export function hitBoss(boss, world) {
  if (boss.dead || !boss.vulnerable) return false;
  boss.hp -= 1;
  boss.vulnerable = false;
  world.fx.bossHit(boss);
  if (boss.kind === "rustwheel") {
    if (boss.hp === 3) boss.phase = 2;
    boss.state = "telegraph";
    boss.t = 0;
    if (boss.hp <= 0) {
      boss.dead = true;
      world.onBossDefeated(boss);
    }
  }
  // Wind King phase 1: hp handled here, phase transitions in update.
  return true;
}
