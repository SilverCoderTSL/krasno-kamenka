// ============================================================================
// js/ui/ui_modals.js — Garage, Dealership, Gun Shop, Hangar, Harbor, Contracts, Online Players, Inventory & World Modals
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.UIManager.prototype, {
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
  },

  _renderBrandLegend() {
    return `<div class="brand-legend">
      ${KK.BRAND_ORDER.map((bid) => {
        const b = KK.BRANDS[bid];
        return `<span class="legend-chip" style="border-color:${b.color};color:${b.color};" title="${b.desc}">
          <b>${b.short}</b> (${Math.round(b.perfMult * 100)}% Perf / ${b.wearMult}x Wear)
        </span>`;
      }).join("")}
    </div>`;
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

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
  },

  setContractFilter(f) {
    this.contractFilter = f || "all";
    this.renderContracts();
  },

  setContractSort(s) {
    this.contractSort = s || "val_desc";
    this.renderContracts();
  },

  selectPlayerProfile(peerId) {
    this.selectedPlayerProfileId = peerId || "__SELF__";
    this.renderOnlinePlayers();
  },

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
  },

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
  },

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
  },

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
  },

  renderMap() {
    if (this.mapCtrl) this.mapCtrl.render();
  },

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
  },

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
  },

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
  },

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
        <div class="admin-card" style="border-color:rgba(251,191,36,0.48); background:linear-gradient(135deg,rgba(28,20,10,0.90),rgba(10,15,24,0.94));">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div class="admin-card-title" style="color:#fbbf24;margin:0;">🏁 RACETRACK LEADERBOARDS</div>
            <button class="btn warn small" onclick="if(window.__GAME__.clearTrackLeaderboard('all', true, false)) window.__GAME__.ui.renderEnvControls();">🗑 CLEAR ALL TRACKS</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
            ${(KK.SMOOTH_TARMAC_ZONES || []).filter((z) => z && z.isGpCircuit).map((tz) => {
              const board = (g._getTrackTop5 ? g._getTrackTop5(tz.id) : []) || [];
              const top = board[0];
              const topTxt = top ? `#1 ${KK.RaceTimer.formatTime(top.timeSec)} (${top.callsign})` : "No times set";
              return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(15,23,36,0.85);border:1px solid rgba(251,191,36,0.28);border-radius:7px;padding:7px 10px;">
                <div>
                  <div style="font-weight:900;font-size:11px;color:#fef3c7;">${tz.shortTitle || tz.name}</div>
                  <div class="small muted" style="font-size:10px;">${board.length}/5 entries · ${topTxt}</div>
                </div>
                <button class="btn small" style="border-color:rgba(251,191,36,0.5);color:#fde68a;" onclick="if(window.__GAME__.clearTrackLeaderboard('${tz.id}', true, false)) window.__GAME__.ui.renderEnvControls();">🗑 CLEAR</button>
              </div>`;
            }).join("")}
          </div>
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
});
