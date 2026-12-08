# Character Art & Complete Gameplay Specification — MA SÓI

## 1. Character art direction (non-card assets)

**The character is the asset; a card is not the character.** Do not frame role artwork inside a playing-card border, card back, decorative rectangle, or trading-card composition.

Each role must be delivered as an independent, full-body character illustration with:
- A consistent premium fantasy-chibi 3D art direction, recognizable silhouette, expressive face, readable costume and unique role-specific equipment.
- Transparent-background master PNG (or equivalent alpha channel), plus optimized WebP/AVIF for web.
- Separate portrait/crop variant only when the UI needs one; never bake UI labels or card frames into the artwork.
- Stable role ID and asset manifest entry. Suggested path: `assets/characters/<role-id>.webp`; masters in `assets/characters/source/<role-id>.png`.
- Consistent scale, camera angle, lighting and ground/shadow treatment so characters can stand together in a lobby.
- Separate UI layers for name, faction, alive/dead state, connection state, selection glow and action animation. Never bake those states into the art.
- Clear asset provenance and license metadata. Do not pretend a concept lineup/collage is a set of production-ready individual files.

Character states should be composed from the standalone art plus UI overlays:
- Lobby: full-body avatar, display name, ready/connected status.
- Role reveal: full-body character reveal animation and private role information.
- Day: player roster, alive/dead status and public information only.
- Night: role-specific private action UI and subtle phase effects.
- End game: reveal all roles and show a timeline/report.

## 2. Intro and sound

- Cinematic 10-second opening with layered motion, logo reveal, moonlit forest/fog, controlled transition to the main menu and skip control.
- Sound timeline: wind/forest ambience, low cinematic rise, distant wolf howl, logo sting, then a short transition. Use licensed or original audio assets only.
- Audio must begin after a deliberate user gesture where browser policies require it. Include master/music/SFX volume, mute, and reduced-motion options.
- Intro must not replay unexpectedly on route changes, reconnect or game phase updates.
- Separate sound cues for lobby, night, dawn, vote, death, victory and defeat; audio failure must never block gameplay.

## 3. Required product features

### Main menu
- Play locally on one device (pass-and-play with role privacy screen).
- Play online across multiple phones.
- Character gallery, rules/tutorial, audio/accessibility settings, match history when available.

### Online room
- Create/join by code and QR/link.
- Player roster, connection/readiness state, role-set selection, minimum/maximum player validation.
- Host starts the game only after setup validation.
- Server performs cryptographically secure shuffle and role assignment exactly once per match.
- Each player receives only their own private role payload. Public room snapshots must never include secret roles before game end.

### Game master console
- Start/pause/resume/advance only when allowed by the selected ruleset.
- Current phase/round, living/dead roster, action completion, vote completion and connection state.
- Private moderator-only event ledger with actor, target, action, timestamp, resolution and cause of death.
- Public event feed must be separately filtered and must not leak roles, private targets or seer results early.
- Explicit handling for timeout, player disconnect, host disconnect and invalid actions.

### Rules engine
- Server-authoritative state machine: lobby -> role assignment -> ordered night actions -> resolution -> dawn -> discussion -> vote -> vote resolution -> win check -> next round/end.
- Role registry defines faction, setup constraints, night order, legal targets, action schema, restrictions, death triggers and win condition.
- Validate all actions on the server; reject duplicate, stale, illegal and out-of-phase actions.
- Correct interactions for wolf plurality/ties, seer results, protection, witch save/poison/skip and potion rules, Cupid/lovers, hunter death trigger, simultaneous deaths, tie votes, abstention and win conditions.
- Automated tests for every role, pairwise interactions, information privacy and complete match flow.

### Reconnect and persistence
- Stable player identity via signed reconnect token; token must not grant access to another player's private role.
- Reconnect restores the same player, role and current authorized state; do not re-deal roles after refresh.
- Durable persistence for rooms/matches if hosted server restarts; define retention and cleanup.
- Host recovery or safe pause if the host disconnects.
- Idempotency and rate limits for state-changing actions.

### End-game report and sharing
- When the server confirms a win, reveal all roles to all match participants.
- Generate a chronological match report: players/roles, faction winner, each phase, public vote totals, moderator audit events, actions and causes of death.
- Share only after game end through a report view/link or export; do not expose private data publicly by default.
- Provide replay/review, rematch and return-to-menu options.

## 4. Release acceptance criteria

Do not describe the product as complete until:
1. Every role is an independent full-body art asset, not a card image or a single inseparable collage.
2. Intro animation and sound work on Android Chrome and desktop, with mute/skip and graceful audio fallback.
3. A full online match works from room creation through end-game report on a deployed backend.
4. Each device sees only its own role during play; private information is not present in public payloads.
5. All phases and role abilities are validated by automated tests.
6. Refresh, disconnect/reconnect, server restart, host loss and duplicate actions are tested.
7. End-game results are delivered to all participants and can be reviewed/shared under explicit privacy rules.
8. Mobile portrait UI, performance, accessibility, asset licensing and security have been checked.
