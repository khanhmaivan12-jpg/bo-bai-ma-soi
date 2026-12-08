# Online multiplayer architecture — technical specification

## Purpose
Define the server-backed multiplayer mode without pretending a static HTML page can safely host a live shared game. The local client can run without a server; multiplayer requires a separately deployed realtime service.

## Recommended service boundary
- Static web client: GitHub Pages.
- Realtime API: WebSocket-capable backend (Node.js + TypeScript or an equivalent managed service).
- Database: PostgreSQL for rooms, players, sessions and event history.
- Short-lived presence/cache: Redis or managed equivalent if required at scale.
- Transport: HTTPS/WSS only.

## Server-authoritative state
The server alone assigns roles, validates actions, advances phases and calculates victory. The browser must never be trusted to decide who is a wolf or whether an action is legal.

## Suggested entities
- Room: id, join_code_hash, host_player_id, status, ruleset_id, created_at, expires_at.
- Player: id, room_id, display_name, connection_state, joined_at, eliminated_at.
- SecretRole: room_id, player_id, role_id, assigned_at. Never return the full table to a normal player.
- GameState: room_id, phase, round_number, phase_deadline, state_version.
- GameEvent: room_id, sequence, event_type, public_payload, created_at. Private payloads must be separately scoped.
- PlayerAction: idempotency_key, room_id, player_id, phase_id, action_type, target_player_id, submitted_at.

## Room lifecycle
1. Host creates a room; server creates a high-entropy join token and a short human-readable code.
2. Players join with code/QR and choose a display name.
3. Host locks the lobby and selects a validated ruleset.
4. Server shuffles and assigns roles using a cryptographically secure random source.
5. Each player receives only their own role over their authenticated session.
6. Server starts the night sequence and exposes only actions available to the current role.
7. Server validates all actions, resolves them in documented priority order and emits public dawn results.
8. Day discussion and voting use server-validated ballots.
9. Server checks win conditions, closes the room and stores only the minimum necessary history.

## Security requirements
- Never include hidden role assignments in public room snapshots, HTML, public events or client logs.
- Authenticate host and player sessions separately; do not rely on a room code alone for privileged actions.
- Rate-limit join attempts and actions; expire unused rooms and reconnect tokens.
- Make action submissions idempotent to prevent duplicate votes/actions after reconnect.
- Check room membership and phase on every server request.
- Do not store credentials or service secrets in the client repository.
- Define privacy, retention and deletion policies before public launch.

## Reconnect and recovery
- Each accepted state change increments a monotonically increasing state_version.
- Clients reconnect with a short-lived token and last-seen version.
- Server sends a permission-filtered snapshot followed by missing events.
- Host disconnect must not silently end the game; support transfer to a validated replacement host or pause the room.
- Timeout behavior must be part of the selected ruleset, not an implicit client default.

## Required test scenarios
- Two players submit the same action concurrently.
- A player submits an action after the phase changes.
- A client retries a vote after losing network.
- A non-host tries to advance the phase.
- A player attempts to request another player's role.
- Host disconnects during night resolution.
- Room code is brute-forced or reused after expiry.
- A late joiner attempts to read previous private events.

## Release gate
Do not advertise online multiplayer until the server is deployed, all authorization tests pass, two or more real phones have completed a full game, and reconnect behavior has been tested under interrupted connectivity.


## Deploy the current backend MVP

The current implementation uses Node.js and Socket.IO in `server/`, with an in-memory room store. To create a hosted instance, use the [Render blueprint deployment link](https://render.com/deploy?repo=https://github.com/khanhmaivan12-jpg/bo-bai-ma-soi), review the blueprint, and complete creation while signed in to the hosting account. The blueprint sets `CLIENT_ORIGIN` to `https://khanhmaivan12-jpg.github.io`. After deployment, verify `https://YOUR-SERVICE-URL/health`, copy the HTTPS service URL into `online.html`, and test a full game with five clients. A deployment link does not mean the backend is already deployed; hosting creation requires an authenticated owner action.
