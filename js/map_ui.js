// ============================================================================
// js/map_ui.js (v13.8) — Biome-Shaded Topographic Draggable GPS Map,
// Cursor-Centered Zoom, Smart Label Decluttering, Hover Tooltips & POI Search!
// ============================================================================
window.KK = window.KK || {};

KK.MapController = class MapController {
  constructor(game, ui) {
    this.game = game;
    this.ui = ui;

    this.panX = 0;
    this.panZ = 0;
    this.zoom = 1.05;
    this.dragging = false;
    this.dragMoved = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.hoverWorldX = null;
    this.hoverWorldZ = null;
    this.hoverItem = null;
    this.searchQuery = "";

    this.layers = {
      biomes: true,
      towns: true,
      airstrips: true,
      bridges: true,
      fords: true,
      zones: true,
      landmarks: true
    };

    this.biomeCanvas = null;
    this._pois = [];
    this._secretSeq = "";
    this._secretSeqTime = 0;
    this.secretRevealUntil = 0;
    this._secretAnimInterval = null;
    this._liveMapInterval = null;
    this._bindEvents();
  }

  _ensureBiomeCache() {
    if (this.biomeCanvas) return;
    const size = 560;
    const cv = document.createElement("canvas");
    cv.width = size; cv.height = size;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(size, size);
    const data = img.data;
    const world = this.game.world;
    const halfW = KK.HALF_WORLD;
    const step = KK.WORLD_SIZE / size;

    for (let py = 0; py < size; py++) {
      const gz = -halfW + (py + 0.5) * step;
      for (let px = 0; px < size; px++) {
        const gx = -halfW + (px + 0.5) * step;
        const b = world.getBiomeWeights(gx, gz);
        const h = world._computeNaturalGroundHeight(gx, gz);
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

        let r, g, bl, shade = 1.0;
        if (h < seaL) {
          // Open Ocean & Turquoise Coastal Shallows!
          const depth = Math.min(1.0, (seaL - h) / 22.0);
          r  = 28 * (1 - depth) + 10 * depth;
          g  = 112 * (1 - depth) + 34 * depth;
          bl = 142 * (1 - depth) + 64 * depth;
        } else {
          const hE = world._computeNaturalGroundHeight(gx + step * 0.6, gz);
          const hS = world._computeNaturalGroundHeight(gx, gz + step * 0.6);
          shade = Math.max(0.68, Math.min(1.28, 1.0 - (hE - h) * 0.008 - (hS - h) * 0.008));

          r = 46 * b.rust + 24 * b.taiga + 136 * b.desert + 66 * b.mountains + 34 * b.volcanic
            + 32 * (b.tropical || 0) + 178 * (b.savanna || 0) + 188 * (b.arctic || 0) + 92 * (b.radioactive || 0);
          g = 60 * b.rust + 58 * b.taiga + 102 * b.desert + 74 * b.mountains + 28 * b.volcanic
            + 128 * (b.tropical || 0) + 148 * (b.savanna || 0) + 212 * (b.arctic || 0) + 114 * (b.radioactive || 0);
          bl = 42 * b.rust + 38 * b.taiga + 58 * b.desert + 82 * b.mountains + 32 * b.volcanic
            + 52 * (b.tropical || 0) + 62 * (b.savanna || 0) + 232 * (b.arctic || 0) + 46 * (b.radioactive || 0);

          // Sandy coastal beach ribbon
          if (h < seaL + 4.5 && (b.arctic || 0) < 0.4 && b.volcanic < 0.4) {
            r = 186; g = 166; bl = 114;
          } else if (h > 155) {
            const snowF = Math.min(1, (h - 155) / 110);
            r = r * (1 - snowF) + 198 * snowF;
            g = g * (1 - snowF) + 214 * snowF;
            bl = bl * (1 - snowF) + 226 * snowF;
          }
        }
        if (b.volcanic > 0.45 && Math.hypot(gx + 4550, gz - 1350) < 620) {
          r = 185; g = 62; bl = 22;
        }
        const contour = Math.abs(((h % 65) + 65) % 65);
        const cDark = (contour < 2.4) ? 0.84 : 1.0;

        const idx = (py * size + px) * 4;
        data[idx]     = Math.max(0, Math.min(255, Math.round(r * shade * cDark)));
        data[idx + 1] = Math.max(0, Math.min(255, Math.round(g * shade * cDark)));
        data[idx + 2] = Math.max(0, Math.min(255, Math.round(bl * shade * cDark)));
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    this.biomeCanvas = cv;
  }

  _getCanvas() { return document.getElementById("gps-map-canvas"); }

  _toPx(gx, gz, W, H) {
    const spanX = KK.WORLD_SIZE / this.zoom;
    const spanZ = spanX * (H / W);
    return [((gx - this.panX) / spanX + 0.5) * W, ((gz - this.panZ) / spanZ + 0.5) * H];
  }

  _toWorld(px, py, W, H) {
    const spanX = KK.WORLD_SIZE / this.zoom;
    const spanZ = spanX * (H / W);
    return [this.panX + (px / W - 0.5) * spanX, this.panZ + (py / H - 0.5) * spanZ];
  }

  _clampPan() {
    const lim = KK.HALF_WORLD * 1.05;
    this.panX = Math.max(-lim, Math.min(lim, this.panX));
    this.panZ = Math.max(-lim, Math.min(lim, this.panZ));
  }

  _bindEvents() {
    const cv = this._getCanvas();
    if (!cv) return;

    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      const [wxBefore, wzBefore] = this._toWorld(mx, my, cv.width, cv.height);

      const factor = e.deltaY < 0 ? 1.28 : (1 / 1.28);
      this.zoom = Math.max(0.75, Math.min(38.0, this.zoom * factor));

      const spanX = KK.WORLD_SIZE / this.zoom;
      const spanZ = spanX * (cv.height / cv.width);
      this.panX = wxBefore - (mx / cv.width - 0.5) * spanX;
      this.panZ = wzBefore - (my / cv.height - 0.5) * spanZ;
      this._clampPan();
      this.render();
    }, { passive: false });

    cv.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      this.dragging = true;
      this.dragMoved = false;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      cv.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
      if (this.ui.activeModal !== "map") return;
      const rect = cv.getBoundingClientRect();
      if (this.dragging) {
        const dxCss = e.clientX - this.lastMouseX;
        const dyCss = e.clientY - this.lastMouseY;
        if (Math.hypot(dxCss, dyCss) > 2) this.dragMoved = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;

        const spanX = KK.WORLD_SIZE / this.zoom;
        const spanZ = spanX * (cv.height / cv.width);
        this.panX -= (dxCss / rect.width) * spanX;
        this.panZ -= (dyCss / rect.height) * spanZ;
        this._clampPan();
        this.render();
        return;
      }

      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const mx = (e.clientX - rect.left) * (cv.width / rect.width);
        const my = (e.clientY - rect.top) * (cv.height / rect.height);
        const [wx, wz] = this._toWorld(mx, my, cv.width, cv.height);
        this.hoverWorldX = wx; this.hoverWorldZ = wz;
        this._updateHoverItem(mx, my);
        this.render();
      }
    });

    window.addEventListener("mouseup", () => {
      if (this.dragging) {
        this.dragging = false;
        cv.style.cursor = "grab";
      }
    });

    const setPinAtEvent = (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      this._updateHoverItem(mx, my);
      if (this.hoverItem) {
        this.game.setWaypoint(this.hoverItem.x, this.hoverItem.z, this.hoverItem.name, this.hoverItem.isPatrol ? this.hoverItem.mechaId : null);
      } else {
        const [wx, wz] = this._toWorld(mx, my, cv.width, cv.height);
        this.game.setWaypoint(wx, wz, "Custom GPS Pin");
      }
      this.render();
    };
    cv.addEventListener("dblclick", setPinAtEvent);
    cv.addEventListener("contextmenu", setPinAtEvent);

    const q = (id) => document.getElementById(id);
    if (q("btn-map-center")) q("btn-map-center").onclick = () => {
      const lp = this.game._getLiveListenerPos ? this.game._getLiveListenerPos() : this.game.vehicle.pos;
      this.focusOn(lp.x, lp.z, Math.max(this.zoom, 4.0));
    };
    if (q("btn-map-fit")) q("btn-map-fit").onclick = () => this.focusIsland("all");
    if (q("btn-map-clear-wp")) q("btn-map-clear-wp").onclick = () => { this.game.waypoint = null; this.ui.toast("GPS Waypoint cleared."); this.render(); };
    if (q("btn-map-zoom-in")) q("btn-map-zoom-in").onclick = () => { this.zoom = Math.min(38, this.zoom * 1.45); this.render(); };
    if (q("btn-map-zoom-out")) q("btn-map-zoom-out").onclick = () => { this.zoom = Math.max(0.75, this.zoom / 1.45); this.render(); };
    if (q("btn-map-close")) q("btn-map-close").onclick = () => this.ui.closeModal();

    const setDrawerCollapsed = (collapsed) => {
      const sb = q("map-sidebar");
      const openBtn = q("btn-map-drawer-open");
      if (sb) sb.classList.toggle("collapsed", collapsed);
      if (openBtn) openBtn.classList.toggle("hidden", !collapsed);
    };
    if (q("btn-map-drawer-close")) q("btn-map-drawer-close").onclick = () => setDrawerCollapsed(true);
    if (q("btn-map-drawer-open")) q("btn-map-drawer-open").onclick = () => setDrawerCollapsed(false);

    document.querySelectorAll("#map-island-bar .map-island-btn").forEach((btn) => {
      btn.onclick = () => {
        const val = btn.dataset.island;
        this.focusIsland(val === "all" ? "all" : parseInt(val, 10));
      };
    });

    if (q("map-search-input")) {
      q("map-search-input").addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderSidebar();
      });
    }

    window.addEventListener("resize", () => {
      if (this.ui.activeModal === "map") {
        this._resizeCanvas();
        this.render();
      }
    });

    // Secret Dev/Test Combination while Map [M] is open: type T -> 7 -> 2 to intercept exact T-72 Camp for 6.0s!
    window.addEventListener("keydown", (e) => {
      if (this.ui.activeModal !== "map") return;
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) return;
      const now = performance.now();
      if (now - this._secretSeqTime > 2500) this._secretSeq = "";
      this._secretSeqTime = now;
      const k = (e.key || "").toLowerCase();
      if (k.length === 1) {
        this._secretSeq = (this._secretSeq + k).slice(-4);
        if (this._secretSeq.endsWith("t72")) {
          this._secretSeq = "";
          this.triggerSecretCampReveal();
        }
      }
    });
  }

  _resizeCanvas() {
    const cv = this._getCanvas();
    if (!cv) return;
    const w = Math.max(640, Math.round(window.innerWidth));
    const h = Math.max(420, Math.round(window.innerHeight));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
  }

  focusIsland(islandId) {
    document.querySelectorAll("#map-island-bar .map-island-btn").forEach((b) => {
      b.classList.toggle("active", String(b.dataset.island) === String(islandId));
    });
    if (islandId === "all") {
      this.panX = 0;
      this.panZ = 0;
      this.zoom = 1.05;
      this.render();
      return;
    }
    const isl = (KK.ISLANDS || []).find((x) => x.id === islandId);
    if (!isl) {
      this.panX = 0; this.panZ = 0; this.zoom = 1.05;
      this.render();
      return;
    }
    const z = islandId === 0 ? 2.4 : (isl.rx < 7000 ? 7.0 : 4.2);
    this.focusOn(isl.cx, isl.cz, z);
  }

  triggerSecretCampReveal() {
    if (!this.game.milCamp) return;
    this.secretRevealUntil = performance.now() + 6000;
    if (this.game.audio && this.game.audio.playThermalClick) this.game.audio.playThermalClick();
    if (this._secretAnimInterval) clearInterval(this._secretAnimInterval);
    this.render();
    this._secretAnimInterval = setInterval(() => {
      if (this.ui.activeModal !== "map" || performance.now() >= this.secretRevealUntil) {
        this.secretRevealUntil = 0;
        clearInterval(this._secretAnimInterval);
        this._secretAnimInterval = null;
        if (this.ui.activeModal === "map") this.render();
        return;
      }
      this.render();
    }, 80);
  }

  open() {
    this._resizeCanvas();
    this._ensureBiomeCache();
    const lp = this.game._getLiveListenerPos ? this.game._getLiveListenerPos() : this.game.vehicle.pos;
    this.panX = lp.x;
    this.panZ = lp.z;
    if (this.zoom < 1.2) this.zoom = 2.4;
    this.renderSidebar();
    this.render();
    // v18.1.2 Live 8Hz map refresh while [M] is open so EINHEIT-03 & players move smoothly in real time!
    if (this._liveMapInterval) clearInterval(this._liveMapInterval);
    this._liveMapInterval = setInterval(() => {
      if (this.ui.activeModal !== "map") {
        clearInterval(this._liveMapInterval);
        this._liveMapInterval = null;
        return;
      }
      if (!this.dragging) this.render();
    }, 125);
  }

  focusLiveMecha(mechaId) {
    const sm = this.game.savannaMechas;
    const m = sm && sm.mechas ? sm.mechas.find((x) => x.id === mechaId) : null;
    if (m) this.focusOn(m.gx, m.gz, 6.5);
  }

  trackLiveMecha(mechaId) {
    const sm = this.game.savannaMechas;
    const m = sm && sm.mechas ? sm.mechas.find((x) => x.id === mechaId) : null;
    if (!m) return;
    const lbl = m.isPatrol ? "EINHEIT-03 (Live Mecha)" : (m.id === "einheit_01" ? "EINHEIT-01 (Dormant Mecha)" : "EINHEIT-02 (Dormant Mecha)");
    this.game.setWaypoint(m.gx, m.gz, lbl, m.isPatrol ? m.id : null);
    this.render();
  }

  focusOn(gx, gz, targetZoom = 7.5) {
    this.panX = gx; this.panZ = gz;
    this.zoom = Math.max(0.75, Math.min(38, targetZoom));
    this._clampPan();
    this.render();
  }

  toggleLayer(key) {
    this.layers[key] = !this.layers[key];
    this.renderSidebar();
    this.render();
  }

  _getMegaBridge() {
    const mb = (this.game && this.game.world && this.game.world.megaBridge) || KK.MEGA_BRIDGE || null;
    if (!mb || typeof mb.startX !== "number" || typeof mb.endX !== "number") return null;
    const midX = typeof mb.midX === "number" ? mb.midX : (mb.startX + mb.endX) * 0.5;
    const midZ = typeof mb.midZ === "number" ? mb.midZ : (mb.startZ + mb.endZ) * 0.5;
    return {
      startX: mb.startX,
      startZ: mb.startZ,
      endX: mb.endX,
      endZ: mb.endZ,
      midX,
      midZ
    };
  }

  _collectAllPOIs() {
    const list = [];
    const mb = this._getMegaBridge();
    if (mb && this.layers.bridges) {
      list.push({
        type: "megabridge", priority: 106,
        x: mb.midX, z: mb.midZ,
        name: "Savanna 6-Lane Mega-Bridge",
        sub: "6-Lane Cable-Stayed Ocean Highway (Mainland ↔ Zolotoy Savanna) • 200+ km/h Surreal Echo Corridor",
        color: "#00f5ff", icon: "🌉",
        pinX: mb.midX, pinZ: mb.midZ
      });
    }
    if (this.layers.towns) {
      for (const tw of KK.TOWNS) {
        const isZolotoyMetro = (tw.id === 11 || !!tw.isMetro);
        list.push({
          type: "town",
          priority: isZolotoyMetro ? 105 : 100,
          x: tw.x, z: tw.z,
          name: isZolotoyMetro ? "Zolotoy Mega-City (828m Burj Mahiba)" : tw.name,
          sub: isZolotoyMetro
            ? "4× Area Dubai Mega-City • 8-Lane Expressway, 4-Level Spiral Parking Hub, 2-Story Grand Mahiba Mall, Canal & Elevated Metro"
            : tw.desc,
          color: isZolotoyMetro ? "#ffd166" : "#2de08b",
          icon: isZolotoyMetro ? "🏙" : "●",
          pinX: tw.dockX !== undefined ? tw.dockX : tw.x,
          pinZ: tw.dockZ !== undefined ? tw.dockZ : tw.z
        });
      }
    }
    if (this.layers.airstrips && KK.AIRSTRIPS) {
      for (const a of KK.AIRSTRIPS) {
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        const sideOff = a.isInternational ? 58 : 34;
        list.push({
          type: "airstrip",
          priority: a.isInternational ? 106 : 102,
          x: a.x, z: a.z,
          len: a.len, width: a.width, yaw: a.yaw || 0, isInternational: !!a.isInternational,
          name: (a.isInternational ? "🛫 " : "✈ ") + a.name,
          sub: a.isInternational
            ? `HUGE International Airport (${a.len}m Runway • Terminal 1 • 74m ATC Tower) • Press [F] at Cyan Pad to Fly!`
            : `Regional Airstrip (${a.len}m ${a.surface}) • Press [F] at Cyan Hangar Pad to Unlock & Summon Planes!`,
          color: a.isInternational ? "#ffd166" : "#00f0ff",
          icon: "✈",
          pinX: a.x + cY * sideOff,
          pinZ: a.z - sY * sideOff
        });
      }
    }
    if (this.layers.towns && KK.PORTS) {
      for (const pt of KK.PORTS) {
        list.push({
          type: "port", priority: 98, x: pt.x, z: pt.z,
          name: "⚓ " + pt.name,
          sub: "Ocean Port • Drive to glowing cyan pier pad & press [F] to unlock & summon boats (Zubr, Serna, Patrol, Strela-X1)!",
          color: "#00e5ff", icon: "⚓",
          pinX: pt.approachX !== undefined ? pt.approachX : pt.x,
          pinZ: pt.approachZ !== undefined ? pt.approachZ : pt.z
        });
      }
    }
    if (this.layers.zones) {
      if (KK.FAT_APE_FARM) {
        list.push({ type: "zone", priority: 95, x: KK.FAT_APE_FARM.x, z: KK.FAT_APE_FARM.z, name: "Fat Ape's Farm (Safe)", sub: "Free Repairs & Lambo Tractor — Mind the Sheep!", color: "#80ed99", icon: "🐑", r: KK.FAT_APE_FARM.radius });
      }
      if (KK.CAPTAIN_SLOW_BAR) {
        list.push({ type: "zone", priority: 92, x: KK.CAPTAIN_SLOW_BAR.x, z: KK.CAPTAIN_SLOW_BAR.z, name: "Captain Slow's Pub", sub: "Beer Deliveries & Dacia Sandero", color: "#ffb703", icon: "🍺", pinX: KK.CAPTAIN_SLOW_BAR.dockX, pinZ: KK.CAPTAIN_SLOW_BAR.dockZ });
      }
      if (KK.BUTTONS_MESA) {
        list.push({ type: "zone", priority: 94, x: KK.BUTTONS_MESA.x, z: KK.BUTTONS_MESA.z, name: "Buttons' Mesa (Safe)", sub: "Sandwyrm-Safe Rock Plateau • BTR-80 KPVT Rearm & Oliver!", color: "#f4a261", icon: "🏜", r: KK.BUTTONS_MESA.radius });
      }
      if (KK.HOUSING_DISTRICT) {
        list.push({ type: "housing", priority: 120, x: KK.HOUSING_DISTRICT.x, z: KK.HOUSING_DISTRICT.z, name: "Ostrov Solnechny (Mini-Town & Resort Island)", sub: "7 Walk-In Homes ($4M Max) • 24/7 Mart • Town Garage • Charity • Water Park!", color: "#38bdf8", icon: "🏝️", r: KK.HOUSING_DISTRICT.radius });
      }
      for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
        list.push({
          type: "tarmac", priority: 104,
          x: tz.cx, z: tz.cz,
          name: tz.name || "Grand Prix Circuit",
          sub: tz.desc || "High-Grip Racing Circuit • Pit Garages, Grandstands & Floodlights",
          color: tz.isRallyTrack ? "#f97316" : "#00f5ff", icon: "🏁", zone: tz
        });
      }
      const gpGars = (this.game.world && this.game.world.gpGarages && this.game.world.gpGarages.length)
        ? this.game.world.gpGarages
        : (this.game.world && this.game.world.gpGaragePos ? [this.game.world.gpGaragePos] : []);
      for (const gpG of gpGars) {
        list.push({
          type: "gp_garage", priority: 103,
          x: gpG.x, z: gpG.z,
          name: gpG.name || "GP Paddock Garage & Wash",
          sub: "Pit Lane Garage • Swap, Tune, Repair & Pressure-Wash Cars On-Site",
          color: "#ffd166", icon: "🔧",
          pinX: gpG.x, pinZ: gpG.z
        });
      }
      for (const rf of (KK.SAVANNA_REFINERIES || [])) {
        list.push({ type: "zone", priority: 89, x: rf.x, z: rf.z, name: rf.name, sub: "Animated & Collidable Oil Refinery • Pumpjacks & Flare Stack", color: "#fb923c", icon: "🛢" });
      }
      for (const rv of (KK.RIVERS || [])) {
        if (rv.isSavannaLake) list.push({ type: "zone", priority: 86, x: rv.x, z: rv.z, name: rv.name, sub: "Scenic Zolotoy Savanna Oasis Lake", color: "#38bdf8", icon: "💧" });
      }
      for (const pf of (KK.TROPIKA_PADDYFIELDS || [])) {
        list.push({ type: "zone", priority: 85, x: pf.x, z: pf.z, name: pf.name, sub: "Ostrov Tropika Terraced Rice Paddyfields (Sawah)", color: "#84cc16", icon: "🌾" });
      }
      // v18.5 Environmental Storytelling Lore Sites!
      const tRuins = (this.game.world && this.game.world.tropikaBridgeRuins) || null;
      if (tRuins && tRuins.tropEnd) {
        list.push({ type: "zone", priority: 88, x: tRuins.tropEnd.x, z: tRuins.tropEnd.z, name: "Incomplete Tropika Causeway (Tropika NW)", sub: "Halted mid-construction after the White Flash (Directive 140) — snapped piers & abandoned crane", color: "#f59e0b", icon: "🚧" });
        list.push({ type: "zone", priority: 87, x: tRuins.mainEnd.x, z: tRuins.mainEnd.z, name: "Incomplete Tropika Causeway (Mainland SE)", sub: "Broken Mainland SE bridgehead piers stretching toward Ostrov Tropika", color: "#f59e0b", icon: "🚧" });
      }
      if (KK.LORE_SITES && KK.LORE_SITES.ghostCities) {
        for (const gc of KK.LORE_SITES.ghostCities) {
          list.push({ type: "zone", priority: 84, x: gc.x, z: gc.z, name: gc.name, sub: gc.desc, color: "#94a3b8", icon: "🏚" });
        }
      }
      if (KK.LORE_SITES && KK.LORE_SITES.site140SmugglerDock) {
        const sd = KK.LORE_SITES.site140SmugglerDock;
        list.push({ type: "zone", priority: 86, x: sd.x, z: sd.z, name: sd.name, sub: sd.desc, color: "#ff4d4d", icon: "☢" });
      }
      if (KK.AI_FORTRESS) {
        const ft = KK.AI_FORTRESS;
        const fort = this.game && this.game.aiFortress;
        const aliveCnt = (fort && fort.getAliveDefenseCount) ? fort.getAliveDefenseCount() : 22;
        const totCnt = (fort && fort.getTotalDefenseCount) ? fort.getTotalDefenseCount() : 22;
        const rStr = (fort && fort.getRebuildTimeString) ? fort.getRebuildTimeString() : "15:00";
        const subTxt = aliveCnt > 0
          ? `Iron Citadel • ${aliveCnt}/${totCnt} Defenses Online (S-400 • CIWS • EW • Radar • Ace Interceptors • Tiered UCAVs) • $7,000,000 Gold Vault!`
          : (fort && fort.goldClaimed
            ? `VAULT EXTRACTED! Bastion-140 Iron Citadel & $7M vault rebuild in ${rStr}`
            : `ALL DEFENSES DESTROYED! Hold Central Vault 10s for $7,000,000 Gold (Rebuilds in ${rStr})`);
        list.push({
          type: "zone", priority: 109,
          x: ft.cx, z: ft.cz,
          name: "BASTION-140 (AI FORTRESS)",
          sub: subTxt,
          color: aliveCnt > 0 ? "#ff3b5c" : "#ffd166",
          icon: aliveCnt > 0 ? "☠" : "🏆"
        });
      }
      if (this.game.world && this.game.world.einheitDrydock) {
        const ed = this.game.world.einheitDrydock;
        list.push({ type: "zone", priority: 93, x: ed.x, z: ed.z, name: ed.name, sub: "85m Open-Air Titan Maintenance Gantry, Blast Doors & Ammo Elevators for EINHEIT-03", color: "#00f0ff", icon: "🤖" });
      }
      if (this.game.world && this.game.world.coastalCasemates) {
        for (const cm of this.game.world.coastalCasemates) {
          list.push({ type: "zone", priority: 83, x: cm.x, z: cm.z, name: cm.name, sub: "Savanna Coastal Iron Ring — Brutalist Dual-Barrel Naval Artillery Bunker & Radar", color: "#fbbf24", icon: "🛡" });
        }
      }
      if (this.game.world && this.game.world.pindadFactory) {
        const pf = this.game.world.pindadFactory;
        list.push({ type: "zone", priority: 92, x: pf.x, z: pf.z, name: pf.name, sub: "PT Pindad Harimau & Komodo Assembly Factory, Barracks & Mechanized Battalion Base", color: "#4ade80", icon: "🏭" });
      }
      if (this.game.world && this.game.world.tropikaGeothermal) {
        const tg = this.game.world.tropikaGeothermal;
        list.push({ type: "zone", priority: 87, x: tg.x, z: tg.z, name: tg.name, sub: "Volcanic Steam Turbine Station — Zero-Oil Power for Ostrov Tropika", color: "#38bdf8", icon: "⚡" });
      }
      if (this.game.world && this.game.world.tropikaRubberWorks) {
        const tr = this.game.world.tropikaRubberWorks;
        list.push({ type: "zone", priority: 87, x: tr.x, z: tr.z, name: tr.name, sub: "Palma Bay Rubber Plantation & Vulcanizing Factory — Tires & Tank Track Pads", color: "#84cc16", icon: "🛞" });
      }
      if (this.game.world && this.game.world.tropikaHillclimb && this.game.world.tropikaHillclimb.points) {
        const hs = this.game.world.tropikaHillclimb.points[0];
        list.push({ type: "tarmac", priority: 94, x: hs.x, z: hs.z, name: "🏁 Gunung Api Volcano Hillclimb (Start)", sub: "Timed Rally Climb: Palma Bay -> Desa Kabut -> Lereng Api -> Danau Merah Crater Lake!", color: "#22ff66", icon: "🌋" });
      }
      if (this.game.world && this.game.world.nagaPatrolBase) {
        const np = this.game.world.nagaPatrolBase;
        list.push({ type: "zone", priority: 86, x: np.x, z: np.z, name: np.name, sub: "Pulau Naga Utara Anti-Smuggler Naval Garrison watching Coral Smuggler's Cay", color: "#5eead4", icon: "⚓" });
      }
            for (const bz of (KK.BAD_ROAD_ZONES || [])) {
        list.push({ type: "badroad", priority: 82, x: bz.x, z: bz.z, name: bz.name.split("(")[0].trim(), sub: bz.desc, color: "#ff5c77", icon: "⚠", r: bz.radius });
      }
    }
    if (this.layers.landmarks) {
      for (const lm of KK.LANDMARKS) {
        const claimed = !!(this.game.claimedLandmarks && this.game.claimedLandmarks[lm.id]);
        list.push({
          type: "landmark", priority: claimed ? 50 : 80, x: lm.x, z: lm.z,
          name: (claimed ? "✓ " : "★ ") + lm.name.split("(")[0].trim(),
          sub: claimed ? "Treasure Claimed ✓" : `Treasure Stash: $${lm.rewardCash.toLocaleString()}`,
          color: claimed ? "#8a99a8" : "#ffbe0b", icon: "★"
        });
      }
    }
    if (this.layers.bridges) {
      for (const br of KK.BRIDGES) {
        const bObj = this.game.world.bridgeMeshes.get(br.id);
        const broken = bObj ? bObj.broken.size : 0;
        const tons = ((br.effectiveMaxMassKg || br.baseMaxMassKg) / 1000).toFixed(1);
        const bCol = broken > 0 ? "#ff3b5c" : (br.style === "concrete" ? "#4ea8de" : (br.style === "steel_truss" ? "#80ffdb" : (br.style === "timber_wellmade" ? "#ffd166" : "#ff8c42")));
        list.push({
          type: "bridge", priority: 60, x: br.x, z: br.z,
          name: br.name,
          sub: `${(KK.BRIDGE_TYPES[br.style] || {}).label || br.style} • Max ${tons}T (${br.conditionLabel || "OK"})${broken > 0 ? ` • ${broken} SNAPPED` : ""}`,
          color: bCol, icon: "■"
        });
      }
    }
    if (this.layers.fords) {
      for (const fd of (KK.RIVER_FORDS || [])) {
        list.push({ type: "ford", priority: 45, x: fd.x, z: fd.z, name: fd.name, sub: "Shallow 0.6m Rocky Cobble Crossing", color: "#48cae4", icon: "≈" });
      }
    }
    // v18.1.2 + v30.7 Colossal Zolotoy Savanna EINHEIT Mechas + Krasno-Division Soviet Basin Mechas!
    if ((this.layers.zones || this.layers.landmarks) && this.game.savannaMechas && Array.isArray(this.game.savannaMechas.mechas)) {
      for (const m of this.game.savannaMechas.mechas) {
        if (m.faction === "krasno") {
          if (m.isPatrol) {
            list.push({
              type: "krasno_patrol", priority: 108,
              x: m.gx, z: m.gz, yaw: m.yaw || 0,
              mechaId: m.id, isPatrol: true,
              name: m.displayName || 'KRASNO-03 "Bogatyr" (Basin Patrol)',
              sub: "42m Krasno-Division Soviet Mecha • Active Rust Basin Patrol • Intercepts Klaxon Stalker & Skinwalker",
              color: "#ff3b3b", icon: "★"
            });
          } else {
            list.push({
              type: "krasno_sentry", priority: 102,
              x: m.gx, z: m.gz, yaw: m.yaw || 0,
              mechaId: m.id, isPatrol: true,
              name: m.displayName || "KRASNO Sentry Mecha",
              sub: "42m Krasno-Division Soviet Guard Mecha • Iron Ring Perimeter Defense • Fires Grad Rockets at Cryptids",
              color: "#ff4d4d", icon: "★"
            });
          }
        } else if (m.isPatrol) {
          list.push({
            type: "mecha_patrol", priority: 107,
            x: m.gx, z: m.gz, yaw: m.yaw || 0,
            mechaId: m.id, isPatrol: true,
            name: "EINHEIT-03 (Active Mecha)",
            sub: "68m Coastal Defense Mecha • Live Patrol • Fires Rockets at Megalodon & Kraken",
            color: "#ffa61a", icon: "🤖"
          });
        } else {
          const is01 = (m.id === "einheit_01");
          list.push({
            type: "mecha_dormant", priority: 97,
            x: m.gx, z: m.gz, yaw: m.yaw || 0,
            mechaId: m.id, isPatrol: false,
            name: is01 ? "EINHEIT-01 (Dormant Mecha)" : "EINHEIT-02 (Dormant Mecha)",
            sub: "68m Deactivated Stahlhelm Mecha Monument • Zolotoy Savanna Lore Site",
            color: "#cbd5e1", icon: "🗿"
          });
        }
      }
    }
        for (const rp of this.game.network.remotePlayers.values()) {
      if (rp.inTutorial) continue;
      list.push({ type: "friend", priority: 110, x: rp.gx, z: rp.gz, name: rp.callsign, sub: `LAN Driver • ${(KK.VEHICLES[rp.vehicleId] || {}).name || rp.vehicleId}`, color: "#ffd166", icon: "👤" });
    }
    return list;
  }

  _updateHoverItem(mx, my) {
    const cv = this._getCanvas(); if (!cv) return;
    let best = null, bestD = 16;
    for (const item of this._pois) {
      const [px, py] = this._toPx(item.x, item.z, cv.width, cv.height);
      const d = Math.hypot(mx - px, my - py);
      if (d < bestD) { bestD = d; best = item; }
    }
    this.hoverItem = best;
  }

  renderSidebar() {
    const listEl = document.getElementById("map-poi-list");
    const layerEl = document.getElementById("map-layer-chips");
    if (layerEl) {
      const defs = [
        ["biomes", "Biomes"], ["towns", "Towns"], ["airstrips", "✈ Airstrips"], ["zones", "Zones"],
        ["landmarks", "Stashes"], ["bridges", "Bridges"], ["fords", "Fords"]
      ];
      layerEl.innerHTML = defs.map(([k, lbl]) =>
        `<button class="map-chip ${this.layers[k] ? "on" : ""}" onclick="window.__GAME__.ui.mapCtrl.toggleLayer('${k}')">${lbl}</button>`
      ).join("");
    }
    if (!listEl) return;

    const q = this.searchQuery;
    const vx = this.game.vehicle.pos.x, vz = this.game.vehicle.pos.z;
    const items = this._collectAllPOIs()
      .filter((it) => !q || it.name.toLowerCase().includes(q) || (it.sub && it.sub.toLowerCase().includes(q)))
      .sort((a, b) => b.priority - a.priority);

    listEl.innerHTML = items.map((it) => {
      const dKm = (Math.hypot(it.x - vx, it.z - vz) / 1000).toFixed(1);
      const px = it.pinX !== undefined ? it.pinX : it.x;
      const pz = it.pinZ !== undefined ? it.pinZ : it.z;
      const safeName = it.name.split("'").join("");
      const isMechaType = (it.type === "mecha_patrol" || it.type === "mecha_dormant" || it.type === "krasno_patrol" || it.type === "krasno_sentry");
      const focusZ = it.type === "megabridge" ? 3.2 : (it.type === "airstrip" ? 8.5 : (isMechaType ? 6.5 : (it.type === "gp_garage" || it.type === "housing" ? 14 : (it.type === "town" ? 8 : 11))));
      const prefix = (it.type === "megabridge" || it.type === "tarmac" || it.type === "gp_garage" || it.type === "housing" || isMechaType || it.icon === "🏙") ? (it.icon + " ") : "";
      const rowClick = isMechaType
        ? `window.__GAME__.ui.mapCtrl.focusLiveMecha('${it.mechaId}')`
        : `window.__GAME__.ui.mapCtrl.focusOn(${it.x}, ${it.z}, ${focusZ})`;
      const gpsClick = isMechaType
        ? `event.stopPropagation(); window.__GAME__.ui.mapCtrl.trackLiveMecha('${it.mechaId}');`
        : `event.stopPropagation(); window.__GAME__.setWaypoint(${px}, ${pz}, '${safeName}'); window.__GAME__.ui.mapCtrl.render();`;
      return `
        <div class="map-poi-row" onclick="${rowClick}">
          <div style="min-width:0;">
            <div class="map-poi-name" style="color:${it.color};">${prefix}${it.name}</div>
            <div class="small muted">${dKm} km away</div>
          </div>
          <button class="btn small primary" style="padding:3px 7px;" onclick="${gpsClick}">GPS</button>
        </div>`;
    }).join("") || `<div class="small muted" style="padding:10px;">No matching locations.</div>`;
  }

  render() {
    const cv = this._getCanvas();
    if (!cv) return;
    this._ensureBiomeCache();
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const spanX = KK.WORLD_SIZE / this.zoom;
    const spanZ = spanX * (H / W);

    ctx.fillStyle = "#121a1e";
    ctx.fillRect(0, 0, W, H);
    if (this.layers.biomes && this.biomeCanvas) {
      const [x0, y0] = this._toPx(-KK.HALF_WORLD, -KK.HALF_WORLD, W, H);
      const [x1, y1] = this._toPx( KK.HALF_WORLD,  KK.HALF_WORLD, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.biomeCanvas, x0, y0, x1 - x0, y1 - y0);
    }

    const gridStep = this.zoom > 10 ? 1000 : (this.zoom > 3 ? 5000 : 10000);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
    ctx.lineWidth = 1;
    const minGx = Math.floor((this.panX - spanX * 0.5) / gridStep) * gridStep;
    const maxGx = Math.ceil((this.panX + spanX * 0.5) / gridStep) * gridStep;
    const minGz = Math.floor((this.panZ - spanZ * 0.5) / gridStep) * gridStep;
    const maxGz = Math.ceil((this.panZ + spanZ * 0.5) / gridStep) * gridStep;
    ctx.beginPath();
    for (let gx = minGx; gx <= maxGx; gx += gridStep) {
      const [px] = this._toPx(gx, 0, W, H); ctx.moveTo(px, 0); ctx.lineTo(px, H);
    }
    for (let gz = minGz; gz <= maxGz; gz += gridStep) {
      const [, py] = this._toPx(0, gz, W, H); ctx.moveTo(0, py); ctx.lineTo(W, py);
    }
    ctx.stroke();

    if (this.game.world.riverSegments && this.game.world.riverSegments.length > 0) {
      ctx.strokeStyle = "rgba(38, 165, 224, 0.88)";
      ctx.lineWidth = Math.max(2.2, Math.min(10, this.zoom * 1.4));
      ctx.lineCap = "round";
      ctx.beginPath();
      for (const rs of this.game.world.riverSegments) {
        const [x0, y0] = this._toPx(rs.x0, rs.z0, W, H), [x1, y1] = this._toPx(rs.x1, rs.z1, W, H);
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      }
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(38, 155, 210, 0.55)";
    for (const rv of KK.RIVERS) {
      const [rx, ry] = this._toPx(rv.x, rv.z, W, H);
      ctx.beginPath(); ctx.arc(rx, ry, Math.max(4, (rv.rx / spanX) * W), 0, Math.PI * 2); ctx.fill();
    }

    // v13.8X DYNAMIC BIOME-CONTRASTING ROAD COLORS (Always crystal clear on White Snow & Sandy Desert!)
    if (!this._roadBuckets) {
      this._roadBuckets = { snow: [], desert: [], taiga: [], volcanic: [], rust: [] };
      const world = this.game.world;
      for (const seg of world.roadSegments) {
        const mx = (seg.x0 + seg.x1) * 0.5, mz = (seg.z0 + seg.z1) * 0.5;
        const b = world.getBiomeWeights(mx, mz);
        const h = world._computeNaturalGroundHeight(mx, mz);
        if (h > 140 || b.mountains > 0.45) this._roadBuckets.snow.push(seg);
        else if (b.desert > 0.40)          this._roadBuckets.desert.push(seg);
        else if (b.volcanic > 0.36)        this._roadBuckets.volcanic.push(seg);
        else if (b.taiga > 0.40)           this._roadBuckets.taiga.push(seg);
        else                               this._roadBuckets.rust.push(seg);
      }
    }
    const baseRoadW = Math.max(1.8, Math.min(4.8, this.zoom * 0.92));
    ctx.lineCap = "round";
    // Each biome bucket gets a contrasting casing + core road color!
    const roadStyles = [
      ["snow",     "rgba(255, 255, 255, 0.55)", "#182436"], // Dark navy-slate roads on white snow!
      ["desert",   "rgba(255, 232, 185, 0.50)", "#2c1810"], // Deep espresso roads on bright sand!
      ["taiga",    "rgba(12, 22, 16, 0.72)",    "#f5dc9d"], // Bright warm sand-gold roads on dark forest!
      ["volcanic", "rgba(18, 10, 10, 0.75)",    "#e8dfd5"], // Bright pale ash-silver roads on dark basalt!
      ["rust",     "rgba(16, 20, 14, 0.68)",    "#f0e2c2"]  // Bright ivory roads on olive Rust Basin!
    ];
    for (const [key, casingCol, coreCol] of roadStyles) {
      const segs = this._roadBuckets[key];
      if (!segs || segs.length === 0) continue;
      ctx.beginPath();
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        const [x0, y0] = this._toPx(seg.x0, seg.z0, W, H);
        const [x1, y1] = this._toPx(seg.x1, seg.z1, W, H);
        if ((x0 < -40 && x1 < -40) || (x0 > W + 40 && x1 > W + 40) || (y0 < -40 && y1 < -40) || (y0 > H + 40 && y1 > H + 40)) continue;
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      }
      ctx.strokeStyle = casingCol; ctx.lineWidth = baseRoadW + 2.0; ctx.stroke();
      ctx.strokeStyle = coreCol;   ctx.lineWidth = baseRoadW;       ctx.stroke();
    }

    // 6-Lane Savanna Mega-Bridge Ocean Span (Mainland ↔ Zolotoy Savanna)
    const tRuinsMap = (this.game && this.game.world && this.game.world.tropikaBridgeRuins) || null;
    if (tRuinsMap && this.layers.bridges && tRuinsMap.mainEnd && tRuinsMap.tropEnd) {
      const [m0x, m0y] = this._toPx(tRuinsMap.mainEnd.x, tRuinsMap.mainEnd.z, W, H);
      const [t0x, t0y] = this._toPx(tRuinsMap.tropEnd.x, tRuinsMap.tropEnd.z, W, H);
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.72)";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(m0x, m0y); ctx.lineTo(m0x + (t0x - m0x) * 0.22, m0y + (t0y - m0y) * 0.22);
      ctx.moveTo(t0x, t0y); ctx.lineTo(t0x + (m0x - t0x) * 0.22, t0y + (m0y - t0y) * 0.22);
      ctx.stroke();
      ctx.restore();
    }
    const mb = this._getMegaBridge();
    if (mb && this.layers.bridges) {
      const [sx, sy] = this._toPx(mb.startX, mb.startZ, W, H);
      const [ex, ey] = this._toPx(mb.endX, mb.endZ, W, H);
      const [mx, my] = this._toPx(mb.midX, mb.midZ, W, H);
      const segLen = Math.hypot(ex - sx, ey - sy);
      if (segLen > 1) {
        const nx = -(ey - sy) / segLen;
        const ny = (ex - sx) / segLen;
        const railOff = Math.max(2.6, Math.min(6.2, this.zoom * 1.15 + 1.4));

        ctx.save();
        ctx.lineCap = "round";
        // Outer luminous cyan aura
        ctx.strokeStyle = "rgba(0, 229, 255, 0.30)";
        ctx.lineWidth = Math.max(10, Math.min(20, this.zoom * 3.0 + 6));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Dark 6-lane bridge deck casing
        ctx.strokeStyle = "#081826";
        ctx.lineWidth = Math.max(6.0, Math.min(13, this.zoom * 2.1 + 3.5));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Twin glowing cyan outer lanes/rails
        ctx.strokeStyle = "#00f5ff";
        ctx.lineWidth = Math.max(1.5, Math.min(2.8, this.zoom * 0.52 + 0.9));
        ctx.beginPath();
        ctx.moveTo(sx + nx * railOff, sy + ny * railOff);
        ctx.lineTo(ex + nx * railOff, ey + ny * railOff);
        ctx.moveTo(sx - nx * railOff, sy - ny * railOff);
        ctx.lineTo(ex - nx * railOff, ey - ny * railOff);
        ctx.stroke();

        // Crisp glowing gold center highway span
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = Math.max(1.9, Math.min(3.6, this.zoom * 0.72 + 1.0));
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();

        // Cable-stayed pylon ticks along the span
        const pylonCount = Math.min(18, Math.max(5, Math.round(segLen / 28)));
        const tickHalf = railOff + 2.4;
        ctx.strokeStyle = "rgba(128, 250, 255, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (let pi = 1; pi < pylonCount; pi++) {
          const frac = pi / pylonCount;
          const pxP = sx + (ex - sx) * frac;
          const pyP = sy + (ey - sy) * frac;
          if (pxP < -16 || pxP > W + 16 || pyP < -16 || pyP > H + 16) continue;
          ctx.moveTo(pxP - nx * tickHalf, pyP - ny * tickHalf);
          ctx.lineTo(pxP + nx * tickHalf, pyP + ny * tickHalf);
        }
        ctx.stroke();

        // Glowing cyan-gold bridgehead anchor beacons
        for (const [ax, ay] of [[sx, sy], [ex, ey]]) {
          if (ax < -20 || ax > W + 20 || ay < -20 || ay > H + 20) continue;
          ctx.fillStyle = "#ffd166";
          ctx.beginPath(); ctx.arc(ax, ay, 4.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#00f5ff";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        // Crisp pill label: "6-LANE SAVANNA MEGA-BRIDGE"
        let lx = mx, ly = my;
        if (lx < 50 || lx > W - 50 || ly < 24 || ly > H - 24) {
          const tC = Math.max(0.12, Math.min(0.88, ((W * 0.5 - sx) * (ex - sx) + (H * 0.5 - sy) * (ey - sy)) / (segLen * segLen)));
          lx = sx + (ex - sx) * tC;
          ly = sy + (ey - sy) * tC;
        }
        if (lx >= -60 && lx <= W + 60 && ly >= -24 && ly <= H + 24) {
          const lbl = "6-LANE SAVANNA MEGA-BRIDGE";
          ctx.font = "bold 10.5px monospace";
          const tw = ctx.measureText(lbl).width + 14;
          const bx = Math.max(8, Math.min(W - tw - 8, lx - tw * 0.5));
          const by = Math.max(8, Math.min(H - 36, ly - 22));
          ctx.fillStyle = "rgba(6, 18, 30, 0.90)";
          ctx.fillRect(bx, by, tw, 17);
          ctx.strokeStyle = "#00f5ff";
          ctx.lineWidth = 1.3;
          ctx.strokeRect(bx, by, tw, 17);
          ctx.fillStyle = "#ffd166";
          ctx.fillText(lbl, bx + 7, by + 12);
        }
        ctx.restore();
      }
    }

    if (this.layers.zones) {
      if (KK.FAT_APE_FARM) {
        const cf = KK.FAT_APE_FARM, [cx, cy] = this._toPx(cf.x, cf.z, W, H);
        const rPx = Math.max(6, (cf.radius / spanX) * W);
        ctx.fillStyle = "rgba(82, 220, 130, 0.25)"; ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#80ed99"; ctx.lineWidth = 2; ctx.stroke();
      }
      if (KK.BUTTONS_MESA) {
        const hm = KK.BUTTONS_MESA, [hx, hy] = this._toPx(hm.x, hm.z, W, H);
        const rPx = Math.max(6, (hm.radius / spanX) * W);
        ctx.fillStyle = "rgba(244, 162, 97, 0.26)"; ctx.beginPath(); ctx.arc(hx, hy, rPx, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f4a261"; ctx.lineWidth = 2; ctx.stroke();
      }
      if (KK.HOUSING_DISTRICT) {
        const hd = KK.HOUSING_DISTRICT, [hx, hy] = this._toPx(hd.x, hd.z, W, H);
        const ihx = hd.islandHalfX || 232, ihz = hd.islandHalfZ || 112;
        const lagW = Math.max(18, ((ihx + 102) * 2 / spanX) * W);
        const lagH = Math.max(12, ((ihz + 102) * 2 / spanX) * W);
        const islW = Math.max(12, ((ihx * 2) / spanX) * W);
        const islH = Math.max(8, ((ihz * 2) / spanX) * W);
        // Turquoise surrounding lagoon
        ctx.fillStyle = "rgba(22, 194, 213, 0.36)";
        ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.ellipse(hx, hy, lagW * 0.5, lagH * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Lush green Ostrov Solnechny island core
        ctx.fillStyle = "rgba(74, 158, 86, 0.72)";
        ctx.strokeStyle = "#fde68a"; ctx.lineWidth = 1.6;
        ctx.fillRect(hx - islW * 0.5, hy - islH * 0.5, islW, islH);
        ctx.strokeRect(hx - islW * 0.5, hy - islH * 0.5, islW, islH);
        // Scenic Blossom Lane Approach Boulevard (pink/gold lined!)
        const [blx0, bly0] = this._toPx(hd.x + (hd.blossomStartX || -780), hd.z, W, H);
        const [bx0, by0] = this._toPx(hd.x + (hd.bridgeStartX || -352), hd.z, W, H);
        const [bx1, by1] = this._toPx(hd.x + (hd.bridgeEndX || -224), hd.z, W, H);
        ctx.strokeStyle = "#f9a8d4"; ctx.lineWidth = Math.max(3.6, (18 / spanX) * W);
        ctx.beginPath(); ctx.moveTo(blx0, bly0); ctx.lineTo(bx0, by0); ctx.stroke();
        ctx.strokeStyle = "#475569"; ctx.lineWidth = Math.max(1.8, (11 / spanX) * W);
        ctx.beginPath(); ctx.moveTo(blx0, bly0); ctx.lineTo(bx0, by0); ctx.stroke();
        // West Solnechnaya Arch Bridge
        ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = Math.max(2.6, (14 / spanX) * W);
        ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(bx1, by1); ctx.stroke();
        // When zoomed in, draw Solnechnaya Boulevard, 10 plots, Mart, Café, Charity, Garage & Water Park!
        if (this.zoom >= 4.5 && this.game && this.game.housingDistrict && this.game.housingDistrict.plots) {
          const [sx0, sy0] = this._toPx(hd.x - 220, hd.z, W, H);
          const [sx1, sy1] = this._toPx(hd.x + 135, hd.z, W, H);
          ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = Math.max(2, (11 / spanX) * W);
          ctx.beginPath(); ctx.moveTo(sx0, sy0); ctx.lineTo(sx1, sy1); ctx.stroke();
          const pW = Math.max(4, (36 / spanX) * W), pH = Math.max(3, (30 / spanX) * W);
          for (const pl of this.game.housingDistrict.plots) {
            const [plx, ply] = this._toPx(pl.gx, pl.gz, W, H);
            ctx.fillStyle = pl.variantId ? (pl.ownerIsLocal ? "rgba(45, 224, 139, 0.78)" : "rgba(255, 209, 102, 0.78)") : "rgba(56, 189, 248, 0.40)";
            ctx.strokeStyle = pl.variantId ? "#ffffff" : "#38bdf8";
            ctx.lineWidth = 1.2;
            ctx.fillRect(plx - pW * 0.5, ply - pH * 0.5, pW, pH);
            ctx.strokeRect(plx - pW * 0.5, ply - pH * 0.5, pW, pH);
          }
          // East Aqua-Kamenka Water Park marker
          const [wpx, wpy] = this._toPx(hd.x + 182, hd.z, W, H);
          ctx.fillStyle = "rgba(14, 165, 233, 0.65)";
          ctx.beginPath(); ctx.arc(wpx, wpy, Math.max(5, (34 / spanX) * W), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#e0f2fe"; ctx.font = "bold 9px monospace";
          ctx.fillText("🌊 WATER PARK", wpx - 32, wpy + 3);
          // South Boardwalk Mini-Town Markers
          const [mmx, mmy] = this._toPx(hd.x - 114, hd.z + 88, W, H);
          ctx.fillStyle = "#34d399"; ctx.fillText("🛒 MART", mmx - 18, mmy + 3);
          const [cfx, cfy] = this._toPx(hd.x - 76, hd.z + 88, W, H);
          ctx.fillStyle = "#fcd34d"; ctx.fillText("☕ CAFÉ", cfx - 16, cfy + 3);
          const [chx, chy] = this._toPx(hd.x - 38, hd.z + 90, W, H);
          ctx.fillStyle = "#f472b6"; ctx.fillText("💖 CHARITY", chx - 24, chy + 3);
          const [tgx, tgy] = this._toPx(hd.x + 36, hd.z + 88, W, H);
          ctx.fillStyle = "#38bdf8"; ctx.fillText("🔧 GARAGE", tgx - 22, tgy + 3);
        }
      }
      for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
        if (tz.waypoints && tz.waypoints.length >= 3) {
          const cyaw = Math.cos(tz.yaw || 0), syaw = Math.sin(tz.yaw || 0);
          if (Array.isArray(tz.auxTracks)) {
            for (const at of tz.auxTracks) {
              if (!at || !at.waypoints || at.waypoints.length < 2) continue;
              ctx.beginPath();
              for (let wi = 0; wi < at.waypoints.length; wi++) {
                const [lx, lz] = at.waypoints[wi];
                const wx = tz.cx + lx * cyaw - lz * syaw;
                const wz = tz.cz + lx * syaw + lz * cyaw;
                const [tx, ty] = this._toPx(wx, wz, W, H);
                if (wi === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
              }
              if (at.closed) ctx.closePath();
              ctx.strokeStyle = "rgba(15, 23, 42, 0.75)"; ctx.lineWidth = Math.max(3.0, Math.min(6.2, this.zoom * 1.0)); ctx.stroke();
              ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = Math.max(1.5, Math.min(3.2, this.zoom * 0.55)); ctx.stroke();
            }
          }
          ctx.beginPath();
          for (let wi = 0; wi < tz.waypoints.length; wi++) {
            const [lx, lz] = tz.waypoints[wi];
            const wx = tz.cx + lx * cyaw - lz * syaw;
            const wz = tz.cz + lx * syaw + lz * cyaw;
            const [tx, ty] = this._toPx(wx, wz, W, H);
            if (wi === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
          }
          ctx.closePath();
          ctx.strokeStyle = "rgba(6, 18, 28, 0.85)"; ctx.lineWidth = Math.max(4.4, Math.min(9, this.zoom * 1.4)); ctx.stroke();
          ctx.strokeStyle = "#00f5ff"; ctx.lineWidth = Math.max(2.2, Math.min(4.6, this.zoom * 0.8)); ctx.stroke();
        } else {
          const [tx, ty] = this._toPx(tz.cx, tz.cz, W, H);
          ctx.strokeStyle = "#00f5ff"; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(tx, ty, Math.max(6, (tz.rx / spanX) * W), Math.max(4, (tz.rz / spanZ) * H), tz.yaw, 0, Math.PI * 2); ctx.stroke();
        }
      }
      for (const bz of (KK.BAD_ROAD_ZONES || [])) {
        const [bx, by] = this._toPx(bz.x, bz.z, W, H);
        const rPx = Math.max(6, (bz.radius / spanX) * W);
        ctx.fillStyle = "rgba(255, 77, 109, 0.24)"; ctx.beginPath(); ctx.arc(bx, by, rPx, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }

    // v26.0 Draw Zolotoy Mega-City Urban Canal, Elevated Metro Line & District Ring when zoomed in!
    if (KK.ZOLOTOY_CITY && this.zoom >= 1.2) {
      const zc = KK.ZOLOTOY_CITY;
      ctx.save();
      // Artificial Zolotoy Canal & Marina
      const [c0x, c0y] = this._toPx(zc.cx - 510, zc.cz + 755, W, H);
      const [c1x, c1y] = this._toPx(zc.cx - 130, zc.cz + 755, W, H);
      ctx.strokeStyle = "rgba(14, 165, 184, 0.85)";
      ctx.lineWidth = Math.max(3.0, (62 / spanX) * W);
      ctx.beginPath(); ctx.moveTo(c0x, c0y); ctx.lineTo(c1x, c1y); ctx.stroke();
      // Crescent Lagoon
      const [lgx, lgy] = this._toPx(zc.cx - 1150, zc.cz - 175, W, H);
      ctx.fillStyle = "rgba(14, 165, 184, 0.72)";
      ctx.beginPath(); ctx.arc(lgx, lgy, Math.max(4, (145 / spanX) * W), 0, Math.PI * 2); ctx.fill();
      // Elevated Driverless Metro Line (dashed cyan along z = -26)
      const [m0x, m0y] = this._toPx(zc.cx - 1320, zc.cz - 26, W, H);
      const [m1x, m1y] = this._toPx(zc.cx + 1320, zc.cz - 26, W, H);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
      ctx.lineWidth = Math.max(1.5, Math.min(3.0, this.zoom * 0.4));
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(m0x, m0y); ctx.lineTo(m1x, m1y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // v26.3 Draw Zolotoy International Mega-Airport (Dual Parallel Runways & Midfield Terminal!)
    if (KK.ZOLOTOY_AIRPORT && this.zoom >= 0.8) {
      const za = KK.ZOLOTOY_AIRPORT;
      ctx.save();
      const [ax0, ay0] = this._toPx(za.cx - 362, za.cz - 660, W, H);
      const [ax1, ay1] = this._toPx(za.cx + 362, za.cz + 660, W, H);
      ctx.fillStyle = "rgba(43, 49, 58, 0.55)";
      ctx.fillRect(Math.min(ax0, ax1), Math.min(ay0, ay1), Math.abs(ax1 - ax0), Math.abs(ay1 - ay0));
      // Dual Non-Intersecting Parallel Runways (36L/18R & 36R/18L)
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = Math.max(2.2, (48 / spanX) * W);
      for (const [rxOff, rHalfL] of [[za.rwyWestX, 760], [za.rwyEastX, 710]]) {
        const [rx0, ry0] = this._toPx(za.cx + rxOff, za.cz - rHalfL, W, H);
        const [rx1, ry1] = this._toPx(za.cx + rxOff, za.cz + rHalfL, W, H);
        ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx1, ry1); ctx.stroke();
      }
      // Midfield Terminal 1 highlight
      const [tx0, ty0] = this._toPx(za.cx - 28, za.cz - 130, W, H);
      const [tx1, ty1] = this._toPx(za.cx + 28, za.cz + 130, W, H);
      ctx.fillStyle = "rgba(255, 209, 102, 0.85)";
      ctx.fillRect(Math.min(tx0, tx1), Math.min(ty0, ty1), Math.max(2.5, Math.abs(tx1 - tx0)), Math.max(4, Math.abs(ty1 - ty0)));
      ctx.restore();
    }

    // v32.1.2 Draw Ostrov Pepel-140: Chernograd-0 Mega-City Corpse, 3 Mountain Tunnels, CZD Airfield,
    // Vostochny Unit-4 Nuclear Reactor Complex (3 Cooling Towers + Elephant's Foot) & Dead Collective Farms!
    if (KK.PEPEL_CITY && this.zoom >= 0.55) {
      const pc = KK.PEPEL_CITY;
      ctx.save();
      const [pcx, pcy] = this._toPx(pc.cx, pc.cz, W, H);
      const ringPx = (pc.ringRadius / spanX) * W;

      // Sunken ruin footprint tint
      ctx.fillStyle = "rgba(132, 204, 22, 0.10)";
      ctx.beginPath(); ctx.arc(pcx, pcy, Math.max(6, (pc.halfSpan / spanX) * W), 0, Math.PI * 2); ctx.fill();

      // Rotten Outer Ring Expressway + 4 Radial Boulevards
      ctx.strokeStyle = "rgba(180, 195, 165, 0.72)";
      ctx.lineWidth = Math.max(1.4, (22 / spanX) * W);
      ctx.beginPath(); ctx.arc(pcx, pcy, Math.max(4, ringPx), 0, Math.PI * 2); ctx.stroke();

      const drawSeg = (x0, z0, x1, z1, col, lw) => {
        const [a0, b0] = this._toPx(x0, z0, W, H);
        const [a1, b1] = this._toPx(x1, z1, W, H);
        ctx.strokeStyle = col; ctx.lineWidth = lw;
        ctx.beginPath(); ctx.moveTo(a0, b0); ctx.lineTo(a1, b1); ctx.stroke();
      };
      const rw = Math.max(1.5, (20 / spanX) * W);
      drawSeg(pc.cx - 2650, pc.cz, pc.cx + 4800, pc.cz - 100, "rgba(180, 195, 165, 0.78)", rw); // West Tunnel -> City -> East Tunnel -> CZD
      drawSeg(pc.cx, pc.cz - 3450, pc.cx, pc.cz + 1700, "rgba(180, 195, 165, 0.78)", rw);       // Reactor Complex -> North Tunnel -> City -> South
      drawSeg(pc.cx - 880, pc.cz - 880, pc.cx + 880, pc.cz + 880, "rgba(155, 168, 145, 0.55)", Math.max(1.1, rw * 0.75));
      drawSeg(pc.cx - 880, pc.cz + 880, pc.cx + 880, pc.cz - 880, "rgba(155, 168, 145, 0.55)", Math.max(1.1, rw * 0.75));

      // Ground-Zero Glowing Fallout Crater
      ctx.fillStyle = "rgba(124, 255, 58, 0.75)";
      ctx.beginPath(); ctx.arc(pcx, pcy, Math.max(2.5, (48 / spanX) * W), 0, Math.PI * 2); ctx.fill();

      // 3 Mountain Road Tunnels (bright amber bars!)
      if (KK.PEPEL_TUNNELS) {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = Math.max(2.8, (28 / spanX) * W);
        for (const tun of KK.PEPEL_TUNNELS) {
          const hl = tun.len * 0.5;
          const [t0x, t0y] = this._toPx(tun.cx - (tun.axis === "x" ? hl : 0), tun.cz - (tun.axis === "z" ? hl : 0), W, H);
          const [t1x, t1y] = this._toPx(tun.cx + (tun.axis === "x" ? hl : 0), tun.cz + (tun.axis === "z" ? hl : 0), W, H);
          ctx.beginPath(); ctx.moveTo(t0x, t0y); ctx.lineTo(t1x, t1y); ctx.stroke();
        }
      }

      // Draw all 3 Dead Nuclear-Winter Cities on GPS Map!
      if (KK.PEPEL_DEAD_CITIES) {
        for (const dc of KK.PEPEL_DEAD_CITIES) {
          if (dc.id === "chernograd_0") continue;
          const [dx, dy] = this._toPx(dc.cx, dc.cz, W, H);
          const dr = Math.max(5, (dc.radius / spanX) * W);
          ctx.fillStyle = "rgba(75, 82, 78, 0.28)";
          ctx.strokeStyle = "rgba(180, 190, 175, 0.55)";
          ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "700 9px monospace";
          ctx.fillText(`☠ ${dc.name.split(" (")[0].toUpperCase()}`, dx - 34, dy - dr - 4);
        }
      }

      // Colossal Isolated Vostochny Unit-4 Nuclear Reactor Complex & Cooling Towers
      if (KK.PEPEL_REACTOR) {
        const pr = KK.PEPEL_REACTOR;
        const [rx, ry] = this._toPx(pr.cx, pr.cz, W, H);
        ctx.fillStyle = "rgba(132, 204, 22, 0.25)";
        ctx.strokeStyle = "#a3e635";
        ctx.lineWidth = 1.6;
        const bw = Math.max(8, (520 / spanX) * W), bh = Math.max(6, (380 / spanX) * W);
        ctx.fillRect(rx - bw * 0.5, ry - bh * 0.5, bw, bh);
        ctx.strokeRect(rx - bw * 0.5, ry - bh * 0.5, bw, bh);
        ctx.fillStyle = "#bef264";
        ctx.font = "700 10px monospace";
        ctx.fillText("☢ UNIT-4 REACTOR (ELEPHANT'S FOOT)", rx - 60, ry - bh * 0.5 - 5);
      }

      // 2 Dead Collective Farms
      if (KK.PEPEL_FARMS && this.zoom >= 0.9) {
        ctx.fillStyle = "rgba(161, 130, 82, 0.72)";
        ctx.font = "700 9px monospace";
        for (const fm of KK.PEPEL_FARMS) {
          const [fx, fy] = this._toPx(fm.cx, fm.cz, W, H);
          ctx.fillRect(fx - 4, fy - 4, 8, 8);
          ctx.fillText("☠ " + fm.name, fx + 7, fy + 3);
        }
      }

      // CZD Derelict Dual-Runway Airfield
      if (KK.PEPEL_AIRPORT) {
        const pa = KK.PEPEL_AIRPORT;
        const [ax0, ay0] = this._toPx(pa.cx - 480, pa.cz - 740, W, H);
        const [ax1, ay1] = this._toPx(pa.cx + 480, pa.cz + 740, W, H);
        ctx.fillStyle = "rgba(43, 49, 58, 0.55)";
        ctx.fillRect(Math.min(ax0, ax1), Math.min(ay0, ay1), Math.abs(ax1 - ax0), Math.abs(ay1 - ay0));
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = Math.max(2.0, (44 / spanX) * W);
        for (const rxOff of [pa.rwyWestX, pa.rwyEastX]) {
          const [rx0, ry0] = this._toPx(pa.cx + rxOff, pa.cz - 720, W, H);
          const [rx1, ry1] = this._toPx(pa.cx + rxOff, pa.cz + 720, W, H);
          ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx1, ry1); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // v18.1.2 + v30.7 Draw dashed patrol loops for both EINHEIT-03 (amber) and KRASNO-03 (crimson)!
    if ((this.layers.zones || this.layers.landmarks) && this.game.savannaMechas && Array.isArray(this.game.savannaMechas.mechas)) {
      for (const patrolM of this.game.savannaMechas.mechas) {
        if (!patrolM.isPatrol || !patrolM.patrolWaypoints || patrolM.patrolWaypoints.length < 3) continue;
        ctx.save();
        ctx.beginPath();
        for (let wi = 0; wi < patrolM.patrolWaypoints.length; wi++) {
          const [wx, wz] = patrolM.patrolWaypoints[wi];
          const [ppx, ppy] = this._toPx(wx, wz, W, H);
          if (wi === 0) ctx.moveTo(ppx, ppy); else ctx.lineTo(ppx, ppy);
        }
        ctx.closePath();
        ctx.strokeStyle = patrolM.faction === "krasno" ? "rgba(255, 59, 59, 0.48)" : "rgba(255, 166, 26, 0.42)";
        ctx.lineWidth = Math.max(1.4, Math.min(2.6, this.zoom * 0.45));
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    const prevHoverName = this.hoverItem ? this.hoverItem.name : null;
    this._pois = this._collectAllPOIs();
    if (prevHoverName) {
      this.hoverItem = this._pois.find((it) => it.name === prevHoverName) || null;
    }
    const sortedPois = this._pois.slice().sort((a, b) => b.priority - a.priority);
    const placedLabels = [];
    const canPlaceLabel = (x, y, w, h) => {
      if (x < 4 || y < 12 || x + w > W - 4 || y + h > H - 4) return false;
      for (const r of placedLabels) {
        if (x < r.x + r.w + 4 && x + w + 4 > r.x && y < r.y + r.h + 3 && y + h + 3 > r.y) return false;
      }
      placedLabels.push({ x, y, w, h });
      return true;
    };

    for (const item of sortedPois) {
      const [px, py] = this._toPx(item.x, item.z, W, H);
      if (px < -20 || px > W + 20 || py < -20 || py > H + 20) continue;

      const isHov = (this.hoverItem === item);
      ctx.fillStyle = item.color;
      if (item.type === "megabridge") {
        const sz = isHov ? 7.5 : 5.2;
        ctx.fillStyle = "#ffd166";
        ctx.strokeStyle = "#00f5ff";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(px, py - sz); ctx.lineTo(px + sz, py); ctx.lineTo(px, py + sz); ctx.lineTo(px - sz, py);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === "krasno_patrol" || item.type === "krasno_sentry") {
        // v30.7 Krasno-Division Soviet SSh-40 Mecha Marker (crimson radar ring on patrol + olive dome + red visor!)
        if (item.type === "krasno_patrol") {
          const pulseK = (performance.now() % 1400) / 1400;
          ctx.strokeStyle = "#ff3b3b";
          ctx.globalAlpha = (1 - pulseK) * 0.85;
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(px, py, 6 + pulseK * 16, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1.0;

          const hAng = item.yaw || 0;
          const hxDir = Math.sin(hAng), hyDir = Math.cos(hAng);
          ctx.save();
          ctx.translate(px + hxDir * 10.5, py + hyDir * 10.5);
          ctx.rotate(Math.atan2(hyDir, hxDir));
          ctx.fillStyle = "#ff3b3b";
          ctx.beginPath(); ctx.moveTo(5.0, 0); ctx.lineTo(-3.2, -3.2); ctx.lineTo(-1.4, 0); ctx.lineTo(-3.2, 3.2); ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        // Rounded SSh-40 olive dome + crimson visor slit
        const rK = isHov ? 8.8 : 7.0;
        ctx.fillStyle = "#3f4a32";
        ctx.strokeStyle = "#ff3b3b";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.arc(px, py - 0.5, rK * 0.88, Math.PI, 0);
        ctx.lineTo(px + rK * 1.02, py + rK * 0.36);
        ctx.lineTo(px - rK * 1.02, py + rK * 0.36);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ff2233";
        ctx.fillRect(px - rK * 0.52, py - 0.6, rK * 1.04, 2.5);
      } else if (item.type === "mecha_patrol") {
        // Pulsing amber radar ring + heading arrow + Stahlhelm silhouette with glowing visor!
        const pulseM = (performance.now() % 1400) / 1400;
        ctx.strokeStyle = "#ffa61a";
        ctx.globalAlpha = (1 - pulseM) * 0.85;
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(px, py, 7 + pulseM * 18, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Live heading chevron showing patrol direction
        const hAng = item.yaw || 0;
        const hxDir = Math.sin(hAng), hyDir = Math.cos(hAng);
        ctx.save();
        ctx.translate(px + hxDir * 11, py + hyDir * 11);
        ctx.rotate(Math.atan2(hyDir, hxDir));
        ctx.fillStyle = "#ffa61a";
        ctx.beginPath(); ctx.moveTo(5.5, 0); ctx.lineTo(-3.5, -3.5); ctx.lineTo(-1.5, 0); ctx.lineTo(-3.5, 3.5); ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Stahlhelm badge + glowing amber visor slit
        const rM = isHov ? 9.0 : 7.2;
        ctx.fillStyle = "#1e2428";
        ctx.strokeStyle = "#ffa61a";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(px, py - 1, rM * 0.85, Math.PI, 0);
        ctx.lineTo(px + rM * 1.12, py + rM * 0.45);
        ctx.lineTo(px - rM * 1.12, py + rM * 0.45);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffbe0b";
        ctx.fillRect(px - rM * 0.56, py - 0.8, rM * 1.12, 2.6);
      } else if (item.type === "mecha_dormant") {
        // Dormant steel-grey Stahlhelm monument icon
        const rD = isHov ? 8.2 : 6.4;
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, py - 1, rD * 0.85, Math.PI, 0);
        ctx.lineTo(px + rD * 1.08, py + rD * 0.42);
        ctx.lineTo(px - rD * 1.08, py + rD * 0.42);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(px - rD * 0.52, py - 0.6, rD * 1.04, 2.2);
      } else if (item.type === "airstrip") {
        // Scaled runway strip + high-visibility Gold/Cyan Airport Badge!
        const sY = Math.sin(item.yaw || 0), cY = Math.cos(item.yaw || 0);
        const hL = (item.len || 500) * 0.5;
        const [rx0, ry0] = this._toPx(item.x - sY * hL, item.z - cY * hL, W, H);
        const [rx1, ry1] = this._toPx(item.x + sY * hL, item.z + cY * hL, W, H);
        ctx.save();
        ctx.strokeStyle = "#08121d"; ctx.lineWidth = Math.max(5.5, Math.min(11, this.zoom * 1.4)); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx1, ry1); ctx.stroke();
        ctx.strokeStyle = item.isInternational ? "#ffd166" : "#00f0ff"; ctx.lineWidth = Math.max(2.6, Math.min(6, this.zoom * 0.7));
        ctx.beginPath(); ctx.moveTo(rx0, ry0); ctx.lineTo(rx1, ry1); ctx.stroke();
        const rA = isHov ? 10.5 : (item.isInternational ? 9.0 : 7.5);
        ctx.fillStyle = item.isInternational ? "#ffd166" : "#00f0ff";
        ctx.strokeStyle = "#06101a"; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(px, py, rA, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#06101a"; ctx.font = "900 10px monospace"; ctx.textAlign = "center";
        ctx.fillText("✈", px, py + 3.5);
        ctx.textAlign = "left";
        ctx.restore();
      } else if (item.type === "gp_garage") {
        // Bright gold/cyan GP Circuit Paddock Garage & Car Wash badge!
        const szG = isHov ? 8.0 : 6.4;
        ctx.fillStyle = "#ffd166";
        ctx.strokeStyle = "#00f5ff";
        ctx.lineWidth = 2.0;
        ctx.fillRect(px - szG, py - szG, szG * 2, szG * 2);
        ctx.strokeRect(px - szG, py - szG, szG * 2, szG * 2);
        ctx.fillStyle = "#0b1118";
        ctx.font = "900 9.5px monospace";
        ctx.textAlign = "center";
        ctx.fillText("G", px, py + 3.5);
        ctx.textAlign = "left";
      } else if (item.type === "housing") {
        // Bright sky-blue House Silhouette Badge (always visible on map!)
        const szH = isHov ? 9.5 : 7.5;
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(px, py - szH * 1.15);
        ctx.lineTo(px + szH * 1.05, py - szH * 0.1);
        ctx.lineTo(px + szH * 0.72, py - szH * 0.1);
        ctx.lineTo(px + szH * 0.72, py + szH * 0.85);
        ctx.lineTo(px - szH * 0.72, py + szH * 0.85);
        ctx.lineTo(px - szH * 0.72, py - szH * 0.1);
        ctx.lineTo(px - szH * 1.05, py - szH * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (item.type === "bridge") {
        const sz = isHov ? 6.5 : 4.5;
        ctx.fillRect(px - sz, py - sz, sz * 2, sz * 2);
      } else {
        ctx.beginPath(); ctx.arc(px, py, isHov ? 7.5 : (item.type === "town" ? 5.5 : 4.8), 0, Math.PI * 2); ctx.fill();
      }
      if (isHov) {
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.stroke();
      }

      const showLabel = isHov || item.type === "town" || item.type === "friend" || item.type === "airstrip" || item.type === "housing"
        || ((item.type === "mecha_patrol" || item.type === "krasno_patrol") && this.zoom >= 1.05)
        || ((item.type === "mecha_dormant" || item.type === "krasno_sentry") && this.zoom >= 1.45)
        || (item.type === "gp_garage" && this.zoom >= 1.8)
        || (item.type === "tarmac" && this.zoom >= 1.4)
        || (item.type === "zone" && this.zoom >= 1.8)
        || (item.type === "landmark" && this.zoom >= 2.2)
        || ((item.type === "bridge" || item.type === "ford") && this.zoom >= 4.2);

      if (showLabel) {
        ctx.font = (item.type === "town" || item.type === "friend" || item.type === "housing" || isHov) ? "bold 11px monospace" : "bold 10px monospace";
        const labelTxt = item.type === "housing" ? "🏡 KAMENKA PINES (HOMES)" : item.name;
        const tw = ctx.measureText(labelTxt).width;
        const lx = px + 10, ly = py - 6;
        if (isHov || item.type === "housing" || canPlaceLabel(lx, ly, tw + 6, 14)) {
          ctx.fillStyle = "rgba(8, 13, 20, 0.85)";
          ctx.fillRect(lx - 2, ly - 1, tw + 6, 14);
          ctx.fillStyle = item.type === "town" ? "#eef6ff" : item.color;
          ctx.fillText(labelTxt, lx + 1, ly + 10);
        }
      }
    }

    const apMap = this.game.planes && this.game.planes.activePlane;
    const abMap = this.game.boats && this.game.boats.activeBoat;
    const curPx = apMap ? apMap.gx : (abMap ? abMap.gx : (this.game.onFoot && this.game.playerFoot ? this.game.playerFoot.x : this.game.vehicle.pos.x));
    const curPz = apMap ? apMap.gz : (abMap ? abMap.gz : (this.game.onFoot && this.game.playerFoot ? this.game.playerFoot.z : this.game.vehicle.pos.z));
    const [vx, vy] = this._toPx(curPx, curPz, W, H);
    if (this.game.waypoint) {
      const [wx, wy] = this._toPx(this.game.waypoint.x, this.game.waypoint.z, W, H);
      ctx.strokeStyle = "rgba(168, 85, 247, 0.65)"; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(wx, wy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(168, 85, 247, 0.30)";
      ctx.strokeStyle = "#c084fc"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(wx, wy, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#a855f7";
      ctx.beginPath(); ctx.arc(wx, wy, 3.6, 0, Math.PI * 2); ctx.fill();
    }

    let headAng = 0;
    if (apMap) headAng = apMap.yaw || 0;
    else if (abMap) headAng = abMap.yaw || 0;
    else if (this.game.onFoot) headAng = (this.game.playerFoot && this.game.playerFoot.yaw) || 0;
    else {
      if (!this._tmpFwd) this._tmpFwd = new THREE.Vector3();
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(this.game.vehicle.quat);
      headAng = Math.atan2(fwd.x, fwd.z);
    }
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(-headAng + Math.PI);
    ctx.fillStyle = "#ff3b5c"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6.5, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6.5, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // v20.0 OBLAST POLICE PATROLS & ROADBLOCKS ON 100KM MAP (Local + MP-Synced Remote Patrols!)
    const blinkPol = Math.floor(performance.now() / 220) % 2 === 0;
    const drawPolBlip = (gx, gz, yaw, isHeavy, isTank) => {
      const [pxM, pyM] = this._toPx(gx, gz, W, H);
      if (pxM < -14 || pxM > W + 14 || pyM < -14 || pyM > H + 14) return;
      ctx.save();
      ctx.translate(pxM, pyM);
      // Vision cone
      ctx.rotate(-(yaw || 0) + Math.PI);
      ctx.fillStyle = blinkPol ? "rgba(255, 45, 75, 0.22)" : "rgba(30, 168, 255, 0.22)";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, isTank ? 24 : 18, -Math.PI * 0.5 - 0.36, -Math.PI * 0.5 + 0.36); ctx.closePath(); ctx.fill();
      ctx.fillStyle = blinkPol ? "#ff2a48" : "#1ea8ff";
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, 0, isTank ? 5.2 : (isHeavy ? 4.4 : 3.6), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    if (this.game.militiaPatrols) {
      for (const p of this.game.militiaPatrols) if (!p.dead) drawPolBlip(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
    }
    if (this.game.remotePolicePatrols) {
      for (const arr of this.game.remotePolicePatrols.values()) {
        for (const p of arr) if (!p.dead) drawPolBlip(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
      }
    }
    if (this.game.policeRoadblocks) {
      for (const rb of this.game.policeRoadblocks) {
        const [rxM, ryM] = this._toPx(rb.gx, rb.gz, W, H);
        ctx.fillStyle = "#ff5722"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.4;
        ctx.fillRect(rxM - 5, ryM - 3, 10, 6); ctx.strokeRect(rxM - 5, ryM - 3, 10, 6);
      }
    }

    // SECRET 6-SECOND CLASSIFIED RADAR INTERCEPT — Reveals ALL 3 Hidden Soviet Relics (T-72B, BM-21 Grad, ZSU-23-4 Shilka)!
    const nowMs = performance.now();
    if (this.secretRevealUntil > nowMs) {
      const remSec = Math.max(0, (this.secretRevealUntil - nowMs) / 1000);
      const pulse = (nowMs % 900) / 900;
      const sites = [];
      if (this.game.milCamp)    sites.push({ obj: this.game.milCamp,    tag: "☢ T-72B CAMP",    col: "#ff3b5c" });
      if (this.game.bm21Camp)   sites.push({ obj: this.game.bm21Camp,   tag: "🚀 BM-21 GRAD",   col: "#ff9f1c" });
      if (this.game.shilkaCamp) sites.push({ obj: this.game.shilkaCamp, tag: "📡 ZSU-23 SHILKA", col: "#2de08b" });

      for (const s of sites) {
        const [mx, my] = this._toPx(s.obj.gx, s.obj.gz, W, H);
        const onScreen = (mx >= 12 && mx <= W - 12 && my >= 12 && my <= H - 12);
        if (onScreen) {
          ctx.strokeStyle = s.col; ctx.globalAlpha = (1 - pulse) * 0.9; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(mx, my, 8 + pulse * 30, 0, Math.PI * 2); ctx.stroke();
          ctx.globalAlpha = 1.0;

          ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(mx - 14, my); ctx.lineTo(mx - 4, my);
          ctx.moveTo(mx + 4, my);  ctx.lineTo(mx + 14, my);
          ctx.moveTo(mx, my - 14); ctx.lineTo(mx, my - 4);
          ctx.moveTo(mx, my + 4);  ctx.lineTo(mx, my + 14);
          ctx.stroke();

          ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(mx, my, 4.2, 0, Math.PI * 2); ctx.fill();
          const lbl = `${s.tag} (${(s.obj.gx / 1000).toFixed(1)}, ${(s.obj.gz / 1000).toFixed(1)})`;
          ctx.font = "bold 10.5px monospace";
          const tw = ctx.measureText(lbl).width;
          const lx = Math.min(W - tw - 12, Math.max(8, mx + 12)), ly = Math.max(46, my - 10);
          ctx.fillStyle = "rgba(18, 8, 12, 0.90)"; ctx.fillRect(lx - 3, ly - 11, tw + 8, 16);
          ctx.strokeStyle = s.col; ctx.lineWidth = 1.2; ctx.strokeRect(lx - 3, ly - 11, tw + 8, 16);
          ctx.fillStyle = "#ffd166"; ctx.fillText(lbl, lx + 1, ly + 1);
        } else {
          const ang = Math.atan2(my - H * 0.5, mx - W * 0.5);
          const ex = Math.max(22, Math.min(W - 22, W * 0.5 + Math.cos(ang) * (W * 0.44)));
          const ey = Math.max(22, Math.min(H - 22, H * 0.5 + Math.sin(ang) * (H * 0.44)));
          ctx.save(); ctx.translate(ex, ey); ctx.rotate(ang);
          ctx.fillStyle = s.col; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-7, -6); ctx.lineTo(-3, 0); ctx.lineTo(-7, 6); ctx.closePath();
          ctx.fill(); ctx.stroke(); ctx.restore();
        }
      }

      const bannerTxt = `CLASSIFIED INTERCEPT: 3 SOVIET RELICS LOCATED — VANISHING IN ${remSec.toFixed(1)}s`;
      ctx.font = "bold 11px monospace";
      const bw = ctx.measureText(bannerTxt).width + 20;
      ctx.fillStyle = "rgba(24, 6, 10, 0.92)"; ctx.fillRect(10, 10, bw, 28);
      ctx.strokeStyle = "#ff3b5c"; ctx.lineWidth = 1.5; ctx.strokeRect(10, 10, bw, 28);
      ctx.fillStyle = "#ff3b5c"; ctx.fillRect(12, 33, Math.max(0, (bw - 4) * (remSec / 6.0)), 3);
      ctx.fillStyle = "#ffd166"; ctx.fillText(bannerTxt, 20, 27);
    }

    if (this.hoverItem) {
      const hi = this.hoverItem;
      const [hx, hy] = this._toPx(hi.x, hi.z, W, H);
      const dKm = (Math.hypot(hi.x - this.game.vehicle.pos.x, hi.z - this.game.vehicle.pos.z) / 1000).toFixed(2);
      const line1 = `${hi.name}  (${dKm} km)`;
      const line2 = (hi.sub || "").slice(0, 58);
      ctx.font = "bold 11px monospace";
      const boxW = Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width) + 18;
      const bx = Math.min(W - boxW - 8, Math.max(8, hx + 14));
      const by = Math.max(8, hy - 46);
      ctx.fillStyle = "rgba(9, 15, 24, 0.94)";
      ctx.fillRect(bx, by, boxW, 38);
      ctx.strokeStyle = hi.color; ctx.lineWidth = 1.6;
      ctx.strokeRect(bx, by, boxW, 38);
      ctx.fillStyle = hi.color; ctx.fillText(line1, bx + 9, by + 15);
      ctx.fillStyle = "#c8d6e5"; ctx.font = "10px monospace"; ctx.fillText(line2, bx + 9, by + 30);
    }

    const scaleKm = spanX > 30000 ? 10 : (spanX > 10000 ? 5 : (spanX > 3000 ? 1 : 0.5));
    const scalePx = (scaleKm * 1000 / spanX) * W;
    const sbX = Math.max(330, W - scalePx - 44);
    const sbY = H - 68;
    ctx.fillStyle = "rgba(8, 13, 20, 0.84)"; ctx.fillRect(sbX, sbY, scalePx + 24, 22);
    ctx.strokeStyle = "#dce6f0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sbX + 8, sbY + 15); ctx.lineTo(sbX + 8 + scalePx, sbY + 15); ctx.stroke();
    ctx.fillStyle = "#eef6ff"; ctx.font = "bold 10px monospace"; ctx.textAlign = "left";
    ctx.fillText(`${scaleKm} km`, sbX + 10, sbY + 11);

    const info = document.getElementById("gps-map-info");
    if (info) {
      const bName = this.hoverWorldX !== null ? this.game.world.getBiomeName(this.hoverWorldX, this.hoverWorldZ) : this.game.world.getBiomeName(this.panX, this.panZ);
      const coordTxt = this.hoverWorldX !== null ? `Cursor: (${Math.round(this.hoverWorldX)}, ${Math.round(this.hoverWorldZ)})` : `Center: (${Math.round(this.panX)}, ${Math.round(this.panZ)})`;
      info.innerHTML = `<b>Zoom:</b> ${this.zoom.toFixed(1)}x (${(spanX / 1000).toFixed(1)} km) &nbsp;|&nbsp; <b>${coordTxt}</b> &nbsp;|&nbsp; <b>Biome:</b> <span style="color:#80faff;">${bName}</span> &nbsp;|&nbsp; <span class="muted">Drag = Pan • Scroll = Zoom • Double-Click / Right-Click = Set GPS</span>`;
    }
  }
};
