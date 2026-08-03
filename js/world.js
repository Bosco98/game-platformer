/* Emberwick — game state: levels, players, enemies, bosses, light, and rules. */

import {
  TILE, VIEW_W, VIEW_H, BASE_FLAME, MAX_FLAME, FLAME_MILESTONES,
  MOTE_DROP_FRACTION, FLARE_RADIUS, VENT_ACTIVE_S, IFRAMES_S, ASSIST_AIR_JUMPS,
} from "./config.js";
import { Camera, Particles, overlaps } from "./engine.js";
import { Level } from "./level.js";
import { LEVELS } from "./levels-data.js";
import { createPlayer, updatePlayer, playerCenter } from "./player.js";
import { spawnEnemy, updateEnemy, touchResult } from "./enemies.js";
import { spawnBoss, updateBoss, hitBoss } from "./bosses.js";
import { loadSave, writeSave } from "./save.js";
import { sfx, setMusicWorld } from "./audio.js";

/* Which level's beacon grants which ability. */
const ABILITY_AT = { "1-3": "dash", "2-b": "steamjump", "3-3": "glide", "4-3": "flare" };

export class World {
  constructor(events) {
    this.events = events; // { dialogue, levelCard, ability, epilogue, hudDirty }
    this.players = new Map();
    this.save = loadSave();
    this.motes = this.save.motesBanked;
    this.camera = new Camera();
    this.particles = new Particles();
    this.freeze = false;
    this.bossWind = 0;
    this.candleLit = false;
    this.enemies = [];
    this.projectiles = [];
    this.drops = [];
    this.boss = null;
    this.level = null;
    this.levelIndex = 0;
    this.checkpoint = { x: 0, y: 0 };
    this.time = 0;
    this.assistAirJumps = this.save.assistAirJumps ?? ASSIST_AIR_JUMPS;

    this.fx = makeFx(this);
  }

  /* ------------------------------------------------------------ */
  /* Progression                                                   */
  /* ------------------------------------------------------------ */

  get abilities() {
    const set = new Set();
    for (let i = 0; i < this.levelIndex; i++) {
      const ability = ABILITY_AT[LEVELS[i].id];
      if (ability) set.add(ability);
    }
    if (this._grantedThisLevel) set.add(this._grantedThisLevel);
    return set;
  }

  get maxFlame() {
    let max = BASE_FLAME;
    for (const m of FLAME_MILESTONES) if (this.save.motesBanked >= m) max++;
    return Math.min(MAX_FLAME, max);
  }

  bank() {
    this.save.motesBanked = this.motes;
    writeSave(this.save);
  }

  /* Assist air jumps, clamped and remembered across runs. */
  setAssistAirJumps(n) {
    this.assistAirJumps = Math.max(0, Math.min(3, n | 0));
    this.save.assistAirJumps = this.assistAirJumps;
    writeSave(this.save);
    return this.assistAirJumps;
  }

  /* ------------------------------------------------------------ */
  /* Level lifecycle                                               */
  /* ------------------------------------------------------------ */

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
    this.level = new Level(LEVELS[this.levelIndex]);
    this._grantedThisLevel = null;
    this.checkpoint = { ...this.level.spawn };
    this.enemies = [];
    this.projectiles = [];
    this.drops = [];
    this.boss = null;
    this.bossWind = 0;
    this.candleLit = false;
    this.camera.locked = null;

    const def = LEVELS[this.levelIndex];
    for (let row = 0; row < def.map.length; row++) {
      for (let col = 0; col < def.map[row].length; col++) {
        const ch = def.map[row][col];
        if (ch >= "1" && ch <= "8") {
          const e = spawnEnemy(ch, col, row);
          if (e) this.enemies.push(e);
        }
      }
    }

    for (const p of this.players.values()) this.placeAtCheckpoint(p);
    const leader = this.leader();
    if (leader) this.camera.snapTo(leader, this.level);

    setMusicWorld(this.level.world);
    this.events.levelCard(this.level);

