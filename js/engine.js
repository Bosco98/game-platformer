/* Emberwick — tile collision, camera, particles. Pure mechanics, no game rules. */

import { TILE, VIEW_W, VIEW_H } from "./config.js";

/* ---------------------------------------------------------------- */
/* Tile collision                                                    */
/* ---------------------------------------------------------------- */

/* body: { x, y, w, h, vx, vy, onGround, droppingUntil }
 * level provides solidAt(col, row) and oneWayAt(col, row). */
export function moveBody(body, level, dt, now) {
  // Horizontal
  body.x += body.vx * dt;
  if (body.vx > 0) {
    const col = Math.floor((body.x + body.w) / TILE);
    if (columnSolid(level, col, body.y, body.h)) {
      body.x = col * TILE - body.w - 0.01;
      body.vx = 0;
      body.hitWall = 1;
    } else body.hitWall = 0;
  } else if (body.vx < 0) {
    const col = Math.floor(body.x / TILE);
    if (columnSolid(level, col, body.y, body.h)) {
      body.x = (col + 1) * TILE + 0.01;
      body.vx = 0;
      body.hitWall = -1;
    } else body.hitWall = 0;
  }

  // Vertical
  const prevBottom = body.y + body.h;
  body.y += body.vy * dt;
  body.onGround = false;
  if (body.vy > 0) {
    const row = Math.floor((body.y + body.h) / TILE);
    if (rowSolid(level, row, body.x, body.w)) {
      body.y = row * TILE - body.h - 0.01;
      body.vy = 0;
      body.onGround = true;
    } else if (!(body.droppingUntil > now)) {
      // One-way platforms: only when falling across the top edge.
      const top = row * TILE;
      if (prevBottom <= top + Math.max(14, body.vy * dt + 1) && rowOneWay(level, row, body.x, body.w)) {
        body.y = top - body.h - 0.01;
        body.vy = 0;
        body.onGround = true;
      }
    }
  } else if (body.vy < 0) {
    const row = Math.floor(body.y / TILE);
    if (rowSolid(level, row, body.x, body.w)) {
      body.y = (row + 1) * TILE + 0.01;
      body.vy = 0;
    }
  }
}

function columnSolid(level, col, y, h) {
  const top = Math.floor(y / TILE);
  const bottom = Math.floor((y + h - 1) / TILE);
  for (let row = top; row <= bottom; row++) if (level.solidAt(col, row)) return true;
  return false;
}

function rowSolid(level, row, x, w) {
  const left = Math.floor(x / TILE);
  const right = Math.floor((x + w - 1) / TILE);
  for (let col = left; col <= right; col++) if (level.solidAt(col, row)) return true;
  return false;
}

function rowOneWay(level, row, x, w) {
  const left = Math.floor(x / TILE);
  const right = Math.floor((x + w - 1) / TILE);
  for (let col = left; col <= right; col++) if (level.oneWayAt(col, row)) return true;
  return false;
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function tilesUnder(body) {
  return {
    col: Math.floor((body.x + body.w / 2) / TILE),
    row: Math.floor((body.y + body.h / 2) / TILE),
  };
}

/* ---------------------------------------------------------------- */
/* Camera                                                            */
/* ---------------------------------------------------------------- */

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shake = 0;
    this.locked = null; // {x, y} arena lock
  }

  follow(target, level, dt) {
    let tx, ty;
    if (this.locked) {
      tx = this.locked.x;
      ty = this.locked.y;
    } else {
      const lookAhead = target.faceRight === false ? -110 : 110;
      tx = target.x + target.w / 2 + lookAhead - VIEW_W / 2;
      ty = target.y + target.h / 2 - VIEW_H * 0.56;
    }
    const maxX = Math.max(0, level.pixelWidth - VIEW_W);
    const maxY = Math.max(0, level.pixelHeight - VIEW_H);
    tx = Math.max(0, Math.min(maxX, tx));
    ty = Math.max(0, Math.min(maxY, ty));
    const ease = Math.min(1, dt * 6);
    this.x += (tx - this.x) * ease;
    this.y += (ty - this.y) * ease;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 18);
  }

  snapTo(target, level) {
    this.x = 0; this.y = 0;
    this.follow(target, level, 10);
  }

  offset() {
    const s = this.shake;
    return {
      x: this.x + (s ? (Math.random() - 0.5) * s * 2 : 0),
      y: this.y + (s ? (Math.random() - 0.5) * s * 2 : 0),
    };
  }
}

/* ---------------------------------------------------------------- */
/* Particles                                                         */
/* ---------------------------------------------------------------- */

export class Particles {
  constructor() {
    this.items = [];
  }

  spawn(x, y, { count = 6, color = "#ffb64a", speed = 160, life = 0.5, size = 5, gravity = 0, spread = Math.PI * 2, angle = 0, rise = 0 } = {}) {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.items.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - rise,
        life: life * (0.6 + Math.random() * 0.7),
        maxLife: life,
        color, size, gravity,
      });
      if (this.items.length > 600) this.items.shift();
    }
  }

  step(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) { this.items.splice(i, 1); continue; }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw(ctx) {
    for (const p of this.items) {
      const t = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = t;
      ctx.fillStyle = p.color;
      const s = p.size * (0.5 + t * 0.5);
      ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }
}

/* Deterministic per-tile hash for texture variation. */
export function tileHash(col, row) {
  let h = (col * 374761393 + row * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
