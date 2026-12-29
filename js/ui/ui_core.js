// ============================================================================
// js/ui/ui_core.js — UIManager Core, Button Bindings, Modals, Toasts, Chat & Online Roster
// ============================================================================
window.KK = window.KK || {};

KK.UIManager = class UIManager {
  constructor(game) {
    this.game = game;
    this.activeModal = null;
    this.garageTab = "fleet"; // fleet | blueprint | tuning
    this.selectedBrand = null; // null = Brand Logos Grid | "owned" | "all" | manufacturerId
    this.bpFilter = "all"; // all | engine | transmission | suspension | addons
    this.selectedModuleId = "pistons";
    this.envTab = "controls"; // controls | graphics | audio | world | tools | ranks | guide
    this.envSearch = "";
    this.kbFilterCat = "active";
    this.kbSearch = "";
    this.availableContracts = [];
    this.toastTimeout = null;
    this._hudCache = {};
    this._hudLastVal = {};
    this._tmpFwd = new THREE.Vector3();
    this._lanExpanded = false;
    this._lanUserCollapsedOnline = false;
    this._lanLastOnline = false;
    this._quickHelpOpen = false;
    this._chatExpanded = true;
    this._chatChannel = "all"; // all | radio | log
    this._chatEntries = [];
    this._chatUnread = { radio: 0, log: 0 };
    this._loadHudPrefs();
    this._bindButtons();
    this.mapCtrl = KK.MapController ? new KK.MapController(game, this) : null;
    this.generateContracts();
  }

  _loadHudPrefs() {
    this.hudDensity = "full";
    this.hudScale = 1.0;
    this.hudOpacity = 1.0;
    try {
      const raw = localStorage.getItem("kk_hud_prefs_v1");
      if (raw) {
        const p = JSON.parse(raw);
        if (p && ["full", "minimal", "clean"].includes(p.density)) this.hudDensity = p.density;
        if (p && typeof p.scale === "number") this.hudScale = Math.max(0.85, Math.min(1.15, p.scale));
        if (p && typeof p.opacity === "number") this.hudOpacity = Math.max(0.55, Math.min(1.0, p.opacity));
      }
    } catch (_) {}
    this.applyHudPrefs();
  }

  _saveHudPrefs() {
    try {
      localStorage.setItem("kk_hud_prefs_v1", JSON.stringify({
        density: this.hudDensity,
        scale: this.hudScale,
        opacity: this.hudOpacity
      }));
    } catch (_) {}
  }

  applyHudPrefs() {
    document.body.classList.toggle("hud-minimal", this.hudDensity === "minimal");
    document.body.classList.toggle("hud-clean", this.hudDensity === "clean");
    document.documentElement.style.setProperty("--kk-hud-scale", String(this.hudScale));
    document.documentElement.style.setProperty("--kk-hud-opacity", String(this.hudOpacity));
    const lbl = document.getElementById("qbtn-hud-lbl");
    if (lbl) lbl.textContent = this.hudDensity.toUpperCase();
  }

  cycleHudDensity() {
    const order = ["full", "minimal", "clean"];
    const next = order[(order.indexOf(this.hudDensity) + 1) % order.length];
    this.hudDensity = next;
    this.applyHudPrefs();
    this._saveHudPrefs();
    this.toast(`HUD Density: ${next.toUpperCase()}`);
  }

  setHudScale(val) {
    this.hudScale = Math.max(0.85, Math.min(1.15, parseFloat(val) || 1.0));
    this.applyHudPrefs();
    this._saveHudPrefs();
  }

  setHudOpacity(val) {
    this.hudOpacity = Math.max(0.55, Math.min(1.0, parseFloat(val) || 1.0));
    this.applyHudPrefs();
    this._saveHudPrefs();
  }

  toggleChatPanel(forceOpen) {
    const next = typeof forceOpen === "boolean" ? forceOpen : !this._chatExpanded;
    this._chatExpanded = next;
    const box = this._getEl("chat-box");
    if (box) box.classList.toggle("chat-collapsed", !next);
    const lbl = this._getEl("chat-toggle-lbl");
    if (lbl) lbl.textContent = next ? "RADIO ▾" : "RADIO [ENTER]";
    if (next) {
      if (this._chatChannel === "all") {
        this._chatUnread.radio = 0;
        this._chatUnread.log = 0;
      } else if (this._chatUnread[this._chatChannel] !== undefined) {
        this._chatUnread[this._chatChannel] = 0;
      }
      this._updateChatBadges();
      this._renderChatLog();
    }
  }

  _getEl(id) {
    return this._hudCache[id] || (this._hudCache[id] = document.getElementById(id));
  }

  toggleLanPanel(forceExpanded) {
    const next = typeof forceExpanded === "boolean" ? forceExpanded : !this._lanExpanded;
    this._lanExpanded = next;
    const isOnline = !!(this.game.network && this.game.network.mode !== "offline");
    if (isOnline && !next) this._lanUserCollapsedOnline = true;
    else if (next) this._lanUserCollapsedOnline = false;
    const box = this._getEl("lan-box");
    if (box) box.classList.toggle("collapsed", !next);
    const caret = this._getEl("lan-toggle-caret");
    if (caret) caret.textContent = next ? "▴" : "▾";
  }

  renderQuickHelpPopover() {
    const grid = this._getEl("qpop-grid");
    const title = this._getEl("qpop-mode-title");
    if (!grid || !KK.KEYBINDS) return;
    const activeCat = KK.getActiveControlCategory ? KK.getActiveControlCategory(this.game) : "driving";
    const catMeta = (KK.KEYBIND_CATEGORIES || []).find((c) => c.id === activeCat);
    if (title) title.textContent = `ACTIVE CONTROLS — ${(catMeta ? catMeta.label : activeCat).toUpperCase()}`;
    const list = KK.KEYBINDS.filter((k) => k.cat === activeCat).slice(0, 10)
      .concat(KK.KEYBINDS.filter((k) => k.cat === "menus").slice(0, 4));
    grid.innerHTML = list.map((kb) => `
      <div class="qpop-row">
        <span>${kb.label}</span>
        <span class="qpop-keys">${kb.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>
      </div>`).join("");
  }

  toggleQuickHelp(forceOpen) {
    const next = typeof forceOpen === "boolean" ? forceOpen : !this._quickHelpOpen;
    this._quickHelpOpen = next;
    if (next) this.renderQuickHelpPopover();
    const pop = this._getEl("quick-controls-popover");
    if (pop) pop.classList.toggle("hidden", !next);
    const btn = this._getEl("qbtn-help");
    if (btn) btn.classList.toggle("on", next);
  }

  _bindButtons() {
    const q = (id) => document.getElementById(id);
    if (q("btn-open-garage")) q("btn-open-garage").onclick = () => this.openModal("garage");
    if (q("btn-open-contracts")) q("btn-open-contracts").onclick = () => this.openModal("contracts");
    if (q("btn-open-map")) q("btn-open-map").onclick = () => this.openModal("map");
    if (q("btn-open-players")) q("btn-open-players").onclick = () => this.openModal("players");
    if (q("btn-open-env")) q("btn-open-env").onclick = () => this.openModal("env");
    if (q("btn-open-account")) q("btn-open-account").onclick = () => this.openModal("account");
    if (q("btn-close-modal")) q("btn-close-modal").onclick = () => this.closeModal();
    if (q("btn-chat-toggle")) q("btn-chat-toggle").onclick = (e) => {
      this.toggleChatPanel();
      if (e && e.currentTarget) e.currentTarget.blur();
    };
    document.querySelectorAll(".chat-tab-btn").forEach((btn) => {
      btn.onclick = (e) => {
        this.setChatChannel(btn.dataset.ch || "all");
        if (e && e.currentTarget) e.currentTarget.blur();
      };
    });
    if (q("btn-chat-copy")) q("btn-chat-copy").onclick = (e) => {
      this.copyChatLog();
      if (e && e.currentTarget) e.currentTarget.blur();
    };
    if (q("btn-chat-clear")) q("btn-chat-clear").onclick = (e) => {
      this.clearChatLog();
      if (e && e.currentTarget) e.currentTarget.blur();
    };

    document.querySelectorAll(".garage-tab-btn").forEach((btn) => {
      btn.onclick = () => {
        this.garageTab = btn.dataset.tab;
        document.querySelectorAll(".garage-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        this.renderGarage();
      };
    });

    const chatIn = q("chat-input");
    if (chatIn) {
      chatIn.addEventListener("focus", () => {
        this.toggleChatPanel(true);
        const box = this._getEl("chat-box");
        if (box) box.classList.add("chat-focused");
      });
      chatIn.addEventListener("blur", () => {
        const box = this._getEl("chat-box");
        if (box) box.classList.remove("chat-focused");
      });
      chatIn.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          const txt = chatIn.value.trim();
          if (txt) {
            this.game.network.send({ type: "chat_msg", sender: this.game.network.callsign, text: txt });
            this.addChatLine(this.game.network.callsign, txt, false);
            if (this.game.showSpeechBubble) this.game.showSpeechBubble("local", txt);
            chatIn.value = "";
          }
          chatIn.blur();
        } else if (e.key === "Escape") { chatIn.blur(); }
      });
    }

    if (q("btn-lan-host")) {
      q("btn-lan-host").onclick = () => {
        const cs = q("lan-callsign-input") ? q("lan-callsign-input").value.trim() : "";
        const isPub = !!(q("lan-public-chk") && q("lan-public-chk").checked);
        this.game.network.hostRoom(cs || this.game.network.callsign, { isPublic: isPub });
        this.toast(isPub ? "Connecting Relay & creating PUBLIC World (Max 10)..." : "Connecting Online Relay & creating Room...");
      };
    }
    if (q("lan-public-chk")) {
      q("lan-public-chk").onchange = (e) => {
        const isPub = !!e.target.checked;
        if (this.game.network && this.game.network.mode === "wss_host") {
          this.game.network.setRoomPublic(isPub);
          this.toast(isPub ? `World ${this.game.network.roomCode} is now PUBLIC in Server Browser!` : `World ${this.game.network.roomCode} is now PRIVATE.`);
          if (this.game.network.cb.onStatus) {
            this.game.network.cb.onStatus((isPub ? "PUBLIC: " : "HOSTING: ") + this.game.network.roomCode + " (COPY)", true);
          }
          if (this.activeModal === "players") this.renderOnlinePlayers();
        }
      };
    }
    if (q("btn-lan-lock")) {
      q("btn-lan-lock").onclick = () => {
        if (!this.game.network || this.game.network.mode !== "wss_host") return;
        const locked = this.game.network.setRoomLocked(!this.game.network.roomLocked);
        q("btn-lan-lock").textContent = locked ? "🔒 LOCKED" : "🔓 OPEN";
        this.toast(locked ? "Room LOCKED — no new players can join." : "Room UNLOCKED — open for joiners.");
        if (this.activeModal === "players") this.renderOnlinePlayers();
      };
    }
    if (q("btn-lan-servers")) {
      q("btn-lan-servers").onclick = () => {
        if (this.game && this.game.startMenu) {
          this.game.startMenu.activeTab = "servers";
          this.game.startMenu.open();
        } else {
          window.open("servers.html", "_blank", "noopener");
        }
      };
    }
    if (q("btn-lan-connect")) {
      q("btn-lan-connect").onclick = () => {
        const code = q("lan-host-input") ? q("lan-host-input").value.trim() : "";
        const cs = q("lan-callsign-input") ? q("lan-callsign-input").value.trim() : "";
        if (!code) { this.toast("Enter a Room Code (e.g. KK-A1B2) or click HOST!", true); return; }
        this.game.network.joinRoom(code, cs || this.game.network.callsign);
        this.toast("Joining Online Room: " + code.toUpperCase());
      };
    }
    if (q("btn-lan-toggle")) {
      q("btn-lan-toggle").onclick = (e) => {
        this.toggleLanPanel();
        if (e && e.currentTarget) e.currentTarget.blur();
      };
    }
    if (q("lan-status-pill")) {
      q("lan-status-pill").onclick = () => {
        const rc = this.game.network.roomCode;
        if (!rc) {
          this.toggleLanPanel();
          return;
        }
        const url = this.game.network.getShareInviteUrl();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            this.toast(`Copied Invite Link for Room ${rc}! Send it to your friends!`);
          }).catch(() => this.toast(`Room Code: ${rc}`));
        } else {
          this.toast(`Room Code: ${rc} — Share link: ${url}`);
        }
      };
    }

    // Unified Context Action Dock bindings (blur after click so Space/Enter stay bound to driving)
    const bindQuick = (id, fn) => {
      const btn = q(id);
      if (!btn) return;
      btn.onclick = () => { fn(); btn.blur(); };
    };
    const cycleCam = () => {
      const g = this.game;
      if (g.planes && g.planes.activePlane) {
        g.planeCamMode = ((g.planeCamMode || 0) + 1) % 3;
        this.toast("Flight Camera [C]: " + ["Chase Cam", "Cockpit View", "Orbit / Wide Cam"][g.planeCamMode]);
      } else if (g.boats && g.boats.activeBoat) {
        g.boatCamMode = ((g.boatCamMode || 0) + 1) % 4;
        g.camOrbitYaw = 0; g.camOrbitPitch = 0;
        this.toast("Naval Camera [C]: " + ["Wide Helm Chase Cam", "Bridge / First-Person Helm", "Cargo Deck / Loading Cam", "Low Waterline Cinematic Cam"][g.boatCamMode]);
      } else {
        g.camMode = (g.camMode === 3) ? 0 : 3;
        g.camOrbitYaw = 0; g.camOrbitPitch = 0;
        this.toast("Camera [C]: " + (g.camMode === 3 ? "First-Person Cockpit Cam" : "Chase Cam"));
      }
    };

    // Ground Vehicle Actions
    bindQuick("qbtn-lights", () => {
      const g = this.game;
      if (g.vehicle) {
        g.vehicle.headlights = !g.vehicle.headlights;
        this.toast("Headlights [L]: " + (g.vehicle.headlights ? "ON" : "OFF"));
      }
    });
    bindQuick("qbtn-4wd", () => {
      const g = this.game;
      if (!g.vehicle) return;
      const modes = KK.getAvailableDriveModes ? KK.getAvailableDriveModes(g.vehicle.spec) : ["2H", "4H", "4L"];
      if (modes.length <= 1) {
        g.vehicle.driveMode = modes[0];
        const lbl = modes[0] === "AWD" ? "Full-Time AWD" : (modes[0] === "TRK" ? "Tracked Drive" : (modes[0] + " (Fixed)"));
        this.toast("Drivetrain [V]: " + lbl);
        return;
      }
      const idx = modes.indexOf(g.vehicle.driveMode);
      g.vehicle.driveMode = modes[(idx + 1) % modes.length];
      this.toast("Transfer Case [V]: " + g.vehicle.driveMode);
    });
    bindQuick("qbtn-diffs", () => {
      const g = this.game;
      if (!g.vehicle) return;
      const canF = !KK.canLockAxle || KK.canLockAxle(g.vehicle.spec, "front");
      const canR = !KK.canLockAxle || KK.canLockAxle(g.vehicle.spec, "rear");
      const hasF = canF && !!(g.vehicle.spec.hasFactoryFrontLock || g.vehicle.vState.upgrades.diffLocks);
      const hasR = canR && !!(g.vehicle.spec.hasFactoryRearLock || g.vehicle.vState.upgrades.diffLocks);
      if (!canF && !canR) { this.toast("Tracked drive has no axle diff locks!", true); return; }
      if (!hasF && !hasR) { this.toast("Buy Air Diff Locks at a Town Garage!", true); return; }
      const anyLocked = (hasF && g.vehicle.frontLock) || (hasR && g.vehicle.rearLock);
      const nextLock = !anyLocked;
      if (hasF) g.vehicle.frontLock = nextLock;
      if (hasR) g.vehicle.rearLock = nextLock;
      this.toast("Diff Locks [2/3]: " + (nextLock ? "LOCKED" : "OPEN"));
    });
    bindQuick("qbtn-winch", () => {
      const g = this.game;
      if (!g.vehicle) return;
      if (g.vehicle.winch && g.vehicle.winch.active) {
        g.vehicle.winch.active = false;
        g.vehicle.winch.targetPeerId = null;
        if (g.network) g.network.send({ type: "winch_update", active: false });
        this.toast("Winch cable released!");
      } else if (typeof g.attachWinch === "function") {
        g.attachWinch();
      }
    });
    bindQuick("qbtn-flip", () => {
      const g = this.game;
      if (g.vehicle && typeof g.vehicle.flipUpright === "function") g.vehicle.flipUpright(g.world);
    });
    bindQuick("qbtn-cam", cycleCam);

    // Naval Vessel Actions
    bindQuick("qbtn-boat-bilge", () => {
      const ab = this.game.boats && this.game.boats.activeBoat;
      if (ab && typeof this.game.boats.toggleBilgePump === "function") this.game.boats.toggleBilgePump(ab, this.game);
    });
    bindQuick("qbtn-boat-dc", () => {
      const ab = this.game.boats && this.game.boats.activeBoat;
      if (ab && typeof this.game.boats.triggerDamageControl === "function") this.game.boats.triggerDamageControl(ab, this.game);
    });
    bindQuick("qbtn-boat-ramp", () => {
      const ab = this.game.boats && this.game.boats.activeBoat;
      if (ab && typeof this.game.boats.toggleRamp === "function") this.game.boats.toggleRamp(ab, this);
      else if (ab) { ab.deckLocked = !ab.deckLocked; this.toast("Barge Ramp [U]: " + (ab.deckLocked ? "RAISED" : "LOWERED")); }
    });
    bindQuick("qbtn-boat-anchor", () => {
      const ab = this.game.boats && this.game.boats.activeBoat;
      if (ab) { ab.anchored = !ab.anchored; this.toast("Anchor [P]: " + (ab.anchored ? "DROPPED" : "WEIGHED")); }
    });
    bindQuick("qbtn-boat-lights", () => {
      const ab = this.game.boats && this.game.boats.activeBoat;
      if (ab) { ab.navLightsOn = !ab.navLightsOn; this.toast("Nav Lights [L]: " + (ab.navLightsOn ? "ON" : "OFF")); }
    });
    bindQuick("qbtn-boat-deck", () => {
      const g = this.game;
      if (typeof g._toggleBoatDeckWalk === "function") g._toggleBoatDeckWalk();
      else window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " " }));
    });
    bindQuick("qbtn-boat-cam", cycleCam);

    // Aviation Actions
    bindQuick("qbtn-flt-ctrl", () => {
      const g = this.game;
      g.planeControlMode = (g.planeControlMode === 2) ? 1 : 2;
      if (g.planeControlMode === 2) { g.camOrbitYaw = 0; g.camOrbitPitch = 0; }
      this.toast(g.planeControlMode === 2 ? "✈ Flight Mode [N]: MOUSE-AIM (Hold Alt Free-Look)" : "✈ Flight Mode [N]: KEYBOARD (Arrow Keys + A/D)");
    });
    bindQuick("qbtn-flt-flaps", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap && this.game.planes.cycleFlaps) this.game.planes.cycleFlaps(ap, this.game.ui, this.game.audio);
    });
    bindQuick("qbtn-flt-gear", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap) { ap.gearDown = !ap.gearDown; this.toast("Landing Gear [G]: " + (ap.gearDown ? "DOWN" : "UP")); }
    });
    bindQuick("qbtn-flt-flares", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap && this.game.planes.deployFlares) this.game.planes.deployFlares(ap, this.game);
    });
    bindQuick("qbtn-flt-lights", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap) { ap.lightsOn = !ap.lightsOn; this.toast("Aircraft Lights [L]: " + (ap.lightsOn ? "ON" : "OFF")); }
    });
    bindQuick("qbtn-flt-smoke", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap) { ap.smokeOn = !ap.smokeOn; this.toast("Aerobatic Smoke [,]: " + (ap.smokeOn ? "ON" : "OFF")); }
    });
    bindQuick("qbtn-flt-vtol", () => {
      const ap = this.game.planes && this.game.planes.activePlane;
      if (ap && ap.spec && ap.spec.vtol) { ap.vtolMode = !ap.vtolMode; this.toast("VTOL Hover [V]: " + (ap.vtolMode ? "ACTIVE" : "OFF")); }
    });
    bindQuick("qbtn-flt-cam", cycleCam);

    // On-Foot Actions
    bindQuick("qbtn-foot-inv", () => this.openModal("inventory"));
    bindQuick("qbtn-foot-emote", () => {
      if (this.game._radialWheelOpen) this.game.closeRadialEmoteWheel();
      else this.game.openRadialEmoteWheel(window.innerWidth * 0.5, window.innerHeight * 0.5);
    });
    bindQuick("qbtn-foot-cam", cycleCam);

    // Shared Dock Utilities
    bindQuick("qbtn-hud-mode", () => this.cycleHudDensity());
    bindQuick("qbtn-help", () => this.toggleQuickHelp());
    bindQuick("btn-qpop-all", () => {
      this.toggleQuickHelp(false);
      this.envTab = "controls";
      this.openModal("env");
    });

  }

  _fmtLogTime(dateObj = new Date()) {
    const pad = (n) => (n < 10 ? "0" + n : "" + n);
    return `${pad(dateObj.getHours())}:${pad(dateObj.getMinutes())}:${pad(dateObj.getSeconds())}`;
  }

  _updateChatBadges() {
    const rBadge = this._getEl("chat-badge-radio");
    const lBadge = this._getEl("chat-badge-log");
    const cBadge = this._getEl("chat-collapsed-badge");
    const rCnt = this._chatUnread ? (this._chatUnread.radio || 0) : 0;
    const lCnt = this._chatUnread ? (this._chatUnread.log || 0) : 0;
    if (rBadge) {
      rBadge.textContent = rCnt > 99 ? "99+" : String(rCnt);
      rBadge.classList.toggle("hidden", rCnt <= 0);
    }
    if (lBadge) {
      lBadge.textContent = lCnt > 99 ? "99+" : String(lCnt);
      lBadge.classList.toggle("hidden", lCnt <= 0);
    }
    if (cBadge) {
      const tot = rCnt + lCnt;
      cBadge.textContent = tot > 99 ? "99+" : String(tot);
      cBadge.classList.toggle("hidden", this._chatExpanded || tot <= 0);
    }
  }

  setChatChannel(ch) {
    const valid = (ch === "radio" || ch === "log") ? ch : "all";
    this._chatChannel = valid;
    document.querySelectorAll(".chat-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.ch === valid);
    });
    if (valid === "all") {
      this._chatUnread.radio = 0;
      this._chatUnread.log = 0;
    } else if (this._chatUnread && this._chatUnread[valid] !== undefined) {
      this._chatUnread[valid] = 0;
    }
    this._updateChatBadges();
    this._renderChatLog();
  }

  _createChatLineEl(entry) {
    const div = document.createElement("div");
    div.className = entry.cls;
    const ts = document.createElement("span");
    ts.className = "chat-ts";
    ts.textContent = `[${entry.ts}]`;
    const tag = document.createElement("span");
    tag.className = "chat-tag";
    tag.textContent = `[${entry.sender}]`;
    const body = document.createTextNode(entry.text);
    div.appendChild(ts);
    div.appendChild(tag);
    div.appendChild(body);
    return div;
  }

  _renderChatLog() {
    const log = document.getElementById("chat-log");
    if (!log) return;
    const ch = this._chatChannel || "all";
    log.textContent = "";
    const frag = document.createDocumentFragment();
    for (let i = 0; i < this._chatEntries.length; i++) {
      const e = this._chatEntries[i];
      if (ch !== "all" && e.channel !== ch) continue;
      frag.appendChild(this._createChatLineEl(e));
    }
    log.appendChild(frag);
    log.scrollTop = log.scrollHeight;
  }

  _pushChatEntry(channel, sender, text, opts = {}) {
    if (!this._chatEntries) this._chatEntries = [];
    const ts = this._fmtLogTime();
    let cls = "chat-line";
    if (channel === "log") cls += opts.isWarn ? " log-warn" : " log-info";
    else if (opts.isSystem) cls += " sys";
    const entry = { channel, sender: String(sender || "LOG"), text: String(text || ""), ts, cls };
    this._chatEntries.push(entry);
    if (this._chatEntries.length > 150) this._chatEntries.shift();

    const activeCh = this._chatChannel || "all";
    const visibleNow = this._chatExpanded && (activeCh === "all" || activeCh === channel);
    if (visibleNow) {
      const log = document.getElementById("chat-log");
      if (log) {
        const atBottom = (log.scrollHeight - log.scrollTop - log.clientHeight) < 36;
        log.appendChild(this._createChatLineEl(entry));
        while (log.children.length > 150) log.removeChild(log.firstChild);
        if (atBottom) log.scrollTop = log.scrollHeight;
      }
    } else {
      if (!this._chatUnread) this._chatUnread = { radio: 0, log: 0 };
      this._chatUnread[channel] = (this._chatUnread[channel] || 0) + 1;
      this._updateChatBadges();
    }
  }

  copyChatLog() {
    const ch = this._chatChannel || "all";
    const lines = [];
    for (let i = 0; i < this._chatEntries.length; i++) {
      const e = this._chatEntries[i];
      if (ch !== "all" && e.channel !== ch) continue;
      lines.push(`[${e.ts}] [${e.sender}] ${e.text}`);
    }
    const payload = lines.join("\n") || "(No log entries)";
    const flashBtn = () => {
      const btn = document.getElementById("btn-chat-copy");
      if (!btn) return;
      btn.textContent = "COPIED ✓";
      btn.classList.add("copied");
      clearTimeout(this._copyFlashTimer);
      this._copyFlashTimer = setTimeout(() => {
        btn.textContent = "COPY";
        btn.classList.remove("copied");
      }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(flashBtn).catch(() => {
        try {
          const ta = document.createElement("textarea");
          ta.value = payload; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
          flashBtn();
        } catch (_) {}
      });
    } else {
      try {
        const ta = document.createElement("textarea");
        ta.value = payload; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        flashBtn();
      } catch (_) {}
    }
  }

  clearChatLog() {
    const ch = this._chatChannel || "all";
    if (ch === "all") {
      this._chatEntries = [];
      this._chatUnread = { radio: 0, log: 0 };
    } else {
      this._chatEntries = this._chatEntries.filter((e) => e.channel !== ch);
      if (this._chatUnread) this._chatUnread[ch] = 0;
    }
    this._updateChatBadges();
    this._renderChatLog();
  }

  toast(msg, isWarn = false) {
    if (!msg) return;
    const now = performance.now();
    const key = String(msg).replace(/\d+(\.\d+)?/g, "#").slice(0, 64);
    if (!this._toastCooldowns) this._toastCooldowns = new Map();
    const lastT = this._toastCooldowns.get(key) || 0;
    if (now - lastT < 1200) return;
    this._toastCooldowns.set(key, now);
    if (this._toastCooldowns.size > 60) {
      for (const [k, t] of this._toastCooldowns.entries()) {
        if (now - t > 4000) this._toastCooldowns.delete(k);
      }
    }
    this._pushChatEntry("log", isWarn ? "WARN" : "LOG", msg, { isWarn });
  }

  showSurrealEcho(message, kicker = "✨ ECHO // 200+ KM/H") {
    if (!message) return;
    let el = document.getElementById("surreal-echo-banner");
    if (!el) {
      el = document.createElement("div");
      el.id = "surreal-echo-banner";
      el.className = "surreal-echo-banner";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.innerHTML = `<div class="surreal-echo-inner">
        <div class="surreal-echo-kicker"></div>
        <div class="surreal-echo-msg"></div>
      </div>`;
      document.body.appendChild(el);
    }
    const kickerEl = el.querySelector(".surreal-echo-kicker");
    const msgEl = el.querySelector(".surreal-echo-msg");
    if (kickerEl) kickerEl.textContent = String(kicker || "✨ ECHO // 200+ KM/H");
    if (msgEl) msgEl.textContent = String(message);

    clearTimeout(this._surrealEchoFadeTimer);
    clearTimeout(this._surrealEchoHideTimer);
    el.classList.remove("fading", "hidden", "show");
    void el.offsetWidth;
    el.classList.add("show");

    this._surrealEchoFadeTimer = setTimeout(() => {
      el.classList.remove("show");
      el.classList.add("fading");
    }, 6800);
    this._surrealEchoHideTimer = setTimeout(() => {
      el.classList.remove("fading");
      el.classList.add("hidden");
    }, 7800);
  }

  addChatLine(sender, text, isSystem = false) {
    this._pushChatEntry("radio", sender, text, { isSystem });
    if (!isSystem || (this.game.network && this.game.network.mode !== "offline")) {
      this.toggleChatPanel(true);
    }
  }

  updateRoster(peers) {
    const net = this.game && this.game.network;
    const lockBtn = document.getElementById("btn-lan-lock");
    if (lockBtn) {
      const isHostLive = !!(net && net.isHost && net.mode === "wss_host");
      lockBtn.style.display = isHostLive ? "" : "none";
      if (isHostLive) lockBtn.textContent = net.roomLocked ? "🔒 LOCKED" : "🔓 OPEN";
    }
    const pubChk = document.getElementById("lan-public-chk");
    if (pubChk && net && net.mode === "wss_host") {
      pubChk.checked = !!net.isPublic;
    }
    const el = document.getElementById("lan-roster");
    if (!el) return;
    if (!peers || peers.length === 0) { el.innerHTML = `<span class="muted">Solo / Click HOST to play online</span>`; return; }
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    const maxP = (net && net.maxPlayers) || 10;
    el.innerHTML = `<span class="peer-pill" style="opacity:0.85;">${peers.length}/${maxP}</span>` +
      peers.map((p) => `<span class="peer-pill ${p.isHost ? "host" : ""}">${esc(p.callsign)}${p.isHost ? " ★" : ""}</span>`).join("");
  }

  openModal(name) {
    if (this._quickHelpOpen) this.toggleQuickHelp(false);
    if (name !== "garage" && KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) {
      KK.GarageBlueprint.unmount3D();
    }
    if (name === "garage") {
      if (!this.game.isInGarageZone()) {
        this.toast("GARAGE ACCESS DENIED! Drive to a Town Garage Bay, Fat Ape's Farm, or Buttons' Mesa & press [F]!", true);
        return;
      }
      if (this.game._recallVehicleToActiveGarage) {
        this.game._recallVehicleToActiveGarage(true, false);
      }
    }
    if (document.pointerLockElement && document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) {} }
    this.activeModal = name;
    const overlay = document.getElementById("modal-overlay");
    if (overlay) {
      overlay.classList.remove("hidden");
      overlay.classList.toggle("map-fullscreen-mode", name === "map");
    }
    document.querySelectorAll(".modal-pane").forEach((p) => p.classList.add("hidden"));
    const pane = document.getElementById("pane-" + name);
    if (pane) pane.classList.remove("hidden");
    const titles = {
      garage: "GARAGE — DEALERSHIP, 3D X-RAY BLUEPRINT & DYNO TUNING",
      contracts: "KRASNO-KAMENKA DISPATCH & LAN CONVOYS",
      map: "200KM × 200KM ARCHIPELAGO GPS SATELLITE MAP",
      field_repair: "UNDER-THE-HOOD ROADSIDE FIELD REPAIRS",
      env: "COMMAND CENTER — CONTROLS, SETTINGS & WORLD [O]",
      account: "COURIER PROFILE & LEADERBOARD",
      coop_pit: "CO-OP PIT CREW & FIELD ASSISTANCE",
      inventory: "ON-FOOT FIELD INVENTORY [E]",
      gunshop: "OBLAST TOWN ARMORY & GUN SHOP",
      harbor: "OCEAN PORT — BOAT DOCK & HOVERCRAFT SUMMON",
      hangar: "AIRSTRIP HANGAR — AIRCRAFT SUMMON & AEROBATIC SMOKE",
      players: "ONLINE LOBBY — FRIENDS & CASH TRANSFER [TAB]",
      house_plot: "OSTROV SOLNECHNY — PLOT BUILDER & HOME CUSTOMIZATION",
      kitchen: "HOME KITCHEN & CAFÉ — COOK MEALS FOR [E] INVENTORY",
      charity: "SOLNECHNY COMMUNITY FOUNDATION — CHARITY & TOWN UPGRADES",
      party_dj: "SOLNECHNY BEACH PARTY — LIVE DJ BOOTH & STAGE FX"
    };
    document.getElementById("modal-title").textContent = titles[name] || "MENU";
    if (name === "garage") {
      if (!["fleet", "blueprint", "cosmetics", "tuning"].includes(this.garageTab)) this.garageTab = "fleet";
      if (this.game && !this.game.tutorialComplete && this.game.tutorialStep === 4) {
        this.garageTab = "blueprint";
        this.selectedBlueprintNode = "tires_psi";
        this.selectedModuleId = "tires_psi";
      }
      document.querySelectorAll(".garage-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === this.garageTab));
      this.renderGarage();
    }
    if (name === "gunshop") this.renderGunShop();
    if (name === "contracts") {
      if (this.game && !this.game.tutorialComplete) this.contractFilter = "all";
      this.renderContracts();
    }
    if (name === "harbor") this.renderHarbor();
    if (name === "hangar") this.renderHangar();
    if (name === "inventory") this.renderInventory();
    if (name === "players") this.renderOnlinePlayers();
    if (name === "house_plot" && this.renderHousePlotModal) this.renderHousePlotModal();
    if (name === "kitchen" && this.renderKitchenModal) this.renderKitchenModal();
    if (name === "charity" && this.renderCharityModal) this.renderCharityModal();
    if (name === "party_dj" && this.renderPartyDjModal) this.renderPartyDjModal();
    if (name === "map") { if (this.mapCtrl) this.mapCtrl.open(); else this.renderMap(); }
    if (name === "field_repair") this.renderFieldRepair();
    if (name === "coop_pit") this.renderCoopPitCrew();
    if (name === "env") this.renderEnvControls();
    if (name === "account") this.renderAccountModal();
  }

  closeModal() {
    this.activeModal = null;
    if (KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) KK.GarageBlueprint.unmount3D();
    const overlay = document.getElementById("modal-overlay");
    if (overlay) {
      overlay.classList.add("hidden");
      overlay.classList.remove("map-fullscreen-mode");
    }
  }
};
