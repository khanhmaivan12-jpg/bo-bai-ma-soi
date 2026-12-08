const test = require("node:test");
const assert = require("node:assert/strict");
const net = require("node:net");
const path = require("node:path");
const { spawn } = require("node:child_process");
const { io } = require("socket.io-client");

function eventOnce(socket, event, timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      socket.off(event, onEvent);
      reject(new Error("Timed out waiting for Socket.IO event: " + event));
    }, timeoutMs);
    const onEvent = (...args) => {
      clearTimeout(timer);
      resolve(args.length > 1 ? args : args[0]);
    };
    socket.once(event, onEvent);
  });
}
function connectClient(url) {
  return new Promise((resolve, reject) => {
    const socket = io(url, { transports: ["websocket"], reconnection: false, timeout: 3000 });
    const timer = setTimeout(() => {
      socket.disconnect();
      reject(new Error("Timed out connecting to test server"));
    }, 5000);
    socket.once("connect", () => { clearTimeout(timer); resolve(socket); });
    socket.once("connect_error", error => { clearTimeout(timer); socket.disconnect(); reject(error); });
  });
}
async function freePort() {
  const server = net.createServer();
  await new Promise((resolve, reject) => server.listen(0, "127.0.0.1", resolve).once("error", reject));
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}
async function waitForHealth(url, child) {
  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error("Test backend exited early with code " + child.exitCode);
    try {
      const response = await fetch(url + "/health");
      if (response.ok) return;
    } catch (_) {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error("Test backend did not become healthy");
}

test("online flow keeps roles private and restores a player with a rotated single-use token", { timeout: 30000 }, async t => {
  const port = await freePort();
  const url = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, [path.join(__dirname, "../src/server.js")], {
    env: { ...process.env, PORT: String(port), CLIENT_ORIGIN: "http://127.0.0.1" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let serverOutput = "";
  child.stdout.on("data", chunk => { serverOutput += chunk.toString(); });
  child.stderr.on("data", chunk => { serverOutput += chunk.toString(); });
  const clients = [];
  t.after(async () => {
    for (const client of clients) if (client.connected) client.disconnect();
    if (child.exitCode === null) child.kill("SIGTERM");
    await new Promise(resolve => {
      if (child.exitCode !== null) return resolve();
      const timer = setTimeout(() => { child.kill("SIGKILL"); resolve(); }, 1500);
      child.once("exit", () => { clearTimeout(timer); resolve(); });
    });
  });

  await waitForHealth(url, child);
  const host = await connectClient(url);
  clients.push(host);
  const createdPromise = eventOnce(host, "room:created");
  host.emit("room:create", { name: "Moderator", title: "Integration Test" });
  const created = await createdPromise;
  assert.match(created.code, /^[A-HJ-NP-Z2-9]{6}$/);
  assert.ok(created.reconnectToken);

  const guests = [];
  const guestData = [];
  for (let i = 1; i < 5; i++) {
    const guest = await connectClient(url);
    clients.push(guest);
    guests.push(guest);
    const joinedPromise = eventOnce(guest, "room:joined");
    guest.emit("room:join", { code: created.code, name: "Player " + i });
    guestData.push(await joinedPromise);
  }

  const moderatorRosterPromise = eventOnce(host, "game:moderator-roles");
  const rolePromises = [host, ...guests].map(client => eventOnce(client, "game:your-role"));
  let nonHostModeratorEvents = 0;
  guests.forEach(guest => guest.on("game:moderator-roles", () => { nonHostModeratorEvents++; }));
  host.emit("game:start", { roles: ["seer", "protector"] });

  const [moderatorRoster, ...privateRoles] = await Promise.all([moderatorRosterPromise, ...rolePromises]);
  assert.equal(moderatorRoster.assignments.length, 5);
  assert.equal(new Set(moderatorRoster.assignments.map(item => item.playerId)).size, 5);
  assert.ok(privateRoles.every(role => role && role.role && role.roleName));
  assert.equal(nonHostModeratorEvents, 0);
  assert.equal(privateRoles.length, 5);

  const reconnectingGuest = guests[0];
  const originalToken = guestData[0].reconnectToken;
  const originalRole = privateRoles[1];
  reconnectingGuest.disconnect();
  await new Promise(resolve => setTimeout(resolve, 100));

  const replacement = await connectClient(url);
  clients.push(replacement);
  const restoredPromise = eventOnce(replacement, "room:joined");
  const restoredRolePromise = eventOnce(replacement, "game:your-role");
  replacement.emit("room:reconnect", { reconnectToken: originalToken });
  const restored = await restoredPromise;
  const restoredRole = await restoredRolePromise;
  assert.equal(restored.restored, true);
  assert.equal(restored.playerId, guestData[0].playerId);
  assert.notEqual(restored.reconnectToken, originalToken);
  assert.deepEqual(restoredRole, originalRole);

  const replay = await connectClient(url);
  clients.push(replay);
  const replayErrorPromise = eventOnce(replay, "app:error");
  replay.emit("room:reconnect", { reconnectToken: originalToken });
  const replayError = await replayErrorPromise;
  assert.match(replayError.message, /khôi phục không hợp lệ|hết hạn/i);
  assert.equal(serverOutput.includes("Unhandled"), false);
});
