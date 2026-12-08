# Ma Soi realtime backend (MVP)

This is an initial server-authoritative multiplayer service. It is not yet production-certified.

## Deploy
1. Deploy the `server/` directory to a Node.js host such as Render.
2. Configure `CLIENT_ORIGIN` to the exact published frontend origin (do not leave it as `*` for a public production deployment).
3. Check `/health`.
4. Connect the web client using the deployed HTTPS endpoint; Socket.IO negotiates WSS automatically.
5. Test a complete game with at least five real devices.

A Render blueprint is provided at the repository root as `render.yaml`.

## Events
Client → server:
- `room:create` { name, title }
- `room:join` { code, name }
- `room:reconnect` { reconnectToken } — restores the same player in the same live room; token rotates on successful use
- `game:start` { roles: ["seer", "protector"] } — host only
- `game:night-action` { targetPlayerId, secondTargetPlayerId?, kind? }
- `game:resolve-night` — host only
- `game:vote` { targetPlayerId }
- `game:resolve-vote` — host only

Server → client:
- `room:created`, `room:joined` — includes a reconnect token for the receiving player
- `room:update` — public roster/state only; no hidden roles
- `game:your-role` — private role for the receiving socket
- `game:moderator-roles` — complete role roster sent only to the moderator/host socket; never broadcast it to the room
- `game:action-accepted`, `game:event`, `app:error`

## Automated verification

`npm test` runs the game-engine unit tests and a local Socket.IO integration test. The integration test creates a temporary backend process, joins five clients, checks private role delivery and host-only role roster delivery, verifies reconnect restoration and single-use token rotation, then automatically plays one complete five-player match through night actions, a private seer result, voting and victory. A passing test run must still be confirmed in GitHub Actions before treating it as verified.

## Current limitations
- Rooms are held in memory and are lost on server restart or sleeping free instances.
- Reconnect tokens are now verified server-side, single-use, rotated on successful recovery, and removed when the room expires. The browser stores the token locally and requests its private role again after reconnect.
- Recovery only works while the same server process and room remain alive. A server restart still clears rooms and tokens; persistent database, host transfer, production-grade rate limiting, full rules coverage and a live multi-device test remain required.
- The MVP supports a classic subset; custom/variant roles in docs/ROLES.md are not automatically implemented.
- This backend is an implementation starting point, not a claim of a secure finished production service. Run security and gameplay testing before inviting the public.
