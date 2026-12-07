const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../src/game-engine");

function fillRoom(count = 8) {
  const room = engine.createRoom({ hostName: "Host", title: "Test room" });
  const host = room.players[0];
  for (let i = 1; i < count; i++) engine.addPlayer(room, "Player " + (i + 1));
  return { room, host };
}

test("creates unique six-character room code and safe public snapshot", () => {
  const { room } = fillRoom();
  const snapshot = engine.publicRoom(room);
  assert.match(room.code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.equal(snapshot.players.length, 8);
  assert.equal(JSON.stringify(snapshot).includes('"roles"'), false);
});

test("rejects starting a game with fewer than five players", () => {
  const room = engine.createRoom({ hostName: "Host" });
  assert.throws(() => engine.startGame(room, room.hostPlayerId, []), /ít nhất 5/);
});

test("only host can start and role assignments remain private", () => {
  const { room, host } = fillRoom();
  assert.throws(() => engine.startGame(room, room.players[1].id, []), /Chỉ quản trò/);
  const roles = engine.startGame(room, host.id, ["seer", "protector"]);
  assert.equal(roles.length, 8);
  assert.ok(roles.every(r => r.playerId && r.roleName));
  assert.equal(engine.publicRoom(room).roles, undefined);
  assert.ok(engine.privateRole(room, roles[0].playerId));
});

test("rejects illegal night target and accepts a valid wolf action", () => {
  const { room, host } = fillRoom();
  engine.startGame(room, host.id, []);
  const wolf = room.players.find(p => room.roles[p.id] === "wolf");
  const victim = room.players.find(p => p.id !== wolf.id && room.roles[p.id] !== "wolf");
  const teammate = room.players.find(p => p.id !== wolf.id && room.roles[p.id] === "wolf");
  assert.ok(teammate);
  assert.throws(() => engine.submitNightAction(room, wolf.id, { targetPlayerId: teammate.id }), /đồng đội/);
  assert.deepEqual(engine.submitNightAction(room, wolf.id, { targetPlayerId: victim.id }), { accepted: true, resolved: false });
});

test("rejects votes from eliminated players", () => {
  const { room, host } = fillRoom();
  engine.startGame(room, host.id, []);
  room.phase = "day";
  room.players[1].alive = false;
  assert.throws(() => engine.submitVote(room, room.players[1].id, room.players[2].id), /đã bị loại/);
});

test("rejects phase resolution from non-host", () => {
  const { room, host } = fillRoom();
  engine.startGame(room, host.id, []);
  assert.throws(() => engine.resolveNight(room, room.players[1].id), /Chỉ quản trò/);
});
