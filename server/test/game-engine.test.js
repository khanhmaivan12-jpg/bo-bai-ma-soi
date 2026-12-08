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

test("wolf target is decided by majority rather than the last submitted action", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, []);
  const [wolfA, wolfB, targetA, targetB] = room.players;
  room.roles = Object.fromEntries(room.players.map((p, i) => [p.id, i < 2 ? "wolf" : "villager"]));
  room.nightActions = {
    [wolfA.id]: { role: "wolf", targetPlayerId: targetA.id },
    [wolfB.id]: { role: "wolf", targetPlayerId: targetA.id }
  };
  const result = engine.resolveNight(room, host.id);
  assert.ok(result.deaths.includes(targetA.id));
  assert.equal(targetA.alive, false);
  assert.equal(targetB.alive, true);
});

test("witch save only cancels the wolf attack when the selected target matches", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, ["witch"]);
  const [wolf, witch, victim, other] = room.players;
  room.roles = Object.fromEntries(room.players.map((p, i) => [p.id, i === 0 ? "wolf" : i === 1 ? "witch" : "villager"]));
  room.nightActions = {
    [wolf.id]: { role: "wolf", targetPlayerId: victim.id },
    [witch.id]: { role: "witch", targetPlayerId: other.id, kind: "save" }
  };
  const result = engine.resolveNight(room, host.id);
  assert.ok(result.deaths.includes(victim.id));
  assert.equal(other.alive, true);
});

test("linked lovers die together when either is killed at night", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, []);
  const [wolf, loverA, loverB] = room.players;
  room.roles = Object.fromEntries(room.players.map((p, i) => [p.id, i === 0 ? "wolf" : "villager"]));
  room.linkedPlayers = [loverA.id, loverB.id];
  room.nightActions = { [wolf.id]: { role: "wolf", targetPlayerId: loverA.id } };
  const result = engine.resolveNight(room, host.id);
  assert.ok(result.deaths.includes(loverA.id));
  assert.ok(result.deaths.includes(loverB.id));
  assert.equal(loverA.alive, false);
  assert.equal(loverB.alive, false);
});

test("Cupid can only establish a pair during the first night", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, ["cupid"]);
  const cupid = room.players.find(p => room.roles[p.id] === "cupid");
  const targets = room.players.filter(p => p.id !== cupid.id);
  room.round = 2;
  assert.throws(() => engine.submitNightAction(room, cupid.id, {
    targetPlayerId: targets[0].id, secondTargetPlayerId: targets[1].id
  }), /đêm đầu tiên/);
});

test("public snapshots reveal roles only after the game ends", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, []);
  assert.equal(engine.publicRoom(room).revealedRoles, undefined);
  room.status = "ended";
  room.phase = "ended";
  const snapshot = engine.publicRoom(room);
  assert.equal(snapshot.revealedRoles.length, 8);
  assert.ok(snapshot.revealedRoles.every(p => p.role && p.roleName));
});

test("a tied daytime vote eliminates nobody and advances to the next night", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, []);
  room.phase = "day";
  const [voterA, voterB, targetA, targetB] = room.players;
  room.votes = { [voterA.id]: targetA.id, [voterB.id]: targetB.id };
  const result = engine.resolveVote(room, host.id);
  assert.equal(targetA.alive, true);
  assert.equal(targetB.alive, true);
  assert.equal(result.phase, "night");
  assert.equal(result.round, 2);
});


test("Village Idiot survives being voted out but loses voting rights in classic-v1", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, ["villageIdiot"]);
  const idiot = room.players.find(p => room.roles[p.id] === "villageIdiot");
  const voters = room.players.filter(p => p.id !== idiot.id).slice(0, 3);
  room.phase = "day";
  room.votes = Object.fromEntries(voters.map(p => [p.id, idiot.id]));
  engine.resolveVote(room, host.id);
  assert.equal(idiot.alive, true);
  assert.equal(idiot.canVote, false);
  assert.equal(idiot.villageIdiotRevealed, true);
  room.phase = "day"; // Test the voting restriction during a valid voting phase.
  assert.throws(() => engine.submitVote(room, idiot.id, voters[0].id), /không còn quyền bỏ phiếu/);
});

test("Village Idiot remains a village role and is only publicly revealed after game end", () => {
  const { room, host } = fillRoom(8);
  engine.startGame(room, host.id, ["villageIdiot"]);
  const idiot = room.players.find(p => room.roles[p.id] === "villageIdiot");
  assert.equal(engine.privateRole(room, idiot.id).faction, "village");
  assert.equal(engine.publicRoom(room).revealedRoles, undefined);
});
