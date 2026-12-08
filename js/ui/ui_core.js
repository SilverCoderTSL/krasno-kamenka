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
};
