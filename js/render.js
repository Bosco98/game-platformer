/* Emberwick — canvas renderer: parallax, tiles, entities, glow, darkness. */

import { TILE, VIEW_W, VIEW_H, WORLDS } from "./config.js";
import { tileHash } from "./engine.js";
import { playerCenter, playerLightRadius } from "./player.js";

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.light = document.createElement("canvas");
    this.lightCtx = this.light.getContext("2d");
    this.bgImages = {};
    this.t = 0;
    this.resize();
    addEventListener("resize", () => this.resize());
  }

  resize() {
    this.canvas.width = Math.floor(innerWidth * devicePixelRatio);
    this.canvas.height = Math.floor(innerHeight * devicePixelRatio);
    this.light.width = this.canvas.width;
    this.light.height = this.canvas.height;
  }

  bg(src) {
    if (!this.bgImages[src]) {
      const img = new Image();
      img.src = src;
      this.bgImages[src] = img;
    }
    return this.bgImages[src];
  }

  draw(world, dt) {
    this.t += dt;
    const { ctx, canvas } = this;
    const level = world.level;
    const palette = WORLDS[level ? level.world : 0];

    const scale = Math.max(canvas.width / VIEW_W, canvas.height / VIEW_H);
    const offsetX = (canvas.width - VIEW_W * scale) / 2;
    const offsetY = (canvas.height - VIEW_H * scale) / 2;

    /* sky + painted backdrop (screen space) */
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, palette.sky0);
    sky.addColorStop(1, palette.sky1);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cam = world.camera.offset();
    const img = this.bg(palette.bg);
    if (img.complete && img.naturalWidth > 0) {
      const cover = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight) * 1.15;
      const bw = img.naturalWidth * cover, bh = img.naturalHeight * cover;
      const px = -((cam.x * 0.12 * scale) % Math.max(1, bw - canvas.width)) - (bw - canvas.width) * 0.1;
      const py = -Math.min(bh - canvas.height, cam.y * 0.08 * scale) * 0.5 - (bh - canvas.height) * 0.3;
      ctx.globalAlpha = 0.55;
      ctx.drawImage(img, px, py, bw, bh);
      ctx.globalAlpha = 1;
      const tint = ctx.createLinearGradient(0, 0, 0, canvas.height);
      tint.addColorStop(0, "rgba(8,9,16,0.25)");
      tint.addColorStop(1, "rgba(8,9,16,0.65)");
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (!level) return;

    /* world space */
    ctx.setTransform(scale, 0, 0, scale, offsetX - cam.x * scale, offsetY - cam.y * scale);

    const c0 = Math.max(0, Math.floor(cam.x / TILE) - 1);
    const c1 = Math.min(level.cols - 1, Math.ceil((cam.x + VIEW_W) / TILE) + 1);
    const r0 = Math.max(0, Math.floor(cam.y / TILE) - 1);
    const r1 = Math.min(level.rows - 1, Math.ceil((cam.y + VIEW_H) / TILE) + 1);

    this.drawFields(world, c0, c1, r0, r1);
    this.drawTiles(world, palette, c0, c1, r0, r1);
    this.drawDecor(world);
    this.drawItems(world);
    for (const e of world.enemies) if (!e.dead) this.drawEnemy(e);
    if (world.boss) this.drawBoss(world);
    for (const pr of world.projectiles) this.drawProjectile(pr);
    for (const p of world.players.values()) this.drawPlayer(p, world);
    world.particles.draw(ctx);

    /* darkness with carved light */
    if (level.dark > 0) this.drawDarkness(world, scale, offsetX, offsetY, cam);

    /* boss health (screen space) */
    if (world.boss && !world.boss.dead) this.drawBossBar(world.boss);
  }

  /* ---- wind / updraft fields ---- */
  drawFields(world, c0, c1, r0, r1) {
    const { ctx } = this;
    const level = world.level;
    ctx.lineWidth = 2;
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        const wind = level.windAt(col, row);
        if (wind !== 0) {
          const phase = ((this.t * 260 * wind + col * 37) % TILE + TILE) % TILE;
          ctx.strokeStyle = "rgba(188,212,232,0.16)";
          ctx.beginPath();
          const y = row * TILE + (tileHash(col, row) * TILE);
          ctx.moveTo(col * TILE + phase - 14, y);
          ctx.lineTo(col * TILE + phase + 14, y);
          ctx.stroke();
        }
        if (level.updraftAt(col, row)) {
          const phase = ((-this.t * 180 + row * TILE + tileHash(col, row) * 60) % TILE + TILE) % TILE;
          ctx.fillStyle = "rgba(188,232,220,0.18)";
          ctx.beginPath();
          ctx.arc(col * TILE + 12 + tileHash(col, row + 9) * 26, row * TILE + phase, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  /* ---- terrain ---- */
  drawTiles(world, palette, c0, c1, r0, r1) {
    const { ctx } = this;
    const level = world.level;
    for (let col = c0; col <= c1; col++) {
      for (let row = r0; row <= r1; row++) {
        const x = col * TILE, y = row * TILE;
        const k = `${col},${row}`;
        if (level.solids.has(k) || level.brittle.has(k)) {
          ctx.fillStyle = palette.ground;
          ctx.fillRect(x, y, TILE, TILE);
          if (!level.solidAt(col, row - 1)) {
            ctx.fillStyle = palette.groundTop;
            ctx.fillRect(x, y, TILE, 8);
          }
          const h = tileHash(col, row);
          if (h > 0.6) {
            ctx.fillStyle = "rgba(255,255,255,0.04)";
            ctx.fillRect(x + (h * 34) | 0, y + ((h * 61) % 34 | 0) + 10, 6, 6);
          }
          if (level.brittle.has(k)) {
            ctx.strokeStyle = "rgba(0,0,0,0.45)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x + 10, y + 6); ctx.lineTo(x + 26, y + 22); ctx.lineTo(x + 16, y + 40);
            ctx.moveTo(x + 38, y + 10); ctx.lineTo(x + 30, y + 30);
            ctx.stroke();
          }
        } else if (level.doors.has(k)) {
          ctx.fillStyle = "#3a2f52";
          ctx.fillRect(x, y, TILE, TILE);
          const pulse = 0.35 + Math.sin(this.t * 3 + row) * 0.15;
          ctx.fillStyle = `rgba(196,148,255,${pulse})`;
          ctx.fillRect(x + 18, y + 8, 14, 34);
        } else if (level.oneWay.has(k)) {
          ctx.fillStyle = "#4a4436";
          ctx.fillRect(x, y, TILE, 12);
          ctx.fillStyle = "#6b6350";
          ctx.fillRect(x, y, TILE, 4);
        } else if (level.spikes.has(k)) {
          ctx.fillStyle = "#98a0b4";
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(x + i * 17 + 2, y + TILE);
            ctx.lineTo(x + i * 17 + 9, y + 16);
            ctx.lineTo(x + i * 17 + 16, y + TILE);
            ctx.fill();
          }
        } else if (level.water.has(k)) {
          const surface = !level.waterAt(col, row - 1);
          ctx.fillStyle = "rgba(48,110,130,0.55)";
          ctx.fillRect(x, y + (surface ? 10 : 0), TILE, TILE - (surface ? 10 : 0));
          if (surface) {
            ctx.strokeStyle = "rgba(150,220,235,0.5)";
            ctx.lineWidth = 3;
            ctx.beginPath();
            for (let i = 0; i <= TILE; i += 5) {
              const wy = y + 10 + Math.sin((x + i) * 0.06 + this.t * 3) * 3;
              i === 0 ? ctx.moveTo(x + i, wy) : ctx.lineTo(x + i, wy);
            }
            ctx.stroke();
          }
        }
      }
    }
    /* movers */
    for (const m of world.level.movers) {
      ctx.fillStyle = "#5a5244";
      ctx.fillRect(m.x, m.y, m.w, 14);
      ctx.fillStyle = "#7c7259";
      ctx.fillRect(m.x, m.y, m.w, 5);
    }
  }

  /* ---- interactive decor ---- */
  drawDecor(world) {
    const { ctx } = this;
    const level = world.level;

    for (const l of [...level.lanterns, ...level.arenaLanterns]) {
      const x = l.col * TILE + TILE / 2, y = l.row * TILE + TILE / 2;
      ctx.strokeStyle = "#454c60";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y - 16); ctx.stroke();
      ctx.fillStyle = l.lit ? "#ffcf6a" : "#2c3140";
      ctx.strokeStyle = "#59627c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(x - 10, y - 34, 20, 22);
      ctx.fill(); ctx.stroke();
      if (l.lit) this.glow(x, y - 23, 90, "rgba(255,200,90,0.35)");
    }

    for (const t of level.torches) {
      const x = t.col * TILE + TILE / 2, y = t.row * TILE + TILE / 2;
      ctx.strokeStyle = "#4a4030";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, y + 22); ctx.lineTo(x, y - 8); ctx.stroke();
      if (t.lit) {
        const f = Math.sin(this.t * 11 + x) * 3;
        ctx.fillStyle = "#ffb64a";
        ctx.beginPath();
        ctx.ellipse(x, y - 16 + f * 0.3, 7, 12 + f, 0, 0, Math.PI * 2);
        ctx.fill();
        this.glow(x, y - 16, 80, "rgba(255,180,90,0.3)");
      } else {
        ctx.fillStyle = "#3a3f50";
        ctx.beginPath(); ctx.arc(x, y - 12, 6, 0, Math.PI * 2); ctx.fill();
      }
    }

    for (const v of level.vents) {
      const x = v.col * TILE, y = v.row * TILE;
      ctx.fillStyle = "#3d4552";
      ctx.fillRect(x + 8, y + TILE - 16, TILE - 16, 12);
      ctx.fillStyle = "#59627c";
      for (let i = 0; i < 3; i++) ctx.fillRect(x + 12 + i * 10, y + TILE - 14, 5, 8);
      if (v.activeUntil > world.time) {
        for (let i = 0; i < 3; i++) {
          const phase = ((this.t * 240 + i * 90) % 340);
          ctx.fillStyle = `rgba(210,235,232,${0.35 - phase / 1100})`;
          ctx.beginPath();
          ctx.arc(x + TILE / 2 + Math.sin((phase + i * 40) * 0.03) * 10, y + TILE - 18 - phase, 10 + phase * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (level.letter && !level.letter.used) {
      const x = level.letter.col * TILE + TILE / 2, y = level.letter.row * TILE + TILE / 2;
      ctx.strokeStyle = "#4a4030";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y - 10); ctx.stroke();
      ctx.fillStyle = "#e8dcc0";
      ctx.fillRect(x - 12, y - 24, 24, 16);
      ctx.strokeStyle = "#a89468";
      ctx.strokeRect(x - 12, y - 24, 24, 16);
      const bob = Math.sin(this.t * 3) * 4;
      this.glow(x, y - 16 + bob, 46, "rgba(232,220,192,0.25)");
    }

    for (const s of level.hintSigns) {
      const x = s.col * TILE + TILE / 2, y = s.row * TILE + TILE / 2;
      ctx.strokeStyle = "#4a4030";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.lineTo(x, y - 4); ctx.stroke();
      ctx.fillStyle = "#5c5140";
      ctx.fillRect(x - 22, y - 20, 44, 18);
      let close = false;
      for (const p of world.players.values()) {
        if (!p.ghost && Math.hypot(p.x - x, p.y - y) < 240) { close = true; break; }
      }
      if (close && s.text) {
        ctx.font = "700 17px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(10,11,16,0.75)";
        const w = ctx.measureText(s.text).width + 24;
        ctx.fillRect(x - w / 2, y - 66, w, 30);
        ctx.fillStyle = "#e8e4d8";
        ctx.fillText(s.text, x, y - 45);
      }
    }

    if (level.exit) {
      const x = level.exit.col * TILE + TILE / 2, y = level.exit.row * TILE + TILE / 2;
      ctx.fillStyle = "#3a4152";
      ctx.fillRect(x - 18, y + 8, 36, 16);
      const f = Math.sin(this.t * 5) * 4;
      ctx.fillStyle = "#8affd4";
      ctx.beginPath();
      ctx.ellipse(x, y - 8 + f * 0.4, 9, 16 + f, 0, 0, Math.PI * 2);
      ctx.fill();
      this.glow(x, y - 8, 100, "rgba(138,255,212,0.25)");
    }

    if (level.beacon) {
      const x = level.beacon.col * TILE + TILE / 2, y = level.beacon.row * TILE + TILE / 2;
      const active = !level.boss || (world.boss && world.boss.dead);
      ctx.fillStyle = active ? "#ffdf8a" : "#4c4536";
      ctx.beginPath();
      ctx.moveTo(x, y - 46);
      ctx.lineTo(x + 16, y + 10);
      ctx.lineTo(x - 16, y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#3a4152";
      ctx.fillRect(x - 22, y + 10, 44, 14);
      if (active) this.glow(x, y - 14, 150, "rgba(255,220,130,0.35)");
    }

    if (level.candle) {
      const x = level.candle.col * TILE + TILE / 2, y = level.candle.row * TILE + TILE / 2;
      ctx.fillStyle = "#e8dcc0";
      ctx.fillRect(x - 6, y - 8, 12, 28);
      if (world.candleLit) {
        const f = Math.sin(this.t * 13) * 2.5;
        ctx.fillStyle = "#ffb64a";
        ctx.beginPath();
        ctx.ellipse(x, y - 17 + f * 0.3, 5, 9 + f, 0, 0, Math.PI * 2);
        ctx.fill();
        this.glow(x, y - 16, 110, "rgba(255,190,90,0.4)");
      }
    }
  }

  /* ---- pickups ---- */
  drawItems(world) {
    const { ctx } = this;
    for (const m of world.level.motes) {
      if (m.taken) continue;
      const bob = Math.sin(this.t * 4 + m.x * 0.05) * 4;
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.arc(m.x, m.y + bob, 5, 0, Math.PI * 2);
      ctx.fill();
      this.glow(m.x, m.y + bob, 18, "rgba(255,217,138,0.35)");
    }
    for (const s of world.level.shards) {
      if (s.taken) continue;
      const bob = Math.sin(this.t * 3 + s.index) * 5;
      const a = this.t * 2;
      ctx.save();
      ctx.translate(s.x, s.y + bob);
      ctx.scale(Math.abs(Math.cos(a)) * 0.7 + 0.3, 1);
      ctx.fillStyle = "#8affd4";
      ctx.beginPath();
      ctx.moveTo(0, -16); ctx.lineTo(11, 0); ctx.lineTo(0, 16); ctx.lineTo(-11, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      this.glow(s.x, s.y + bob, 40, "rgba(138,255,212,0.3)");
    }
    for (const k of world.level.pickups) {
      if (k.taken) continue;
      const bob = Math.sin(this.t * 3.4 + k.x * 0.02) * 4;
      const colors = { shield: "#7fd8ff", feather: "#dfe6f5", firefly: "#c9ff8a", magnet: "#c7a2ff" };
      ctx.fillStyle = colors[k.kind];
      ctx.beginPath();
      ctx.arc(k.x, k.y + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.font = "700 13px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText({ shield: "S", feather: "F", firefly: "Y", magnet: "M" }[k.kind], k.x, k.y + bob + 5);
      this.glow(k.x, k.y + bob, 30, "rgba(199,162,255,0.25)");
    }
    for (const d of world.drops) {
      const pulse = 6 + Math.sin(this.t * 6) * 2;
      ctx.fillStyle = "#ffd98a";
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.fill();
      this.glow(d.x, d.y, 34, "rgba(255,217,138,0.45)");
    }
  }

  /* ---- enemies ---- */
  drawEnemy(e) {
    const { ctx } = this;
    const x = e.x, y = e.y, w = e.w, h = e.h;
    const cx = x + w / 2;
    switch (e.kind) {
      case "gustling":
        ctx.fillStyle = "#aab8c8";
        ctx.beginPath(); ctx.arc(cx, y + h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
        this.eyes(cx, y + h / 2 - 3, e.dir, "#20242e");
        break;
      case "sootmite":
        ctx.fillStyle = "#3c3a44";
        ctx.beginPath(); ctx.ellipse(cx, y + h - 12, w / 2, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#5a5766";
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 6 + i * 11, y + h - 18);
          ctx.lineTo(x + 11 + i * 11, y + 2);
          ctx.lineTo(x + 16 + i * 11, y + h - 18);
          ctx.fill();
        }
        this.eyes(cx + e.dir * 10, y + h - 14, e.dir, "#ff8a5f");
        break;
      case "magpie": {
        const flap = Math.sin(e.t * 14) * 10;
        ctx.fillStyle = "#2e3440";
        ctx.beginPath(); ctx.ellipse(cx, y + h / 2, w / 2.3, h / 2.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#dfe6f5";
        ctx.beginPath(); ctx.ellipse(cx - e.dir * 6, y + h / 2 + 4, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#2e3440";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx, y + h / 2 - 4);
        ctx.lineTo(cx - e.dir * 16, y + h / 2 - 10 - flap);
        ctx.stroke();
        ctx.fillStyle = "#ffca3a";
        ctx.beginPath();
        ctx.moveTo(cx + e.dir * (w / 2.3), y + h / 2 - 2);
        ctx.lineTo(cx + e.dir * (w / 2.3 + 10), y + h / 2 + 2);
        ctx.lineTo(cx + e.dir * (w / 2.3), y + h / 2 + 6);
        ctx.fill();
        if (e.stolen > 0) this.glow(cx, y + h / 2, 26, "rgba(255,217,138,0.5)");
        break;
      }
      case "dripshade":
        ctx.fillStyle = "rgba(74,96,110,0.85)";
        ctx.beginPath();
        ctx.arc(cx, y + 14, w / 2.4, Math.PI, 0);
        ctx.lineTo(x + w - 4, y + h - 6);
        for (let i = 3; i >= 0; i--) ctx.lineTo(x + 4 + i * (w - 8) / 3.5, y + h - (i % 2 ? 14 : 4));
        ctx.closePath();
        ctx.fill();
        this.eyes(cx, y + 16, 0, "#bfe8ff");
        break;
      case "windknight":
      case "squallherald": {
        const herald = e.kind === "squallherald";
        ctx.fillStyle = herald ? "#5a6a88" : "#6a7488";
        ctx.fillRect(x + 6, y + 10, w - 12, h - 10);
        ctx.fillStyle = herald ? "#8aa2c8" : "#98a4b8";
        ctx.beginPath(); ctx.arc(cx, y + 12, 12, 0, Math.PI * 2); ctx.fill();
        if (herald) {
          ctx.fillStyle = "#bcd4e8";
          ctx.beginPath();
          ctx.moveTo(cx, y - 2); ctx.lineTo(cx + 6, y - 16); ctx.lineTo(cx - 6, y - 12);
          ctx.fill();
        }
        // shield on the facing side
        ctx.fillStyle = "#3c4456";
        const sx = e.dir > 0 ? x + w - 8 : x - 2;
        ctx.fillRect(sx, y + 8, 10, h - 16);
        if (e.state === "windup") {
          ctx.fillStyle = "rgba(255,138,95,0.7)";
          ctx.beginPath(); ctx.arc(cx, y - 8, 5, 0, Math.PI * 2); ctx.fill();
        }
        this.eyes(cx + e.dir * 4, y + 12, e.dir, "#dfe8f5");
        break;
      }
      case "gloomaw": {
        const jaw = Math.abs(Math.sin(e.t * 4)) * 10;
        ctx.fillStyle = "rgba(22,20,30,0.95)";
        ctx.beginPath(); ctx.arc(cx, y + h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f0f2f8";
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(x + 8 + i * 10, y + h / 2 + 2);
          ctx.lineTo(x + 12 + i * 10, y + h / 2 + 10 + jaw);
          ctx.lineTo(x + 16 + i * 10, y + h / 2 + 2);
          ctx.fill();
        }
        this.eyes(cx, y + h / 2 - 12, e.dir, "#ff8a5f");
        break;
      }
      case "cinderbat": {
        const flap = Math.sin(e.t * 16) * 12;
        ctx.fillStyle = "#4a3038";
        ctx.beginPath(); ctx.ellipse(cx, y + h / 2, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#6a4450";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(cx - 8, y + h / 2); ctx.lineTo(cx - 20, y + h / 2 - flap);
        ctx.moveTo(cx + 8, y + h / 2); ctx.lineTo(cx + 20, y + h / 2 - flap);
        ctx.stroke();
        this.eyes(cx, y + h / 2 - 3, e.dir, "#ffb64a");
        break;
      }
    }
  }

  eyes(cx, cy, dir, color) {
    const { ctx } = this;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx - 6 + dir * 3, cy, 3, 0, Math.PI * 2);
    ctx.arc(cx + 6 + dir * 3, cy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---- bosses ---- */
  drawBoss(world) {
    const { ctx } = this;
    const b = world.boss;
    if (b.dead && b.deathT > 1.6) return;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (b.kind === "rustwheel") {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(b.spin);
      ctx.fillStyle = "#6a5a48";
      ctx.beginPath(); ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a3f34";
      ctx.beginPath(); ctx.arc(0, 0, b.w / 2 - 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8a765c";
      ctx.lineWidth = 10;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(i * Math.PI / 2) * (b.w / 2 - 10), Math.sin(i * Math.PI / 2) * (b.w / 2 - 10));
        ctx.stroke();
      }
      ctx.restore();
      // vents glow in the hit window
      if (b.vulnerable) {
        const pulse = 0.5 + Math.sin(this.t * 10) * 0.3;
        ctx.fillStyle = `rgba(255,138,95,${pulse})`;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(cx + (i - 1) * 46, cy - 8, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        this.glow(cx, cy, 160, "rgba(255,140,90,0.25)");
      }
      ctx.fillStyle = "#ffca6a";
      ctx.beginPath();
      ctx.arc(cx - 24, cy - 30, 6, 0, Math.PI * 2);
      ctx.arc(cx + 24, cy - 30, 6, 0, Math.PI * 2);
      ctx.fill();
      for (const d of b.debris) {
        if (d.done) continue;
        if (!d.falling) {
          ctx.fillStyle = "rgba(255,90,95,0.14)";
          ctx.fillRect(d.x - 4, 0, d.w + 8, b.floorY);
        } else {
          ctx.fillStyle = "#7c6a54";
          ctx.fillRect(d.x, d.y, d.w, d.h);
        }
      }
    } else {
      // Wind King — a storm with a crown
      const sway = Math.sin(this.t * 2) * 8;
      for (let i = 3; i >= 0; i--) {
        ctx.fillStyle = `rgba(150,170,200,${0.12 + i * 0.07})`;
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(this.t * 1.5 + i) * 10, cy + i * 12, b.w / 2 + (3 - i) * 18, b.h / 2 + (3 - i) * 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#bcd4e8";
      ctx.beginPath();
      ctx.moveTo(cx - 34, cy - b.h / 2 + 26 + sway);
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(cx - 24 + i * 17, cy - b.h / 2 - 6 + sway + (i % 2 ? 6 : 0));
        ctx.lineTo(cx - 16 + i * 17, cy - b.h / 2 + 22 + sway);
      }
      ctx.fill();
      const pulse = b.vulnerable ? 0.9 : 0.6;
      ctx.fillStyle = `rgba(140,200,255,${pulse})`;
      ctx.beginPath();
      ctx.arc(cx - 16, cy - 16 + sway, 7, 0, Math.PI * 2);
      ctx.arc(cx + 16, cy - 16 + sway, 7, 0, Math.PI * 2);
      ctx.fill();
      if (b.vulnerable) this.glow(cx, cy, 180, "rgba(140,200,255,0.2)");
    }
  }

  drawBossBar(b) {
    const { ctx, canvas } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const w = Math.min(560, canvas.width * 0.5);
    const x = (canvas.width - w) / 2, y = 26;
    ctx.fillStyle = "rgba(10,11,16,0.6)";
    ctx.fillRect(x - 6, y - 6, w + 12, 30);
    const label = b.kind === "rustwheel" ? "THE RUSTWHEEL" : b.phase === 3 ? "ENDURE THE LAST BREATH" : "THE WIND KING";
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = "#e8e4d8";
    ctx.fillText(label, canvas.width / 2, y + 8);
    if (b.kind === "windking" && b.phase === 3) {
      ctx.fillStyle = "#2c3140";
      ctx.fillRect(x, y + 12, w, 8);
      ctx.fillStyle = "#8fb8d8";
      ctx.fillRect(x, y + 12, w * Math.min(1, b.surviveT / 25), 8);
    } else {
      const total = b.maxHp;
      for (let i = 0; i < total; i++) {
        ctx.fillStyle = i < b.hp ? "#ff8a5f" : "#2c3140";
        ctx.fillRect(x + i * (w / total) + 2, y + 12, w / total - 4, 8);
      }
    }
  }

  /* ---- projectiles ---- */
  drawProjectile(pr) {
    const { ctx } = this;
    const cx = pr.x + pr.w / 2, cy = pr.y + pr.h / 2;
    if (pr.kind === "gust") {
      ctx.strokeStyle = "rgba(188,212,232,0.8)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy);
      ctx.quadraticCurveTo(cx, cy - 10, cx + 20, cy);
      ctx.stroke();
    } else if (pr.kind === "snuff") {
      ctx.fillStyle = "rgba(60,66,84,0.9)";
      ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "rgba(140,200,255,0.85)";
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(188,212,232,0.5)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 15, this.t * 6, this.t * 6 + 2);
      ctx.stroke();
    }
  }

  /* ---- players ---- */
  drawPlayer(p, world) {
    const { ctx } = this;
    if (p.deadT > 0) return;
    const c = playerCenter(p);
    if (p.ghost) ctx.globalAlpha = 0.3;
    else if (p.iframes > 0 && Math.floor(this.t * 14) % 2 === 0) ctx.globalAlpha = 0.45;

    this.glow(c.x, c.y, 60 + p.flame * 10, `rgba(255,182,74,0.22)`);

    const f = Math.sin(p.anim * 16) * 3;
    const squash = p.gliding ? 0.75 : p.onGround ? 1 : 1.12;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(1, squash);
    // outer flame
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.h / 2 - 6 - f);
    ctx.quadraticCurveTo(p.w / 2 + 4, -p.h / 6, 0, p.h / 2);
    ctx.quadraticCurveTo(-p.w / 2 - 4, -p.h / 6, 0, -p.h / 2 - 6 - f);
    ctx.fill();
    // inner core
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.moveTo(0, -p.h / 6 - f * 0.5);
    ctx.quadraticCurveTo(p.w / 5, p.h / 6, 0, p.h / 2 - 6);
    ctx.quadraticCurveTo(-p.w / 5, p.h / 6, 0, -p.h / 6 - f * 0.5);
    ctx.fill();
    // eyes
    ctx.fillStyle = "#20242e";
    const look = p.faceRight ? 4 : -4;
    ctx.beginPath();
    ctx.arc(look - 6, -2, 3.4, 0, Math.PI * 2);
    ctx.arc(look + 6, -2, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (p.shield) {
      ctx.strokeStyle = "rgba(127,216,255,0.8)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 40 + Math.sin(this.t * 5) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.firefly) {
      const a = this.t * 3 + p.index;
      ctx.fillStyle = "#c9ff8a";
      ctx.beginPath();
      ctx.arc(c.x + Math.cos(a) * 44, c.y + Math.sin(a * 1.4) * 30 - 10, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (world.players.size > 1) {
      ctx.font = "600 15px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(232,228,216,0.8)";
      ctx.fillText(p.ghost ? `${p.name}…` : p.name, c.x, p.y - 16);
    }
    ctx.globalAlpha = 1;
  }

  /* ---- darkness ---- */
  drawDarkness(world, scale, offsetX, offsetY, cam) {
    const { ctx, light, lightCtx: lc } = this;
    const level = world.level;
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = "source-over";
    lc.clearRect(0, 0, light.width, light.height);
    lc.fillStyle = `rgba(3,4,9,${level.dark})`;
    lc.fillRect(0, 0, light.width, light.height);

    lc.globalCompositeOperation = "destination-out";
    lc.setTransform(scale, 0, 0, scale, offsetX - cam.x * scale, offsetY - cam.y * scale);
    const hole = (x, y, r) => {
      const g = lc.createRadialGradient(x, y, r * 0.25, x, y, r);
      g.addColorStop(0, "rgba(0,0,0,1)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      lc.fillStyle = g;
      lc.beginPath();
      lc.arc(x, y, r, 0, Math.PI * 2);
      lc.fill();
    };
    for (const p of world.players.values()) {
      if (p.ghost || p.deadT > 0) continue;
      const c = playerCenter(p);
      hole(c.x, c.y, playerLightRadius(p));
    }
    for (const s of world.lightSources()) hole(s.x, s.y, s.r);
    if (level.exit) hole(level.exit.col * TILE + 25, level.exit.row * TILE + 25, 160);
    if (level.beacon) hole(level.beacon.col * TILE + 25, level.beacon.row * TILE + 25, 180);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(light, 0, 0);
  }

  glow(x, y, r, color) {
    const { ctx } = this;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}
