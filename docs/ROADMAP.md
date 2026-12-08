# Product roadmap — MA SÓI Experience Hub

## Release goal
Build a polished Vietnamese Werewolf experience with independent full-body character art, cinematic audio, a reliable one-device mode and secure realtime multiplayer. The game director supports the table; the server-authoritative rules engine controls legal state changes.

## Milestone 1 — Client experience
- [x] Animated opening with 10-second duration and skip control.
- [x] Existing role gallery and local setup retained.
- [x] Voice-led prompts for night/day using browser speech synthesis.
- [x] Repeat, next, stop and mute controls.
- [ ] Add/verify cinematic intro sound timeline and explicit first-touch audio enable.
- [ ] Test intro on Android Chrome, iOS Safari and desktop browsers.
- [ ] Verify Vietnamese voice availability; visual prompts must remain usable when speech is unavailable.
- [ ] Keep audio from replaying on route changes, reconnect or game phase updates.
- [ ] Verify reduced-motion and audio controls.

## Milestone 2 — Character art system (required; no card-frame artwork)
- [ ] Produce every role as an independent full-body transparent character asset, not a card and not only a collage.
- [ ] Standardize camera angle, scale, lighting, silhouette and fantasy-chibi art direction.
- [ ] Add asset manifest with role ID, source/master path, optimized path, dimensions, license and status.
- [ ] Separate art from role labels, faction indicators, alive/dead state, connection state and selection effects.
- [ ] Add role reveal, lobby avatar, night action and end-game reveal presentations.
- [ ] Generate optimized mobile derivatives and verify loading/performance.

## Milestone 3 — Rules engine
Build a standalone, testable game core with:
- Explicit phases: lobby -> role assignment -> ordered night actions -> action resolution -> dawn -> discussion -> voting -> vote resolution -> win check -> next round/game over.
- Canonical role registry: faction, setup limits, night order, action schema, targets, restrictions, death triggers and win condition.
- Validated action queue; no phase advances until required actions are completed or explicitly skipped under the selected ruleset.
- Tie-vote rules, abstentions, protected targets, potion timing, linked lovers, hunter triggers, immunity and simultaneous deaths.
- Separate moderator-only audit log and filtered public event feed.
- Automated tests for every role, win condition and interacting ability.

## Milestone 4 — Local reliability
- Persist versioned game state in local storage.
- Recover from refresh, accidental tab close and device sleep.
- Add explicit resume and end-game confirmation.
- Hide role by default; reveal only on deliberate tap, then cover before passing the phone.
- Add accessible focus states, keyboard support, reduced-motion support and readable contrast.

## Milestone 5 — Online multiplayer
- [x] Added a separate mobile client at `online.html`.
- [x] Added a Socket.IO server MVP under `server/` with room creation/join, private role delivery, basic night actions and voting.
- [x] Added a Render blueprint and a basic automated game-engine test suite.
- [ ] Deploy the backend and set `CLIENT_ORIGIN` to the published frontend origin.
- [ ] Add durable database persistence, signed reconnect tokens, reconnect flow and host recovery.
- [ ] Add moderator dashboard with per-phase status, action completion, alive/dead status and moderator-only event ledger.
- [ ] Add end-game report and participant-only sharing.
- [ ] Complete security and end-to-end match tests.

Static GitHub Pages cannot be the authoritative multiplayer server. The backend must be deployed separately and hardened with:
- Room codes and QR join links.
- Host/moderator and individual player sessions.
- Server-authoritative phase transitions and role assignment.
- Private role delivery; never send the complete role deck in public client state.
- Reconnect tokens, heartbeats, idempotent actions, rate limits and host recovery.
- Server-side validation of every action and win check.
- HTTPS/WSS, secrets outside the client, privacy policy and data retention controls.

## Milestone 6 — Audio, art and content
- Produce each role illustration as an individual file; never use a card frame or an inseparable collage as the production asset.
- Maintain fantasy-chibi art direction: moonlit navy, silver-blue rim light, selective gold accents, distinct faction palettes and legible silhouettes.
- Keep a high-resolution master per role and export optimized WebP/AVIF derivatives for mobile.
- Use stable filenames and an asset manifest with role ID, path, dimensions, source, license and optimization status.
- Use licensed or original music/SFX and Vietnamese voice lines; browser TTS is a fallback, not a guaranteed consistent voice.

## Milestone 7 — Release gate
Do not call the game production-ready until:
- [ ] Complete match from creation through win and report on the deployed online service.
- [ ] Every role ability tested in isolation and in interacting combinations.
- [ ] No duplicate or out-of-phase actions.
- [ ] Tie votes and all configured win conditions behave correctly.
- [ ] Secret information is not exposed through public UI, logs, API responses or reconnect.
- [ ] Refresh/reconnect and host loss are tested.
- [ ] Android low-end performance and portrait layout verified.
- [ ] Audio can be muted, repeated and used without blocking the game.
- [ ] End-game report is visible to all participants after the win is confirmed.
- [ ] Automated tests and manual playtests documented.
- [ ] Asset, audio, privacy and accessibility reviews complete.
