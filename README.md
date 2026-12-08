# SHADOW VILLAGE — The Cursed Moon

**Realistic Fantasy direction · procedural 3D scene · Vietnamese Werewolf game**

SHADOW VILLAGE is a responsive browser game for desktop and mobile. The main screen now uses a custom Three.js scene assembled from procedural 3D geometry: a moonlit forest village, cabins, lanterns, a central fire, fog, stars, modeled villagers and a slow cinematic camera.

## Current implementation

- **New main experience:** index.html has been redesigned as a new world, not patched into the previous card-gallery layout.
- **3D world:** Three.js r128 scene with a moving camera, atmospheric fog, moon lighting, trees, village buildings, lantern flicker, mist and animated 3D figures. Three.js is loaded from a CDN; if the CDN is blocked, the procedural 3D scene will not render.
- **Local game:** 5–20 players, shuffled roles, private pass-and-play reveal, night action board, seer result for moderator, protection, witch save/poison, first-night Cupid pairing, linked lovers, voting, Village Idiot variant, Hunter prompt and win checks.
- **Role codex:** eight currently configured roles with descriptions and faction/win guidance.
- **Online lobby:** online.html retains the Socket.IO room client and now shares the new dark realistic-fantasy visual direction.
- **Online role privacy:** the server sends each player only their own role and sends the complete role roster through a separate private event only to the moderator socket.
- **Reconnect:** single-use reconnect tokens are stored by the server, rotated on recovery, and kept locally by the browser; room invites can include the configured backend URL.
- **Backend:** server/ retains the Node.js + Socket.IO MVP, role assignment and server-side action validation. render.yaml is the deployment blueprint.
- **Automated checks:** GitHub Actions validates inline JavaScript and runs unit plus Socket.IO integration tests for role privacy, host-only role roster delivery, reconnect recovery, and single-use token rotation.

## Honest status and limitations

| Capability | Current status |
|---|---|
| Procedural 3D world and animated camera | Implemented in the client; browser/device visual verification still required |
| One-device role reveal and local match flow | Implemented as a playable moderator-assisted MVP |
| Night actions, voting and win checks | Implemented for a limited classic ruleset; not every variant or edge case is covered |
| Individual high-resolution realistic character art | Not yet produced. The 3D figures are procedural models and the codex silhouettes are CSS illustrations |
| Online room client | Present; requires a reachable deployed backend |
| Backend deployment and two-phone end-to-end test | Not verified; do not assume online play is live |
| Same-process player reconnect and private-role recovery | Implemented in code; integration test added, but passing CI result and live public backend still need verification |
| Persistent rooms across server restarts and host transfer | Not implemented; current rooms live in server memory |
| Production release | Not ready until automated tests, deployed multiplayer and real-device testing pass |

## Run / publish

Static website: https://khanhmaivan12-jpg.github.io/bo-bai-ma-soi/

- Main experience: index.html
- Online lobby: online.html
- Backend: server/
- Render blueprint: render.yaml
- [Deploy backend to Render](https://render.com/deploy?repo=https://github.com/khanhmaivan12-jpg/bo-bai-ma-soi) — requires repository owner sign-in and creation of the service
- Android deployment guide: docs/ANDROID_DEPLOY.md

GitHub Pages serves only static files. For online play, create the backend service from the [Render deployment blueprint](https://render.com/deploy?repo=https://github.com/khanhmaivan12-jpg/bo-bai-ma-soi), then verify its `/health` endpoint and enter its HTTPS URL in online.html. The service is not live until the repository owner completes this authenticated deployment. The blueprint sets `CLIENT_ORIGIN` to the current published frontend origin. Open online.html, enter the backend URL, connect, create a room, then share the generated invite link; when the backend URL is present, it is included in the invite. Returning players can reconnect from the same browser using a rotating single-use token and recover their private role while the same server process and room still exist. This flow is not confirmed live until the backend's /health endpoint and a complete match are tested.

## Documents

- [Roadmap and release checklist](docs/ROADMAP.md)
- [Role catalogue and art guide](docs/ROLES.md)
- [Online architecture and security notes](docs/ONLINE_ARCHITECTURE.md)
- [Android deployment walkthrough](docs/ANDROID_DEPLOY.md)

## Rights

The procedural geometry and CSS are original project code. Confirm the usage rights for every external library, font, sound, and future art asset before public release.
