// ============================================================================
// js/ui/ui_modals_hangar_harbor.js — Hangar Loadouts, Harbor, Contracts & Map Modals
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.UIManager.prototype, {
  openHangarLoadout(planeId) {
    if (!KK.PlaneHardpoints || !KK.PlaneHardpoints.hasHardpoints(planeId)) return;
    this.hangarLoadoutPlaneId = planeId;
    const cfg = KK.PlaneHardpoints.getConfig(planeId);
    this.hangarSelectedStation = (cfg && cfg.stations && cfg.stations[0]) ? cfg.stations[0].id : null;
    if (this.hangarMirrorMode === undefined) this.hangarMirrorMode = true;
    this.renderHangar();
  },

  setHangarStationStore(planeId, stationId, storeId) {
    const g = this.game;
    if (!KK.PlaneHardpoints || !KK.PlaneHardpoints.hasHardpoints(planeId)) return;
    const cfg = KK.PlaneHardpoints.getConfig(planeId);
    const map = KK.PlaneHardpoints.getSavedLoadout(g, planeId);
    const st = cfg.stations.find((s) => s.id === stationId);
    if (!st || !st.allowed.includes(storeId)) return;
    map[st.id] = storeId;
    if (this.hangarMirrorMode !== false && st.pair) {
      const pSt = cfg.stations.find((s) => s.id === st.pair);
      if (pSt && pSt.allowed.includes(storeId)) map[pSt.id] = storeId;
    }
    KK.PlaneHardpoints.setSavedLoadout(g, planeId, map);
    if (g.audio && g.audio.playThermalClick) g.audio.playThermalClick();
    this.renderHangar();
  },

  applyHangarPreset(planeId, presetId) {
    const g = this.game;
    if (!KK.PlaneHardpoints) return;
    KK.PlaneHardpoints.applyPreset(g, planeId, presetId);
    if (g.audio && g.audio.playWrench) g.audio.playWrench();
    this.renderHangar();
  },

  _renderHangarLoadout(el, planeId) {
    const g = this.game;
    const sp = KK.PLANES[planeId];
    const cfg = KK.PlaneHardpoints.getConfig(planeId);
    if (!sp || !cfg) { this.hangarLoadoutPlaneId = null; this.renderHangar(); return; }
    const map = KK.PlaneHardpoints.getSavedLoadout(g, planeId);
    const stats = KK.PlaneHardpoints.computeLoadoutStats(planeId, map);
    const mirrorOn = this.hangarMirrorMode !== false;
    const selId = this.hangarSelectedStation || cfg.stations[0].id;
    const selSt = cfg.stations.find((s) => s.id === selId) || cfg.stations[0];
    const selPairId = (mirrorOn && selSt && selSt.pair) ? selSt.pair : null;
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
    const owned = !!(g.ownedPlanes && g.ownedPlanes[planeId]) || (sp.devOnly && isDev);

    // Top-down SVG blueprint silhouettes by airframe shape
    const svgPaths = {
      stealth: `<path d="M50 8 L58 24 L92 58 L92 66 L60 56 L58 76 L72 86 L72 91 L54 84 L50 92 L46 84 L28 91 L28 86 L42 76 L40 56 L8 66 L8 58 L42 24 Z" fill="rgba(56,189,248,0.10)" stroke="rgba(125,211,252,0.55)" stroke-width="1.2"/>`,
      fighter: `<path d="M50 7 L56 26 L90 54 L90 62 L58 55 L58 78 L74 87 L74 92 L54 86 L50 90 L46 86 L26 92 L26 87 L42 78 L42 55 L10 62 L10 54 L44 26 Z" fill="rgba(56,189,248,0.10)" stroke="rgba(125,211,252,0.55)" stroke-width="1.2"/>`,
      attack:  `<path d="M50 10 L56 28 L94 46 L94 56 L57 54 L55 78 L69 86 L69 91 L52 86 L50 92 L48 86 L31 91 L31 86 L45 78 L43 54 L6 56 L6 46 L44 28 Z" fill="rgba(56,189,248,0.10)" stroke="rgba(125,211,252,0.55)" stroke-width="1.2"/>`,
      heli:    `<path d="M50 14 L57 26 L57 44 L86 46 L86 54 L57 56 L53 84 L62 88 L62 92 L50 90 L38 92 L38 88 L47 84 L43 56 L14 54 L14 46 L43 44 L43 26 Z" fill="rgba(56,189,248,0.10)" stroke="rgba(125,211,252,0.55)" stroke-width="1.2"/><circle cx="50" cy="46" r="24" fill="none" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3 3" stroke-width="0.9"/>`,
      heavy:   `<path d="M50 6 L57 20 L57 36 L96 50 L96 58 L57 52 L56 78 L76 86 L76 92 L54 87 L50 92 L46 87 L24 92 L24 86 L44 78 L43 52 L4 58 L4 50 L43 36 L43 20 Z" fill="rgba(56,189,248,0.10)" stroke="rgba(125,211,252,0.55)" stroke-width="1.2"/>`
    };
    const bayOverlay = stats.hasInternalBays
      ? `<rect x="36" y="34" width="28" height="34" rx="4" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" stroke-dasharray="3 2" stroke-width="1.1"/><text x="50" y="32" text-anchor="middle" fill="#22d3ee" font-size="3.6" font-weight="800" letter-spacing="0.5">INTERNAL BAY · 0 DRAG</text>`
      : "";

    const nodesHtml = cfg.stations.map((st) => {
      const sid = map[st.id] || "empty";
      const store = KK.PlaneHardpoints.STORES[sid] || KK.PlaneHardpoints.STORES.empty;
      const isSel = st.id === selId;
      const isPair = st.id === selPairId;
      const isLoaded = sid !== "empty";
      return `<button class="hp-node ${st.internal ? "internal" : "external"} ${isLoaded ? "loaded" : ""} ${isSel ? "selected" : ""} ${isPair ? "paired" : ""}"
        style="left:${st.ui[0]}%;top:${st.ui[1]}%;--hp-col:${store.color};"
        title="${st.label}: ${store.name}${st.internal ? " (Internal Bay — 0% Drag)" : ""}"
        onclick="window.__GAME__.ui.hangarSelectedStation='${st.id}'; window.__GAME__.ui.renderHangar();">
        <span class="hp-node-id">${st.id}${st.internal ? "·B" : ""}</span>
        <b class="hp-node-val">${store.badge}</b>
      </button>`;
    }).join("");

    const presetsHtml = Object.entries(cfg.presets || {}).map(([pid, pObj]) => {
      return `<button class="btn small ghost hp-preset-btn" onclick="window.__GAME__.ui.applyHangarPreset('${planeId}', '${pid}')">${pObj.name}</button>`;
    }).join("");

    const curStoreId = map[selSt.id] || "empty";
    const storePickerHtml = selSt.allowed.map((sid) => {
      const s = KK.PlaneHardpoints.STORES[sid];
      if (!s) return "";
      const active = sid === curStoreId;
      const dragVal = selSt.internal ? 0 : +(s.drag * (selSt.dragMult !== undefined ? selSt.dragMult : 1.0) * 100).toFixed(1);
      const dragTag = sid === "empty"
        ? `<span class="hp-drag-zero">0% DRAG</span>`
        : (selSt.internal
          ? `<span class="hp-drag-zero">🛡 0% DRAG (BAY)</span>`
          : `<span class="hp-drag-ext">+${dragVal}% DRAG</span>`);
      return `<button class="hp-store-opt ${active ? "active" : ""}" style="--hp-col:${s.color};"
        onclick="window.__GAME__.ui.setHangarStationStore('${planeId}', '${selSt.id}', '${sid}')">
        <div class="hp-store-top">
          <strong>${s.short}</strong>
          ${dragTag}
        </div>
        <div class="hp-store-sub">${s.name} ${s.massKg > 0 ? `• ${s.massKg} kg` : ""}</div>
      </button>`;
    }).join("");

    const dragPct = +(stats.externalDrag * 100).toFixed(1);
    const dragLabel = dragPct <= 0.01
      ? `<b style="color:#2de08b;">0.0% (${stats.internalLoaded > 0 ? "STEALTH CLEAN" : "CLEAN"})</b>`
      : `<b style="color:${dragPct > 12 ? "#ff5c77" : "#fbbf24"};">+${dragPct}% EXT DRAG</b>`;

    el.innerHTML = `
      <div class="cpm-service-bar" style="margin-bottom:10px;">
        <div class="cpm-service-left">
          <button class="btn small ghost" onclick="window.__GAME__.ui.hangarLoadoutPlaneId=null; window.__GAME__.ui.renderHangar();">← BACK TO HANGAR</button>
          <strong style="color:#38bdf8;">⚙ ${sp.name} — HARDPOINTS &amp; BAYS</strong>
        </div>
        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
          <button class="btn small ${mirrorOn ? "primary" : "ghost"}" onclick="window.__GAME__.ui.hangarMirrorMode=${!mirrorOn}; window.__GAME__.ui.renderHangar();" title="Automatically mirror left/right wing & bay changes">
            ${mirrorOn ? "⇄ MIRROR L↔R: ON" : "⇄ MIRROR L↔R: OFF"}
          </button>
          ${owned ? `<button class="btn accent small" onclick="window.__GAME__.ui.hangarLoadoutPlaneId=null; window.__GAME__.summonPlaneFromHangar('${planeId}', true)">✈ FLY WITH LOADOUT</button>` : ""}
        </div>
      </div>

      <div class="hp-presets-row">
        <span class="small muted" style="font-weight:700;letter-spacing:0.5px;">QUICK PRESETS:</span>
        ${presetsHtml}
      </div>

      <div class="hp-workspace">
        <div class="hp-blueprint-panel">
          <div class="hp-bp-head">
            <span>CLICK ANY PYLON OR BAY TO EQUIP</span>
            <span class="hp-legend"><i class="dot-bay"></i>Internal Bay (0 Drag) <i class="dot-ext"></i>External Pylon</span>
          </div>
          <div class="hp-blueprint-stage">
            <svg viewBox="0 0 100 100" class="hp-plane-svg" preserveAspectRatio="xMidYMid meet">
              ${svgPaths[cfg.shape] || svgPaths.fighter}
              ${bayOverlay}
            </svg>
            ${nodesHtml}
          </div>
        </div>

        <div class="hp-picker-panel">
          <div class="hp-picker-head">
            <div>
              <div class="hp-picker-title">${selSt.label}${selPairId ? " + Mirror Pair" : ""}</div>
              <div class="small muted">${selSt.internal ? "🛡 Internal Weapons Bay — Zero parasitic drag penalty!" : (selSt.dragMult < 0.8 ? "⚡ Conformal CFT Rack — Low-drag semi-recessed mount" : "⚡ External Underwing Pylon — Adds aerodynamic drag when loaded")}</div>
            </div>
            <span class="cpm-pill" style="color:${selSt.internal ? "#22d3ee" : "#fbbf24"};">${selSt.id}</span>
          </div>
          <div class="hp-store-list">${storePickerHtml}</div>
        </div>
      </div>

      <div class="hp-telemetry-bar">
        <div class="hp-tel-item"><span>AAM</span><b style="color:#38bdf8;">${stats.ammoAAM}</b></div>
        <div class="hp-tel-item"><span>AGM</span><b style="color:#f97316;">${stats.ammoAGM}</b></div>
        <div class="hp-tel-item"><span>BOMBS</span><b style="color:#eab308;">${stats.ammoBombs}</b></div>
        <div class="hp-tel-item"><span>ROCKETS</span><b style="color:#ef4444;">${stats.ammoRockets}</b></div>
        ${stats.fuelBonus > 0 ? `<div class="hp-tel-item"><span>DROP TANKS</span><b style="color:#2de08b;">+${stats.fuelBonus}L</b></div>` : ""}
        <div class="hp-tel-item"><span>PAYLOAD</span><b>${stats.massKg.toLocaleString()} kg</b></div>
        <div class="hp-tel-item"><span>DRAG PENALTY</span>${dragLabel}</div>
      </div>`;
  },

  renderHangar() {
    const el = document.getElementById("hangar-content");
    if (!el) return;
    if (this.hangarLoadoutPlaneId && KK.PlaneHardpoints && KK.PlaneHardpoints.hasHardpoints(this.hangarLoadoutPlaneId)) {
      this._renderHangarLoadout(el, this.hangarLoadoutPlaneId);
      return;
    }
    const g = this.game;
    const stripObj = g.activeHangarStrip;
    const strip = stripObj ? stripObj.strip : (KK.AIRSTRIPS && KK.AIRSTRIPS[0]);
    const discMult = (g.progression && g.progression.getCostDiscountMult) ? g.progression.getCostDiscountMult() : 1.0;
    const curSmoke = (g.planes && g.planes.smokeColorId) || "cyan";
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());

    if (!this.hangarTab) this.hangarTab = "brands";
    if (!this.hangarClassFilter) this.hangarClassFilter = "all";
    if (!this.hangarSort) this.hangarSort = "name_asc";
    const hSearch = (this.hangarSearch || "").trim().toLowerCase();
    const planeMfrs = KK.PLANE_MANUFACTURERS || {};

    const smokeSwatches = (KK.SMOKE_COLORS || []).map((c) => `
      <button class="smoke-swatch ${curSmoke === c.id ? "active" : ""}" style="background:${c.hex};color:${c.hex};"
        title="Aerobatic Smoke: ${c.name}" onclick="window.__GAME__.setPlaneSmokeColor('${c.id}')"></button>`).join("");

    const classifyPlane = (sp) => {
      if (sp.isHelicopter) return "heli";
      if (sp.military) return "combat";
      if (sp.cargoTransport) return "cargo";
      return "civil";
    };

    const allPids = (KK.PLANE_ORDER || []).filter((pid) => {
      const sp = KK.PLANES[pid];
      return sp && (!sp.devOnly || isDev);
    });
    const ownedCount = allPids.filter((pid) => !!(g.ownedPlanes && g.ownedPlanes[pid]) || (KK.PLANES[pid].devOnly && isDev)).length;

    const hTab = this.hangarTab;
    const isPlaneBrandView = !!(hTab && hTab !== "all" && hTab !== "owned" && hTab !== "brands" && planeMfrs[hTab]);

    let bodyHtml = "";
    if (hTab === "brands") {
      const sortedPlaneMfrs = Object.keys(planeMfrs).sort((a, b) =>
        (planeMfrs[a].name || a).localeCompare(planeMfrs[b].name || b)
      );
      bodyHtml = `<div class="brand-dealer-grid">`;
      for (const bid of sortedPlaneMfrs) {
        const m = planeMfrs[bid];
        if (m.devOnly && !isDev) continue;
        const models = allPids.filter((pid) => KK.PLANES[pid] && KK.PLANES[pid].brand === bid);
        if (models.length === 0) continue;
        const ownedCnt = models.filter((pid) => !!(g.ownedPlanes && g.ownedPlanes[pid]) || (KK.PLANES[pid].devOnly && isDev)).length;
        bodyHtml += `
          <div class="brand-dealer-card" style="border-color:${m.color}66;" onclick="window.__GAME__.ui.hangarTab='${bid}'; window.__GAME__.ui.renderHangar();">
            <div class="brand-logo-wrap">${m.logoSvg}</div>
            <div class="brand-dealer-name">${m.name}</div>
            <div class="small muted">${m.country} • ${models.length} aircraft</div>
            ${ownedCnt > 0 ? `<span class="tag-ok" style="margin-top:4px;">${ownedCnt} OWNED</span>` : ""}
          </div>`;
      }
      bodyHtml += `</div>`;
    } else {
      let filtered = allPids.filter((pid) => {
        const sp = KK.PLANES[pid];
        const isOwned = !!(g.ownedPlanes && g.ownedPlanes[pid]) || (sp.devOnly && isDev);
        if (hTab === "owned" && !isOwned) return false;
        if (isPlaneBrandView && sp.brand !== hTab) return false;
        if (this.hangarClassFilter !== "all" && classifyPlane(sp) !== this.hangarClassFilter) return false;
        if (hSearch && !`${sp.name} ${sp.role || ""} ${sp.desc || ""} ${sp.brand || ""}`.toLowerCase().includes(hSearch)) return false;
        return true;
      });

      filtered.sort((a, b) => {
        const pa = KK.PLANES[a], pb = KK.PLANES[b];
        if (this.hangarSort === "price_desc") return (pb.price || 0) - (pa.price || 0);
        if (this.hangarSort === "speed_desc") return (pb.maxKmh || 0) - (pa.maxKmh || 0);
        if (this.hangarSort === "name_asc") return (pa.name || "").localeCompare(pb.name || "");
        return (pa.price || 0) - (pb.price || 0);
      });

      const cardsHtml = filtered.map((pid) => {
        const sp = KK.PLANES[pid];
        const mfr = sp.brand ? planeMfrs[sp.brand] : null;
        const owned = !!(g.ownedPlanes && g.ownedPlanes[pid]) || (sp.devOnly && isDev);
        const effPrice = sp.devOnly ? 0 : Math.round(sp.price * discMult);
        const spawned = g.planes && g.planes.spawnedPlanes.find((p) => p.id === pid);
        const spdPct = Math.min(100, Math.round(((sp.maxKmh || 300) / 2400) * 100));
        const hasHp = !!(KK.PlaneHardpoints && KK.PlaneHardpoints.hasHardpoints(pid));
        const hpStats = hasHp ? KK.PlaneHardpoints.computeLoadoutStats(pid, KK.PlaneHardpoints.getSavedLoadout(g, pid)) : null;
        const fuelCap = (sp.fuelCapacity || 2000) + (hpStats ? hpStats.fuelBonus : 0);
        const fuelPct = Math.min(100, Math.round((fuelCap / 12000) * 100));
        const armCnt = hpStats
          ? (hpStats.ammoAAM + hpStats.ammoAGM + hpStats.ammoBombs + hpStats.ammoRockets)
          : ((sp.ammoAAM || 0) + (sp.ammoAGM || 0) + (sp.ammoBombs || 0) + (sp.ammoRockets || 0));
        const armPct = sp.military ? Math.min(100, Math.max(15, Math.round((armCnt / 60) * 100))) : Math.min(100, Math.round((((sp.passengerSeats || 0) + 1) / 12) * 100));
        const featTag = sp.vtol ? "VTOL" : (sp.amphibious ? "AMPHIB" : (sp.slingTransport ? "SLING" : (sp.cargoTransport ? "AIRLIFT" : (sp.isHelicopter ? "ROTOR" : "FIXED"))));
        const hpTag = hpStats
          ? (hpStats.hasInternalBays && hpStats.externalDrag <= 0.001
            ? `• <span style="color:#22d3ee;">BAY 0% DRAG</span>`
            : `• ${hpStats.totalStations} PYLONS`)
          : (sp.military ? `• ${sp.cannonName ? sp.cannonName.split(" ")[0] : "ARMED"}` : `• ${(sp.passengerSeats || 0) + 1}P`);
        return `<div class="cpm-veh-card ${spawned ? "selected" : ""}" title="${(sp.desc || "").replace(/"/g, "&quot;")}">
          <div class="cpm-veh-top">
            <div class="cpm-veh-title">
              ${mfr ? `<span class="mini-brand-logo">${mfr.logoSvg}</span>` : ""}
              <strong>${sp.name}</strong>
            </div>
            ${spawned ? `<span class="tag-ok" style="font-size:10px;">ON TARMAC</span>` : (owned ? `<span class="cpm-pill" style="color:#2de08b;">OWNED</span>` : `<span class="cpm-pill" style="color:#ffd166;">$${effPrice.toLocaleString()}</span>`)}
          </div>
          <div class="cpm-veh-sub">${sp.role || "Aircraft"} ${sp.military ? "• COMBAT" : "• CIVIL"}</div>
          ${KK.SilhouetteCache ? KK.SilhouetteCache.renderTag("plane", pid, sp.name) : ""}
          <div class="cpm-spec-bars">
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>MAX</span><b>${sp.maxKmh} km/h</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, spdPct)}%;background:#38bdf8;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>FUEL</span><b>${fuelCap}L</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, fuelPct)}%;background:#2de08b;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>${sp.military ? "ORD" : "SEATS"}</span><b>${sp.military ? (armCnt + " rds") : ((sp.passengerSeats || 0) + 1)}</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, armPct)}%;background:${sp.military ? "#ff5c77" : "#a78bfa"};"></div></div>
            </div>
          </div>
          <div class="cpm-veh-foot">
            <div class="cpm-veh-tags">
              <span>${featTag}</span>
              <span>${hpTag}</span>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
              ${owned
                ? `<button class="btn primary small" onclick="window.__GAME__.summonPlaneFromHangar('${pid}', true)">FLY</button>
                   ${hasHp ? `<button class="btn small" style="border-color:rgba(56,189,248,0.5);color:#7dd3fc;" onclick="window.__GAME__.ui.openHangarLoadout('${pid}')">⚙ LOADOUT</button>` : ""}
                   <button class="btn small" onclick="window.__GAME__.summonPlaneFromHangar('${pid}', false)">ROLL OUT</button>
                   ${sp.cargoTransport ? `<button class="btn accent small" onclick="window.__GAME__.mountCurrentCarOnPlane('${pid}')">${sp.slingTransport ? "SLING" : "LOAD"}</button>` : ""}
                   ${spawned ? `<button class="btn accent small" onclick="window.__GAME__.planes.rearmAndRepair(window.__GAME__.planes.spawnedPlanes.find(x=>x.id==='${pid}'), window.__GAME__.ui, window.__GAME__.audio)">REARM</button>` : ""}`
                : `<button class="btn accent small" onclick="window.__GAME__.buyPlane('${pid}')">BUY</button>`}
            </div>
          </div>
        </div>`;
      }).join("");

      const chips = [
        ["all", "ALL"], ["combat", "FIGHTER / CAS"], ["heli", "HELICOPTER"], ["cargo", "CARGO"], ["civil", "CIVIL / PROP"]
      ].map(([id, lbl]) => `<button class="btn small ${this.hangarClassFilter === id ? "primary" : "ghost"}" onclick="window.__GAME__.ui.hangarClassFilter='${id}'; window.__GAME__.ui.renderHangar();">${lbl}</button>`).join("");

      bodyHtml = `
        <div class="unified-filter-bar">
          <input id="hangar-search-input" type="text" class="admin-search" style="max-width:220px;" placeholder="Search aircraft..." value="${(this.hangarSearch || "").replace(/"/g, "&quot;")}" oninput="const p=this.selectionStart; window.__GAME__.ui.hangarSearch=this.value; window.__GAME__.ui.renderHangar(); const el=document.getElementById('hangar-search-input'); if(el){el.focus(); const pos=p!=null?p:el.value.length; el.setSelectionRange(pos, pos);}" />
          <div class="unified-chip-row">${chips}</div>
          <select class="admin-select" style="margin-left:auto;" onchange="window.__GAME__.ui.hangarSort=this.value; window.__GAME__.ui.renderHangar();">
            <option value="name_asc" ${this.hangarSort === "name_asc" ? "selected" : ""}>Name A–Z</option>
            <option value="price_asc" ${this.hangarSort === "price_asc" ? "selected" : ""}>Price ↑</option>
            <option value="price_desc" ${this.hangarSort === "price_desc" ? "selected" : ""}>Price ↓</option>
            <option value="speed_desc" ${this.hangarSort === "speed_desc" ? "selected" : ""}>Speed ↓</option>
          </select>
        </div>
        <div class="fleet-grid">${cardsHtml || `<div class="small muted" style="padding:18px;">No aircraft match the current filter.</div>`}</div>`;
    }

    el.innerHTML = `
      <div class="cpm-service-bar" style="margin-bottom:10px;">
        <div class="cpm-service-left">
          <strong style="color:#38bdf8;">✈ ${strip ? strip.name.toUpperCase() : "AIRFIELD HANGAR"}</strong>
          <span class="cpm-pill" style="color:#2de08b;">$${Math.floor(g.money).toLocaleString()}</span>
        </div>
        <div class="smoke-bar" style="margin:0;padding:0;background:none;border:none;">
          <b class="small" style="color:#ffd166;">SMOKE [,]:</b>
          ${smokeSwatches}
        </div>
      </div>
      <div class="sub-tabs" style="margin-bottom:10px;">
        <button class="sub-tab-btn ${hTab === "owned" ? "active" : ""}" onclick="window.__GAME__.ui.hangarTab='owned'; window.__GAME__.ui.renderHangar();">MY HANGAR (${ownedCount})</button>
        <button class="sub-tab-btn ${hTab === "brands" ? "active" : ""}" onclick="window.__GAME__.ui.hangarTab='brands'; window.__GAME__.ui.renderHangar();">MANUFACTURERS</button>
        <button class="sub-tab-btn ${hTab === "all" ? "active" : ""}" onclick="window.__GAME__.ui.hangarTab='all'; window.__GAME__.ui.renderHangar();">ALL AIRCRAFT (${allPids.length})</button>
        ${isPlaneBrandView ? `<span class="badge" style="margin-left:auto;">${planeMfrs[hTab].name.toUpperCase()}</span>` : ""}
      </div>
      ${bodyHtml}`;
  },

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
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());

    if (!this.harborTab) this.harborTab = "brands";
    if (!this.harborClassFilter) this.harborClassFilter = "all";
    if (!this.harborSort) this.harborSort = "name_asc";
    const bSearch = (this.harborSearch || "").trim().toLowerCase();
    const shipMfrs = KK.SHIP_MANUFACTURERS || {};

    const classifyBoat = (b) => {
      if (b.isBattleship || b.armed) return "warship";
      if ((b.maxPayloadKg || 0) > 0) return "cargo";
      return "craft";
    };

    const allBids = Object.keys(KK.BOATS || {}).filter((bid) => {
      const b = KK.BOATS[bid];
      return b && (!b.devOnly || isDev);
    });
    const ownedCount = allBids.filter((bid) => !!owned[bid] || (!!KK.BOATS[bid].devOnly && isDev)).length;

    const hbTab = this.harborTab;
    const isShipBrandView = !!(hbTab && hbTab !== "all" && hbTab !== "owned" && hbTab !== "brands" && shipMfrs[hbTab]);

    let bodyHtml = "";
    if (hbTab === "brands") {
      const sortedShipMfrs = Object.keys(shipMfrs).sort((a, b) =>
        (shipMfrs[a].name || a).localeCompare(shipMfrs[b].name || b)
      );
      bodyHtml = `<div class="brand-dealer-grid">`;
      for (const bid of sortedShipMfrs) {
        const m = shipMfrs[bid];
        if (m.devOnly && !isDev) continue;
        const models = allBids.filter((vid) => KK.BOATS[vid] && KK.BOATS[vid].brand === bid);
        if (models.length === 0) continue;
        const ownedCnt = models.filter((vid) => !!owned[vid] || (!!KK.BOATS[vid].devOnly && isDev)).length;
        bodyHtml += `
          <div class="brand-dealer-card" style="border-color:${m.color}66;" onclick="window.__GAME__.ui.harborTab='${bid}'; window.__GAME__.ui.renderHarbor();">
            <div class="brand-logo-wrap">${m.logoSvg}</div>
            <div class="brand-dealer-name">${m.name}</div>
            <div class="small muted">${m.country} • ${models.length} vessel${models.length > 1 ? "s" : ""}</div>
            ${ownedCnt > 0 ? `<span class="tag-ok" style="margin-top:4px;">${ownedCnt} OWNED</span>` : ""}
          </div>`;
      }
      bodyHtml += `</div>`;
    } else {
      let filtered = allBids.filter((bid) => {
        const b = KK.BOATS[bid];
        const isOwned = !!owned[bid] || (!!b.devOnly && isDev);
        if (hbTab === "owned" && !isOwned) return false;
        if (isShipBrandView && b.brand !== hbTab) return false;
        if (this.harborClassFilter !== "all" && classifyBoat(b) !== this.harborClassFilter) return false;
        if (bSearch && !`${b.name} ${b.desc || ""} ${b.gunName || ""} ${b.brand || ""}`.toLowerCase().includes(bSearch)) return false;
        return true;
      });

      filtered.sort((a, b) => {
        const ba = KK.BOATS[a], bb = KK.BOATS[b];
        if (this.harborSort === "price_desc") return (bb.price || 0) - (ba.price || 0);
        if (this.harborSort === "speed_desc") return (bb.topSpeedKmh || 0) - (ba.topSpeedKmh || 0);
        if (this.harborSort === "hp_desc") return (bb.maxHp || 0) - (ba.maxHp || 0);
        if (this.harborSort === "name_asc") return (ba.name || "").localeCompare(bb.name || "");
        return (ba.price || 0) - (bb.price || 0);
      });

      const cardsHtml = filtered.map((bid) => {
        const b = KK.BOATS[bid];
        const mfr = b.brand ? shipMfrs[b.brand] : null;
        const isOwned = !!owned[bid] || (!!b.devOnly && isDev);
        const spawned = g.boats ? g.boats.spawnedBoats.find((x) => x.id === bid) : null;
        const maxT = Math.round((b.maxPayloadKg || 0) / 1000);
        const maxHp = (spawned && spawned.maxHp) || b.maxHp || 200;
        const curHp = spawned ? Math.max(0, Math.round(spawned.hp ?? maxHp)) : maxHp;
        const hpPct = Math.round((curHp / Math.max(1, maxHp)) * 100);
        const needsRepair = !!(spawned && (spawned.sunk || spawned.sinking || curHp < maxHp || (spawned.floodLevel || 0) > 0.02 || (b.armed && (spawned.gunAmmo || 0) < (b.gunAmmo || 0))));
        const spdPct = Math.min(100, Math.round(((b.topSpeedKmh || 40) / 105) * 100));
        const hullBarPct = Math.min(100, Math.round((maxHp / 6500) * 100));
        const lenPct = Math.min(100, Math.round(((b.len || 10) / 260) * 100));
        const classLbl = b.isBattleship ? "BATTLESHIP" : (b.armed ? "WARSHIP" : (maxT > 0 ? `FERRY (${maxT}t)` : "CRAFT"));
        return `<div class="cpm-veh-card ${spawned ? "selected" : ""}" title="${(b.desc || "").replace(/"/g, "&quot;")}">
          <div class="cpm-veh-top">
            <div class="cpm-veh-title">
              ${mfr ? `<span class="mini-brand-logo">${mfr.logoSvg}</span>` : ""}
              <strong>${b.name}</strong>
            </div>
            ${spawned
              ? `<span class="tag-ok" style="font-size:10px;${(spawned.sunk || spawned.sinking) ? "color:#ff4d4f;border-color:#ff4d4f;" : ""}">${(spawned.sunk || spawned.sinking) ? "SUNK" : `IN WATER ${hpPct}%`}</span>`
              : (isOwned ? `<span class="cpm-pill" style="color:#2de08b;">OWNED</span>` : `<span class="cpm-pill" style="color:#ffd166;">$${b.price.toLocaleString()}</span>`)}
          </div>
          <div class="cpm-veh-sub">${classLbl} • ${b.len}m × ${b.width}m ${b.armed ? `• ${b.gunName || "ARMED"}` : ""}</div>
          ${KK.SilhouetteCache ? KK.SilhouetteCache.renderTag("boat", bid, b.name) : ""}
          <div class="cpm-spec-bars">
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>SPEED</span><b>${Math.round(b.topSpeedKmh / 1.852)} kts</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, spdPct)}%;background:#38bdf8;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>HULL</span><b>${maxHp} HP</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, hullBarPct)}%;background:#2de08b;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>LENGTH</span><b>${b.len}m</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, lenPct)}%;background:#fbbf24;"></div></div>
            </div>
          </div>
          <div class="cpm-veh-foot">
            <div class="cpm-veh-tags">
              <span>${b.compartments || 3} BLK</span>
              ${b.amphibious ? `<span>• AMPHIB</span>` : ""}
              ${maxT > 0 ? `<span>• ${maxT}t DECK</span>` : ""}
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
              ${isOwned
                ? `<button class="btn primary small" onclick="window.__GAME__.summonAndOptionallyBoardBoat('${bid}', true)">BOARD</button>
                   <button class="btn small" onclick="window.__GAME__.summonAndOptionallyBoardBoat('${bid}', false)">LAUNCH</button>
                   ${needsRepair ? `<button class="btn warn small" onclick="window.__GAME__.repairBoatAtHarbor('${bid}')">${(spawned.sunk || spawned.sinking) ? "SALVAGE" : "REPAIR"}</button>` : ""}
                   ${spawned && !spawned.sunk && maxT > 0 && curRig ? `<button class="btn accent small" onclick="window.__GAME__.mountCurrentCarOnBoat('${bid}')">LOAD RIG</button>` : ""}`
                : `<button class="btn accent small" onclick="window.__GAME__.buyBoat('${bid}')">BUY</button>`}
            </div>
          </div>
        </div>`;
      }).join("");

      const chips = [
        ["all", "ALL"], ["warship", "WARSHIPS"], ["cargo", "CARGO / FERRY"], ["craft", "PATROL / CRAFT"]
      ].map(([id, lbl]) => `<button class="btn small ${this.harborClassFilter === id ? "primary" : "ghost"}" onclick="window.__GAME__.ui.harborClassFilter='${id}'; window.__GAME__.ui.renderHarbor();">${lbl}</button>`).join("");

      bodyHtml = `
        <div class="unified-filter-bar">
          <input id="harbor-search-input" type="text" class="admin-search" style="max-width:220px;" placeholder="Search ships..." value="${(this.harborSearch || "").replace(/"/g, "&quot;")}" oninput="const p=this.selectionStart; window.__GAME__.ui.harborSearch=this.value; window.__GAME__.ui.renderHarbor(); const el=document.getElementById('harbor-search-input'); if(el){el.focus(); const pos=p!=null?p:el.value.length; el.setSelectionRange(pos, pos);}" />
          <div class="unified-chip-row">${chips}</div>
          <select class="admin-select" style="margin-left:auto;" onchange="window.__GAME__.ui.harborSort=this.value; window.__GAME__.ui.renderHarbor();">
            <option value="name_asc" ${this.harborSort === "name_asc" ? "selected" : ""}>Name A–Z</option>
            <option value="price_asc" ${this.harborSort === "price_asc" ? "selected" : ""}>Price ↑</option>
            <option value="price_desc" ${this.harborSort === "price_desc" ? "selected" : ""}>Price ↓</option>
            <option value="speed_desc" ${this.harborSort === "speed_desc" ? "selected" : ""}>Speed ↓</option>
            <option value="hp_desc" ${this.harborSort === "hp_desc" ? "selected" : ""}>Hull HP ↓</option>
          </select>
        </div>
        <div class="fleet-grid">${cardsHtml || `<div class="small muted" style="padding:18px;">No vessels match the current filter.</div>`}</div>`;
    }

    el.innerHTML = `
      <div class="cpm-service-bar" style="margin-bottom:10px;">
        <div class="cpm-service-left">
          <strong style="color:#00e5ff;">⚓ ${portName.toUpperCase()}</strong>
          <span class="cpm-pill" style="color:#2de08b;">$${Math.floor(g.money).toLocaleString()}</span>
        </div>
        <div class="small muted">Summoned vessels anchor in harbor water • Rig stays parked on shore</div>
      </div>
      <div class="sub-tabs" style="margin-bottom:10px;">
        <button class="sub-tab-btn ${hbTab === "owned" ? "active" : ""}" onclick="window.__GAME__.ui.harborTab='owned'; window.__GAME__.ui.renderHarbor();">MY FLEET (${ownedCount})</button>
        <button class="sub-tab-btn ${hbTab === "brands" ? "active" : ""}" onclick="window.__GAME__.ui.harborTab='brands'; window.__GAME__.ui.renderHarbor();">SHIPYARDS</button>
        <button class="sub-tab-btn ${hbTab === "all" ? "active" : ""}" onclick="window.__GAME__.ui.harborTab='all'; window.__GAME__.ui.renderHarbor();">ALL VESSELS (${allBids.length})</button>
        ${isShipBrandView ? `<span class="badge" style="margin-left:auto;">${shipMfrs[hbTab].name.toUpperCase()}</span>` : ""}
      </div>
      ${bodyHtml}`;
  },

  renderContracts() {
    const el = document.getElementById("contracts-content");
    if (!el) return;
    const g = this.game, active = g.activeContract;
    const vSpec = g.vehicle ? g.vehicle.spec : null;
    const tr = g.trailer;
    const hasCargoTr = !!(tr && tr.hitched && tr.spec && tr.spec.cargoSlots > 0);
    const hasLogTr = !!(tr && tr.hitched && tr.spec && tr.spec.canCarryLogs);
    const baseVehSlots = vSpec ? (vSpec.cargoSlots || 0) : 0;
    const baseTrSlots = hasCargoTr ? (tr.spec.cargoSlots || 0) : 0;
    const totalRigSlots = baseVehSlots + baseTrSlots;

    const myPos = (g._getLiveListenerPos) ? g._getLiveListenerPos() : { x: g.vehicle.pos.x, z: g.vehicle.pos.z };

    // Identify nearest town/hub for "AVAILABLE HERE" spot-based pickup
    let nearestTown = KK.TOWNS[0];
    let nearestTownIdx = 0;
    let nearestDistM = Infinity;
    for (let ti = 0; ti < KK.TOWNS.length; ti++) {
      const tw = KK.TOWNS[ti];
      if (!tw) continue;
      const d = Math.hypot(tw.x - myPos.x, tw.z - myPos.z);
      if (d < nearestDistM) { nearestDistM = d; nearestTown = tw; nearestTownIdx = ti; }
    }

    let html = "";
    if (active) {
      const orig = KK.TOWNS[active.fromTown] || KK.TOWNS[0];
      const dest = active.toBar ? { name: KK.CAPTAIN_SLOW_BAR.name, x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : KK.TOWNS[active.toTown];
      const target = active.pickedUp ? dest : orig;
      const distKm = (Math.hypot(target.x - g.vehicle.pos.x, target.z - g.vehicle.pos.z) / 1000).toFixed(2);
      const loadedCnt = g.vehicle.cargoCount + (tr && tr.hitched ? tr.cargoCount : 0);
      const rateU = active.ratePerUnit || Math.round(active.reward / Math.max(1, active.units || 1));
      const liveEst = Math.round(rateU * Math.max(1, loadedCnt || totalRigSlots));
      const stepTxt = active.pickedUp
        ? `<span style="color:#2de08b;">IN TRANSIT → ${dest.name.toUpperCase()}</span> (${distKm} km) • Loaded: <b>${loadedCnt} units</b> • Est: <b>$${liveEst.toLocaleString()}</b> • Integrity: ${g.vehicle.cargoIntegrity.toFixed(0)}%`
        : `<span style="color:#ffd166;">PICKUP AT ${orig.name.toUpperCase()} DOCK [F]</span> (${distKm} km) • Rate: <b>$${rateU.toLocaleString()}/unit</b>`;
      html += `<div class="active-contract-banner"><div><b>ACTIVE HAUL: ${active.title}</b>
        <div class="small">${stepTxt}</div></div>
        <div style="display:flex;gap:8px;">
          <button class="btn primary small" onclick="window.__GAME__.setWaypoint(${target.x}, ${target.z}, '${String(target.name || "").replace(/['\\]/g, "")}'); window.__GAME__.ui.closeModal();">PIN GPS</button>
          <button class="btn warn small" onclick="window.__GAME__.abandonContract()">ABANDON</button>
        </div></div>`;
    }

    // Rig Capacity + Nearest Spot + Compact Trailer Bar
    html += `
      <div class="ct-cap-banner">
        <div>
          <div style="font-size:12px;font-weight:800;color:#e2e8f0;">
            📦 YOUR CAPACITY: <span style="color:${totalRigSlots > 0 ? "#2de08b" : "#ff5c77"};">${totalRigSlots} UNIT${totalRigSlots === 1 ? "" : "S"}</span>
            <span class="small muted">(${vSpec ? vSpec.name : "Rig"}: ${baseVehSlots}${hasCargoTr ? ` + ${tr.spec.name}: ${baseTrSlots}` : ""})</span>
          </div>
          <div class="small muted" style="margin-top:2px;">
            📍 Nearest Hub: <b style="color:#38bdf8;">${nearestTown.name}</b> (${(nearestDistM / 1000).toFixed(2)} km) • Bigger rigs &amp; hitched trailers haul more units and pay proportionally more!
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
          ${Object.values(KK.TRAILERS).map((tSpec) => {
            const owned = !!(g.ownedTrailers && g.ownedTrailers[tSpec.id]);
            const lbl = tSpec.id === "log_trailer" ? "LOG (+4)" : (tSpec.id === "flatbed_trailer" ? "FLATBED (+6)" : (tSpec.id === "support_trailer" ? "SUPPORT" : "CARRIER"));
            return `<button class="btn small ${owned ? "primary" : "accent"}" onclick="window.__GAME__.buyOrSpawnTrailer('${tSpec.id}')" title="${tSpec.name}">${owned ? "HITCH " : "$" + tSpec.price.toLocaleString() + " "}${lbl}</button>`;
          }).join("")}
          ${tr ? `<button class="btn small warn" onclick="window.__GAME__.despawnTrailer()">STORE</button>` : ""}
        </div>
      </div>`;

    const filterMode = this.contractFilter || "here";
    const sortMode   = this.contractSort   || "payout_desc";
    const cSearch    = (this.contractSearch || "").trim().toLowerCase();
    const rawList = (g && !g.tutorialComplete)
      ? this.availableContracts.filter((ct) => ct.id === "starter_bridge")
      : this.availableContracts;

    const cargoIcons = {
      standard: "📦", fuel_drums: "⛽", fragile: "🧪", medical: "🏥",
      generator: "⚡", logs: "🪵", beer: "🍺", spices_rice: "🌶️",
      contraband: "☢️", einheit_core: "🛡️"
    };

    const enriched = rawList.map((c) => {
      const tFrom = KK.TOWNS[c.fromTown] || KK.TOWNS[0];
      const tTo = c.toBar ? { id: "bar", name: "Captain Slow's Pub", x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : (KK.TOWNS[c.toTown] || KK.TOWNS[1]);
      const islFrom = this.getTownIsland(c.fromTown);
      const islTo   = this.getTownIsland(c.toBar ? 0 : c.toTown);
      const isInter = (islFrom.id !== islTo.id);
      const distKm  = Math.max(0.1, Math.hypot(tTo.x - tFrom.x, tTo.z - tFrom.z) / 1000);
      const pickupKm = Math.hypot(tFrom.x - myPos.x, tFrom.z - myPos.z) / 1000;
      const cDef = KK.CARGO_TYPES[c.cargoType] || KK.CARGO_TYPES.standard;
      const ratePerUnit = c.ratePerUnit || Math.round(c.reward / Math.max(1, c.units || 1));
      const maxUnits = c.maxUnits || 16;
      const canLogs = !cDef.requiresTrailerOrHeavy || !!(vSpec && vSpec.canCarryLogsInBed) || hasLogTr;
      const effVehSlots = (cDef.requiresTrailerOrHeavy && !(vSpec && vSpec.canCarryLogsInBed)) ? 0 : baseVehSlots;
      const myUnits = canLogs ? Math.min(maxUnits, effVehSlots + baseTrSlots) : 0;
      const myPayout = Math.round(myUnits * ratePerUnit);
      const atSpot = (c.fromTown === nearestTownIdx || pickupKm <= 1.2);
      return { c, cDef, tFrom, tTo, islFrom, islTo, isInter, distKm, pickupKm, ratePerUnit, maxUnits, canLogs, myUnits, myPayout, atSpot };
    });

    const hereItems  = enriched.filter((e) => e.atSpot);
    const intraItems = enriched.filter((e) => !e.isInter);
    const interItems = enriched.filter((e) =>  e.isInter);
    let cList = filterMode === "here"
      ? (hereItems.length > 0 ? hereItems : enriched.slice().sort((a, b) => a.pickupKm - b.pickupKm).slice(0, 8))
      : (filterMode === "intra" ? intraItems : (filterMode === "inter" ? interItems : enriched));

    if (cSearch) {
      cList = cList.filter((e) => `${e.c.title} ${e.tFrom.name} ${e.tTo.name} ${e.cDef.name} ${e.islFrom.name} ${e.islTo.name}`.toLowerCase().includes(cSearch));
    }

    cList.sort((a, b) => {
      if (sortMode === "unit_desc")   return b.ratePerUnit - a.ratePerUnit;
      if (sortMode === "pickup_asc")  return a.pickupKm - b.pickupKm;
      if (sortMode === "dist_asc")    return a.distKm - b.distKm;
      return (b.myPayout - a.myPayout) || (b.ratePerUnit - a.ratePerUnit);
    });

    html += `
      <div class="sub-tabs" style="margin-bottom:8px;">
        <button class="sub-tab-btn ${filterMode === "here" ? "active" : ""}" onclick="window.__GAME__.ui.setContractFilter('here')">📍 AVAILABLE HERE (${hereItems.length})</button>
        <button class="sub-tab-btn ${filterMode === "all" ? "active" : ""}" onclick="window.__GAME__.ui.setContractFilter('all')">ALL ROUTES (${enriched.length})</button>
        <button class="sub-tab-btn ${filterMode === "intra" ? "active" : ""}" onclick="window.__GAME__.ui.setContractFilter('intra')">LOCAL (${intraItems.length})</button>
        <button class="sub-tab-btn ${filterMode === "inter" ? "active" : ""}" onclick="window.__GAME__.ui.setContractFilter('inter')">SEA / INTER-ISLAND (${interItems.length})</button>
      </div>
      <div class="unified-filter-bar">
        <input id="contract-search-input" type="text" class="admin-search" style="max-width:240px;" placeholder="Search town, island, cargo..." value="${(this.contractSearch || "").replace(/"/g, "&quot;")}" oninput="const p=this.selectionStart; window.__GAME__.ui.contractSearch=this.value; window.__GAME__.ui.renderContracts(); const el=document.getElementById('contract-search-input'); if(el){el.focus(); const pos=p!=null?p:el.value.length; el.setSelectionRange(pos, pos);}" />
        <select class="admin-select" style="margin-left:auto;" onchange="window.__GAME__.ui.setContractSort(this.value)">
          <option value="payout_desc" ${sortMode === "payout_desc" ? "selected" : ""}>Your Payout ↓</option>
          <option value="unit_desc" ${sortMode === "unit_desc" ? "selected" : ""}>Rate ($/Unit) ↓</option>
          <option value="pickup_asc" ${sortMode === "pickup_asc" ? "selected" : ""}>Nearest Pickup ↑</option>
          <option value="dist_asc" ${sortMode === "dist_asc" ? "selected" : ""}>Shortest Route ↑</option>
        </select>
      </div>
      <div class="ct-dispatch-grid">`;

    if (cList.length === 0) {
      html += `<div class="card" style="grid-column:1/-1;text-align:center;padding:22px;">
        <b>No freight routes match your search.</b>
        <div style="margin-top:8px;"><button class="btn primary small" onclick="window.__GAME__.ui.contractSearch=''; window.__GAME__.ui.setContractFilter('all');">SHOW ALL ROUTES</button></div>
      </div>`;
    }

    for (const item of cList) {
      const { c, cDef, tFrom, tTo, islFrom, islTo, isInter, distKm, pickupKm, ratePerUnit, maxUnits, canLogs, myUnits, myPayout, atSpot } = item;
      const ico = cargoIcons[c.cargoType] || "📦";
      const totalKg = myUnits * (cDef.massPerUnitKg || 250);
      const massTxt = totalKg >= 1000 ? `${(totalKg / 1000).toFixed(1)}t` : `${totalKg}kg`;
      const isRightHere = pickupKm <= 0.08;
      const pickupTag = isRightHere
        ? `<span style="color:#2de08b;font-weight:800;">● AT DOCK</span>`
        : `<span style="color:${atSpot ? "#38bdf8" : "#94a3b8"};">${pickupKm.toFixed(1)} km to pickup</span>`;
      const payoutStrip = !canLogs
        ? `<div class="ct-payout-strip warn"><span>🪵 Needs Log Trailer or KamAZ</span><b style="color:#ffd166;">$${ratePerUnit.toLocaleString()}/u</b></div>`
        : (myUnits <= 0
          ? `<div class="ct-payout-strip warn"><span>⚠ 0 Cargo Slots — Switch Rig / Hitch Trailer</span><b style="color:#ffd166;">$${ratePerUnit.toLocaleString()}/u</b></div>`
          : `<div class="ct-payout-strip"><span>YOUR HAUL: <b style="color:#f8fafc;">${myUnits}u</b> <span class="muted">(${massTxt})</span></span><b style="color:#2de08b;font-size:13px;">$${myPayout.toLocaleString()}</b></div>`);
      html += `<div class="ct-dispatch-card ${atSpot ? "at-spot" : ""}">
        <div class="ct-route-bar">
          <span>${tFrom.name}<span class="ct-route-arrow">➔</span>${tTo.name}</span>
          <span class="cpm-pill" style="color:${isInter ? "#fdba74" : "#38bdf8"};">${distKm.toFixed(1)} km</span>
        </div>
        <div class="ct-meta-row">
          <span>${ico} <b>${cDef.name}</b> • ${cDef.massPerUnitKg} kg/u • <b style="color:#ffd166;">$${ratePerUnit.toLocaleString()}/unit</b> (max ${maxUnits}u)</span>
        </div>
        <div class="ct-meta-row">
          <span>${isInter ? `${islFrom.badge} ➔ ${islTo.badge}` : islFrom.badge}</span>
          ${pickupTag}
        </div>
        ${payoutStrip}
        <div style="display:flex;gap:6px;margin-top:2px;">
          <button class="btn primary small" style="flex:1;" onclick="window.__GAME__.acceptContract('${c.id}', false)">${isRightHere ? "📦 LOAD HERE" : "ACCEPT"}</button>
          <button class="btn accent small" onclick="window.__GAME__.acceptContract('${c.id}', true)" title="Launch LAN Co-op Convoy (+35%)">CONVOY +35%</button>
        </div>
      </div>`;
    }
    html += `</div>`;

    if (g.network.convoys.length > 0) {
      html += `<h4 style="margin-top:14px;">ACTIVE LAN CO-OP CONVOYS</h4><div class="upgrade-list">`;
      for (const cv of g.network.convoys) {
        const tTo = KK.TOWNS[cv.toTown] || KK.TOWNS[1];
        html += `<div class="upg-row"><div><b>${cv.title}</b> (${cv.participants.length} driver(s) | ${cv.completedBy.length} delivered)
          <div class="small muted">To: ${tTo.name} | Shared Bonus: +35%</div></div>
          <button class="btn primary small" onclick="window.__GAME__.joinLanConvoy('${cv.id}')">JOIN CONVOY</button></div>`;
      }
      html += `</div>`;
    }
    el.innerHTML = html;
  },

  renderMap() {
    if (this.mapCtrl) this.mapCtrl.render();
  }

});
