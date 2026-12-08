# SHADOW VILLAGE — Product roadmap

## Current redesign: Realistic Fantasy / 3D

The main page has been replaced with a new responsive experience. The 3D scene is generated from Three.js primitives and includes a moonlit village, trees, cabins, fire pit, lanterns, fog, stars, modeled villagers and a slow camera orbit.

### Completed in code
- [x] Replaced the previous main layout with the SHADOW VILLAGE / THE CURSED MOON experience.
- [x] Added a procedural 3D world and animated camera, lantern light flicker, fog motion and character idle motion.
- [x] Added a responsive landing page, game modes and role codex.
- [x] Added a local pass-and-play setup with randomized role assignment and private sequential reveal.
- [x] Added moderator-assisted night resolution, seer result, protection, witch save/poison, Cupid pair, linked lovers, voting, Thằng Ngố voting variant and win checks.
- [x] Restyled the online lobby to match the new art direction.
- [x] Kept the existing Node.js / Socket.IO server and rules engine instead of duplicating them.
- [x] Updated CI component checks to validate the new client.

## Remaining before release

### Visual quality
- [ ] Replace procedural placeholder villagers with individually authored high-quality realistic 3D character models.
- [ ] Add real skeletal animation, facial expressions, and role-specific reveal animations.
- [ ] Add original licensed music and sound design with mute/volume controls.
- [ ] Test WebGL scene loading and frame rate on lower-end Android devices.
- [ ] Add reduced-motion fallback and a clear error message if WebGL/Three.js is unavailable.

### Rules and local gameplay
- [ ] Replace moderator Hunter prompt with a guided UI flow.
- [ ] Add an end-game scoreboard with every role revealed after the game ends.
- [ ] Add rule configuration for role variants, ties, protection restrictions, potion timing, and lover victory variants.
- [ ] Add state save/restore and recovery after accidental refresh.
- [ ] Add automated tests for the client-side local rules, not only the server engine.

### Online multiplayer
- [x] Existing Socket.IO room client and backend MVP retained.
- [ ] Deploy backend and verify /health.
- [ ] Complete a full match on at least two real phones.
- [ ] Add durable database storage, signed reconnect tokens, reconnect recovery and host handoff.
- [ ] Add idempotency and stronger authorization/rate-limit tests.
- [ ] Review all role-private payloads and public snapshots for information leaks.
- [ ] Test simultaneous actions, disconnected players, late joins and server restarts.

## Release gate

Do not call this production-ready until:
1. CI passes for the new client and backend.
2. The 3D scene has been tested on desktop and Android browsers.
3. Every enabled role's rules have isolated and interaction tests.
4. Online service is deployed and a complete game works across multiple devices.
5. Private roles remain private through all events and reconnect paths.
6. Art, audio, accessibility, performance and usage rights have been reviewed.
