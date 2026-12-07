// ============================================================================
// js/ui.js (v5) — Revamped CPM2 Tuning (Engine/Transmission/Suspension),
// 5 Fictional Brands, Accounts & Leaderboard, Compass Strip & Mini-Radar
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
    this.envTab = "world"; // world | audio | tools | gps
    this.envSearch = "";
    this.availableContracts = [];
    this.toastTimeout = null;
    this._hudCache = {};
    this._hudLastVal = {};
    this._tmpFwd = new THREE.Vector3();
    this._lanExpanded = false;
    this._lanUserCollapsedOnline = false;
    this._lanLastOnline = false;
    this._quickHelpOpen = false;
    this._bindButtons();
    this.mapCtrl = KK.MapController ? new KK.MapController(game, this) : null;
    this.generateContracts();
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

  toggleQuickHelp(forceOpen) {
    const next = typeof forceOpen === "boolean" ? forceOpen : !this._quickHelpOpen;
    this._quickHelpOpen = next;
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
    if (q("btn-open-env")) q("btn-open-env").onclick = () => this.openModal("env");
    if (q("btn-open-account")) q("btn-open-account").onclick = () => this.openModal("account");
    if (q("btn-close-modal")) q("btn-close-modal").onclick = () => this.closeModal();

    document.querySelectorAll(".garage-tab-btn").forEach((btn) => {
      btn.onclick = () => {
        this.garageTab = btn.dataset.tab;
        document.querySelectorAll(".garage-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        this.renderGarage();
      };
    });

    const chatIn = q("chat-input");
    if (chatIn) {
      chatIn.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          const txt = chatIn.value.trim();
          if (txt) {
            this.game.network.send({ type: "chat_msg", sender: this.game.network.callsign, text: txt });
            this.addChatLine(this.game.network.callsign, txt, false);
            chatIn.value = "";
          }
          chatIn.blur();
        } else if (e.key === "Escape") { chatIn.blur(); }
      });
    }

    if (q("btn-lan-host")) {
      q("btn-lan-host").onclick = () => {
        const cs = q("lan-callsign-input") ? q("lan-callsign-input").value.trim() : "";
        this.game.network.hostRoom(cs || this.game.network.callsign);
        this.toast("Connecting Online Relay & creating Room...");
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

    // Quick Vehicle Systems & Controls Bar (blur after click so Space/Enter stay bound to driving)
    const bindQuick = (id, fn) => {
      const btn = q(id);
      if (!btn) return;
      btn.onclick = () => { fn(); btn.blur(); };
    };
    bindQuick("qbtn-lights", () => {
      const g = this.game;
      if (g.boats && g.boats.activeBoat) {
        g.boats.activeBoat.navLightsOn = !g.boats.activeBoat.navLightsOn;
        this.toast("Nav Lights [L]: " + (g.boats.activeBoat.navLightsOn ? "ON" : "OFF"));
      } else if (g.vehicle) {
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
      if (!canF && !canR) {
        this.toast("Tracked drive has no axle diff locks!", true);
        return;
      }
      if (!hasF && !hasR) {
        this.toast("Buy Air Diff Locks at a Town Garage!", true);
        return;
      }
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
    bindQuick("qbtn-cam", () => {
      const g = this.game;
      if (g.boats && g.boats.activeBoat) {
        g.boatCamMode = ((g.boatCamMode || 0) + 1) % 4;
        g.camOrbitYaw = 0; g.camOrbitPitch = 0;
        this.toast("Naval Camera [C]: " + ["Wide Helm Chase Cam", "Bridge / First-Person Helm", "Cargo Deck / Loading Cam", "Low Waterline Cinematic Cam"][g.boatCamMode]);
      } else {
        g.camMode = ((g.camMode || 0) + 1) % 4;
        g.camOrbitYaw = 0; g.camOrbitPitch = 0;
        this.toast("Camera [C]: " + ["Chase Cam", "Hood / Bumper Cam", "Wide Convoy Cam", "First-Person Cockpit Cam"][g.camMode]);
      }
    });
    bindQuick("qbtn-help", () => this.toggleQuickHelp());
    bindQuick("btn-qpop-all", () => {
      this.toggleQuickHelp(false);
      this.envTab = "controls";
      this.openModal("env");
    });

  }

  toast(msg, isWarn = false) {
    const el = document.getElementById("toast-banner");
    if (!el) return;
    el.textContent = msg;
    el.className = "toast-banner show" + (isWarn ? " warn" : "");
    clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => { el.classList.remove("show"); }, 3800);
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
    const log = document.getElementById("chat-log");
    if (!log) return;
    const div = document.createElement("div");
    div.className = isSystem ? "chat-line sys" : "chat-line";
    div.textContent = `[${sender}] ${text}`;
    log.appendChild(div);
    while (log.children.length > 28) log.removeChild(log.firstChild);
    log.scrollTop = log.scrollHeight;
  }

  updateRoster(peers) {
    const el = document.getElementById("lan-roster");
    if (!el) return;
    if (!peers || peers.length === 0) { el.innerHTML = `<span class="muted">Solo / Click HOST to play online</span>`; return; }
    const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    el.innerHTML = peers.map((p) => `<span class="peer-pill ${p.isHost ? "host" : ""}">${esc(p.callsign)}${p.isHost ? " ★" : ""}</span>`).join("");
  }

  openModal(name) {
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
    document.getElementById("modal-overlay").classList.remove("hidden");
    document.querySelectorAll(".modal-pane").forEach((p) => p.classList.add("hidden"));
    const pane = document.getElementById("pane-" + name);
    if (pane) pane.classList.remove("hidden");
    const titles = {
      garage: "GARAGE — DEALERSHIP, 3D X-RAY BLUEPRINT & DYNO TUNING",
      contracts: "KRASNO-KAMENKA DISPATCH & LAN CONVOYS",
      map: "200KM × 200KM ARCHIPELAGO GPS SATELLITE MAP",
      field_repair: "UNDER-THE-HOOD ROADSIDE FIELD REPAIRS",
      env: "OPTIONS, CONTROLS & WORLD COMMAND [O]",
      account: "COURIER PROFILE & LEADERBOARD",
      coop_pit: "CO-OP PIT CREW & FIELD ASSISTANCE",
      inventory: "ON-FOOT FIELD INVENTORY [E]",
      gunshop: "🔫 OBLAST TOWN ARMORY & GUN SHOP",
      harbor: "OCEAN PORT — BOAT DOCK & HOVERCRAFT SUMMON",
      hangar: "AIRSTRIP HANGAR — AIRCRAFT SUMMON & AEROBATIC SMOKE",
      players: "ONLINE PLAYERS — FRIENDS & CASH TRANSFER [TAB]"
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
    if (name === "map") { if (this.mapCtrl) this.mapCtrl.open(); else this.renderMap(); }
    if (name === "field_repair") this.renderFieldRepair();
    if (name === "coop_pit") this.renderCoopPitCrew();
    if (name === "env") this.renderEnvControls();
    if (name === "account") this.renderAccountModal();
  }

  closeModal() {
    this.activeModal = null;
    if (KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) KK.GarageBlueprint.unmount3D();
    document.getElementById("modal-overlay").classList.add("hidden");
  }

  // ==========================================================================
  // LIVE TOP COMPASS TAPE + ROTATING 1.6KM MINI-RADAR
  // ==========================================================================
  drawCompassAndRadar(game) {
    if (this.activeModal || (game.startMenu && game.startMenu.isOpen)) return;
    // Throttle 2D Canvas Compass & Mini-Radar to 10Hz (every 2nd HUD tick) for zero Canvas2D CPU overhead!
    this._radarTick = ((this._radarTick || 0) + 1) & 1;
    if (this._radarTick !== 0) return;

    const ap = game.planes ? game.planes.activePlane : null;
    const ab = game.boats ? game.boats.activeBoat : null;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));

    let headingDeg = 0;
    if (ap) {
      headingDeg = (Math.atan2(Math.sin(ap.yaw), -Math.cos(ap.yaw)) * 180 / Math.PI + 360) % 360;
    } else if (ab) {
      headingDeg = (Math.atan2(Math.sin(ab.yaw), -Math.cos(ab.yaw)) * 180 / Math.PI + 360) % 360;
    } else if (game.onFoot) {
      headingDeg = (Math.atan2(Math.sin(game.playerFoot.yaw), -Math.cos(game.playerFoot.yaw)) * 180 / Math.PI + 360) % 360;
    } else {
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(game.vehicle.quat);
      headingDeg = (Math.atan2(fwd.x, -fwd.z) * 180 / Math.PI + 360) % 360;
    }

    const cv = this._getEl("compass-canvas");
    if (cv) {
      const ctx = this._compassCtx || (this._compassCtx = cv.getContext("2d")), W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(10, 16, 24, 0.84)";
      ctx.fillRect(0, 0, W, H);
      const fovDeg = 130, pxPerDeg = W / fovDeg;
      const startDeg = Math.floor((headingDeg - fovDeg * 0.5) / 5) * 5;
      const endDeg = Math.ceil((headingDeg + fovDeg * 0.5) / 5) * 5;
      const cardinals = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" };
      ctx.textAlign = "center";

      for (let d = startDeg; d <= endDeg; d += 5) {
        const normD = ((d % 360) + 360) % 360;
        const screenX = W * 0.5 + (d - headingDeg) * pxPerDeg;
        const isCard = (normD % 45 === 0), isMajor = (normD % 15 === 0);
        ctx.strokeStyle = isCard ? "#ffd166" : (isMajor ? "#7b93ab" : "#3a4b5c");
        ctx.lineWidth = isCard ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(screenX, H - 2); ctx.lineTo(screenX, H - (isCard ? 12 : (isMajor ? 9 : 5))); ctx.stroke();
        if (isCard) {
          ctx.fillStyle = normD === 0 ? "#ff5c77" : "#ffd166";
          ctx.font = "bold 12px monospace"; ctx.fillText(cardinals[normD], screenX, 14);
        } else if (isMajor) {
          ctx.fillStyle = "#9db4c9"; ctx.font = "10px monospace"; ctx.fillText(String(normD).padStart(3, "0"), screenX, 13);
        }
      }

      const plotMarker = (gx, gz, label, color, isDiamond = false) => {
        const dx = gx - px, dz = gz - pz, dist = Math.hypot(dx, dz);
        const targetDeg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
        let diff = targetDeg - headingDeg;
        while (diff > 180) diff -= 360; while (diff < -180) diff += 360;
        const mx = W * 0.5 + Math.max(-fovDeg * 0.48, Math.min(fovDeg * 0.48, diff)) * pxPerDeg;
        ctx.fillStyle = color;
        if (isDiamond) {
          ctx.beginPath(); ctx.moveTo(mx, 17); ctx.lineTo(mx + 5, 23); ctx.lineTo(mx, 29); ctx.lineTo(mx - 5, 23); ctx.closePath(); ctx.fill();
        } else { ctx.beginPath(); ctx.arc(mx, 23, 3.5, 0, Math.PI * 2); ctx.fill(); }
        if (Math.abs(diff) < fovDeg * 0.46) {
          ctx.font = "bold 9.5px monospace";
          ctx.fillText(`${label} ${dist >= 1000 ? (dist / 1000).toFixed(1) + "k" : Math.round(dist) + "m"}`, mx, 39);
        }
      };

      // Zero-GC nearest 2 towns & nearest landmark scan
      let bestT1 = null, bestD1 = Infinity, bestT2 = null, bestD2 = Infinity;
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const t = KK.TOWNS[ti];
        const d = Math.hypot(t.x - px, t.z - pz);
        if (d < bestD1) { bestT2 = bestT1; bestD2 = bestD1; bestT1 = t; bestD1 = d; }
        else if (d < bestD2) { bestT2 = t; bestD2 = d; }
      }
      if (bestT1) plotMarker(bestT1.x, bestT1.z, bestT1.name.split(" ")[0], "#2de08b", false);
      if (bestT2) plotMarker(bestT2.x, bestT2.z, bestT2.name.split(" ")[0], "#2de08b", false);
      let nearLmObj = null, nearLmDist = 6500;
      for (let li = 0; li < KK.LANDMARKS.length; li++) {
        const l = KK.LANDMARKS[li];
        const d = Math.hypot(l.x - px, l.z - pz);
        if (d < nearLmDist) { nearLmDist = d; nearLmObj = l; }
      }
      if (nearLmObj) plotMarker(nearLmObj.x, nearLmObj.z, "★" + nearLmObj.type.toUpperCase(), "#ffbe0b", true);
      if (KK.FAT_APE_FARM && Math.hypot(KK.FAT_APE_FARM.x - px, KK.FAT_APE_FARM.z - pz) < 4500) {
        plotMarker(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z, "FARM", "#80ed99", false);
      }
      if (KK.CAPTAIN_SLOW_BAR && Math.hypot(KK.CAPTAIN_SLOW_BAR.x - px, KK.CAPTAIN_SLOW_BAR.z - pz) < 4500) {
        plotMarker(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z, "PUB", "#ffb703", false);
      }
      if (KK.BUTTONS_MESA && Math.hypot(KK.BUTTONS_MESA.x - px, KK.BUTTONS_MESA.z - pz) < 5500) {
        plotMarker(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "MESA", "#f4a261", false);
      }
      const mbComp = (game.world && game.world.megaBridge) || KK.MEGA_BRIDGE;
      if (mbComp && typeof mbComp.startX === "number" && typeof mbComp.endX === "number") {
        const dxM = mbComp.endX - mbComp.startX, dzM = mbComp.endZ - mbComp.startZ;
        const lenSqM = dxM * dxM + dzM * dzM;
        if (lenSqM > 1) {
          const tM = Math.max(0, Math.min(1, ((px - mbComp.startX) * dxM + (pz - mbComp.startZ) * dzM) / lenSqM));
          const nxM = mbComp.startX + dxM * tM, nzM = mbComp.startZ + dzM * tM;
          const dM = Math.hypot(nxM - px, nzM - pz);
          if (dM > 250 && dM < 8500) plotMarker(nxM, nzM, "BRIDGE", "#00f5ff", true);
        }
      }
      for (const rp of game.network.remotePlayers.values()) plotMarker(rp.gx, rp.gz, rp.callsign, "#ffd166", false);
      if (game.waypoint) plotMarker(game.waypoint.x, game.waypoint.z, "GPS", "#00f5d4", true);

      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath(); ctx.moveTo(W * 0.5, 2); ctx.lineTo(W * 0.5 - 5, 9); ctx.lineTo(W * 0.5 + 5, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(10,16,24,0.92)"; ctx.fillRect(W * 0.5 - 22, H - 15, 44, 14);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px monospace";
      ctx.fillText(String(Math.round(headingDeg)).padStart(3, "0") + "°", W * 0.5, H - 4);
    }

    const rcv = this._getEl("mini-radar-canvas");
    if (rcv) {
      const rctx = this._miniRadarCtx || (this._miniRadarCtx = rcv.getContext("2d")), RW = rcv.width, RH = rcv.height;
      const cx = RW * 0.5, cy = RH * 0.5, R = RW * 0.46, radarRange = 1600, headRad = (headingDeg * Math.PI) / 180;
      rctx.clearRect(0, 0, RW, RH); rctx.save();
      rctx.beginPath(); rctx.arc(cx, cy, R, 0, Math.PI * 2); rctx.clip();
      rctx.fillStyle = "rgba(11, 18, 25, 0.88)"; rctx.fillRect(0, 0, RW, RH);
      rctx.strokeStyle = "rgba(120, 160, 195, 0.16)"; rctx.lineWidth = 1;
      rctx.beginPath(); rctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); rctx.stroke();

      const worldToRadar = (gx, gz) => {
        const dx = gx - px, dz = gz - pz, cosH = Math.cos(headRad), sinH = Math.sin(headRad);
        return [cx + ((dx * cosH + dz * sinH) / radarRange) * R, cy + ((-dx * sinH + dz * cosH) / radarRange) * R];
      };
      // Draw Great Krasnaya Continuous Canyon River on Mini-Radar!
      if (game.world.riverSegments && game.world.riverSegments.length > 0) {
        rctx.strokeStyle = "rgba(36, 148, 198, 0.85)";
        rctx.lineWidth = 5.5;
        rctx.lineCap = "round";
        rctx.beginPath();
        const rivLim = radarRange + 1200;
        for (let ri = 0; ri < game.world.riverSegments.length; ri++) {
          const rs = game.world.riverSegments[ri];
          if (Math.abs(rs.x0 - px) > rivLim && Math.abs(rs.x1 - px) > rivLim) continue;
          if (Math.abs(rs.z0 - pz) > rivLim && Math.abs(rs.z1 - pz) > rivLim) continue;
          const [x0, y0] = worldToRadar(rs.x0, rs.z0), [x1, y1] = worldToRadar(rs.x1, rs.z1);
          rctx.moveTo(x0, y0); rctx.lineTo(x1, y1);
        }
        rctx.stroke();
      }
      rctx.fillStyle = "rgba(38, 130, 175, 0.55)";
      for (const rv of KK.RIVERS) {
        if (Math.hypot(rv.x - px, rv.z - pz) > radarRange + rv.rx) continue;
        const [rx, ry] = worldToRadar(rv.x, rv.z);
        rctx.beginPath(); rctx.arc(rx, ry, Math.max(4, (rv.rx / radarRange) * R), 0, Math.PI * 2); rctx.fill();
      }
      rctx.strokeStyle = "#b89f78"; rctx.lineWidth = 2.4; rctx.beginPath();
      const rdLim = radarRange + 1000;
      for (let si = 0; si < game.world.roadSegments.length; si++) {
        const seg = game.world.roadSegments[si];
        if (Math.abs(seg.x0 - px) > rdLim && Math.abs(seg.x1 - px) > rdLim) continue;
        if (Math.abs(seg.z0 - pz) > rdLim && Math.abs(seg.z1 - pz) > rdLim) continue;
        const [x0, y0] = worldToRadar(seg.x0, seg.z0), [x1, y1] = worldToRadar(seg.x1, seg.z1);
        rctx.moveTo(x0, y0); rctx.lineTo(x1, y1);
      }
      rctx.stroke();

      // Draw nearby Airstrips on Mini-Radar as glowing gold runways!
      if (KK.AIRSTRIPS) {
        for (const a of KK.AIRSTRIPS) {
          if (Math.hypot(a.x - px, a.z - pz) > radarRange + a.len) continue;
          const sY = Math.sin(a.yaw || 0), cY = Math.cos(a.yaw || 0);
          const [ax0, ay0] = worldToRadar(a.x - sY * a.len * 0.5, a.z - cY * a.len * 0.5);
          const [ax1, ay1] = worldToRadar(a.x + sY * a.len * 0.5, a.z + cY * a.len * 0.5);
          rctx.strokeStyle = a.isInternational ? "#ffd166" : "#00f0ff";
          rctx.lineWidth = a.isInternational ? 4.2 : 3.0;
          rctx.beginPath(); rctx.moveTo(ax0, ay0); rctx.lineTo(ax1, ay1); rctx.stroke();
          const [acx, acy] = worldToRadar(a.x, a.z);
          rctx.fillStyle = "#ffd166"; rctx.font = "bold 9px monospace"; rctx.textAlign = "center";
          rctx.fillText("✈", acx, acy + 3);
        }
      }

      // Draw 6-Lane Savanna Mega-Bridge on Mini-Radar when within range!
      const mbRad = (game.world && game.world.megaBridge) || KK.MEGA_BRIDGE;
      if (mbRad && typeof mbRad.startX === "number" && typeof mbRad.endX === "number") {
        const dxB = mbRad.endX - mbRad.startX, dzB = mbRad.endZ - mbRad.startZ;
        const lenSqB = dxB * dxB + dzB * dzB;
        if (lenSqB > 1) {
          const tNear = Math.max(0, Math.min(1, ((px - mbRad.startX) * dxB + (pz - mbRad.startZ) * dzB) / lenSqB));
          const nearX = mbRad.startX + dxB * tNear, nearZ = mbRad.startZ + dzB * tNear;
          if (Math.hypot(nearX - px, nearZ - pz) < radarRange + 240) {
            const lenB = Math.sqrt(lenSqB);
            const padT = (radarRange + 420) / lenB;
            const t0 = Math.max(0, tNear - padT);
            const t1 = Math.min(1, tNear + padT);
            const [bx0, by0] = worldToRadar(mbRad.startX + dxB * t0, mbRad.startZ + dzB * t0);
            const [bx1, by1] = worldToRadar(mbRad.startX + dxB * t1, mbRad.startZ + dzB * t1);
            const rLen = Math.hypot(bx1 - bx0, by1 - by0);
            if (rLen > 0.5) {
              const rnx = -(by1 - by0) / rLen;
              const rny = (bx1 - bx0) / rLen;
              rctx.save();
              rctx.lineCap = "round";
              rctx.strokeStyle = "rgba(0, 229, 255, 0.30)";
              rctx.lineWidth = 11;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.strokeStyle = "#081826";
              rctx.lineWidth = 7.2;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.strokeStyle = "#00f5ff";
              rctx.lineWidth = 1.4;
              rctx.beginPath();
              rctx.moveTo(bx0 + rnx * 3.4, by0 + rny * 3.4); rctx.lineTo(bx1 + rnx * 3.4, by1 + rny * 3.4);
              rctx.moveTo(bx0 - rnx * 3.4, by0 - rny * 3.4); rctx.lineTo(bx1 - rnx * 3.4, by1 - rny * 3.4);
              rctx.stroke();
              rctx.strokeStyle = "#ffd166";
              rctx.lineWidth = 1.8;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.restore();
            }
          }
        }
      }
      if (KK.RIVER_FORDS) {
        for (const fd of KK.RIVER_FORDS) {
          if (Math.hypot(fd.x - px, fd.z - pz) > radarRange) continue;
          const [fx, fy] = worldToRadar(fd.x, fd.z);
          rctx.fillStyle = "#48cae4"; rctx.beginPath(); rctx.arc(fx, fy, 3.6, 0, Math.PI * 2); rctx.fill();
        }
      }
      for (const br of KK.BRIDGES) {
        if (Math.hypot(br.x - px, br.z - pz) > radarRange) continue;
        const [bx, by] = worldToRadar(br.x, br.z); rctx.fillStyle = "#ff9f1c"; rctx.fillRect(bx - 3, by - 3, 6, 6);
      }
      for (const tw of KK.TOWNS) {
        if (Math.hypot(tw.x - px, tw.z - pz) > radarRange) continue;
        const [tx, ty] = worldToRadar(tw.x, tw.z); rctx.fillStyle = "#2de08b"; rctx.beginPath(); rctx.arc(tx, ty, 4.2, 0, Math.PI * 2); rctx.fill();
      }
        if (KK.FAT_APE_FARM && Math.hypot(KK.FAT_APE_FARM.x - px, KK.FAT_APE_FARM.z - pz) < radarRange) {
        const [cfx, cfy] = worldToRadar(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z);
        rctx.fillStyle = "#80ed99"; rctx.beginPath(); rctx.arc(cfx, cfy, 5.2, 0, Math.PI * 2); rctx.fill();
      }
      if (KK.CAPTAIN_SLOW_BAR && Math.hypot(KK.CAPTAIN_SLOW_BAR.x - px, KK.CAPTAIN_SLOW_BAR.z - pz) < radarRange) {
        const [jbx, jby] = worldToRadar(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z);
        rctx.fillStyle = "#ffb703"; rctx.beginPath(); rctx.arc(jbx, jby, 4.8, 0, Math.PI * 2); rctx.fill();
      }
      for (const lm of KK.LANDMARKS) {
        if (Math.hypot(lm.x - px, lm.z - pz) > radarRange) continue;
        const [lx, ly] = worldToRadar(lm.x, lm.z); rctx.fillStyle = "#ffbe0b"; rctx.beginPath(); rctx.arc(lx, ly, 4.0, 0, Math.PI * 2); rctx.fill();
      }
      // v20.0 OBLAST FLASHING RED/BLUE POLICE BLIPS, VISION CONES, ROADBLOCKS & CASH DROPS ON MINI-RADAR!
      const polBlink = Math.floor(performance.now() / 220) % 2 === 0;
      const drawRadarPol = (gxP, gzP, yawP, isHeavy, isTank) => {
        if (Math.hypot(gxP - px, gzP - pz) > radarRange) return;
        const [pxR, pyR] = worldToRadar(gxP, gzP);
        rctx.save();
        rctx.translate(pxR, pyR);
        rctx.rotate(-(yawP || 0) + headRad + Math.PI);
        rctx.fillStyle = polBlink ? "rgba(255, 42, 72, 0.28)" : "rgba(30, 168, 255, 0.28)";
        rctx.beginPath(); rctx.moveTo(0, 0); rctx.arc(0, 0, isTank ? 22 : 16, -Math.PI * 0.5 - 0.42, -Math.PI * 0.5 + 0.42); rctx.closePath(); rctx.fill();
        rctx.fillStyle = polBlink ? "#ff2a48" : "#1ea8ff";
        rctx.strokeStyle = "#ffffff"; rctx.lineWidth = 1.2;
        rctx.beginPath(); rctx.arc(0, 0, isTank ? 4.8 : (isHeavy ? 4.0 : 3.2), 0, Math.PI * 2); rctx.fill(); rctx.stroke();
        rctx.restore();
      };
      if (game.militiaPatrols) {
        for (const p of game.militiaPatrols) if (!p.dead) drawRadarPol(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
      }
      if (game.remotePolicePatrols) {
        for (const arr of game.remotePolicePatrols.values()) {
          for (const p of arr) if (!p.dead) drawRadarPol(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
        }
      }
      if (game.policeRoadblocks) {
        for (const rb of game.policeRoadblocks) {
          if (Math.hypot(rb.gx - px, rb.gz - pz) > radarRange) continue;
          const [rxR, ryR] = worldToRadar(rb.gx, rb.gz);
          rctx.fillStyle = "#ff5722"; rctx.fillRect(rxR - 4, ryR - 2.5, 8, 5);
        }
      }
      if (game.cashDrops) {
        for (const cd of game.cashDrops) {
          if (Math.hypot(cd.gx - px, cd.gz - pz) > radarRange) continue;
          const [cxR, cyR] = worldToRadar(cd.gx, cd.gz);
          rctx.fillStyle = "#22c55e"; rctx.beginPath(); rctx.arc(cxR, cyR, 3.2, 0, Math.PI * 2); rctx.fill();
        }
      }
      if (game.network && game.network.remotePlayers) {
        for (const rp of game.network.remotePlayers.values()) {
          const rxP = rp.onFoot ? (rp.footX || rp.gx) : rp.gx;
          const rzP = rp.onFoot ? (rp.footZ || rp.gz) : rp.gz;
          if (Math.hypot(rxP - px, rzP - pz) > radarRange) continue;
          const [pxR, pyR] = worldToRadar(rxP, rzP);
          rctx.fillStyle = (rp.bounty > 0 || rp.wantedStars > 0) ? "#ff3b5c" : "#00f5d4";
          rctx.beginPath(); rctx.arc(pxR, pyR, (rp.bounty > 0) ? 4.5 : 3.5, 0, Math.PI * 2); rctx.fill();
        }
      }
      if (game.waypoint) {
        let [wx, wy] = worldToRadar(game.waypoint.x, game.waypoint.z);
        const dCenter = Math.hypot(wx - cx, wy - cy);
        if (dCenter > R - 6) { wx = cx + ((wx - cx) / dCenter) * (R - 6); wy = cy + ((wy - cy) / dCenter) * (R - 6); }
        const flOn = (game.radarFlashTimer > 0) && (Math.floor(game.radarFlashTimer * 5) % 2 === 0);
        rctx.fillStyle = flOn ? "#ffffff" : "#a855f7";
        rctx.beginPath(); rctx.arc(wx, wy, flOn ? 7.0 : 5.2, 0, Math.PI * 2); rctx.fill();
        rctx.strokeStyle = "#c084fc"; rctx.lineWidth = flOn ? 2.5 : 1.4; rctx.stroke();
      }
      const [nx, ny] = worldToRadar(px, pz - radarRange * 0.88);
      rctx.fillStyle = "#ff5c77"; rctx.font = "bold 10px monospace"; rctx.textAlign = "center"; rctx.fillText("N", nx, ny + 3);
      rctx.fillStyle = "#ffffff"; rctx.beginPath();
      rctx.moveTo(cx, cy - 6); rctx.lineTo(cx + 4.5, cy + 5); rctx.lineTo(cx, cy + 2.5); rctx.lineTo(cx - 4.5, cy + 5); rctx.closePath(); rctx.fill();
      rctx.restore();
      const ringFlash = (game.radarFlashTimer > 0) && (Math.floor(game.radarFlashTimer * 5) % 2 === 0);
      const wantedFlash = (game.wantedStars || 0) > 0;
      const wantedCol = (Math.floor(performance.now() / 240) % 2 === 0) ? "#ff2a48" : "#1ea8ff";
      rctx.strokeStyle = wantedFlash ? wantedCol : (ringFlash ? "#a855f7" : "rgba(0, 229, 255, 0.45)");
      rctx.lineWidth = wantedFlash ? 3.8 : (ringFlash ? 4.5 : 2);
      rctx.beginPath(); rctx.arc(cx, cy, R, 0, Math.PI * 2); rctx.stroke();
    }
  }

  // ==========================================================================
  // HELPER: RENDER CPM2 BRANDED PART ROW WITH WEAR BAR & 5-BRAND SELECTOR
  // ==========================================================================
  _renderPartRow(partId, vs) {
    const def = KK.PARTS_CATALOG[partId];
    const cur = vs.parts[partId];
    const br = KK.BRANDS[cur.brand] || KK.BRANDS.volgaworks;
    const hp = Math.max(0, Math.min(100, cur.hp));
    const col = hp < 30 ? "#ef476f" : (hp < 65 ? "#ffd166" : "#06d6a0");
    const repairCost = Math.ceil((100 - hp) * (def.basePrice * 0.008));

    const brandButtons = KK.BRAND_ORDER.map((bid) => {
      const b = KK.BRANDS[bid];
      const price = KK.getPartPrice(partId, bid);
      const isCur = (cur.brand === bid);
      return `<button class="brand-btn ${isCur ? "current" : ""}" style="border-color:${b.color};color:${isCur ? "#fff" : b.color};background:${isCur ? b.color + "33" : "#111922"}"
        title="${b.name}: Perf ${Math.round(b.perfMult * 100)}% | Wear ${b.wearMult}x | ${b.desc}"
        onclick="window.__GAME__.installBrandedPart('${partId}','${bid}')">
        ${b.short} $${price.toLocaleString()}
      </button>`;
    }).join("");

    return `
      <div class="part-card">
        <div class="part-top">
          <div>
            <b>${def.name}</b>
            <span class="brand-tag" style="border-color:${br.color};color:${br.color};">${br.name}</span>
            <div class="small muted">${def.effect}</div>
          </div>
          <div class="part-hp-wrap">
            <div class="bar-bg" style="width:110px;"><div class="bar-fill" style="width:${hp}%;background:${col}"></div></div>
            <b style="color:${col};font-family:monospace;font-size:12px;">${hp.toFixed(0)}%</b>
            ${hp < 99 ? `<button class="btn small primary" onclick="window.__GAME__.repairSinglePart('${partId}', ${repairCost})">FIX $${repairCost}</button>` : ""}
          </div>
        </div>
        <div class="brand-row">${brandButtons}</div>
      </div>`;
  }

  _renderBrandLegend() {
    return `<div class="brand-legend">
      ${KK.BRAND_ORDER.map((bid) => {
        const b = KK.BRANDS[bid];
        return `<span class="legend-chip" style="border-color:${b.color};color:${b.color};" title="${b.desc}">
          <b>${b.short}</b> (${Math.round(b.perfMult * 100)}% Perf / ${b.wearMult}x Wear)
        </span>`;
      }).join("")}
    </div>`;
  }

  // ==========================================================================
  // REVAMPED CPM2 GARAGE: FLEET | ENGINE | TRANSMISSION | SUSPENSION
  // ==========================================================================
  renderGarage() {
    const body = document.getElementById("garage-content");
    if (!body) return;
    const g = this.game, vs = KK.ensurePartsInitialized(g.vehicle.vState), spec = KK.VEHICLES[vs.vehicleId];
    document.getElementById("garage-cash").textContent = "$" + Math.floor(g.money).toLocaleString();

    const tutStep4 = !!(g && !g.tutorialComplete && g.tutorialStep === 4);
    document.querySelectorAll(".garage-tab-btn").forEach((b) => {
      b.classList.toggle("tut-highlight-pulse", tutStep4 && b.dataset.tab === "blueprint" && this.garageTab !== "blueprint");
    });
    const tutBannerHtml = tutStep4 ? `
      <div class="info-box tut-highlight-pulse" style="margin-bottom:12px;background:linear-gradient(135deg,rgba(88,28,135,0.48),rgba(20,30,48,0.92));border:2px solid #ffbe0b;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
        <div style="line-height:1.45;">
          <div style="font-weight:900;color:#ffbe0b;font-size:13px;letter-spacing:0.6px;">🎯 TUTORIAL STEP 4/4 — UPGRADE YOUR TIRES</div>
          <div class="small" style="color:#f1f5f9;margin-top:3px;">
            <b>Step 1:</b> Open <b>2. 3D X-RAY BLUEPRINT &amp; PARTS</b> tab &nbsp;→&nbsp;
            <b>Step 2:</b> Select <b>TIRES &amp; PSI</b> &nbsp;→&nbsp;
            <b>Step 3:</b> ${!vs.upgrades.mudTires ? `Buy the glowing <b>37" OVERSIZE LIFT TIRES</b> — or any new <b>Tread Compound / Tire Brand</b>!` : `Pick any new <b>Tread Compound</b> or <b>Tire Brand</b> below to finish!`}
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${this.garageTab !== "blueprint" || this.selectedModuleId !== "tires_psi"
            ? `<button class="btn primary small tut-highlight-pulse" onclick="window.__GAME__.ui.garageTab='blueprint'; window.__GAME__.ui.selectedModuleId='tires_psi'; document.querySelectorAll('.garage-tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='blueprint')); window.__GAME__.ui.renderGarage();">👇 JUMP TO TIRES PANEL</button>`
            : ""}
          ${!vs.upgrades.mudTires
            ? `<button class="btn accent small tut-highlight-pulse" onclick="window.__GAME__.buyUpgrade('mudTires')">👉 BUY 37" LIFT TIRES ($${KK.UPGRADES.mudTires.price.toLocaleString()})</button>`
            : ""}
        </div>
      </div>` : "";

    // Calculate quick full-service repair & fuel costs (scales with Bukhanka surplus, Rookie Insurance & Rank discounts!)
    const repMult = g.getEffectiveRepairMult ? g.getEffectiveRepairMult(spec) : (spec.repairCostMult || 1.0);
    const fuelMult = g.getEffectiveFuelMult ? g.getEffectiveFuelMult(spec) : (spec.fuelCostMult || 1.0);
    let totalRepairCost = Math.ceil((vs.health.mudClog * 2 + Math.abs(vs.health.tieRodBias) * 900 + (100 - vs.health.body) * 4 + (100 - vs.health.tires) * 5) * repMult);
    let hpSum = 0, hpCnt = 0;
    for (const pid of Object.keys(KK.PARTS_CATALOG)) {
      const php = vs.parts[pid].hp;
      hpSum += php; hpCnt++;
      totalRepairCost += Math.ceil((100 - php) * (KK.PARTS_CATALOG[pid].basePrice * 0.008) * repMult);
    }
    const avgHp = hpCnt > 0 ? Math.round(hpSum / hpCnt) : 100;
    const avgCol = avgHp >= 80 ? "#2de08b" : (avgHp >= 45 ? "#ffd166" : "#ff3b5c");
    const fuelCost = Math.ceil(Math.max(0, spec.fuelCapacity - vs.fuel) * 3.5 * fuelMult);
    const washCost = g.getWashCost ? g.getWashCost() : 50;
    const tireCost = g.getTireRestockCost ? g.getTireRestockCost() : 300;
    const dirtPct = Math.round((vs.dirtLevel || 0) * 100);
    const hlL = Math.round(vs.health.headlightL ?? 100);
    const hlR = Math.round(vs.health.headlightR ?? 100);
    const curEng = KK.ENGINES[vs.engineId] || KK.ENGINES[spec.stockEngineId];
    const isArmedActive = !!(spec.isTracked || ["t72", "bm21", "shilka", "pzkpfw_140a4", "harimau", "komodo_std", "komodo_turret", "btr80"].includes(vs.vehicleId));
    const isBukhanka = (vs.vehicleId === "uaz452");
    const isRookie = g.isRookieProtected ? g.isRookieProtected() : false;
    const reliefSt = g.canClaimReliefGrant ? g.canClaimReliefGrant() : { eligible: false, cooldownSec: 0 };

    // Persistent Unified Service Strip across ALL Garage tabs
    const serviceStripHtml = `
      <div class="garage-service-strip">
        <div class="garage-rig-summary">
          <strong>${spec.name}</strong>
          <span class="small muted">• ${curEng ? curEng.name : ""} • Avg HP: <b style="color:${avgCol};">${avgHp}%</b> • Lights L:${hlL}% R:${hlR}%</span>
          ${isBukhanka ? `<span class="badge" style="background:#1a3626;color:#4ade80;border:1px solid #2de08b66;">🔧 SOVIET SURPLUS (-82%)</span>` : ""}
          ${isRookie ? `<span class="badge" style="background:#1c2d42;color:#38bdf8;border:1px solid #38bdf866;">🛡 ROOKIE INS. (-50%)</span>` : ""}
        </div>
        <div class="garage-service-actions">
          ${reliefSt.eligible ? `<button class="btn accent small tut-highlight-pulse" onclick="window.__GAME__.claimReliefGrant()">🏛 +$2,500 RELIEF GRANT</button>` : ""}
          <button class="btn primary small" onclick="window.__GAME__.washVehicle()">🧼 WASH (${dirtPct}% • $${washCost})</button>
          <button class="btn accent small" onclick="window.__GAME__.garageFullRepair(${totalRepairCost})">🔧 OVERHAUL ($${totalRepairCost.toLocaleString()})</button>
          <button class="btn small" onclick="window.__GAME__.garageRefuel(${fuelCost})">⛽ ${vs.fuel.toFixed(0)}/${spec.fuelCapacity}L ($${fuelCost})</button>
          <button class="btn small" onclick="window.__GAME__.garageRestockTires()">⭕ SPARES (${vs.spareTires || 0} • $${tireCost})</button>
          ${isArmedActive ? `<button class="btn primary small" onclick="window.__GAME__.resupplyTankAmmo()">💣 ORDNANCE ${vs.vehicleId === "pzkpfw_140a4" ? "(FREE)" : "($1,800)"}</button>` : ""}
        </div>
      </div>`;

    // Unmount 3D canvas whenever switching to non-3D tabs
    if (this.garageTab !== "blueprint" && this.garageTab !== "cosmetics") {
      if (KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) KK.GarageBlueprint.unmount3D();
    }

    // 1. MANUFACTURER DEALERSHIP & PERSONAL GARAGE TAB
    if (this.garageTab === "fleet") {
      const sb = this.selectedBrand;
      const gSearch = (this.garageSearch || "").trim().toLowerCase();
      const gClass = this.garageClassFilter || "all";
      const gSort = this.garageSort || "price_asc";

      const classifyVeh = (v) => {
        const c = (v.category || "").toLowerCase();
        if (v.isTracked || c.includes("military") || c.includes("mbt") || c.includes("apc") || c.includes("rocket") || c.includes("tank") || c.includes("anti-air")) return "military";
        if (c.includes("hyper") || c.includes("super") || c.includes("gt") || c.includes("track")) return "supercar";
        if (c.includes("rally") || c.includes("sport") || c.includes("drift") || c.includes("jdm") || c.includes("sedan") || c.includes("coupe")) return "sport";
        if (c.includes("truck") || c.includes("6x6") || c.includes("8x8") || c.includes("heavy") || c.includes("cargo") || c.includes("tractor") || c.includes("haul")) return "truck";
        return "offroad";
      };

      const renderVehicleCard = (vid) => {
        const s = KK.VEHICLES[vid], owned = !!g.ownedVehicles[vid], active = (vs.vehicleId === vid);
        const eng = KK.ENGINES[s.stockEngineId];
        const ownedState = g.ownedVehicles[vid];
        const installedEng = ownedState ? (KK.ENGINES[ownedState.engineId] || eng) : eng;
        const mfr = KK.MANUFACTURERS[s.brand];
        return `<div class="card ${active ? "selected" : ""}">
          <div class="card-head">
            <div style="display:flex;align-items:center;gap:7px;">
              ${mfr ? `<span class="mini-brand-logo">${mfr.logoSvg}</span>` : ""}
              <strong>${s.name}</strong>
            </div>
            <span class="badge">${s.category}</span>
          </div>
          <p class="small muted">${s.desc}</p>
          <div class="stat-row"><span>Engine: <b style="color:#00e5ff;">${installedEng.layout}</b></span></div>
          <div class="stat-row"><span>Power: <b>${installedEng.stockHp} HP / ${installedEng.baseTorqueNm} Nm</b></span><span>Steer: <b>${s.maxSteerDeg}°</b></span></div>
          <div class="stat-row"><span>Susp: <b style="color:#ffd166;">${s.suspensionType.split("(")[0].trim()}</b></span></div>
          <div class="stat-row"><span>Mass: <b>${s.massKg} kg</b></span><span>Bed: <b>${s.cargoSlots}</b></span><span>Gears: <b>${s.defaultGears.length}-Spd</b></span></div>
          <div class="card-actions">${active ? `<span class="tag-ok">✓ ACTIVE RIG</span>` : (owned
            ? `<button class="btn primary" onclick="window.__GAME__.switchVehicle('${vid}')">SELECT RIG</button>`
            : `<button class="btn accent" onclick="window.__GAME__.buyVehicle('${vid}')">BUY $${s.price.toLocaleString()}</button>`)}</div></div>`;
      };

      let html = `
        <div class="sub-tabs" style="margin-bottom:10px;">
          <button class="sub-tab-btn ${sb === null ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand=null; window.__GAME__.ui.renderGarage();">🏢 BRAND DEALERSHIPS</button>
          <button class="sub-tab-btn ${sb === "owned" ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand='owned'; window.__GAME__.ui.renderGarage();">🔑 MY GARAGE (${Object.keys(g.ownedVehicles).length})</button>
          <button class="sub-tab-btn ${sb === "all" ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand='all'; window.__GAME__.ui.renderGarage();">🚘 ALL ${Object.keys(KK.VEHICLES).length} VEHICLES</button>
          ${sb && sb !== "owned" && sb !== "all" && KK.MANUFACTURERS[sb] ? `<span class="badge" style="margin-left:auto;">SHOWROOM: ${KK.MANUFACTURERS[sb].name.toUpperCase()}</span>` : ""}
        </div>`;

      if (sb === null) {
        // Clickable Manufacturer Brand Cards with Custom SVG Logos!
        const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
        html += `<div class="brand-dealer-grid">`;
        for (const bid of Object.keys(KK.MANUFACTURERS)) {
          const m = KK.MANUFACTURERS[bid];
          if (m.devOnly && !isDev) continue;
          const models = Object.values(KK.VEHICLES).filter((v) => v.brand === bid && (!v.devOnly || isDev) && (!v.secretUnlock || !!g.ownedVehicles[v.id]));
          if ((m.secretOnly || m.devOnly) && models.length === 0) continue;
          const ownedCnt = models.filter((v) => !!g.ownedVehicles[v.id]).length;
          html += `
            <div class="brand-dealer-card" style="border-color:${m.color}66;" onclick="window.__GAME__.ui.selectedBrand='${bid}'; window.__GAME__.ui.renderGarage();">
              <div class="brand-logo-wrap">${m.logoSvg}</div>
              <div class="brand-dealer-name">${m.name}</div>
              <div class="small muted">${m.country} • ${models.length} model${models.length > 1 ? "s" : ""}</div>
              <div class="small" style="color:${m.color};margin-top:2px;">${m.tagline}</div>
              ${ownedCnt > 0 ? `<span class="tag-ok" style="margin-top:4px;">${ownedCnt} OWNED</span>` : ""}
            </div>`;
        }
        html += `</div>`;
      } else {
        const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
        const classChip = (cid, lbl) => `<button class="btn small ${gClass === cid ? "primary" : ""}" onclick="window.__GAME__.ui.garageClassFilter='${cid}'; window.__GAME__.ui.renderGarage();">${lbl}</button>`;
        html += `
          <div class="garage-filter-bar">
            <input id="garage-search-input" type="text" class="admin-search" placeholder="Search vehicles, brands, engines..." value="${this.garageSearch || ""}"
              oninput="window.__GAME__.ui.garageSearch=this.value; window.__GAME__.ui.renderGarage(); const el=document.getElementById('garage-search-input'); if(el){el.focus(); el.setSelectionRange(el.value.length, el.value.length);}" />
            <div class="garage-filter-chips">
              ${classChip("all", "ALL")}
              ${classChip("offroad", "4×4")}
              ${classChip("truck", "TRUCK")}
              ${classChip("sport", "RALLY/SPORT")}
              ${classChip("supercar", "SUPERCAR")}
              ${classChip("military", "MILITARY")}
            </div>
            <select style="padding:5px 8px;background:#101820;color:#e2e8f0;border:1px solid #334155;border-radius:5px;font-size:11px;font-weight:700;"
              onchange="window.__GAME__.ui.garageSort=this.value; window.__GAME__.ui.renderGarage();">
              <option value="price_asc" ${gSort === "price_asc" ? "selected" : ""}>Sort: Price ↑</option>
              <option value="price_desc" ${gSort === "price_desc" ? "selected" : ""}>Sort: Price ↓</option>
              <option value="hp_desc" ${gSort === "hp_desc" ? "selected" : ""}>Sort: Power ↓</option>
              <option value="name_asc" ${gSort === "name_asc" ? "selected" : ""}>Sort: A–Z</option>
            </select>
          </div>`;

        let list = Object.keys(KK.VEHICLES).filter((vid) => {
          const vDef = KK.VEHICLES[vid];
          if (vDef.devOnly && !isDev) return false;
          if (vDef.secretUnlock && !g.ownedVehicles[vid]) return false;
          if (sb === "owned" && !g.ownedVehicles[vid]) return false;
          if (sb !== "all" && sb !== "owned" && vDef.brand !== sb) return false;
          if (gClass !== "all" && classifyVeh(vDef) !== gClass) return false;
          if (gSearch) {
            const hay = `${vDef.name} ${vDef.category} ${vDef.desc} ${vDef.brand}`.toLowerCase();
            if (!hay.includes(gSearch)) return false;
          }
          return true;
        });

        list.sort((a, b) => {
          const va = KK.VEHICLES[a], vb = KK.VEHICLES[b];
          if (gSort === "price_desc") return (vb.price || 0) - (va.price || 0);
          if (gSort === "hp_desc") {
            const ha = (KK.ENGINES[va.stockEngineId] && KK.ENGINES[va.stockEngineId].stockHp) || 0;
            const hb = (KK.ENGINES[vb.stockEngineId] && KK.ENGINES[vb.stockEngineId].stockHp) || 0;
            return hb - ha;
          }
          if (gSort === "name_asc") return va.name.localeCompare(vb.name);
          return (va.price || 0) - (vb.price || 0);
        });

        html += list.length > 0
          ? `<div class="fleet-grid">` + list.map(renderVehicleCard).join("") + `</div>`
          : `<div class="info-box muted" style="text-align:center;padding:24px;">No vehicles match your filter. Try clearing the search or switching class!</div>`;
      }
      body.innerHTML = tutBannerHtml + serviceStripHtml + html;
      return;
    }

    // 2. INTERACTIVE 3D X-RAY & 2D CAR BLUEPRINT WORKBENCH TAB
    if (this.garageTab === "blueprint" || this.garageTab === "engine" || this.garageTab === "transmission" || this.garageTab === "suspension") {
      if (this.garageTab !== "blueprint") this.garageTab = "blueprint";
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderWorkbench(this, vs, spec, totalRepairCost, fuelCost);
      if (KK.GarageBlueprint.mount3D) KK.GarageBlueprint.mount3D(vs, spec, this.selectedModuleId || "engine_swap");
      return;
    }

    // 3. LIVE 3D PAINT, RIMS & STANCE SHOWROOM TAB
    if (this.garageTab === "cosmetics") {
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderCosmeticsStudio(this, vs, spec);
      if (KK.GarageBlueprint.mount3D) KK.GarageBlueprint.mount3D(vs, spec, null, { showroom: true });
      return;
    }

    // 4. UNIFIED TUNING STUDIO, LIVE DYNO & 1-CLICK PRESETS TAB
    if (this.garageTab === "tuning") {
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderTuningStudio(this, vs, spec);
      this.drawDynoChart();
      return;
    }
  }

  // Standalone Town Armory & Gun Shop Modal (100% separate from Garage!)
  renderGunShop() {
    const body = document.getElementById("gunshop-content");
    if (!body) return;
    const g = this.game;
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
    const order = (KK.WEAPON_ORDER || Object.keys(KK.WEAPONS || {})).filter((wid) => {
      const w = KK.WEAPONS && KK.WEAPONS[wid];
      return w && (!w.devOnly || isDev);
    });
    const owned = g.ownedWeapons || { mosin: { mag: 5, reserve: 30 } };
    const eqId = g.equippedWeaponId || null;
    const cards = order.map((wid) => {
      const w = KK.WEAPONS[wid];
      if (!w) return "";
      const st = owned[wid];
      const isOwned = !!st;
      const isEq = (eqId === wid);
      const dmgVal = w.damage || 30;
      const rpmVal = Math.round(60 / Math.max(0.05, w.fireInterval || 0.25));
      const rngVal = w.range || 150;
      const dmgPct = Math.min(100, Math.round(((dmgVal * (w.pellets || 1)) / 120) * 100));
      const rpmPct = Math.min(100, Math.round((rpmVal / 720) * 100));
      const rngPct = Math.min(100, Math.round((rngVal / 400) * 100));
      const magPct = Math.min(100, Math.round((Math.min(100, w.magSize) / 100) * 100));
      return `
        <div class="gun-card ${isEq ? "equipped" : (isOwned ? "owned" : "")}">
          <div class="gun-card-head">
            <div>
              <b style="color:${isEq ? "#2de08b" : "#f8fafc"};font-size:14px;">${w.name}</b>
              <div class="small muted">${w.category} • ${w.caliber} • ${w.auto ? "FULL-AUTO" : "SEMI / BOLT"}</div>
            </div>
            <span class="badge" style="border-color:#ffd166;color:#ffd166;">${isEq ? "EQUIPPED" : (isOwned ? `${st.mag}/${st.reserve} RDS` : (w.price > 0 ? "$" + w.price.toLocaleString() : "STARTER"))}</span>
          </div>
          <p class="small muted" style="margin:6px 0 8px 0;line-height:1.38;">${w.desc}</p>
          <div class="gun-stats">
            <div><span>DMG <b>${dmgVal}${w.pellets > 1 ? "×" + w.pellets : ""}</b></span><div class="gun-stat-bar"><i style="width:${dmgPct}%;background:#ff5c77;"></i></div></div>
            <div><span>ROF <b>${rpmVal} RPM</b></span><div class="gun-stat-bar"><i style="width:${rpmPct}%;background:#ffd166;"></i></div></div>
            <div><span>RNG <b>${rngVal}m</b></span><div class="gun-stat-bar"><i style="width:${rngPct}%;background:#00e5ff;"></i></div></div>
            <div><span>MAG <b>${w.magSize} rds</b></span><div class="gun-stat-bar"><i style="width:${magPct}%;background:#2de08b;"></i></div></div>
          </div>
          <div class="card-actions" style="margin-top:9px;display:flex;gap:6px;flex-wrap:wrap;">
            ${isOwned
              ? `${isEq
                  ? `<button class="btn warn small" onclick="window.__GAME__.equipWeapon(null)">✋ HOLSTER</button>`
                  : `<button class="btn primary small" onclick="window.__GAME__.equipWeapon('${wid}')">🔫 EQUIP</button>`}
                 <button class="btn accent small" onclick="window.__GAME__.buyWeaponAmmo('${wid}')">+${w.ammoPack || 20} AMMO ($${w.ammoPrice || 200})</button>`
              : `<button class="btn accent small" onclick="window.__GAME__.buyWeapon('${wid}')">BUY WEAPON ($${w.price.toLocaleString()})</button>`}
          </div>
        </div>`;
    }).join("");
    body.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-color:rgba(255,92,119,0.5);">
        <div><b>🔫 OBLAST TOWN ARMORY &amp; GUN SHOP</b> — ${order.length} firearms &amp; launchers, 6 tactical body armor tiers &amp; field medkits. Press <b>[E]</b> on foot to equip.</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="garage-cash-pill" style="margin-left:0;">$${Math.round(g.money).toLocaleString()}</span>
          <button class="btn accent small" onclick="window.__GAME__.buyMedkit()">🩹 MEDKIT (FULL HP • $150)</button>
          ${eqId ? `<button class="btn warn small" onclick="window.__GAME__.equipWeapon(null)">✋ HOLSTER</button>` : ""}
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div style="font-family:monospace;font-size:11px;font-weight:900;color:#38bdf8;letter-spacing:0.8px;margin-bottom:6px;">🛡️ TACTICAL BODY ARMOR RACK (CURRENT: ${Math.round(g.playerArmor || 0)} / ${Math.round(g.playerArmorMax || 100)} AP)</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:7px;">
          ${(KK.BODY_ARMOR_ORDER || []).map((aid) => {
            const a = KK.BODY_ARMORS[aid];
            const isCur = (g.playerArmorTier === aid && (g.playerArmor || 0) > 0);
            const isFull = isCur && (g.playerArmor || 0) >= a.maxAp;
            return `
              <div class="card" style="padding:8px 10px;border-color:${isCur ? a.color : "#26394d"};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <b style="color:${a.color};font-size:12.5px;">${a.name}</b>
                  <span class="badge" style="border-color:${a.color};color:${a.color};font-size:10px;">${a.maxAp} AP</span>
                </div>
                <div class="small muted" style="margin:3px 0 6px;font-size:11px;">${a.desc}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-family:monospace;font-size:10.5px;color:#cbd5e1;margin-bottom:6px;">
                  <span>Ballistic -${Math.round(a.ballisticMit * 100)}%</span>
                  <span>Blast -${Math.round(a.blastMit * 100)}%</span>
                </div>
                <button class="btn ${isCur ? "primary" : "accent"} small" style="width:100%;" onclick="window.__GAME__.buyBodyArmor('${aid}')" ${isFull ? "disabled" : ""}>
                  ${isFull ? "✓ EQUIPPED (100%)" : (isCur ? `REFILL $${Math.round(a.price * 0.65).toLocaleString()}` : `EQUIP ($${a.price.toLocaleString()})`)}
                </button>
              </div>`;
          }).join("")}
        </div>
      </div>
      <div class="gunshop-grid">${cards}</div>`;
  }

  selectBlueprintModule(modId) {
    this.selectedModuleId = modId;
    const inspEl = document.getElementById("bp-inspector-panel");
    if (this.garageTab === "blueprint" && KK.GarageBlueprint && KK.GarageBlueprint.viewMode === "3d" && inspEl && KK.GarageBlueprint._xrayRig) {
      const vs = KK.ensurePartsInitialized(this.game.vehicle.vState);
      const spec = KK.VEHICLES[vs.vehicleId];
      inspEl.innerHTML = KK.GarageBlueprint._renderInspector(this, modId, vs, spec);
      if (KK.GarageBlueprint.setSelectedMod) KK.GarageBlueprint.setSelectedMod(modId);
      return;
    }
    this.renderGarage();
  }

  drawDynoChart() {
    const cv = document.getElementById("dyno-canvas");
    if (!cv) return;
    const ctx = cv.getContext("2d"), w = cv.width, h = cv.height;
    ctx.fillStyle = "#0e141b"; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#1f2c3a"; ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const vs = this.game.vehicle.vState, eng = KK.ENGINES[vs.engineId];
    const maxB = (vs.upgrades.turboKit || vs.upgrades.twinTurboKit) ? vs.tuning.boostPsi : (eng.stockTurbo ? Math.min(eng.stockBoostPsi || 14, vs.tuning.boostPsi) : 0);
    const probe = KK.computeEngineOutput(vs, eng.idleRpm, 1.0, 0);
    const effRed = probe.redline;

    let peakHp = 0, peakTq = 0; const ptsHp = [], ptsTq = [];
    for (let i = 0; i <= 45; i++) {
      const rpm = eng.idleRpm + (i / 45) * (effRed - eng.idleRpm);
      const spool = Math.min(1, Math.max(0, (rpm - eng.idleRpm * 1.2) / (effRed * 0.4)));
      const out = KK.computeEngineOutput(vs, rpm, 1.0, maxB * spool);
      if (out.hp > peakHp) peakHp = out.hp;
      if (out.torqueNm > peakTq) peakTq = out.torqueNm;
      ptsHp.push(out.hp); ptsTq.push(out.torqueNm);
    }
    const maxScale = Math.max(300, Math.ceil(Math.max(peakHp, peakTq) / 100) * 100 + 80);
    const drawCurve = (arr, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let i = 0; i < arr.length; i++) {
        const px = 12 + (i / (arr.length - 1)) * (w - 24), py = h - 20 - (arr[i] / maxScale) * (h - 40);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    };
    drawCurve(ptsTq, "#ffb703"); drawCurve(ptsHp, "#00e5ff");
    ctx.fillStyle = "#00e5ff"; ctx.font = "bold 12px monospace"; ctx.fillText(`PEAK: ${Math.round(peakHp)} HP`, 12, 16);
    ctx.fillStyle = "#ffb703"; ctx.fillText(`TORQUE: ${Math.round(peakTq)} Nm`, 145, 16);
    ctx.fillStyle = "#8a9bae"; ctx.font = "10.5px monospace";
    ctx.fillText(`${eng.idleRpm} RPM`, 10, h - 5); ctx.fillText(`REDLINE ${effRed} RPM`, w - 122, h - 5);
  }

  // ==========================================================================
  // LOCAL COURIER PROFILE & LEADERBOARD MODAL (100% BROWSER SAVE — NO SIGN-IN)
  // ==========================================================================
  async renderAccountModal() {
    const el = document.getElementById("account-content");
    if (!el) return;
    const g = this.game;
    const curCs = ((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;");

    el.innerHTML = `
      <div class="two-col">
        <div>
          <h4>COURIER PROFILE (LOCAL SAVE)</h4>
          <div class="info-box" style="margin-bottom:10px;">
            <div><b>Callsign:</b> <span style="color:#2de08b;">${curCs}</span></div>
            <div><b>Balance:</b> $${Math.floor(g.money).toLocaleString()}</div>
            <div><b>Deliveries Completed:</b> ${g.stats.deliveries}</div>
            <div><b>Odometer:</b> ${g.stats.distanceKm.toFixed(1)} km</div>
            <div class="small muted" style="margin-top:4px;">No account needed — fleet, cash &amp; armory save automatically in your browser!</div>
            <div class="slider-group" style="margin-top:10px;"><label>Radio Callsign:</label>
              <input id="acc-user-in" class="text-in" type="text" maxlength="18" placeholder="e.g. ComradeDrift" value="${curCs}" /></div>
            <div class="btn-row" style="margin-top:8px;">
              <button class="btn primary small" onclick="const inp=document.getElementById('acc-user-in'); const cs=(inp&&inp.value.trim())?inp.value.trim().slice(0,18):'DRIVER'; if(window.__GAME__.network) window.__GAME__.network.callsign=cs; try{localStorage.setItem('kk_callsign',cs);}catch(_){} const hc=document.getElementById('lan-callsign-input'); if(hc) hc.value=cs; if(window.__GAME__._saveProgress) window.__GAME__._saveProgress(true); window.__GAME__.ui.toast('Callsign & local profile saved!'); window.__GAME__.ui.renderAccountModal();">SAVE CALLSIGN &amp; PROGRESS</button>
            </div>
          </div>
        </div>
        <div>
          <h4>BROWSER DRIVER LEADERBOARD</h4>
          <div id="leaderboard-box" class="upgrade-list"><span class="small muted">Loading local leaderboard...</span></div>
        </div>
      </div>`;

    const lb = await g.network.fetchLeaderboard();
    const box = document.getElementById("leaderboard-box");
    if (!box) return;
    if (!lb.ok || !lb.drivers || lb.drivers.length === 0) {
      box.innerHTML = `<div class="small muted">No local leaderboard entries yet — complete deliveries to climb the ranks!</div>`;
      return;
    }
    box.innerHTML = lb.drivers.map((d, idx) => `
      <div class="upg-row ${d.username.toLowerCase() === curCs.toLowerCase() ? "installed" : ""}">
        <div>
          <b>#${idx + 1} ${d.username}</b>
          <div class="small muted">${d.deliveries} deliveries • ${d.distanceKm} km • ${d.carsOwned} car(s)</div>
        </div>
        <b style="color:#6be89b;font-family:monospace;">$${d.money.toLocaleString()}</b>
      </div>`).join("");
  }

  // ==========================================================================
  // CONTRACTS, MAP, FIELD REPAIR, ENV CONTROLS
  // ==========================================================================
  generateContracts() {
    this.availableContracts = [
      { id: "starter_bridge", title: "Devil's Bridge Test Haul (Starter)", fromTown: 0, toTown: 1, cargoType: "standard", units: 2, reward: 5200, desc: "Haul 2 crates 1.4 km East across the rickety wooden ravine bridge. Watch weight & speed!" },
      { id: "rzhavsk_drums", title: "Flooded Basin Diesel Run", fromTown: 0, toTown: 2, cargoType: "fuel_drums", units: 3, reward: 15500, desc: "Heavy diesel drums to Rzhavsk Depot across Kamenka Creek Ford. Bring a Snorkel!" },
      { id: "klyuchi_fragile", title: "Razorback Seismograph Precision Run", fromTown: 0, toTown: 5, cargoType: "fragile", units: 2, reward: 31000, desc: "Ultra-fragile lab instruments up sheer cliff switchbacks. Every pothole slam cuts payout!" },
      { id: "gorge_med_sprint", title: "Rally Express Medical Sprint — Gorge", fromTown: 0, toTown: 3, cargoType: "medical", units: 2, reward: 26000, desc: "Perfect for WRX STI / Evo IX / Range Rover — high-speed medical sprint across Krasny Gorge!" },
      { id: "taiga_timber_gen", title: "Heavy Generator Expedition — Black Timber", fromTown: 1, toTown: 4, cargoType: "generator", units: 4, reward: 38000, desc: "Massive multi-ton generator haul through knee-deep mud bogs & deer-infested taiga." },
      { id: "volchya_extreme", title: "45km Extreme Frontier Run — Volchya Outpost", fromTown: 0, toTown: 7, cargoType: "generator", units: 3, reward: 62000, desc: "True long-haul 100km-scale Slavic madness across rivers, mud, and mountain passes." },
      { id: "taiga_log_haul", title: "Heavy Timber Log Run (Requires Log Trailer or Kamstroy)", fromTown: 1, toTown: 0, cargoType: "logs", units: 4, reward: 22500, desc: "Haul giant felled pine logs out of Klaxon Stalker forest! Buy/hitch a Log Trailer below OR drive a Kamstroy K-4310!" },
      { id: "vulkan_log_expedition", title: "Volcanic Geothermal Timber & Drill Haul (T-Rex Zone)", fromTown: 0, toTown: 9, cargoType: "logs", units: 4, reward: 34000, desc: "Deliver massive support logs into smoking Mt. Vulkan Caldera! Requires Log Trailer or KamAZ." },
      { id: "captain_slow_beer_run", title: "Captain Slow's Craft Beer Run (To Captain Slow's Pub)", fromTown: 0, toTown: 0, toBar: true, cargoType: "beer", units: 3, reward: 7800, desc: "Haul 3 kegs of cold craft ale 1.3 km West from Kamenka HQ to Captain Slow's Pub! Smooth driving keeps the beer intact." },
      { id: "captain_slow_beer_long", title: "Alpine Oktoberfest Keg Convoy (Cherny Les -> Captain Slow's Pub)", fromTown: 4, toTown: 0, toBar: true, cargoType: "beer", units: 5, reward: 32500, desc: "Long-haul 25 km beer convoy across forests & bridges to resupply Captain Slow's Pub!" },
      // v18.5 GEOPOLITICAL LORE, SMUGGLER CORRIDOR & TROPIKA ARCHIPELAGO CONTRACTS!
      { id: "syndicate_smuggler_run", title: "Frozen Syndicate Corridor (Borey Port -> Coral Smuggler's Cay)", fromTown: 12, toTown: 13, cargoType: "contraband", units: 4, reward: 96000, desc: "High-payout black-market run skirting Site-140's Geiger rim! Swap stripped Severnyy Arctic alloys at Coral Smuggler's Cay." },
      { id: "einheit_core_rush", title: "Project EINHEIT Hydraulic Core Rush (Steppe Logistics -> Savanna Marina)", fromTown: 18, toTown: 19, cargoType: "einheit_core", units: 2, reward: 48000, desc: "Silver Directive urgent delivery: transport a titanium hydraulic core module to keep EINHEIT-03 combat-ready against coastal kaiju!" },
      { id: "tropika_spice_alliance", title: "Southern Defense Pact Spice & Rice Convoy (Pulau Rempah -> Zolotoy City)", fromTown: 26, toTown: 11, cargoType: "spices_rice", units: 4, reward: 92000, desc: "Inter-island maritime haul! Ferry fresh cloves & sawah rice from Pulau Rempah across the southern sea to Zolotoy City." },
      { id: "batu_api_climb", title: "Pulau Batu Api Basalt Ridge Haul (North Port -> Desa Karang Selatan)", fromTown: 27, toTown: 28, cargoType: "standard", units: 3, reward: 22000, desc: "Steep Tropikan jungle switchback run across Tropika's largest outer volcanic island." },
      { id: "kelapa_rubber_bales", title: "West Strait Rubber Bales (Pulau Kelapa -> Palma Bay Port)", fromTown: 29, toTown: 10, cargoType: "spices_rice", units: 3, reward: 54000, desc: "Ship cured Tropikan rubber bales from Pulau Kelapa Barat to Palma Bay for Southern Defense Cooperative armored tires." },
      // Official Southern Pact + Grey-Market Coral Cay Night Runs!
      { id: "southern_pact_rubber_sonar", title: "Official Pact Lifeline (Palma Bay Rubber -> Savanna Marina)", fromTown: 10, toTown: 19, cargoType: "einheit_core", units: 4, reward: 98000, desc: "Two-way alliance lifeline: haul vulcanized tank track pads, sawah rice & hydrophone sonar buoy cells to Zolotoy Marina!" },
      { id: "pindad_armor_parts", title: "PT Pindad Factory Armor Parts (Pulau Batu Api -> Zolotoy City)", fromTown: 27, toTown: 11, cargoType: "generator", units: 3, reward: 89000, desc: "Deliver precision Harimau/Komodo drivetrain assemblies from PT Pindad Works on Pulau Batu Api to Zolotoy!" },
      { id: "coral_cay_grey_night", title: "Grey-Market Night Run (Coral Cay -> Kampung Nelayan)", fromTown: 13, toTown: 22, cargoType: "contraband", units: 3, reward: 86000, desc: "Slip unmanifested northern alloy parts past Pulau Naga searchlights from Coral Smuggler's Cay to Tropika's isolated west-coast fishing village!" },
      // Additional Intra-Island Regional Runs (Tropika, Zolotoy Savanna & Arctic) + Long Inter-Island Sea/Air Routes!
      { id: "tropika_volcano_cloves", title: "Gunung Api Clove & Spice Express (Palma Bay -> Danau Merah)", fromTown: 10, toTown: 16, cargoType: "spices_rice", units: 3, reward: 29500, desc: "Intra-island Tropika mountain switchback climb! Haul fresh spices past Desa Kabut & Gunung Api to Danau Merah crater lake." },
      { id: "tropika_bamboo_timber", title: "Bukit Bambu Highland Timber Haul (Kampung Nelayan -> Bukit Bambu)", fromTown: 22, toTown: 24, cargoType: "standard", units: 3, reward: 24000, desc: "Tight muddy Tropika village-to-village climb from the west coast stilt harbor up into the misty bamboo pass." },
      { id: "savanna_metro_express", title: "Zolotoy Ring Expressway VIP Freight (Solnechny -> Zolotoy City)", fromTown: 17, toTown: 11, cargoType: "fragile", units: 3, reward: 34000, desc: "High-speed paved Savanna highway run from Solnechny sky-villas straight into Zolotoy Metropolis." },
      { id: "arctic_radar_supply", title: "Polar Whiteout Radar Supply (Borey Port -> Kholodnyy Peak)", fromTown: 12, toTown: 21, cargoType: "fuel_drums", units: 3, reward: 41000, desc: "Brutal sub-zero Severnyy Arctic climb from Borey Icebreaker Port up to the frozen summit radar array." },
      { id: "mainland_zolotoy_freight", title: "Trans-Oceanic Heavy Freight (Kamenka HQ -> Zolotoy City)", fromTown: 0, toTown: 11, cargoType: "generator", units: 4, reward: 115000, desc: "Epic inter-island cross-ocean logistics run! Ferry heavy Oblast generators from Mainland HQ to Zolotoy Metropolis." },
      { id: "mainland_tropika_med", title: "Oblast-Tropika Emergency Aid (Kamenka HQ -> Palma Bay)", fromTown: 0, toTown: 10, cargoType: "medical", units: 3, reward: 104000, desc: "Urgent cross-ocean medical resupply from Oblast Mainland across the southern sea to Ostrov Tropika." },
      { id: "site140_arctic_salvage", title: "Site-140 Core Salvage Crossing (Site-140 -> Borey Icebreaker Port)", fromTown: 14, toTown: 12, cargoType: "contraband", units: 3, reward: 128000, desc: "Extreme radioactive inter-island sea crossing from the glassed Site-140 sarcophagus across the polar straits to Borey!" }
    ];
  }

  getTownIsland(townId) {
    const id = Number(townId);
    if (id >= 0 && id <= 9) return { id: "mainland", name: "Oblast Mainland", badge: "🏔️ MAINLAND", color: "#38bdf8" };
    if (id === 10 || id === 15 || id === 16 || (id >= 22 && id <= 25)) return { id: "tropika", name: "Ostrov Tropika", badge: "🌴 TROPIKA", color: "#2de08b" };
    if (id === 11 || (id >= 17 && id <= 19)) return { id: "savanna", name: "Zolotoy Savanna", badge: "🏙️ SAVANNA", color: "#ffd166" };
    if (id === 12 || id === 20 || id === 21) return { id: "arctic", name: "Severnyy Arctic", badge: "❄️ ARCTIC", color: "#93c5fd" };
    if (id === 13) return { id: "coral_cay", name: "Coral Cay", badge: "🏝️ CORAL CAY", color: "#22d3ee" };
    if (id === 14) return { id: "site140", name: "Site-140 Isle", badge: "☢️ SITE-140", color: "#a3e635" };
    if (id === 26) return { id: "rempah", name: "Pulau Rempah", badge: "🌶️ PULAU REMPAH", color: "#34d399" };
    if (id === 27 || id === 28) return { id: "batu_api", name: "Pulau Batu Api", badge: "🌋 BATU API", color: "#fb923c" };
    if (id === 29) return { id: "kelapa", name: "Pulau Kelapa", badge: "🥥 PULAU KELAPA", color: "#6ee7b7" };
    if (id === 30) return { id: "naga", name: "Pulau Naga", badge: "🐉 PULAU NAGA", color: "#5eead4" };
    return { id: "mainland", name: "Oblast", badge: "📍 OBLAST", color: "#cbd5e1" };
  }

  setContractFilter(f) {
    this.contractFilter = f || "all";
    this.renderContracts();
  }

  setContractSort(s) {
    this.contractSort = s || "val_desc";
    this.renderContracts();
  }

  selectPlayerProfile(peerId) {
    this.selectedPlayerProfileId = peerId || "__SELF__";
    this.renderOnlinePlayers();
  }

  _getProfileAvatarUrl(faceId, skinHex) {
    if (!this._profFaceCache) this._profFaceCache = {};
    const k = `${faceId || "m_stoic"}|${skinHex || "#e6b89c"}`;
    if (this._profFaceCache[k]) return this._profFaceCache[k];
    if (KK.VehicleBuilder && KK.VehicleBuilder.createCharacterFaceTexture) {
      const tex = KK.VehicleBuilder.createCharacterFaceTexture(faceId || "m_stoic", skinHex || "#e6b89c");
      if (tex && tex.image && tex.image.toDataURL) {
        const url = tex.image.toDataURL("image/png");
        this._profFaceCache[k] = url;
        tex.dispose();
        return url;
      }
    }
    return "";
  }

  renderOnlinePlayers() {
    const el = document.getElementById("players-content");
    if (!el) return;
    const g = this.game;
    const net = g.network;
    const friends = g.friendsList || {};
    const apSelf = g.planes && g.planes.activePlane;
    const abSelf = g.boats && g.boats.activeBoat;
    const myX = apSelf ? apSelf.gx : (abSelf ? abSelf.gx : (g.onFoot ? g.playerFoot.x : g.vehicle.pos.x));
    const myZ = apSelf ? apSelf.gz : (abSelf ? abSelf.gz : (g.onFoot ? g.playerFoot.z : g.vehicle.pos.z));
    const myActive = apSelf ? ("✈ " + apSelf.spec.name) : (abSelf ? ("⚓ " + abSelf.spec.name) : (g.onFoot ? "On Foot" : ((KK.VEHICLES[g.activeVehicleId] && KK.VEHICLES[g.activeVehicleId].name) || g.activeVehicleId)));
    const myBiome = g.world ? g.world.getBiomeName(myX, myZ) : "Oblast";
    const myProf = g.getLocalProfileSummary ? g.getLocalProfileSummary() : { cash: Math.floor(g.money), nw: Math.floor(g.money), del: g.stats.deliveries || 0, km: +(g.stats.distanceKm || 0).toFixed(1), lv: 1, xp: 0, ach: [], vehs: Object.keys(g.ownedVehicles || {}), pls: [], bts: [], guns: ["mosin"], face: "m_stoic", skin: "#e6b89c", gen: "male" };

    // Merge roster + remotePlayers so every connected driver appears cleanly
    const peerMap = new Map();
    if (net && Array.isArray(net.roster)) {
      for (const r of net.roster) {
        if (!r || !r.peerId || r.peerId === net.peerId) continue;
        peerMap.set(r.peerId, { peerId: r.peerId, callsign: r.callsign || r.peerId, isHost: !!r.isHost, rp: null });
      }
    }
    if (net && net.remotePlayers) {
      for (const [pid, rp] of net.remotePlayers.entries()) {
        const cur = peerMap.get(pid) || { peerId: pid, callsign: rp.callsign || pid, isHost: false, rp: null };
        cur.callsign = rp.callsign || cur.callsign;
        cur.rp = rp;
        peerMap.set(pid, cur);
      }
    }

    if (!this.selectedPlayerProfileId || (this.selectedPlayerProfileId !== "__SELF__" && !peerMap.has(this.selectedPlayerProfileId))) {
      this.selectedPlayerProfileId = "__SELF__";
    }
    const selId = this.selectedPlayerProfileId;
    const totalOnline = 1 + peerMap.size;
    const isOnline = !!(net && net.mode !== "offline");

    const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    const getRankDef = (lv) => (KK.RANKS || []).find((r) => r.level === (lv || 1)) || { level: 1, title: "Oblast Rookie", badge: "🥉", color: "#94a3b8", xp: 0 };

    // Build modern scoreboard rows (YOU + Online Peers)
    const myRank = getRankDef(myProf.lv);
    const myCs = (net && net.callsign) || localStorage.getItem("kk_callsign") || "DRIVER";
    let rowsHtml = `
      <div class="sb-row ${selId === "__SELF__" ? "active" : ""}" onclick="window.__GAME__.ui.selectPlayerProfile('__SELF__')">
        <div class="sb-cell-player">
          <div class="sb-avatar-wrap">
            <img class="sb-avatar" src="${this._getProfileAvatarUrl(myProf.face, myProf.skin)}" alt="YOU" />
            <span class="sb-status-dot online"></span>
          </div>
          <div class="sb-name-col">
            <div class="sb-name-line">
              <span class="sb-callsign self">${esc(myCs)}</span>
              <span class="sb-pill you">YOU</span>
              ${net && net.isHost ? '<span class="sb-pill host">HOST</span>' : ""}
            </div>
            <div class="sb-subline">${myRank.badge} Lv.${myRank.level} ${esc(myRank.title)}</div>
          </div>
        </div>
        <div class="sb-cell-veh">${esc(myActive)}</div>
        <div class="sb-cell-loc">${esc(myBiome)}</div>
        <div class="sb-cell-meta">
          <span class="sb-cash">$${myProf.cash.toLocaleString()}</span>
          <span class="sb-dist">LOCAL</span>
        </div>
      </div>`;

    for (const p of peerMap.values()) {
      const rp = p.rp;
      const safePid = esc(p.peerId);
      const safeCs  = esc(p.callsign);
      const fKey    = String(p.callsign || p.peerId).trim().toLowerCase();
      const isFr    = !!friends[fKey];
      const pr      = (rp && rp.profile) || null;
      const rk      = getRankDef(pr ? pr.lv : 1);
      const activeR = (rp && rp.plane && KK.PLANES[rp.plane.id]) ? ("✈ " + KK.PLANES[rp.plane.id].name)
        : ((rp && rp.boat && KK.BOATS[rp.boat.id]) ? ("⚓ " + KK.BOATS[rp.boat.id].name)
        : (rp && rp.onFoot ? "On Foot"
        : (rp ? ((KK.VEHICLES[rp.vehicleId] && KK.VEHICLES[rp.vehicleId].name) || rp.vehicleId) : "Connecting...")));
      const locTxt  = (rp && g.world) ? g.world.getBiomeName(rp.gx, rp.gz) : "Syncing...";
      const distM   = rp ? Math.hypot(rp.gx - myX, rp.gz - myZ) : null;
      const distTxt = distM !== null ? (distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${Math.round(distM)} m`) : "...";
      rowsHtml += `
        <div class="sb-row ${selId === p.peerId ? "active" : ""}" onclick="window.__GAME__.ui.selectPlayerProfile('${safePid}')">
          <div class="sb-cell-player">
            <div class="sb-avatar-wrap">
              <img class="sb-avatar" src="${this._getProfileAvatarUrl(pr ? pr.face : "m_stoic", pr ? pr.skin : "#e6b89c")}" alt="${safeCs}" />
              <span class="sb-status-dot ${rp ? "online" : "sync"}"></span>
            </div>
            <div class="sb-name-col">
              <div class="sb-name-line">
                <span class="sb-callsign">${safeCs}</span>
                ${p.isHost ? '<span class="sb-pill host">HOST</span>' : ""}
                ${isFr ? '<span class="sb-pill friend">★ FRIEND</span>' : ""}
                ${(rp && rp.wantedStars > 0) ? `<span class="sb-pill wanted">${"★".repeat(rp.wantedStars)}</span>` : ""}
              </div>
              <div class="sb-subline">${rk.badge} Lv.${rk.level} ${esc(rk.title)}</div>
            </div>
          </div>
          <div class="sb-cell-veh">${esc(activeR)}</div>
          <div class="sb-cell-loc">${esc(locTxt)}</div>
          <div class="sb-cell-meta">
            <span class="sb-cash">${pr ? "$" + pr.cash.toLocaleString() : "LIVE"}</span>
            <span class="sb-dist">${distTxt}</span>
          </div>
        </div>`;
    }

    if (peerMap.size === 0) {
      rowsHtml += `
        <div class="sb-empty-hint">
          <span>🌐</span>
          <div>
            <b>Solo Session Active</b>
            <div class="small muted">Host or join a room from the top-right <b>ONLINE / LAN</b> bar to drive &amp; fly with friends.</div>
          </div>
        </div>`;
    }

    // RIGHT DRAWER: Selected Player Profile Inspector
    const isSelf = (selId === "__SELF__");
    const selPeer = isSelf ? null : peerMap.get(selId);
    const selRp = selPeer ? selPeer.rp : null;
    const prof = isSelf ? myProf : ((selRp && selRp.profile) || {
      cash: 0, nw: 0, del: 0, km: 0, lv: 1, xp: 0, ach: [],
      vehs: selRp && selRp.vehicleId ? [selRp.vehicleId] : [], pls: [], bts: [], guns: ["mosin"],
      face: "m_stoic", skin: "#e6b89c", gen: "male", syncing: true
    });
    const pName = isSelf ? myCs : (selPeer ? selPeer.callsign : "DRIVER");
    const pRank = getRankDef(prof.lv);
    const nextRank = (KK.RANKS || []).find((r) => r.level === pRank.level + 1) || null;
    const xpPct = nextRank ? Math.min(100, Math.round(((prof.xp - pRank.xp) / Math.max(1, nextRank.xp - pRank.xp)) * 100)) : 100;
    const pActive = isSelf ? myActive
      : ((selRp && selRp.plane && KK.PLANES[selRp.plane.id]) ? ("✈ " + KK.PLANES[selRp.plane.id].name)
      : ((selRp && selRp.boat && KK.BOATS[selRp.boat.id]) ? ("⚓ " + KK.BOATS[selRp.boat.id].name)
      : (selRp && selRp.onFoot ? "On Foot"
      : (selRp ? ((KK.VEHICLES[selRp.vehicleId] && KK.VEHICLES[selRp.vehicleId].name) || selRp.vehicleId) : "Connecting..."))));
    const pLoc = isSelf ? myBiome : ((selRp && g.world) ? g.world.getBiomeName(selRp.gx, selRp.gz) : "Syncing...");

    const vehChips = (prof.vehs || []).map((v) => `<span class="sb-chip">🚗 ${esc((KK.VEHICLES[v] && KK.VEHICLES[v].name) || v)}</span>`).join("");
    const plChips  = (prof.pls || []).map((p) => `<span class="sb-chip plane">✈ ${esc((KK.PLANES[p] && KK.PLANES[p].name) || p)}</span>`).join("");
    const btChips  = (prof.bts || []).map((b) => `<span class="sb-chip boat">⚓ ${esc((KK.BOATS[b] && KK.BOATS[b].name) || b)}</span>`).join("");
    const gunChips = (prof.guns || []).map((w) => `<span class="sb-chip gun">🔫 ${esc((KK.WEAPONS[w] && KK.WEAPONS[w].name) || w)}</span>`).join("");

    const achSet = new Set(prof.ach || []);
    const allAch = KK.ACHIEVEMENTS || [];
    const unlockedAch = allAch.filter((a) => achSet.has(a.id));
    const achHtml = unlockedAch.length > 0
      ? unlockedAch.map((a) => `<span class="sb-ach-pill" title="${esc(a.name)}: ${esc(a.desc)}">${a.icon} ${esc(a.name)}</span>`).join("")
      : `<span class="small muted">No achievements unlocked yet.</span>`;

    let actionsHtml = "";
    if (isSelf) {
      actionsHtml = `
        <div class="sb-actions">
          <button class="btn primary small" onclick="window.__GAME__.ui.envTab='ranks'; window.__GAME__.ui.openModal('env');">🏆 RANKS &amp; PERKS</button>
          <button class="btn accent small" onclick="window.__GAME__.ui.closeModal(); window.__GAME__.startMenu.activeTab='character'; window.__GAME__.startMenu.open();">🧑 CUSTOMIZE AVATAR</button>
        </div>`;
    } else if (selPeer) {
      const safePid = esc(selPeer.peerId);
      const safeCs = esc(selPeer.callsign);
      const fKey = String(selPeer.callsign || selPeer.peerId).trim().toLowerCase();
      const isFr = !!friends[fKey];
      const inpId = "cash-amt-" + selPeer.peerId.replace(/[^a-zA-Z0-9_-]/g, "");
      actionsHtml = `
        <div class="sb-actions">
          ${selRp ? `<button class="btn primary small" onclick="window.__GAME__.setWaypoint(${selRp.onFoot ? selRp.footX : (selRp.plane ? selRp.plane.x : selRp.gx)}, ${selRp.onFoot ? selRp.footZ : (selRp.plane ? selRp.plane.z : selRp.gz)}, '${safeCs}'); window.__GAME__.ui.closeModal();">📍 GPS</button>` : ""}
          ${selRp ? `<button class="btn accent small" onclick="window.__GAME__.teleportToFriend('${safePid}')">⚡ TELEPORT</button>` : ""}
          <button class="btn small ${isFr ? "warn" : "accent"}" onclick="window.__GAME__.toggleFriend('${safePid}', '${safeCs}')">${isFr ? "★ UNFRIEND" : "+ FRIEND"}</button>
          <button class="btn warn small" onclick="window.__GAME__.placeBountyOnPeer('${safePid}', '${safeCs}', 2500)">🎯 BOUNTY</button>
        </div>
        <div class="sb-transfer-bar">
          <span class="small muted">TRANSFER CASH</span>
          <div class="sb-transfer-inputs">
            <span style="color:#ffd166;font-weight:800;">$</span>
            <input id="${inpId}" type="number" min="1000" step="500" value="1000" />
            <button class="btn primary small" onclick="window.__GAME__.sendCashToPeer('${safePid}', '${safeCs}', document.getElementById('${inpId}').value)">SEND</button>
            <button class="btn small" onclick="window.__GAME__.sendCashToPeer('${safePid}', '${safeCs}', 5000)">$5K</button>
          </div>
        </div>`;
    }

    el.innerHTML = `
      <div class="sb-shell">
        <div class="sb-topbar">
          <div class="sb-server-info">
            <span class="sb-live-dot ${isOnline ? "online" : "solo"}"></span>
            <span class="sb-server-title">${isOnline ? `ROOM ${esc(net.roomCode || "LIVE")}` : "SOLO SANDBOX"}</span>
            <span class="sb-count-pill">${totalOnline} ${totalOnline === 1 ? "PLAYER" : "PLAYERS"}</span>
            ${g.weather ? `<span class="sb-env-pill">${g.weather.getTimeString()} • ${esc(g.weather.weather.toUpperCase())}</span>` : ""}
          </div>
          <div class="sb-key-hint"><kbd>TAB</kbd> or <kbd>ESC</kbd> to close</div>
        </div>

        <div class="sb-grid">
          <div class="sb-table-card">
            <div class="sb-table-head">
              <span>PLAYER</span>
              <span>VEHICLE / STATUS</span>
              <span>REGION</span>
              <span style="text-align:right;">CASH / DIST</span>
            </div>
            <div class="sb-table-body">${rowsHtml}</div>
          </div>

          <div class="sb-inspector-card">
            <div class="sb-hero">
              <img class="sb-hero-avatar" src="${this._getProfileAvatarUrl(prof.face, prof.skin)}" alt="${esc(pName)}" />
              <div class="sb-hero-meta">
                <div class="sb-hero-name-row">
                  <b class="sb-hero-name">${esc(pName)}</b>
                  ${isSelf ? '<span class="sb-pill you">YOU</span>' : ""}
                </div>
                <div class="sb-rank-tag" style="color:${pRank.color};">${pRank.badge} LV.${pRank.level} ${esc(pRank.title)}</div>
                <div class="sb-xp-bar"><div class="sb-xp-fill" style="width:${xpPct}%;background:${pRank.color};"></div></div>
                <div class="sb-hero-sub">${esc(pActive)} &nbsp;•&nbsp; ${esc(pLoc)}</div>
              </div>
            </div>

            ${prof.syncing ? `<div class="small" style="color:#ffd166;margin-bottom:8px;">⏳ Syncing live telemetry...</div>` : ""}

            <div class="sb-kpi-grid">
              <div class="sb-kpi"><small>CASH</small><b style="color:#2de08b;">$${(prof.cash || 0).toLocaleString()}</b></div>
              <div class="sb-kpi"><small>NET WORTH</small><b style="color:#ffd166;">$${(prof.nw || 0).toLocaleString()}</b></div>
              <div class="sb-kpi"><small>DELIVERIES</small><b style="color:#38bdf8;">${prof.del || 0}</b></div>
              <div class="sb-kpi"><small>DISTANCE</small><b>${(prof.km || 0).toFixed(1)} km</b></div>
            </div>

            <div class="sb-sec-title">FLEET &amp; ARMORY <span>${(prof.vehs || []).length}V • ${(prof.pls || []).length}A • ${(prof.guns || []).length}W</span></div>
            <div class="sb-chip-list">${vehChips}${plChips}${btChips}${gunChips || '<span class="small muted">Standard Issue</span>'}</div>

            <div class="sb-sec-title">ACHIEVEMENTS <span>${achSet.size} / ${allAch.length}</span></div>
            <div class="sb-ach-list">${achHtml}</div>

            ${actionsHtml}
          </div>
        </div>
      </div>`;
  }

  renderHangar() {
    const el = document.getElementById("hangar-content");
    if (!el) return;
    const g = this.game;
    const stripObj = g.activeHangarStrip;
    const strip = stripObj ? stripObj.strip : (KK.AIRSTRIPS && KK.AIRSTRIPS[0]);
    const discMult = (g.progression && g.progression.getCostDiscountMult) ? g.progression.getCostDiscountMult() : 1.0;
    const curSmoke = (g.planes && g.planes.smokeColorId) || "cyan";

    const smokeSwatches = (KK.SMOKE_COLORS || []).map((c) => `
      <button class="smoke-swatch ${curSmoke === c.id ? "active" : ""}" style="background:${c.hex};color:${c.hex};"
        title="Aerobatic Smoke: ${c.name}" onclick="window.__GAME__.setPlaneSmokeColor('${c.id}')"></button>`).join("");

    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
    const cards = (KK.PLANE_ORDER || []).map((pid) => {
      const sp = KK.PLANES[pid];
      if (!sp) return "";
      if (sp.devOnly && !isDev) return "";
      const owned = !!(g.ownedPlanes && g.ownedPlanes[pid]) || (sp.devOnly && isDev);
      const effPrice = sp.devOnly ? 0 : Math.round(sp.price * discMult);
      const spawned = g.planes && g.planes.spawnedPlanes.find((p) => p.id === pid);
      return `
        <div class="plane-card ${sp.military ? "military" : ""} ${owned ? "owned" : ""}">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <b style="color:${sp.military ? "#ff8fa3" : "#80faff"};font-size:14px;">✈ ${sp.name}</b>
                <div class="small muted">${sp.role}</div>
              </div>
              <span class="badge" style="border-color:${sp.military ? "#ff5c77" : "#00e5ff"};color:${sp.military ? "#ff8fa3" : "#80faff"};">${sp.military ? "MILITARY" : "CIVILIAN"}</span>
            </div>
            <p class="small muted" style="margin:6px 0;">${sp.desc}</p>
            <div class="stat-row"><span>Max: <b>${sp.maxKmh} km/h</b></span><span>Seats: <b style="color:#2de08b;">${sp.passengerSeats ? `${sp.passengerSeats + 1} (${sp.passengerSeats} Pax)` : "1 Pilot"}</b></span><span>Fuel: <b>${sp.fuelCapacity || 2000}L</b></span></div>
            <div class="stat-row"><span>Features: <b style="color:#ffd166;">${sp.cargoTransport ? (sp.rampType === "nose" ? "🚛 Nose Visor [U] • Airlifts Cars/Tanks [V]" : "🚛 Rear Ramp [U] • Airlifts Cars/Tanks [V]") : (sp.vtol ? "VTOL [V]" : (sp.amphibious ? "Amphibious Floats" : (sp.retractableGear ? "Retractable Gear [G]" : "Fixed STOL Gear")))}</b></span></div>
            ${sp.military ? `<div class="small" style="color:#ffbe0b;margin-top:3px;">⚔ ${sp.cannonName} (${sp.ammoCannon}) • ${sp.ordnanceName} (${sp.ammoOrdnance}) • Flares [B] (${sp.flaresMax})</div>` : ""}
          </div>
          <div class="card-actions" style="margin-top:9px;display:flex;gap:6px;flex-wrap:wrap;">
            ${owned
              ? `<button class="btn primary small" onclick="window.__GAME__.summonPlaneFromHangar('${pid}', true)">🛫 SUMMON &amp; FLY</button>
                 ${sp.cargoTransport ? `<button class="btn accent small" onclick="window.__GAME__.mountCurrentCarOnPlane('${pid}')">🚛 LOAD CAR/TANK &amp; FLY</button>` : ""}
                 <button class="btn small" onclick="window.__GAME__.summonPlaneFromHangar('${pid}', false)">ROLL OUT ON RUNWAY</button>
                 ${spawned ? `<button class="btn accent small" onclick="window.__GAME__.planes.rearmAndRepair(window.__GAME__.planes.spawnedPlanes.find(x=>x.id==='${pid}'), window.__GAME__.ui, window.__GAME__.audio)">🔧 REARM</button>` : ""}`
              : `<button class="btn accent small" onclick="window.__GAME__.buyPlane('${pid}')">UNLOCK AIRCRAFT ($${effPrice.toLocaleString()})</button>`}
          </div>
        </div>`;
    }).join("");

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div><b>✈ ${strip ? strip.name.toUpperCase() : "AIRFIELD HANGAR"}</b> — Cash: <b style="color:#2de08b;">$${Math.floor(g.money).toLocaleString()}</b> • <b>[W/S]</b> Thr • <b>[←/→]</b> Roll • <b>[↑/↓]</b> Pitch • <b>[A/D]</b> Rudder • <b>[Space]</b> Air/Wheel Brakes • <b>[X]</b> X-Ray • <b>[G]</b> Gear • <b>[B]</b> 5-Flares • <b>[L]</b> Lights</div>
      </div>
      <div class="smoke-bar">
        <b style="color:#ffd166;">🌈 AEROBATIC SMOKE COLOR [,]:</b>
        ${smokeSwatches}
        <span class="small muted" style="margin-left:auto;">Active: <b style="color:#ffffff;">${((KK.SMOKE_COLORS || []).find((c) => c.id === curSmoke) || {}).name || "Cyan"}</b></span>
      </div>
      <div class="hangar-grid">${cards}</div>`;
  }

  renderHarbor() {
    const el = document.getElementById("harbor-content");
    if (!el) return;
    const g = this.game;
    const portInfo = g.activeHarborPort || (g.boats && g.boats.findNearbyPort(
      g.onFoot ? g.playerFoot.x : g.vehicle.pos.x,
      g.onFoot ? g.playerFoot.z : g.vehicle.pos.z, 80
    ));
    const portName = portInfo && portInfo.port ? portInfo.port.name : "Ocean Port";
    const owned = g.ownedBoats || {};
    const curRig = g.vehicle ? g.vehicle.spec : null;

    let cards = "";
    for (const bid of ["patrol", "strela", "serna", "zubr"]) {
      const b = KK.BOATS[bid];
      if (!b) continue;
      const isOwned = !!owned[bid];
      const spawned = g.boats ? g.boats.spawnedBoats.find((x) => x.id === bid) : null;
      const curLoadT = spawned ? (g.boats.getPayloadKg(spawned, g.network ? g.network.remotePlayers : null) / 1000).toFixed(1) : "0.0";
      const maxT = Math.round((b.maxPayloadKg || 0) / 1000);
      const bayCnt = (b.bays || []).length;
      const carCap = maxT > 0
        ? `${maxT}t Payload (${bayCnt} Bay${bayCnt === 1 ? "" : "s"}${spawned ? ` • Loaded: ${curLoadT}t` : ""})`
        : "1 Person Only (No Vehicles)";
      const amphTag = b.amphibious ? ' <span style="color:#2de08b;font-weight:800;">• AMPHIBIOUS</span>' : "";
      cards += `
        <div class="card" style="padding:12px;border:1px solid ${isOwned ? '#2de08b' : '#2b3e52'};margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <b style="font-size:15px;color:#f0f6fc;">${b.name}</b> <span class="small muted">(${b.len}m × ${b.width}m)</span>${amphTag}
              <div class="small muted" style="margin-top:3px;">${b.desc}</div>
              <div class="small" style="margin-top:5px;color:#80faff;">
                Top Speed: <b>${b.topSpeedKmh} km/h (${Math.round(b.topSpeedKmh / 1.852)} kts)</b> &nbsp;|&nbsp; Deck: <b>${carCap}</b>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;min-width:185px;align-items:flex-end;">
              ${isOwned
                ? `<button class="btn primary small" onclick="window.__GAME__.summonAndOptionallyBoardBoat('${bid}', false)">SUMMON TO WATER</button>
                   <button class="btn accent small" onclick="window.__GAME__.summonAndOptionallyBoardBoat('${bid}', true)">SUMMON &amp; BOARD HELM</button>
                   ${spawned && maxT > 0 && curRig ? `<button class="btn small" onclick="window.__GAME__.mountCurrentCarOnBoat('${bid}')">LOAD ${curRig.name.split(' ')[0].toUpperCase()} ON DECK</button>` : ""}`
                : `<button class="btn warn small" onclick="window.__GAME__.buyBoat('${bid}')">UNLOCK ($${b.price.toLocaleString()})</button>`}
            </div>
          </div>
        </div>`;
    }

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <div>
          <b style="font-size:16px;color:#00e5ff;">⚓ ${portName.toUpperCase()}</b>
          <div class="small muted">Summoned vessels launch anchored in harbor water — your vehicle stays parked safely on shore!</div>
        </div>
        <div style="font-family:monospace;font-size:15px;color:#2de08b;font-weight:800;">$${Math.floor(g.money).toLocaleString()}</div>
      </div>
      ${cards}
      <div class="small muted" style="margin-top:6px;">
        <b>Helm Controls:</b> [W/S] Throttle • [A/D] Rudder • [Shift] Flank • [SPACE] Anchor/Cushion • [U] Deck Lock/Ramp • [L] Nav Lights • [K] Searchlight • [H] Foghorn • [V] Load/Unload Car • [E] Walk on Deck
      </div>`;
  }

  renderContracts() {
    const el = document.getElementById("contracts-content");
    if (!el) return;
    const g = this.game, active = g.activeContract;
    let html = "";
    if (active) {
      const orig = KK.TOWNS[active.fromTown] || KK.TOWNS[0];
      const dest = active.toBar ? { name: KK.CAPTAIN_SLOW_BAR.name, x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : KK.TOWNS[active.toTown];
      const target = active.pickedUp ? dest : orig;
      const distKm = (Math.hypot(target.x - g.vehicle.pos.x, target.z - g.vehicle.pos.z) / 1000).toFixed(2);
      const loadedCnt = g.vehicle.cargoCount + (g.trailer && g.trailer.hitched ? g.trailer.cargoCount : 0);
      const stepTxt = active.pickedUp
        ? `<span style="color:#2de08b;">STEP 2/2 — IN TRANSIT TO ${dest.name.toUpperCase()}</span> (${distKm} km) • Loaded: ${loadedCnt}/${active.units} • Integrity: ${g.vehicle.cargoIntegrity.toFixed(0)}%`
        : `<span style="color:#ffd166;">STEP 1/2 — DRIVE TO ${orig.name.toUpperCase()} DOCK &amp; PRESS [F] TO LOAD CARGO!</span> (${distKm} km)`;
      html += `<div class="active-contract-banner"><div><b>ACTIVE CONTRACT: ${active.title} ($${active.reward.toLocaleString()})</b>
        <div class="small">${stepTxt}</div></div>
        <div style="display:flex;gap:8px;">
          <button class="btn primary small" onclick="window.__GAME__.setWaypoint(${target.x}, ${target.z}, '${target.name.replace(/'/g, "")}'); window.__GAME__.ui.closeModal();">PIN GPS</button>
          <button class="btn warn small" onclick="window.__GAME__.abandonContract()">ABANDON</button>
        </div></div>`;
    }
    const curTr = g.trailer;
    html += `<div class="service-bar" style="border-color:#c47d1e;margin-bottom:12px;">
      <div><b>HITCHABLE TRAILERS (Press [1] to Hitch/Unhitch):</b>
        <div class="small muted">${curTr ? (curTr.spec.name + (curTr.hitched ? " — HITCHED ✓" : " — UNHITCHED")) : "No trailer spawned — buy & hitch a Log Trailer to haul Giant Logs in ANY car!"}</div>
      </div>
      <div class="btn-row" style="margin-left:auto;">
        ${Object.values(KK.TRAILERS).map((tr) => {
          const owned = !!(g.ownedTrailers && g.ownedTrailers[tr.id]);
          return `<button class="btn small ${owned ? "primary" : "accent"}" onclick="window.__GAME__.buyOrSpawnTrailer('${tr.id}')">${owned ? "SPAWN & HITCH " : "BUY $" + tr.price.toLocaleString() + " "}${tr.id === "log_trailer" ? "LOG TRAILER" : (tr.id === "support_trailer" ? "FUEL & REPAIR TRAILER" : (tr.id === "car_carrier" ? "CAR-CARRIER [5]" : "FLATBED TRAILER"))}</button>`;
        }).join("")}
        ${curTr ? `<button class="btn small warn" onclick="window.__GAME__.despawnTrailer()">STORE TRAILER</button>` : ""}
      </div>
    </div>`;
    const filterMode = this.contractFilter || "all";
    const sortMode   = this.contractSort   || "val_desc";
    const myPos = (g._getLiveListenerPos) ? g._getLiveListenerPos() : { x: g.vehicle.pos.x, z: g.vehicle.pos.z };
    const rawList = (g && !g.tutorialComplete)
      ? this.availableContracts.filter((ct) => ct.id === "starter_bridge")
      : this.availableContracts;

    const enriched = rawList.map((c) => {
      const tFrom = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
      const tTo = c.toBar ? { id: 0, name: "Captain Slow's Pub", x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : (KK.TOWNS[c.toTown] || KK.TOWNS[1]);
      const islFrom = this.getTownIsland(c.fromTown);
      const islTo   = this.getTownIsland(c.toBar ? 0 : c.toTown);
      const isInter = (islFrom.id !== islTo.id);
      const distKm  = Math.max(0.1, Math.hypot(tTo.x - tFrom.x, tTo.z - tFrom.z) / 1000);
      const pickupKm = Math.hypot(tFrom.x - myPos.x, tFrom.z - myPos.z) / 1000;
      const ratePerKm = c.reward / distKm;
      return { c, tFrom, tTo, islFrom, islTo, isInter, distKm, pickupKm, ratePerKm };
    });

    const intraCount = enriched.filter((e) => !e.isInter).length;
    const interCount = enriched.filter((e) =>  e.isInter).length;
    let cList = enriched.filter((e) => filterMode === "all" ? true : (filterMode === "inter" ? e.isInter : !e.isInter));

    cList.sort((a, b) => {
      if (sortMode === "val_asc")   return a.c.reward - b.c.reward;
      if (sortMode === "dist_asc")  return a.distKm - b.distKm;
      if (sortMode === "dist_desc") return b.distKm - a.distKm;
      if (sortMode === "rate_desc") return b.ratePerKm - a.ratePerKm;
      return b.c.reward - a.c.reward; // val_desc default
    });

    html += `
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;margin-bottom:12px;background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.28);border-radius:10px;">
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <span class="small muted" style="font-weight:700;margin-right:4px;">SCOPE:</span>
        <button class="btn small ${filterMode === "all" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractFilter('all')">ALL (${enriched.length})</button>
        <button class="btn small ${filterMode === "intra" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractFilter('intra')">🛣️ INTRA-ISLAND (${intraCount})</button>
        <button class="btn small ${filterMode === "inter" ? "accent" : ""}" onclick="window.__GAME__.ui.setContractFilter('inter')">🚢✈ INTER-ISLAND (${interCount})</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <span class="small muted" style="font-weight:700;margin-right:4px;">SORT:</span>
        <button class="btn small ${sortMode === "val_desc" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractSort('val_desc')">💰 Value ↓</button>
        <button class="btn small ${sortMode === "val_asc" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractSort('val_asc')">💰 Value ↑</button>
        <button class="btn small ${sortMode === "dist_asc" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractSort('dist_asc')">📏 Dist ↑</button>
        <button class="btn small ${sortMode === "dist_desc" ? "primary" : ""}" onclick="window.__GAME__.ui.setContractSort('dist_desc')">📏 Dist ↓</button>
        <button class="btn small ${sortMode === "rate_desc" ? "accent" : ""}" onclick="window.__GAME__.ui.setContractSort('rate_desc')">⚡ $/km</button>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <h4 style="margin:0;">${filterMode === "intra" ? "🛣️ INTRA-ISLAND OVERLAND CONTRACTS (Same Landmass)" : (filterMode === "inter" ? "🚢✈ INTER-ISLAND CROSS-OCEAN CONTRACTS (Boat / Ferry / Air)" : "📦 ALL SOLO &amp; SHARED DISPATCH CONTRACTS")}</h4>
      <span class="small muted">Showing ${cList.length} contract${cList.length === 1 ? "" : "s"}</span>
    </div>
    <div class="fleet-grid">`;
    for (const item of cList) {
      const { c, tFrom, tTo, islFrom, islTo, isInter, distKm, pickupKm, ratePerKm } = item;
      const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
      const routeTag = isInter
        ? `<span style="display:inline-block;padding:2px 7px;border-radius:5px;font-size:10px;font-weight:800;background:rgba(249,115,22,0.22);color:#fdba74;border:1px solid rgba(249,115,22,0.5);">🚢 INTER-ISLAND</span>`
        : `<span style="display:inline-block;padding:2px 7px;border-radius:5px;font-size:10px;font-weight:800;background:rgba(45,224,139,0.16);color:#6ee7b7;border:1px solid rgba(45,224,139,0.45);">🛣️ INTRA-ISLAND</span>`;
      const islandLine = isInter
        ? `<span style="color:${islFrom.color};font-weight:700;">${islFrom.badge}</span> <span class="muted">➔</span> <span style="color:${islTo.color};font-weight:700;">${islTo.badge}</span>`
        : `<span style="color:${islFrom.color};font-weight:700;">${islFrom.badge}</span>`;
      html += `<div class="card" style="border-color:${isInter ? "rgba(249,115,22,0.38)" : "rgba(45,224,139,0.28)"};">
        <div class="card-head"><strong>${c.title}</strong><span class="badge">$${c.reward.toLocaleString()}</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin:4px 0 6px 0;font-size:11px;">
          <div>${routeTag} ${islandLine}</div>
          <span class="small" style="color:#ffd166;font-weight:700;">$${Math.round(ratePerKm).toLocaleString()}/km</span>
        </div>
        <p class="small muted" style="margin-top:0;">${c.desc}</p>
        <div class="stat-row"><span>From: <b>${tFrom.name}</b></span><span>To: <b>${tTo.name}</b></span></div>
        <div class="stat-row"><span>Route: <b>${distKm.toFixed(1)} km</b></span><span>Pickup: <b>${pickupKm.toFixed(1)} km away</b></span><span>Weight: <b>${c.units * cDef.massPerUnitKg} kg</b></span></div>
        <div class="stat-row"><span>Cargo: <b>${c.units}x ${cDef.name}</b></span></div>
        <div class="card-actions"><button class="btn primary small" onclick="window.__GAME__.acceptContract('${c.id}', false)">ACCEPT SOLO</button>
        <button class="btn accent small" onclick="window.__GAME__.acceptContract('${c.id}', true)">LAUNCH LAN CONVOY (+35%)</button></div></div>`;
    }
    html += `</div>`;
    if (g.network.convoys.length > 0) {
      html += `<h4 style="margin-top:14px;">ACTIVE LAN CO-OP CONVOYS</h4><div class="upgrade-list">`;
      for (const cv of g.network.convoys) {
        const tTo = KK.TOWNS[cv.toTown] || KK.TOWNS[1];
        html += `<div class="upg-row"><div><b>${cv.title}</b> (${cv.participants.length} driver(s) | ${cv.completedBy.length} delivered)
          <div class="small muted">To: ${tTo.name} | Shared Payout: $${Math.round(cv.reward * 1.35).toLocaleString()}</div></div>
          <button class="btn primary small" onclick="window.__GAME__.joinLanConvoy('${cv.id}')">JOIN CONVOY</button></div>`;
      }
      html += `</div>`;
    }
    el.innerHTML = html;
  }

  renderMap() {
    if (this.mapCtrl) this.mapCtrl.render();
  }

  renderFieldRepair() {
    const el = document.getElementById("field-repair-content");
    if (!el) return;
    const v = this.game.vehicle, vs = v.vState, p = vs.parts, h = vs.health;
    const engPct  = Math.round(KK.getEngineOverallHealth(vs));
    const coolPct = Math.round(Math.min(p.radiator ? p.radiator.hp : 100, Math.max(0, 100 - (h.mudClog || 0))));
    const trnPct  = Math.round(Math.min(p.clutchPack ? p.clutchPack.hp : 100, p.gearboxGears ? p.gearboxGears.hp : 100));
    const bendDeg = Math.abs(h.tieRodBias || 0) < 0.008 ? 0 : Math.abs(h.tieRodBias * 57.3);
    const suspPct = Math.round(Math.min(p.tieRods ? p.tieRods.hp : 100, p.shockFL ? p.shockFL.hp : 100, Math.max(15, 100 - bendDeg * 14)));
    const blownCnt = (vs.blownTires || []).filter(Boolean).length;
    const tirePct = v.spec.isTracked ? Math.round(Math.min(h.trackL ?? 100, h.trackR ?? 100)) : (blownCnt > 0 ? 10 : 100);
    const fuelPct = Math.round(Math.min(100, ((vs.fuel || 0) / Math.max(1, v.spec.fuelCapacity || 80)) * 100));

    const g = this.game;
    const jerryCost = g.getFieldJerrycanCost ? g.getFieldJerrycanCost() : 120;
    const canFreeTow = (g.isRookieProtected && g.isRookieProtected()) || (g.money || 0) < 500;
    const reliefSt = g.canClaimReliefGrant ? g.canClaimReliefGrant() : { eligible: false };

    const tiles = [
      { act: "engine",       ico: "⚙️", lbl: "ENGINE",     pct: engPct,  tag: v.hydrolocked ? "HYDROLOCK" : (vs.burnedOut ? "BURNED" : ""), btn: "PATCH (FREE)" },
      { act: "radiator",     ico: "❄️", lbl: "COOLING",    pct: coolPct, tag: (h.mudClog || 0) > 35 ? "MUD CLOG" : "", btn: "CLEAN (FREE)" },
      { act: "transmission", ico: "⚡", lbl: "GEARBOX",    pct: trnPct,  tag: "", btn: "PATCH (FREE)" },
      { act: "suspension",   ico: "🛞", lbl: "STEER/SUSP", pct: suspPct, tag: bendDeg > 0.5 ? `BENT ${bendDeg.toFixed(0)}°` : "", btn: "ALIGN (FREE)" },
      { act: "tires",        ico: v.spec.isTracked ? "🛡️" : "⭕", lbl: v.spec.isTracked ? "TRACKS" : `TIRES (${vs.spareTires || 0} SPARE)`, pct: tirePct, tag: blownCnt > 0 ? `${blownCnt} FLAT` : "", btn: v.spec.isTracked ? "FIX TRACK" : "SWAP" },
      { act: "fuel",         ico: "⛽", lbl: `FUEL (${(vs.fuel || 0).toFixed(0)}L)`, pct: fuelPct, tag: fuelPct < 20 ? "LOW" : "", btn: `+18L ($${jerryCost})` }
    ];

    el.innerHTML = `<div class="vfix-grid" style="grid-template-columns:repeat(3,1fr);gap:10px;margin-top:4px;">
      ${tiles.map((t) => {
        const col = t.pct >= 75 ? "#2de08b" : (t.pct >= 40 ? "#ffd166" : "#ff3b5c");
        const cls = (t.pct < 40 || t.tag) ? "crit" : (t.pct < 80 ? "warn" : "ok");
        return `<div class="vfix-card ${cls}">
          <div class="vfix-row">
            <span class="vfix-ico">${t.ico}</span>
            <span class="vfix-lbl">${t.lbl}</span>
            <span class="vfix-pct" style="color:${col};">${t.tag || (t.pct + "%")}</span>
          </div>
          <div class="vfix-bar"><div class="vfix-fill" style="width:${Math.max(4, t.pct)}%;background:${col};"></div></div>
          <button class="btn ${cls === "ok" ? "" : "primary"} small vfix-btn" onclick="window.__GAME__.doFieldRepair('${t.act}')">${t.btn}</button>
        </div>`;
      }).join("")}
    </div>
    ${(canFreeTow || reliefSt.eligible) ? `
      <div class="btn-row" style="margin-top:10px;justify-content:flex-end;">
        ${canFreeTow ? `<button class="btn primary small" onclick="window.__GAME__.freeRookieTowToNearestTown()">🛟 FREE ROOKIE RESCUE TOW TO NEAREST TOWN ($0)</button>` : ""}
        ${reliefSt.eligible ? `<button class="btn accent small" onclick="window.__GAME__.claimReliefGrant(); window.__GAME__.ui.renderFieldRepair();">🏛 CLAIM +$2,500 OBLAST RELIEF GRANT</button>` : ""}
      </div>` : ""}`;
  }

  renderCoopPitCrew() {
    const pane = document.getElementById("pane-coop_pit");
    if (!pane) return;
    const g = this.game;
    const rp = g.coopTargetPeerId ? g.network.remotePlayers.get(g.coopTargetPeerId) : null;
    if (!rp) {
      pane.innerHTML = `<div class="info-box">No LAN friend vehicle nearby! Walk within 6.5m of a friend's rig and press [F].</div>`;
      return;
    }
    const rSpec = KK.VEHICLES[rp.vehicleId] || KK.VEHICLES.uaz452;
    const myVs = g.vehicle.vState;
    const blownIdx = (rp.blownTires || []).findIndex((b) => !!b);
    const blownLbl = blownIdx >= 0 && rSpec.wheels[blownIdx] ? rSpec.wheels[blownIdx].id : null;

    pane.innerHTML = `
      <div class="info-box" style="margin-bottom:10px;border-color:#00e5ff;">
        <b>CO-OP PIT CREW — ASSISTING ${rp.callsign.toUpperCase()}</b><br/>
        <span class="small muted">Vehicle: ${rSpec.name} • ${rp.repairing ? "<b style='color:#2de08b;'>ACTIVELY REPAIRING (HELP FOR 2x SPEED!)</b>" : "Parked / Standing By"}</span>
      </div>
      <div class="upgrade-list">
        ${rp.repairing ? `
        <div class="upg-row" style="border-color:#2de08b;">
          <div><b>⚡ Lend a Hand — 2x Repair Speed Boost!</b><div class="small muted">Grab a wrench together and cut ${rp.callsign}'s remaining repair timer in HALF!</div></div>
          <button class="btn primary small" onclick="window.__GAME__.sendCoopAssist('${rp.peerId}','repair_boost')">HELP (2x)</button>
        </div>` : ""}
        ${blownLbl ? `
        <div class="upg-row" style="border-color:#ff9f1c;">
          <div><b>🛞 Co-op Fast Tire Swap (${blownLbl} Flat!) — 5s</b><div class="small muted">Jack up &amp; bolt a fresh tire onto ${rp.callsign}'s ${blownLbl} hub in half the solo time!</div></div>
          <button class="btn accent small" onclick="window.__GAME__.assistFriendTireSwapById('${rp.peerId}', ${blownIdx})">SWAP (5s)</button>
        </div>` : ""}
        <div class="upg-row">
          <div><b>🔧 Field-Wrench Friend's Rig (Patch to 85%) — 5s</b><div class="small muted">Clears hydrolock, mud clog, shattered headlights &amp; patches worn engine/gearbox/shocks to 85%!</div></div>
          <button class="btn primary small" onclick="window.__GAME__.startCoopFieldRepair('${rp.peerId}')">REPAIR (5s)</button>
        </div>
        <div class="upg-row">
          <div><b>⛽ Siphon &amp; Share Fuel (-15L yours → +20L ${rp.callsign})</b><div class="small muted">Your tank: ${myVs.fuel.toFixed(0)}L / ${g.vehicle.spec.fuelCapacity}L</div></div>
          <button class="btn small" onclick="window.__GAME__.sendCoopAssist('${rp.peerId}','fuel_share')">SHARE FUEL</button>
        </div>
        <div class="upg-row">
          <div><b>🛞 Hand Over a Spare Tire (Your spares: ${myVs.spareTires || 0})</b><div class="small muted">Gives ${rp.callsign} +1 spare tire for their rack.</div></div>
          <button class="btn small" onclick="window.__GAME__.sendCoopAssist('${rp.peerId}','spare_give')">GIVE SPARE</button>
        </div>
        <div class="upg-row">
          <div><b>💵 Wire Emergency Tow/Parts Cash ($1,000)</b><div class="small muted">Your balance: $${g.money.toLocaleString()}</div></div>
          <button class="btn accent small" onclick="window.__GAME__.sendCoopAssist('${rp.peerId}','cash_wire')">WIRE $1,000</button>
        </div>
      </div>`;
  }

  // Live 2D Windshield Raindrops, Mud Splatters & Sweeping Wiper Arcs (Cockpit Cam ONLY!)
  updateWindshieldOverlay(dt, game) {
    // 2D wipers/mud stay on the 3D glass; show crisp 2D spiderweb cracks in cockpit/hood cam when windshield is cracked!
    const cv = this._getEl("windshield-canvas");
    if (!cv) return;
    const vs = game && game.vehicle && game.vehicle.vState;
    const glassHp = (vs && vs.health && typeof vs.health.glass === "number") ? vs.health.glass : 100;
    const isTracked = !!(game && game.vehicle && game.vehicle.spec && game.vehicle.spec.isTracked);
    const inCabCam = (!game.onFoot && !game.ridingWithPeerId && !(game.planes && game.planes.activePlane) && !(game.boats && game.boats.activeBoat) && (game.camMode === 1 || game.camMode === 3));
    const showCrack = inCabCam && !isTracked && glassHp < 55;
    cv.classList.toggle("hidden", !showCrack);
    if (!showCrack) { this._lastDrawnCrackTier = -1; return; }

    const tier = glassHp < 20 ? 2 : 1;
    const resized = (cv.width !== window.innerWidth || cv.height !== window.innerHeight);
    if (resized) { cv.width = window.innerWidth; cv.height = window.innerHeight; }
    if (!resized && this._lastDrawnCrackTier === tier) return;
    this._lastDrawnCrackTier = tier;

    const c2d = cv.getContext("2d");
    const cw = cv.width, ch = cv.height;
    c2d.clearRect(0, 0, cw, ch);
    const drawWeb = (cx, cy, maxR, rays, rings) => {
      c2d.save();
      c2d.strokeStyle = "rgba(235, 248, 255, 0.72)";
      c2d.shadowColor = "rgba(10, 20, 35, 0.75)";
      c2d.shadowBlur = 3;
      c2d.lineWidth = 2.0;
      for (let r = 0; r < rays; r++) {
        const a = (r / rays) * Math.PI * 2 + 0.18;
        const len = maxR * (0.62 + ((r * 37) % 10) * 0.045);
        c2d.beginPath();
        c2d.moveTo(cx, cy);
        const mx = cx + Math.cos(a + 0.05) * len * 0.52;
        const my = cy + Math.sin(a + 0.05) * len * 0.52;
        c2d.lineTo(mx, my);
        c2d.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        c2d.stroke();
      }
      c2d.lineWidth = 1.4;
      for (let k = 1; k <= rings; k++) {
        const rad = (maxR * 0.72 * k) / rings;
        c2d.beginPath();
        for (let r = 0; r <= rays; r++) {
          const a = (r / rays) * Math.PI * 2 + 0.18;
          const jitter = 0.88 + (((r + k) * 19) % 5) * 0.05;
          const px = cx + Math.cos(a) * rad * jitter;
          const py = cy + Math.sin(a) * rad * jitter;
          if (r === 0) c2d.moveTo(px, py); else c2d.lineTo(px, py);
        }
        c2d.stroke();
      }
      c2d.restore();
    };
    const scale = Math.min(cw, ch);
    drawWeb(cw * 0.24, ch * 0.34, scale * 0.26, 11, 3);
    if (tier >= 2) {
      drawWeb(cw * 0.74, ch * 0.42, scale * 0.30, 13, 4);
      drawWeb(cw * 0.48, ch * 0.22, scale * 0.20, 9, 2);
    }
    return;
    const inCockpit = (!game.onFoot && !game.ridingWithPeerId && game.camMode === 3);
    cv.classList.toggle("hidden", !inCockpit);
    if (!inCockpit) return;

    if (cv.width !== window.innerWidth || cv.height !== window.innerHeight) {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    }
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    ctx.clearRect(0, 0, W, H);

    // Initialize persistent mud blotches & rain streaks once
    if (!this._wsMudDrops) {
      this._wsMudDrops = [];
      for (let i = 0; i < 42; i++) {
        this._wsMudDrops.push({
          x: Math.random(), y: 0.08 + Math.random() * 0.80,
          r: 12 + Math.random() * 34,
          rot: Math.random() * Math.PI * 2,
          inWiperArc: false
        });
      }
      this._wsRainDrops = [];
      for (let i = 0; i < 75; i++) {
        this._wsRainDrops.push({ x: Math.random(), y: Math.random(), len: 14 + Math.random() * 24, spd: 0.35 + Math.random() * 0.55 });
      }
    }

    const mudAmt = Math.max(0, Math.min(1, game.windshieldMud || 0));
    const isRain = (game.weather.weather === "rain" || game.weather.weather === "storm");
    const isSnow = (game.weather.weather === "snow");
    const wiperAngle = game.vehicleRig && game.vehicleRig.cockpit ? Math.sin(game.vehicleRig.cockpit.wiperPhase) : -1;

    // Subtle tinted windshield perimeter vignette
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.35, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(6, 12, 18, 0.34)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Draw mud splatters proportional to windshieldMud (cleared in wiper zone when wipers sweep!)
    if (mudAmt > 0.02) {
      const count = Math.floor(mudAmt * this._wsMudDrops.length);
      for (let i = 0; i < count; i++) {
        const d = this._wsMudDrops[i];
        const px = d.x * W, py = d.y * H;
        // Leave edges muddier than the center wiper sweep zone!
        const distFromBottomCenter = Math.hypot(px - W * 0.5, py - H * 0.95);
        const inSweep = distFromBottomCenter < H * 0.72 && py > H * 0.20;
        const alpha = (inSweep ? 0.42 : 0.62) * mudAmt;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(d.rot);
        ctx.fillStyle = `rgba(68, 46, 26, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, d.r * 1.2, d.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw live rain streaks / snowflakes clinging to windshield glass!
    if (isRain || isSnow) {
      const spdBoost = 1.0 + Math.min(2.2, game.vehicle.speedKmh / 50);
      ctx.strokeStyle = isSnow ? "rgba(235, 248, 255, 0.55)" : "rgba(185, 225, 250, 0.42)";
      ctx.lineWidth = isSnow ? 3.2 : 1.8;
      ctx.beginPath();
      for (let i = 0; i < this._wsRainDrops.length; i++) {
        const r = this._wsRainDrops[i];
        r.y += dt * r.spd * (isSnow ? 0.35 : 0.75) * spdBoost;
        if (r.y > 1.05) { r.y = -0.05; r.x = Math.random(); }
        const rx = r.x * W, ry = r.y * H;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + (isSnow ? 2 : 0), ry + (isSnow ? 4 : r.len));
      }
      ctx.stroke();
    }

    // Draw subtle sweeping wiper streak glow when wipers are ON!
    if (game.wipersOn) {
      const ang = -Math.PI * 0.5 + wiperAngle * 0.78;
      const pivotY = H * 0.96;
      const bladeLen = H * 0.62;
      ctx.strokeStyle = "rgba(15, 20, 26, 0.75)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (const px of [W * 0.34, W * 0.66]) {
        ctx.beginPath();
        ctx.moveTo(px, pivotY);
        ctx.lineTo(px + Math.cos(ang) * bladeLen, pivotY + Math.sin(ang) * bladeLen);
        ctx.stroke();
      }
    }
  }

  renderInventory() {
    const el = document.getElementById("inventory-content");
    if (!el) return;
    const g = this.game, vs = g.vehicle.vState;
    const carrying = g.playerFoot && g.playerFoot.carryingCrate ? g.playerFoot.carryingCrate.cargoType : null;
    const owned = g.ownedWeapons || { mosin: { mag: 5, reserve: 30 } };
    const eqId = g.equippedWeaponId || null;
    const eqDef = eqId && KK.WEAPONS ? KK.WEAPONS[eqId] : null;
    const eqSt = eqId ? owned[eqId] : null;
    const nearTown = g.world && g.playerFoot ? g.world.getNearbyTownInteraction(g.playerFoot.x, g.playerFoot.z) : null;

    const weaponRows = Object.keys(owned).map((wid) => {
      const w = KK.WEAPONS && KK.WEAPONS[wid];
      const st = owned[wid];
      if (!w || !st) return "";
      const isEq = (eqId === wid);
      return `
        <div class="upg-row ${isEq ? "installed" : ""}">
          <div>
            <b style="color:${isEq ? "#2de08b" : "#f8fafc"};">🔫 ${w.name}</b>
            <span class="badge" style="margin-left:6px;border-color:#ffd166;color:#ffd166;">${w.caliber}</span>
            <div class="small muted">${w.category} • Mag: <b style="color:#ffd166;">${st.mag}/${w.magSize}</b> • Reserve: <b style="color:#80faff;">${st.reserve} rds</b> • DMG ${w.damage || 30}${w.pellets > 1 ? "×" + w.pellets : ""}</div>
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            ${isEq
              ? `<button class="btn small" onclick="window.__GAME__.reloadEquippedWeapon(); window.__GAME__.ui.renderInventory();">🔄 RELOAD</button>
                 <button class="btn warn small" onclick="window.__GAME__.equipWeapon(null)">HOLSTER</button>`
              : `<button class="btn primary small" onclick="window.__GAME__.equipWeapon('${wid}')">EQUIP</button>`}
          </div>
        </div>`;
    }).join("");

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <b>🎒 FIELD EXPEDITION PACK &amp; ARMORY</b> — ${eqDef
            ? `In Hand: <b style="color:#2de08b;">${eqDef.name}</b> (${eqSt.mag}/${eqSt.reserve} rds) • <b>[LMB]</b> Fire • <b>[RMB]</b> Aim (ADS) • <b>[R]</b> Reload`
            : `Select a firearm below and click <b>EQUIP</b> to put it in your hand! (Hands-free <b>[RMB]</b> opens Interaction Circle)`}
        </div>
        ${nearTown
          ? `<button class="btn accent small" onclick="window.__GAME__.ui.openModal('gunshop');">🔫 OPEN GUN SHOP</button>`
          : `<span class="small muted">Visit the crimson <b>GUN SHOP &amp; ARMORY</b> cabin in ANY town/village</span>`}
      </div>
      <div class="small" style="color:#ffd166;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">FIREARMS (${Object.keys(owned).length} / ${(KK.WEAPON_ORDER || []).length || 7} OWNED)</div>
      <div class="upgrade-list" style="margin-bottom:12px;">${weaponRows}</div>
      <div class="small" style="color:#80faff;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">FIELD SUPPLIES &amp; TOOLS</div>
      <div class="upgrade-list">
        <div class="upg-row ${g.flashlightOn ? "installed" : ""}">
          <div>
            <b style="color:${g.flashlightOn ? "#ffd166" : "#f8fafc"};">🔦 Tactical LED Flashlight</b>
            <span class="badge" style="margin-left:6px;border-color:${g.flashlightOn ? "#2de08b" : "#64748b"};color:${g.flashlightOn ? "#2de08b" : "#94a3b8"};">${g.flashlightOn ? "ON" : "OFF"}</span>
            <div class="small muted">High-output 95m beam for exploring dark settlements, forests &amp; ruins on foot. Press <b>[L]</b> anytime on foot to toggle.</div>
          </div>
          <button class="btn ${g.flashlightOn ? "warn" : "primary"} small" onclick="window.__GAME__.toggleFlashlight(); window.__GAME__.ui.renderInventory();">${g.flashlightOn ? "🔦 TURN OFF [L]" : "🔦 TURN ON [L]"}</button>
        </div>
        <div class="upg-row">
          <div><b>🔥 Road Flares (${g.flareCount || 0} remaining)</b>
            <div class="small muted">Illuminates dense fog/night, lures Vulkan T-Rex &amp; repels Skinwalkers. Restocks in towns.</div>
          </div>
          <button class="btn accent small" onclick="window.__GAME__.throwRoadFlare(); window.__GAME__.ui.renderInventory();" ${(g.flareCount || 0) <= 0 ? "disabled" : ""}>THROW FLARE [G]</button>
        </div>
        <div class="upg-row">
          <div><b>🛞 Spare Tires (${vs.spareTires || 0} stored on rig)</b>
            <div class="small muted">Walk beside any blown wheel &amp; press [F] to mount a fresh tire.</div>
          </div>
          <span class="tag-ok">${vs.spareTires || 0}x READY</span>
        </div>
        <div class="upg-row">
          <div><b>⛽ Emergency Field Jerrycan (+18L)</b>
            <div class="small muted">Walk strictly to the vehicle's Front or Rear engine bay &amp; press [F] to refuel/repair.</div>
          </div>
          <span class="tag-ok">$120 / USE</span>
        </div>
        <div class="upg-row">
          <div><b>🔧 Soviet Field Wrench Kit</b>
            <div class="small muted">Patches engine, radiator, headlights/roof/taillights, tie-rods &amp; hydrolock in the field.</div>
          </div>
          <span class="tag-ok">EQUIPPED</span>
        </div>
        <div class="upg-row">
          <div><b>📦 Hands / Carried Cargo</b>
            <div class="small muted">${carrying ? "Holding crate (" + carrying.toUpperCase() + ") — walk to truck bed & press [F] to load." : "Hands empty."}</div>
          </div>
          <span class="small muted">${carrying ? "HOLDING" : "EMPTY"}</span>
        </div>
      </div>`;
  }

  renderEnvControls() {
    const el = document.getElementById("env-content");
    if (!el) return;
    const g = this.game, w = g.weather, ps = g.particles;
    const canControlWorld = !g.canControlWorldSettings || g.canControlWorldSettings();
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
    const tab = (this.envTab && this.envTab !== "gps" && this.envTab !== "lore") ? this.envTab : "audio";
    const tabBtn = (id, lbl) => `<button class="sub-tab-btn ${tab === id ? "active" : ""}" onclick="window.__GAME__.ui.envTab='${id}'; window.__GAME__.ui.renderEnvControls();">${lbl}</button>`;
    const hostLockBanner = canControlWorld
      ? ""
      : `<div class="info-box small" style="margin-bottom:10px;border-color:#ff5c7788;background:rgba(127,29,29,0.28);color:#fecaca;">
           <b>🔒 HOST-ONLY CONTROLS</b> — You are connected as a guest in multiplayer. Only the <b>Room Host</b> can change weather, time of day, rebuild world bridges, or summon disasters &amp; cryptids.
         </div>`;
    const disAttr = canControlWorld ? "" : 'disabled style="opacity:0.45;cursor:not-allowed;"';

    let bodyHtml = "";

    if (tab === "world") {
      const weathers = [
        ["clear", "☀", "Clear Sky"],
        ["overcast", "☁", "Overcast"],
        ["rain", "🌧", "Heavy Rain"],
        ["storm", "⛈", "Thunderstorm"],
        ["fog", "🌫", "Dense Fog"],
        ["snow", "❄", "Alpine Snow"]
      ];
      const times = [
        [5.8,  "🌅", "DAWN",     "05:48"],
        [12.5, "☀", "NOON",     "12:30"],
        [18.6, "🌇", "SUNSET",   "18:36"],
        [23.2, "🌙", "MIDNIGHT", "23:12"]
      ];
      const speeds = [[0, "PAUSED (0x)"], [0.5, "SLOW (0.5x)"], [1, "NORMAL (1x)"], [3, "FAST (3x)"]];

      bodyHtml = `
        ${hostLockBanner}
        <div class="admin-grid">
          <div class="admin-card">
            <div class="admin-card-title">🕒 TIME OF DAY &amp; SKY CLOCK ${canControlWorld ? "(HOST SYNCED)" : "(LOCKED — HOST ONLY)"}</div>
            <div class="admin-clock-readout">
              <span class="clock-big" id="env-time-lbl">${w.getTimeString()}</span>
              <span class="badge">${w.isNight ? "NIGHTTIME" : "DAYLIGHT"} • ${w.timeScale}x SPEED</span>
            </div>
            <div class="slider-group" style="margin:8px 0 12px 0;">
              <input type="range" min="0" max="23.95" step="0.15" value="${w.timeOfDay.toFixed(2)}" ${canControlWorld ? "" : "disabled"}
                oninput="document.getElementById('env-time-lbl').textContent=parseFloat(this.value).toFixed(1)+'h'; window.__GAME__.setServerEnv({ timeOfDay: parseFloat(this.value) })" />
            </div>
            <div class="admin-pill-grid4">
              ${times.map(([hr, ic, nm, sub]) => `
                <button class="admin-tile" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: ${hr} })">
                  <span class="tile-ic">${ic}</span><b>${nm}</b><span class="small muted">${sub}</span>
                </button>`).join("")}
            </div>
            <div class="small muted" style="margin:10px 0 5px 0;"><b>Day/Night Cycle Speed:</b></div>
            <div class="btn-row">
              ${speeds.map(([sp, lbl]) => `<button class="btn small ${Math.abs((w.timeScale ?? 1) - sp) < 0.05 ? "primary" : ""}" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeScale: ${sp} })">${lbl}</button>`).join("")}
            </div>
          </div>

          <div class="admin-card">
            <div class="admin-card-title">🌦 DYNAMIC WEATHER CONTROL ${canControlWorld ? "(HOST SYNCED)" : "(LOCKED — HOST ONLY)"}</div>
            <div class="admin-pill-grid3">
              ${weathers.map(([id, ic, nm]) => `
                <button class="admin-tile ${w.weather === id ? "active" : ""}" ${disAttr} onclick="window.__GAME__.setServerEnv({ weather: '${id}' })">
                  <span class="tile-ic">${ic}</span><b>${nm}</b>
                </button>`).join("")}
            </div>
            <div class="admin-card-title" style="margin-top:14px;">🎬 1-CLICK ATMOSPHERE PRESETS</div>
            <div class="btn-row">
              <button class="btn small primary" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: 12.5, weather: 'clear' })">☀ SUNNY CRUISE</button>
              <button class="btn small warn" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: 23.0, weather: 'fog' })">👻 HORROR FOG NIGHT</button>
              <button class="btn small accent" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: 22.0, weather: 'storm' })">⛈ MONSOON STORM</button>
              <button class="btn small" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: 16.5, weather: 'snow' })">❄ BLIZZARD EXPEDITION</button>
            </div>
          </div>
        </div>`;
    } else if (tab === "audio") {
      bodyHtml = `
        <div class="admin-grid">
          <div class="admin-card">
            <div class="admin-card-title">🔊 AUDIO MIXER (MASTER, ENGINE &amp; TURBO, RADIO, WEAPONS, AMBIENCE)</div>
            <div class="slider-group" style="margin-bottom:9px;">
              <label>Master Output Volume: <b id="env-vol-lbl">${Math.round(g.audio.volume * 100)}%</b> ${g.audio.muted ? '<span style="color:#ff5c77;">(MUTED)</span>' : ""}</label>
              <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
                <input type="range" min="0" max="1" step="0.05" value="${g.audio.volume.toFixed(2)}"
                  oninput="document.getElementById('env-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('master', parseFloat(this.value))" />
                <button class="btn small ${g.audio.muted ? "warn" : "primary"}" onclick="window.__GAME__.toggleAudioMute()">${g.audio.muted ? "UNMUTE" : "MUTE"}</button>
              </div>
            </div>
            <div class="slider-group" style="margin-bottom:8px;">
              <label>🏎️ Engine, Exhaust &amp; Turbo Volume: <b id="env-eng-vol-lbl">${Math.round((g.audio.engineVol ?? 0.85) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.engineVol ?? 0.85).toFixed(2)}"
                oninput="document.getElementById('env-eng-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('engine', parseFloat(this.value))" />
            </div>
            <div class="slider-group" style="margin-bottom:8px;">
              <label>📻 Radio Music Volume (Boost up to 150%): <b id="env-rad-vol-lbl">${Math.round((g.audio.radioVol ?? 1.0) * 100)}%</b></label>
              <input type="range" min="0" max="1.5" step="0.05" value="${(g.audio.radioVol ?? 1.0).toFixed(2)}"
                oninput="document.getElementById('env-rad-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('radio', parseFloat(this.value))" />
            </div>
            <div class="slider-group" style="margin-bottom:8px;">
              <label>💥 Weapons &amp; Explosions Volume: <b id="env-wpn-vol-lbl">${Math.round((g.audio.weaponVol ?? 0.90) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.weaponVol ?? 0.90).toFixed(2)}"
                oninput="document.getElementById('env-wpn-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('weapons', parseFloat(this.value))" />
            </div>
            <div class="slider-group" style="margin-bottom:10px;">
              <label>🌧️ Weather &amp; Ambience Volume: <b id="env-amb-vol-lbl">${Math.round((g.audio.ambientVol ?? 0.85) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.ambientVol ?? 0.85).toFixed(2)}"
                oninput="document.getElementById('env-amb-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('ambient', parseFloat(this.value))" />
            </div>
            <div class="slider-group" style="margin-bottom:10px;">
              <label>🎯 Turning / Steering Sensitivity: <b id="env-steer-sens-lbl">${Math.round((g.steerSensitivity ?? 1.0) * 100)}%</b></label>
              <input type="range" min="0.40" max="1.80" step="0.05" value="${(g.steerSensitivity ?? 1.0).toFixed(2)}"
                oninput="document.getElementById('env-steer-sens-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.steerSensitivity=parseFloat(this.value); try{localStorage.setItem('kk_steer_sens_v1', this.value);}catch(_){}" />
            </div>
            <div class="small muted" style="margin:6px 0 4px 0;"><b>🛡️ Driver Assists (ABS / TCS / ESC):</b></div>
            <div class="btn-row" style="margin-bottom:8px;">
              ${(() => {
                if (!g.driverAssists) {
                  let sA = { abs: true, tcs: false, esc: false };
                  try { const r = localStorage.getItem("kk_driver_assists_v1"); if (r) { const p = JSON.parse(r); if (p) sA = { abs: p.abs !== false, tcs: !!p.tcs, esc: !!p.esc }; } } catch (_) {}
                  g.driverAssists = sA;
                }
                const da = g.driverAssists;
                const mkToggle = (k, lbl) => `<button class="btn small ${da[k] ? 'accent' : ''}" onclick="const g=window.__GAME__; g.driverAssists=g.driverAssists||{abs:true,tcs:false,esc:false}; g.driverAssists.${k}=!g.driverAssists.${k}; try{localStorage.setItem('kk_driver_assists_v1', JSON.stringify(g.driverAssists));}catch(_){} g.ui.toast('${lbl}: '+(g.driverAssists.${k}?'ON':'OFF')); g.ui.renderEnvControls();">${lbl}: ${da[k] ? 'ON' : 'OFF'}</button>`;
                return mkToggle("abs", "ABS") + mkToggle("tcs", "TCS") + mkToggle("esc", "ESC");
              })()}
            </div>
            <div class="btn-row" style="margin-bottom:8px;">
              <button class="btn small primary" onclick="window.__GAME__.cycleRadioStation(); window.__GAME__.ui.renderEnvControls();">📻 RADIO: ${["OFF", "SYNTH FM (6m)", "HARDBASS 104.5", "TAIGA LO-FI", "SYMPHONY 107.7"][g.radioStation || 0]}</button>
              <button class="btn small" onclick="window.__GAME__.audio.resetAudioMix(); window.__GAME__.ui.renderEnvControls();">↺ RESET MIX</button>
            </div>
            <div class="info-box small" style="line-height:1.45;">
              <b>Wipers [B]:</b> ${g.wipersOn ? "ON" : "OFF"} • <b>Radio [.]:</b> ${["OFF", "SYNTH FM", "HARDBASS 104.5", "TAIGA LO-FI", "SYMPHONY 107.7"][g.radioStation || 0]} • Settings auto-save!
            </div>
          </div>

          <div class="admin-card">
            <div class="admin-card-title">🖥 PERFORMANCE &amp; WEAK-PC TUNING</div>
            <div class="admin-stat-strip">
              <div><span>LIVE FPS</span><b style="color:${ps.fpsSmooth < 35 ? '#ff5c77' : '#2de08b'}">${Math.round(ps.fpsSmooth)}</b></div>
              <div><span>DRAW CALLS</span><b style="color:#00e5ff;">${g.renderer && g.renderer.info ? g.renderer.info.render.calls : 0}</b></div>
              <div><span>PARTICLES</span><b>${ps.activeCount}/${ps.budget}</b></div>
              <div><span>CHUNKS</span><b>${g.world.chunks.size}</b></div>
            </div>
            <div class="small muted" style="margin:8px 0 5px 0;"><b>Quality Preset:</b></div>
            <div class="btn-row" style="margin-bottom:8px;">
              <button class="btn small ${g.gfxPreset === 'potato' ? 'accent' : ''}" onclick="window.__GAME__.setGraphicsPreset('potato')">POTATO</button>
              <button class="btn small ${g.gfxPreset === 'low' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('low')">LOW</button>
              <button class="btn small ${g.gfxPreset === 'med' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('med')">MED</button>
              <button class="btn small ${g.gfxPreset === 'high' ? 'primary' : ''}" onclick="window.__GAME__.setGraphicsPreset('high')">HIGH</button>
            </div>
            <div class="small muted" style="margin:6px 0 4px 0;"><b>Resolution Scale &amp; Particle Budget:</b></div>
            <div class="btn-row" style="margin-bottom:6px;">
              <button class="btn small ${g.perfOpts && g.perfOpts.resScale === 0.5 ? 'accent' : ''}" onclick="window.__GAME__.setResolutionScale(0.5)">0.5x</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.resScale === 0.75 ? 'primary' : ''}" onclick="window.__GAME__.setResolutionScale(0.75)">0.75x</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.resScale === 1.0 ? 'primary' : ''}" onclick="window.__GAME__.setResolutionScale(1.0)">1.0x</button>
              <button class="btn small ${!g.perfOpts || g.perfOpts.resScale > 1.0 ? 'primary' : ''}" onclick="window.__GAME__.setResolutionScale(1.5)">NATIVE</button>
            </div>
            <div class="btn-row" style="margin-bottom:8px;">
              <button class="btn small ${ps.quality === 'off' ? 'warn' : ''}" onclick="window.__GAME__.setParticleQuality('off')">PTCL OFF</button>
              <button class="btn small ${ps.quality === 'low' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('low')">LOW</button>
              <button class="btn small ${ps.quality === 'med' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('med')">MED</button>
              <button class="btn small ${ps.quality === 'high' ? 'primary' : ''}" onclick="window.__GAME__.setParticleQuality('high')">HIGH</button>
              <button class="btn warn small" onclick="window.__GAME__.clearParticlesNow()">FLUSH</button>
            </div>
            <div class="small muted" style="margin:6px 0 5px 0;"><b>Disable Heavy Effects Individually (Instant Live Toggle):</b></div>
            <div class="btn-row" style="flex-wrap:wrap;gap:5px;margin-bottom:8px;">
              <button class="btn small ${g.perfOpts && g.perfOpts.shadows ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('shadows')">SHADOWS: ${g.perfOpts && g.perfOpts.shadows ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.weatherFx ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('weatherFx')">RAIN/SNOW: ${g.perfOpts && g.perfOpts.weatherFx ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.cityDetail ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('cityDetail')">SKYLINE: ${g.perfOpts && g.perfOpts.cityDetail ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.fxTrails ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('fxTrails')">TRAILS/CASINGS: ${g.perfOpts && g.perfOpts.fxTrails ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.screenShake ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('screenShake')">SHAKE/BLUR: ${g.perfOpts && g.perfOpts.screenShake ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.perfOpts && g.perfOpts.ambience ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('ambience')">AMBIENCE: ${g.perfOpts && g.perfOpts.ambience ? 'ON' : 'OFF'}</button>
              <button class="btn small ${g.remoteDustEnabled ? 'primary' : ''}" onclick="window.__GAME__.toggleRemoteDust()">MP DUST: ${g.remoteDustEnabled ? 'ON' : 'OFF'}</button>
            </div>
            <div class="btn-row">
              <button class="btn small" onclick="window.__GAME__.togglePhotoMode(); window.__GAME__.ui.closeModal();">📷 PHOTO MODE [F8]</button>
              <button class="btn accent small" onclick="window.__GAME__.ui.closeModal(); setTimeout(() => window.__GAME__.captureScreenshot(), 120);">📸 SNAP PNG [F9]</button>
            </div>
          </div>
        </div>`;
    } else if (tab === "tools") {
      bodyHtml = `
        ${hostLockBanner}
        <div class="admin-grid">
          <div class="admin-card">
            <div class="admin-card-title">🛠 PERSONAL RECOVERY &amp; RIG TOOLS</div>
            <div class="admin-action-list">
              <div class="admin-action-row">
                <div><b>Emergency Tow to Nearest Town Garage</b><div class="small muted">Extracts your rig out of ravines or rivers cleanly ($350)</div></div>
                <button class="btn accent small" onclick="window.__GAME__.emergencyTowNearestTown()">TOW ($350)</button>
              </div>
              <div class="admin-action-row">
                <div><b>Right Flipped Vehicle (Jack Recovery)</b><div class="small muted">Same as pressing [U] in the field</div></div>
                <button class="btn primary small" onclick="window.__GAME__.vehicle.flipUpright(window.__GAME__.world); window.__GAME__.ui.closeModal();">FLIP RIG</button>
              </div>
              <div class="admin-action-row">
                <div><b>Return to Title &amp; Deployment Menu</b><div class="small muted">Switch spawn town, inspect balance/fleet, or view atmospheric biome menu</div></div>
                <button class="btn primary small" onclick="window.__GAME__.ui.closeModal(); window.__GAME__.startMenu.open();">OPEN TITLE MENU</button>
              </div>
              <div class="admin-action-row">
                <div><b>Freeze / Lock Turret for Screenshots [MMB]</b><div class="small muted">Locks turret aim while you orbit &amp; zoom camera freely</div></div>
                <button class="btn small ${g.turretFrozen ? 'warn' : 'primary'}" onclick="window.__GAME__.toggleTurretFreeze(); window.__GAME__.ui.renderEnvControls();">${g.turretFrozen ? 'UNLOCK [MMB]' : 'FREEZE [MMB]'}</button>
              </div>
              <div class="admin-action-row">
                <div><b>Mount / Stow Snorkel Tube (Free)</b><div class="small muted">Hide bulky snorkel when not wading deep water</div></div>
                <button class="btn small" onclick="window.__GAME__.toggleActiveSnorkel(); window.__GAME__.ui.renderEnvControls();">TOGGLE SNORKEL</button>
              </div>
              <div class="admin-action-row">
                <div><b>Teleport to Connected LAN Friend</b><div class="small muted">Regroup beside a teammate on the 200 km map</div></div>
                <button class="btn primary small" onclick="window.__GAME__.teleportToFriend()">TELEPORT</button>
              </div>
            </div>
          </div>

          <div class="admin-card" style="border-color:${canControlWorld ? '#ff5c7744' : '#334155'};">
            <div class="admin-card-title" style="color:${canControlWorld ? '#ff8fa3' : '#94a3b8'};">🌪 HOST WORLD &amp; DISASTER SUMMONS ${canControlWorld ? "" : "(🔒 HOST ONLY)"}</div>
            <div class="admin-action-list">
              <div class="admin-action-row">
                <div><b>Rebuild All Broken Wooden Bridges (LAN)</b><div class="small muted">Restores every snapped plank across the Oblast for all players</div></div>
                <button class="btn small" ${disAttr} onclick="window.__GAME__.repairAllBridgesLAN()">REBUILD ALL</button>
              </div>
              <div class="admin-action-row">
                <div><b>Spawn Realistic Tornado (LAN Synced)</b><div class="small muted">Touches down near a random driver with mass-scaled suction</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.spawnTornadoNow()">🌪 TORNADO</button>
              </div>
              <div class="admin-action-row">
                <div><b>Trigger Mountain Snow Avalanche</b><div class="small muted">Sends cascading snow &amp; ice rolling downhill across your path</div></div>
                <button class="btn small" ${disAttr} onclick="window.__GAME__.triggerAvalancheNow()">❄ AVALANCHE</button>
              </div>
              <div class="admin-action-row">
                <div><b>Summon Moroz-Wraith (Borehole Stalker)</b><div class="small muted">Spawns the Severnyy ice cryptid 95m away — shine headlights [L] to make it recoil!</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.summonMorozWraithNow()">❄️ MOROZ-WRAITH</button>
              </div>
            </div>
            <div class="admin-card-title" style="color:#7dd3fc;margin-top:14px;">🌊 OPEN-SEA ABYSSAL &amp; HURRICANE SUMMONS (HOST • SEA ONLY)</div>
            <div class="sea-trigger-grid">
              <button class="btn btn-abyssal hurricane" ${disAttr} onclick="window.__GAME__?.triggerTestHurricane?.(5);">
                <b>🌀 SPAWN CAT-5 HURRICANE</b>
                <small>Open ocean only — eyewall winds &amp; calm eye</small>
              </button>
              <button class="btn btn-abyssal megalodon" ${disAttr} onclick="window.__GAME__?.triggerTestOceanCryptid?.('megalodon');">
                <b>🦈 SPAWN MEGALODON</b>
                <small>Open ocean only — Abyssal Megalodon (34m)</small>
              </button>
              <button class="btn btn-abyssal kraken" ${disAttr} onclick="window.__GAME__?.triggerTestOceanCryptid?.('kraken');">
                <b>🦑 SPAWN ABYSSAL KRAKEN</b>
                <small>Open ocean only — 120m+ Abyssal Kraken</small>
              </button>
              <button class="btn btn-abyssal yamato" ${disAttr} onclick="window.__GAME__?.triggerTestOceanCryptid?.('yamato');">
                <b>⚓ SPAWN YAMATO</b>
                <small>Open ocean only — Ghost Battleship</small>
              </button>
            </div>
          </div>
        </div>`;
    }

    if (tab === "guide") {
      const steps = [
        ["1", "DRIVE, DRIVETRAIN & WINCH", "Engine starts idling — press <b>[WASD]</b> to drive, <b>[Space]</b> handbrake, <b>[P]</b> park hold, <b>[V]</b> 2H/4H/4L transfer case, <b>[2]/[3]</b> diff locks, <b>[T]/[Y]</b> winch/cut, <b>[U]</b> flip rig, and <b>[I]</b> ignition."],
        ["2", "CONTRACTS, TRAILERS & CO-OP", "Pull into any Town Cargo Warehouse (<b>[F]</b>) or open <b>[J]</b> to haul intra-island or cross-ocean freight. Hitch Flatbed, Log, Car-Carrier, or Fuel/Repair trailers — or run shared LAN/Online Convoys."],
        ["3", "3D X-RAY & FIELD REPAIR", "Individual parts (radiator, shocks, pistons, injectors, tires, taillights) wear and break directionally. Hold <b>[X]</b> for live 3D X-Ray diagnostics, or exit (<b>[Shift+F]</b>) and press <b>[F]</b> at your engine bay to field-repair."],
        ["4", "GARAGE, TUNING & FLEET", "Drive into any Town Garage (<b>[F]</b>) for Tab 1 Dealership, Tab 2 <b>3D X-Ray Blueprint &amp; Parts</b> (tires, brands, engine swaps, turbos, lifts), and Tab 3 Dyno &amp; Tuning Presets."],
        ["5", "200 × 200 KM ARCHIPELAGO", "Explore 31 towns across 10 islands: Krasno-Kamenka Mainland, <b>Zolotoy City</b> (Burj Mahiba &amp; GP circuit), <b>Ostrov Tropika</b> &amp; 4 outer spice/volcanic isles, Arctic ports, and radioactive <b>Site-140</b>. Open Map with <b>[M]</b>."],
        ["6", "AVIATION & PARACHUTES", "Visit any Airstrip Hangar (<b>[F]</b>) to summon aircraft (An-2, jets &amp; Falke-140 VTOL). Fly 6-DOF with <b>[W/S]</b> throttle, <b>Arrow Keys</b> pitch/roll, <b>[G]</b> gear, <b>[B]</b> flares, <b>[1/2/3]</b> weapons, and <b>[F×2]</b> / <b>[Shift+F]</b> to parachute eject."],
        ["7", "NAVAL PORTS & BARGES", "Drive onto cyan Ocean Port pads (<b>[F]</b>) to summon Patrol Boats, Strela-X1, Serna Landing Barge, or Zubr Hovercraft. Press <b>[U]</b> to drop barge ramps and ferry vehicles across the sea!"],
        ["8", "FIREARMS, ARMORIES & MILITSIYA", "Visit Town Gun Shops (<b>[F]</b>) for firearms &amp; Kevlar/ceramic armor. On foot: <b>[E]</b> Inventory, <b>[LMB/RMB]</b> shoot/ADS, <b>[R]</b> reload. Causing chaos triggers 5-star Militsiya &amp; high-speed Zolotoy Police chases."],
        ["9", "RACE TRACKS & START CIRCLE", "Drive into the glowing green <b>Start Circle</b> on any circuit and click <b>GO</b> (or press <b>[G]</b>) for a personal 5→1 countdown without affecting other players!"]
      ];
      const tipsOn = g.tipsEnabled !== false;
      bodyHtml = `
        <div class="admin-card" style="margin-bottom:10px;border-color:${isDev ? 'rgba(45,224,139,0.55)' : 'rgba(245,158,11,0.45)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div class="admin-card-title" style="margin:0;color:${isDev ? '#2de08b' : '#f59e0b'};">🔑 DEVELOPER ACCESS VERIFICATION ${isDev ? "— VERIFIED ✓" : ""}</div>
              <div class="small muted" style="margin-top:2px;">${isDev ? "Dev vehicles, F-205E & Zolotoy MG-3 are unlocked in your garage, hangar & armory (hidden from non-dev shops)." : "Enter your developer access code to unlock dev-exclusive test vehicles, aircraft & weapons."}</div>
            </div>
            ${isDev ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button class="btn accent small" onclick="window.__GAME__.grantDevTestFunds()">+$2M TEST FUNDS</button>
                <button class="btn warn small" onclick="window.__GAME__.revokeDevAccess()">🔒 LOCK DEV MODE</button>
              </div>` : `
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <input id="opt-dev-code" type="password" class="admin-search" style="width:200px;" placeholder="Enter dev access code..." onkeydown="if(event.key==='Enter') window.__GAME__.submitDevAccessCode('opt-dev-code','opt-dev-msg')" />
                <button class="btn primary small" onclick="window.__GAME__.submitDevAccessCode('opt-dev-code','opt-dev-msg')">VERIFY CODE</button>
              </div>`}
          </div>
          <div id="opt-dev-msg" class="small" style="margin-top:6px;min-height:14px;"></div>
        </div>
        <div class="admin-card" style="border-color:rgba(168,85,247,0.55); background:linear-gradient(135deg,rgba(20,16,38,0.92),rgba(10,15,24,0.94));">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div class="admin-card-title" style="color:#c084fc;margin:0;">📖 FIELD MANUAL — ${KK.VERSION || "v28.0"} ARCHIPELAGO EDITION</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${(g.isRookieProtected && g.isRookieProtected()) || (g.money || 0) < 500 ? `<button class="btn primary small" onclick="window.__GAME__.freeRookieTowToNearestTown()">🛟 FREE ROOKIE TOW ($0)</button>` : ""}
              ${(g.canClaimReliefGrant && g.canClaimReliefGrant().eligible) ? `<button class="btn accent small" onclick="window.__GAME__.claimReliefGrant(); window.__GAME__.ui.renderEnvControls();">🏛 +$2,500 RELIEF GRANT</button>` : ""}
              <button class="btn small ${tipsOn ? "accent" : ""}" onclick="window.__GAME__.tipsEnabled = !(window.__GAME__.tipsEnabled !== false); window.__GAME__._saveProgress(false); window.__GAME__.ui.renderEnvControls();">${tipsOn ? "💡 FIELD TIPS: ON" : "💡 FIELD TIPS: OFF"}</button>
              <button class="btn small" onclick="window.__GAME__.resetContextualTips(); window.__GAME__.ui.renderEnvControls();">↺ RESET TIPS</button>
              <button class="btn small primary" onclick="window.__GAME__.restartTutorial(); window.__GAME__.ui.closeModal();">▶ REPLAY HQ TUTORIAL</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px;">
            ${steps.map(([num, title, desc]) => `
              <div style="background:rgba(15,23,36,0.88);border:1px solid rgba(168,85,247,0.38);border-radius:8px;padding:10px 12px;">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
                  <span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#a855f7;color:#070a0f;font-weight:900;font-size:12px;">${num}</span>
                  <span style="color:#e9d5ff;font-weight:900;font-size:12px;letter-spacing:0.5px;">${title}</span>
                </div>
                <div style="font-size:12px;line-height:1.48;color:#cbd5e1;">${desc}</div>
              </div>
            `).join("")}
          </div>
        </div>`;
    } else if (tab === "controls") {
      bodyHtml = `
        <div class="admin-grid2">
          <div class="admin-card">
            <div class="admin-card-title">🚗 DRIVING &amp; DRIVETRAIN</div>
            <div class="ctrl-list small">
              <div><b>W / A / S / D</b><span>Drive / Steer</span></div>
              <div><b>Space</b><span>Handbrake / Drift</span></div>
              <div><b>Q / E</b><span>Manual Gear Down / Up</span></div>
              <div><b>4</b><span>Toggle Auto / Manual Gearbox</span></div>
              <div><b>I</b><span>Engine Ignition ON / OFF</span></div>
              <div><b>P</b><span>Parking Brake (Hill Hold)</span></div>
              <div><b>V</b><span>Transfer Case (2H / 4H / 4L)</span></div>
              <div><b>2 / 3</b><span>Front / Rear Diff Locks</span></div>
              <div><b>L / K / H / B</b><span>Headlights / Roof &amp; Searchlight / Horn / Wipers</span></div>
              <div><b>6</b><span>Deploy / Stow Snorkel Anywhere (T-72B / Safari)</span></div>
              <div><b>U</b><span>Flip / Right Overturned Rig</span></div>
              <div><b>1 / 5</b><span>Hitch Trailer / Car-Carrier Hoist</span></div>
            </div>
          </div>
          <div class="admin-card">
            <div class="admin-card-title">⚔ BATTLE &amp; MILITARY SYSTEMS</div>
            <div class="ctrl-list small">
              <div><b>Left Click (LMB)</b><span>Fire Primary Cannon / Rockets / Quad-23mm / KPVT</span></div>
              <div><b>Right Click (Hold)</b><span>360° Turret-Mounted Gunner Scope</span></div>
              <div><b>Middle Click (MMB)</b><span>Freeze / Unlock Turret Tracking</span></div>
              <div><b>Mouse Move</b><span>Continuous War Thunder Yaw &amp; Barrel Elevation</span></div>
              <div><b>R</b><span>Switch Shell / Fire Mode (Strap Cargo on Trucks)</span></div>
              <div><b>Shift (Hold)</b><span>Secondary 14.5mm Roof MG / 40mm AutoKanone</span></div>
              <div><b>Z</b><span>Cycle Optics (Day / FLIR Thermal / Green or Crimson Red NVD)</span></div>
              <div><b>G</b><span>81mm Smoke / Shilka Radar / Donnerschild APS / Race GO</span></div>
              <div><b>Hold X</b><span>Live X-Ray Mechanical &amp; Autoloader View</span></div>
              <div><b>; (Semicolon)</b><span>Toggle Armor Viewer (True Silhouette + Live Mouse Raycast)</span></div>
              <div><b>&#96; (Backquote)</b><span>Toggle Laser Rangefinder / FCS Lead &amp; LWR</span></div>
            </div>
          </div>
          <div class="admin-card">
            <div class="admin-card-title">✈ AVIATION &amp; FLIGHT</div>
            <div class="ctrl-list small">
              <div><b>W / S</b><span>Throttle Up / Down</span></div>
              <div><b>↑ / ↓ &amp; ← / →</b><span>Pitch &amp; Roll (6-DOF)</span></div>
              <div><b>A / D</b><span>Rudder Yaw / Ground Steering</span></div>
              <div><b>Space</b><span>Airbrake / Wheel Brake</span></div>
              <div><b>G / L / ,</b><span>Landing Gear / Lights / Aerobatic Smoke</span></div>
              <div><b>V</b><span>VTOL Hover Mode (Falke-140)</span></div>
              <div><b>1 / 2 / 3 &amp; Shift</b><span>Cannon / AAM / AGM &amp; Radar Lock (Military Jets)</span></div>
              <div><b>LMB / B</b><span>Fire Aircraft Weapon / Deploy Flare Salvo</span></div>
              <div><b>F × 2 / Shift+F</b><span>Mid-Air Parachute Ejection</span></div>
              <div><b>C / H</b><span>Flight Camera / Show-Hide Flight Controls Card</span></div>
            </div>
          </div>
          <div class="admin-card">
            <div class="admin-card-title">⚓ NAVAL &amp; VESSEL HELM</div>
            <div class="ctrl-list small">
              <div><b>W / S / A / D</b><span>Vessel Throttle &amp; Rudder Helm</span></div>
              <div><b>U</b><span>Open / Close Drive-On Barge Ramp (Serna / Zubr)</span></div>
              <div><b>P</b><span>Drop / Weigh Anchor</span></div>
              <div><b>Space</b><span>Step Onto Walkable Boat Deck</span></div>
              <div><b>L / K / H</b><span>Navigation Lights / Searchlight / Foghorn</span></div>
              <div><b>F (On Deck)</b><span>Retake Helm, Board Parked Car, or Step Ashore</span></div>
            </div>
          </div>
          <div class="admin-card">
            <div class="admin-card-title">🚶 INTERACTION &amp; ON-FOOT</div>
            <div class="ctrl-list small">
              <div><b>F</b><span>Universal Interact (Garage, Warehouse, Armory, Gas, NPCs, Enter/Exit)</span></div>
              <div><b>Shift + F</b><span>Force Exit Vehicle / Mid-Air Parachute Eject</span></div>
              <div><b>RMB (Unarmed)</b><span>Open Radial Interaction &amp; Emote Wheel (LMB Drags Camera)</span></div>
              <div><b>LMB / RMB (Armed)</b><span>Fire Weapon / Aim Down Sights (ADS) • [R] Reload</span></div>
              <div><b>F (Front / Rear Bay)</b><span>Open Engine Repair Menu (strictly Front or Rear bay!)</span></div>
              <div><b>E (On Foot)</b><span>Open / Close On-Foot Inventory</span></div>
              <div><b>T / Y</b><span>Attach &amp; Reel Winch (Shift+T Slack) / Cut Winch</span></div>
            </div>
          </div>
          <div class="admin-card">
            <div class="admin-card-title">📷 CAMERA &amp; MENUS</div>
            <div class="ctrl-list small">
              <div><b>C / Scroll Wheel</b><span>Cycle Camera (Chase/Hood/Convoy/Cockpit) / Zoom</span></div>
              <div><b>M / J / O</b><span>200 km GPS Map / Contracts Board / Options Menu</span></div>
              <div><b>Tab / F9</b><span>Online Players &amp; Cash Transfer / Instant PNG Snap</span></div>
              <div><b>Enter / Esc</b><span>LAN Radio Chat (or Advance Tip) / Close Modal</span></div>
            </div>
          </div>
        </div>`;
    }

    if (tab === "ranks") {
      const prog = g.progression;
      const ri = prog ? prog.getRankInfo() : { level: 1, title: "Oblast Rookie", badge: "🥉", color: "#94a3b8", xp: 0, nextXp: 250, nextTitle: "Mud Runner", pct: 0, perk: "" };
      const unlockedMap = prog ? prog.unlocked : {};
      const allAch = KK.ACHIEVEMENTS || [];
      const unlockedCnt = allAch.filter((a) => !!unlockedMap[a.id]).length;
      const achCards = allAch.map((a) => {
        const done = !!unlockedMap[a.id];
        return `<div class="ach-card ${done ? "unlocked" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <b style="color:${done ? "#ffd166" : "#cbd5e1"};font-size:12px;">${a.icon} ${a.name}</b>
            <span class="small" style="color:${done ? "#2de08b" : "#64748b"};font-weight:800;">${done ? "✓ DONE" : a.cat}</span>
          </div>
          <div class="small muted" style="margin-top:3px;line-height:1.35;">${a.desc}</div>
          <div class="small" style="margin-top:4px;color:#80faff;font-family:monospace;">+$${a.cash.toLocaleString()} • +${a.xp} XP</div>
        </div>`;
      }).join("");
      bodyHtml = `
        <div class="admin-card" style="margin-bottom:10px;border-color:${ri.color}66;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div class="small muted">CURRENT ARCHIPELAGO RANK</div>
              <b style="font-size:18px;color:${ri.color};">${ri.badge} LEVEL ${ri.level} — ${ri.title.toUpperCase()}</b>
              <div class="small" style="color:#2de08b;margin-top:2px;">Active Perk: ${ri.perk}</div>
            </div>
            <div style="text-align:right;font-family:monospace;">
              <b style="color:#ffd166;font-size:14px;">${ri.xp.toLocaleString()} / ${ri.nextXp.toLocaleString()} XP</b>
              <div class="small muted">Next: ${ri.nextTitle} (${ri.pct}%)</div>
            </div>
          </div>
          <div class="sm-surv-track" style="height:10px;margin-top:8px;"><div class="sm-surv-fill" style="width:${ri.pct}%;background:${ri.color};"></div></div>
        </div>
        <div class="admin-card">
          <div class="admin-card-title" style="color:#ffd166;">🏆 ACHIEVEMENTS (${unlockedCnt} / ${allAch.length} UNLOCKED)</div>
          <div class="ach-grid">${achCards}</div>
        </div>`;
    }

    el.innerHTML = `
      <div class="sub-tabs" style="margin-bottom:12px;">
        ${tabBtn("audio",    "🔊 AUDIO & GRAPHICS")}
        ${tabBtn("world",    canControlWorld ? "🌍 WORLD & WEATHER" : "🔒 WORLD & WEATHER")}
        ${tabBtn("tools",    "⚡ TOOLS & SUMMONS")}
        ${tabBtn("controls", "🎮 CONTROLS")}
        ${tabBtn("ranks",    "🏆 RANKS")}
        ${tabBtn("guide",    "📖 GUIDE & DEV")}
      </div>
      ${bodyHtml}`;
  }

  _updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, focusGx, focusGz) {
    // 1. Auto-expand Online/LAN box on connection; keep compact in Solo mode unless toggled
    const isOnline = !!(game.network && game.network.mode !== "offline");
    if (isOnline && !this._lanLastOnline) {
      this._lanUserCollapsedOnline = false;
      this.toggleLanPanel(true);
    } else if (!isOnline && this._lanLastOnline) {
      this._lanUserCollapsedOnline = false;
    }
    this._lanLastOnline = isOnline;
    if (isOnline && !this._lanExpanded && !this._lanUserCollapsedOnline) {
      this.toggleLanPanel(true);
    }

    // 2. Foreboding Sea Threat & Cat 1-5 Hurricane HUD Banner + Vignette/Helm Pulse
    const oc = game.oceanCryptids;
    const seaWarn = (oc && oc.activeWarning) ? oc.activeWarning : null;
    const seaDread = (oc && typeof oc.seaDreadLevel === "number") ? oc.seaDreadLevel : 0;
    const hEff = (game.hazards && typeof game.hazards.getHurricaneEffectAt === "function")
      ? game.hazards.getHurricaneEffectAt(focusGx, focusGz) : null;
    const hasHurr = !!(hEff && hEff.active);

    const isEyewall = !!(hasHurr && hEff.inEyewall);
    const isDread = seaDread > 0.35;
    if (this._hudLastVal["_body:dread"] !== isDread) {
      this._hudLastVal["_body:dread"] = isDread;
      document.body.classList.toggle("sea-dread-active", isDread);
    }
    if (this._hudLastVal["_body:eyewall"] !== isEyewall) {
      this._hudLastVal["_body:eyewall"] = isEyewall;
      document.body.classList.toggle("hurricane-eyewall-active", isEyewall);
    }
    setCls("hud-helm", "sea-dread-active", isDread);
    setCls("hud-helm", "hurricane-eyewall-active", isEyewall);

    const showSeaBanner = !!(seaWarn || hasHurr);
    setCls("sea-threat-banner", "hidden", !showSeaBanner);
    if (showSeaBanner) {
      let bannerHtml = "";
      if (seaWarn) {
        const kind = seaWarn.kind || "kraken";
        const sev = seaWarn.severity || "omen";
        const kickerMap = {
          kraken: "🦑 ABYSSAL SONAR CONTACT // TRENCH LEVIATHAN",
          megalodon: "🦈 APEX SURFACE CONTACT // ABYSSAL MEGALODON",
          yamato: "⚓ GHOST DREADNOUGHT RADAR // YAMATO"
        };
        const kicker = kickerMap[kind] || "🌊 ABYSSAL ANOMALY DETECTED";
        const safeTitle = String(seaWarn.title || "UNKNOWN SEA CONTACT").replace(/</g, "&lt;");
        const safeDetail = String(seaWarn.detail || "").replace(/</g, "&lt;");
        bannerHtml += `<div class="sea-threat-card kind-${kind} sev-${sev}">
          <div class="sea-threat-kicker">${kicker}</div>
          <div class="sea-threat-title">${safeTitle}</div>
          ${safeDetail ? `<div class="sea-threat-detail">${safeDetail}</div>` : ""}
        </div>`;
      }
      if (hasHurr) {
        const cat = Math.max(1, Math.min(5, Math.round(hEff.cat || 3)));
        const phase = hEff.inEye ? "INSIDE THE EYE" : (hEff.inEyewall ? "EYEWALL" : "APPROACHING");
        const phaseCls = hEff.inEye ? "phase-eye" : (hEff.inEyewall ? "phase-eyewall" : "phase-approaching");
        const baseHpa = [1002, 988, 974, 956, 938, 915][cat] || 956;
        const hpa = Math.round(baseHpa - (hEff.inEye ? 6 : (hEff.intensity || 0) * 4));
        const distM = typeof hEff.dist === "number" ? hEff.dist : 0;
        const distTxt = distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${Math.round(distM)} m`;
        bannerHtml += `<div class="hurricane-baro-card ${phaseCls}">
          <span class="hbaro-cat">🌀 CAT-${cat} HURRICANE</span>
          <span class="hbaro-phase">${phase}</span>
          <span class="hbaro-meta">${hpa} hPa • ${distTxt}</span>
        </div>`;
      }
      setHtml("sea-threat-banner", bannerHtml);
    }

    // 3. Compact Quick Vehicle Systems Bar state sync
    const activeBoat = game.boats ? game.boats.activeBoat : null;
    const showCarBtns = !activeBoat && !game.onFoot && !game.ridingWithPeerId;
    setCls("quick-veh-btns", "hidden", !showCarBtns);
    if (showCarBtns && game.vehicle) {
      const veh = game.vehicle;
      setCls("qbtn-lights", "on", !!veh.headlights);
      setTxt("qbtn-4wd-lbl", veh.driveMode || "4H");
      setCls("qbtn-4wd", "on", veh.driveMode === "4H" || veh.driveMode === "4L" || veh.driveMode === "AWD" || veh.driveMode === "TRK");
      setCls("qbtn-4wd", "warn", veh.driveMode === "4L");
      setCls("qbtn-diffs", "on", !!(veh.frontLock || veh.rearLock));
      setCls("qbtn-winch", "on", !!(veh.winch && veh.winch.active));
    }
  }

  updateHUD(game) {
    const v = game.vehicle, vs = v.vState, spec = v.spec, eng = KK.ENGINES[vs.engineId];
    const cache = this._hudCache, last = this._hudLastVal;
    const getEl = (id) => cache[id] || (cache[id] = document.getElementById(id));
    const setTxt = (id, val) => {
      const s = String(val);
      if (last[id] === s) return;
      last[id] = s;
      const e = getEl(id);
      if (e) e.textContent = s;
    };
    const setHtml = (id, html) => {
      const k = id + ":h";
      if (last[k] === html) return;
      last[k] = html;
      const e = getEl(id);
      if (e) e.innerHTML = html;
    };
    const setStyle = (id, prop, val) => {
      const k = id + ":s:" + prop;
      if (last[k] === val) return;
      last[k] = val;
      const e = getEl(id);
      if (e) e.style[prop] = val;
    };
    const setAttr = (id, attr, val) => {
      const k = id + ":a:" + attr;
      if (last[k] === val) return;
      last[k] = val;
      const e = getEl(id);
      if (e) e.setAttribute(attr, val);
    };
    const setCls = (id, cls, force) => {
      const b = !!force;
      const k = id + ":c:" + cls;
      if (last[k] === b) return;
      last[k] = b;
      const e = getEl(id);
      if (e) e.classList.toggle(cls, b);
    };

    const engOverall = KK.getEngineOverallHealth(vs);
    const activePlane = game.planes ? game.planes.activePlane : null;
    const activeBoat = game.boats ? game.boats.activeBoat : null;
    if (game.progression) {
      const ri = game.progression.getRankInfo();
      setTxt("hud-rank-pill", `${ri.badge} LV.${ri.level}`);
    }
    setCls("hud-dash", "hidden", !!activeBoat || !!activePlane || !!game.onFoot);
    setCls("hud-helm", "hidden", !activeBoat || !!activePlane);
    setCls("hud-flight", "hidden", !activePlane);
    if (activeBoat || activePlane) setCls("hud-foot-panel", "hidden", true);

    if (activePlane) {
      const sp = activePlane.spec;
      let hdgRad;
      if (activePlane.quat) {
        const q = activePlane.quat;
        const fx = 2 * (q.x * q.z + q.w * q.y);
        const fz = 1 - 2 * (q.x * q.x + q.y * q.y);
        hdgRad = (fx * fx + fz * fz > 1e-4) ? Math.atan2(fx, -fz) : Math.atan2(Math.sin(activePlane.yaw), -Math.cos(activePlane.yaw));
      } else {
        hdgRad = Math.atan2(Math.sin(activePlane.yaw), -Math.cos(activePlane.yaw));
      }
      const hdg = Math.round(((hdgRad * 180 / Math.PI) + 360) % 360);
      const thrPct = Math.round((activePlane.throttle || 0) * 100);
      const isStall = !activePlane.onGround && !activePlane.vtolMode && activePlane.speedKmh < (sp.stallKmh || 70);
      const fltState = activePlane.vtolMode ? "VTOL HOVER" : (activePlane.onWater ? "WATER" : (activePlane.onGround ? "RUNWAY" : (isStall ? "STALL!" : (activePlane.speedKmh >= 1225 ? "MACH 1+" : "AIRBORNE"))));

      const hpPct = Math.round(((activePlane.hp !== undefined ? activePlane.hp : activePlane.maxHp || 100) / Math.max(1, activePlane.maxHp || 100)) * 100);
      const fuelPct = Math.round(((activePlane.fuel !== undefined ? activePlane.fuel : 100) / Math.max(1, activePlane.fuelCapacity || 100)) * 100);
      setTxt("flt-name", `✈ ${sp.name.toUpperCase()} (${hpPct}% HP)`);
      setTxt("flt-mode", activePlane.fuel <= 0 ? "FLAMEOUT!" : (activePlane.airbraking ? "AIRBRAKE" : (activePlane.groundBraking ? "WHEEL BRK" : fltState)));
      setTxt("flt-kmh", String(Math.round(activePlane.speedKmh || 0)));
      setTxt("flt-alt", `ALT ${Math.round(activePlane.agl || 0)}m`);
      setTxt("flt-hdg", `HDG ${String(hdg).padStart(3, "0")}° • THR ${thrPct}%`);
      setTxt("flt-fuel", `${fuelPct}%`);
      setStyle("flt-fuel", "color", fuelPct <= 18 ? "#ff4d6d" : (fuelPct <= 40 ? "#ffd166" : "#2de08b"));
      setTxt("flt-gload", `${(activePlane.gLoad || 1.0).toFixed(1)}G`);
      setTxt("flt-gear", activePlane.gearDown ? "DOWN" : "UP");
      setStyle("flt-gear", "color", activePlane.gearDown ? "#2de08b" : "#ffd166");
      setTxt("flt-ammo", sp.military ? `C:${activePlane.ammoCannon} AA:${activePlane.ammoAAM || 0} AG:${activePlane.ammoAGM || 0}` : "CIVIL");
      setTxt("flt-badge-brk", activePlane.onGround ? "WHEEL BRK [SPACE]" : "AIRBRAKE [SPACE]");
      setCls("flt-badge-brk", "warn", !!(activePlane.airbraking || activePlane.groundBraking));
      setCls("flt-badge-xray", "on", !!activePlane.xrayOn);
      setTxt("flt-badge-msl", sp.military ? `WPN: ${activePlane.weaponMode === "CANNON" ? "GUNS" : (activePlane.weaponMode || "GUNS")} [WHEEL]` : "CIVIL");
      setCls("flt-badge-msl", "on", sp.military);
      setCls("flt-badge-tgt", "on", sp.military && game.planes && !!game.planes.lockedTargetId);
      setCls("flt-badge-lights", "on", !!activePlane.lightsOn);
      setCls("flt-badge-smoke", "on", !!activePlane.smokeOn);
      setCls("flt-badge-flares", "warn", sp.military && activePlane.flares > 0);
      setCls("flt-badge-armor", "on", !!activePlane.armorViewOn);
      setCls("flt-badge-vtol", "on", !!activePlane.vtolMode);

      setTxt("hud-coords", `${(activePlane.gx / 1000).toFixed(2)}km, ${(activePlane.gz / 1000).toFixed(2)}km | AIRBORNE`);
      setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
      setTxt("hud-time", game.weather.getTimeString());
      setTxt("hud-weather", game.weather.weather.toUpperCase());
      setTxt("hud-biome", game.world.getBiomeName(activePlane.gx, activePlane.gz));
      setTxt("hud-account-pill", "👤 " + ((game.network && game.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER"));
      setCls("hud-cargo-box", "hidden", true);
      if (game.waypoint) {
        const dx = game.waypoint.x - activePlane.gx, dz = game.waypoint.z - activePlane.gz;
        const bearing = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
        setTxt("hud-waypoint", `GPS: ${game.waypoint.label} — ${(Math.hypot(dx, dz) / 1000).toFixed(2)} km (HDG ${Math.round(bearing)}°)`);
        setCls("hud-waypoint", "hidden", false);
      } else {
        setCls("hud-waypoint", "hidden", true);
      }
      const fltWarns = [];
      if (isStall) fltWarns.push("⚠ STALL WARNING — INCREASE THROTTLE [W] OR PITCH DOWN!");
      if (activePlane.modules) {
        for (const [mk, m] of Object.entries(activePlane.modules)) {
          if (m && m.hp < 65) {
            const extra = (mk === "fuelTank") ? " LEAKING" : "";
            fltWarns.push(`⚠ ${m.label.toUpperCase()}${extra} ${Math.round(m.hp)}%`);
          }
        }
      }
      if (game.aiFortress && game.aiFortress.getVaultPrompt) {
        const vp = game.aiFortress.getVaultPrompt(activePlane.gx, activePlane.gy, activePlane.gz);
        if (vp) fltWarns.unshift(vp.label);
      }
      setTxt("hud-warnings", fltWarns.slice(0, 4).join(" • "));
      this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, activePlane.gx, activePlane.gz);
      this.drawCompassAndRadar(game);
      this.drawShilkaRadar(game);
      return;
    }

    if (activeBoat) {
      const sp = activeBoat.spec;
      const kts = Math.round((activeBoat.speedKmh || 0) / 1.852);
      const hdg = Math.round(((Math.atan2(Math.sin(activeBoat.yaw), -Math.cos(activeBoat.yaw)) * 180 / Math.PI) + 360) % 360);
      const thr = activeBoat.throttleCmd || 0;
      const boatCr = !!(game.boatCruiseOn && !activeBoat.anchored);
      const tele = activeBoat.anchored ? (sp.amphibious ? "CUSHION OFF" : "ANCHORED")
        : (boatCr ? `CRUISE ${Math.round((game.boatCruiseKmh || 0) / 1.852)}K` : (thr > 0.1 ? (activeBoat.boostCmd ? "FLANK" : "AHEAD") : (thr < -0.1 ? "ASTERN" : "STOP")));
      const depthTxt = activeBoat.isBeached ? "BEACHED" : (activeBoat.waterDepth < 3.5 ? `SHOAL ${activeBoat.waterDepth.toFixed(1)}m` : `${Math.round(activeBoat.waterDepth)}m`);
      const loadT = (game.boats.getPayloadKg(activeBoat, game.network ? game.network.remotePlayers : null) / 1000).toFixed(1);
      const maxT = Math.round((sp.maxPayloadKg || 0) / 1000);

      setTxt("helm-vessel-name", "⚓ " + sp.name.toUpperCase());
      setTxt("helm-telegraph", tele);
      setTxt("helm-kts", String(kts));
      setTxt("helm-kmh", `${Math.round(activeBoat.speedKmh || 0)} KM/H`);
      setTxt("helm-hdg", `HDG ${String(hdg).padStart(3, "0")}°`);
      setTxt("helm-depth", depthTxt);
      setTxt("helm-payload", maxT > 0 ? `${loadT}/${maxT}t` : "SOLO 1P");
      setTxt("helm-lock", maxT > 0 ? (activeBoat.deckLocked ? "LOCKED" : "OPEN") : "N/A");
      setStyle("helm-lock", "color", activeBoat.deckLocked ? "#ffd166" : "#2de08b");
      setTxt("helm-anchor", sp.amphibious ? (activeBoat.anchored ? "DUMPED" : "HOVER") : (activeBoat.anchored ? "DROPPED" : "WEIGHED"));
      setStyle("helm-anchor", "color", activeBoat.anchored ? "#ff9f1c" : "#2de08b");
      setCls("helm-badge-nav", "on", !!activeBoat.navLightsOn);
      setCls("helm-badge-spot", "on", !!activeBoat.spotLightOn);
      setCls("helm-badge-anc", "warn", !!activeBoat.anchored);
      setCls("helm-badge-cruise", "on", boatCr);

      setTxt("hud-coords", `${(activeBoat.gx / 1000).toFixed(2)}km, ${(activeBoat.gz / 1000).toFixed(2)}km | SEA HELM`);
      setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
      setTxt("hud-time", game.weather.getTimeString());
      setTxt("hud-weather", game.weather.weather.toUpperCase());
      setTxt("hud-biome", game.world.getBiomeName(activeBoat.gx, activeBoat.gz));
      setTxt("hud-account-pill", "👤 " + ((game.network && game.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER"));
      setCls("hud-cargo-box", "hidden", true);
      if (game.waypoint) {
        const dx = game.waypoint.x - activeBoat.gx, dz = game.waypoint.z - activeBoat.gz;
        const bearing = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
        setTxt("hud-waypoint", `GPS: ${game.waypoint.label} — ${(Math.hypot(dx, dz) / 1000).toFixed(2)} km (HDG ${Math.round(bearing)}°)`);
        setCls("hud-waypoint", "hidden", false);
      } else {
        setCls("hud-waypoint", "hidden", true);
      }
      setTxt("hud-warnings", "");
      this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, activeBoat.gx, activeBoat.gz);
      this.drawCompassAndRadar(game);
      this.drawShilkaRadar(game);
      return;
    }

    const isHaywire = (game.empGlitchTimer || 0) > 0;
    const isRad = (game.empKind === "radiation");
    if (isHaywire) {
      // ELECTRONICS HAYWIRE — Speedometer, RPM, Gear, Boost, Temp, Fuel & Coords go completely scrambled!
      const glGear = ["E", "?", "9", "X", "R", "0", "#"][Math.floor(Math.random() * 7)];
      setTxt("hud-speed", Math.random() < 0.25 ? "ERR" : String(Math.floor(Math.random() * 999)));
      setTxt("hud-gear", glGear);
      setTxt("hud-rpm", Math.floor(Math.random() * 14999) + " RPM");
      setTxt("hud-boost", (Math.random() * 88 - 10).toFixed(1) + " PSI");
      setTxt("hud-drivemode", isRad ? "RAD-EMP" : "STATIC");
      setTxt("hud-temp", Math.floor(Math.random() * 499) + "°C");
      setTxt("hud-egt", Math.floor(Math.random() * 1999) + "°C");
      setTxt("hud-fuel", Math.floor(Math.random() * 199) + "%");
      setTxt("hud-engine-hp", Math.random() < 0.4 ? "ERR" : (Math.floor(Math.random() * 100) + "%"));
      setStyle("hud-rpm-bar", "width", Math.floor(Math.random() * 100) + "%");
      setStyle("hud-rpm-bar", "background", isRad ? "#00e5ff" : "#ff3b5c");
      setTxt("hud-coords", `???.??km, ???.??km | SIGNAL LOST`);
    } else {
      setTxt("hud-speed", Math.round(v.speedKmh));
      setTxt("hud-gear", v.gear === -1 ? "R" : (v.gear === 0 ? "N" : String(v.gear)));
      setTxt("hud-rpm", Math.round(v.rpm) + " RPM");
      setTxt("hud-boost", v.boostPsi.toFixed(1) + " PSI");
      setTxt("hud-drivemode", v.driveMode + (v.rearLock ? " +RLOCK" : "") + (v.frontLock ? " +FLOCK" : "") + (game.carCruiseOn ? ` • CC ${Math.round(game.carCruiseKmh)}` : ""));
      const rpmPct = Math.min(100, (v.rpm / eng.redlineRpm) * 100);
      setStyle("hud-rpm-bar", "width", rpmPct.toFixed(1) + "%");
      setStyle("hud-rpm-bar", "background", rpmPct > 86 ? "#ef476f" : "#00e5ff");
      // v16.7 CPM2 Analog RPM Needle (-135° -> +125°), Fuel Needle (-65° -> +65°), CEL & Odometer!
      const rpmNorm10 = Math.max(0, Math.min(1.0, (v.rpm || 0) / Math.max(7000, eng.redlineRpm * 1.15)));
      const deg = -135 + rpmNorm10 * 260;
      setAttr("hud-rpm-needle", "transform", `rotate(${deg.toFixed(1)} 110 108)`);
      const fFrac = Math.max(0, Math.min(1, (vs.fuel || 0) / Math.max(1, spec.fuelCapacity || 60)));
      setAttr("hud-fuel-needle", "transform", `rotate(${(-65 + fFrac * 130).toFixed(1)} 110 194)`);
      const celOn = (engOverall < 68 || v.coolantTemp > 110 || v.hydrolocked);
      setAttr("hud-cel-icon", "opacity", celOn ? "1.0" : "0.18");
      const odoKm = (((vs.odometerM || 0) / 1000) || (game.stats ? game.stats.distanceKm : 0)).toFixed(1).padStart(6, "0");
      setTxt("hud-odo", odoKm);

      // Special Sports Car 2D HUD Speedometer (NSX, GT-R, GR GT, ToroFerro V10/V12, Porsche, WRX, Evo)
      const vidNow = vs.vehicleId;
      const isSportsHud = (vidNow === "nsx_typer" || vidNow === "gtr_r35" || vidNow === "gr_gt" || vidNow === "toroferro_v10" || vidNow === "toroferro_v12" || vidNow === "porsche_dakar" || vidNow === "wrx" || vidNow === "evo");
      setCls("hud-dash", "sport-cluster", isSportsHud);
      setCls("hud-sport-cluster", "hidden", !isSportsHud);
      setCls("hud-std-cluster", "hidden", isSportsHud);
      if (isSportsHud) {
        const spRpmNorm = Math.max(0, Math.min(1, (v.rpm || 0) / Math.max(7000, eng.redlineRpm || 8500)));
        const arcOff = Math.max(0, 302 * (1 - spRpmNorm));
        setAttr("sport-rpm-arc", "stroke-dashoffset", arcOff.toFixed(1));
        setTxt("sport-speed", Math.round(v.speedKmh));
        setTxt("sport-gear", v.gear === -1 ? "R" : (v.gear === 0 ? "N" : String(v.gear)));
        setTxt("sport-odo", odoKm);
        const tagTxt = vidNow === "nsx_typer" ? ((v.rpm || 0) > 5800 ? "⚡ VTEC ENGAGED" : "TYPE-R NA1")
          : ((vidNow === "toroferro_v10" || vidNow === "toroferro_v12") ? "CORSA" : "SPORT GT");
        setTxt("sport-tag", tagTxt);
        const boostPct = Math.max(0, Math.min(100, ((v.boostPsi || 0) / 24) * 100));
        setStyle("sport-boost-bar", "width", boostPct.toFixed(1) + "%");
        const ledWrap = getEl("sport-shift-leds");
        if (ledWrap && ledWrap.children) {
          const redFlash = spRpmNorm > 0.93 && (Math.floor(performance.now() / 85) % 2 === 0);
          for (let li = 0; li < ledWrap.children.length; li++) {
            const on = redFlash || spRpmNorm >= (0.48 + li * 0.052);
            const c = !on ? "rgba(255,255,255,0.10)" : (li >= 7 ? "#ff1744" : (li >= 4 ? "#ffd166" : "#00f0ff"));
            ledWrap.children[li].style.background = c;
            ledWrap.children[li].style.boxShadow = on ? `0 0 8px ${c}` : "none";
          }
        }
      }
      setTxt("hud-temp", Math.round(v.coolantTemp) + "°C");
      setStyle("hud-temp", "color", v.coolantTemp > 112 ? "#ff4d6d" : "#dce6f2");
      setTxt("hud-egt", Math.round(v.egtTemp) + "°C");
      setStyle("hud-egt", "color", v.egtTemp > 890 ? "#ff4d6d" : "#ffb703");
      setTxt("hud-fuel", `${Math.round((vs.fuel / spec.fuelCapacity) * 100)}%`);
      setTxt("hud-engine-hp", `${Math.round(engOverall)}%`);
      setTxt("hud-coords", `${(v.pos.x / 1000).toFixed(2)}km, ${(v.pos.z / 1000).toFixed(2)}km | Dirt ${Math.round((vs.dirtLevel || 0) * 100)}%`);
    }
    setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
    setTxt("hud-time", game.weather.getTimeString());
    setTxt("hud-weather", game.weather.weather.toUpperCase());
    setTxt("hud-biome", game.world.getBiomeName(v.pos.x, v.pos.z));
    setTxt("hud-account-pill", "👤 " + ((game.network && game.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER"));

    const totalCargo = v.cargoCount + (game.trailer ? game.trailer.cargoCount : 0);
    if (totalCargo > 0 || game.activeContract || game.trailer) {
      setCls("hud-cargo-box", "hidden", false);
      const ac = game.activeContract;
      const needPickup = !!(ac && !ac.pickedUp);
      const targetTown = ac ? (needPickup ? (KK.TOWNS[ac.fromTown] || KK.TOWNS[0]) : (ac.toBar ? { name: "Captain Slow's Pub", x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : KK.TOWNS[ac.toTown])) : null;
      const distTxt = targetTown ? `${(Math.hypot(targetTown.x - v.pos.x, targetTown.z - v.pos.z) / 1000).toFixed(2)} km` : (game.trailer ? `Trailer: ${game.trailer.hitched ? "HITCHED [1]" : "UNHITCHED [1]"}` : "--");
      const trTag = game.trailer ? ` + Tr:${game.trailer.cargoCount}` : "";
      setTxt("hud-cargo-info", needPickup ? `Awaiting Pickup at Origin Dock [F]` : `Load: ${v.cargoCount}${trTag} | ${v.cargoStrapped ? "STRAPPED" : "UNSTRAPPED!"} | Intact: ${v.cargoIntegrity.toFixed(0)}%`);
      setTxt("hud-cargo-dest", targetTown ? `${needPickup ? "PICKUP" : "To"} ${targetTown.name} (${distTxt})` : "Free Cargo Haul");
      const gp = Math.min(100, (v.peakGForce / 4.0) * 100);
      setStyle("hud-gforce-bar", "width", gp.toFixed(1) + "%");
      setStyle("hud-gforce-bar", "background", gp > 55 ? "#ff3b5c" : "#ffd166");
    } else {
      setCls("hud-cargo-box", "hidden", true);
    }

    if (game.waypoint) {
      const dx = game.waypoint.x - v.pos.x, dz = game.waypoint.z - v.pos.z;
      const bearing = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
      setTxt("hud-waypoint", `GPS: ${game.waypoint.label} — ${(Math.hypot(dx, dz) / 1000).toFixed(2)} km (HDG ${Math.round(bearing)}°)`);
      setCls("hud-waypoint", "hidden", false);
    } else {
      setCls("hud-waypoint", "hidden", true);
    }

    const focusGx = game.onFoot && game.playerFoot ? game.playerFoot.x : v.pos.x;
    const focusGz = game.onFoot && game.playerFoot ? game.playerFoot.z : v.pos.z;
    this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, focusGx, focusGz);
    this.drawCompassAndRadar(game);

    setCls("cryptid-alert", "hidden", true);

    // Live Multi-Step Timed Repair / Tire-Swap Progress Bar!
    const tw = game.timedWork;
    if (tw) {
      const pct = Math.min(100, Math.round((tw.elapsed / tw.totalDur) * 100));
      const curStep = tw.steps[tw.stepIdx] || tw.steps[tw.steps.length - 1];
      setHtml("work-progress-box", `<div class="work-title">${tw.title} (${pct}%)</div>
        <div class="work-step">Step ${tw.stepIdx + 1}/${tw.steps.length}: ${curStep.label}</div>
        <div class="work-bar-bg"><div class="work-bar-fill" style="width:${pct}%"></div></div>
        <div class="small muted" style="margin-top:3px;">Press [ESC] to cancel</div>`);
      setCls("work-progress-box", "hidden", false);
    } else {
      setCls("work-progress-box", "hidden", true);
    }

    // 3D X-ray lives directly on the vehicle rig — keep 2D box hidden without short-circuiting below!
    setCls("xray-hud-panel", "hidden", true);

    // v14.0B: TOP RED STRIP (#hud-warnings) SHOWS STRICTLY BROKEN / CRITICAL CAR FAULTS ONLY (hidden when on foot!)
    this.drawShilkaRadar(game);
    const warns = [];
    if (!game.onFoot) {
      const blownList = (vs.blownTires || []).map((b, i) => b ? spec.wheels[i].id : null).filter(Boolean);
      if (blownList.length > 0) warns.push(`FLAT TIRE`);
      if (vs.burnedOut) warns.push("BURNED OUT");
      else if (v.hydrolocked) warns.push("HYDROLOCKED");
      else if (engOverall < 18) warns.push("ENGINE DEAD");
      else if (v.coolantTemp > 118) warns.push("OVERHEAT");
      if ((vs.fuel / spec.fuelCapacity) < 0.10) warns.push("LOW FUEL");
    }

    // DEDICATED BOTTOM-RIGHT MILITARY / TANK INTERFACE (inside #hud-dash) & STANDALONE ON-FOOT PANEL (#hud-foot-panel)
    const vid = vs.vehicleId;
    const isFootGun = !!(game.onFoot && !game.ridingWithPeerId);
    const isMil = !game.onFoot && (vid === "t72" || vid === "pzkpfw_140a4" || vid === "bm21" || vid === "shilka" || (vid === "btr80" && !!vs.upgrades.btrTurret));
    setCls("hud-military-panel", "hidden", !isMil);
    if (isFootGun && !game.photoMode) {
      const para = game.playerParachute;
      if (para && para.active) {
        const gH = Math.max(KK.SEA_LEVEL || -32, game.world.getTerrainInfo(game.playerFoot.x, game.playerFoot.z, false).height);
        const aglM = Math.max(0, Math.round(game.playerFoot.y - gH));
        const pct = Math.min(100, Math.round((aglM / 250) * 100));
        setCls("hud-foot-panel", "hidden", false);
        setHtml("hud-foot-panel", `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#ff9f1c;">🪂 ${para.deployed ? "PARACHUTE DESCENT" : "FREEFALL — CHUTE DEPLOYING"}</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${pct}%;background:#38bdf8;"></div><span>AGL ${aglM}m</span></div>
          </div>
          <div class="mil-sub">[WASD] Steer • [Space] ${para.deployed ? "Fast-Fall" : "Open Chute"}</div>`);
      } else {
        const wid = game.equippedWeaponId;
        const wDef = wid && KK.WEAPONS ? KK.WEAPONS[wid] : null;
        const wSt = wid && game.ownedWeapons ? game.ownedWeapons[wid] : null;
        const flChip = game.flashlightOn ? ` • <b style="color:#ffd166;">🔦 LIGHT ON [L]</b>` : "";
        if (wDef && wSt) {
          const rRem = game._gunReloadTimer || 0, rTot = game._gunReloadTotal || wDef.reloadTime || 2.0;
          const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : Math.round((wSt.mag / Math.max(1, wDef.magSize)) * 100);
          setCls("hud-foot-panel", "hidden", false);
          setHtml("hud-foot-panel", `
            <div class="mil-row-top">
              <span class="mil-title" style="color:${game.footAiming ? "#00f5ff" : "#ffd166"};">🔫 ${wDef.name.split(" ")[0].toUpperCase()}${game.footAiming ? " [AIMING]" : ""}</span>
              <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "RELOAD " + rRem.toFixed(1) + "s" : (wSt.mag + " / " + wSt.reserve)}</span></div>
            </div>
            <div class="mil-sub">[LMB] Fire • [RMB] Aim • [R] Reload • [E] Pack${flChip}</div>`);
        } else if (game.flashlightOn) {
          setCls("hud-foot-panel", "hidden", false);
          setHtml("hud-foot-panel", `
            <div class="mil-row-top">
              <span class="mil-title" style="color:#ffd166;">🔦 TACTICAL FLASHLIGHT</span>
              <span class="mil-chip active">ON</span>
            </div>
            <div class="mil-sub">[L] Toggle Beam • [E] Field Inventory</div>`);
        } else {
          setCls("hud-foot-panel", "hidden", true);
        }
      }
    } else {
      setCls("hud-foot-panel", "hidden", true);
    }
    if (isMil) {
      let htmlM = "";
      const thMode = game.thermalMode || 0;
      const slewErr = Math.round(game.turretSlewErrorDeg || 0);
      const lockPill = game.turretFrozen ? `<span class="mil-chip warn">🔒 LOCKED</span>` : (slewErr > 2 ? `<span class="mil-chip warn">↻ ${slewErr}°</span>` : `<span class="mil-chip active">⌖ ALIGNED</span>`);

      if (vid === "pzkpfw_140a4") {
        const curSh = vs.p140ShellType || "ap140";
        const shells = [
          ["ap140",    "APFSDS",   vs.p140ApAmmo || 0],
          ["hesh140",  "HESH",     vs.p140HeshAmmo || 0],
          ["therm140", "THERM",    vs.p140ThermAmmo || 0],
          ["rlg140",   "RLG-140K", vs.p140RlgAmmo || 0]
        ];
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || 4.8;
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const thLbl = ["DAY", "TRI-FLIR", "RED NVD"][thMode];
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#ff5c77;">Rh-140/56 ETC</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "RAM " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([id, nm, cnt]) => `<span class="mil-chip ${curSh === id ? "active" : ""}">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">40mm AutoKanone: <b>${vs.p140AutoAmmo || 0}</b> • APS: <b style="color:#00f5ff;">DONNERSCHILD A7</b> • <b>${thLbl}</b></div>`;
      } else if (vid === "t72") {
        const curSh = vs.t72ShellType || "he";
        const shells = [["he", "HE-FRAG", vs.t72HeAmmo || 0], ["ap", "APFSDS", vs.t72ApAmmo || 0]];
        if (vs.upgrades.t72SeismicFcs) shells.push(["therm", "3BK-THERM", vs.t72ThermAmmo || 0]);
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || 6.5;
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        const snOn = !!(vs.upgrades.t72Snorkel && !(vs.stowedUpgrades && vs.stowedUpgrades.t72Snorkel));
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title">2A46M 125mm</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "LOAD " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([id, nm, cnt]) => `<span class="mil-chip ${curSh === id ? "active" : ""}">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">14.5mm: <b>${vs.t72CoaxAmmo || 0}</b> • Smoke: <b>${vs.t72SmokeCharges || 0}</b> • ${thLbl}${vs.upgrades.t72Snorkel ? ` • Snorkel [6]: <b>${snOn ? "UP" : "STOWED"}</b>` : ""}</div>`;
      } else if (vid === "bm21") {
        const fm = vs.bm21FireMode === "salvo" ? "10-ROCKET SALVO" : "SINGLE SHOT";
        htmlM = `
          <div class="mil-row-top"><span class="mil-title">BM-21 GRAD 122mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">ROCKETS <b>${vs.bm21Rockets || 0}/40</b></span><span class="mil-chip">${fm}</span></div>`;
      } else if (vid === "shilka") {
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        htmlM = `
          <div class="mil-row-top"><span class="mil-title">ZSU-23-4 QUAD-23mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">23mm <b>${vs.shilkaAmmo || 0}/800</b></span><span class="mil-chip ${game.shilkaRadarOn ? "active" : ""}">RADAR ${game.shilkaRadarOn ? "ON" : "OFF"}</span><span class="mil-chip">${thLbl}</span></div>`;
      } else {
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        htmlM = `
          <div class="mil-row-top"><span class="mil-title">BTR-80 KPVT 14.5mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">14.5mm <b>${vs.btrAmmo || 0}/120</b></span><span class="mil-chip">${thLbl}</span></div>`;
      }
      setHtml("hud-military-panel", htmlM);
    }
    if (game.aiFortress && game.aiFortress.getVaultPrompt) {
      const gxP = game.onFoot ? game.playerFoot.x : game.vehicle.pos.x;
      const gyP = game.onFoot ? game.playerFoot.y : game.vehicle.pos.y;
      const gzP = game.onFoot ? game.playerFoot.z : game.vehicle.pos.z;
      const vpG = game.aiFortress.getVaultPrompt(gxP, gyP, gzP);
      if (vpG) warns.unshift(vpG.label);
    }
    setTxt("hud-warnings", warns.join("  •  "));

    // v19.8 OBLAST PURSUIT WANTED STARS & RADIO HUD!
    const wStars = game.wantedStars || 0;
    setCls("hud-wanted", "hidden", wStars <= 0 || !!game.photoMode);
    if (wStars > 0) {
      const blink = Math.floor(performance.now() / 320) % 2 === 0;
      const col = blink ? "#ff3b5c" : "#38bdf8";
      const cooling = (game.wantedDecayTimer || 0) > 0 && (game.wantedDecayTimer || 0) < 28;
      let starsHtml = "";
      for (let i = 1; i <= 5; i++) {
        starsHtml += `<span style="font-size:15px;color:${i <= wStars ? col : "rgba(255,255,255,0.18)"};text-shadow:${i <= wStars ? "0 0 8px " + col : "none"};">★</span>`;
      }
      const bustedPct = Math.round(((game.bustedTimer || 0) / 3.5) * 100);
      const statusTxt = bustedPct > 5
        ? `<span style="color:#ff3b5c;font-weight:800;">ARREST ${bustedPct}%</span>`
        : (cooling ? `<span style="color:#ffd166;">${Math.ceil(game.wantedDecayTimer)}s</span>` : ``);
      setHtml("hud-wanted", `<div style="letter-spacing:2px;">${starsHtml}</div><div class="small">${statusTxt}</div>`);
    }
    const pHp = Math.max(0, Math.min(100, Math.round(game.playerHp !== undefined ? game.playerHp : 100)));
    const pApMax = Math.max(100, Math.round(game.playerArmorMax || 100));
    const pAp = Math.max(0, Math.min(pApMax, Math.round(game.playerArmor || 0)));
    const pApPct = Math.round((pAp / pApMax) * 100);
    const armDef = (game.playerArmorTier && KK.BODY_ARMORS && KK.BODY_ARMORS[game.playerArmorTier]) ? KK.BODY_ARMORS[game.playerArmorTier] : null;
    const armCol = (armDef && pAp > 0) ? armDef.color : "#38bdf8";
    const armLbl = (armDef && pAp > 0) ? armDef.short : "AP";
    const showVitals = !game.photoMode && (game.onFoot || pHp < 100 || pAp > 0 || wStars > 0 || (game.activeHeist && game.activeHeist.active));
    setCls("hud-vitals", "hidden", !showVitals);
    if (showVitals) {
      const heistBadge = (game.activeHeist && game.activeHeist.active)
        ? `<span style="color:#ffd166;font-weight:800;">💰 HOLDUP ${Math.ceil(game.activeHeist.timer)}s</span>`
        : "";
      setHtml("hud-vitals", `
        <span style="color:#2de08b;">HP <b>${pHp}</b></span>
        <div style="width:58px;height:6px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;"><div style="width:${pHp}%;height:100%;background:${pHp < 30 ? "#ff3b5c" : "#2de08b"};"></div></div>
        <span style="color:${armCol};">${armLbl} <b>${pAp}</b></span>
        <div style="width:52px;height:6px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;"><div style="width:${pApPct}%;height:100%;background:${armCol};"></div></div>
        ${heistBadge}`);
    }
    const rIdx = game.radioStation || 0;
    const rNames = ["OFF", "📻 OBLAST SYNTH FM", "📻 ZOLOTOY HARDBASS 104.5", "📻 TAIGA NIGHT LO-FI", "🎻 OBLAST SYMPHONY 107.7"];
    setCls("hud-radio", "hidden", rIdx <= 0 || !!game.photoMode);
    if (rIdx > 0) {
      const symSub = (rIdx === 4 && game.audio && game.audio.currentSymphonyTrack) ? ` — <span style="color:#a5f3fc;">${game.audio.currentSymphonyTrack}</span>` : "";
      setHtml("hud-radio", `<span style="cursor:pointer;" onclick="window.__GAME__.cycleRadioStation()">${rNames[rIdx] || "RADIO"}${symSub} <b style="color:#ffd166;">[.]</b></span>`);
    }
  }


  // LIVE 360° ZSU-23-4 "SHILKA" 1RL33 MOVING-TARGET CRYPTID & TORNADO RADAR SCOPE (1,200m range!)
  drawShilkaRadar(game) {
    const wrap = this._getEl("shilka-radar-wrap");
    const cv = this._getEl("shilka-radar-canvas");
    if (!wrap || !cv) return;

    const ap = game.planes && game.planes.activePlane;
    const isWarplane = !!(ap && ap.spec && ap.spec.military && !game.photoMode);
    const isShilka = (!game.photoMode && !game.onFoot && !game.ridingWithPeerId && !ap &&
                      game.vehicle && game.vehicle.vState.vehicleId === "shilka" && !!game.shilkaRadarOn);
    const show = isWarplane || isShilka;

    if (this._hudLastVal["shilka-radar-wrap:c:hidden"] !== !show) {
      this._hudLastVal["shilka-radar-wrap:c:hidden"] = !show;
      wrap.classList.toggle("hidden", !show);
    }
    if (!show) return;
    const wantBottom = isWarplane ? "238px" : "320px";
    if (this._hudLastVal["shilka-radar-wrap:b"] !== wantBottom) {
      this._hudLastVal["shilka-radar-wrap:b"] = wantBottom;
      wrap.style.bottom = wantBottom;
    }

    this._ppiTick = ((this._ppiTick || 0) + 1) & 1;
    if (this._ppiTick !== 0) return;
    const ctx = this._shilkaCtx || (this._shilkaCtx = cv.getContext("2d"));
    const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.5, R = W * 0.44;
    const rangeM = isWarplane ? (ap.spec.radarRange || 4800) : 1200;
    const blindspots = isWarplane ? (ap.spec.radarBlindspots || []) : [];
    const radarLabel = isWarplane ? (ap.spec.radarName || "AESA") : "1RL33 RPK-2";

    // Dark phosphor CRT background
    ctx.fillStyle = "#04130a";
    ctx.fillRect(0, 0, W, H);

    // v21.1 BROWN RADAR BLINDSPOT SECTORS (0° = straight up / aircraft nose, clockwise!)
    if (blindspots.length > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(128, 72, 28, 0.52)";
      ctx.strokeStyle = "rgba(184, 108, 44, 0.85)";
      ctx.lineWidth = 1.2;
      for (let bi = 0; bi < blindspots.length; bi++) {
        const aDeg = blindspots[bi][0], bDeg = blindspots[bi][1];
        const aRad = (aDeg - 90) * Math.PI / 180;
        const bRad = (bDeg - 90) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, aRad, bRad, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Concentric range rings & crosshairs
    ctx.strokeStyle = "rgba(45, 224, 139, 0.28)";
    ctx.lineWidth = 1;
    for (const frac of [0.33, 0.66, 1.0]) {
      ctx.beginPath(); ctx.arc(cx, cy, R * frac, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // Rotating phosphor radar sweep cone
    const sweepAng = (performance.now() * (isWarplane ? 0.0046 : 0.0038)) % (Math.PI * 2);
    ctx.fillStyle = "rgba(45, 224, 139, 0.18)";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, sweepAng - 0.52, sweepAng);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#45ff9a"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAng) * R, cy + Math.sin(sweepAng) * R); ctx.stroke();

    // Own-ship triangle in center pointing UP
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5); ctx.lineTo(cx - 3.5, cy + 4); ctx.lineTo(cx + 3.5, cy + 4);
    ctx.closePath(); ctx.fill();

    const px = isWarplane ? ap.gx : game.vehicle.pos.x;
    const pz = isWarplane ? ap.gz : game.vehicle.pos.z;
    const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(isWarplane ? ap.quat : game.vehicle.quat);
    const headAng = Math.atan2(fwd.x, fwd.z);
    let hits = 0;

    const plotBlip = (tx, tz, lbl, col, shape = "dot", isLocked = false) => {
      const dx = tx - px, dz = tz - pz;
      const dist = Math.hypot(dx, dz);
      if (dist > rangeM) return;
      const worldAng = Math.atan2(dx, dz);
      // Clockwise bearing from nose (0° = dead ahead, 90° = right wing, 180° = tail, 270° = left wing)
      const cwRad = headAng - worldAng;
      const relDeg = ((cwRad * 180 / Math.PI) % 360 + 360) % 360;
      if (isWarplane && game.planes && game.planes.isBearingInBlindspot(relDeg, blindspots)) return;

      hits++;
      const rr = (dist / rangeM) * R;
      const bx = cx + Math.sin(cwRad) * rr;
      const by = cy - Math.cos(cwRad) * rr;

      ctx.fillStyle = col;
      if (shape === "air") {
        ctx.beginPath();
        ctx.moveTo(bx, by - 4.8); ctx.lineTo(bx - 4.2, by + 3.8); ctx.lineTo(bx + 4.2, by + 3.8);
        ctx.closePath(); ctx.fill();
      } else if (shape === "gnd") {
        ctx.fillRect(bx - 3.3, by - 3.3, 6.6, 6.6);
      } else if (shape === "kaiju") {
        ctx.beginPath();
        ctx.moveTo(bx, by - 5.5); ctx.lineTo(bx + 5.0, by); ctx.lineTo(bx, by + 5.5); ctx.lineTo(bx - 5.0, by);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      if (isLocked) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx - 6.5, by - 6.5, 13, 13);
      }
      ctx.font = "bold 8.5px monospace";
      const dTxt = dist >= 1000 ? `${(dist / 1000).toFixed(1)}k` : `${Math.round(dist)}m`;
      ctx.fillText(`${lbl} ${dTxt}`, bx + 6, by + 3);
    };

    if (isWarplane && game.planes && Array.isArray(game.planes.radarTargets)) {
      const lockId = game.planes.lockedTargetId;
      for (let i = 0; i < game.planes.radarTargets.length; i++) {
        const t = game.planes.radarTargets[i];
        const shp = t.kind === "AIR" ? "air" : (t.kind === "KAIJU" ? "kaiju" : "gnd");
        const col = t.kind === "AIR" ? "#38bdf8" : (t.kind === "KAIJU" ? "#ff3b5c" : "#ffd166");
        const shortLbl = (t.name || t.kind).split(" ")[0].slice(0, 7);
        plotBlip(t.gx, t.gz, shortLbl, col, shp, lockId === t.id);
      }
    } else {
      if (game.cryptids && game.cryptids.allList) {
        for (const c of game.cryptids.allList) {
          if (c.state === "dormant") continue;
          const lbl = c.kind === "sirenhead" ? "KLAXON" : (c.kind === "godzilla" ? "KAIJU" : (c.kind === "sandworm" ? "WYRM" : c.kind.toUpperCase()));
          plotBlip(c.gx, c.gz, lbl, c.kind === "godzilla" ? "#00f5ff" : "#ff3b5c", c.kind === "godzilla" ? "kaiju" : "dot", false);
        }
      }
      if (game.hazards && game.hazards.tornado) {
        plotBlip(game.hazards.tornado.gx, game.hazards.tornado.gz, `EF${game.hazards.tornado.ef || 3}`, "#ffd166", "dot", false);
      }
    }

    // Cardinal nose marker ("N" / "^") cleanly inside top of circle
    ctx.fillStyle = "rgba(99, 255, 159, 0.85)";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("FWD", cx, 13);
    ctx.textAlign = "left";

    // Crisp unclipped header & footer pills above/below the circular radar scope!
    const hdrEl = this._getEl("shilka-radar-hdr");
    const ftrEl = this._getEl("shilka-radar-ftr");
    const hdrTxt = `${radarLabel} • ${(rangeM / 1000).toFixed(1)}KM${(isWarplane && blindspots.length > 0) ? " • 🟫BLIND" : ""}`;
    const ftrTxt = isWarplane ? `${hits} TGT • ▲AIR ■GND ◆KAIJU` : `${hits} CONTACTS • 360°`;
    if (hdrEl && this._hudLastVal["shilka-radar-hdr:t"] !== hdrTxt) {
      this._hudLastVal["shilka-radar-hdr:t"] = hdrTxt;
      hdrEl.textContent = hdrTxt;
    }
    if (ftrEl && this._hudLastVal["shilka-radar-ftr:t"] !== ftrTxt) {
      this._hudLastVal["shilka-radar-ftr:t"] = ftrTxt;
      ftrEl.textContent = ftrTxt;
    }
  }
};