    // Levels with a beat but no letter post play it on arrival.
    if (def.beat && !this.level.letter) {
      this.events.dialogue(def.beat);
    }
  }

  completeLevel() {
    this.bank();
    if (this.levelIndex >= LEVELS.length - 1) {
      this.save.finished = true;
      writeSave(this.save);
      this.events.epilogue();
      return;
    }
    const next = this.levelIndex + 1;
    if (next > this.save.levelIndex) {
      this.save.levelIndex = next;
      writeSave(this.save);
    }
    this.loadLevel(next);
  }

  /* ------------------------------------------------------------ */
  /* Players                                                       */
  /* ------------------------------------------------------------ */

  addPlayer(ref) {
    const p = createPlayer(ref, this.checkpoint, this.maxFlame);
    this.players.set(ref.id, p);
    this.events.hudDirty();
    return p;
  }

  removePlayer(id) {
    this.players.delete(id);
    this.events.hudDirty();
  }

  leader() {
    for (const p of this.players.values()) if (!p.ghost) return p;
    return this.players.values().next().value ?? null;
  }

  placeAtCheckpoint(p) {
    p.x = this.checkpoint.x;
    p.y = this.checkpoint.y - p.h;
    p.vx = 0; p.vy = 0;
    p.flame = this.maxFlame;
    p.deadT = 0;
    p.iframes = 1.2;
    p.dashing = 0;
  }

  respawnPlayer(p) {
    this.placeAtCheckpoint(p);
    this.fx.respawn(p);
  }

  damagePlayer(p, amount, sourceX) {
    if (p.iframes > 0 || p.dashing > 0 || p.deadT > 0 || p.ghost) return;
    if (p.shield) {
      p.shield = false;
      p.iframes = IFRAMES_S;
      this.fx.shieldPop(p);
      p.ref.vibrate(80);
      return;
    }
    p.flame -= amount;
    p.iframes = IFRAMES_S;
    const c = playerCenter(p);
    p.vx = Math.sign(c.x - sourceX || 1) * 380;
    p.vy = -340;
    p.ref.vibrate(150);
    sfx.hurt();
    this.fx.hurt(p);
    this.events.hudDirty();
    if (p.flame <= 0) this.douse(p);
  }

  douse(p) {
    if (p.deadT > 0) return;
    sfx.douse();
    p.ref.vibrate([120, 60, 260]);
    this.fx.douse(p);
    const dropped = Math.floor(this.motes * MOTE_DROP_FRACTION);
    if (dropped > 0) {
      this.motes -= dropped;
      this.drops.push({ x: p.x + p.w / 2, y: Math.min(p.y, this.checkpoint.y), amount: dropped, t: 0 });
    }
    p.deadT = 0.9;
    this.events.hudDirty();
  }

  /* ------------------------------------------------------------ */
  /* Light                                                         */
  /* ------------------------------------------------------------ */

  lightSources() {
    const out = [];
    for (const t of this.level.torches) if (t.lit) out.push({ x: t.col * TILE + 25, y: t.row * TILE + 25, r: 300 });
    for (const l of this.level.lanterns) if (l.lit) out.push({ x: l.col * TILE + 25, y: l.row * TILE + 25, r: 350 });
    for (const l of this.level.arenaLanterns) if (l.lit) out.push({ x: l.col * TILE + 25, y: l.row * TILE + 25, r: 320 });
    if (this.candleLit && this.level.candle) {
      out.push({ x: this.level.candle.col * TILE + 25, y: this.level.candle.row * TILE + 25, r: 280 });
    }
    return out;
  }

  inCarvedLight(x, y) {
    for (const s of this.lightSources()) {
      if (Math.hypot(x - s.x, y - s.y) < s.r) return true;
    }
    return false;
  }

  nearestLightDir(x, y) {
    let best = null, bestD = Infinity;
    for (const s of this.lightSources()) {
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < bestD) { bestD = d; best = s; }
    }
    if (!best) return { x: 0, y: 0 };
    const d = bestD || 1;
    return { x: (best.x - x) / d, y: (best.y - y) / d };
  }

  /* ------------------------------------------------------------ */
  /* Player ability hooks                                          */
  /* ------------------------------------------------------------ */

  onJump(p, air) {
    (air ? sfx.airJump : sfx.jump)();
    if (air) this.fx.steamPuff(p);
  }

  onDashStart(p) {
    sfx.dash();
    this.fx.dashTrail(p);
    p.ref.vibrate(30);
  }

  dashSweep(p) {
    const rect = { x: p.x - 8, y: p.y - 8, w: p.w + 16, h: p.h + 16 };
    const c0 = Math.floor(rect.x / TILE), c1 = Math.floor((rect.x + rect.w) / TILE);
    const r0 = Math.floor(rect.y / TILE), r1 = Math.floor((rect.y + rect.h) / TILE);
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        if (this.level.breakBrittle(col, row)) this.fx.crack(col, row);
      }
    }
    for (const t of this.level.torches) {
      if (!t.lit && near(rect, t)) { t.lit = true; sfx.torch(); this.fx.torchLight(t); }
    }
    for (const l of this.level.arenaLanterns) {
      if (!l.lit && near(rect, l)) { l.lit = true; sfx.lantern(); this.fx.torchLight(l); }
    }
    for (const v of this.level.vents) {
      if (near(rect, v) && v.activeUntil < this.time + VENT_ACTIVE_S - 0.2) {
        v.activeUntil = this.time + VENT_ACTIVE_S;
        sfx.vent();
      }
    }
    if (this.boss && !this.boss.dead && overlaps(p, this.boss)) {
      if (hitBoss(this.boss, this)) {
        p.dashing = 0;
        p.vx = -Math.sign(this.boss.x - p.x) * 420;
        p.vy = -380;
      }
    }
  }

  ventLift(p) {
    for (const v of this.level.vents) {
      if (v.activeUntil > this.time) {
        const vx = v.col * TILE + TILE / 2;
        const px = p.x + p.w / 2;
        if (Math.abs(px - vx) < TILE * 0.8 && p.y + p.h > v.row * TILE - TILE * 7 && p.y < v.row * TILE + TILE) {
          return true;
        }
      }
    }
    return false;
  }

  useFlare(p) {
    if (!this.abilities.has("flare") || p.flareCharge <= 0 || p.deadT > 0) return;
    p.flareCharge = 0;
    sfx.flare();
    p.ref.vibrate([60, 40, 200]);
    const c = playerCenter(p);
    this.camera.shake = 12;
    this.fx.flare(c);
    for (const e of this.enemies) {
      if (e.dead) continue;
      const d = Math.hypot((e.x + e.w / 2) - c.x, (e.y + e.h / 2) - c.y);
      if (d < FLARE_RADIUS) { e.dead = true; this.motes += 2; this.fx.kill(e); }
    }
    for (const t of this.level.torches) {
      if (!t.lit && Math.hypot(t.col * TILE + 25 - c.x, t.row * TILE + 25 - c.y) < FLARE_RADIUS) {
        t.lit = true;
        this.fx.torchLight(t);
      }
    }
    const doors = [...this.level.doors];
    for (const k of doors) {
      const [col, row] = k.split(",").map(Number);
      if (Math.hypot(col * TILE + 25 - c.x, row * TILE + 25 - c.y) < FLARE_RADIUS) {
        this.level.openDoor(col, row);
        this.fx.crack(col, row);
      }
    }
    for (const pr of this.projectiles) pr.life = Math.min(pr.life, 0.05);
    this.events.hudDirty();
  }

  /* ------------------------------------------------------------ */
  /* Boss support                                                  */
  /* ------------------------------------------------------------ */

  spawnProjectile(x, y, vx, vy) {
    this.projectiles.push({ x: x - 14, y: y - 10, w: 28, h: 20, vx, vy, kind: "wind", life: 3.5 });
  }

  spawnGust(x, y, dir) {
    this.projectiles.push({ x: x - 17, y: y - 11, w: 34, h: 22, vx: dir * 390, vy: 0, kind: "gust", life: 1.8 });
  }

  spawnSnuff(boss, lantern) {
    const ox = boss.x + boss.w / 2, oy = boss.y + boss.h / 2;
    const tx = lantern.col * TILE + 25, ty = lantern.row * TILE + 25;
    const d = Math.hypot(tx - ox, ty - oy) || 1;
    this.projectiles.push({
      x: ox, y: oy, w: 26, h: 26,
      vx: ((tx - ox) / d) * 300, vy: ((ty - oy) / d) * 300,
      kind: "snuff", life: d / 300 + 0.05, target: lantern,
    });
  }

  igniteCandle() {
    this.candleLit = true;
    this.fx.candle();
  }

  onBossDefeated(boss) {
    sfx.bossDown();
    this.camera.shake = 20;
    this.camera.locked = null;
    this.fx.bossDeath(boss);
    if (boss.kind === "windking") {
      setTimeout(() => this.completeLevel(), 2200);
    }
  }

  /* ------------------------------------------------------------ */
  /* Step                                                          */
  /* ------------------------------------------------------------ */

  step(dt, now) {
    this.time = now;
    const level = this.level;
    if (!level) return;

    /* movers */
    for (const m of level.movers) {
      const speed = 70;
      const pos = m.axis === "x" ? m.x : m.y;
      let next = pos + m.dir * speed * dt;
      if (next < m.min || next > m.max) { m.dir *= -1; next = Math.max(m.min, Math.min(m.max, next)); }
      if (m.axis === "x") { m.dx = next - m.x; m.dy = 0; m.x = next; }
      else { m.dy = next - m.y; m.dx = 0; m.y = next; }
    }

    /* players */
    for (const p of this.players.values()) {
      if (p.ghost) continue;
      updatePlayer(p, this, dt, now);
      if (p.deadT > 0) continue;
      this.checkTiles(p);
      this.checkPoints(p);
      this.collectThings(p, dt);
    }

    /* enemies */
    for (const e of this.enemies) {
      if (e.dead) continue;
      updateEnemy(e, this, dt, now);
      for (const p of this.players.values()) {
        if (p.ghost || p.deadT > 0 || e.dead) continue;
        if (!overlaps(e, p)) continue;
        this.resolveTouch(e, p);
      }
    }

    /* boss */
    if (this.boss) {
      updateBoss(this.boss, this, dt);
      if (!this.boss.dead) {
        for (const p of this.players.values()) {
          if (p.ghost || p.deadT > 0 || p.dashing > 0) continue;
          if (overlaps(p, this.boss)) this.damagePlayer(p, 1, this.boss.x + this.boss.w / 2);
        }
      }
    }

    /* projectiles */
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      const col = Math.floor((pr.x + pr.w / 2) / TILE);
      const row = Math.floor((pr.y + pr.h / 2) / TILE);
      let dead = pr.life <= 0 || level.solidAt(col, row);
      if (pr.kind === "snuff" && pr.life <= 0.06 && pr.target) {
        pr.target.lit = false;
        this.fx.snuffPop(pr);
      }
      if (!dead) {
        for (const p of this.players.values()) {
          if (p.ghost || p.deadT > 0) continue;
          if (!overlaps(pr, p)) continue;
          if (pr.kind === "gust") {
            p.vx += Math.sign(pr.vx) * 640;
            p.vy -= 120;
          } else if (pr.kind === "wind") {
            this.damagePlayer(p, 1, pr.x);
          }
          dead = true;
          break;
        }
      }
      if (dead) this.projectiles.splice(i, 1);
    }

    /* dropped motes reclaim */
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.t += dt;
      for (const p of this.players.values()) {
        if (p.ghost || p.deadT > 0) continue;
        const c = playerCenter(p);
        if (Math.hypot(c.x - d.x, c.y - d.y) < 60) {
          this.motes += d.amount;
          sfx.mote();
          this.fx.reclaim(d);
          this.drops.splice(i, 1);
          this.events.hudDirty();
          break;
        }
      }
    }

    /* co-op: far-behind sparks bubble to the leader */
    const leader = this.leader();
    if (leader) {
      for (const p of this.players.values()) {
        if (p === leader || p.ghost || p.deadT > 0) continue;
        const visible =
          p.x > this.camera.x - 300 && p.x < this.camera.x + VIEW_W + 300 &&
          p.y > this.camera.y - 400 && p.y < this.camera.y + VIEW_H + 400;
        p.offscreenT = visible ? 0 : p.offscreenT + dt;
        if (p.offscreenT > 2.5) {
          p.offscreenT = 0;
          p.x = leader.x;
          p.y = leader.y - 60;
          p.vx = 0; p.vy = 0;
          this.fx.steamPuff(p);
        }
      }
      this.camera.follow(leader, level, dt);
    }

    this.particles.step(dt);
  }

  /* hazards under the player */
  checkTiles(p) {
    const c0 = Math.floor(p.x / TILE), c1 = Math.floor((p.x + p.w) / TILE);
    const r0 = Math.floor(p.y / TILE), r1 = Math.floor((p.y + p.h) / TILE);
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        if (this.level.waterAt(col, row)) { this.douse(p); return; }
        if (this.level.spikeAt(col, row)) {
          this.damagePlayer(p, 1, p.x + p.w / 2 + 1);
          p.vy = Math.min(p.vy, -420);
          return;
        }
      }
    }
    if (p.y > this.level.pixelHeight + 200) this.douse(p);
  }

  /* lanterns, letters, exits, beacons, boss triggers */
  checkPoints(p) {
    const c = playerCenter(p);
    for (const l of this.level.lanterns) {
      const lx = l.col * TILE + 25, ly = l.row * TILE + 25;
      if (Math.hypot(c.x - lx, c.y - ly) < 70) {
        this.checkpoint = { x: l.col * TILE + 6, y: (l.row + 1) * TILE };
        if (!l.lit) {
          l.lit = true;
          sfx.lantern();
          this.fx.torchLight(l);
          this.bank();
        }
        for (const q of this.players.values()) {
          if (!q.ghost && q.deadT <= 0) { q.flame = this.maxFlame; q.flareCharge = 1; }
        }
        this.events.hudDirty();
      }
    }
    const letter = this.level.letter;
    if (letter && !letter.used) {
      if (Math.hypot(c.x - (letter.col * TILE + 25), c.y - (letter.row * TILE + 25)) < 70) {
        letter.used = true;
        const beat = LEVELS[this.levelIndex].beat;
        if (beat && !this.save.lettersRead.includes(beat)) {
          this.save.lettersRead.push(beat);
          writeSave(this.save);
        }
        if (beat) this.events.dialogue(beat);
      }
    }
    if (this.level.bossTrigger && !this.boss) {
      const b = this.level.bossTrigger;
      if (Math.hypot(c.x - (b.col * TILE + 25), c.y - (b.row * TILE + 25)) < 120) {
        this.boss = spawnBoss(this.level.boss, this.level);
        const lockX = Math.max(0, Math.min(this.level.pixelWidth - VIEW_W, this.level.pixelWidth / 2 - VIEW_W / 2));
        this.camera.locked = { x: lockX, y: Math.max(0, this.level.pixelHeight - VIEW_H) };
        sfx.bossHit();
      }
    }
    if (this.level.exit) {
      const e = this.level.exit;
      if (Math.hypot(c.x - (e.col * TILE + 25), c.y - (e.row * TILE + 25)) < 60) {
        this.completeLevel();
        return;
      }
    }
    if (this.level.beacon && (!this.level.boss || (this.boss && this.boss.dead))) {
      const b = this.level.beacon;
      if (Math.hypot(c.x - (b.col * TILE + 25), c.y - (b.row * TILE + 25)) < 80) {
        const def = LEVELS[this.levelIndex];
        const ability = ABILITY_AT[def.id];
        if (ability) this._grantedThisLevel = ability;
        sfx.ability();
        this.fx.beacon(b);
        const finish = () => this.completeLevel();
        if (def.beatAtBeacon) this.events.dialogue(def.beatAtBeacon, () => {
          if (ability) this.events.ability(ability, finish);
          else finish();
        });
        else if (ability) this.events.ability(ability, finish);
        else finish();
        this.level.beacon = null; // fire once
      }
    }
  }

  collectThings(p, dt) {
    const c = playerCenter(p);
    const pullR = p.magnetT > 0 ? 320 : p.firefly ? 150 : 95;
    for (const m of this.level.motes) {
      if (m.taken) continue;
      const d = Math.hypot(c.x - m.x, c.y - m.y);
      if (d < 42) {
        m.taken = true;
        this.motes++;
        sfx.mote();
        this.fx.mote(m);
        this.checkMilestone();
        this.events.hudDirty();
      } else if (d < pullR) {
        m.x += (c.x - m.x) * Math.min(1, dt * 6);
        m.y += (c.y - m.y) * Math.min(1, dt * 6);
      }
    }
    for (const s of this.level.shards) {
      if (s.taken) continue;
      if (Math.hypot(c.x - s.x, c.y - s.y) < 52) {
        s.taken = true;
        const arr = this.save.shards[this.level.id] ?? [false, false, false];
        arr[s.index] = true;
        this.save.shards[this.level.id] = arr;
        writeSave(this.save);
        sfx.shard();
        this.fx.shard(s);
        this.events.hudDirty();
      }
    }
    for (const k of this.level.pickups) {
      if (k.taken) continue;
      if (Math.hypot(c.x - k.x, c.y - k.y) < 50) {
        k.taken = true;
        sfx.shard();
        this.fx.pickup(k);
        if (k.kind === "shield") p.shield = true;
        if (k.kind === "feather") p.featherT = 45;
        if (k.kind === "magnet") p.magnetT = 60;
        if (k.kind === "firefly") p.firefly = true;
        this.events.hudDirty();
      }
    }
  }

  checkMilestone() {
    const before = this.save.motesBanked;
    for (const m of FLAME_MILESTONES) {
      if (before < m && this.motes >= m) {
        this.save.motesBanked = this.motes;
        writeSave(this.save);
        for (const q of this.players.values()) q.flame = this.maxFlame;
        this.fx.milestone();
        sfx.ability();
      }
    }
  }

  resolveTouch(e, p) {
    const result = touchResult(e, p);
    if (result === "kill") {
      e.dead = true;
      this.motes += 2 + e.stolen;
      e.stolen = 0;
      sfx.kill();
      this.fx.kill(e);
      if (p.dashing <= 0) { p.vy = -600; sfx.stomp(); }
      this.checkMilestone();
      this.events.hudDirty();
    } else if (result === "hurt") {
      this.damagePlayer(p, 1, e.x + e.w / 2);
    } else if (result === "deflect") {
      p.dashing = 0;
      p.vx = Math.sign((p.x - e.x) || 1) * 520;
      p.vy = -320;
      sfx.blip();
      this.fx.deflect(e);
    } else if (result === "steal" && p.iframes <= 0 && this.motes > 0) {
      const take = Math.min(8, this.motes);
      this.motes -= take;
      e.stolen += take;
      e.state = "flee";
      e.homeX = e.x + (Math.random() - 0.5) * 600;
      e.homeY = Math.max(100, e.y - 200 - Math.random() * 150);
      p.ref.vibrate(120);
      sfx.hurt();
      this.fx.steal(e);
      p.iframes = 0.8;
      this.events.hudDirty();
    }
  }
}

