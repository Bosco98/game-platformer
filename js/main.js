/* Emberwick — host entry: OpenControl session, input, overlays, main loop. */

import { LEVELS } from "./levels-data.js";
import { WORLDS, ABILITY_INFO } from "./config.js";
import { World } from "./world.js";
import { Renderer } from "./render.js";
import { pressJump, releaseJump, pressDash } from "./player.js";
import { BEATS, SPEAKERS } from "./story.js";
import { initAudio, sfx, setMusicWorld, stopMusic } from "./audio.js";
import { shardCount } from "./save.js";

const $ = (id) => document.getElementById(id);

let state = "title"; // title | play | end
let paused = false;
let journalOpen = false;
let dialogue = null; // { lines, index, onDone }
let abilityCard = null; // { onDone, t }
let started = false;

const renderer = new Renderer($("game"));
const world = new World({
  dialogue: openDialogue,
  levelCard: showLevelCard,
  ability: showAbilityCard,
  epilogue: startEpilogue,
  hudDirty: () => { hudDirty = true; },
});
let hudDirty = true;

/* ---------------------------------------------------------------- */
/* Session                                                           */
/* ---------------------------------------------------------------- */

async function start() {
  const session = await OpenControl.host({ controller: "classic" });

  const joinUrl = session.getJoinUrl(new URL("controller.html", location.href).toString());
  $("room-code").textContent = session.code;
  $("hud-code").textContent = session.code;
  $("join-url").textContent = joinUrl.replace(/^https?:\/\//, "");
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
    $("localhost-warn").classList.remove("hidden");
  }
  renderQr(joinUrl);

  session.on("join", (player) => {
    initAudio();
    const p = world.addPlayer(player);
    if (!started) {
      started = true;
      state = "play";
      world.loadLevel(Math.min(world.save.levelIndex, LEVELS.length - 1));
    } else {
      world.placeAtCheckpoint(p);
    }
    updateOverlay(session);

    player.on("move", ({ x, y }) => { p.input = { x, y }; });
    player.on("buttonDown", ({ button }) => {
      initAudio(); // the phone is our only "user gesture" when embedded
      if (dialogue) {
        if (button === "a" || button === "y") advanceDialogue();
        return;
      }
      if (abilityCard) {
        if (button === "a") closeAbilityCard();
        return;
      }
      if (state === "end") return;
      if (paused || journalOpen) return;
      if (button === "a") pressJump(p, world);
      if (button === "b") pressDash(p, world);
      if (button === "x") world.useFlare(p);
    });
    player.on("buttonUp", ({ button }) => {
      if (button === "a") releaseJump(p);
    });
    player.on("start", () => {
      initAudio();
      if (dialogue) { skipDialogue(); return; }
      if (state === "end") { restartRun(); return; }
      if (journalOpen) { toggleJournal(false); return; }
      paused = !paused;
      $("pause-overlay").classList.toggle("hidden", !paused);
    });
    player.on("select", () => {
      if (dialogue || state === "end") return;
      toggleJournal(!journalOpen);
    });
  });

  session.on("leave", (player) => {
    world.removePlayer(player.id);
    updateOverlay(session);
  });
  session.on("disconnect", (player) => {
    const p = world.players.get(player.id);
    if (p) p.ghost = true;
    hudDirty = true;
  });
  session.on("reconnect", (player) => {
    const p = world.players.get(player.id);
    if (p) { p.ghost = false; world.placeAtCheckpoint(p); }
    hudDirty = true;
  });

  requestAnimationFrame(loop);
}

function updateOverlay(session) {
  const count = session.playerCount;
  $("join-overlay").classList.toggle("hidden", count > 0);
  $("hud").style.display = count > 0 ? "flex" : "none";
}

function renderQr(url) {
  const el = $("qr");
  if (typeof qrcode === "undefined") return;
  try {
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();
    el.innerHTML = qr.createImgTag(6, 0);
    el.classList.add("ready");
  } catch { /* code + link still shown */ }
}

/* ---------------------------------------------------------------- */
/* Dialogue                                                          */
/* ---------------------------------------------------------------- */

function openDialogue(beatId, onDone) {
  const lines = BEATS[beatId];
  if (!lines) { onDone?.(); return; }
  dialogue = { lines, index: 0, onDone };
  renderDialogueLine();
  $("dialogue").classList.remove("hidden");
}

function renderDialogueLine() {
  const line = dialogue.lines[dialogue.index];
  const speaker = SPEAKERS[line.who];
  $("dlg-portrait").src = speaker.portrait;
  $("dlg-name").textContent = speaker.name;
  $("dlg-name").style.color = speaker.color;
  $("dlg-text").textContent = line.text;
  sfx.beat();
}

function advanceDialogue() {
  if (!dialogue) return;
  dialogue.index++;
  if (dialogue.index >= dialogue.lines.length) skipDialogue();
  else renderDialogueLine();
}

function skipDialogue() {
  const onDone = dialogue?.onDone;
  dialogue = null;
  $("dialogue").classList.add("hidden");
  onDone?.();
}

/* ---------------------------------------------------------------- */
/* Cards & overlays                                                  */
/* ---------------------------------------------------------------- */

