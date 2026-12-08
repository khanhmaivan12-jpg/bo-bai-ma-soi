# MA SÓI — Werewolf Experience Hub

**A premium Vietnamese Werewolf game experience**  
Fantasy chibi · moonlit navy · silver-blue highlights · restrained gold · mobile-first.

## Product direction

Two play modes are planned:
1. **Một thiết bị:** one phone is passed between players for private role reveal.
2. **Nhiều thiết bị:** each player joins on their own phone using a room code or QR. This requires an authoritative realtime backend; static GitHub Pages alone is not enough.

## Current build

- 10-second animated cinematic opening with a skip action.
- Vietnamese voice-led night/day prompts using browser speech synthesis where supported.
- Existing controls for continuing, repeating, stopping and muting voice guidance.
- Existing role reveal, phase controls, player list, voting controls and card gallery.
- Online room creation/join, room QR/link sharing, private role delivery, action submission, voting and end-game role reveal.
- Server-side MVP rules for wolf majority selection, seer results, protection, witch save/poison, Cupid first-night pairing, lovers' night-death linkage and win checks.
- Automated tests run through GitHub Actions.

## Honest implementation status

| Capability | Status |
|---|---|
| Cinematic intro and skip | Implemented in client; real-device testing remains |
| Existing card gallery and one-device setup | Present in current client |
| Private pass-and-play role reveal | Present; players must protect the screen |
| Vietnamese voice prompts | Implemented; voice availability varies by device/browser |
| Fully automatic role director and all role abilities | Not complete; moderator confirmation and a limited ruleset remain |
| Realtime multiplayer across phones | MVP client and Socket.IO server added; backend deployment and real-device verification remain |
| Private role delivery | Server sends role privately; reconnect/security review remains |
| End-game role reveal | Only included in public room snapshots after the game ends |
| Complete individual 4K role-art library | Not complete; requires a separate asset-production pass |
| Production release validation | Not complete; see docs/ROADMAP.md |

## Latest implementation update\n\n- Root `index.html` remains the main one-device game console and role-card library; it now also includes a separate gallery of eight standalone full-body SVG role illustrations under `assets/roles/`.\n- New role illustrations: Wolf, Seer, Protector, Witch, Hunter, Cupid, Village Idiot (Thằng Ngố), and Villager. Each illustration is an individual SVG file, not a collage. These are starter vector illustrations, not final 4K character art.\n- Android deployment walkthrough: [docs/ANDROID_DEPLOY.md](docs/ANDROID_DEPLOY.md).\n\n## Open the app

Expected GitHub Pages URL:
https://khanhmaivan12-jpg.github.io/bo-bai-ma-soi/

If Pages has not been enabled in repository Settings → Pages, enable deployment from the GitHub Actions workflow.

## Online mode MVP

- Open `online.html` for the separate-phone interface.
- Backend source is in `server/`; deployment blueprint is `render.yaml`.
- Deploy the backend separately and set `CLIENT_ORIGIN` to the published frontend origin.
- The backend currently keeps rooms in memory. Rooms are lost if the service restarts; persistent storage and reconnect recovery are not implemented.
- Use only for testing, not for high-stakes or tournament games.

## Architecture

- **Client:** responsive HTML/CSS/JavaScript, card gallery, setup, role reveal, phase UI and browser voice prompts.
- **Game core:** a Node.js module with role assignment, server-side validation, night resolution, voting, win checks and a public/private data boundary. The online ruleset is intentionally limited.
- **Persistence:** local save/restore in the one-device client; durable server storage remains future work.
- **Online service:** Socket.IO room lifecycle, private role messages, room codes and basic rate limiting. Secure reconnect, host recovery and durable storage remain future work.
- **Art pipeline:** one source image per role, 4K master, optimized WebP/AVIF derivatives, stable filenames and a license manifest.
- **Audio pipeline:** recorded Vietnamese voice lines are preferred for consistent pronunciation; browser speech synthesis is a fallback.

## Design principles

- One clear primary action per screen.
- Readable on phone widths; touch targets around 44px or larger.
- Keep secret roles hidden by default; never reveal hidden roles in public logs.
- Voice and visual phase must stay synchronized. A voice prompt must not silently resolve an action.
- Variant-specific role rules must be explicit.
- Do not claim production readiness until multiplayer, rules validation, accessibility and device testing are complete.

## Project documents

- Product roadmap and release checklist: `docs/ROADMAP.md`
- Role catalogue and art production guide: `docs/ROLES.md`
- Online architecture: `docs/ONLINE_ARCHITECTURE.md`

## License and attribution

Confirm usage rights for every image, font, sound and external asset before public release. Do not label the project production-ready until multiplayer, rules validation, accessibility and device testing are complete.
