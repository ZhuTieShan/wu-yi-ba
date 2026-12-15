import { DurableObject } from "cloudflare:workers";

function sendJson(ws, payload) {
  try {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  } catch (_) {}
}

function createPlayerState(client) {
  return {
    client,
    catId: client.catId || "black",
    nickname: client.nickname || "吵架猫",
    lastMove: null,
    repeatCount: 0,
    lastMoveAt: 0,
    cooldownUntil: { laowu: 0, neige: 0, ha: 0 },
    activeVocalUntil: 0,
    activeVocalMove: null,
    activeHissUntil: 0,
    stress: 0,
    pofangUntil: 0,
    gumUsed: false,
    rematchReady: false,
    stats: { interrupts: 0, breaks: 0, maxCombo: 0, combo: 0 }
  };
}

class Room {
  constructor(hub, code) {
    this.hub = hub;
    this.code = code;
    this.players = [];
    this.state = "waiting";
    this.power = 50;
    this.timeLeft = 30;
    this.tickTimer = null;
    this.countdownTimer = null;
  }

  addPlayer(client) {
    if (this.players.length >= 2) return false;
    const p = createPlayerState(client);
    if (this.players.length === 1 && this.players[0].nickname === p.nickname) {
      p.nickname = `${p.nickname.slice(0, 9)}·2号`;
    }
    this.players.push(p);
    client.room = this;
    client.slot = this.players.length - 1;
    this.broadcastLobby();

    if (this.players.length === 2) {
      this.startCountdown();
    }
    return true;
  }

  removePlayer(client) {
    const idx = this.players.findIndex((p) => p.client === client);
    if (idx === -1) return;
    this.players.splice(idx, 1);
    client.room = null;
    client.slot = -1;
    this.clearTimers();

    if (this.players.length === 0) {
      this.hub.rooms.delete(this.code);
      return;
    }

    this.players[0].client.slot = 0;
    const wasPlaying = this.state === "playing" || this.state === "countdown";
    this.state = "waiting";

    sendJson(this.players[0].client.ws, {
      type: "opponent_left",
      wasPlaying,
      roomCode: this.code
    });
    this.broadcastLobby();
  }

  clearTimers() {
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  }

  broadcastLobby() {
    const online = this.hub.clients.size;
    this.players.forEach((p, idx) => {
      const opp = this.players[1 - idx] || null;
      sendJson(p.client.ws, {
        type: "room_update",
        roomCode: this.code,
        state: this.state,
        self: { catId: p.catId, nickname: p.nickname, rematchReady: p.rematchReady },
        opponent: opp ? { catId: opp.catId, nickname: opp.nickname, rematchReady: opp.rematchReady } : null,
        online
      });
    });
  }