function near(rect, tile) {
  const tx = tile.col * TILE, ty = tile.row * TILE;
  return rect.x < tx + TILE && rect.x + rect.w > tx && rect.y < ty + TILE && rect.y + rect.h > ty;
}

/* Particle recipes — kept together so effects stay consistent. */
function makeFx(world) {
  const P = world.particles;
  return {
    dashTrail: (p) => P.spawn(p.x + p.w / 2, p.y + p.h / 2, { count: 10, color: "#ffb64a", speed: 90, life: 0.35, size: 6 }),
    steamPuff: (p) => P.spawn(p.x + p.w / 2, p.y + p.h, { count: 10, color: "#cfe8e4", speed: 120, life: 0.5, size: 6, rise: 60 }),
    hurt: (p) => P.spawn(p.x + p.w / 2, p.y + p.h / 2, { count: 12, color: "#ff8a5f", speed: 220, life: 0.5, size: 5 }),
    douse: (p) => P.spawn(p.x + p.w / 2, p.y + p.h / 2, { count: 26, color: "#8a93a8", speed: 160, life: 0.9, size: 7, rise: 120 }),
    respawn: (p) => P.spawn(p.x + p.w / 2, p.y + p.h / 2, { count: 18, color: "#ffb64a", speed: 150, life: 0.6, size: 6, rise: 80 }),
    shieldPop: (p) => P.spawn(p.x + p.w / 2, p.y + p.h / 2, { count: 20, color: "#7fd8ff", speed: 260, life: 0.5, size: 5 }),
    crack: (col, row) => { P.spawn(col * TILE + 25, row * TILE + 25, { count: 14, color: "#9c8a72", speed: 200, life: 0.5, size: 7, gravity: 900 }); world.camera.shake = Math.max(world.camera.shake, 5); },
    torchLight: (t) => P.spawn(t.col * TILE + 25, t.row * TILE + 25, { count: 16, color: "#ffca6a", speed: 130, life: 0.7, size: 6, rise: 100 }),
    mote: (m) => P.spawn(m.x, m.y, { count: 5, color: "#ffd98a", speed: 80, life: 0.35, size: 4 }),
    shard: (s) => P.spawn(s.x, s.y, { count: 26, color: "#8affd4", speed: 240, life: 0.8, size: 6 }),
    pickup: (k) => P.spawn(k.x, k.y, { count: 16, color: "#c7a2ff", speed: 180, life: 0.6, size: 5 }),
    kill: (e) => P.spawn(e.x + e.w / 2, e.y + e.h / 2, { count: 16, color: "#aab4cc", speed: 200, life: 0.55, size: 6 }),
    deflect: (e) => P.spawn(e.x + e.w / 2, e.y + e.h / 2, { count: 8, color: "#dfe6f5", speed: 200, life: 0.3, size: 4 }),
    steal: (e) => P.spawn(e.x + e.w / 2, e.y + e.h / 2, { count: 10, color: "#ffd98a", speed: 150, life: 0.5, size: 4 }),
    reclaim: (d) => P.spawn(d.x, d.y, { count: 12, color: "#ffd98a", speed: 160, life: 0.5, size: 5 }),
    flare: (c) => P.spawn(c.x, c.y, { count: 70, color: "#ffdf8a", speed: 620, life: 0.7, size: 8 }),
    drip: (e) => P.spawn(e.x + e.w / 2, e.y + e.h, { count: 6, color: "#5f7d8a", speed: 60, life: 0.4, size: 4, gravity: 600 }),
    evaporate: (e) => P.spawn(e.x + e.w / 2, e.y + e.h / 2, { count: 14, color: "#5f7d8a", speed: 120, life: 0.6, size: 5, rise: 80 }),
    beacon: (b) => P.spawn(b.col * TILE + 25, b.row * TILE + 25, { count: 60, color: "#ffdf8a", speed: 380, life: 1.1, size: 7, rise: 160 }),
    milestone: () => { for (const p of world.players.values()) P.spawn(p.x + p.w / 2, p.y, { count: 24, color: "#ffdf8a", speed: 200, life: 0.8, size: 6, rise: 120 }); },
    bossRoar: (b) => P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 20, color: "#c9a27a", speed: 250, life: 0.5, size: 7 }),
    thud: (b) => P.spawn(b.x + b.w / 2, b.y + b.h, { count: 22, color: "#9c8a72", speed: 260, life: 0.6, size: 8, gravity: 700 }),
    debrisLand: (d) => P.spawn(d.x + d.w / 2, d.y + d.h, { count: 10, color: "#9c8a72", speed: 180, life: 0.5, size: 6, gravity: 800 }),
    windRise: (b) => P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 8, color: "#bcd4e8", speed: 200, life: 0.4, size: 5 }),
    phaseShift: (b) => { P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 40, color: "#bcd4e8", speed: 420, life: 0.8, size: 7 }); world.camera.shake = 16; },
    bossHit: (b) => { P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 26, color: "#ffdf8a", speed: 350, life: 0.7, size: 7 }); world.camera.shake = 12; sfx.bossHit(); },
    bossDeath: (b) => P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 90, color: "#ffdf8a", speed: 520, life: 1.4, size: 9 }),
    snuffPop: (pr) => P.spawn(pr.x, pr.y, { count: 10, color: "#8a93a8", speed: 140, life: 0.5, size: 5 }),
    volley: (b) => P.spawn(b.x + b.w / 2, b.y + b.h / 2, { count: 6, color: "#bcd4e8", speed: 160, life: 0.3, size: 5 }),
    candle: () => { const c = world.level.candle; if (c) P.spawn(c.col * TILE + 25, c.row * TILE + 25, { count: 30, color: "#ffdf8a", speed: 200, life: 0.9, size: 6, rise: 100 }); },
  };
}
