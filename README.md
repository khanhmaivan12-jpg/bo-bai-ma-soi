# MA SÓI — Werewolf Experience Hub

**A premium Vietnamese Werewolf game experience**  
Fantasy chibi · moonlit navy · silver-blue highlights · restrained gold · mobile-first.

## Product direction
The intended product has two modes:
1. **Một thiết bị:** one phone is passed between players for private role reveal.
2. **Nhiều thiết bị:** each player joins on their own phone using a room code or QR. This requires an authoritative realtime backend; static GitHub Pages alone is not enough.

## Current build
- 10-second animated cinematic opening with a skip action.
- Vietnamese voice-led night/day prompts using browser speech synthesis where supported.
- Controls to continue, repeat, stop and mute voice guidance.
- Existing role reveal, phase controls, player list, voting controls and card gallery retained.

## Honest implementation status

| Capability | Status |
|---|---|
| Cinematic intro and skip | Implemented in client |
| Existing card gallery and one-device setup | Present in current client |
| Private pass-and-play role reveal | Present; players must protect the screen |
| Vietnamese voice prompts | Implemented; voice availability varies by device/browser |
| Fully automatic role abilities and night resolution | Not complete; moderator confirmation is still needed |
| Realtime multiplayer across phones | MVP client and Socket.IO server added; deployment and real-device verification remain |
| Private role delivery | Server MVP sends role privately; reconnect/security review still required |
| Complete individual 4K role-art library | Not complete; requires a separate asset-production pass |
| Production release validation | Not complete; use docs/ROADMAP.md |

## Open the app
The expected GitHub Pages URL is:
https://khanhmaivan12-jpg.github.io/bo-bai-ma-soi/

If Pages has not been enabled in repository Settings → Pages, enable deployment from the main branch and repository root first.

## Online mode MVP\n- Open `online.html` for the separate-phone interface.\n- Backend source is in `server/`; deployment blueprint is `render.yaml`.\n- The backend must be deployed and `CLIENT_ORIGIN` configured before online play works. It currently keeps rooms in memory and is not production-certified.\n\n## Product architecture
- **Client:** responsive HTML/CSS/JavaScript, card gallery, setup, role reveal, phase UI, voice director.
- **Game core (next):** deterministic state machine, per-role rules, action validation, win conditions and event log.
- **Persistence (next):** versioned local save/restore.
- **Online service (next):** room lifecycle, authenticated sessions, authoritative state, private role messages, reconnect and rate limits.
- **Art pipeline (next):** one source image per role, 4K master, optimized WebP/AVIF derivatives, stable filenames and license manifest.
- **Audio pipeline (next):** recorded Vietnamese voice lines, with browser TTS as fallback.

## Design principles
- One clear primary action per screen.
- Readable on phone widths; touch targets around 44px or larger.
- Keep secret roles hidden by default; never reveal hidden roles in public logs.
- Voice and visual phase must stay synchronized. A voice prompt must not silently resolve an action.
- Variant-specific role rules must be explicit.

## Project documents
- Product roadmap and release checklist: docs/ROADMAP.md
- Role catalogue and art production guide: docs/ROLES.md

## License and attribution
Confirm usage rights for every image, font, sound and external asset before public release. Do not label the project production-ready until multiplayer, rules validation, accessibility and device testing are complete.
