# Website Audit — SHADOW VILLAGE / The Cursed Moon

Audit date: 2026-12-08
Repository: https://github.com/khanhmaivan12-jpg/bo-bai-ma-soi
Published frontend: https://khanhmaivan12-jpg.github.io/bo-bai-ma-soi/

## Scope and evidence

Reviewed the published page's rendered content, repository tree, `index.html`, `online.html`, `data/roles.json`, `server/src/game-engine.js`, `server/src/server.js`, backend tests, Pages workflow, Render blueprint, and the project README/roadmap/specifications. The latest observed GitHub Pages workflow run for commit `0f23eda0e6c546697b6fc96b4bb13b107209060a` completed successfully. This is source/configuration review plus CI evidence; it is not a substitute for browser console inspection or a two-phone live match.

## Findings

### P0 — Online multiplayer is not confirmed operational
- `online.html` requires the player to enter a backend URL manually.
- The repository contains a Render blueprint, but no deployed backend URL or successful live `/health` check was verified during this audit.
- GitHub Pages serves static assets only; it cannot run the Node.js Socket.IO server.
- Impact: the online lobby can load while cross-device play remains unavailable until a backend is deployed and configured.

### P1 — Reconnect and room recovery are incomplete
- The server issues a `reconnectToken` when a room is created, but the token is not stored in a server-side lookup or validated by a reconnect event.
- Player identity is associated with the current Socket.IO connection. A refresh or connection loss does not restore the same session or private role.
- Rooms live in process memory and are lost when the backend restarts or sleeps.
- Impact: a player can lose their place/role and an in-progress match can disappear.

### P1 — Game-rule coverage is a classic MVP, not the full role catalogue
- The server engine supports a limited set: wolf, seer, protector, witch, hunter, cupid, village idiot, and villager.
- The repository's broader role catalogue marks many roles as not implemented; those should not be presented as playable.
- The Hunter's death-trigger shot is not a complete guided online action flow.
- Rule variants such as potion limits/timing, consecutive protection restrictions, detailed hunter resolution, and alternate lover victory conditions need explicit rules and tests.
- Impact: unusual role combinations or edge cases may not match a group's chosen rules.

### P1 — Character art is still placeholder/procedural
- The 3D world uses procedural geometry for villagers.
- The role gallery uses simple SVG/CSS illustrations rather than a finished set of individual high-resolution full-body character assets.
- Impact: the current visual direction is a prototype-quality character system, not the final production art package.

### P1 — Audio and cinematic intro are missing
- The main page explicitly reports that audio has not been integrated; source inspection found no audio playback implementation in `index.html`.
- The planned 10-second intro, skip control, music/SFX controls, and phase-specific sound cues are not implemented.
- Impact: the cinematic audiovisual experience is incomplete.

### P2 — Local game recovery and client-side tests are missing
- The local game flow has no localStorage/sessionStorage save/restore path.
- The current CI checks inline JavaScript syntax, required element markers, and the backend game-engine tests. It does not perform browser automation for local gameplay, responsive layouts, WebGL fallback, or an end-to-end online match.
- Impact: refresh recovery and real-device regressions may go undetected.

### P2 — 3D dependency/performance needs real-device validation
- Three.js is loaded from a CDN. A blocked CDN prevents the scene from rendering.
- The scene creates many trees, shadow-casting meshes, lights, and animated objects; mobile performance has not been verified by this audit.
- Impact: weak networks or lower-end phones may see a missing scene or low frame rate.

## Existing safeguards observed

- The game engine uses cryptographic randomness for role shuffling and room codes.
- Public room snapshots omit secret role assignments until the game ends.
- The server validates host-only phase resolution and validates player actions in the game engine.
- The repository has automated game-engine tests and a GitHub Actions Pages workflow; the latest observed workflow run succeeded.

## Recommended release gates

1. Deploy the backend, configure `CLIENT_ORIGIN` to the published site, and verify `/health` over HTTPS.
2. Add authenticated reconnect tokens, same-player recovery, host-loss handling, and persistence or clearly defined room expiry.
3. Complete the enabled roles' rules and pairwise interaction tests; implement the Hunter flow.
4. Add browser-level tests for local setup, private role reveal, night resolution, voting, victory, mobile layouts, and 3D fallback.
5. Test a complete game on at least two real phones, including disconnect/reconnect and server restart.
6. Deliver individually authored character assets and original/licensed audio; include mute, volume, skip-intro, and reduced-motion options.
7. Update the website status labels only after the corresponding release gate has passed.

## Audit limitation

No external hosting account was available through this repository connection, so this audit did not create or configure a Render service. No claim is made that multiplayer deployment or two-device end-to-end play has been verified.
