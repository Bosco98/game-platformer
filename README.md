# Skyline Scramble — OpenControl platformer

Fullscreen multiplayer platformer in plain HTML/JS. Phones are the
controllers (classic d-pad + A/B) via the vendored
[`@opencontrol/sdk`](https://github.com/Bosco98/Opn-gamedeck) IIFE bundle
(`opencontrol.js`) — no build step, no dependencies.

## Play

- **Standalone:** `node server.mjs`, open the printed Network URL on a big
  screen, scan the QR with your phone.
- **As an Opn-gamedeck cartridge:** the deck loads this page in an iframe with
  `?oc=console`; the SDK bridges to the console automatically and players are
  injected with no re-scan. This repo's GitHub Pages URL is what goes in the
  deck's `games.json` (profile: `classic`).

## Updating the SDK

Copy a freshly built `opencontrol.js` + `opencontrol.js.map` from the SDK's
`dist/` into this folder and commit.
