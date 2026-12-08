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

### P1 — Reconnect works only while the in-memory room exists
- Updated code stores cryptographically random reconnect tokens server-side, validates them, rotates them after successful use, and rate-limits reconnect attempts.
- The browser stores its own token and reconnects to restore the same player and private role. Expired/invalid sessions are cleared locally.
- The moderator role roster is sent through a dedicated Socket.IO event only to the host socket; public room snapshots still omit roles until the match ends.
- Rooms and tokens remain in process memory. A backend restart or sleeping instance can still erase an active room; persistent storage and host transfer are not implemented.
- Impact: refresh/reconnect is supported within a live process, but server restarts and host loss still interrupt a match.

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

## Implementation update — 2026-12-08

- Added server-side, single-use reconnect tokens with rotation and rate limiting.
- Added same-player restoration and private-role re-delivery after reconnect.
- Added moderator-only role roster delivery; the roster is not broadcast to the room.
- Updated `online.html` to persist the reconnect token in the same browser, recover automatically after connecting, and include the configured backend URL in room invitations.
- Updated README and backend deployment notes to reflect these capabilities and their limitations.
- GitHub source writes succeeded. Automated workflow status and live two-device play were not verified in this update, and backend hosting was not configured.

## Implementation update — 2026-12-08 (integration hardening)

- Added a Socket.IO integration test that boots a local backend process and connects five test clients.
- The test checks private role delivery, host-only full-role roster delivery, reconnecting into the same player identity, private-role restoration, token rotation, and rejection of replayed tokens.
- Added `socket.io-client` as a development dependency; the existing `npm test` script runs unit and integration tests.
- Set the Render blueprint's CORS origin to the published GitHub Pages origin and aligned the backend health version with package version `0.2.0`.
- The execution environment here could not reach GitHub over the network, so I could not run the test suite locally. GitHub Actions status and the live backend remain unverified.

## Audit limitation

No external hosting account was available through this repository connection, so this audit did not create or configure a Render service. No claim is made that multiplayer deployment or two-device end-to-end play has been verified.
