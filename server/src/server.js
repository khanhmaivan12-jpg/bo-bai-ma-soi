const express = require("express");
const http = require("node:http");
const crypto = require("node:crypto");
const { Server } = require("socket.io");
const engine = require("./game-engine");

const app = express();
const httpServer = http.createServer(app);
const allowedOrigin = process.env.CLIENT_ORIGIN || "*";
const io = new Server(httpServer, {
  cors: { origin: allowedOrigin === "*" ? true : allowedOrigin.split(",").map(x => x.trim()), methods: ["GET", "POST"] },
  transports: ["websocket", "polling"]
});
const PORT = Number(process.env.PORT || 3000);
const rooms = new Map();
const socketSessions = new Map();
const joinAttempts = new Map();
const reconnectTokens = new Map();

function issueReconnectToken(code, playerId) {
  const token = crypto.randomBytes(32).toString("base64url");
  reconnectTokens.set(token, { code, playerId, createdAt: Date.now() });
  return token;
}
function removeRoomTokens(code) {
  for (const [token, session] of reconnectTokens) {
    if (session.code === code) reconnectTokens.delete(token);
  }
}

app.disable("x-powered-by");
app.use(express.json({ limit: "20kb" }));
app.get("/health", (_req, res) => res.json({ ok: true, service: "ma-soi-realtime", version: "0.2.0" }));
app.get("/", (_req, res) => res.json({ service: "Ma Soi Realtime API", health: "/health", socket: "Socket.IO" }));

