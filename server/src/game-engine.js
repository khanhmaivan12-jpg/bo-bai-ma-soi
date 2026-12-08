const crypto = require("node:crypto");

const ROLE_DEFS = {
  wolf: { name: "Ma Sói", faction: "wolf", nightAction: "kill" },
  seer: { name: "Tiên Tri", faction: "village", nightAction: "inspect" },
  protector: { name: "Bảo Vệ", faction: "village", nightAction: "protect" },
  witch: { name: "Phù Thủy", faction: "village", nightAction: "witch" },
  hunter: { name: "Thợ Săn", faction: "village", nightAction: null },
  cupid: { name: "Thần Tình Yêu", faction: "village", nightAction: "link" },
  villageIdiot: { name: "Thằng Ngố (Village Idiot)", faction: "village", nightAction: null },
  villager: { name: "Dân Làng", faction: "village", nightAction: null }
};

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({ length: 6 }, () => alphabet[crypto.randomInt(alphabet.length)]).join("");
}
function publicRoom(room) {
  return {
    code: room.code, title: room.title, status: room.status, phase: room.phase,
    round: room.round, hostPlayerId: room.hostPlayerId, ruleset: room.ruleset,
    players: room.players.map(p => ({ id: p.id, name: p.name, connected: p.connected, alive: p.alive })),
    ...(room.status === "ended" ? { revealedRoles: room.players.map(p => ({ playerId: p.id, role: room.roles[p.id], roleName: ROLE_DEFS[room.roles[p.id]]?.name || "Chưa rõ" })) } : {}),
    stateVersion: room.stateVersion
  };
}
function makeRoleDeck(count, selectedRoles = []) {
  if (count < 5 || count > 20) throw new Error("Số người chơi phải từ 5 đến 20.");
  const wolves = Math.max(1, Math.floor(count / 4));
  const deck = Array.from({ length: wolves }, () => "wolf");
  const allowed = new Set(["seer", "protector", "witch", "hunter", "cupid", "villageIdiot"]);
  for (const role of selectedRoles) {
    if (!allowed.has(role)) throw new Error("Vai không được hỗ trợ trong ruleset online v1: " + role);
    deck.push(role);
  }
  if (deck.length > count) throw new Error("Số vai đã chọn vượt quá số người chơi.");
  while (deck.length < count) deck.push("villager");
  return shuffle(deck);
}
function createRoom({ hostName, title }) {
  const host = { id: crypto.randomUUID(), name: cleanName(hostName), alive: true, connected: true };
  return {
    code: makeCode(), title: cleanTitle(title), hostPlayerId: host.id, players: [host],
    roles: {}, status: "lobby", phase: "lobby", round: 0, ruleset: "classic-v1",
    nightActions: {}, votes: {}, linkedPlayers: [], stateVersion: 1,
    createdAt: Date.now(), log: ["Phòng đã được tạo."]
  };
}
function cleanName(value) {
  const name = String(value || "").trim().replace(/\s+/g, " ").slice(0, 24);
  if (name.length < 1) throw new Error("Tên người chơi không được để trống.");
  return name;
}
function cleanTitle(value) {
  return String(value || "Đêm Trăng Bí Ẩn").trim().slice(0, 60) || "Đêm Trăng Bí Ẩn";
}
function addPlayer(room, name) {
  if (room.status !== "lobby") throw new Error("Ván đã bắt đầu, không thể tham gia.");
  if (room.players.length >= 20) throw new Error("Phòng đã đủ 20 người.");
  const clean = cleanName(name);
  if (room.players.some(p => p.name.toLocaleLowerCase("vi") === clean.toLocaleLowerCase("vi"))) {
    throw new Error("Tên này đã được sử dụng trong phòng.");
  }
  const player = { id: crypto.randomUUID(), name: clean, alive: true, connected: true };
  room.players.push(player); room.stateVersion++;
  room.log.push(clean + " đã tham gia phòng.");
  return player;
}
function requirePlayer(room, playerId) {
  const p = room.players.find(x => x.id === playerId);
  if (!p) throw new Error("Không tìm thấy người chơi trong phòng.");
  return p;
}
function isHost(room, playerId) {
  if (room.hostPlayerId !== playerId) throw new Error("Chỉ quản trò/chủ phòng mới được thực hiện thao tác này.");
}
function aliveRolePlayers(room, role) {
  return room.players.filter(p => p.alive && room.roles[p.id] === role);
}
function startGame(room, playerId, selectedRoles = []) {
  isHost(room, playerId);
  if (room.status !== "lobby") throw new Error("Ván đã được bắt đầu.");
  if (room.players.length < 5) throw new Error("Cần ít nhất 5 người chơi.");
  const deck = makeRoleDeck(room.players.length, selectedRoles);
  const shuffledPlayers = shuffle(room.players);
  room.roles = {};
  shuffledPlayers.forEach((p, i) => { room.roles[p.id] = deck[i]; });
  room.players.forEach(p => { p.alive = true; p.canVote = true; p.villageIdiotRevealed = false; });
  room.status = "playing"; room.phase = "night"; room.round = 1;
  room.nightActions = {}; room.votes = {}; room.linkedPlayers = [];
  room.log.push("Ván chơi bắt đầu. Đêm 1.");
  room.stateVersion++;
  return room.players.map(p => ({ playerId: p.id, role: room.roles[p.id], roleName: ROLE_DEFS[room.roles[p.id]].name }));
}
function actionOrder(room) {
  const needed = new Set(["wolf"]);
  for (const role of Object.values(room.roles)) {
    if (ROLE_DEFS[role]?.nightAction) needed.add(role);
  }
  return ["cupid", "wolf", "seer", "protector", "witch"].filter(role => needed.has(role));
}
function submitNightAction(room, playerId, payload) {
  if (room.status !== "playing" || room.phase !== "night") throw new Error("Hiện không phải lượt hành động ban đêm.");
  const player = requirePlayer(room, playerId);
  if (!player.alive) throw new Error("Người đã bị loại không thể hành động.");
  const role = room.roles[playerId];
  if (!ROLE_DEFS[role]?.nightAction) throw new Error("Vai của bạn không có hành động ban đêm.");
  const allowedRoleActors = aliveRolePlayers(room, role);
  if (!allowedRoleActors.some(p => p.id === playerId)) throw new Error("Bạn không đủ điều kiện hành động.");
  const targetId = String(payload?.targetPlayerId || "");
  const target = requirePlayer(room, targetId);
  if (!target.alive) throw new Error("Không thể chọn người đã bị loại.");
  if (target.id === playerId && role !== "protector") throw new Error("Không thể tự chọn mục tiêu.");
  if (role === "wolf" && room.roles[targetId] === "wolf") throw new Error("Không thể tấn công đồng đội.");
  if (role === "cupid") {
    if (room.round !== 1 || room.linkedPlayers.length) throw new Error("Thần Tình Yêu chỉ ghép đôi một lần vào đêm đầu tiên.");
    const secondId = String(payload?.secondTargetPlayerId || "");
    const second = requirePlayer(room, secondId);
    if (secondId === targetId || !second.alive) throw new Error("Chọn hai người còn sống và khác nhau.");
    room.linkedPlayers = [targetId, secondId];
  } else if (role === "witch") {
    const kind = String(payload?.kind || "");
    if (!["save", "poison", "skip"].includes(kind)) throw new Error("Hành động Phù Thủy không hợp lệ.");
    room.nightActions[playerId] = { role, targetPlayerId: targetId, kind };
    room.stateVersion++;
    return { accepted: true, resolved: false };
  } else {
    room.nightActions[playerId] = { role, targetPlayerId: targetId };
  }
  room.stateVersion++;
  return { accepted: true, resolved: false };
}
function resolveNight(room, playerId) {
  isHost(room, playerId);
  if (room.phase !== "night") throw new Error("Hiện không phải ban đêm.");
  const wolfActions = Object.values(room.nightActions).filter(a => a.role === "wolf");
  const wolfVotes = {};
  for (const action of wolfActions) wolfVotes[action.targetPlayerId] = (wolfVotes[action.targetPlayerId] || 0) + 1;
  const wolfRanking = Object.entries(wolfVotes).sort((a, b) => b[1] - a[1]);
  const wolfTarget = wolfRanking.length && (!wolfRanking[1] || wolfRanking[0][1] > wolfRanking[1][1]) ? wolfRanking[0][0] : null;
  const protection = new Set(Object.values(room.nightActions).filter(a => a.role === "protector").map(a => a.targetPlayerId));
  const seerActions = Object.entries(room.nightActions).filter(([, a]) => a.role === "seer").map(([playerId, action]) => ({ playerId, ...action }));
  const witchActions = Object.values(room.nightActions).filter(a => a.role === "witch");
  const deaths = new Set();
  if (wolfTarget && !protection.has(wolfTarget)) deaths.add(wolfTarget);
  for (const a of witchActions) {
    if (a.kind === "save" && wolfTarget && a.targetPlayerId === wolfTarget) deaths.delete(wolfTarget);
    if (a.kind === "poison") deaths.add(a.targetPlayerId);
  }
  // Lovers share a fate: when one dies, the other dies as well.
  let linkedDeath = true;
  while (linkedDeath) {
    linkedDeath = false;
    if (room.linkedPlayers.length === 2) {
      const [a, b] = room.linkedPlayers;
      if (deaths.has(a) && !deaths.has(b)) { deaths.add(b); linkedDeath = true; }
      if (deaths.has(b) && !deaths.has(a)) { deaths.add(a); linkedDeath = true; }
    }
  }
  for (const id of deaths) {
    const p = room.players.find(x => x.id === id);
    if (p?.alive) { p.alive = false; room.log.push(p.name + " đã bị loại trong đêm."); }
  }
  const seerResults = seerActions.map(a => {
    const target = room.players.find(p => p.id === a.targetPlayerId);
    const targetRole = room.roles[a.targetPlayerId];
    return { playerId: a.playerId, targetPlayerId: a.targetPlayerId, targetName: target?.name || "Mục tiêu", isWolf: ROLE_DEFS[targetRole]?.faction === "wolf" };
  });
  room.nightActions = {}; room.votes = {}; room.phase = "day";
  room.log.push("Trời sáng. Chuyển sang thảo luận và bỏ phiếu.");
  const win = checkWin(room);
  room.stateVersion++;
  return { deaths: [...deaths], win, seerResults };
}
function submitVote(room, playerId, targetId) {
  if (room.status !== "playing" || room.phase !== "day") throw new Error("Hiện không phải lượt bỏ phiếu.");
  const voter = requirePlayer(room, playerId);
  if (!voter.alive) throw new Error("Người đã bị loại không thể bỏ phiếu.");
  if (voter.canVote === false) throw new Error("Thằng Ngố đã lộ thân phận và không còn quyền bỏ phiếu theo luật này.");
  const target = requirePlayer(room, targetId);
  if (!target.alive || target.id === voter.id) throw new Error("Mục tiêu bỏ phiếu không hợp lệ.");
  room.votes[playerId] = targetId; room.stateVersion++;
  return { accepted: true, votesReceived: Object.keys(room.votes).length };
}
function resolveVote(room, playerId) {
  isHost(room, playerId);
  if (room.phase !== "day") throw new Error("Hiện không phải ban ngày.");
  const counts = {};
  Object.values(room.votes).forEach(id => { counts[id] = (counts[id] || 0) + 1; });
  const ranked = Object.entries(counts).sort((a,b) => b[1]-a[1]);
  if (ranked.length && (!ranked[1] || Number(ranked[0][1]) > Number(ranked[1][1]))) {
    const p = room.players.find(x => x.id === ranked[0][0]);
    if (p?.alive && room.roles[p.id] === "villageIdiot") {
      p.villageIdiotRevealed = true;
      p.canVote = false;
      room.log.push(p.name + " là Thằng Ngố (Village Idiot), được giữ lại sau khi bị bỏ phiếu nhưng mất quyền bỏ phiếu theo luật classic-v1.");
    } else if (p?.alive) { p.alive = false; room.log.push(p.name + " bị loại do bỏ phiếu."); }
  } else room.log.push("Kết quả bỏ phiếu hòa hoặc không có phiếu; áp dụng quy tắc hòa của phòng.");
  room.votes = {};
  const win = checkWin(room);
  if (!win) { room.phase = "night"; room.round++; room.log.push("Đêm " + room.round + " bắt đầu."); }
  room.stateVersion++;
  return { win, phase: room.phase, round: room.round };
}
function checkWin(room) {
  const alive = room.players.filter(p => p.alive);
  const wolves = alive.filter(p => room.roles[p.id] === "wolf").length;
  const village = alive.length - wolves;
  let winner = null;
  if (wolves === 0) winner = "village";
  else if (wolves >= village) winner = "wolf";
  if (winner) {
    room.status = "ended"; room.phase = "ended";
    room.log.push(winner === "wolf" ? "Phe Ma Sói chiến thắng." : "Phe Dân Làng chiến thắng.");
  }
  return winner;
}
function privateRole(room, playerId) {
  const role = room.roles[playerId];
  return role ? { role, roleName: ROLE_DEFS[role].name, faction: ROLE_DEFS[role].faction } : null;
}
module.exports = { ROLE_DEFS, publicRoom, createRoom, addPlayer, requirePlayer, isHost, startGame, submitNightAction, resolveNight, submitVote, resolveVote, privateRole, makeCode };