let levelCardTimer = null;
function showLevelCard(level) {
  $("card-world").textContent = WORLDS[level.world].name;
  $("card-level").textContent = level.name.toUpperCase();
  const card = $("level-card");
  card.classList.remove("hidden");
  card.style.opacity = "1";
  clearTimeout(levelCardTimer);
  levelCardTimer = setTimeout(() => { card.style.opacity = "0"; }, 2600);
  hudDirty = true;
}

function showAbilityCard(id, onDone) {
  const info = ABILITY_INFO[id];
  $("ability-title").textContent = info.title;
  $("ability-hint").textContent = info.hint;
  $("ability-card").classList.remove("hidden");
  abilityCard = { onDone };
}

function closeAbilityCard() {
  const onDone = abilityCard?.onDone;
  abilityCard = null;
  $("ability-card").classList.add("hidden");
  onDone?.();
}

function toggleJournal(open) {
  journalOpen = open;
  if (open) {
    $("j-shards").textContent = `${shardCount(world.save)} / ${LEVELS.length * 3 - 6}`;
    $("j-motes").textContent = world.motes;
    $("j-abilities").textContent =
      [...world.abilities].map((a) => ABILITY_INFO[a].title).join(" · ") || "NONE YET";
    $("j-letters").textContent = world.save.lettersRead.length
      ? `${world.save.lettersRead.length} letters from Marn`
      : "No letters yet";
  }
  $("journal").classList.toggle("hidden", !open);
}

function startEpilogue() {
  state = "end";
  stopMusic();
  openDialogue("b-epilogue", () => {
    $("end-shards").textContent = `${shardCount(world.save)} / ${LEVELS.length * 3 - 6} shards`;
    $("end-motes").textContent = `${world.motes} motes gathered`;
    $("end-overlay").classList.remove("hidden");
  });
}

function restartRun() {
  $("end-overlay").classList.add("hidden");
  state = "play";
  world.motes = world.save.motesBanked;
  world.loadLevel(0);
}

/* ---------------------------------------------------------------- */
/* HUD                                                               */
/* ---------------------------------------------------------------- */

function updateHud() {
  if (!world.level) return;
  const rows = [];
  for (const p of world.players.values()) {
    const pips = Array.from({ length: world.maxFlame }, (_, i) =>
      `<span class="pip ${i < p.flame ? "lit" : ""}"></span>`).join("");
    const flare = world.abilities.has("flare")
      ? `<span class="flare ${p.flareCharge > 0 ? "ready" : ""}">✦</span>` : "";
    rows.push(`<div class="hud-player" style="--pc:${p.color}">
      <span class="hud-name">${escapeHtml(p.name)}</span>${pips}${flare}
    </div>`);
  }
  $("hud-players").innerHTML = rows.join("");
  $("hud-motes").textContent = world.motes;
  const arr = world.save.shards[world.level.id] ?? [];
  $("hud-shards").textContent = `${arr.filter(Boolean).length}/${world.level.shards.length || 3}`;
  $("hud-level").textContent = `${world.level.id.toUpperCase()} ${world.level.name.toUpperCase()}`;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

/* ---------------------------------------------------------------- */
/* Loop                                                              */
/* ---------------------------------------------------------------- */

let last = performance.now();
let clock = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  clock += dt;
  const frozen = paused || journalOpen || !!dialogue || !!abilityCard || state !== "play";
  if (!frozen) world.step(dt, clock);
  renderer.draw(world, dt);
  if (hudDirty) { hudDirty = false; updateHud(); }
  requestAnimationFrame(loop);
}

/* Audio needs permission to play. Standalone that's a gesture on this page;
 * in the console it's the iframe's delegated autoplay, so we also retry on
 * every event that can follow a suspend: visibility, fullscreen, page show. */
const nudgeAudio = () => { if (!document.hidden) initAudio(); };
for (const eventName of ["pointerdown", "keydown", "pageshow"]) addEventListener(eventName, nudgeAudio);
for (const eventName of ["visibilitychange", "fullscreenchange", "webkitfullscreenchange"]) {
  document.addEventListener(eventName, nudgeAudio);
}
initAudio(); // starts suspended if we're not allowed yet; the retries pick it up

/* J cycles assist air jumps 0 → 1 → 2 → 3 → 0, for when a room won't let you up. */
addEventListener("keydown", (e) => {
  if (e.key !== "j" && e.key !== "J") return;
  const n = world.setAssistAirJumps((world.assistAirJumps + 1) % 4);
  $("card-world").textContent = "ASSIST";
  $("card-level").textContent =
    n === 0 ? "SINGLE JUMP" : `${n + 1}× JUMP (${n} IN AIR)`;
  const card = $("level-card");
  card.classList.remove("hidden");
  card.style.opacity = "1";
  clearTimeout(levelCardTimer);
  levelCardTimer = setTimeout(() => { card.style.opacity = "0"; }, 1800);
});

start().catch((err) => {
  $("room-code").textContent = "✕";
  $("join-url").textContent = `Could not start session: ${err.message}`;
  console.error(err);
});
