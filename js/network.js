// ============================================================================
// js/network.js (v14.2 ONLINE — WSS Relay Edition)
// Zero-Dependency Pure-JS WebSocket-over-TLS Multiplayer (Works on GitHub Pages,
// UAE ISPs, CGNAT, Mobile Data, Strict Firewalls & Same-PC Multi-Tab!)
// + Browser LocalStorage Accounts (`kk_accounts_v14`) + SHA-256 Dev Auth
// ============================================================================
window.KK = window.KK || {};

// ============================================================================
// Minimal RFC/OASIS-Compliant MQTT 3.1.1 over WebSocket Binary Client (QoS 0)
// ============================================================================
KK._MiniMqttWss = class MiniMqttWss {
  constructor(url, clientId, handlers, lwt = null) {
    this.url = url;
    this.clientId = clientId;
    this.h = handlers || {};
    this.lwt = lwt; // Optional Last Will & Testament: { topic, payload }
    this.ws = null;
    this.connected = false;
    this.closed = false;
    this.pingTimer = null;
    this.rxBuf = new Uint8Array(0);
    this.enc = new TextEncoder();
    this.dec = new TextDecoder();
    this._pktId = 1;
  }

  sendPingNow() {
    if (this.connected && this.ws && this.ws.readyState === WebSocket.OPEN) {
      try { this.ws.send(new Uint8Array([0xc0, 0x00])); } catch (e) {}
    }
  }

  connect() {
    try {
      const ws = new WebSocket(this.url, ["mqtt"]);
      ws.binaryType = "arraybuffer";
      this.ws = ws;

      ws.onopen = () => {
        if (this.closed) { try { ws.close(); } catch (e) {} return; }
        this._sendConnect();
      };

      ws.onmessage = (ev) => {
        if (this.closed || !(ev.data instanceof ArrayBuffer)) return;
        const chunk = new Uint8Array(ev.data);
        if (this.rxBuf.length === 0) {
          this.rxBuf = chunk;
        } else {
          const merged = new Uint8Array(this.rxBuf.length + chunk.length);
          merged.set(this.rxBuf, 0);
          merged.set(chunk, this.rxBuf.length);
          this.rxBuf = merged;
        }
        this._drainRx();
      };

      ws.onerror = () => {
        if (this.h.onError) this.h.onError();
      };

      ws.onclose = () => {
        this._stopPing();
        const wasConn = this.connected;
        this.connected = false;
        if (!this.closed && this.h.onClose) this.h.onClose(wasConn);
      };
    } catch (e) {
      if (this.h.onError) this.h.onError(e);
    }
  }

  close() {
    this.closed = true;
    this.connected = false;
    this._stopPing();
    if (this.ws) {
      try {
        if (this.ws.readyState === WebSocket.OPEN) this.ws.send(new Uint8Array([0xe0, 0x00])); // DISCONNECT
      } catch (e) {}
      try { this.ws.close(); } catch (e) {}
      this.ws = null;
    }
  }

  _stopPing() {
    if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
  }

  _encodeVarInt(n) {
    const out = [];
    let x = n;
    do {
      let b = x % 128;
      x = Math.floor(x / 128);
      if (x > 0) b |= 128;
      out.push(b);
    } while (x > 0);
    return out;
  }

  _encodeStr(str) {
    const b = this.enc.encode(str);
    const out = new Uint8Array(2 + b.length);
    out[0] = (b.length >> 8) & 0xff;
    out[1] = b.length & 0xff;
    out.set(b, 2);
    return out;
  }

  _buildPacket(firstByte, parts) {
    let bodyLen = 0;
    for (const p of parts) bodyLen += p.length;
    const varLen = this._encodeVarInt(bodyLen);
    const out = new Uint8Array(1 + varLen.length + bodyLen);
    out[0] = firstByte;
    for (let i = 0; i < varLen.length; i++) out[1 + i] = varLen[i];
    let off = 1 + varLen.length;
    for (const p of parts) { out.set(p, off); off += p.length; }
    return out;
  }

  _sendConnect() {
    // MQTT 3.1.1 CONNECT: Protocol "MQTT", Level 4, Clean Session (0x02) + optional LWT (0x04) + Will Retain (0x20), KeepAlive 90s (0x5a)
    const hasLwt = !!(this.lwt && this.lwt.topic && typeof this.lwt.payload === "string");
    let flags = 0x02;
    if (hasLwt) {
      flags |= 0x04;
      if (this.lwt.retain) flags |= 0x20;
    }
    const varHdr = new Uint8Array([0x00, 0x04, 0x4d, 0x51, 0x54, 0x54, 0x04, flags, 0x00, 0x5a]);
    const parts = [varHdr, this._encodeStr(this.clientId)];
    if (hasLwt) {
      parts.push(this._encodeStr(this.lwt.topic));
      parts.push(this._encodeStr(this.lwt.payload));
    }
    const pkt = this._buildPacket(0x10, parts);
    try { this.ws.send(pkt); } catch (e) {}
  }

  subscribe(topic) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const pid = (this._pktId++ % 65000) + 1;
    const idBytes = new Uint8Array([(pid >> 8) & 0xff, pid & 0xff]);
    const tBytes = this._encodeStr(topic);
    const qosByte = new Uint8Array([0x00]); // QoS 0
    const pkt = this._buildPacket(0x82, [idBytes, tBytes, qosByte]);
    try { this.ws.send(pkt); } catch (e) {}
  }

  publish(topic, textPayload, dropIfCongested = false, retain = false) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    if (dropIfCongested && this.ws.bufferedAmount > 49152) return;
    const tBytes = this._encodeStr(topic);
    const pBytes = this.enc.encode(textPayload);
    const pkt = this._buildPacket(retain ? 0x31 : 0x30, [tBytes, pBytes]); // QoS 0, Retain 0|1
    try { this.ws.send(pkt); } catch (e) {}
  }

  _drainRx() {
    while (this.rxBuf.length >= 2) {
      let mult = 1, remLen = 0, idx = 1, hasLen = false;
      while (idx < this.rxBuf.length && idx <= 4) {
        const b = this.rxBuf[idx++];
        remLen += (b & 127) * mult;
        if ((b & 128) === 0) { hasLen = true; break; }
        mult *= 128;
      }
      if (!hasLen) return;
      const totalLen = idx + remLen;
      if (this.rxBuf.length < totalLen) return;

      const firstByte = this.rxBuf[0];
      const pktType = firstByte >> 4;
      const flags = firstByte & 0x0f;
      const body = this.rxBuf.subarray(idx, totalLen);
      this.rxBuf = (totalLen === this.rxBuf.length) ? new Uint8Array(0) : this.rxBuf.subarray(totalLen);

      if (pktType === 2) {
        // CONNACK
        if (body.length >= 2 && body[1] === 0) {
          this.connected = true;
          this._stopPing();
          this.pingTimer = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
              try { this.ws.send(new Uint8Array([0xc0, 0x00])); } catch (e) {} // PINGREQ
            }
          }, 22000);
          if (this.h.onConnect) this.h.onConnect();
        } else {
          if (this.h.onError) this.h.onError(new Error("CONNACK rejected: " + (body[1] || -1)));
        }
      } else if (pktType === 3) {
        // PUBLISH
        if (body.length < 2) continue;
        const qos = (flags >> 1) & 3;
        const tLen = (body[0] << 8) | body[1];
        const pStart = 2 + tLen + (qos > 0 ? 2 : 0);
        if (pStart > body.length) continue;
        const topic = this.dec.decode(body.subarray(2, 2 + tLen));
        const text = this.dec.decode(body.subarray(pStart));
        if (this.h.onMessage) this.h.onMessage(topic, text);
      } else if (pktType === 9) {
        // SUBACK — broker confirmed our topic subscription is live!
        if (this.h.onSuback) this.h.onSuback();
      }
    }
  }
};

// Shared WSS Relay Broker Pool (used by both LanNetwork & PublicServerBrowser)
KK.WSS_BROKERS = [
  { prefix: "KK", name: "HIVEMQ-TLS",  url: "wss://broker.hivemq.com:8884/mqtt" },
  { prefix: "K2", name: "EMQX-TLS",    url: "wss://broker.emqx.io:8084/mqtt" },
  { prefix: "K3", name: "ECLIPSE-443", url: "wss://mqtt.eclipseprojects.io/mqtt" }
];
KK.PUBLIC_ROOMS_TOPIC_PREFIX = "kk_oblast_v14/public_rooms/";