  startCountdown() {
    this.clearTimers();
    this.state = "countdown";
    let sec = 3;
    this.power = 50;
    this.timeLeft = 30;

    this.players.forEach((p) => {
      p.lastMove = null;
      p.repeatCount = 0;
      p.lastMoveAt = 0;
      p.cooldownUntil = { laowu: 0, neige: 0, ha: 0 };
      p.activeVocalUntil = 0;
      p.activeVocalMove = null;
      p.activeHissUntil = 0;
      p.stress = 0;
      p.pofangUntil = 0;
      p.gumUsed = false;
      p.rematchReady = false;
      p.stats = { interrupts: 0, breaks: 0, maxCombo: 0, combo: 0 };
    });

    const emitCount = () => {
      this.players.forEach((p, idx) => {
        const opp = this.players[1 - idx];
        sendJson(p.client.ws, {
          type: "countdown",
          seconds: sec,
          roomCode: this.code,
          self: { catId: p.catId, nickname: p.nickname },
          opponent: opp ? { catId: opp.catId, nickname: opp.nickname } : null
        });
      });
    };

    emitCount();
    this.countdownTimer = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
        this.startMatch();
      } else {
        emitCount();
      }
    }, 850);
  }

  startMatch() {
    if (this.players.length < 2) return;
    this.state = "playing";
    this.power = 50;
    this.timeLeft = 30;

    this.players.forEach((p, idx) => {
      const opp = this.players[1 - idx];
      sendJson(p.client.ws, {
        type: "match_start",
        timeLeft: this.timeLeft,
        power: 50,
        self: { catId: p.catId, nickname: p.nickname },
        opponent: { catId: opp.catId, nickname: opp.nickname }
      });
    });

    this.tickTimer = setInterval(() => {
      if (this.state !== "playing") return;
      this.timeLeft -= 1;
      const now = Date.now();
      this.players.forEach((p) => {
        if (p.pofangUntil && now > p.pofangUntil) {
          p.pofangUntil = 0;
          p.stress = 0;
        } else if (!p.pofangUntil && p.stress > 0) {
          p.stress = Math.max(0, p.stress - 4);
        }
      });
      this.broadcastTick();
      if (this.timeLeft <= 0) {
        this.endMatch("timeout");
      }
    }, 1000);
  }

  broadcastTick() {
    const now = Date.now();
    this.players.forEach((p, idx) => {
      const opp = this.players[1 - idx];
      const selfPower = idx === 0 ? this.power : 100 - this.power;
      sendJson(p.client.ws, {
        type: "tick",
        timeLeft: this.timeLeft,
        power: Number(selfPower.toFixed(1)),
        selfPofang: p.pofangUntil > now,
        oppPofang: opp ? opp.pofangUntil > now : false,
        selfStress: Math.min(100, Math.round(p.stress)),
        oppStress: opp ? Math.min(100, Math.round(opp.stress)) : 0
      });
    });
  }

  handleMove(client, move) {
    if (this.state !== "playing") return;
    const idx = client.slot;
    const actor = this.players[idx];
    const target = this.players[1 - idx];
    if (!actor || !target) return;

    const now = Date.now();
    if (!["laowu", "neige", "ha", "gum"].includes(move)) return;

    if (move === "gum") {
      const actorPower = idx === 0 ? this.power : 100 - this.power;
      if (actor.gumUsed || actorPower >= 38) return;
      actor.gumUsed = true;
      actor.stress = 0;
      actor.pofangUntil = 0;
      const delta = 12;
      this.power = idx === 0
        ? Math.min(96, this.power + delta)
        : Math.max(4, this.power - delta);

      this.emitActionEvent(idx, {
        move: "gum",
        outcome: "gum",
        delta,
        actorHeadline: "嚼口香糖回血！",
        targetHeadline: "对面居然嚼口香糖！",
        actorCallout: "嚼嚼嚼🫧",
        actorMood: "chew",
        targetMood: "shocked",
        shake: "light",
        cdMs: 0
      });
      return;
    }

    if (now < (actor.cooldownUntil[move] || 0)) return;
    // Balanced cooldowns: 老吴 320ms, 内个内个 240ms, 哈——！ 2200ms built-in CD (refunded to 1300ms on skill interrupt!)
    let cdMs = move === "ha" ? 2200 : (move === "laowu" ? 320 : 240);

    const calloutMap = {
      laowu: ["老吴!!", "老吴！", "我来同你吴!"],
      neige: ["内个内个!", "内个内个!!"],
      ha: ["哈——！"]
    };
    const arr = calloutMap[move];
    const actorCallout = arr[Math.floor(Math.random() * arr.length)];

    let delta = 0;
    let outcome = "normal";
    let actorHeadline = "吵得不可开交";
    let targetHeadline = "吵得不可开交";
    let actorMood = move === "ha" ? "hiss" : "shout";
    let targetMood = null;
    let shake = "none";
    let pofangTriggered = false;
    let knockback = "none";

    if (move === "ha") {
      actor.activeHissUntil = now + 240;
      actor.activeVocalUntil = 0;

      if (target.activeHissUntil > now) {
        target.activeHissUntil = 0;
        actor.activeHissUntil = 0;
        cdMs = 1600;
        outcome = "mutual_startle";
        delta = 0;
        actorHeadline = "双方都吓了一跳";
        targetHeadline = "双方都吓了一跳";
        actorMood = "shocked";
        targetMood = "shocked";
        shake = "light";
      } else if (target.pofangUntil > now) {
        target.pofangUntil = 0;
        target.stress = 0;
        actor.stats.breaks += 1;
        cdMs = 1300;
        outcome = "pofang_crit";
        delta = 12.5;
        actorHeadline = "破防绝杀！";
        targetHeadline = "彻底破防被哈飞了！";
        actorMood = "hiss";
        targetMood = "interrupted";
        shake = "heavy";
        knockback = "heavy";
      } else if (target.activeVocalUntil > now) {
        target.activeVocalUntil = 0;
        actor.stats.interrupts += 1;
        target.stress += 24;
        cdMs = 1300;
        outcome = "interrupt";
        delta = 8.2;
        actorHeadline = "打断成功！";
        targetHeadline = "被它抢话了！";
        actorMood = "hiss";
        targetMood = "interrupted";
        shake = "light";
        knockback = "heavy";
      } else {
        // Whiff penalty: spamming hiss on an idle opponent backfires slightly + full 2.2s CD
        outcome = "whiff";
        delta = -1.5;
        actorHeadline = "哈了个寂寞...";
        targetHeadline = "对面哈空了！";
        actorMood = "interrupted";
        targetMood = "idle";
      }
    } else {
      actor.activeVocalUntil = now + 480;
      actor.activeVocalMove = move;
      actor.activeHissUntil = 0;

      if (target.activeHissUntil > now) {
        target.activeHissUntil = 0;
        actor.activeVocalUntil = 0;
        target.stats.interrupts += 1;
        actor.stress += 22;
        outcome = "got_interrupted";
        delta = -7.8;
        actorHeadline = "被它抢话了！";
        targetHeadline = "打断成功！";
        actorMood = "interrupted";
        targetMood = "hiss";
        shake = "light";
        knockback = "heavy";
      } else {
        if (actor.lastMove === move) {
          actor.repeatCount += 1;
          actor.stats.combo = 1;
        } else {
          actor.repeatCount = 0;
          actor.stats.combo += 1;
          if (actor.stats.combo > actor.stats.maxCombo) {
            actor.stats.maxCombo = actor.stats.combo;
          }
        }
        actor.lastMove = move;

        const base = move === "laowu" ? 4.8 : 3.8;
        const varietyMult = actor.repeatCount === 0
          ? (actor.stats.combo >= 3 ? 1.35 : 1.15)
          : actor.repeatCount === 1 ? 0.62 : 0.28;

        delta = base * varietyMult;
        target.stress += (move === "neige" ? 15 : 10) * varietyMult;
        knockback = move === "laowu" ? "heavy" : "fast";
        shake = move === "laowu" && actor.repeatCount === 0 ? "micro" : "none";
        targetMood = actor.repeatCount >= 2 ? null : "interrupted";

        if (actor.repeatCount >= 2) {
          outcome = "spam";
          actorHeadline = "复读没气势了！";
          targetHeadline = "对面在复读机！";
          knockback = "none";
        } else if (actor.stats.combo >= 3) {
          outcome = "combo";
          actorHeadline = move === "laowu" ? "老吴重击退！" : "连喊气势压制！";
          targetHeadline = "被喊退了！快顶不住！";
        } else {
          outcome = "shout";
          actorHeadline = move === "laowu" ? "老吴击退！" : "内个连打！";
          targetHeadline = "谁也不服谁";
        }
      }
    }

    actor.cooldownUntil[move] = now + cdMs;

    if (target.stress >= 100 && target.pofangUntil <= now) {
      target.pofangUntil = now + 2400;
      target.stress = 100;
      pofangTriggered = true;
      actorHeadline = "对方开始破防";
      targetHeadline = "你开始破防了！";
      targetMood = "pofang";
    }

    if (delta !== 0) {
      this.power = idx === 0
        ? Math.max(0, Math.min(100, this.power + delta))
        : Math.max(0, Math.min(100, this.power - delta));
    }

    this.emitActionEvent(idx, {
      move,
      outcome,
      delta,
      actorHeadline,
      targetHeadline,
      actorCallout,
      actorMood,
      targetMood,
      shake,
      knockback,
      combo: actor.stats.combo,
      pofangTriggered,
      repeatWarn: actor.repeatCount >= 2,
      cdMs
    });

    if (this.power >= 100 || this.power <= 0) {
      this.endMatch("ko");
    }
  }

  emitActionEvent(actorIdx, info) {
    const now = Date.now();
    this.players.forEach((p, idx) => {
      const isActor = idx === actorIdx;
      const opp = this.players[1 - idx];
      const selfPower = idx === 0 ? this.power : 100 - this.power;
      sendJson(p.client.ws, {
        type: "action",
        side: isActor ? "self" : "enemy",
        move: info.move,
        outcome: info.outcome,
        power: Number(selfPower.toFixed(1)),
        headline: isActor ? info.actorHeadline : info.targetHeadline,
        callout: info.actorCallout,
        selfMood: isActor ? info.actorMood : info.targetMood,
        enemyMood: isActor ? info.targetMood : info.actorMood,
        shake: info.shake,
        knockback: info.knockback || "none",
        combo: info.combo || 0,
        pofangTriggered: info.pofangTriggered || false,
        selfPofang: p.pofangUntil > now,
        oppPofang: opp ? opp.pofangUntil > now : false,
        selfStress: Math.min(100, Math.round(p.stress)),
        oppStress: opp ? Math.min(100, Math.round(opp.stress)) : 0,
        repeatWarn: isActor ? Boolean(info.repeatWarn) : false,
        cdMs: isActor ? info.cdMs : 0
      });
    });
  }

  endMatch(reason) {
    if (this.state === "ended") return;
    this.state = "ended";
    this.clearTimers();

    this.players.forEach((p, idx) => {
      const selfPower = idx === 0 ? this.power : 100 - this.power;
      let result = "draw";
      if (selfPower > 52) result = "win";
      else if (selfPower < 48) result = "lose";

      sendJson(p.client.ws, {
        type: "match_end",
        reason,
        result,
        power: Number(selfPower.toFixed(1)),
        stats: {
          interrupts: p.stats.interrupts,
          breaks: p.stats.breaks,
          maxCombo: p.stats.maxCombo
        }
      });
    });
  }

  requestRematch(client) {
    const p = this.players[client.slot];
    if (!p || this.players.length < 2) return;
    p.rematchReady = true;
    this.broadcastLobby();
    if (this.players.every((pl) => pl.rematchReady)) {
      this.startCountdown();
    }
  }
}

