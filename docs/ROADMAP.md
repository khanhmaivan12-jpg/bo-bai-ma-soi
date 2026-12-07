# Product roadmap — MA SÓI Experience Hub

## Release goal
Build a polished Vietnamese Werewolf experience: local pass-and-play first, then secure realtime play across phones. The game director supports the table; ultimately the rules engine should drive the sequence.

## Milestone 1 — Client experience
- [x] Animated opening with 10-second duration and skip control.
- [x] Existing card gallery and local setup retained.
- [x] Voice-led prompts for night/day using browser speech synthesis.
- [x] Repeat, next, stop and mute controls.
- [ ] Test intro on Android Chrome, iOS Safari and desktop browsers.
- [ ] Verify Vietnamese voice availability; keep visual prompts usable when speech is unavailable.
- [ ] Add an explicit start-audio gesture before expecting sound.

## Milestone 2 — Rules engine
Build a standalone, testable game core with:
- Explicit phases: lobby → role assignment → night actions → action resolution → dawn announcement → discussion → voting → vote resolution → win check → next round/game over.
- Canonical role registry: faction, setup limits, night order, action schema, targets, restrictions, death triggers and win condition.
- Validated action queue; no phase advances until required actions are completed or explicitly skipped under the selected ruleset.
- Tie-vote rules, abstentions, protected targets, potion timing, linked lovers, hunter triggers, immunity and simultaneous deaths.
- Event log that never leaks hidden role information to unauthorized players.
- Automated tests for every role, win condition and interacting ability.

## Milestone 3 — Local reliability
- Persist versioned game state in local storage.
- Recover from refresh, accidental tab close and device sleep.
- Add explicit resume and end-game confirmation.
- Hide role by default; reveal only on deliberate tap, then cover before passing the phone.
- Add accessible focus states, keyboard support, reduced-motion support and readable contrast.

## Milestone 4 — Online multiplayer
- [x] Added a separate mobile client at `online.html`.
- [x] Added a Socket.IO server MVP under `server/` with room creation/join, private role delivery, basic night actions and voting.
- [x] Added a Render blueprint and a basic automated game-engine test suite.
- [ ] Deploy the backend and set `CLIENT_ORIGIN` to the published frontend origin.
- [ ] Integrate reconnect, host recovery, durable database storage, and complete security tests.

Static GitHub Pages cannot be the authoritative multiplayer server. The MVP backend must be deployed separately and hardened with:
- Room codes and QR join links.
- Host/moderator and individual player sessions.
- Server-authoritative phase transitions and role assignment.
- Private role delivery; never send the complete role deck in public client state.
- Reconnect tokens, heartbeats, idempotent actions, rate limits and host recovery.
- Server-side validation of every action and win check.
- HTTPS/WSS, secrets outside the client, privacy policy and data retention controls.

## Milestone 5 — Art and sound
- Produce each role illustration as an individual file; never use a collage as a card asset.
- Maintain fantasy-chibi art direction: moonlit navy, silver-blue rim light, selective gold accents, distinct faction palettes and legible silhouettes.
- Keep a 4K master per role and export optimized WebP/AVIF derivatives for mobile.
- Use stable filenames and an asset manifest with role ID, path, dimensions, source, license and optimization status.
- Record Vietnamese voice lines for consistent pacing and pronunciation; browser TTS is a fallback, not a guaranteed consistent voice.

## Milestone 6 — Release gate
Do not call the game production-ready until:
- [ ] Complete game from creation through win and restart on the deployed online service.
- [ ] Every role ability tested in isolation and in interacting combinations.
- [ ] No duplicate or out-of-phase actions.
- [ ] Tie votes and all configured win conditions behave correctly.
- [ ] Secret information is not exposed through public UI, logs, API responses or reconnect.
- [ ] Refresh/reconnect and host loss are tested.
- [ ] Android low-end performance and portrait layout verified.
- [ ] Audio can be muted, repeated and used without blocking the game.
- [ ] Automated tests and manual playtests documented.
- [ ] Asset, audio, privacy and accessibility reviews complete.