// ============================================================================
// MAIN ONLINE NETWORK CONTROLLER (Drop-in Replacement for KK.LanNetwork)
// ============================================================================
KK.LanNetwork = class LanNetwork {
  constructor(callbacks) {
    this.cb = callbacks || {};
    this.mode = "offline"; // offline | wss_host | wss_client
    this.peerId = null;
    this.roomCode = "";
    this.isHost = false;
    this.maxPlayers = 10;
    this.isPublic = false;
    this.roomName = "";
    this.roomLocked = false;
    this.kickedPeers = new Set();
    this.callsign = localStorage.getItem("kk_callsign") || ("COMRADE-" + Math.floor(10 + Math.random() * 89));
    this.hostAddr = "";
    this.roster = [];
    this.remotePlayers = new Map();
    this.convoys = [];
    this.sendAccum = 0;

    // WSS Relay Broker Pool (Auto-failover; prefix encodes broker so Host & Joiner ALWAYS meet on the same relay!)
    this._brokers = KK.WSS_BROKERS;
    this.mqtt = null;
    this.topicToHost = "";
    this.topicFromHost = "";
    this.topicPeers = "";
    this._lastStaticSig = "";
    this._hadBoat = false;
    this._hadPlane = false;
    this._hadTrailer = false;
    this._hadBm = false;
    this.hostPeers = new Map(); // peerId -> { peerId, callsign, lastSeen }
    this.worldClockTimer = null;
    this.hostWorldState = null;
    this._joinRetryTimer = null;
    this._joinTimeout = null;
    this._clientPingTimer = null;
    this._reconnectTimer = null;
    this._reconnectAttempts = 0;
    this._lastHostRx = 0;
    this._pubTickCount = 0;

    // Salted SHA-256 hash of Silver's Dev Key (raw key is NEVER stored in public JS!)
    this._devKeySalt = "kk-dev-v14:";
    this._devKeyHash = "40e3962198517b21a3a977f83d248e88325c116e877c8023caa12f5e9a2a26f1";
    this._accountsKey = "kk_accounts_v14";

    const sendBye = () => {
      if (!this.mqtt || !this.mqtt.connected) return;
      if (this.mode === "wss_client" && this.peerId) {
        this.mqtt.publish(this.topicToHost, JSON.stringify({ type: "client_bye", peerId: this.peerId, callsign: this.callsign }));
      } else if (this.mode === "wss_host" && this.roomCode) {
        this._clearPublicListing();
        this._publishFromHost({ type: "host_bye", peerId: this.peerId, roomCode: this.roomCode });
      }
    };
    window.addEventListener("beforeunload", sendBye);
    window.addEventListener("pagehide", sendBye);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && this.mqtt && this.mqtt.connected) {
        this.mqtt.sendPingNow();
      }
    });
  }

  get connected() {
    return !!(this.mode !== "offline" && this.mqtt && this.mqtt.connected);
  }

  // ==========================================================================
  // SHA-256 HELPER (Web Crypto on HTTPS + Pure-JS Fallback for HTTP)
  // ==========================================================================
  async _sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle && window.TextEncoder) {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) {}
    return this._sha256Fallback(str);
  }

  _sha256Fallback(ascii) {
    const rightRotate = (v, amt) => (v >>> amt) | (v << (32 - amt));
    const maxWord = Math.pow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    let s = ascii + "\x80";
    while (s.length % 64 - 56) s += "\x00";
    for (let i = 0; i < s.length; i++) {
      const j = s.charCodeAt(i);
      words[i >> 2] |= j << ((3 - i) % 4) * 8;
    }
    words[words.length] = ((asciiBitLength / maxWord) | 0);
    words[words.length] = (asciiBitLength | 0);
    for (let j = 0; j < words.length;) {
      const w = words.slice(j, j += 16);
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = hash[0], e = hash[4];
        const temp1 = hash[7] + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ ((~e) & hash[6])) + k[i] +
          (w[i] = (i < 16) ? w[i] : (w[i - 16] + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
            w[i - 7] + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) | 0);
        const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += ((b < 16) ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  // ==========================================================================
  // LOCALSTORAGE DRIVER ACCOUNTS (`kk_accounts_v14`) + SHA-256 DEV UNLOCK
  // ==========================================================================
  _loadAccountsDb() {
    try {
      const raw = localStorage.getItem(this._accountsKey);
      const parsed = raw ? JSON.parse(raw) : {};
      return (parsed && typeof parsed === "object") ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  _saveAccountsDb(db) {
    try { localStorage.setItem(this._accountsKey, JSON.stringify(db)); } catch (e) {}
  }

  _cleanUser(raw) {
    return String(raw || "").replace(/[^A-Za-z0-9_\- ]/g, "").trim().slice(0, 20);
  }

  async accountLogin(username, pin, action = "login", initialSave = null) {
    const clean = this._cleanUser(username);
    const cleanPin = String(pin || "").trim();
    if (clean.length < 2) return { ok: false, error: "Username must be at least 2 characters." };
    if (cleanPin.length < 2) return { ok: false, error: "PIN / Password must be at least 2 characters." };

    const key = clean.toLowerCase();
    const pinHash = await this._sha256Hex("kk-pin:" + key + ":" + cleanPin);
    const db = this._loadAccountsDb();
    const act = String(action || "login").toLowerCase();

    if (act === "register") {
      if (db[key]) return { ok: false, error: `Account '${clean}' already exists in this browser! Click LOGIN instead.` };
      db[key] = {
        username: clean, pinHash, isDev: false,
        createdAt: Date.now(), lastLogin: Date.now(), saveData: initialSave || null
      };
      this._saveAccountsDb(db);
      return { ok: true, username: clean, isNew: true, isDev: false, saveData: db[key].saveData };
    }

    const acc = db[key];
    if (!acc) {
      if (act === "auto") {
        db[key] = {
          username: clean, pinHash, isDev: false,
          createdAt: Date.now(), lastLogin: Date.now(), saveData: initialSave || null
        };
        this._saveAccountsDb(db);
        return { ok: true, username: clean, isNew: true, isDev: false, saveData: db[key].saveData };
      }
      return { ok: false, error: `Account '${clean}' not found in this browser. Click REGISTER to create it!` };
    }

    if (acc.pinHash !== pinHash) {
      return { ok: false, error: "Wrong PIN / Password for this account!" };
    }
    acc.lastLogin = Date.now();
    this._saveAccountsDb(db);
    return { ok: true, username: acc.username, isNew: false, isDev: !!acc.isDev, saveData: acc.saveData || null };
  }

  async accountChangePassword(username, oldPin, newPin) {
    const clean = this._cleanUser(username);
    const oPin = String(oldPin || "").trim();
    const nPin = String(newPin || "").trim();
    if (nPin.length < 2) return { ok: false, error: "New PIN / Password must be at least 2 characters." };
    const key = clean.toLowerCase();
    const db = this._loadAccountsDb();
    const acc = db[key];
    if (!acc) return { ok: false, error: "Account not found." };
    const oldHash = await this._sha256Hex("kk-pin:" + key + ":" + oPin);
    if (acc.pinHash !== oldHash) return { ok: false, error: "Current PIN / Password is incorrect!" };
    acc.pinHash = await this._sha256Hex("kk-pin:" + key + ":" + nPin);
    this._saveAccountsDb(db);
    return { ok: true, username: acc.username };
  }

  async accountClaimDev(username, pin, devKey) {
    const clean = this._cleanUser(username);
    const key = clean.toLowerCase();
    const db = this._loadAccountsDb();
    const acc = db[key];
    if (!acc) return { ok: false, error: "Register & login to your Silver account first!" };
    const pinHash = await this._sha256Hex("kk-pin:" + key + ":" + String(pin || "").trim());
    if (acc.pinHash !== pinHash) return { ok: false, error: "Invalid account credentials." };
    if (key !== "silver") return { ok: false, error: "Dev authorization is strictly restricted to the Silver account." };

    const enteredHash = await this._sha256Hex(this._devKeySalt + String(devKey || "").trim());
    if (enteredHash !== this._devKeyHash) {
      return { ok: false, error: "Invalid Secret Dev Key!" };
    }
    for (const k of Object.keys(db)) {
      if (db[k]) db[k].isDev = false;
    }
    this._saveAccountsDb(db);
    return { ok: true, username: acc.username, isDev: true };
  }

  async accountSave(username, pin, saveData) {
    const clean = this._cleanUser(username);
    if (!clean || !pin) return { ok: false };
    const key = clean.toLowerCase();
    const db = this._loadAccountsDb();
    const acc = db[key];
    if (!acc) return { ok: false };
    const pinHash = await this._sha256Hex("kk-pin:" + key + ":" + String(pin || "").trim());
    if (acc.pinHash !== pinHash) return { ok: false };
    acc.saveData = saveData;
    acc.lastLogin = Date.now();
    this._saveAccountsDb(db);
    return { ok: true };
  }

  async fetchLeaderboard() {
    const db = this._loadAccountsDb();
    const drivers = [];
    for (const acc of Object.values(db)) {
      if (!acc || !acc.username) continue;
      const sd = acc.saveData || {};
      const st = sd.stats || {};
      drivers.push({
        username: acc.username,
        money: Math.round(Number(sd.money) || 18000),
        deliveries: Number(st.deliveries) || 0,
        distanceKm: +(Number(st.distanceKm) || 0).toFixed(1),
        carsOwned: sd.ownedVehicles ? Object.keys(sd.ownedVehicles).length : 1
      });
    }
    drivers.sort((a, b) => (b.money - a.money) || (b.deliveries - a.deliveries));
    return { ok: true, drivers };
  }

  // ==========================================================================
  // WSS RELAY MULTIPLAYER (HOST / JOIN / AUTHORITATIVE WORLD CLOCK)
  // ==========================================================================
  _randCode(len = 4) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  getShareInviteUrl() {
    if (!this.roomCode) return window.location.href;
    const base = window.location.origin + window.location.pathname;
    return `${base}?room=${encodeURIComponent(this.roomCode)}`;
  }

  disconnect(preserveReconnect = false) {
    if (this.worldClockTimer) { clearInterval(this.worldClockTimer); this.worldClockTimer = null; }
    if (this._joinRetryTimer) { clearInterval(this._joinRetryTimer); this._joinRetryTimer = null; }
    if (this._joinTimeout) { clearTimeout(this._joinTimeout); this._joinTimeout = null; }
    if (this._clientPingTimer) { clearInterval(this._clientPingTimer); this._clientPingTimer = null; }
    if (this._reconnectTimer) { clearTimeout(this._reconnectTimer); this._reconnectTimer = null; }
    if (!preserveReconnect) this._reconnectAttempts = 0;

    if (this.mqtt && this.mqtt.connected) {
      if (this.mode === "wss_host" && this.roomCode && !preserveReconnect) {
        this._clearPublicListing();
        this._publishFromHost({ type: "host_bye", peerId: this.peerId, roomCode: this.roomCode });
      } else if (this.mode === "wss_client" && this.peerId && this.topicToHost && !preserveReconnect) {
        try { this.mqtt.publish(this.topicToHost, JSON.stringify({ type: "client_bye", peerId: this.peerId, callsign: this.callsign })); } catch (e) {}
      }
    }
    if (this.mqtt) { this.mqtt.close(); this.mqtt = null; }

    this.hostPeers.clear();
    if (!preserveReconnect) {
      this.kickedPeers.clear();
      this.roomLocked = false;
    }
    for (const [pid, rp] of this.remotePlayers.entries()) {
      if (this.cb.onPeerLeft) this.cb.onPeerLeft(pid, rp.callsign);
    }
    this.remotePlayers.clear();
    this.roster = [];
    this.mode = "offline";
    this.isHost = false;
    this.roomCode = "";
    this.peerId = null;
    if (this.cb.onRoster) this.cb.onRoster([], false);
    if (this.cb.onStatus) this.cb.onStatus("SOLO MODE — CLICK HOST OR JOIN", false);
  }

  _publishPublicListing() {
    if (this.mode !== "wss_host" || !this.isPublic || !this.roomCode || !this.mqtt || !this.mqtt.connected) return;
    const ws = this.hostWorldState;
    const payload = {
      v: 1,
      code: this.roomCode,
      name: (this.roomName || `${this.callsign}'s Oblast`).slice(0, 32),
      host: String(this.callsign || "HOST").slice(0, 20),
      players: 1 + this.hostPeers.size,
      max: this.maxPlayers,
      locked: !!this.roomLocked,
      weather: (ws && ws.weather) || "clear",
      time: (ws && typeof ws.timeOfDay === "number") ? +ws.timeOfDay.toFixed(2) : 8.5,
      ver: window.__KK_MANIFEST_VER__ || "32.59.0",
      ts: Date.now()
    };
    try {
      this.mqtt.publish(KK.PUBLIC_ROOMS_TOPIC_PREFIX + this.roomCode, JSON.stringify(payload), false, true);
    } catch (e) {}
  }

  _clearPublicListing() {
    if (!this.roomCode || !this.mqtt || !this.mqtt.connected) return;
    try {
      this.mqtt.publish(KK.PUBLIC_ROOMS_TOPIC_PREFIX + this.roomCode, "", false, true);
    } catch (e) {}
  }

  setRoomPublic(isPublic, roomName = null) {
    this.isPublic = !!isPublic;
    if (typeof roomName === "string") {
      this.roomName = roomName.trim().slice(0, 32);
    }
    if (this.mode === "wss_host" && this.mqtt && this.mqtt.connected) {
      if (this.isPublic) this._publishPublicListing();
      else this._clearPublicListing();
    }
    return this.isPublic;
  }

  setRoomLocked(locked) {
    this.roomLocked = !!locked;
    if (this.mode === "wss_host" && this.isPublic) this._publishPublicListing();
    return this.roomLocked;
  }

  kickPeer(targetPeerId, reason = "Removed by room host.") {
    if (this.mode !== "wss_host" || !this.isHost || !targetPeerId || targetPeerId === this.peerId) return false;
    const old = this.hostPeers.get(targetPeerId);
    this.kickedPeers.add(targetPeerId);
    this.hostPeers.delete(targetPeerId);
    if (this.hostWorldState) {
      delete this.hostWorldState.players[targetPeerId];
      delete this.hostWorldState.winches[targetPeerId];
      if (this.hostWorldState.sleepingPeers) delete this.hostWorldState.sleepingPeers[targetPeerId];
    }
    this._publishFromHost({ type: "kicked", _to: targetPeerId, reason });
    const leftPkt = { type: "peer_left", peerId: targetPeerId, callsign: (old && old.callsign) || targetPeerId };
    this._handleMessage(leftPkt);
    this._publishFromHost(leftPkt);
    const rPkt = this._buildHostRosterPacket();
    this.roster = rPkt.peers;
    if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
    this._publishFromHost(rPkt);
    if (this.isPublic) this._publishPublicListing();
    if (this.hostWorldState && this.hostWorldState.sleepingPeers && Object.keys(this.hostWorldState.sleepingPeers).length > 0) {
      this._evaluateHostSleep();
    }
    return true;
  }

  _initHostWorldState() {
    const g = window.__GAME__;
    const curTime = (g && g.weather) ? g.weather.timeOfDay : 8.5;
    const curW = (g && g.weather) ? g.weather.weather : "clear";
    const curTs = (g && g.weather) ? g.weather.timeScale : 1.0;
    return {
      seed: 404911,
      bridgeSeed: Math.floor(100000 + Math.random() * 899999),
      timeOfDay: curTime,
      timeScale: curTs,
      weather: curW,
      weatherNextChange: Date.now() + 180000,
      brokenPlanks: {},
      brokenTrees: [],
      brokenFences: [],
      milCamp: { x: +(5200 + Math.random() * 10000).toFixed(1), z: +(-7100 + Math.random() * 2700).toFixed(1) },
      bm21Camp: { x: +(5400 + Math.random() * 8000).toFixed(1), z: +(7600 + Math.random() * 7000).toFixed(1) },
      shilkaCamp: { x: +(-11400 + Math.random() * 5600).toFixed(1), z: +(-3800 + Math.random() * 5400).toFixed(1) },
      craters: [],
      gasOutages: {},
      cryptids: {},
      oceanCryptids: null,
      mecha: null,
      fortress: null,
      tornado: null,
      hurricane: null,
      players: {},
      winches: {},
      convoys: {},
      sleepingPeers: {},
      lastTick: Date.now()
    };
  }

  _buildHostSnapshot(targetPeerId = null) {
    const ws = this.hostWorldState;
    const now = Date.now();
    const gasOut = {};
    for (const [k, exp] of Object.entries(ws.gasOutages)) {
      if (exp > now) gasOut[k] = +((exp - now) / 1000).toFixed(1);
    }
    const g = window.__GAME__;
    const liveMecha = (g && g.savannaMechas && g.savannaMechas.exportSyncState) ? g.savannaMechas.exportSyncState() : ws.mecha;
    const liveFortress = (g && g.aiFortress && g.aiFortress.exportSyncState) ? g.aiFortress.exportSyncState() : ws.fortress;
    const liveOcean = (g && g.oceanCryptids && g.oceanCryptids.exportSyncState) ? g.oceanCryptids.exportSyncState() : ws.oceanCryptids;
    return {
      type: "server_snapshot",
      _to: targetPeerId || undefined,
      seed: ws.seed,
      bridgeSeed: ws.bridgeSeed,
      timeOfDay: +ws.timeOfDay.toFixed(3),
      timeScale: ws.timeScale,
      weather: ws.weather,
      brokenPlanks: ws.brokenPlanks,
      brokenTrees: ws.brokenTrees.slice(-800),
      brokenFences: ws.brokenFences.slice(-800),
      milCamp: ws.milCamp,
      bm21Camp: ws.bm21Camp,
      shilkaCamp: ws.shilkaCamp,
      craters: ws.craters.slice(-100),
      gasOutages: gasOut,
      cryptids: ws.cryptids,
      oceanCryptids: liveOcean || null,
      mecha: liveMecha || null,
      fortress: liveFortress || null,
      tornado: ws.tornado,
      hurricane: ws.hurricane,
      players: Object.values(ws.players),
      winches: Object.values(ws.winches),
      convoys: Object.values(ws.convoys),
      trackLeaderboards: (KK.RaceTimer && KK.RaceTimer.exportLeaderboards) ? KK.RaceTimer.exportLeaderboards() : (g && g.trackLeaderboards ? g.trackLeaderboards : null),
      houses: (g && g.housingDistrict && g.housingDistrict.getNetworkSnapshot) ? g.housingDistrict.getNetworkSnapshot() : null,
      wildlifeTier: (g && g.perfOpts && g.perfOpts.preset) ? g.perfOpts.preset : "med"
    };
  }

  _buildHostRosterPacket() {
    const peers = [{ peerId: this.peerId, callsign: this.callsign, isHost: true }];
    for (const entry of this.hostPeers.values()) {
      peers.push({ peerId: entry.peerId, callsign: entry.callsign || entry.peerId, isHost: false });
    }
    return { type: "roster", hostId: this.peerId, peers };
  }

  _publishFromHost(msg) {
    if (!this.mqtt || !this.mqtt.connected || !this.topicFromHost) return;
    try { this.mqtt.publish(this.topicFromHost, JSON.stringify(msg)); } catch (e) {}
  }

  _applyHostWorldState(msg) {
    const ws = this.hostWorldState;
    if (!ws || !msg || !msg.type) return;
    const mtype = msg.type, pid = msg.peerId;
    const weathers = ["clear", "overcast", "rain", "storm", "fog", "snow"];

    if (mtype === "player_state" && pid) {
      ws.players[pid] = Object.assign(ws.players[pid] || {}, msg);
    } else if (mtype === "plank_break") {
      const bid = String(msg.bridgeId || "");
      const pidx = msg.plankIdx;
      if (bid && typeof pidx === "number") {
        if (!ws.brokenPlanks[bid]) ws.brokenPlanks[bid] = [];
        if (!ws.brokenPlanks[bid].includes(pidx)) ws.brokenPlanks[bid].push(pidx);
      }
    } else if (mtype === "bridge_repair") {
      const bid = String(msg.bridgeId || "");
      if (bid === "__ALL__") ws.brokenPlanks = {};
      else if (ws.brokenPlanks[bid]) ws.brokenPlanks[bid] = [];
    } else if (mtype === "env_control") {
      if (typeof msg.timeOfDay === "number" && !isNaN(msg.timeOfDay)) ws.timeOfDay = ((msg.timeOfDay % 24) + 24) % 24;
      if (msg.weather && weathers.includes(msg.weather)) {
        ws.weather = msg.weather;
        ws.weatherNextChange = Date.now() + 210000;
        msg.weatherChanged = true;
      }
      if (typeof msg.timeScale === "number" && !isNaN(msg.timeScale)) ws.timeScale = Math.max(0, Math.min(20, msg.timeScale));
    } else if (mtype === "sleep_state" && pid) {
      if (!ws.sleepingPeers) ws.sleepingPeers = {};
      if (msg.sleeping) {
        ws.sleepingPeers[pid] = msg.callsign || (ws.players[pid] ? ws.players[pid].callsign : pid);
      } else {
        delete ws.sleepingPeers[pid];
      }
      this._evaluateHostSleep();
    } else if (mtype === "winch_update" && pid) {
      if (msg.active) {
        ws.winches[pid] = {
          ownerPeerId: pid, targetPeerId: msg.targetPeerId,
          anchorPos: msg.anchorPos, length: Number(msg.length) || 25, reeling: Number(msg.reeling) || 0
        };
      } else {
        delete ws.winches[pid];
      }
    } else if (mtype === "convoy_create" && pid) {
      const cid = String(msg.convoyId || ("CONV-" + Math.floor(1000 + Math.random() * 9000)));
      ws.convoys[cid] = {
        id: cid, title: String(msg.title || "Convoy Haul").slice(0, 60),
        fromTown: msg.fromTown || 0, toTown: msg.toTown || 2, toBar: !!msg.toBar,
        reward: Math.round(Number(msg.reward) || 8500),
        cargoType: msg.cargoType || "standard",
        hostPeer: pid, participants: [pid], completedBy: []
      };
      msg.convoy = ws.convoys[cid];
    } else if (mtype === "convoy_join" && pid) {
      const cv = ws.convoys[String(msg.convoyId || "")];
      if (cv && !cv.participants.includes(pid)) cv.participants.push(pid);
      msg.convoy = cv;
    } else if (mtype === "convoy_complete" && pid) {
      const cv = ws.convoys[String(msg.convoyId || "")];
      if (cv && !cv.completedBy.includes(pid)) cv.completedBy.push(pid);
      msg.convoy = cv;
    } else if (mtype === "tree_break") {
      const tid = String(msg.treeId || "");
      if (tid && !ws.brokenTrees.includes(tid)) {
        ws.brokenTrees.push(tid);
        if (ws.brokenTrees.length > 800) ws.brokenTrees = ws.brokenTrees.slice(-800);
      }
    } else if (mtype === "fence_break") {
      const fid = String(msg.fenceId || "");
      if (fid && !ws.brokenFences.includes(fid)) {
        ws.brokenFences.push(fid);
        if (ws.brokenFences.length > 800) ws.brokenFences = ws.brokenFences.slice(-800);
      }
    } else if (mtype === "gas_explode") {
      const tid = String(parseInt(msg.townId, 10));
      if (tid !== "NaN") ws.gasOutages[tid] = Date.now() + 60000;
    } else if (mtype === "crater_add") {
      ws.craters.push({
        x: +(Number(msg.x) || 0).toFixed(1),
        z: +(Number(msg.z) || 0).toFixed(1),
        r: Math.max(2, Math.min(14, +(Number(msg.r) || 5.5).toFixed(1))),
        d: Math.max(0.4, Math.min(3.8, +(Number(msg.d) || 1.6).toFixed(2)))
      });
      if (ws.craters.length > 100) ws.craters = ws.craters.slice(-100);
    } else if (mtype === "cryptid_sync" && msg.cryptids) {
      ws.cryptids = msg.cryptids;
    } else if (mtype === "ocean_cryptid_sync" && msg.data) {
      ws.oceanCryptids = msg.data;
    } else if (mtype === "mecha_sync" && msg.data) {
      ws.mecha = msg.data;
    } else if (mtype === "fortress_sync" && msg.data) {
      ws.fortress = msg.data;
    } else if (mtype === "hazard_sync") {
      ws.tornado = msg.tornado || null;
      if (msg.hurricane !== undefined) ws.hurricane = msg.hurricane || null;
    }
  }

  _evaluateHostSleep() {
    if (!this.isHost || !this.hostWorldState) return;
    const ws = this.hostWorldState;
    if (!ws.sleepingPeers) ws.sleepingPeers = {};
    const names = Object.values(ws.sleepingPeers);
    const sleepingCount = names.length;
    const totalPlayers = 1 + this.hostPeers.size;
    const syncPkt = { type: "sleep_sync", sleepingCount, totalPlayers, sleepingNames: names };
    this._handleMessage(syncPkt);
    this._publishFromHost(syncPkt);
    if (sleepingCount > 0 && sleepingCount >= totalPlayers) {
      ws.timeOfDay = 6.5;
      ws.sleepingPeers = {};
      const donePkt = { type: "sleep_complete", timeOfDay: 6.5, weather: ws.weather, timeScale: ws.timeScale };
      this._handleMessage(donePkt);
      this._publishFromHost(donePkt);
    }
  }

  _startHostWorldClock() {
    if (this.worldClockTimer) clearInterval(this.worldClockTimer);
    const weathers = ["clear", "overcast", "rain", "storm", "fog", "snow"];
    this.worldClockTimer = setInterval(() => {
      if (!this.isHost || !this.hostWorldState) return;
      const ws = this.hostWorldState;
      const now = Date.now();
      const dt = Math.min(5.0, Math.max(0.1, (now - ws.lastTick) / 1000));
      ws.lastTick = now;
      ws.timeOfDay = (ws.timeOfDay + dt * 0.02 * ws.timeScale) % 24.0;

      // Prune timed-out disconnected clients (> 35s silent)
      let rosterDirty = false;
      for (const [cid, entry] of this.hostPeers.entries()) {
        if (now - entry.lastSeen > 35000) {
          this.hostPeers.delete(cid);
          delete ws.players[cid];
          delete ws.winches[cid];
          if (ws.sleepingPeers) delete ws.sleepingPeers[cid];
          const leftPkt = { type: "peer_left", peerId: cid, callsign: entry.callsign || cid };
          this._handleMessage(leftPkt);
          this._publishFromHost(leftPkt);
          rosterDirty = true;
        }
      }
      if (rosterDirty) {
        const rPkt = this._buildHostRosterPacket();
        this.roster = rPkt.peers;
        if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
        this._publishFromHost(rPkt);
        if (this.isPublic) this._publishPublicListing();
        if (ws.sleepingPeers && Object.keys(ws.sleepingPeers).length > 0) this._evaluateHostSleep();
      }

      let weatherChanged = false;
      if (now >= ws.weatherNextChange) {
        ws.weather = weathers[Math.floor(Math.random() * weathers.length)];
        ws.weatherNextChange = now + (170 + Math.random() * 110) * 1000;
        weatherChanged = true;
      }

      const pkt = {
        type: "env_sync",
        timeOfDay: +ws.timeOfDay.toFixed(3),
        weather: ws.weather,
        timeScale: ws.timeScale,
        weatherChanged
      };
      this._envTickCount = ((this._envTickCount || 0) + 1) % 3;
      if (this.hostPeers.size > 0 && (weatherChanged || this._envTickCount === 0)) this._publishFromHost(pkt);
      if (weatherChanged && this.cb.onEnvSync) this.cb.onEnvSync(pkt);

      // Refresh retained Public Server Browser listing every ~14s (or immediately on weather change)
      this._pubTickCount = ((this._pubTickCount || 0) + 1) % 7;
      if (this.isPublic && (weatherChanged || this._pubTickCount === 0)) {
        this._publishPublicListing();
      }
    }, 2000);
  }

  hostRoom(callsign = null, opts = null) {
    if (callsign) {
      this.callsign = callsign.slice(0, 20);
      localStorage.setItem("kk_callsign", this.callsign);
    }
    this.disconnect();
    if (opts && typeof opts === "object") {
      this.isPublic = !!opts.isPublic;
      this.roomName = String(opts.roomName || "").trim().slice(0, 32);
    } else {
      this.isPublic = false;
      this.roomName = "";
    }
    const suffix = this._randCode(4);
    this._tryHostBroker(0, suffix);
  }

  _tryHostBroker(brokerIdx, suffix, allowFailover = true) {
    if (brokerIdx >= this._brokers.length) {
      if (this.cb.onStatus) this.cb.onStatus("ALL ONLINE RELAYS BLOCKED — SOLO MODE", false);
      return;
    }
    const br = this._brokers[brokerIdx];
    const roomCode = `${br.prefix}-${suffix}`;
    const myPeerId = `HOST-${this._randCode(5)}`;
    const clientId = `kk_h_${this._randCode(8)}`;

    if (this.cb.onStatus) this.cb.onStatus(`CONNECTING RELAY (${br.name})...`, false);
    console.log(`[ONLINE] Attempting Host via ${br.name} (${br.url}) for room ${roomCode}...`);

    let settled = false;
    const scheduleHostReconnect = () => {
      if (this.mode !== "wss_host") return;
      if (this._reconnectAttempts < 3) {
        const delayMs = 1500 * Math.pow(2, this._reconnectAttempts++);
        if (this.cb.onStatus) this.cb.onStatus(`RELAY BLIP — RECONNECTING ${roomCode} (${this._reconnectAttempts}/3)...`, false);
        this._reconnectTimer = setTimeout(() => {
          if (this.mode !== "wss_host") return;
          this._tryHostBroker(brokerIdx, suffix, false);
        }, delayMs);
      } else {
        if (this.worldClockTimer) { clearInterval(this.worldClockTimer); this.worldClockTimer = null; }
        this.mode = "offline";
        this.isHost = false;
        this.roomCode = "";
        this.roomLocked = false;
        this.kickedPeers.clear();
        this.hostPeers.clear();
        if (this.cb.onRoster) this.cb.onRoster([], false);
        if (this.cb.onStatus) this.cb.onStatus("RELAY DROPPED — CLICK HOST TO RE-OPEN", false);
      }
    };
    const handleHostFail = () => {
      if (settled) return;
      settled = true;
      clearTimeout(failTimer);
      mqtt.close();
      if (allowFailover) {
        this._tryHostBroker(brokerIdx + 1, suffix, true);
      } else {
        scheduleHostReconnect();
      }
    };

    // Host LWT auto-clears retained public room card if the host tab crashes unexpectedly
    const hostLwt = {
      topic: KK.PUBLIC_ROOMS_TOPIC_PREFIX + roomCode,
      payload: "",
      retain: true
    };
    const mqtt = new KK._MiniMqttWss(br.url, clientId, {
      onConnect: () => {
        if (settled) return;
        settled = true;
        clearTimeout(failTimer);

        this._reconnectAttempts = 0;
        const isReconnect = (this.roomCode === roomCode && !!this.hostWorldState);
        this.mqtt = mqtt;
        this.mode = "wss_host";
        this.isHost = true;
        this.peerId = isReconnect && this.peerId ? this.peerId : myPeerId;
        this.roomCode = roomCode;
        this.hostAddr = roomCode;
        this.topicToHost = `kk_oblast_v14/${roomCode}/to_host`;
        this.topicFromHost = `kk_oblast_v14/${roomCode}/from_host`;
        this.topicPeers = `kk_oblast_v14/${roomCode}/p2p`;
        if (!isReconnect) this.hostWorldState = this._initHostWorldState();

        mqtt.subscribe(this.topicToHost);
        mqtt.subscribe(this.topicPeers);
        console.log(`[ONLINE] Hosting ${this.isPublic ? "PUBLIC " : ""}Room ${roomCode} on ${br.name}!`);

        const hostIn = document.getElementById("lan-host-input");
        if (hostIn) hostIn.value = roomCode;
        const smIn = document.getElementById("sm-host-input");
        if (smIn) smIn.value = roomCode;

        if (this.cb.onStatus) this.cb.onStatus((this.isPublic ? "PUBLIC: " : "HOSTING: ") + roomCode + " (COPY)", true);
        if (this.cb.onWelcome) this.cb.onWelcome({ type: "welcome", peerId: this.peerId, isHost: true, roomCode, isPublic: this.isPublic });
        if (this.cb.onSnapshot) this.cb.onSnapshot(this._buildHostSnapshot());
        const rPkt = this._buildHostRosterPacket();
        this.roster = rPkt.peers;
        if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
        if (this.isPublic) this._publishPublicListing();
        this._startHostWorldClock();
      },
      onSuback: () => {
        console.log(`[ONLINE] Host subscription confirmed (SUBACK) on ${this.topicToHost}`);
      },
      onMessage: (_topic, text) => {
        let msg = null;
        try { msg = JSON.parse(text); } catch (e) { return; }
        if (!msg || !msg.type || !msg.peerId || msg.peerId === this.peerId) return;
        const cid = msg.peerId;

        // Ignore kicked peers permanently for this host session
        if (this.kickedPeers.has(cid)) {
          if (msg.type === "join_hello") {
            this._publishFromHost({ type: "kicked", _to: cid, reason: "You were kicked from this room." });
          }
          return;
        }

        if (msg.type === "client_bye") {
          const old = this.hostPeers.get(cid);
          if (old) {
            this.hostPeers.delete(cid);
            if (this.hostWorldState) {
              delete this.hostWorldState.players[cid];
              delete this.hostWorldState.winches[cid];
              if (this.hostWorldState.sleepingPeers) delete this.hostWorldState.sleepingPeers[cid];
            }
            const leftPkt = { type: "peer_left", peerId: cid, callsign: old.callsign || cid };
            this._handleMessage(leftPkt);
            this._publishFromHost(leftPkt);
            const rPkt = this._buildHostRosterPacket();
            this.roster = rPkt.peers;
            if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
            this._publishFromHost(rPkt);
            if (this.isPublic) this._publishPublicListing();
            if (this.hostWorldState && this.hostWorldState.sleepingPeers && Object.keys(this.hostWorldState.sleepingPeers).length > 0) {
              this._evaluateHostSleep();
            }
          }
          return;
        }

        const isNewPeer = !this.hostPeers.has(cid);
        if (isNewPeer) {
          if (this.roomLocked) {
            if (msg.type === "join_hello") {
              this._publishFromHost({ type: "room_locked", _to: cid, roomCode: this.roomCode });
            }
            return;
          }
          if (1 + this.hostPeers.size >= this.maxPlayers) {
            if (msg.type === "join_hello") {
              this._publishFromHost({ type: "room_full", _to: cid, roomCode: this.roomCode, maxPlayers: this.maxPlayers });
            }
            return;
          }
        }

        const entry = this.hostPeers.get(cid) || { peerId: cid, callsign: msg.callsign || "DRIVER", lastSeen: Date.now() };
        entry.lastSeen = Date.now();
        if (msg.callsign) entry.callsign = String(msg.callsign).slice(0, 20);
        this.hostPeers.set(cid, entry);

        if (msg.type === "join_hello" || isNewPeer) {
          this._forceFullNext = true;
          this.sendAccum = 999;
          console.log(`[ONLINE] Host received ${msg.type} from ${entry.callsign} (${cid}) — sending welcome & snapshot!`);
          this._publishFromHost({ type: "welcome", _to: cid, peerId: cid, isHost: false, roomCode: this.roomCode });
          setTimeout(() => {
            if (this.mode !== "wss_host") return;
            this._publishFromHost(this._buildHostSnapshot(cid));
            const rPkt = this._buildHostRosterPacket();
            this.roster = rPkt.peers;
            if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
            this._publishFromHost(rPkt);
            if (this.isPublic) this._publishPublicListing();
          }, 80);
          if (isNewPeer) {
            const joinChat = { type: "chat_msg", sender: "DISPATCH", text: `${entry.callsign} joined room ${this.roomCode}! (${1 + this.hostPeers.size}/${this.maxPlayers})`, system: true };
            this._handleMessage(joinChat);
            setTimeout(() => { if (this.mode === "wss_host") this._publishFromHost(joinChat); }, 140);
          }
          if (msg.type === "join_hello") return;
        }

        if (msg.type === "client_ping") { const rpPing = this.remotePlayers.get(cid); if (rpPing) rpPing.lastSeen = performance.now(); return; }

        // Public-room anti-grief: block host-authoritative & control packets from clients
        const HOST_ONLY_TYPES = {
          env_control: 1, gp_clear: 1, welcome: 1, server_snapshot: 1, roster: 1,
          peer_left: 1, env_sync: 1, sleep_sync: 1, sleep_complete: 1,
          room_full: 1, room_locked: 1, kicked: 1, host_bye: 1,
          cryptid_sync: 1, ocean_cryptid_sync: 1, plakuchiy_sync: 1,
          mecha_sync: 1, fortress_sync: 1, hazard_sync: 1,
          npc_traffic_sync: 1, zolotoy_transit_sync: 1
        };
        if (HOST_ONLY_TYPES[msg.type]) {
          return;
        }
        if (msg.type === "chat_msg") {
          msg.system = false;
          msg.sender = entry.callsign || "DRIVER";
          msg.text = String(msg.text || "").slice(0, 240);
          if (!msg.text.trim()) return;
        }

        this._applyHostWorldState(msg);
        this._handleMessage(msg);
        if (_topic !== this.topicPeers) {
          this._publishFromHost(msg);
        }
      },
      onError: () => {
        handleHostFail();
      },
      onClose: (wasConn) => {
        if (!settled) {
          handleHostFail();
        } else if (wasConn && this.mode === "wss_host") {
          scheduleHostReconnect();
        }
      }
    }, hostLwt);

    const failTimer = setTimeout(() => {
      handleHostFail();
    }, 2500);

    mqtt.connect();
  }

  joinRoom(rawCode, callsign = null, isReconnect = false) {
    if (callsign) {
      this.callsign = callsign.slice(0, 20);
      localStorage.setItem("kk_callsign", this.callsign);
    }
    let code = String(rawCode || "").trim().toUpperCase();
    if (!code) { this.disconnect(); return; }
    if (/^[A-Z0-9]{4}$/.test(code)) code = "KK-" + code;

    if (this.isHost && this.mode === "wss_host" && this.roomCode === code) {
      if (this.cb.onStatus) this.cb.onStatus("ALREADY HOSTING: " + code + " (COPY)", true);
      return;
    }
    this.disconnect(isReconnect);
    this.roomCode = code;
    this.hostAddr = code;
    localStorage.setItem("kk_room_code", code);

    const hostIn = document.getElementById("lan-host-input");
    if (hostIn) hostIn.value = code;
    const smIn = document.getElementById("sm-host-input");
    if (smIn) smIn.value = code;

    // Pick exact broker encoded by room prefix (`KK-` -> HiveMQ, `K2-` -> EMQX, `K3-` -> Eclipse 443)
    const prefix = code.split("-")[0];
    const br = this._brokers.find((b) => b.prefix === prefix) || this._brokers[0];
    const myPeerId = `P-${this._randCode(6)}`;
    const clientId = `kk_c_${this._randCode(8)}`;

    if (this.cb.onStatus) this.cb.onStatus(`JOINING ${code} (${br.name})...`, false);
    console.log(`[ONLINE] Joining Room ${code} via ${br.name} (${br.url})...`);

    const topicToHost = `kk_oblast_v14/${code}/to_host`;
    const topicFromHost = `kk_oblast_v14/${code}/from_host`;
    const topicPeers = `kk_oblast_v14/${code}/p2p`;
    this.topicToHost = topicToHost;
    this.topicFromHost = topicFromHost;
    this.topicPeers = topicPeers;
    this.peerId = myPeerId;

    let handshakeOk = false;
    const clientLwt = {
      topic: topicToHost,
      payload: JSON.stringify({ type: "client_bye", peerId: myPeerId, callsign: this.callsign })
    };
    const mqtt = new KK._MiniMqttWss(br.url, clientId, {
      onConnect: () => {
        this.mqtt = mqtt;
        mqtt.subscribe(topicFromHost);
        mqtt.subscribe(topicPeers);
        console.log(`[ONLINE] Relay connected (${br.name})! Waiting for SUBACK on ${topicFromHost}...`);

        let helloStarted = false;
        let fallbackTimer = null;
        const startHelloLoop = () => {
          if (fallbackTimer) { clearTimeout(fallbackTimer); fallbackTimer = null; }
          if (helloStarted || handshakeOk) return;
          helloStarted = true;
          const sendHello = () => {
            if (mqtt.connected && !handshakeOk) {
              mqtt.publish(topicToHost, JSON.stringify({ type: "join_hello", peerId: myPeerId, callsign: this.callsign }));
            }
          };
          console.log(`[ONLINE] Subscribed! Sending join_hello for ${code}...`);
          sendHello();
          this._joinRetryTimer = setInterval(sendHello, 1600);
        };
        mqtt._startHelloLoop = startHelloLoop;
        // Fallback start if broker doesn't send SUBACK promptly
        fallbackTimer = setTimeout(startHelloLoop, 700);

        this._joinTimeout = setTimeout(() => {
          if (!handshakeOk) {
            console.log(`[ONLINE] Timed out waiting for Host of ${code} to reply.`);
            this.disconnect();
            if (this.cb.onStatus) this.cb.onStatus(`HOST OF ${code} NOT RESPONDING`, false);
            if (this.cb.onRoomRejected) this.cb.onRoomRejected("timeout", { roomCode: code });
          }
        }, 10000);
      },
      onSuback: () => {
        if (mqtt._startHelloLoop) mqtt._startHelloLoop();
      },
      onMessage: (_topic, text) => {
        let msg = null;
        try { msg = JSON.parse(text); } catch (e) { return; }
        if (!msg || !msg.type) return;
        // Filter directed packets (`welcome`, `server_snapshot`, `room_full`, `room_locked`, `kicked`) meant for another client
        if (msg._to && msg._to !== this.peerId) return;
        // Ignore our own echoed packets relayed back by Host
        if (msg.peerId && msg.peerId === this.peerId && msg.type !== "welcome" && msg.type !== "convoy_create" && msg.type !== "convoy_join" && msg.type !== "convoy_complete") {
          return;
        }

        if (_topic === topicFromHost) {
          this._lastHostRx = Date.now();
        }
        if (msg.type === "room_full") {
          const maxP = msg.maxPlayers || this.maxPlayers;
          this.disconnect();
          if (this.cb.onStatus) this.cb.onStatus(`ROOM ${code} FULL (${maxP}/${maxP}) — SOLO MODE`, false);
          if (this.cb.onRoomRejected) this.cb.onRoomRejected("full", msg);
          return;
        }
        if (msg.type === "room_locked") {
          this.disconnect();
          if (this.cb.onStatus) this.cb.onStatus(`ROOM ${code} LOCKED BY HOST — SOLO MODE`, false);
          if (this.cb.onRoomRejected) this.cb.onRoomRejected("locked", msg);
          return;
        }
        if (msg.type === "kicked") {
          this.disconnect();
          if (this.cb.onStatus) this.cb.onStatus("KICKED BY HOST — SOLO MODE", false);
          if (this.cb.onRoomRejected) this.cb.onRoomRejected("kicked", msg);
          return;
        }
        if (msg.type === "host_bye") {
          this.disconnect();
          if (this.cb.onStatus) this.cb.onStatus(`HOST CLOSED ${code} — SOLO MODE`, false);
          if (this.cb.onRoomRejected) this.cb.onRoomRejected("host_closed", msg);
          return;
        }

        if (msg.type === "welcome" && !handshakeOk) {
          handshakeOk = true;
          this._reconnectAttempts = 0;
          this._lastHostRx = Date.now();
          if (this._joinRetryTimer) { clearInterval(this._joinRetryTimer); this._joinRetryTimer = null; }
          if (this._joinTimeout) { clearTimeout(this._joinTimeout); this._joinTimeout = null; }
          this.mode = "wss_client";
          this.isHost = false;
          this._forceFullNext = true;
          this.sendAccum = 999;
          if (this.cb.onStatus) this.cb.onStatus("ONLINE: " + code, true);
          console.log(`[ONLINE] Joined Room ${code} successfully!`);
          this._clientPingTimer = setInterval(() => {
            if (this.mode !== "wss_client") return;
            if (this._lastHostRx > 0 && (Date.now() - this._lastHostRx) > 24000) {
              console.log(`[ONLINE] Host of ${code} timed out (>24s silent).`);
              this.disconnect();
              if (this.cb.onStatus) this.cb.onStatus(`HOST OF ${code} DISCONNECTED — SOLO MODE`, false);
              return;
            }
            if (this.mqtt && this.mqtt.connected) {
              this.mqtt.publish(this.topicToHost, JSON.stringify({ type: "client_ping", peerId: this.peerId, callsign: this.callsign }));
            }
          }, 5000);
        }

        this._handleMessage(msg);
      },
      onError: () => {
        if (!handshakeOk && this.cb.onStatus) {
          this.cb.onStatus(`RELAY ${br.name} BLOCKED / OFFLINE`, false);
        }
      },
      onClose: () => {
        if (this._joinRetryTimer) { clearInterval(this._joinRetryTimer); this._joinRetryTimer = null; }
        if (this._joinTimeout) { clearTimeout(this._joinTimeout); this._joinTimeout = null; }
        if (this._clientPingTimer) { clearInterval(this._clientPingTimer); this._clientPingTimer = null; }
        if (this.mode === "wss_client") {
          const savedCode = this.roomCode;
          if (savedCode && this._reconnectAttempts < 3) {
            const delayMs = 1500 * Math.pow(2, this._reconnectAttempts++);
            if (this.cb.onStatus) this.cb.onStatus(`RELAY BLIP — REJOINING ${savedCode} (${this._reconnectAttempts}/3)...`, false);
            this._reconnectTimer = setTimeout(() => {
              this.joinRoom(savedCode, this.callsign, true);
            }, delayMs);
            return;
          }
          this.mode = "offline";
          for (const [pid, rp] of this.remotePlayers.entries()) {
            if (this.cb.onPeerLeft) this.cb.onPeerLeft(pid, rp.callsign);
          }
          this.remotePlayers.clear();
          this.roster = [];
          if (this.cb.onRoster) this.cb.onRoster([], false);
          if (this.cb.onStatus) this.cb.onStatus("DISCONNECTED FROM RELAY (SOLO)", false);
        }
      }
    }, clientLwt);

    this.mqtt = mqtt;
    mqtt.connect();
  }

  connect(roomCode, callsign) {
    if (callsign) {
      this.callsign = callsign.slice(0, 20);
      localStorage.setItem("kk_callsign", this.callsign);
    }
    const clean = String(roomCode || "").trim();
    if (!clean || clean.includes(":") || clean.includes(".")) {
      if (this.cb.onStatus) this.cb.onStatus("SOLO MODE — CLICK HOST OR JOIN", false);
      return;
    }
    this.joinRoom(clean, this.callsign);
  }

  send(msg) {
    if (!msg || !msg.type || !this.mqtt || !this.mqtt.connected) return;
    const t = msg.type;
    const isVolatile = (
      t === "player_state" || t === "cryptid_sync" || t === "ocean_cryptid_sync" || t === "plakuchiy_sync" ||
      t === "mecha_sync" || t === "fortress_sync" || t === "hazard_sync" || t === "police_sync" || t === "skinwalker_sync" || t === "npc_traffic_sync" || t === "zolotoy_transit_sync"
    );
    if (this.mode === "wss_host" && this.hostPeers.size === 0 && isVolatile) return;

    const out = Object.assign({}, msg, { peerId: this.peerId });
    const isDirectP2P = (
      t === "player_state" || t === "weapon_fire" || t === "cannon_fire" ||
      t === "armor_hit_ack" || t === "plane_flare" || t === "police_sync" ||
      t === "skinwalker_sync" || t === "car_bump" || t === "lwr_ping" ||
      t === "cash_transfer" || t === "cash_ack" || t === "friend_notify"
    );

    const allowDrop = isVolatile && !msg._noDrop;
    if (out._noDrop !== undefined) delete out._noDrop;

    if (this.mode === "wss_host") {
      if (t === "join_hello" && out.callsign) {
        this.callsign = String(out.callsign).slice(0, 20);
        const rPkt = this._buildHostRosterPacket();
        this.roster = rPkt.peers;
        if (this.cb.onRoster) this.cb.onRoster(this.roster, true);
        this._publishFromHost(rPkt);
        return;
      }
      this._applyHostWorldState(out);
      if (isDirectP2P && this.topicPeers) {
        try { this.mqtt.publish(this.topicPeers, JSON.stringify(out), allowDrop); } catch (e) {}
      } else if (this.topicFromHost) {
        try { this.mqtt.publish(this.topicFromHost, JSON.stringify(out), allowDrop); } catch (e) {}
      }
      if (t === "convoy_create" || t === "convoy_join" || t === "convoy_complete") {
        this._handleMessage(out);
      }
    } else if (this.mode === "wss_client") {
      const targetTopic = (isDirectP2P && this.topicPeers) ? this.topicPeers : this.topicToHost;
      if (!targetTopic) return;
      try { this.mqtt.publish(targetTopic, JSON.stringify(out), allowDrop); } catch (e) {}
    }
  }

  _handleMessage(msg) {
    if (!msg || !msg.type) return;
    switch (msg.type) {
      case "welcome":
        this.peerId = msg.peerId; this.isHost = !!msg.isHost;
        if (msg.roomCode) this.roomCode = msg.roomCode;
        if (this.cb.onWelcome) this.cb.onWelcome(msg);
        break;
      case "server_snapshot":
        if (this.cb.onSnapshot) this.cb.onSnapshot(msg);
        if (Array.isArray(msg.players)) for (const p of msg.players) if (p.peerId && p.peerId !== this.peerId) this._upsertRemotePlayer(p);
        if (Array.isArray(msg.convoys)) { this.convoys = msg.convoys; if (this.cb.onConvoys) this.cb.onConvoys(this.convoys); }
        break;
      case "roster":
        this.roster = msg.peers || []; this.isHost = (msg.hostId === this.peerId);
        if (this.cb.onRoster) this.cb.onRoster(this.roster, this.isHost);
        break;
      case "player_state":
        if (msg.peerId && msg.peerId !== this.peerId) this._upsertRemotePlayer(msg);
        break;
      case "peer_left":
        if (msg.peerId && this.cb.onPeerLeft) this.cb.onPeerLeft(msg.peerId, msg.callsign);
        this.remotePlayers.delete(msg.peerId);
        break;
      case "env_sync":
      case "env_control":
        if (this.cb.onEnvSync) this.cb.onEnvSync(msg);
        break;
      case "sleep_sync":
        if (this.cb.onSleepSync) this.cb.onSleepSync(msg);
        break;
      case "sleep_complete":
        if (this.cb.onSleepComplete) this.cb.onSleepComplete(msg);
        break;
      case "plank_break":
        if (this.cb.onPlankBreak) this.cb.onPlankBreak(msg);
        break;
      case "bridge_repair":
        if (this.cb.onBridgeRepair) this.cb.onBridgeRepair(msg);
        break;
      case "tree_break":
        if (this.cb.onTreeBreak) this.cb.onTreeBreak(msg);
        break;
      case "cryptid_sync":
        if (this.cb.onCryptidSync) this.cb.onCryptidSync(msg);
        break;
      case "cryptid_counter":
        if (this.cb.onCryptidCounter) this.cb.onCryptidCounter(msg);
        break;
      case "ocean_cryptid_sync":
        if (this.cb.onOceanCryptidSync) this.cb.onOceanCryptidSync(msg);
        break;
      case "ocean_cryptid_hit":
        if (this.cb.onOceanCryptidHit) this.cb.onOceanCryptidHit(msg);
        break;
      case "plakuchiy_sync":
        if (this.cb.onPlakuchiySync) this.cb.onPlakuchiySync(msg);
        break;
      case "plakuchiy_hit":
        if (msg.peerId !== this.peerId && this.cb.onPlakuchiyHit) this.cb.onPlakuchiyHit(msg);
        break;
      case "pepel_bastion_gate":
        if (msg.peerId !== this.peerId && this.cb.onBastionGateToggle) this.cb.onBastionGateToggle(msg);
        break;
      case "house_event":
        if (msg.peerId !== this.peerId && this.cb.onHouseEvent) this.cb.onHouseEvent(msg);
        break;
      case "house_snapshot":
        if (msg.peerId !== this.peerId && this.cb.onHouseSnapshot) this.cb.onHouseSnapshot(msg);
        break;
      case "dj_party_sync":
        if (msg.peerId !== this.peerId && this.cb.onDjPartySync) this.cb.onDjPartySync(msg);
        break;
      case "mecha_sync":
        if (this.cb.onMechaSync) this.cb.onMechaSync(msg);
        break;
      case "fortress_sync":
        if (this.cb.onFortressSync) this.cb.onFortressSync(msg);
        break;
      case "fortress_hit":
        if (msg.peerId !== this.peerId && this.cb.onFortressHit) this.cb.onFortressHit(msg);
        break;
      case "fortress_claim":
        if (this.cb.onFortressClaim) this.cb.onFortressClaim(msg);
        break;
      case "datalink_paint":
        if (msg.peerId !== this.peerId && typeof window !== "undefined" && window.__GAME__ && window.__GAME__.datalink) {
          window.__GAME__.datalink.applyRemotePaint(msg, window.__GAME__);
        }
        break;
      case "armor_hit_ack":
        if (msg.targetPeerId === this.peerId && this.cb.onArmorHitAck) this.cb.onArmorHitAck(msg);
        break;
      case "vehicle_ram":
        if (msg.targetPeerId === this.peerId && this.cb.onVehicleRam) this.cb.onVehicleRam(msg);
        break;
      case "flare_throw":
        if (this.cb.onFlareThrow) this.cb.onFlareThrow(msg);
        break;
      case "hazard_sync":
        if (this.cb.onHazardSync) this.cb.onHazardSync(msg);
        break;
      case "hazard_event":
        if (this.cb.onHazardEvent) this.cb.onHazardEvent(msg);
        break;
      case "lwr_ping":
        if (msg.targetPeerId === this.peerId && this.cb.onLwrPing) this.cb.onLwrPing(msg);
        break;
      case "car_bump":
        if (msg.targetPeerId === this.peerId && this.cb.onCarBump) this.cb.onCarBump(msg);
        break;
      case "gp_record":
        if (this.cb.onGpRecord) this.cb.onGpRecord(msg);
        break;
      case "gp_clear":
        if (this.cb.onGpClear) this.cb.onGpClear(msg);
        break;
      case "fence_break":
        if (this.cb.onFenceBreak) this.cb.onFenceBreak(msg);
        break;
      case "coop_assist":
        if (msg.targetPeerId === this.peerId && this.cb.onCoopAssist) this.cb.onCoopAssist(msg);
        break;
      case "carrier_sync":
        if (msg.targetPeerId === this.peerId && this.cb.onCarrierSync) this.cb.onCarrierSync(msg);
        break;
      case "weapon_fire":
        if (this.cb.onWeaponFire) this.cb.onWeaponFire(msg);
        break;
      case "cannon_fire":
        if (this.cb.onCannonFire) this.cb.onCannonFire(msg);
        break;
      case "smoke_pop":
        if (this.cb.onSmokePop) this.cb.onSmokePop(msg);
        break;
      case "crater_add":
        if (this.cb.onCraterAdd) this.cb.onCraterAdd(msg);
        break;
      case "rocket_fire":
        if (this.cb.onRocketFire) this.cb.onRocketFire(msg);
        break;
      case "gas_explode":
        if (this.cb.onGasExplode) this.cb.onGasExplode(msg);
        break;
      case "plane_flare":
        if (msg.peerId !== this.peerId && this.cb.onPlaneFlare) this.cb.onPlaneFlare(msg);
        break;
      case "plane_crash":
        if (msg.peerId !== this.peerId && this.cb.onPlaneCrash) this.cb.onPlaneCrash(msg);
        break;
      case "police_sync":
        if (msg.peerId !== this.peerId && this.cb.onPoliceSync) this.cb.onPoliceSync(msg);
        break;
      case "police_hit":
        if (msg.ownerPeerId === this.peerId && this.cb.onPoliceHit) this.cb.onPoliceHit(msg);
        break;
      case "boat_fire":
        if (msg.peerId !== this.peerId && this.cb.onBoatFire) this.cb.onBoatFire(msg);
        break;
      case "boat_hit":
        if (msg.targetPeerId === this.peerId && this.cb.onBoatHit) this.cb.onBoatHit(msg);
        break;
      case "boat_detonate":
        if (msg.peerId !== this.peerId && this.cb.onBoatDetonate) this.cb.onBoatDetonate(msg);
        break;
      case "bounty_event":
        if (this.cb.onBountyEvent) this.cb.onBountyEvent(msg);
        break;
      case "heist_alert":
        if (msg.peerId !== this.peerId && this.cb.onHeistAlert) this.cb.onHeistAlert(msg);
        break;
      case "chat_msg":
        if (!msg.system && msg.peerId && msg.peerId === this.peerId) break;
        if (this.cb.onChat) this.cb.onChat(msg);
        break;
      case "winch_update":
        if (this.cb.onRemoteWinch) this.cb.onRemoteWinch(msg);
        break;
      case "winch_pull":
        if (msg.targetPeerId === this.peerId && this.cb.onWinchPull) this.cb.onWinchPull(msg);
        break;
      case "captain_slow_event":
        if (msg.peerId !== this.peerId && this.cb.onCaptainSlowEvent) this.cb.onCaptainSlowEvent(msg);
        break;
      case "fat_ape_event":
        if (msg.peerId !== this.peerId && this.cb.onFatApeEvent) this.cb.onFatApeEvent(msg);
        break;
      case "skinwalker_sync":
        if (msg.peerId !== this.peerId && this.cb.onSkinwalkerSync) this.cb.onSkinwalkerSync(msg);
        break;
      case "npc_traffic_sync":
        if (msg.peerId !== this.peerId && this.cb.onNpcTrafficSync) this.cb.onNpcTrafficSync(msg);
        break;
      case "zolotoy_transit_sync":
        if (msg.peerId !== this.peerId && this.cb.onZolotoyTransitSync) this.cb.onZolotoyTransitSync(msg);
        break;
      case "skinwalker_repel":
        if (msg.ownerPeerId === this.peerId && this.cb.onSkinwalkerRepel) this.cb.onSkinwalkerRepel(msg);
        break;
      case "cash_transfer": {
        const myCsL = String(this.callsign || "").trim().toLowerCase();
        const tgtCsL = String(msg.targetCallsign || "").trim().toLowerCase();
        const isForMe = (msg.targetPeerId === this.peerId) || (!!myCsL && !!tgtCsL && myCsL === tgtCsL && msg.peerId !== this.peerId);
        if (isForMe && this.cb.onCashTransfer) this.cb.onCashTransfer(msg);
        break;
      }
      case "cash_ack": {
        const myCsL = String(this.callsign || "").trim().toLowerCase();
        const tgtCsL = String(msg.targetCallsign || "").trim().toLowerCase();
        const isForMe = (msg.targetPeerId === this.peerId) || (!!myCsL && !!tgtCsL && myCsL === tgtCsL && msg.peerId !== this.peerId);
        if (isForMe && this.cb.onCashAck) this.cb.onCashAck(msg);
        break;
      }
      case "friend_notify":
        if (msg.targetPeerId === this.peerId && this.cb.onFriendNotify) this.cb.onFriendNotify(msg);
        break;
      case "convoy_create":
      case "convoy_join":
      case "convoy_complete":
        if (msg.convoy) {
          const idx = this.convoys.findIndex((c) => c.id === msg.convoy.id);
          if (idx >= 0) this.convoys[idx] = msg.convoy; else this.convoys.push(msg.convoy);
          if (this.cb.onConvoys) this.cb.onConvoys(this.convoys, msg);
        }
        break;
    }
  }

  _upsertRemotePlayer(pkt) {
    let entry = this.remotePlayers.get(pkt.peerId);
    if (!entry) {
      entry = {
        peerId: pkt.peerId, callsign: pkt.callsign || pkt.peerId,
        gx: pkt.x || 0, gy: pkt.y || 5, gz: pkt.z || 0, tx: pkt.x || 0, ty: pkt.y || 5, tz: pkt.z || 0,
        vx: pkt.vx || 0, vz: pkt.vz || 0, trailer: pkt.tr || null, trailerRig: null, boat: pkt.boat || null, boatMount: pkt.bm || null, plane: pkt.plane || null, profile: pkt.prof || null,
        qx: pkt.qx || 0, qy: pkt.qy || 0, qz: pkt.qz || 0, qw: pkt.qw || 1,
        tqx: pkt.qx || 0, tqy: pkt.qy || 0, tqz: pkt.qz || 0, tqw: pkt.qw || 1,
        _rxTime: performance.now(), _planeRxTime: pkt.plane ? performance.now() : 0,
        _predX: pkt.x || 0, _predY: pkt.y || 5, _predZ: pkt.z || 0,
        vehicleId: pkt.vid || "uaz452", paintColor: pkt.col || "#5b6d5b", paintFinish: pkt.pf || "gloss", rimStyle: pkt.rim || "", customPlate: pkt.pl || "", plateStyle: pkt.pls || "white", glassHp: typeof pkt.gl === "number" ? pkt.gl : 100,
        onFoot: !!pkt.foot, footX: pkt.fx || 0, footY: pkt.fy || 5, footZ: pkt.fz || 0, footYaw: pkt.fyaw || 0, rpFlags: pkt.rp || 0,
        charProfile: pkt.cp || null, _cpSig: pkt.cp ? JSON.stringify(pkt.cp) : "", _cpDirty: !!pkt.cp, eqWeapon: pkt.ew || null, footReloadFrac: pkt.fr || 0, footBoltFrac: pkt.fb || 0, footAiming: !!pkt.fa, footAimPitch: pkt.fp || 0, footEmote: pkt.em || null, parachuting: !!pkt.pa, chuteOpen: !!pkt.po, wantedStars: pkt.wst || 0, playerHp: pkt.php !== undefined ? pkt.php : 100, bounty: pkt.bnt || 0, playerDead: (pkt.rag === 1), isRagdoll: !!pkt.rag,
        wheelOffsets: pkt.wo || [], wheelSpins: pkt.ws || [], blownTires: pkt.bt || [], steerAngle: pkt.st || 0,
        headlights: !!pkt.hl, lightbar: !!pkt.lb, hasLightbar: !!pkt.ulb, headlightL: pkt.hll !== undefined ? pkt.hll : 100, headlightR: pkt.hlr !== undefined ? pkt.hlr : 100, engOn: pkt.eng !== undefined ? !!pkt.eng : true, rpm: pkt.rpm || 800, engineId: pkt.eid || null, throttle: pkt.thr || 0, hornActive: !!pkt.hrn, rwsYaw: pkt.rwsy !== undefined ? pkt.rwsy : (pkt.tyaw || 0), rwsPitch: pkt.rwsp || 0, gunPitch: pkt.gp || 0, autoBarrelHeat: pkt.abh || 0, wipersOn: !!pkt.wp, repairing: !!pkt.rep, hasBtrTurret: !!pkt.btur, turretYaw: pkt.tyaw || 0, carriedByPeerId: pkt.cbp || null, ridingWithPeerId: pkt.rwp || null, ridingPlanePeerId: pkt.rpp || null, braking: !!pkt.br,
        smokeLevel: pkt.smk || 0, trackL: pkt.tl !== undefined ? pkt.tl : 100, trackR: pkt.trh !== undefined ? pkt.trh : 100, turretPopX: pkt.tpx || 0, turretPopY: pkt.tpy || 0, turretPopZ: pkt.tpz || 0, turretPopPitch: pkt.tpp || 0, turretPopRoll: pkt.tpr || 0, cookoff: !!pkt.cof, burnedOut: !!pkt.brn, reloadFrac: pkt.rf || 0, dirtLevel: pkt.dirt || 0, snowLevel: pkt.snw || 0, backfireTimer: pkt.bf || 0, coolantTemp: pkt.etmp !== undefined ? pkt.etmp : 82, egtTemp: pkt.egt !== undefined ? pkt.egt : 320, barrelHeat: pkt.bh || 0,
        cargoCount: pkt.cc || 0, cargoType: pkt.ct || "standard",
        rideHeight: pkt.rh || 0, camberDeg: pkt.cb || 0, lastSeen: performance.now(), rig: null, avatar: null
      };
      this.remotePlayers.set(pkt.peerId, entry);
      if (this.cb.onRemoteSpawn) this.cb.onRemoteSpawn(entry);
    } else {
      const nowRx = performance.now();
      entry.callsign = pkt.callsign || entry.callsign;
      if (pkt.x !== undefined) {
        entry.tx = pkt.x; entry.ty = pkt.y; entry.tz = pkt.z;
        entry._predX = pkt.x; entry._predY = pkt.y; entry._predZ = pkt.z;
        entry.vx = pkt.vx || 0; entry.vz = pkt.vz || 0;
        entry._rxTime = nowRx;
      }
      if (pkt.tr !== undefined) entry.trailer = pkt.tr;
      if (pkt.boat !== undefined) entry.boat = pkt.boat;
      if (pkt.bm !== undefined) entry.boatMount = pkt.bm;
      if (pkt.plane !== undefined) {
        entry.plane = pkt.plane;
        if (pkt.plane) entry._planeRxTime = nowRx;
      }
      if (pkt.prof) entry.profile = pkt.prof;
      if (pkt.qw !== undefined) { entry.tqx = pkt.qx; entry.tqy = pkt.qy; entry.tqz = pkt.qz; entry.tqw = pkt.qw; }
      if ((pkt.vid && pkt.vid !== entry.vehicleId) || (pkt.rim !== undefined && pkt.rim !== entry.rimStyle)) {
        if (pkt.vid) entry.vehicleId = pkt.vid;
        if (pkt.col) entry.paintColor = pkt.col;
        if (pkt.rim !== undefined) entry.rimStyle = pkt.rim;
        if (this.cb.onRemoteVehicleChange) this.cb.onRemoteVehicleChange(entry);
      }
      if (typeof pkt.gl === "number") entry.glassHp = pkt.gl;
      if (pkt.col) entry.paintColor = pkt.col;
      if (pkt.pf) entry.paintFinish = pkt.pf;
      if (pkt.pl !== undefined) entry.customPlate = pkt.pl || "";
      if (pkt.pls) entry.plateStyle = pkt.pls;
      entry.onFoot = !!pkt.foot;
      if (pkt.fx !== undefined) { entry.footX = pkt.fx; entry.footY = pkt.fy; entry.footZ = pkt.fz; entry.footYaw = pkt.fyaw || 0; }
      else if (pkt.x !== undefined && !entry.onFoot) { entry.footX = pkt.x; entry.footY = pkt.y; entry.footZ = pkt.z; }
      entry.rpFlags = pkt.rp || 0;
      if (pkt.cp) {
        const cpSig = JSON.stringify(pkt.cp);
        if (cpSig !== entry._cpSig) {
          entry._cpSig = cpSig;
          entry.charProfile = pkt.cp;
          entry._cpDirty = true;
        }
      }
      entry.eqWeapon = pkt.ew || null;
      entry.footReloadFrac = pkt.fr || 0;
      entry.footBoltFrac = pkt.fb || 0;
      entry.footAiming = !!pkt.fa;
      entry.footAimPitch = pkt.fp || 0;
      entry.footEmote = pkt.em || null;
      entry.parachuting = !!pkt.pa;
      entry.chuteOpen = !!pkt.po;
      if (pkt.wst !== undefined) entry.wantedStars = pkt.wst;
      if (pkt.php !== undefined) entry.playerHp = pkt.php;
      if (pkt.bnt !== undefined) entry.bounty = pkt.bnt;
      entry.playerDead = (pkt.rag === 1);
      entry.isRagdoll = !!pkt.rag;
      entry.inTutorial = !!pkt.tut;
      if (pkt.wo) entry.wheelOffsets = pkt.wo;
      if (pkt.ws) entry.wheelSpins = pkt.ws;
      if (pkt.bt) entry.blownTires = pkt.bt;
      if (pkt.st !== undefined) entry.steerAngle = pkt.st;
      const hasDriveBlock = (pkt.eng !== undefined);
      if (pkt.hl !== undefined) entry.headlights = !!pkt.hl;
      if (hasDriveBlock) entry.lightbar = !!pkt.lb;
      else if (pkt.lb !== undefined) entry.lightbar = !!pkt.lb;
      if (pkt.ulb !== undefined) entry.hasLightbar = !!pkt.ulb;
      if (pkt.hll !== undefined) entry.headlightL = pkt.hll;
      if (pkt.hlr !== undefined) entry.headlightR = pkt.hlr;
      if (pkt.eng !== undefined) entry.engOn = !!pkt.eng;
      if (pkt.rpm !== undefined) entry.rpm = pkt.rpm;
      if (pkt.eid) entry.engineId = pkt.eid;
      if (pkt.thr !== undefined) entry.throttle = pkt.thr;
      entry.hornActive = !!pkt.hrn;
      if (pkt.rwsy !== undefined) entry.rwsYaw = pkt.rwsy; else if (pkt.tyaw !== undefined) entry.rwsYaw = pkt.tyaw;
      if (pkt.rwsp !== undefined) entry.rwsPitch = pkt.rwsp;
      if (pkt.gp !== undefined) entry.gunPitch = pkt.gp;
      if (hasDriveBlock) entry.autoBarrelHeat = pkt.abh || 0;
      else if (pkt.abh !== undefined) entry.autoBarrelHeat = pkt.abh;
      entry.wipersOn = !!pkt.wp; entry.repairing = !!pkt.rep;
      if (pkt.btur !== undefined) entry.hasBtrTurret = !!pkt.btur;
      if (pkt.tyaw !== undefined) entry.turretYaw = pkt.tyaw;
      entry.carriedByPeerId = pkt.cbp || null;
      entry.ridingWithPeerId = pkt.rwp || null;
      entry.ridingPlanePeerId = pkt.rpp || null;
      entry.braking = !!pkt.br;
      if (hasDriveBlock) entry.smokeLevel = pkt.smk || 0;
      else if (pkt.smk !== undefined) entry.smokeLevel = pkt.smk;
      if (pkt.tl !== undefined) entry.trackL = pkt.tl;
      if (pkt.trh !== undefined) entry.trackR = pkt.trh;
      entry.turretPopX = pkt.tpx || 0; entry.turretPopY = pkt.tpy || 0; entry.turretPopZ = pkt.tpz || 0; entry.turretPopPitch = pkt.tpp || 0; entry.turretPopRoll = pkt.tpr || 0;
      entry.cookoff = !!pkt.cof;
      if (hasDriveBlock) entry.burnedOut = !!pkt.brn;
      else if (pkt.brn !== undefined) entry.burnedOut = !!pkt.brn;
      entry.reloadFrac = pkt.rf || 0;
      if (pkt.dirt !== undefined) entry.dirtLevel = pkt.dirt;
      if (pkt.snw !== undefined) entry.snowLevel = pkt.snw;
      entry.backfireTimer = pkt.bf || 0;
      if (pkt.etmp !== undefined) entry.coolantTemp = pkt.etmp;
      if (pkt.egt !== undefined) entry.egtTemp = pkt.egt;
      if (hasDriveBlock) entry.barrelHeat = pkt.bh || 0;
      else if (pkt.bh !== undefined) entry.barrelHeat = pkt.bh;
      if (pkt.cc !== undefined) entry.cargoCount = pkt.cc;
      if (pkt.ct !== undefined) entry.cargoType = pkt.ct;
      if (pkt.rh !== undefined) entry.rideHeight = pkt.rh;
      if (pkt.cb !== undefined) entry.camberDeg = pkt.cb;
      entry.lastSeen = nowRx;
    }
  }

  sendCarBump(targetPeerId, vx = 0, vy = 4, vz = 0, torque = 2.0, ragdoll = false, reason = "") {
    if (!targetPeerId || this.mode === "offline") return;
    this.send({
      type: "car_bump",
      targetPeerId,
      vx: +(Number(vx) || 0).toFixed(2),
      vy: +(Number(vy) || 0).toFixed(2),
      vz: +(Number(vz) || 0).toFixed(2),
      torque: +(Number(torque) || 0).toFixed(2),
      rag: ragdoll ? 1 : 0,
      rsn: reason || undefined,
      callsign: this.callsign || "DRIVER"
    });
  }

  broadcastPlayerState(dt, vehicle, playerFoot, onFoot, trailer, wipersOn = false, repairing = false, turretYaw = 0, carriedByPeerId = null, force = false, barrelHeat = 0, rwsYaw = 0, rwsPitch = 0, gunPitch = 0, autoBarrelHeat = 0, activeBoat = null, boatMount = null, combatSync = null, activePlane = null, profileSummary = null) {
    if (this.mode === "offline") return;
    if (this.mode === "wss_host" && this.hostPeers.size === 0) return;

    const vSpdSq = vehicle ? (vehicle.vel.x * vehicle.vel.x + vehicle.vel.z * vehicle.vel.z) : 0;
    const isMovingCar = vSpdSq > 0.25;
    const isFast = !!activePlane || vSpdSq > 140 || !!(combatSync && (combatSync.footAiming || combatSync.parachuting));
    const isActive = isFast || isMovingCar || !!activeBoat || onFoot;
    const minInterval = isFast ? 0.066 : (isActive ? 0.11 : 0.32);

    this.sendAccum += dt;
    if (!force && this.sendAccum < minInterval) return;
    this.sendAccum = 0;

    const forcedNext = !!this._forceFullNext;
    if (forcedNext) this._forceFullNext = false;
    this._profTick = ((this._profTick || 0) + 1) % 35;
    const includeFull = force || forcedNext || this._profTick === 1;
    const includeProf = includeFull && !!profileSummary;

    const pkt = { type: "player_state" };
    if (includeFull) pkt._noDrop = true;
    if (includeFull) {
      pkt.callsign = this.callsign;
      pkt.vid = vehicle.vState.vehicleId;
      pkt.col = vehicle.vState.paintColor;
      if (vehicle.vState.paintFinish) pkt.pf = vehicle.vState.paintFinish;
      if (vehicle.vState.rimStyle) pkt.rim = vehicle.vState.rimStyle;
      if (vehicle.vState.customPlate) pkt.pl = vehicle.vState.customPlate;
      if (vehicle.vState.plateStyle && vehicle.vState.plateStyle !== "white") pkt.pls = vehicle.vState.plateStyle;
      pkt.eid = vehicle.vState.engineId;
      pkt.gl = vehicle.vState.health.glass !== undefined ? Math.round(vehicle.vState.health.glass) : 100;
      pkt.hll = Math.round(vehicle.vState.health.headlightL ?? 100);
      pkt.hlr = Math.round(vehicle.vState.health.headlightR ?? 100);
      pkt.ulb = vehicle.vState.upgrades.ledLightbar ? 1 : 0;
      pkt.btur = (vehicle.vState.vehicleId === "komodo_turret" || vehicle.vState.vehicleId === "komodo_std" || vehicle.vState.upgrades.btrTurret) ? 1 : 0;
      pkt.rh = +vehicle.vState.tuning.rideHeight.toFixed(2);
      pkt.cb = +vehicle.vState.tuning.camberDeg.toFixed(1);
      pkt.tl = Math.round(vehicle.vState.health.trackL !== undefined ? vehicle.vState.health.trackL : 100);
      pkt.trh = Math.round(vehicle.vState.health.trackR !== undefined ? vehicle.vState.health.trackR : 100);
      pkt.dirt = +(vehicle.vState.dirtLevel || 0).toFixed(2);
      pkt.snw = +(vehicle.vState.snowLevel || 0).toFixed(2);
      pkt.cc = vehicle.cargoCount;
      pkt.ct = vehicle.cargoType;
      pkt.bt = (vehicle.vState.blownTires || []).map((b) => (b ? 1 : 0));
      pkt.wst = combatSync?.wantedStars || 0;
      pkt.bnt = combatSync?.bounty || 0;
      if (includeProf) {
        pkt.prof = profileSummary;
        if (combatSync?.charProfile) pkt.cp = combatSync.charProfile;
      }
    } else {
      const sig = `${vehicle.vState.vehicleId}|${vehicle.vState.paintColor}|${vehicle.vState.paintFinish || "gloss"}|${vehicle.vState.rimStyle || ""}|${vehicle.vState.customPlate || ""}|${vehicle.vState.plateStyle || "white"}`;
      if (sig !== this._lastStaticSig) {
        this._lastStaticSig = sig;
        pkt.vid = vehicle.vState.vehicleId;
        pkt.col = vehicle.vState.paintColor;
        pkt.pf = vehicle.vState.paintFinish || "gloss";
        pkt.rim = vehicle.vState.rimStyle || "";
        pkt.pl = vehicle.vState.customPlate || "";
        pkt.pls = vehicle.vState.plateStyle || "white";
      }
    }

    if (activePlane) {
      this._hadPlane = true;
      pkt.plane = {
        id: activePlane.id,
        x: +activePlane.gx.toFixed(2), y: +activePlane.gy.toFixed(2), z: +activePlane.gz.toFixed(2),
        vx: +activePlane.vx.toFixed(2), vy: +activePlane.vy.toFixed(2), vz: +activePlane.vz.toFixed(2),
        qx: +(activePlane.quat ? activePlane.quat.x : 0).toFixed(4),
        qy: +(activePlane.quat ? activePlane.quat.y : 0).toFixed(4),
        qz: +(activePlane.quat ? activePlane.quat.z : 0).toFixed(4),
        qw: +(activePlane.quat ? activePlane.quat.w : 1).toFixed(4),
        yaw: +activePlane.yaw.toFixed(2), p: +activePlane.pitch.toFixed(2), r: +activePlane.roll.toFixed(2),
        thr: +(activePlane.throttle || 0).toFixed(2),
        l: activePlane.lightsOn ? 1 : 0, g: activePlane.gearDown ? 1 : 0,
        sm: activePlane.smokeOn ? 1 : 0, sc: activePlane.smokeColorId || "cyan",
        ab: activePlane.airbraking ? 1 : 0, vt: activePlane.vtolMode ? 1 : 0,
        cr: +(activePlane._lastCtrlRoll || 0).toFixed(2),
        cp: +(activePlane._lastCtrlPitch || 0).toFixed(2),
        cy: +(activePlane._lastCtrlYaw || 0).toFixed(2)
      };
    } else if (this._hadPlane || includeFull) {
      if (this._hadPlane) pkt._noDrop = true;
      this._hadPlane = false;
      pkt.plane = null;
    }

    if (activeBoat) {
      this._hadBoat = true;
      const repMain = activeBoat.deckGuns && activeBoat.deckGuns.find((g) => g.isMain && g.yawPiv);
      pkt.boat = {
        id: activeBoat.id, x: +activeBoat.gx.toFixed(1), y: +activeBoat.gy.toFixed(2), z: +activeBoat.gz.toFixed(1),
        vx: +activeBoat.vx.toFixed(2), vz: +activeBoat.vz.toFixed(2),
        yaw: +activeBoat.yaw.toFixed(2), pt: +(activeBoat.pitch || 0).toFixed(3), rl: +(activeBoat.roll || 0).toFixed(3),
        spd: +activeBoat.speedKmh.toFixed(1), anc: activeBoat.anchored ? 1 : 0, lock: activeBoat.deckLocked ? 1 : 0,
        nav: activeBoat.navLightsOn ? 1 : 0, spot: activeBoat.spotLightOn ? 1 : 0,
        hp: Math.round(activeBoat.hp !== undefined ? activeBoat.hp : (activeBoat.maxHp || 1000)),
        mhp: Math.round(activeBoat.maxHp || (activeBoat.spec && activeBoat.spec.maxHp) || 1000),
        fl: +(activeBoat.floodLevel || 0).toFixed(2), fr: +(activeBoat.fireLevel || 0).toFixed(2),
        snk: activeBoat.sinking ? 1 : 0, sk: activeBoat.sunk ? 1 : 0,
        ty: repMain ? +repMain.yawPiv.rotation.y.toFixed(2) : 0
      };
    } else if (this._hadBoat || includeFull) {
      if (this._hadBoat) pkt._noDrop = true;
      this._hadBoat = false;
      pkt.boat = null;
    }

    if (boatMount) { this._hadBm = true; pkt.bm = boatMount; }
    else if (this._hadBm || includeFull) { this._hadBm = false; pkt.bm = null; }

    if (trailer) {
      this._hadTrailer = true;
      pkt.tr = { id: trailer.trailerId, x: +trailer.pos.x.toFixed(2), y: +trailer.pos.y.toFixed(2), z: +trailer.pos.z.toFixed(2), yaw: +trailer.yaw.toFixed(2), p: +trailer.pitch.toFixed(2), r: +trailer.roll.toFixed(2), cc: trailer.cargoCount, ct: trailer.cargoType, car: (trailer.carriedCar && !trailer.carriedCar.peerId) ? { vid: trailer.carriedCar.vid, col: trailer.carriedCar.col, isT72Relic: !!trailer.carriedCar.isT72Relic, isBm21Relic: !!trailer.carriedCar.isBm21Relic, isShilkaRelic: !!trailer.carriedCar.isShilkaRelic } : null };
    } else if (this._hadTrailer || includeFull) {
      this._hadTrailer = false;
      pkt.tr = null;
    }

    if (!activePlane || includeFull) {
      pkt.x = +vehicle.pos.x.toFixed(2);
      pkt.y = +vehicle.pos.y.toFixed(2);
      pkt.z = +vehicle.pos.z.toFixed(2);
      pkt.vx = +vehicle.vel.x.toFixed(2);
      pkt.vz = +vehicle.vel.z.toFixed(2);
      pkt.qx = +vehicle.quat.x.toFixed(3);
      pkt.qy = +vehicle.quat.y.toFixed(3);
      pkt.qz = +vehicle.quat.z.toFixed(3);
      pkt.qw = +vehicle.quat.w.toFixed(3);
      if (!onFoot || includeFull) {
        pkt.wo = vehicle.wheels.map((w) => +w.visualOffsetY.toFixed(2));
        pkt.ws = vehicle.wheels.map((w) => +w.spinAngle.toFixed(2));
        pkt.st = +vehicle.steerAngle.toFixed(2);
        pkt.eng = vehicle.engineRunning ? 1 : 0;
        pkt.rpm = Math.round(vehicle.rpm || 0);
        pkt.thr = +(vehicle.throttle || 0).toFixed(2);
        pkt.hl = vehicle.headlights ? 1 : 0;
        if (vehicle.lightbar) pkt.lb = 1;
        if (vehicle.hornActive) pkt.hrn = 1;
        if (wipersOn) pkt.wp = 1;
        if (vehicle.braking) pkt.br = 1;
        if (turretYaw) pkt.tyaw = +turretYaw.toFixed(2);
        if (gunPitch) pkt.gp = +gunPitch.toFixed(3);
        if (rwsYaw) pkt.rwsy = +rwsYaw.toFixed(2);
        if (rwsPitch) pkt.rwsp = +rwsPitch.toFixed(2);
        if (barrelHeat > 0.05) pkt.bh = +barrelHeat.toFixed(2);
        if (autoBarrelHeat > 0.05) pkt.abh = +autoBarrelHeat.toFixed(2);
        if (vehicle.backfireTimer > 0) pkt.bf = 1;
        const engHp = KK.getEngineOverallHealth(vehicle.vState);
        const smoke = vehicle.vState.burnedOut ? 1.0 : Math.max(0, (vehicle.coolantTemp - 112) / 18, vehicle.engineRunning ? ((38 - engHp) / 38) : 0);
        if (smoke > 0.1) pkt.smk = +smoke.toFixed(2);
        if (vehicle.vState.burnedOut) pkt.brn = 1;
      }
    }

    if (onFoot) {
      pkt.foot = 1;
      pkt.fx = +playerFoot.x.toFixed(2);
      pkt.fy = +playerFoot.y.toFixed(2);
      pkt.fz = +playerFoot.z.toFixed(2);
      pkt.fyaw = +playerFoot.yaw.toFixed(2);
      if (combatSync) {
        if (combatSync.eqWeapon) pkt.ew = combatSync.eqWeapon;
        if (combatSync.footReloadFrac > 0) pkt.fr = +combatSync.footReloadFrac.toFixed(2);
        if (combatSync.footBoltFrac > 0) pkt.fb = +combatSync.footBoltFrac.toFixed(2);
        if (combatSync.footAiming) pkt.fa = 1;
        if (combatSync.footAimPitch) pkt.fp = +combatSync.footAimPitch.toFixed(2);
        if (combatSync.footEmote) pkt.em = combatSync.footEmote;
        if (combatSync.parachuting) pkt.pa = 1;
        if (combatSync.chuteOpen) pkt.po = 1;
        if (combatSync.playerDead) pkt.rag = 1;
        else if (combatSync.knockRagdoll) pkt.rag = 2;
        if (combatSync.playerHp !== undefined) pkt.php = Math.round(combatSync.playerHp);
        const rpBits =
          (combatSync.isSitting ? 1 : 0) |
          (combatSync.isSleeping ? 2 : 0) |
          (combatSync.isCooking ? 4 : 0) |
          (combatSync.isJumping ? 8 : 0) |
          (combatSync.footCrouch ? 16 : 0) |
          (combatSync.lazyTube ? 32 : 0);
        if (rpBits) pkt.rp = rpBits;
      }
    }
    if (repairing) pkt.rep = 1;
    if (carriedByPeerId) pkt.cbp = carriedByPeerId;
    if (combatSync?.ridingWithPeerId) pkt.rwp = combatSync.ridingWithPeerId;
    if (combatSync?.ridingPlanePeerId) pkt.rpp = combatSync.ridingPlanePeerId;
    if (combatSync?.cookoff) pkt.cof = 1;
    if (combatSync?.inTutorial) pkt.tut = 1;
    if (combatSync?.reloadFrac > 0) pkt.rf = +combatSync.reloadFrac.toFixed(2);
    if (combatSync && (combatSync.turretPopY || combatSync.turretPopX || combatSync.turretPopZ || combatSync.turretPopPitch || combatSync.turretPopRoll)) {
      pkt.tpx = +(combatSync.turretPopX || 0).toFixed(2);
      pkt.tpy = +(combatSync.turretPopY || 0).toFixed(2);
      pkt.tpz = +(combatSync.turretPopZ || 0).toFixed(2);
      pkt.tpp = +(combatSync.turretPopPitch || 0).toFixed(2);
      pkt.tpr = +(combatSync.turretPopRoll || 0).toFixed(2);
    }

    this.send(pkt);
  }

  sendPlakuchiySync(data) {
    if (!this.connected || !this.isHost || !data) return;
    this.send({ type: "plakuchiy_sync", data });
  }

  sendPlakuchiyHit(dmg, hitPos) {
    if (!this.connected || !dmg) return;
    this.send({
      type: "plakuchiy_hit",
      dmg: Math.round(dmg),
      hitPos: hitPos ? { x: +(hitPos.x || 0).toFixed(1), y: +(hitPos.y || 0).toFixed(1), z: +(hitPos.z || 0).toFixed(1) } : null
    });
  }

  sendBastionGateToggle(bastionId, gateOpen) {
    if (!this.connected || !bastionId) return;
    this.send({ type: "pepel_bastion_gate", bastionId, gateOpen: !!gateOpen });
  }

  sendHouseEvent(plotId, action, data = null) {
    if (!this.connected || this.mode === "offline") return;
    this.send({ type: "house_event", plotId, action, data, _noDrop: true });
  }

  sendHouseSnapshot(plots, beachParty = null) {
    if (!this.connected || this.mode === "offline") return;
    this.send({ type: "house_snapshot", plots, beachParty, _noDrop: true });
  }

  sendDjPartySync(state) {
    if (!this.connected || this.mode === "offline" || !state) return;
    this.send({ type: "dj_party_sync", state, _noDrop: true });
  }
};

// ============================================================================
// LIVE PUBLIC SERVER BROWSER (Interim MQTT Retained Discovery — Max 10 Players)
// Shared by both the in-game Start Menu SERVERS tab and standalone servers.html
// ============================================================================
KK.PublicServerBrowser = class PublicServerBrowser {
  constructor(onUpdate) {
    this.onUpdate = typeof onUpdate === "function" ? onUpdate : null;
    this.rooms = new Map(); // roomCode -> sanitized room object
    this._clients = [];
    this._brokerStates = new Map(); // broker.name -> "connecting" | "online" | "offline"
    this._pruneTimer = null;
    this._connectTimers = [];
    this._running = false;
    this._staleMs = 90000;
  }

  _randId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  _isFresh(room, now) {
    if (!room) return false;
    const rxAge = now - (room._rxAt || 0);
    if (rxAge > this._staleMs) return false;
    if (typeof room.ts === "number" && room.ts > 0) {
      const tsAge = now - room.ts;
      // Allow up to 5 min future clock skew; reject anything older than _staleMs
      if (tsAge > this._staleMs || tsAge < -300000) return false;
    }
    return true;
  }

  getRooms() {
    const now = Date.now();
    const list = [];
    for (const [code, room] of this.rooms.entries()) {
      if (this._isFresh(room, now)) {
        list.push(room);
      } else {
        this.rooms.delete(code);
      }
    }
    // Sort: open rooms with players first, then open empty, then full/locked, newest first
    list.sort((a, b) => {
      const aJoinable = !a.locked && a.players < a.max ? 1 : 0;
      const bJoinable = !b.locked && b.players < b.max ? 1 : 0;
      if (bJoinable !== aJoinable) return bJoinable - aJoinable;
      if (b.players !== a.players) return b.players - a.players;
      return (b.ts || 0) - (a.ts || 0);
    });
    return list;
  }

  getStatus() {
    let online = 0;
    let connecting = 0;
    for (const st of this._brokerStates.values()) {
      if (st === "online") online++;
      else if (st === "connecting") connecting++;
    }
    return {
      running: this._running,
      onlineBrokers: online,
      connectingBrokers: connecting,
      totalBrokers: KK.WSS_BROKERS.length
    };
  }

  _emit() {
    if (this.onUpdate) {
      try { this.onUpdate(this.getRooms(), this.getStatus()); } catch (e) {}
    }
  }

  start() {
    if (this._running) {
      this._emit();
      return;
    }
    this._running = true;
    this._clients = [];
    this._brokerStates.clear();

    const prefix = KK.PUBLIC_ROOMS_TOPIC_PREFIX;
    this._connectTimers = [];
    for (const br of KK.WSS_BROKERS) {
      this._brokerStates.set(br.name, "connecting");
      const cid = `kk_b_${this._randId()}`;
      let connTimer = null;
      const client = new KK._MiniMqttWss(br.url, cid, {
        onConnect: () => {
          if (connTimer) { clearTimeout(connTimer); connTimer = null; }
          if (!this._running) { client.close(); return; }
          this._brokerStates.set(br.name, "online");
          client.subscribe(prefix + "+");
          this._emit();
        },
        onMessage: (topic, text) => {
          if (!this._running || !topic || !topic.startsWith(prefix)) return;
          const topicCode = topic.slice(prefix.length).trim().toUpperCase();
          if (!/^[A-Z0-9]{2}-[A-Z0-9]{4}$/.test(topicCode)) return;
          if (!text || !text.trim()) {
            if (this.rooms.delete(topicCode)) this._emit();
            return;
          }
          let data = null;
          try { data = JSON.parse(text); } catch (e) { return; }
          if (!data || typeof data !== "object") return;
          const code = String(data.code || topicCode).trim().toUpperCase();
          if (code !== topicCode) return;
          const maxP = Math.max(2, Math.min(10, Math.round(Number(data.max) || 10)));
          const players = Math.max(1, Math.min(maxP, Math.round(Number(data.players) || 1)));
          const room = {
            code,
            name: String(data.name || `${data.host || "Comrade"}'s Oblast`).trim().slice(0, 32) || `${code} World`,
            host: String(data.host || "HOST").trim().slice(0, 20) || "HOST",
            players,
            max: maxP,
            locked: !!data.locked,
            weather: String(data.weather || "clear").slice(0, 14).toLowerCase(),
            time: (typeof data.time === "number" && !isNaN(data.time)) ? ((data.time % 24) + 24) % 24 : 8.5,
            ver: String(data.ver || "").slice(0, 14),
            ts: Number(data.ts) || Date.now(),
            broker: br.name,
            _rxAt: Date.now()
          };
          if (this._isFresh(room, Date.now())) {
            this.rooms.set(code, room);
            this._emit();
          } else if (this.rooms.delete(code)) {
            this._emit();
          }
        },
        onError: () => {
          if (connTimer) { clearTimeout(connTimer); connTimer = null; }
          if (!this._running) return;
          this._brokerStates.set(br.name, "offline");
          this._emit();
        },
        onClose: () => {
          if (connTimer) { clearTimeout(connTimer); connTimer = null; }
          if (!this._running) return;
          this._brokerStates.set(br.name, "offline");
          this._emit();
        }
      });
      connTimer = setTimeout(() => {
        if (this._running && this._brokerStates.get(br.name) === "connecting") {
          this._brokerStates.set(br.name, "offline");
          try { client.close(); } catch (e) {}
          this._emit();
        }
      }, 6000);
      this._connectTimers.push(connTimer);
      this._clients.push(client);
      client.connect();
    }

    this._pruneTimer = setInterval(() => {
      if (!this._running) return;
      this._emit();
    }, 5000);
    this._emit();
  }

  refresh() {
    this.stop();
    this.rooms.clear();
    this.start();
  }

  stop() {
    this._running = false;
    if (this._pruneTimer) { clearInterval(this._pruneTimer); this._pruneTimer = null; }
    for (const t of this._connectTimers) clearTimeout(t);
    this._connectTimers = [];
    for (const c of this._clients) {
      try { c.close(); } catch (e) {}
    }
    this._clients = [];
    this._brokerStates.clear();
  }
};