export class ArenaHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.clients = new Set();
    this.rooms = new Map();
    this.quickQueue = [];
    this.nextSeq = 1;
  }

  generateRoomCode() {
    for (let i = 0; i < 60; i++) {
      const code = String(Math.floor(1000 + Math.random() * 9000));
      if (!this.rooms.has(code)) return code;
    }
    return String(Math.floor(10000 + Math.random() * 90000));
  }

  removeFromQueue(client) {
    const idx = this.quickQueue.indexOf(client);
    if (idx !== -1) this.quickQueue.splice(idx, 1);
  }

  tryQuickMatch(client) {
    this.removeFromQueue(client);
    if (client.room) client.room.removePlayer(client);

    while (this.quickQueue.length > 0) {
      const other = this.quickQueue.shift();
      if (other !== client && other.ws.readyState === 1 && !other.room) {
        const code = this.generateRoomCode();
        const room = new Room(this, code);
        this.rooms.set(code, room);
        room.addPlayer(other);
        room.addPlayer(client);
        return;
      }
    }

    this.quickQueue.push(client);
    sendJson(client.ws, {
      type: "queue_waiting",
      online: this.clients.size
    });
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return new Response(
        JSON.stringify({ ok: true, rooms: this.rooms.size, online: this.clients.size }),
        { headers: { "content-type": "application/json", "access-control-allow-origin": "*" } }
      );
    }

    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("Expected WebSocket", { status: 426 });
    }

    const pair = new WebSocketPair();
    const [clientSock, serverSock] = Object.values(pair);
    serverSock.accept();

    const client = {
      id: `p${this.nextSeq++}`,
      ws: serverSock,
      catId: "black",
      nickname: `哈基米${Math.floor(100 + Math.random() * 900)}`,
      room: null,
      slot: -1
    };
    this.clients.add(client);

    sendJson(serverSock, {
      type: "hello",
      id: client.id,
      nickname: client.nickname,
      online: this.clients.size
    });

    serverSock.addEventListener("message", (event) => {
      let msg;
      try {
        msg = JSON.parse(typeof event.data === "string" ? event.data : "");
      } catch {
        return;
      }

      if (msg.type === "ping") {
        sendJson(serverSock, { type: "pong", t: msg.t || Date.now(), online: this.clients.size });
        return;
      }

      if (msg.type === "profile") {
        if (typeof msg.catId === "string") client.catId = msg.catId.slice(0, 24);
        if (typeof msg.nickname === "string" && msg.nickname.trim()) {
          client.nickname = msg.nickname.trim().slice(0, 12);
        }
        if (client.room && client.room.players[client.slot]) {
          client.room.players[client.slot].catId = client.catId;
          client.room.players[client.slot].nickname = client.nickname;
          client.room.broadcastLobby();
        }
        return;
      }

      if (msg.type === "create_room") {
        this.removeFromQueue(client);
        if (client.room) client.room.removePlayer(client);
        if (msg.catId) client.catId = msg.catId;
        if (msg.nickname) client.nickname = String(msg.nickname).trim().slice(0, 12) || client.nickname;
        const code = this.generateRoomCode();
        const room = new Room(this, code);
        this.rooms.set(code, room);
        room.addPlayer(client);
        return;
      }

      if (msg.type === "join_room") {
        this.removeFromQueue(client);
        const code = String(msg.roomCode || "").trim();
        if (msg.catId) client.catId = msg.catId;
        if (msg.nickname) client.nickname = String(msg.nickname).trim().slice(0, 12) || client.nickname;

        const room = this.rooms.get(code);
        if (!room) {
          sendJson(serverSock, { type: "error", message: `房间 ${code} 不存在或已解散` });
          return;
        }
        if (room.players.length >= 2) {
          sendJson(serverSock, { type: "error", message: `房间 ${code} 已经满员啦` });
          return;
        }
        if (client.room) client.room.removePlayer(client);
        room.addPlayer(client);
        return;
      }

      if (msg.type === "quick_match") {
        if (msg.catId) client.catId = msg.catId;
        if (msg.nickname) client.nickname = String(msg.nickname).trim().slice(0, 12) || client.nickname;
        this.tryQuickMatch(client);
        return;
      }

      if (msg.type === "cancel_queue") {
        this.removeFromQueue(client);
        sendJson(serverSock, { type: "queue_cancelled" });
        return;
      }

      if (msg.type === "leave_room") {
        this.removeFromQueue(client);
        if (client.room) client.room.removePlayer(client);
        sendJson(serverSock, { type: "left_room" });
        return;
      }

      if (msg.type === "move" && client.room) {
        client.room.handleMove(client, msg.move);
        return;
      }

      if (msg.type === "rematch" && client.room) {
        client.room.requestRematch(client);
      }
    });

    const cleanup = () => {
      this.clients.delete(client);
      this.removeFromQueue(client);
      if (client.room) client.room.removePlayer(client);
    };

    serverSock.addEventListener("close", cleanup);
    serverSock.addEventListener("error", cleanup);

    return new Response(null, { status: 101, webSocket: clientSock });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/ws" || url.pathname === "/health") {
      const id = env.ARENA_HUB.idFromName("global");
      const stub = env.ARENA_HUB.get(id);
      return stub.fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
