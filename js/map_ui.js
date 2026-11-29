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
    this.detailTile = null;       // Adaptive high-res viewport terrain tile when zoomed in!
    this._detailTimer = null;
    this._cssW = 780;
    this._cssH = 500;
    this._dpr = 1;
    this._pois = [];
    this._secretSeq = "";
    this._secretSeqTime = 0;
    this.secretRevealUntil = 0;
    this._secretAnimInterval = null;
    this._liveMapInterval = null;
    this._bindEvents();
  }

  // v21.2 FAST SINGLE-PASS RELIEF-SHADED TOPOGRAPHIC & BATHYMETRIC RASTERIZER (13x faster, zero freeze!)
  // Computes 1 elevation sample per pixel into a Float32Array, then derives NW 3D hillshade + contours from neighbors!
  _renderTerrainToCanvas(cv, minX, maxX, minZ, maxZ, contourStep = 60) {
    const w = cv.width, h = cv.height;
    const ctx = cv.getContext("2d");
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const world = this.game.world;
    const stepX = (maxX - minX) / w;
    const stepZ = (maxZ - minZ) / h;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    // Pass 1: Single-pass elevation & base albedo (1 terrain eval/pixel instead of 3!)
    const total = w * h;
    const hBuf = new Float32Array(total);
    const rBuf = new Uint8Array(total);
    const gBuf = new Uint8Array(total);
    const bBuf = new Uint8Array(total);

    for (let py = 0; py < h; py++) {
      const gz = minZ + (py + 0.5) * stepZ;
      const rowOff = py * w;
      for (let px = 0; px < w; px++) {
        const gx = minX + (px + 0.5) * stepX;
        const idxP = rowOff + px;
        const elev = world._computeNaturalGroundHeight(gx, gz);
        hBuf[idxP] = elev;

        if (elev < seaL) {
          const depthM = seaL - elev;
          const dNorm = Math.min(1.0, depthM / 28.0);
          const shallow = Math.exp(-depthM * 0.22);
          let r  = 10 + (1 - dNorm) * 14 + shallow * 24;
          let g  = 29 + (1 - dNorm) * 44 + shallow * 52;
          let bl = 52 + (1 - dNorm) * 58 + shallow * 46;
          if (depthM > 1.2 && depthM < 24 && (((depthM % 8) + 8) % 8) < 0.35) {
            r *= 0.88; g *= 0.90; bl *= 0.94;
          }
          if (depthM < 0.95) {
            r = r * 0.55 + 135 * 0.45; g = g * 0.55 + 206 * 0.45; bl = bl * 0.55 + 225 * 0.45;
          }
          rBuf[idxP] = r; gBuf[idxP] = g; bBuf[idxP] = bl;
        } else {
          const b = world.getBiomeWeights(gx, gz);
          let r = 56 * b.rust + 32 * b.taiga + 154 * b.desert + 82 * b.mountains + 42 * b.volcanic
            + 42 * (b.tropical || 0) + 172 * (b.savanna || 0) + 184 * (b.arctic || 0) + 88 * (b.radioactive || 0);
          let g = 72 * b.rust + 68 * b.taiga + 122 * b.desert + 90 * b.mountains + 38 * b.volcanic
            + 122 * (b.tropical || 0) + 150 * (b.savanna || 0) + 204 * (b.arctic || 0) + 102 * (b.radioactive || 0);
          let bl = 52 * b.rust + 46 * b.taiga + 78 * b.desert + 98 * b.mountains + 44 * b.volcanic
            + 62 * (b.tropical || 0) + 78 * (b.savanna || 0) + 222 * (b.arctic || 0) + 56 * (b.radioactive || 0);

          const aboveSea = elev - seaL;
          if (aboveSea < 1.3) {
            r *= 0.64; g *= 0.68; bl *= 0.72;
          } else if (aboveSea < 5.5 && (b.arctic || 0) < 0.4 && b.volcanic < 0.4) {
            const bf = 1.0 - (aboveSea - 1.3) / 4.2;
            r = r * (1 - bf) + 194 * bf; g = g * (1 - bf) + 178 * bf; bl = bl * (1 - bf) + 132 * bf;
          } else if (elev > 150) {
            const snowF = Math.min(1, (elev - 150) / 115);
            r = r * (1 - snowF) + 216 * snowF; g = g * (1 - snowF) + 226 * snowF; bl = bl * (1 - snowF) + 236 * snowF;
          }
          if (b.volcanic > 0.45 && Math.hypot(gx + 4550, gz - 1350) < 620) {
            r = 188; g = 66; bl = 28;
          }
          rBuf[idxP] = Math.max(0, Math.min(255, r));
          gBuf[idxP] = Math.max(0, Math.min(255, g));
          bBuf[idxP] = Math.max(0, Math.min(255, bl));
        }
      }
    }

    // Pass 2: Pure array-lookup NW 3D Hillshading + thin contour lines (< 1ms!)
    const sunX = -0.58, sunY = 0.62, sunZ = -0.53;
    const invStepX = 1.0 / Math.max(1, stepX);
    const invStepZ = 1.0 / Math.max(1, stepZ);
    for (let py = 0; py < h; py++) {
      const rowOff = py * w;
      const nextRow = (py + 1 < h) ? (py + 1) * w : rowOff;
      for (let px = 0; px < w; px++) {
        const idxP = rowOff + px;
        const elev = hBuf[idxP];
        const o = idxP * 4;
        if (elev < seaL) {
          data[o] = rBuf[idxP]; data[o + 1] = gBuf[idxP]; data[o + 2] = bBuf[idxP]; data[o + 3] = 255;
          continue;
        }
        const hE = hBuf[rowOff + (px + 1 < w ? px + 1 : px)];
        const hS = hBuf[nextRow + px];
        const dHx = (hE - elev) * invStepX;
        const dHz = (hS - elev) * invStepZ;
        const slopeMag = Math.hypot(dHx, dHz);
        const nx = -dHx * 2.5, ny = 1.0, nz = -dHz * 2.5;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        const shade = Math.max(0.64, Math.min(1.22, 0.58 + ((nx * sunX + ny * sunY + nz * sunZ) / nLen) * 0.68));

        let cDark = 1.0;
        const rem = ((elev % contourStep) + contourStep) % contourStep;
        const distToLine = Math.min(rem, contourStep - rem);
        const lineHalfW = Math.max(0.55, slopeMag * stepX * 0.72);
        if (distToLine < lineHalfW && elev > seaL + 3.0) {
          const isMajor = (Math.round(elev / contourStep) % 4 === 0);
          cDark = 1.0 - (1.0 - distToLine / lineHalfW) * (isMajor ? 0.26 : 0.13);
        }
        const mult = shade * cDark;
        data[o]     = Math.min(255, Math.round(rBuf[idxP] * mult));
        data[o + 1] = Math.min(255, Math.round(gBuf[idxP] * mult));
        data[o + 2] = Math.min(255, Math.round(bBuf[idxP] * mult));
        data[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  _ensureBiomeCache() {
    if (this.biomeCanvas) return;
    // Fast 440x440 single-pass topographic atlas (~20ms once — silky smooth!)
    const size = 440;
    const cv = document.createElement("canvas");
    cv.width = size; cv.height = size;
    this._renderTerrainToCanvas(cv, -KK.HALF_WORLD, KK.HALF_WORLD, -KK.HALF_WORLD, KK.HALF_WORLD, 60);
    this.biomeCanvas = cv;
  }

  _scheduleDetailTile() {
    if (this._detailTimer) clearTimeout(this._detailTimer);
    if (this.zoom < 3.0 || !this.layers.biomes) return;
    this._detailTimer = setTimeout(() => {
      if (this.ui.activeModal !== "map" || this.dragging || this.zoom < 3.0) return;
      const W = this._cssW || 780, H = this._cssH || 500;
      const spanX = KK.WORLD_SIZE / this.zoom;
      const spanZ = spanX * (H / W);
      const minX = this.panX - spanX * 0.56, maxX = this.panX + spanX * 0.56;
      const minZ = this.panZ - spanZ * 0.56, maxZ = this.panZ + spanZ * 0.56;
      // Fast 260x165 detail tile (~6ms single-pass!) smoothly upscaled for crisp zoomed relief!
      const tw = 260;
      const th = Math.max(140, Math.round(tw * (H / W)));
      const cv = (this.detailTile && this.detailTile.cv) ? this.detailTile.cv : document.createElement("canvas");
      if (cv.width !== tw || cv.height !== th) { cv.width = tw; cv.height = th; }
      const cStep = this.zoom > 12 ? 15 : (this.zoom > 6 ? 25 : 40);
      this._renderTerrainToCanvas(cv, minX, maxX, minZ, maxZ, cStep);
      this.detailTile = { cv, minX, maxX, minZ, maxZ, zoom: this.zoom };
      this.render();
    }, 240);
  }

  _syncCanvasResolution(cv) {
    const rect = cv.getBoundingClientRect();
    const cssW = Math.max(320, Math.round(rect.width || 780));
    const cssH = Math.max(240, Math.round(rect.height || 500));
    const dpr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1));
    const needW = Math.round(cssW * dpr);
    const needH = Math.round(cssH * dpr);
    if (cv.width !== needW || cv.height !== needH) {
      cv.width = needW;
      cv.height = needH;
    }
    this._cssW = cssW;
    this._cssH = cssH;
    this._dpr = dpr;
    return { W: cssW, H: cssH, dpr };
  }

  _roundRect(ctx, x, y, w, h, r = 4) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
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
      const W = rect.width || this._cssW || 780;
      const H = rect.height || this._cssH || 500;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const [wxBefore, wzBefore] = this._toWorld(mx, my, W, H);

      const factor = e.deltaY < 0 ? 1.28 : (1 / 1.28);
      this.zoom = Math.max(0.75, Math.min(38.0, this.zoom * factor));

      const spanX = KK.WORLD_SIZE / this.zoom;
      const spanZ = spanX * (H / W);
      this.panX = wxBefore - (mx / W - 0.5) * spanX;
      this.panZ = wzBefore - (my / H - 0.5) * spanZ;
      this._clampPan();
      this.render();
      this._scheduleDetailTile();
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
      const W = rect.width || this._cssW || 780;
      const H = rect.height || this._cssH || 500;
      if (this.dragging) {
        const dxCss = e.clientX - this.lastMouseX;
        const dyCss = e.clientY - this.lastMouseY;
        if (Math.hypot(dxCss, dyCss) > 2) this.dragMoved = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;

        const spanX = KK.WORLD_SIZE / this.zoom;
        const spanZ = spanX * (H / W);
        this.panX -= (dxCss / W) * spanX;
        this.panZ -= (dyCss / H) * spanZ;
        this._clampPan();
        this.render();
        return;
      }

      if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const [wx, wz] = this._toWorld(mx, my, W, H);
        this.hoverWorldX = wx; this.hoverWorldZ = wz;
        this._updateHoverItem(mx, my);
        this.render();
      }
    });

    window.addEventListener("mouseup", () => {
      if (this.dragging) {
        this.dragging = false;
        cv.style.cursor = "grab";
        this._scheduleDetailTile();
      }
    });

    const setPinAtEvent = (e) => {
      e.preventDefault();
      const rect = cv.getBoundingClientRect();
      const W = rect.width || this._cssW || 780;
      const H = rect.height || this._cssH || 500;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      this._updateHoverItem(mx, my);
      if (this.hoverItem) {
        this.game.setWaypoint(this.hoverItem.x, this.hoverItem.z, this.hoverItem.name, this.hoverItem.isPatrol ? this.hoverItem.mechaId : null);
      } else {
        const [wx, wz] = this._toWorld(mx, my, W, H);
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
    if (q("btn-map-fit")) q("btn-map-fit").onclick = () => { this.panX = 0; this.panZ = 0; this.zoom = 1.05; this.detailTile = null; this.render(); };
    if (q("btn-map-clear-wp")) q("btn-map-clear-wp").onclick = () => { this.game.waypoint = null; this.ui.toast("GPS Waypoint cleared."); this.render(); };
    if (q("btn-map-zoom-in")) q("btn-map-zoom-in").onclick = () => { this.zoom = Math.min(38, this.zoom * 1.45); this.render(); this._scheduleDetailTile(); };
    if (q("btn-map-zoom-out")) q("btn-map-zoom-out").onclick = () => { this.zoom = Math.max(0.75, this.zoom / 1.45); this.render(); this._scheduleDetailTile(); };
    if (q("map-search-input")) {
      q("map-search-input").addEventListener("input", (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        this.renderSidebar();
      });
    }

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
    this._ensureBiomeCache();
    const lp = this.game._getLiveListenerPos ? this.game._getLiveListenerPos() : this.game.vehicle.pos;
    this.panX = lp.x;
    this.panZ = lp.z;
    if (this.zoom < 1.2) this.zoom = 2.4;
    this.renderSidebar();
    this.render();
    this._scheduleDetailTile();
    // v21.2 Lightweight 4Hz live map refresh while [M] is open (zero lag!)
    if (this._liveMapInterval) clearInterval(this._liveMapInterval);
    this._liveMapInterval = setInterval(() => {
      if (this.ui.activeModal !== "map") {
        clearInterval(this._liveMapInterval);
        this._liveMapInterval = null;
        return;
      }
      if (!this.dragging) this.render();
    }, 250);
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
    this._scheduleDetailTile();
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
          name: isZolotoyMetro ? "Zolotoy City Metropolis (828m Burj Mahiba)" : tw.name,
          sub: isZolotoyMetro
            ? "Dense 400% Expanded Megacity • 828m Burj Mahiba, Mahiba Mall, Curved Ring Hwy & Articulated Tram"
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
      if (KK.CLARKSON_FARM) {
        list.push({ type: "zone", priority: 95, x: KK.CLARKSON_FARM.x, z: KK.CLARKSON_FARM.z, name: "Clarkson's Farm (Safe)", sub: "Free Repairs & Lambo Tractor — Mind the Sheep!", color: "#80ed99", icon: "🐑", r: KK.CLARKSON_FARM.radius });
      }
      if (KK.JAMES_MAY_BAR) {
        list.push({ type: "zone", priority: 92, x: KK.JAMES_MAY_BAR.x, z: KK.JAMES_MAY_BAR.z, name: "James May's Pub", sub: "Beer Deliveries & Dacia Sandero", color: "#ffb703", icon: "🍺", pinX: KK.JAMES_MAY_BAR.dockX, pinZ: KK.JAMES_MAY_BAR.dockZ });
      }
      if (KK.HAMMOND_MESA) {
        list.push({ type: "zone", priority: 94, x: KK.HAMMOND_MESA.x, z: KK.HAMMOND_MESA.z, name: "Hammond's Mesa (Safe)", sub: "Sandwyrm-Safe Rock Plateau • BTR-80 KPVT Rearm & Oliver!", color: "#f4a261", icon: "🏜", r: KK.HAMMOND_MESA.radius });
      }
      for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
        list.push({
          type: "tarmac", priority: 104,
          x: tz.cx, z: tz.cz,
          name: "Krasny-Ring GP Circuit",
          sub: tz.desc || "5.6 km High-Grip Grand Prix Circuit • Pit Garages, Grandstands & Floodlights",
          color: "#00f5ff", icon: "🏁", zone: tz
        });
      }
      if (this.game.world && this.game.world.gpGaragePos) {
        const gpG = this.game.world.gpGaragePos;
        list.push({
          type: "gp_garage", priority: 103,
          x: gpG.x, z: gpG.z,
          name: "GP Paddock Garage & Wash",
          sub: "Zolotoy GP Circuit Pit Lane • Swap, Tune, Repair & Pressure-Wash Cars On-Site",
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
        const aliveCnt = (fort && fort.getAliveDefenseCount) ? fort.getAliveDefenseCount() : 15;
        const rStr = (fort && fort.getRebuildTimeString) ? fort.getRebuildTimeString() : "15:00";
        const subTxt = aliveCnt > 0
          ? `Rogue AI Citadel • ${aliveCnt}/15 Defenses Online (3 SAM • 7 AA • 5 Coastal • Patrol Drones) • $5,000,000 Gold Vault!`
          : (fort && fort.goldClaimed
            ? `VAULT EXTRACTED! Bastion-140 AI defenses & $5M vault rebuild in ${rStr}`
            : `ALL DEFENSES DESTROYED! Land at Central Vault for $5,000,000 Gold (Rebuilds in ${rStr})`);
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
    // v18.1.2 3 Colossal Zolotoy Savanna Stahlhelm Mechas (2 Dormant Statues + 1 Live Patrol EINHEIT-03!)
    if ((this.layers.zones || this.layers.landmarks) && this.game.savannaMechas && Array.isArray(this.game.savannaMechas.mechas)) {
      for (const m of this.game.savannaMechas.mechas) {
        if (m.isPatrol) {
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
      list.push({ type: "friend", priority: 110, x: rp.gx, z: rp.gz, name: rp.callsign, sub: `LAN Driver • ${(KK.VEHICLES[rp.vehicleId] || {}).name || rp.vehicleId}`, color: "#ffd166", icon: "👤" });
    }
    return list;
  }

  _updateHoverItem(mx, my) {
    const cv = this._getCanvas(); if (!cv) return;
    const W = this._cssW || cv.width, H = this._cssH || cv.height;
    let best = null, bestD = 16;
    for (const item of this._pois) {
      const [px, py] = this._toPx(item.x, item.z, W, H);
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
      const focusZ = it.type === "megabridge" ? 3.2 : (it.type === "airstrip" ? 8.5 : (it.type === "mecha_patrol" || it.type === "mecha_dormant" ? 6.5 : (it.type === "gp_garage" ? 12 : (it.type === "town" ? 8 : 11))));
      const prefix = (it.type === "megabridge" || it.type === "tarmac" || it.type === "gp_garage" || it.type === "mecha_patrol" || it.type === "mecha_dormant" || it.icon === "🏙") ? (it.icon + " ") : "";
      const rowClick = (it.type === "mecha_patrol" || it.type === "mecha_dormant")
        ? `window.__GAME__.ui.mapCtrl.focusLiveMecha('${it.mechaId}')`
        : `window.__GAME__.ui.mapCtrl.focusOn(${it.x}, ${it.z}, ${focusZ})`;
      const gpsClick = (it.type === "mecha_patrol" || it.type === "mecha_dormant")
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
    const { W, H, dpr } = this._syncCanvasResolution(cv);
    const ctx = cv.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const spanX = KK.WORLD_SIZE / this.zoom;
    const spanZ = spanX * (H / W);

    // Deep maritime chart ocean backdrop
    ctx.fillStyle = "#0a1c2d";
    ctx.fillRect(0, 0, W, H);
    if (this.layers.biomes && this.biomeCanvas) {
      const [x0, y0] = this._toPx(-KK.HALF_WORLD, -KK.HALF_WORLD, W, H);
      const [x1, y1] = this._toPx( KK.HALF_WORLD,  KK.HALF_WORLD, W, H);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(this.biomeCanvas, x0, y0, x1 - x0, y1 - y0);
      // Composite crisp zoomed HD viewport terrain tile on top when zoomed in!
      if (this.zoom >= 2.0 && this.detailTile && this.detailTile.cv) {
        const dt = this.detailTile;
        const [dx0, dy0] = this._toPx(dt.minX, dt.minZ, W, H);
        const [dx1, dy1] = this._toPx(dt.maxX, dt.maxZ, W, H);
        ctx.drawImage(dt.cv, dx0, dy0, dx1 - dx0, dy1 - dy0);
      }
    }

    // Professional NATO/UTM Geographic Coordinate Grid (adaptive 1km / 2km / 5km / 10km / 20km!)
    const gridStep = this.zoom > 16 ? 1000 : (this.zoom > 7 ? 2000 : (this.zoom > 3 ? 5000 : (this.zoom > 1.4 ? 10000 : 20000)));
    ctx.strokeStyle = "rgba(186, 224, 255, 0.11)";
    ctx.lineWidth = 0.85;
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

    // Subtle Cartographic Island & Sea Region Watermarks (visible at medium/overview zoom!)
    if (this.zoom < 6.5 && KK.ISLANDS) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.font = "italic 600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "rgba(170, 218, 245, 0.28)";
      const [nsX, nsY] = this._toPx(0, -56000, W, H);
      if (nsX > 0 && nsX < W && nsY > 0 && nsY < H) ctx.fillText("N O R T H E R N   A R C T I C   S E A", nsX, nsY);
      const [ssX, ssY] = this._toPx(0, 62000, W, H);
      if (ssX > 0 && ssX < W && ssY > 0 && ssY < H) ctx.fillText("S O U T H E R N   A R C H I P E L A G O", ssX, ssY);

      ctx.font = "700 10.5px 'Segoe UI', system-ui, sans-serif";
      for (const isl of KK.ISLANDS) {
        if (isl.id >= 6 && this.zoom < 1.8) continue;
        const [ix, iy] = this._toPx(isl.cx, isl.cz - (isl.rz * 0.12), W, H);
        if (ix < -40 || ix > W + 40 || iy < -20 || iy > H + 20) continue;
        ctx.fillStyle = "rgba(6, 12, 20, 0.55)";
        ctx.fillText(isl.name.toUpperCase(), ix + 1, iy + 1);
        ctx.fillStyle = isl.isFortress ? "rgba(255, 92, 118, 0.72)" : "rgba(232, 244, 255, 0.52)";
        ctx.fillText(isl.name.toUpperCase(), ix, iy);
      }
      ctx.restore();
    }

    // Multi-Layered Crisp Rivers (Dark shoreline bank + vibrant azure water channel!)
    if (this.game.world.riverSegments && this.game.world.riverSegments.length > 0) {
      const rw = Math.max(2.0, Math.min(9.5, this.zoom * 1.35));
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      for (const rs of this.game.world.riverSegments) {
        const [x0, y0] = this._toPx(rs.x0, rs.z0, W, H), [x1, y1] = this._toPx(rs.x1, rs.z1, W, H);
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      }
      ctx.strokeStyle = "rgba(8, 42, 68, 0.78)"; ctx.lineWidth = rw + 2.2; ctx.stroke();
      ctx.strokeStyle = "#2fa8dc"; ctx.lineWidth = rw; ctx.stroke();
    }
    for (const rv of KK.RIVERS) {
      const [rx, ry] = this._toPx(rv.x, rv.z, W, H);
      const rad = Math.max(3.5, (rv.rx / spanX) * W);
      ctx.fillStyle = "rgba(38, 160, 218, 0.58)";
      ctx.beginPath(); ctx.arc(rx, ry, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(130, 220, 250, 0.45)"; ctx.lineWidth = 1.0; ctx.stroke();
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
      if (KK.CLARKSON_FARM) {
        const cf = KK.CLARKSON_FARM, [cx, cy] = this._toPx(cf.x, cf.z, W, H);
        const rPx = Math.max(6, (cf.radius / spanX) * W);
        ctx.fillStyle = "rgba(82, 220, 130, 0.25)"; ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#80ed99"; ctx.lineWidth = 2; ctx.stroke();
      }
      if (KK.HAMMOND_MESA) {
        const hm = KK.HAMMOND_MESA, [hx, hy] = this._toPx(hm.x, hm.z, W, H);
        const rPx = Math.max(6, (hm.radius / spanX) * W);
        ctx.fillStyle = "rgba(244, 162, 97, 0.26)"; ctx.beginPath(); ctx.arc(hx, hy, rPx, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#f4a261"; ctx.lineWidth = 2; ctx.stroke();
      }
      for (const tz of (KK.SMOOTH_TARMAC_ZONES || [])) {
        if (tz.waypoints && tz.waypoints.length >= 3) {
          const cyaw = Math.cos(tz.yaw || 0), syaw = Math.sin(tz.yaw || 0);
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

    // v18.1.2 Draw EINHEIT-03 dashed amber coastal patrol loop around Zolotoy Savanna!
    if ((this.layers.zones || this.layers.landmarks) && this.game.savannaMechas && Array.isArray(this.game.savannaMechas.mechas)) {
      const patrolM = this.game.savannaMechas.mechas.find((m) => m.isPatrol && m.patrolWaypoints && m.patrolWaypoints.length >= 3);
      if (patrolM) {
        ctx.save();
        ctx.beginPath();
        for (let wi = 0; wi < patrolM.patrolWaypoints.length; wi++) {
          const [wx, wz] = patrolM.patrolWaypoints[wi];
          const [ppx, ppy] = this._toPx(wx, wz, W, H);
          if (wi === 0) ctx.moveTo(ppx, ppy); else ctx.lineTo(ppx, ppy);
        }
        ctx.closePath();
        ctx.strokeStyle = "rgba(255, 166, 26, 0.42)";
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

      const showLabel = isHov || item.type === "town" || item.type === "friend" || item.type === "airstrip"
        || (item.type === "mecha_patrol" && this.zoom >= 1.05)
        || (item.type === "mecha_dormant" && this.zoom >= 1.45)
        || (item.type === "gp_garage" && this.zoom >= 1.8)
        || (item.type === "tarmac" && this.zoom >= 1.4)
        || (item.type === "zone" && this.zoom >= 1.8)
        || (item.type === "landmark" && this.zoom >= 2.2)
        || ((item.type === "bridge" || item.type === "ford") && this.zoom >= 4.2);

      if (showLabel) {
        ctx.font = (item.type === "town" || item.type === "friend" || isHov)
          ? "600 11px 'Segoe UI', system-ui, sans-serif"
          : "600 10px 'Segoe UI', system-ui, sans-serif";
        const tw = ctx.measureText(item.name).width;
        const lx = px + 9, ly = py - 7;
        if (isHov || canPlaceLabel(lx, ly, tw + 10, 16)) {
          ctx.fillStyle = isHov ? "rgba(12, 22, 34, 0.94)" : "rgba(8, 15, 24, 0.82)";
          this._roundRect(ctx, lx - 3, ly - 1, tw + 9, 16, 4);
          ctx.fill();
          ctx.strokeStyle = isHov ? item.color : "rgba(148, 185, 215, 0.28)";
          ctx.lineWidth = isHov ? 1.3 : 0.8;
          ctx.stroke();
          ctx.fillStyle = item.type === "town" ? "#f1f7ff" : item.color;
          ctx.fillText(item.name, lx + 1.5, ly + 10.5);
        }
      }
    }

    const apMap = this.game.planes && this.game.planes.activePlane;
    const abMap = this.game.boats && this.game.boats.activeBoat;
    const curPx = apMap ? apMap.gx : (abMap ? abMap.gx : this.game.vehicle.pos.x);
    const curPz = apMap ? apMap.gz : (abMap ? abMap.gz : this.game.vehicle.pos.z);
    const [vx, vy] = this._toPx(curPx, curPz, W, H);
    if (this.game.waypoint) {
      const [wx, wy] = this._toPx(this.game.waypoint.x, this.game.waypoint.z, W, H);
      ctx.strokeStyle = "rgba(0, 245, 212, 0.55)"; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(wx, wy); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#00f5d4"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(wx, wy, 9.5, 0, Math.PI * 2); ctx.stroke();
    }

    let headAng = 0;
    if (apMap) headAng = apMap.yaw || 0;
    else if (abMap) headAng = abMap.yaw || 0;
    else if (this.game.onFoot) headAng = (this.game.playerFoot && this.game.playerFoot.yaw) || 0;
    else {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.game.vehicle.quat);
      headAng = Math.atan2(fwd.x, fwd.z);
    }
    ctx.save();
    ctx.translate(vx, vy);
    ctx.rotate(-headAng + Math.PI);
    ctx.fillStyle = "#ff3b5c"; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6.5, 7); ctx.lineTo(0, 3.5); ctx.lineTo(-6.5, 7); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();

    // v20.0 GTA-V POLICE PATROLS & ROADBLOCKS ON 100KM MAP (Local + MP-Synced Remote Patrols!)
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
      const dKm = (Math.hypot(hi.x - curPx, hi.z - curPz) / 1000).toFixed(2);
      const line1 = `${hi.name}  •  ${dKm} km`;
      const line2 = (hi.sub || "").slice(0, 62);
      ctx.font = "700 11.5px 'Segoe UI', system-ui, sans-serif";
      const w1 = ctx.measureText(line1).width;
      ctx.font = "500 10px 'Segoe UI', system-ui, sans-serif";
      const w2 = ctx.measureText(line2).width;
      const boxW = Math.max(w1, w2) + 22;
      const bx = Math.min(W - boxW - 10, Math.max(10, hx + 14));
      const by = Math.max(24, hy - 48);
      ctx.fillStyle = "rgba(8, 15, 25, 0.94)";
      this._roundRect(ctx, bx, by, boxW, 40, 6);
      ctx.fill();
      ctx.strokeStyle = hi.color; ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = "700 11.5px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = hi.color; ctx.fillText(line1, bx + 10, by + 16);
      ctx.font = "500 10px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "#cbd5e1"; ctx.fillText(line2, bx + 10, by + 31);
    }

    // PROFESSIONAL CARTOGRAPHIC CHROME: Top/Left Coordinate Ruler Frame + Compass Rose + Metric Scale Bar!
    ctx.save();
    // Subtle dark-glass coordinate strips on top & left margins
    ctx.fillStyle = "rgba(6, 13, 22, 0.72)";
    ctx.fillRect(0, 0, W, 16);
    ctx.fillRect(0, 16, 36, H - 16);
    ctx.strokeStyle = "rgba(148, 197, 235, 0.22)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(36, 16); ctx.lineTo(W, 16); ctx.moveTo(36, 16); ctx.lineTo(36, H); ctx.stroke();

    ctx.fillStyle = "rgba(198, 226, 250, 0.78)";
    ctx.font = "600 9px monospace";
    ctx.textAlign = "center";
    for (let gx = minGx; gx <= maxGx; gx += gridStep) {
      const [px] = this._toPx(gx, 0, W, H);
      if (px < 46 || px > W - 26) continue;
      ctx.fillText(`${Math.round(gx / 1000)}E`, px, 11);
    }
    ctx.textAlign = "right";
    for (let gz = minGz; gz <= maxGz; gz += gridStep) {
      const [, py] = this._toPx(0, gz, W, H);
      if (py < 26 || py > H - 36) continue;
      ctx.fillText(`${Math.round(-gz / 1000)}N`, 33, py + 3);
    }

    // Crisp Vector Compass Rose (Top-Right corner, below floating buttons or neatly tucked at W - 40, 44)
    const crX = W - 36, crY = 44, crR = 19;
    ctx.fillStyle = "rgba(6, 14, 24, 0.78)";
    ctx.beginPath(); ctx.arc(crX, crY, crR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(148, 200, 240, 0.45)"; ctx.lineWidth = 1.2; ctx.stroke();
    // North red needle / South silver needle
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath(); ctx.moveTo(crX, crY - 12); ctx.lineTo(crX + 3.8, crY); ctx.lineTo(crX - 3.8, crY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath(); ctx.moveTo(crX, crY + 12); ctx.lineTo(crX + 3.8, crY); ctx.lineTo(crX - 3.8, crY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f8fafc"; ctx.font = "bold 8.5px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("N", crX, crY - 13);
    ctx.textAlign = "left";

    // Pro Alternating Metric Cartographic Scale Bar (Bottom-Left)
    const scaleKm = spanX > 60000 ? 20 : (spanX > 25000 ? 10 : (spanX > 10000 ? 5 : (spanX > 4000 ? 2 : (spanX > 1800 ? 1 : 0.5))));
    const scalePx = Math.max(48, Math.min(180, (scaleKm * 1000 / spanX) * W));
    const sbX = 44, sbY = H - 28;
    ctx.fillStyle = "rgba(6, 13, 22, 0.84)";
    this._roundRect(ctx, sbX - 6, sbY - 10, scalePx + 22, 26, 4);
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 197, 235, 0.35)"; ctx.lineWidth = 1; ctx.stroke();
    const segs = 4;
    for (let si = 0; si < segs; si++) {
      ctx.fillStyle = (si % 2 === 0) ? "#eef6ff" : "#1e293b";
      ctx.fillRect(sbX + (scalePx / segs) * si, sbY + 4, scalePx / segs, 5);
    }
    ctx.strokeStyle = "#eef6ff"; ctx.lineWidth = 0.9;
    ctx.strokeRect(sbX, sbY + 4, scalePx, 5);
    ctx.fillStyle = "#e2eef8"; ctx.font = "600 9.5px monospace";
    ctx.fillText("0", sbX - 2, sbY + 1);
    ctx.textAlign = "right";
    ctx.fillText(`${scaleKm} km`, sbX + scalePx + 10, sbY + 1);
    ctx.restore();

    const info = document.getElementById("gps-map-info");
    if (info) {
      const qx = this.hoverWorldX !== null ? this.hoverWorldX : this.panX;
      const qz = this.hoverWorldZ !== null ? this.hoverWorldZ : this.panZ;
      const bName = this.game.world.getBiomeName(qx, qz);
      const qElev = Math.round(this.game.world._computeNaturalGroundHeight(qx, qz));
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const elevTxt = qElev < seaL ? `SEA ${qElev - Math.round(seaL)}m` : `ELEV +${Math.max(0, qElev - Math.round(seaL))}m`;
      const coordTxt = this.hoverWorldX !== null ? `Cursor: (${(qx / 1000).toFixed(2)}E, ${(-qz / 1000).toFixed(2)}N)` : `Center: (${(qx / 1000).toFixed(2)}E, ${(-qz / 1000).toFixed(2)}N)`;
      info.innerHTML = `<b>Zoom:</b> ${this.zoom.toFixed(1)}x (${(spanX / 1000).toFixed(1)} km) &nbsp;|&nbsp; <b>${coordTxt}</b> &nbsp;|&nbsp; <b>${elevTxt}</b> &nbsp;|&nbsp; <b>Biome:</b> <span style="color:#80faff;">${bName}</span> &nbsp;|&nbsp; <span class="muted">Drag = Pan • Scroll = Zoom • Right-Click / Dbl-Click = GPS</span>`;
    }
  }
};
