/* Emberwick — player sparks: movement, jumps, dash, glide, flare. */

import {
  GRAVITY, MOVE_SPEED, ACCEL, JUMP_VELOCITY, AIR_JUMP_VELOCITY, JUMP_CUT,
  COYOTE_S, BUFFER_S, MAX_FALL, GLIDE_FALL, DASH_SPEED, DASH_S, DASH_COOLDOWN_S,
  PLAYER_W, PLAYER_H, BASE_FLAME, WIND_FORCE, UPDRAFT_RISE, PLAYER_COLORS, TILE,
} from "./config.js";
import { moveBody, tilesUnder } from "./engine.js";

export function createPlayer(ref, spawn, maxFlame) {
  return {
    ref,
    id: ref.id,
    name: ref.name,
    index: ref.index,
    color: PLAYER_COLORS[ref.index % PLAYER_COLORS.length],
    x: spawn.x, y: spawn.y - PLAYER_H,
    w: PLAYER_W, h: PLAYER_H,
    vx: 0, vy: 0,
    input: { x: 0, y: 0 },
    jumpHeld: false,
    jumpBuffer: 0,
    coyote: 0,
    airJumps: 0,
    faceRight: true,
    onGround: false,
    droppingUntil: 0,
    dashing: 0,           // seconds remaining
    dashDir: { x: 1, y: 0 },
    dashCooldown: 0,
    flame: maxFlame ?? BASE_FLAME,
    flareCharge: 1,
    iframes: 0,
    shield: false,
    featherT: 0,
    magnetT: 0,
    firefly: false,
    ghost: false,
    deadT: 0,             // respawn countdown
    offscreenT: 0,
    carryDx: 0,
    anim: 0,
  };
}

/* Air jumps available: the assist grant, or 1 once STEAM JUMP is unlocked. */
function airJumpLimit(world) {
  return Math.max(world.assistAirJumps | 0, world.abilities.has("steamjump") ? 1 : 0);
}

export function pressJump(p, world) {
  p.jumpHeld = true;
  p.jumpBuffer = BUFFER_S;
}

export function releaseJump(p) {
  p.jumpHeld = false;
  if (p.vy < 0) p.vy *= JUMP_CUT;
}

export function pressDash(p, world) {
  if (!world.abilities.has("dash")) return;
  if (p.dashing > 0 || p.dashCooldown > 0 || p.deadT > 0) return;
  const ix = p.input.x, iy = p.input.y;
  let dx = ix, dy = iy;
  if (dx === 0 && dy === 0) { dx = p.faceRight ? 1 : -1; dy = 0; }
  const len = Math.hypot(dx, dy) || 1;
  p.dashDir = { x: dx / len, y: dy / len };
  p.dashing = DASH_S;
  p.dashCooldown = DASH_COOLDOWN_S;
  p.vy = 0;
  world.onDashStart(p);
}

export function updatePlayer(p, world, dt, now) {
  const level = world.level;
  p.anim += dt;

  if (p.deadT > 0) {
    p.deadT -= dt;
    if (p.deadT <= 0) world.respawnPlayer(p);
    return;
  }

  for (const k of ["dashCooldown", "iframes", "featherT", "magnetT"]) {
    if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
  }

  /* --- dash: straight line, no gravity, smashes through things --- */
  if (p.dashing > 0) {
    p.dashing -= dt;
    p.vx = p.dashDir.x * DASH_SPEED;
    p.vy = p.dashDir.y * DASH_SPEED;
    world.dashSweep(p); // break brittle, light torches, wake vents, hit enemies
    moveBody(p, level, dt, now);
    if (p.dashDir.x !== 0) p.faceRight = p.dashDir.x > 0;
    if (p.dashing <= 0) { p.vx *= 0.35; p.vy = Math.min(p.vy, 0); }
    return;
  }

  /* --- run --- */
  const feather = p.featherT > 0;
  let target = p.input.x * MOVE_SPEED;
  p.vx += (target - p.vx) * Math.min(1, ACCEL * dt);
  if (p.input.x !== 0) p.faceRight = p.input.x > 0;

  /* --- environment forces --- */
  const { col, row } = tilesUnder(p);
  const wind = level.windAt(col, row) + world.bossWind;
  if (wind !== 0) p.vx += wind * WIND_FORCE * dt;

  /* --- gravity, glide, updrafts, vents --- */
  const inUpdraft = level.updraftAt(col, row) || world.ventLift(p);
  if (inUpdraft) {
    p.vy += (UPDRAFT_RISE - p.vy) * Math.min(1, dt * 4);
    p.airJumps = 0;
  } else {
    p.vy += GRAVITY * (feather ? 0.55 : 1) * dt;
    const gliding = world.abilities.has("glide") && p.jumpHeld && p.vy > 0 && !p.onGround;
    const cap = gliding ? GLIDE_FALL : feather ? MAX_FALL * 0.5 : MAX_FALL;
    if (p.vy > cap) p.vy = cap;
    p.gliding = gliding;
  }

  /* --- jumping: coyote + buffer + steam jump --- */
  if (p.onGround) { p.coyote = COYOTE_S; p.airJumps = 0; }
  else p.coyote = Math.max(0, p.coyote - dt);
  if (p.jumpBuffer > 0) {
    p.jumpBuffer -= dt;
    if (p.coyote > 0) {
      p.vy = JUMP_VELOCITY;
      p.coyote = 0;
      p.jumpBuffer = 0;
      world.onJump(p, false);
    } else if (p.airJumps < airJumpLimit(world)) {
      p.vy = AIR_JUMP_VELOCITY;
      p.airJumps++;
      p.jumpBuffer = 0;
      world.onJump(p, true);
    }
  }

  /* --- drop through one-ways --- */
  if (p.input.y > 0 && p.onGround) p.droppingUntil = now + 0.25;

  moveBody(p, level, dt, now);

  /* --- moving platform carry --- */
  p.carryDx = 0;
  for (const mover of level.movers) {
    const onTop =
      p.x + p.w > mover.x && p.x < mover.x + mover.w &&
      Math.abs(p.y + p.h - mover.y) < 14 && p.vy >= 0;
    if (onTop) {
      p.y = mover.y - p.h - 0.01;
      p.vy = 0;
      p.onGround = true;
      p.coyote = COYOTE_S;
      p.airJumps = 0;
      p.x += mover.dx;
      p.y += mover.dy;
    }
  }
}

/* Center point, for glow/light math. */
export function playerCenter(p) {
  return { x: p.x + p.w / 2, y: p.y + p.h / 2 };
}

export function playerLightRadius(p) {
  return 200 + p.flame * 45 + (p.firefly ? 60 : 0);
}