function roomOf(socket) {
  const session = socketSessions.get(socket.id);
  const room = session && rooms.get(session.code);
  if (!session || !room) throw new Error("Phiên phòng không còn hợp lệ. Hãy tham gia lại.");
  return { session, room };
}
function emitRoom(room) {
  io.to(room.code).emit("room:update", engine.publicRoom(room));
}
function emitPrivateRoles(room, roles) {
  for (const item of roles) {
    const p = room.players.find(x => x.id === item.playerId);
    const socketId = p && p.socketId;
    if (socketId) io.to(socketId).emit("game:your-role", { role: item.role, roleName: item.roleName, faction: engine.ROLE_DEFS[item.role]?.faction || "unknown" });
  }
}
function emitModeratorRoles(room) {
  const host = room.players.find(p => p.id === room.hostPlayerId);
  if (!host?.socketId || room.status === "ended") return;
  const assignments = room.players.map(p => ({
    playerId: p.id,
    playerName: p.name,
    role: room.roles[p.id],
    roleName: engine.ROLE_DEFS[room.roles[p.id]]?.name || "Chưa rõ",
    faction: engine.ROLE_DEFS[room.roles[p.id]]?.faction || "unknown"
  }));
  io.to(host.socketId).emit("game:moderator-roles", { assignments });
}
function safeError(socket, error) {
  socket.emit("app:error", { message: String(error?.message || "Có lỗi xảy ra.") });
}
function limitJoin(ip) {
  const now = Date.now(), row = joinAttempts.get(ip) || { count: 0, start: now };
  if (now - row.start > 60_000) { row.count = 0; row.start = now; }
  row.count++;
  joinAttempts.set(ip, row);
  if (row.count > 30) throw new Error("Quá nhiều lần thử tham gia. Hãy đợi một phút.");
}
io.on("connection", socket => {
  socket.on("room:create", (payload = {}) => {
    try {
      const ip = socket.handshake.address || "unknown"; limitJoin(ip);
      let room = engine.createRoom({ hostName: payload.name, title: payload.title });
      while (rooms.has(room.code)) room = engine.createRoom({ hostName: payload.name, title: payload.title });
      const host = room.players[0]; host.socketId = socket.id;
      rooms.set(room.code, room);
      socketSessions.set(socket.id, { code: room.code, playerId: host.id });
      socket.join(room.code);
      const reconnectToken = issueReconnectToken(room.code, host.id);
      socket.emit("room:created", { code: room.code, playerId: host.id, reconnectToken });
      emitRoom(room);
    } catch (e) { safeError(socket, e); }
  });
  socket.on("room:join", (payload = {}) => {
    try {
      limitJoin(socket.handshake.address || "unknown");
      const code = String(payload.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const room = rooms.get(code);
      if (!room) throw new Error("Không tìm thấy phòng. Kiểm tra mã phòng.");
      const player = engine.addPlayer(room, payload.name);
      player.socketId = socket.id;
      socketSessions.set(socket.id, { code, playerId: player.id });
      socket.join(code);
      const reconnectToken = issueReconnectToken(code, player.id);
      socket.emit("room:joined", { code, playerId: player.id, reconnectToken, restored: false });
      emitRoom(room);
    } catch (e) { safeError(socket, e); }
  });
  socket.on("room:reconnect", (payload = {}) => {
    try {
      limitJoin(socket.handshake.address || "unknown");
      const existingSession = socketSessions.get(socket.id);
      if (existingSession) { socket.leave(existingSession.code); socketSessions.delete(socket.id); }
      const token = String(payload.reconnectToken || "");
      const saved = reconnectTokens.get(token);
      if (!saved) throw new Error("Phiên khôi phục không hợp lệ hoặc đã hết hạn. Hãy tham gia lại bằng mã phòng.");
      const room = rooms.get(saved.code);
      const player = room && room.players.find(p => p.id === saved.playerId);
      if (!room || !player) {
        reconnectTokens.delete(token);
        throw new Error("Phòng hoặc người chơi không còn tồn tại. Hãy tham gia lại bằng mã phòng.");
      }
      const oldSocketId = player.socketId;
      if (oldSocketId && oldSocketId !== socket.id) {
        const oldSocket = io.sockets.sockets.get(oldSocketId);
        socketSessions.delete(oldSocketId);
        if (oldSocket) {
          oldSocket.emit("app:error", { message: "Phiên người chơi đã được khôi phục trên kết nối khác." });
          oldSocket.disconnect(true);
        }
      }
      reconnectTokens.delete(token);
      const nextToken = issueReconnectToken(room.code, player.id);
      player.socketId = socket.id;
      player.connected = true;
      room.stateVersion++;
      socketSessions.set(socket.id, { code: room.code, playerId: player.id });
      socket.join(room.code);
      socket.emit("room:joined", { code: room.code, playerId: player.id, reconnectToken: nextToken, restored: true });
      const privateRole = engine.privateRole(room, player.id);
      if (privateRole && room.status !== "ended") socket.emit("game:your-role", privateRole);
      if (player.id === room.hostPlayerId) emitModeratorRoles(room);
      emitRoom(room);
    } catch (e) { safeError(socket, e); }
  });
  socket.on("game:start", payload => {
    try {
      const { session, room } = roomOf(socket);
      const roles = engine.startGame(room, session.playerId, Array.isArray(payload?.roles) ? payload.roles : []);
      emitPrivateRoles(room, roles);
      emitModeratorRoles(room);
      emitRoom(room);
      io.to(room.code).emit("game:event", { message: "Ván chơi bắt đầu. Mỗi người kiểm tra vai riêng trên thiết bị của mình." });
    } catch (e) { safeError(socket, e); }
  });
  socket.on("game:night-action", payload => {
    try {
      const { session, room } = roomOf(socket);
      const result = engine.submitNightAction(room, session.playerId, payload);
      socket.emit("game:action-accepted", result);
      emitRoom(room);
    } catch (e) { safeError(socket, e); }
  });
  socket.on("game:resolve-night", () => {
    try {
      const { session, room } = roomOf(socket);
      const result = engine.resolveNight(room, session.playerId);
      for (const privateResult of (result.seerResults || [])) {
        const seer = room.players.find(p => p.id === privateResult.playerId);
        if (seer?.socketId) {
          io.to(seer.socketId).emit("game:private-result", {
            kind: "seer",
            targetName: privateResult.targetName,
            isWolf: privateResult.isWolf
          });
        }
      }
      emitRoom(room);
      io.to(room.code).emit("game:event", { message: "Đêm đã kết thúc. Chuyển sang ban ngày.", result: { deaths: result.deaths, win: result.win } });
    } catch (e) { safeError(socket, e); }
  });
  socket.on("game:vote", payload => {
    try {
      const { session, room } = roomOf(socket);
      const result = engine.submitVote(room, session.playerId, payload?.targetPlayerId);
      socket.emit("game:action-accepted", result);
      emitRoom(room);
    } catch (e) { safeError(socket, e); }
  });
  socket.on("game:resolve-vote", () => {
    try {
      const { session, room } = roomOf(socket);
      const result = engine.resolveVote(room, session.playerId);
      emitRoom(room);
      io.to(room.code).emit("game:event", { message: result.win ? "Ván chơi kết thúc." : "Kết quả bỏ phiếu đã được xử lý.", result });
    } catch (e) { safeError(socket, e); }
  });
  socket.on("disconnect", () => {
    const session = socketSessions.get(socket.id);
    if (session) {
      const room = rooms.get(session.code);
      const player = room && room.players.find(p => p.id === session.playerId);
      if (player) { player.connected = false; player.socketId = null; room.stateVersion++; emitRoom(room); }
      socketSessions.delete(socket.id);
    }
  });
});
setInterval(() => {
  const now = Date.now();
  const roomCutoff = now - 6 * 60 * 60 * 1000;
  for (const [code, room] of rooms) if (room.createdAt < roomCutoff) { rooms.delete(code); removeRoomTokens(code); }
  for (const [token, session] of reconnectTokens) if (now - session.createdAt > 6 * 60 * 60 * 1000) reconnectTokens.delete(token);
  for (const [ip, row] of joinAttempts) if (now - row.start > 2 * 60 * 1000) joinAttempts.delete(ip);
}, 60_000).unref();

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log("Ma Soi realtime server listening on " + PORT);
});
