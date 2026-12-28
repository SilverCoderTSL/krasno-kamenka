// ============================================================================
// js/ui/ui_modals.js — Garage, Dealership, Gun Shop, Hangar, Harbor, Contracts, Online Players, Inventory & World Modals
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.UIManager.prototype, {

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
            ? `<button class="btn primary small tut-highlight-pulse" onclick="window.__GAME__.ui.garageTab='blueprint'; window.__GAME__.ui.bpCategory='chassis'; window.__GAME__.ui.selectedModuleId='tires_psi'; document.querySelectorAll('.garage-tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='blueprint')); window.__GAME__.ui.renderGarage();">👇 JUMP TO TIRES PANEL</button>`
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
    const dirtPct = Math.round(Math.max(vs.dirtLevel || 0, vs.snowLevel || 0) * 100);
    const hlL = Math.round(vs.health.headlightL ?? 100);
    const hlR = Math.round(vs.health.headlightR ?? 100);
    const curEng = KK.ENGINES[vs.engineId] || KK.ENGINES[spec.stockEngineId];
    const isArmedActive = !!(spec.isTracked || spec.isAaVehicle || spec.isSchreckensfurst || spec.isTonkMuseum || ["t72", "bm21", "shilka", "pzkpfw_140a4", "harimau", "komodo_std", "komodo_turret", "humvee_turret", "btr80"].includes(vs.vehicleId));
    const isBukhanka = (vs.vehicleId === "uaz452");
    const isRookie = g.isRookieProtected ? g.isRookieProtected() : false;
    const reliefSt = g.canClaimReliefGrant ? g.canClaimReliefGrant() : { eligible: false, cooldownSec: 0 };

    // Persistent Slim CPM2 Service Bar (only shows actionable buttons — zero clutter!)
    const needsWash = dirtPct >= 5;
    const needsRepair = totalRepairCost > 0 && avgHp < 99;
    const needsFuel = vs.fuel < spec.fuelCapacity * 0.98 && fuelCost > 0;
    const serviceStripHtml = `
      <div class="cpm-service-bar">
        <div class="cpm-rig-meta">
          <strong>${spec.name}</strong>
          <span class="cpm-pill" style="color:${avgCol};border-color:${avgCol}44;">HP ${avgHp}%</span>
          <span class="cpm-pill">⛽ ${Math.round((vs.fuel / Math.max(1, spec.fuelCapacity)) * 100)}%</span>
          ${isBukhanka ? `<span class="cpm-pill" style="color:#4ade80;border-color:#2de08b44;">SURPLUS -82%</span>` : ""}
          ${isRookie ? `<span class="cpm-pill" style="color:#38bdf8;border-color:#38bdf844;">ROOKIE -50%</span>` : ""}
        </div>
        <div class="cpm-service-btns">
          ${reliefSt.eligible ? `<button class="btn accent small tut-highlight-pulse" onclick="window.__GAME__.claimReliefGrant()">+$2,500 GRANT</button>` : ""}
          ${needsWash ? `<button class="btn primary small" onclick="window.__GAME__.washVehicle()">🧼 WASH $${washCost}</button>` : ""}
          ${needsRepair ? `<button class="btn accent small" onclick="window.__GAME__.garageFullRepair(${totalRepairCost})">🔧 REPAIR ALL $${totalRepairCost.toLocaleString()}</button>` : ""}
          ${needsFuel ? `<button class="btn small" onclick="window.__GAME__.garageRefuel(${fuelCost})">⛽ FUEL $${fuelCost}</button>` : ""}
          ${!spec.isTracked ? `<button class="btn small" onclick="window.__GAME__.garageRestockTires()" title="Restock Fresh Tires & Spares">⭕ SPARES (${vs.spareTires || 0})</button>` : ""}
          ${isArmedActive ? `<button class="btn primary small" onclick="window.__GAME__.resupplyTankAmmo()">💣 AMMO ${(spec && (spec.isSchreckensfurst || spec.devOnly)) ? "FREE" : "$1,800"}</button>` : ""}
        </div>
      </div>`;

    // Unmount 3D canvas only on Fleet tab (Parts, Exterior & Tuning all use live 3D preview!)
    if (this.garageTab !== "blueprint" && this.garageTab !== "cosmetics" && this.garageTab !== "tuning") {
      if (KK.GarageBlueprint && KK.GarageBlueprint.unmount3D) KK.GarageBlueprint.unmount3D();
    }

    // 1. GARAGE / SHOP (CPM2 Compact Visual Spec-Bar Vehicle Picker)
    if (this.garageTab === "fleet") {
      const sb = this.selectedBrand;
      const gSearch = (this.garageSearch || "").trim().toLowerCase();
      const gClass = this.garageClassFilter || "all";
      const gSort = this.garageSort || "name_asc";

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
        const hpVal = installedEng ? (installedEng.stockHp || 150) : 150;
        const tqVal = installedEng ? (installedEng.baseTorqueNm || 250) : 250;
        const hpPct = Math.min(100, Math.round((hpVal / 1200) * 100));
        const tqPct = Math.min(100, Math.round((tqVal / 2600) * 100));
        const wtPct = Math.min(100, Math.round(((s.massKg || 2000) / 65000) * 100));
        const massTxt = s.massKg >= 10000 ? (s.massKg / 1000).toFixed(1) + "t" : s.massKg + "kg";
        const drvLbl = s.isTracked ? "TRACKED" : (s.driveType || "4WD").replace("_FULL", "").replace("_PART", "");
        return `<div class="cpm-veh-card ${active ? "selected" : ""}" title="${(s.desc || "").replace(/"/g, "&quot;")}">
          <div class="cpm-veh-top">
            <div class="cpm-veh-title">
              ${mfr ? `<span class="mini-brand-logo">${mfr.logoSvg}</span>` : ""}
              <strong>${s.name}</strong>
            </div>
            ${active ? `<span class="tag-ok" style="font-size:10px;">ACTIVE</span>` : (owned ? `<span class="cpm-pill" style="color:#2de08b;">OWNED</span>` : `<span class="cpm-pill" style="color:#ffd166;">$${s.price.toLocaleString()}</span>`)}
          </div>
          <div class="cpm-veh-sub">${s.category} • ${installedEng ? installedEng.layout : ""}</div>
          ${KK.SilhouetteCache ? KK.SilhouetteCache.renderTag("car", vid, s.name) : ""}
          <div class="cpm-spec-bars">
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>HP</span><b>${hpVal}</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, hpPct)}%;background:#38bdf8;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>NM</span><b>${tqVal}</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, tqPct)}%;background:#fbbf24;"></div></div>
            </div>
            <div class="cpm-sbar">
              <div class="cpm-sbar-row"><span>MASS</span><b>${massTxt}</b></div>
              <div class="cpm-sbar-track"><div class="cpm-sbar-fill" style="width:${Math.max(8, wtPct)}%;background:#a78bfa;"></div></div>
            </div>
          </div>
          <div class="cpm-veh-foot">
            <div class="cpm-veh-tags">
              <span>${drvLbl}</span>
              <span>•</span>
              <span>${s.defaultGears.length}G</span>
              ${s.cargoSlots > 0 ? `<span>• ${s.cargoSlots}📦</span>` : (s.gunName ? `<span>• ${s.gunName}</span>` : "")}
            </div>
            <div>${active ? "" : (owned
              ? `<button class="btn primary small" onclick="window.__GAME__.switchVehicle('${vid}')">DRIVE</button>`
              : `<button class="btn accent small" onclick="window.__GAME__.buyVehicle('${vid}')">BUY</button>`)}</div>
          </div>
        </div>`;
      };

      let html = `
        <div class="sub-tabs" style="margin-bottom:10px;">
          <button class="sub-tab-btn ${sb === "owned" ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand='owned'; window.__GAME__.ui.renderGarage();">MY GARAGE (${Object.keys(g.ownedVehicles).length})</button>
          <button class="sub-tab-btn ${sb === null ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand=null; window.__GAME__.ui.renderGarage();">DEALERSHIPS</button>
          <button class="sub-tab-btn ${sb === "all" ? "active" : ""}" onclick="window.__GAME__.ui.selectedBrand='all'; window.__GAME__.ui.renderGarage();">ALL (${Object.keys(KK.VEHICLES).length})</button>
          ${sb && sb !== "owned" && sb !== "all" && KK.MANUFACTURERS[sb] ? `<span class="badge" style="margin-left:auto;">${KK.MANUFACTURERS[sb].name.toUpperCase()}</span>` : ""}
        </div>`;

      if (sb === null) {
        const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
        const sortedBrandIds = Object.keys(KK.MANUFACTURERS).sort((a, b) =>
          (KK.MANUFACTURERS[a].name || a).localeCompare(KK.MANUFACTURERS[b].name || b)
        );
        html += `<div class="brand-dealer-grid">`;
        for (const bid of sortedBrandIds) {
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
              ${ownedCnt > 0 ? `<span class="tag-ok" style="margin-top:4px;">${ownedCnt} OWNED</span>` : ""}
            </div>`;
        }
        html += `</div>`;
      } else {
        const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
        const classChip = (cid, lbl) => `<button class="btn small ${gClass === cid ? "primary" : ""}" onclick="window.__GAME__.ui.garageClassFilter='${cid}'; window.__GAME__.ui.renderGarage();">${lbl}</button>`;
        html += `
          <div class="garage-filter-bar">
            <input id="garage-search-input" type="text" class="admin-search" placeholder="Search vehicles..." value="${this.garageSearch || ""}"
              oninput="window.__GAME__.ui.garageSearch=this.value; window.__GAME__.ui.renderGarage(); const el=document.getElementById('garage-search-input'); if(el){el.focus(); el.setSelectionRange(el.value.length, el.value.length);}" />
            <div class="garage-filter-chips">
              ${classChip("all", "ALL")}
              ${classChip("offroad", "4×4")}
              ${classChip("truck", "TRUCK")}
              ${classChip("sport", "SPORT")}
              ${classChip("supercar", "SUPER")}
              ${classChip("military", "MILITARY")}
            </div>
            <select style="padding:5px 8px;background:#101820;color:#e2e8f0;border:1px solid #334155;border-radius:5px;font-size:11px;font-weight:700;"
              onchange="window.__GAME__.ui.garageSort=this.value; window.__GAME__.ui.renderGarage();">
              <option value="price_asc" ${gSort === "price_asc" ? "selected" : ""}>Price ↑</option>
              <option value="price_desc" ${gSort === "price_desc" ? "selected" : ""}>Price ↓</option>
              <option value="hp_desc" ${gSort === "hp_desc" ? "selected" : ""}>Power ↓</option>
              <option value="name_asc" ${gSort === "name_asc" ? "selected" : ""}>A–Z</option>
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
          : `<div class="info-box muted" style="text-align:center;padding:24px;">No vehicles match your filter.</div>`;
      }
      body.innerHTML = tutBannerHtml + serviceStripHtml + html;
      return;
    }

    // 2. PARTS & REPAIR (Live 3D X-Ray + 4 Clean CPM2 Categories + Secondary 2D Toggle)
    if (this.garageTab === "blueprint" || this.garageTab === "engine" || this.garageTab === "transmission" || this.garageTab === "suspension") {
      if (this.garageTab !== "blueprint") this.garageTab = "blueprint";
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderWorkbench(this, vs, spec, totalRepairCost, fuelCost);
      if (KK.GarageBlueprint.mount3D) KK.GarageBlueprint.mount3D(vs, spec, this.selectedModuleId || "engine_swap");
      return;
    }

    // 3. EXTERIOR (Live 3D Showroom + Clean Sub-Tabs, Tank-Aware)
    if (this.garageTab === "cosmetics") {
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderCosmeticsStudio(this, vs, spec);
      if (KK.GarageBlueprint.mount3D) KK.GarageBlueprint.mount3D(vs, spec, null, { showroom: true });
      return;
    }

    // 4. TUNING & DYNO (Live 3D Stance/Fitment Preview + Live Dyno + Zero Duplicate Sliders)
    if (this.garageTab === "tuning") {
      body.innerHTML = tutBannerHtml + serviceStripHtml + KK.GarageBlueprint.renderTuningStudio(this, vs, spec);
      if (KK.GarageBlueprint.mount3D) KK.GarageBlueprint.mount3D(vs, spec, null, { showroom: true });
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
  _stopWardrobePreview() {
    if (this._wbRaf) { cancelAnimationFrame(this._wbRaf); this._wbRaf = null; }
    if (this._wbAvatar && this._wbAvatar.userData && this._wbAvatar.userData.dispose) {
      this._wbAvatar.userData.dispose();
    }
    this._wbAvatar = null;
    if (this._wbRenderer) {
      try { this._wbRenderer.dispose(); } catch (_) {}
      this._wbRenderer = null;
    }
  },

  _mountWardrobePreview() {
    this._stopWardrobePreview();
    const host = document.getElementById("wb-3d-preview");
    if (!host || !window.THREE || !KK.AvatarBuilder) return;
    const w = 220, h = 275;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.domElement.style.cursor = "grab";
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(34, w / h, 0.1, 20);
    if (typeof this._wbZoom !== "number") this._wbZoom = 3.05;
    if (typeof this._wbYaw !== "number") this._wbYaw = 0.25;

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const key = new THREE.DirectionalLight(0xfff5e6, 0.95);
    key.position.set(2.5, 4, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-2.5, 2, -2.5);
    scene.add(rim);

    // Stylish studio pedestal disc
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
    );
    ped.position.y = -0.04;
    scene.add(ped);

    const g = this.game;
    this._wbRenderer = renderer;
    this._wbScene = scene;
    this._wbCam = cam;
    this._wbAvatar = null;
    this._refreshWardrobeAvatarMesh();

    // Interactive Click-and-Drag 360° Spin + Scroll-Wheel Zoom!
    let dragging = false, lastX = 0, manualHoldUntil = 0;
    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      manualHoldUntil = performance.now() + 3000;
      dom.style.cursor = "grabbing";
      if (dom.setPointerCapture) { try { dom.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    dom.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      this._wbYaw += dx * 0.015;
      manualHoldUntil = performance.now() + 3000;
    });
    const endDrag = () => { dragging = false; dom.style.cursor = "grab"; };
    dom.addEventListener("pointerup", endDrag);
    dom.addEventListener("pointercancel", endDrag);
    dom.addEventListener("wheel", (e) => {
      e.preventDefault();
      this._wbZoom = Math.max(1.55, Math.min(3.55, this._wbZoom + Math.sign(e.deltaY) * 0.22));
    }, { passive: false });

    let walkP = 0;
    const tick = () => {
      if (!document.getElementById("wb-3d-preview") || this.activeModal !== "account") {
        this._stopWardrobePreview();
        return;
      }
      const nowMs = performance.now();
      if (!dragging && nowMs > manualHoldUntil) this._wbYaw += 0.008;
      const curAv = this._wbAvatar;
      if (curAv) {
        curAv.rotation.y = this._wbYaw;
        const pose = this._wbPose || "idle";
        if (curAv.userData && curAv.userData.animate) {
          if (pose === "sprint") {
            walkP += 0.22;
            curAv.userData.animate(walkP, true, false, false, true, null, { dt: 0.016 });
          } else if (pose === "wave") {
            curAv.userData.animate(0, false, false, false, false, null, { dt: 0.016, emote: "wave", emoteTimer: 1 });
          } else {
            curAv.userData.animate(0, false, false, false, false, null, { dt: 0.016 });
          }
        }
      }
      // Smoothly lift camera focus toward head/face when zoomed in!
      const zFrac = Math.max(0, Math.min(1, (3.05 - this._wbZoom) / 1.5));
      cam.position.set(0, 1.05 + zFrac * 0.44, this._wbZoom);
      cam.lookAt(0, 0.92 + zFrac * 0.44, 0);
      renderer.render(scene, cam);
      this._wbRaf = requestAnimationFrame(tick);
    };
    tick();
  },

  _refreshWardrobeAvatarMesh() {
    if (!this._wbScene || !KK.AvatarBuilder) return;
    if (this._wbAvatar) {
      this._wbScene.remove(this._wbAvatar);
      if (this._wbAvatar.userData && this._wbAvatar.userData.dispose) {
        try { this._wbAvatar.userData.dispose(); } catch (_) {}
      }
      this._wbAvatar = null;
    }
    const g = this.game;
    const prof = Object.assign({}, KK.DEFAULT_CHARACTER || {}, g.characterProfile || {});
    const cs = (g.network && g.network.callsign) || "DRIVER";
    const av = KK.AvatarBuilder.buildHumanAvatar(cs, 0x38bdf8, prof, { hideTag: true });
    av.rotation.y = this._wbYaw || 0.25;
    this._wbScene.add(av);
    this._wbAvatar = av;
  },

  _wardrobeSet(patch, forcePanelRefresh = false) {
    const g = this.game;
    if (g && g.applyCharacterProfile) g.applyCharacterProfile(patch);
    this._refreshWardrobeAvatarMesh();
    const panel = document.getElementById("wb-panel-body");
    if (!panel) {
      this.renderAccountModal();
      return;
    }
    const keys = Object.keys(patch || {});
    if (forcePanelRefresh || patch.gender !== undefined) {
      this._renderWardrobePanelOnly(true);
      return;
    }
    // Zero-scroll-reset, zero-flicker IN-PLACE chip & color sync!
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const v = String(patch[k]);
      panel.querySelectorAll(`[data-wfield="${k}"]`).forEach((btn) => {
        btn.classList.toggle("primary", btn.dataset.wval === v);
      });
      panel.querySelectorAll(`input[data-wcol="${k}"]`).forEach((inp) => {
        if (inp.value !== v) inp.value = v;
      });
    }
  },

  _wardrobeSwitchSubTab(tabId) {
    this._wbSubTab = tabId;
    document.querySelectorAll("[data-wbsubtab]").forEach((b) => {
      b.classList.toggle("primary", b.dataset.wbsubtab === tabId);
    });
    this._renderWardrobePanelOnly(false);
  },

  _wardrobeSetPose(poseId) {
    this._wbPose = poseId;
    document.querySelectorAll("[data-wbpose]").forEach((b) => {
      b.classList.toggle("primary", b.dataset.wbpose === poseId);
    });
  },

  _wardrobeRandomize() {
    const cat = KK.AVATAR_CATALOG || {};
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const skins = ["#f7d5ba", "#e3b38a", "#c68b59", "#8d5524", "#ffdbac", "#f1c27d"];
    const hairs = ["#1b1512", "#4a2c16", "#d9a036", "#c93b2b", "#38bdf8", "#ec4899", "#a855f7", "#f8fafc", "#22c55e"];
    const cols  = ["#ef4444", "#38bdf8", "#22c55e", "#f59e0b", "#a855f7", "#ec4899", "#1e293b", "#f8fafc", "#0f766e", "#f97316"];
    const gender = Math.random() < 0.5 ? "male" : "female";
    const faces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === gender || f.gender === "any");
    this._wardrobeSet({
      gender,
      bodyType: pick(cat.bodyTypes || [{ id: "standard" }]).id,
      faceId: pick(faces.length ? faces : [{ id: "m_smirk" }]).id,
      hairStyle: pick(cat.hairStyles || [{ id: "spiky" }]).id,
      outerwear: pick(cat.outerwear || [{ id: "hoodie" }]).id,
      hatStyle: pick((cat.hats || [{ id: "none" }]).filter((it) => !it.devOnly)).id,
      eyewear: Math.random() < 0.65 ? pick(cat.eyewear || [{ id: "none" }]).id : "none",
      backItem: Math.random() < 0.75 ? pick((cat.backItems || [{ id: "none" }]).filter((it) => !it.devOnly)).id : "none",
      neckItem: Math.random() < 0.65 ? pick(cat.neckItems || [{ id: "none" }]).id : "none",
      waistItem: Math.random() < 0.60 ? pick(cat.waistItems || [{ id: "none" }]).id : "none",
      auraItem: Math.random() < 0.55 ? pick((cat.auraItems || [{ id: "none" }]).filter((it) => !it.devOnly)).id : "none",
      skinColor: pick(skins),
      hairColor: pick(hairs),
      shirtColor: pick(cols),
      outerwearColor: pick(cols),
      pantsColor: pick(["#1e293b", "#0f172a", "#334155", "#3b82f6", "#78350f", "#f8fafc"]),
      shoeColor: pick(cols),
      hatColor: pick(cols),
      accentColor: pick(["#38bdf8", "#f43f5e", "#facc15", "#2de08b", "#c084fc", "#fb923c"])
    }, true);
    this.toast("🎲 Randomized Character Outfit!");
  },

  _wardrobeOutfitSlot(slotIdx, mode) {
    let slots = [];
    try { slots = JSON.parse(localStorage.getItem("kk_saved_outfits_v1") || "[]"); } catch (_) {}
    if (!Array.isArray(slots)) slots = [];
    const g = this.game;
    if (mode === "save") {
      slots[slotIdx] = Object.assign({}, KK.DEFAULT_CHARACTER || {}, g.characterProfile || {});
      try { localStorage.setItem("kk_saved_outfits_v1", JSON.stringify(slots)); } catch (_) {}
      this.toast(`💾 Saved current outfit to Slot #${slotIdx + 1}!`);
      const btn = document.querySelector(`[data-wbslot="${slotIdx}"]`);
      if (btn) btn.textContent = `👔 #${slotIdx + 1} ✓`;
    } else if (slots[slotIdx]) {
      this._wardrobeSet(slots[slotIdx], true);
      this.toast(`👔 Equipped Saved Outfit #${slotIdx + 1}!`);
    } else {
      this.toast(`Slot #${slotIdx + 1} is empty — click SAVE first!`, true);
    }
  },

  _buildWardrobePanelHtml() {
    const g = this.game;
    const prof = Object.assign({}, KK.DEFAULT_CHARACTER || {}, g.characterProfile || {});
    const cat = KK.AVATAR_CATALOG || {};
    const faces = (KK.CHARACTER_FACES || []).filter((f) => f.gender === prof.gender || f.gender === "any");
    const canSeeDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser()) ||
      String((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "").trim().toLowerCase() === "silver";
    const subTab = this._wbSubTab || "hair";
    const mkChips = (key, items, fb) => `
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">
        ${(items || []).filter((it) => !it.devOnly || canSeeDev).map((it) => {
          const act = (prof[key] || fb) === it.id;
          const devSt = it.devOnly ? 'style="border-color:#facc15;color:#fde047;box-shadow:0 0 8px rgba(250,204,21,0.35);font-size:11px;padding:5px 8px;"' : 'style="font-size:11px;padding:5px 8px;"';
          return `<button class="btn small ${act ? "primary" : ""}" data-wfield="${key}" data-wval="${it.id}" ${devSt} onclick="window.__GAME__.ui._wardrobeSet({${key}:'${it.id}'});">${it.icon ? it.icon + " " : ""}${it.name}${it.devOnly ? " [DEV]" : ""}</button>`;
        }).join("")}
      </div>`;
    const mkCol = (label, key) => `
      <label style="display:flex;align-items:center;justify-content:space-between;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.08);border-radius:6px;padding:6px 9px;font-size:11px;cursor:pointer;">
        <span>${label}</span>
        <input type="color" data-wcol="${key}" value="${prof[key] || "#38bdf8"}" style="width:28px;height:20px;border:none;background:none;cursor:pointer;" onchange="window.__GAME__.ui._wardrobeSet({${key}:this.value});" />
      </label>`;
    const lbl = (txt) => `<div style="font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:0.7px;margin-bottom:5px;font-weight:700;">${txt}</div>`;
    const gKey = prof.gender === "female" ? "female" : "male";

    if (subTab === "body") {
      return `
        ${lbl("Body Preset")}
        ${mkChips("bodyType", cat.bodyTypes, "standard")}
        ${lbl("Frame")}
        ${mkChips("gender", [{ id: "male", name: "Masculine" }, { id: "female", name: "Feminine" }], "male")}`;
    } else if (subTab === "face") {
      return `
        ${lbl(`Face Expressions (${faces.length})`)}
        <div id="wb-gear-scroll" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-height:330px;overflow-y:auto;padding-right:4px;">
          ${faces.map((f) => {
            const act = prof.faceId === f.id;
            return `<button class="btn small ${act ? "primary" : ""}" data-wfield="faceId" data-wval="${f.id}" style="font-size:11px;padding:7px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;" onclick="window.__GAME__.ui._wardrobeSet({faceId:'${f.id}'});"><span style="font-size:18px;">${f.icon || "🙂"}</span><span>${f.name}</span></button>`;
          }).join("")}
        </div>`;
    } else if (subTab === "hair") {
      return `
        ${lbl("10 Sculpted 3D Hairstyles")}
        ${mkChips("hairStyle", cat.hairStyles, "spiky")}
        ${lbl("Quick Hair & Skin Tone")}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${mkCol("Hair Color", "hairColor")}
          ${mkCol("Skin Tone", "skinColor")}
        </div>`;
    } else if (subTab === "clothes") {
      return `
        <div id="wb-gear-scroll" style="max-height:345px;overflow-y:auto;padding-right:4px;">
          ${lbl("3D Layered Outerwear")}
          ${mkChips("outerwear", cat.outerwear, "hoodie")}
          ${lbl("Top Patterns (10)")}
          ${mkChips("shirtPattern", (KK.SHIRT_PATTERNS && KK.SHIRT_PATTERNS[gKey]) || [], "m_top_racer")}
          ${lbl("Bottom Patterns (10)")}
          ${mkChips("pantsPattern", (KK.PANTS_PATTERNS && KK.PANTS_PATTERNS[gKey]) || [], "m_bot_cargo")}
        </div>`;
    } else if (subTab === "gear") {
      return `
        <div id="wb-gear-scroll" style="max-height:345px;overflow-y:auto;padding-right:4px;">
          ${lbl("Hats & Headwear")}
          ${mkChips("hatStyle", cat.hats, "none")}
          ${lbl("Eyewear & Face Gear")}
          ${mkChips("eyewear", cat.eyewear, "none")}
          ${lbl("Back Gear, Wings & Cape")}
          ${mkChips("backItem", cat.backItems, "none")}
          ${lbl("Neck & Shoulder Buddies")}
          ${mkChips("neckItem", cat.neckItems, "none")}
          ${lbl("Waist & Hip Gear")}
          ${mkChips("waistItem", cat.waistItems, "none")}
          ${lbl("Auras & Trails")}
          ${mkChips("auraItem", cat.auraItems, "none")}
        </div>`;
    }
    return `
      ${lbl("Full 8-Slot Color Palette")}
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:7px;">
        ${mkCol("Skin Tone", "skinColor")}
        ${mkCol("Hair Color", "hairColor")}
        ${mkCol("Shirt Color", "shirtColor")}
        ${mkCol("Jacket / Hoodie", "outerwearColor")}
        ${mkCol("Pants Color", "pantsColor")}
        ${mkCol("Shoes Color", "shoeColor")}
        ${mkCol("Hat Color", "hatColor")}
        ${mkCol("Neon / Accent", "accentColor")}
      </div>`;
  },

  _renderWardrobePanelOnly(preserveScroll = true) {
    const panel = document.getElementById("wb-panel-body");
    if (!panel) return;
    const scBefore = document.getElementById("wb-gear-scroll");
    const savedScroll = (preserveScroll && scBefore) ? scBefore.scrollTop : 0;
    panel.innerHTML = this._buildWardrobePanelHtml();
    if (preserveScroll && savedScroll > 0) {
      const scAfter = document.getElementById("wb-gear-scroll");
      if (scAfter) scAfter.scrollTop = savedScroll;
    }
  },

  async renderAccountModal() {
    const el = document.getElementById("account-content");
    if (!el) return;
    const g = this.game;
    const tab = this._accountTab || "wardrobe";
    const curCs = ((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER").replace(/"/g, "&quot;");

    const tabBar = `
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <button class="btn small ${tab === "wardrobe" ? "primary" : ""}" onclick="window.__GAME__.ui._accountTab='wardrobe'; window.__GAME__.ui.renderAccountModal();">🎨 WARDROBE STUDIO</button>
        <button class="btn small ${tab === "profile" ? "primary" : ""}" onclick="window.__GAME__.ui._accountTab='profile'; window.__GAME__.ui.renderAccountModal();">👤 CALLSIGN &amp; LEADERBOARD</button>
      </div>`;

    if (tab === "wardrobe") {
      const subTab = this._wbSubTab || "hair";
      const subTabs = [
        { id: "body",    label: "🧍 Body" },
        { id: "face",    label: "😀 Face" },
        { id: "hair",    label: "💇 Hair" },
        { id: "clothes", label: "👕 Clothes" },
        { id: "gear",    label: "🎩 Gear" },
        { id: "colors",  label: "🎨 Colors" }
      ];
      let savedSlots = [];
      try { savedSlots = JSON.parse(localStorage.getItem("kk_saved_outfits_v1") || "[]"); } catch (_) {}
      const pose = this._wbPose || "idle";

      el.innerHTML = `
        ${tabBar}
        <div style="display:grid;grid-template-columns:235px 1fr;gap:14px;align-items:start;">
          <div class="info-box" style="text-align:center;padding:10px;">
            <div style="font-weight:800;font-size:12px;color:#38bdf8;letter-spacing:0.8px;margin-bottom:2px;">LIVE 3D AVATAR STUDIO</div>
            <div style="font-size:9px;color:#94a3b8;margin-bottom:4px;">Drag to spin • Scroll to zoom</div>
            <div id="wb-3d-preview" style="width:220px;height:275px;margin:0 auto;border-radius:10px;background:radial-gradient(circle at 50% 35%, rgba(56,189,248,0.22), rgba(15,23,42,0.92));overflow:hidden;"></div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:6px;">
              ${[{ id: "idle", lbl: "🧍 Idle" }, { id: "sprint", lbl: "🏃 Run" }, { id: "wave", lbl: "👋 Wave" }].map((ps) =>
                `<button class="btn small ${pose === ps.id ? "primary" : ""}" data-wbpose="${ps.id}" style="font-size:10px;padding:4px 2px;" onclick="window.__GAME__.ui._wardrobeSetPose('${ps.id}');">${ps.lbl}</button>`
              ).join("")}
            </div>
            <button class="btn primary small" style="width:100%;margin-top:6px;" onclick="window.__GAME__.ui._wardrobeRandomize();">🎲 RANDOMIZE DRIP</button>
            <div style="margin-top:8px;text-align:left;">
              <div class="small muted" style="font-size:10px;margin-bottom:4px;">SAVED OUTFIT SLOTS (4):</div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
                ${[0, 1, 2, 3].map((si) => `
                  <div style="display:flex;gap:2px;">
                    <button class="btn small" data-wbslot="${si}" style="flex:1;font-size:10px;padding:4px 3px;" onclick="window.__GAME__.ui._wardrobeOutfitSlot(${si},'wear');">👔 #${si + 1}${savedSlots[si] ? " ✓" : ""}</button>
                    <button class="btn small" style="font-size:10px;padding:4px 5px;" title="Save current outfit to Slot #${si + 1}" onclick="window.__GAME__.ui._wardrobeOutfitSlot(${si},'save');">💾</button>
                  </div>`).join("")}
              </div>
            </div>
          </div>

          <div class="info-box" style="padding:12px;">
            <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-bottom:12px;">
              ${subTabs.map((t) => `<button class="btn small ${subTab === t.id ? "primary" : ""}" data-wbsubtab="${t.id}" style="font-size:11px;padding:6px 4px;" onclick="window.__GAME__.ui._wardrobeSwitchSubTab('${t.id}');">${t.label}</button>`).join("")}
            </div>
            <div id="wb-panel-body" style="min-height:330px;">${this._buildWardrobePanelHtml()}</div>
          </div>
        </div>`;

      setTimeout(() => this._mountWardrobePreview(), 20);
      return;
    }

    this._stopWardrobePreview();
    el.innerHTML = `
      ${tabBar}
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
      { id: "gorge_med_sprint", title: "Rally Express Medical Sprint — Gorge", fromTown: 0, toTown: 3, cargoType: "medical", units: 2, reward: 26000, desc: "Perfect for Sabeeru Boxer / Molibition Revolution / Groundover Monarch — high-speed medical sprint across Krasny Gorge!" },
      { id: "taiga_timber_gen", title: "Heavy Generator Expedition — Black Timber", fromTown: 1, toTown: 4, cargoType: "generator", units: 4, reward: 38000, desc: "Massive multi-ton generator haul through knee-deep mud bogs & deer-infested taiga." },
      { id: "volchya_extreme", title: "45km Extreme Frontier Run — Volchya Outpost", fromTown: 0, toTown: 7, cargoType: "generator", units: 3, reward: 62000, desc: "True long-haul 100km-scale Slavic madness across rivers, mud, and mountain passes." },
      { id: "taiga_log_haul", title: "Heavy Timber Log Run (Requires Log Trailer or Kamstroy)", fromTown: 1, toTown: 0, cargoType: "logs", units: 4, reward: 22500, desc: "Haul giant felled pine logs out of Klaxon Stalker forest! Buy/hitch a Log Trailer below OR drive a Kamstroy K-4310!" },
      { id: "vulkan_log_expedition", title: "Volcanic Geothermal Timber & Drill Haul (T-Rex Zone)", fromTown: 0, toTown: 9, cargoType: "logs", units: 4, reward: 34000, desc: "Deliver massive support logs into smoking Mt. Vulkan Caldera! Requires Log Trailer or Kamstroy." },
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
      { id: "pindad_armor_parts", title: "DT Trindad Factory Armor Parts (Pulau Batu Api -> Zolotoy City)", fromTown: 27, toTown: 11, cargoType: "generator", units: 3, reward: 89000, desc: "Deliver precision Macan/Biawak drivetrain assemblies from DT Trindad Works on Pulau Batu Api to Zolotoy!" },
      { id: "coral_cay_grey_night", title: "Grey-Market Night Run (Coral Cay -> Kampung Nelayan)", fromTown: 13, toTown: 22, cargoType: "contraband", units: 3, reward: 86000, desc: "Slip unmanifested northern alloy parts past Pulau Naga searchlights from Coral Smuggler's Cay to Tropika's isolated west-coast fishing village!" },
      // Additional Intra-Island Regional Runs (Tropika, Zolotoy Savanna & Arctic) + Long Inter-Island Sea/Air Routes!
      { id: "tropika_volcano_cloves", title: "Gunung Api Clove & Spice Express (Palma Bay -> Danau Merah)", fromTown: 10, toTown: 16, cargoType: "spices_rice", units: 3, reward: 29500, desc: "Intra-island Tropika mountain switchback climb! Haul fresh spices past Desa Kabut & Gunung Api to Danau Merah crater lake." },
      { id: "tropika_bamboo_timber", title: "Bukit Bambu Highland Timber Haul (Kampung Nelayan -> Bukit Bambu)", fromTown: 22, toTown: 24, cargoType: "standard", units: 3, reward: 24000, desc: "Tight muddy Tropika village-to-village climb from the west coast stilt harbor up into the misty bamboo pass." },
      { id: "savanna_metro_express", title: "Zolotoy Ring Expressway VIP Freight (Solnechny -> Zolotoy City)", fromTown: 17, toTown: 11, cargoType: "fragile", units: 3, reward: 34000, desc: "High-speed paved Savanna highway run from Solnechny sky-villas straight into Zolotoy Metropolis." },
      { id: "arctic_radar_supply", title: "Polar Whiteout Radar Supply (Borey Port -> Kholodnyy Peak)", fromTown: 12, toTown: 21, cargoType: "fuel_drums", units: 3, reward: 41000, desc: "Brutal sub-zero Severnyy Arctic climb from Borey Icebreaker Port up to the frozen summit radar array." },
      { id: "mainland_zolotoy_freight", title: "Trans-Oceanic Heavy Freight (Kamenka HQ -> Zolotoy City)", fromTown: 0, toTown: 11, cargoType: "generator", units: 4, reward: 115000, desc: "Epic inter-island cross-ocean logistics run! Ferry heavy Oblast generators from Mainland HQ to Zolotoy Metropolis." },
      { id: "mainland_tropika_med", title: "Oblast-Tropika Emergency Aid (Kamenka HQ -> Palma Bay)", fromTown: 0, toTown: 10, cargoType: "medical", units: 3, reward: 104000, desc: "Urgent cross-ocean medical resupply from Oblast Mainland across the southern sea to Ostrov Tropika." },
      { id: "site140_arctic_salvage", title: "Pepel-140 Core Salvage Crossing (Chernograd-0 -> Borey Port)", fromTown: 14, toTown: 12, cargoType: "contraband", units: 3, reward: 155000, desc: "Extreme radioactive inter-island sea crossing from Chernograd-0 Bunker across the polar straits to Borey!" },
      // v32.1.3 OSTROV PEPEL-140 HIGH-PAYOUT EXCLUSION ZONE HAZARD CONTRACTS!
      { id: "pepel_czd_airlift", title: "☢ Dead-Zone Isotope Airlift (Chernograd-0 -> CZD Airfield)", fromTown: 14, toTown: 38, cargoType: "contraband", units: 3, reward: 115000, desc: "High-hazard tunnel sprint through the East Mountain Tunnel from Chernograd-0 Bunker to CZD Air Freight Hub. Watch for Plakuchiy after dusk!" },
      { id: "pepel_unit4_rods", title: "☢ Spent Core Rods Extraction (Unit-4 Reactor -> Chernograd-0)", fromTown: 39, toTown: 14, cargoType: "fragile", units: 3, reward: 145000, desc: "Haul hot spent graphite fuel canisters out of Vostochny Unit-4 through the North Reactor Pass Tunnel into Chernograd-0 Bunker!" },
      { id: "pepel_lead_convoy", title: "☢ Containment Lead-Shielding Convoy (Borey Port -> Unit-4 Reactor)", fromTown: 12, toTown: 39, cargoType: "generator", units: 4, reward: 220000, desc: "Massive cross-sea heavy hazard run bringing lead shielding plates from Borey Port straight to Vostochny Unit-4's breached core!" },
      { id: "pepel_cherenkov_vip", title: "☢ Black-Market Cherenkov Isotope Run (Unit-4 Reactor -> Zolotoy City)", fromTown: 39, toTown: 11, cargoType: "contraband", units: 4, reward: 265000, desc: "The highest-paying contraband haul in the archipelago! Extract glowing Unit-4 isotopes from Ostrov Pepel-140 and deliver them to Zolotoy Mega-City!" },
      // Phase 7: Expanded Regional & Hub-to-Hub Freight Network (60+ total routes!)
      { id: "east_to_rzhavsk", title: "East Outpost -> Rzhavsk Parts Shuttle", fromTown: 1, toTown: 2, cargoType: "standard", units: 3, reward: 11400, desc: "Regional repair parts shuttle from Kamenka Outpost East down to Rzhavsk Basin." },
      { id: "rzhavsk_to_hq", title: "Rzhavsk Scrap & Salvage Return", fromTown: 2, toTown: 0, cargoType: "standard", units: 4, reward: 16800, desc: "Backhaul industrial steel drums & salvaged axles from Rzhavsk back to Kamenka HQ." },
      { id: "rzhavsk_to_gorge", title: "Basin Diesel Tanker Run -> Krasny Gorge", fromTown: 2, toTown: 3, cargoType: "fuel_drums", units: 4, reward: 24000, desc: "Deliver refined diesel barrels from Rzhavsk Depot up to Krasny Gorge Relay." },
      { id: "gorge_to_hq", title: "Krasny Gorge Ore Samples -> HQ", fromTown: 3, toTown: 0, cargoType: "fragile", units: 3, reward: 25500, desc: "Assayed geological samples from Krasny Gorge back to Kamenka HQ." },
      { id: "gorge_to_klyuchi", title: "Gorge -> Klyuchi Alpine Clinic Supply", fromTown: 3, toTown: 5, cargoType: "medical", units: 3, reward: 28500, desc: "Urgent cold-chain clinic crates up the mountain road to Klyuchi." },
      { id: "cherny_to_hq", title: "Cherny Les Timber Mill -> Kamenka HQ", fromTown: 4, toTown: 0, cargoType: "logs", units: 4, reward: 28000, desc: "Fresh-cut taiga logs hauled straight from Cherny Les lumberyard to HQ." },
      { id: "cherny_to_volchya", title: "Taiga Generator Support -> Volchya", fromTown: 4, toTown: 7, cargoType: "generator", units: 3, reward: 42000, desc: "Heavy backup generators for Volchya Frontier Outpost." },
      { id: "klyuchi_to_hq", title: "Klyuchi Mountain Spring Kegs -> HQ", fromTown: 5, toTown: 0, cargoType: "beer", units: 4, reward: 22000, desc: "High-altitude craft brew kegs heading down the switchbacks to Kamenka HQ." },
      { id: "klyuchi_to_vulkan", title: "Seismic Sensors -> Mt. Vulkan Caldera", fromTown: 5, toTown: 9, cargoType: "fragile", units: 3, reward: 36000, desc: "Delicate volcanic tremor sensors bound for the Mt. Vulkan monitoring camp." },
      { id: "sands_to_hq", title: "Red Sands Refinery Drums -> HQ", fromTown: 6, toTown: 0, cargoType: "fuel_drums", units: 4, reward: 32000, desc: "Desert refinery fuel drums crossing Red Sands back to Kamenka HQ." },
      { id: "sands_to_volchya", title: "Red Sands -> Volchya Supply Convoy", fromTown: 6, toTown: 7, cargoType: "standard", units: 4, reward: 29000, desc: "Dry rations and spare tires for Volchya Outpost." },
      { id: "volchya_to_hq", title: "Volchya Frontier Return Freight -> HQ", fromTown: 7, toTown: 0, cargoType: "standard", units: 4, reward: 44000, desc: "Long-haul frontier return cargo from Volchya back to Kamenka HQ." },
      { id: "vulkan_to_hq", title: "Geothermal Core Samples -> Kamenka HQ", fromTown: 9, toTown: 0, cargoType: "fragile", units: 3, reward: 39000, desc: "Pressurized volcanic core samples from Mt. Vulkan to HQ labs." },
      { id: "port_hq_to_savanna", title: "Kamenka HQ -> Savanna Marina Express", fromTown: 0, toTown: 19, cargoType: "standard", units: 4, reward: 96000, desc: "Cross-sea container freight from Mainland HQ to Zolotoy Savanna Marina." },
      { id: "palma_to_nelayan", title: "Palma Bay -> Kampung Nelayan Coastal Run", fromTown: 10, toTown: 22, cargoType: "standard", units: 3, reward: 16500, desc: "Coastal island provisions from Palma Bay Port to Kampung Nelayan." },
      { id: "palma_to_bambu", title: "Palma Bay -> Bukit Bambu Diesel Supply", fromTown: 10, toTown: 24, cargoType: "fuel_drums", units: 3, reward: 21000, desc: "Generator diesel barrels up the Tropika jungle road to Bukit Bambu." },
      { id: "palma_to_zolotoy", title: "Palma Bay -> Zolotoy City Spice Export", fromTown: 10, toTown: 11, cargoType: "spices_rice", units: 4, reward: 88000, desc: "Maritime spice & coffee export across the strait to Zolotoy Metropolis." },
      { id: "danau_to_palma", title: "Danau Merah Highland Coffee -> Palma Bay", fromTown: 16, toTown: 10, cargoType: "spices_rice", units: 3, reward: 24000, desc: "Downhill volcanic-soil coffee harvest back to Palma Bay export dock." },
      { id: "bambu_to_palma", title: "Bukit Bambu Timber Logs -> Palma Bay", fromTown: 24, toTown: 10, cargoType: "logs", units: 4, reward: 27000, desc: "Tropical hardwood logs down to Palma Bay shipyard." },
      { id: "zolotoy_to_solnechny", title: "Zolotoy City -> Solnechny Luxury Freight", fromTown: 11, toTown: 17, cargoType: "fragile", units: 3, reward: 26000, desc: "Express luxury electronics & glasswork out to Solnechny Villas." },
      { id: "zolotoy_to_steppe", title: "Zolotoy City -> Steppe Logistics Parts", fromTown: 11, toTown: 18, cargoType: "generator", units: 4, reward: 34000, desc: "Heavy turbine parts from Zolotoy Industrial Ring to Steppe Logistics." },
      { id: "zolotoy_to_marina", title: "Zolotoy City -> Savanna Marina Bunkering", fromTown: 11, toTown: 19, cargoType: "fuel_drums", units: 4, reward: 22000, desc: "Marine bunker fuel drums to Savanna Marina piers." },
      { id: "zolotoy_to_hq", title: "Zolotoy City -> Kamenka HQ High-Tech Cargo", fromTown: 11, toTown: 0, cargoType: "fragile", units: 4, reward: 118000, desc: "Precision avionics & industrial crates back across the ocean to Mainland HQ." },
      { id: "marina_to_zolotoy", title: "Savanna Marina -> Zolotoy City Import", fromTown: 19, toTown: 11, cargoType: "standard", units: 4, reward: 21000, desc: "Freshly unloaded harbor containers bound for Zolotoy Downtown." },
      { id: "steppe_to_zolotoy", title: "Steppe Logistics -> Zolotoy City Grain & Parts", fromTown: 18, toTown: 11, cargoType: "standard", units: 4, reward: 24500, desc: "Bulk regional freight along the Savanna highway into Zolotoy." },
      { id: "borey_to_hq", title: "Borey Arctic Port -> Kamenka HQ Cryo-Freight", fromTown: 12, toTown: 0, cargoType: "medical", units: 3, reward: 108000, desc: "Polar maritime crossing delivering cryo-preserved supplies to Mainland HQ." },
      { id: "kholodnyy_to_borey", title: "Kholodnyy Peak -> Borey Port Radar Cores", fromTown: 21, toTown: 12, cargoType: "fragile", units: 3, reward: 37500, desc: "Careful downhill ice-road haul of decommissioned radar transceivers." },
      { id: "rempah_to_palma", title: "Pulau Rempah -> Palma Bay Clove Harvest", fromTown: 26, toTown: 10, cargoType: "spices_rice", units: 4, reward: 52000, desc: "Short inter-island spice ferry to Palma Bay." },
      { id: "batu_south_to_north", title: "Desa Karang -> Pulau Batu Api North Port", fromTown: 28, toTown: 27, cargoType: "standard", units: 3, reward: 20500, desc: "Return basalt-ridge haul to Batu Api North harbor." },
      { id: "coral_to_zolotoy", title: "Coral Cay -> Zolotoy Underground Contraband", fromTown: 13, toTown: 11, cargoType: "contraband", units: 4, reward: 112000, desc: "High-risk smuggler freight from Coral Cay straight into Zolotoy." },
      { id: "czd_to_chernograd", title: "☢ CZD Airfield -> Chernograd-0 Rad-Suits", fromTown: 38, toTown: 14, cargoType: "medical", units: 3, reward: 98000, desc: "Emergency radiation suits & potassium iodide through the East Tunnel." },
      { id: "chernograd_to_unit4", title: "☢ Chernograd-0 -> Unit-4 Coolant Drums", fromTown: 14, toTown: 39, cargoType: "fuel_drums", units: 4, reward: 136000, desc: "Heavy borated coolant barrels hauled straight into Unit-4 Sarcophagus." }
    ];
    // Normalize realistic per-unit rate & max capacity on every contract
    for (let i = 0; i < this.availableContracts.length; i++) {
      const ct = this.availableContracts[i];
      if (!ct.ratePerUnit) ct.ratePerUnit = Math.round(ct.reward / Math.max(1, ct.units || 1));
      if (!ct.maxUnits) ct.maxUnits = Math.max(12, Math.min(20, (ct.units || 3) * 4));
    }
  },

  getTownIsland(townId) {
    const id = Number(townId);
    if (id === 14 || id === 38 || id === 39) return { id: "pepel140", name: "Ostrov Pepel-140", badge: "☢️ PEPEL-140", color: "#b8ff3b" };
    if (id >= 0 && id <= 9) return { id: "mainland", name: "Oblast Mainland", badge: "🏔️ MAINLAND", color: "#38bdf8" };
    if (id === 10 || id === 15 || id === 16 || (id >= 22 && id <= 25)) return { id: "tropika", name: "Ostrov Tropika", badge: "🌴 TROPIKA", color: "#2de08b" };
    if (id === 11 || (id >= 17 && id <= 19)) return { id: "savanna", name: "Zolotoy Savanna", badge: "🏙️ SAVANNA", color: "#ffd166" };
    if (id === 12 || id === 20 || id === 21) return { id: "arctic", name: "Severnyy Arctic", badge: "❄️ ARCTIC", color: "#93c5fd" };
    if (id === 13) return { id: "coral_cay", name: "Coral Cay", badge: "🏝️ CORAL CAY", color: "#22d3ee" };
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
          ${(net && net.isHost && net.mode === "wss_host") ? `<button class="btn danger small" onclick="if(window.__GAME__.network.kickPeer('${safePid}')){window.__GAME__.ui.toast('Player kicked from room.');window.__GAME__.ui.renderOnlinePlayers();}">🚫 KICK</button>` : ""}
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

    const maxP = (net && net.maxPlayers) || 10;
    const hostCtrlHtml = (net && net.isHost && net.mode === "wss_host") ? `
      <button class="btn small ${net.isPublic ? "accent" : ""}" onclick="const net=window.__GAME__.network; const pub=net.setRoomPublic(!net.isPublic); const c=document.getElementById('lan-public-chk'); if(c) c.checked=pub; if(net.cb&&net.cb.onStatus) net.cb.onStatus((pub?'PUBLIC: ':'HOSTING: ')+net.roomCode+' (COPY)',true); window.__GAME__.ui.toast(pub?'World listed PUBLIC!':'World set to PRIVATE.'); window.__GAME__.ui.renderOnlinePlayers();">${net.isPublic ? "🌐 PUBLIC" : "🔒 PRIVATE"}</button>
      <button class="btn small ${net.roomLocked ? "warn" : ""}" onclick="const lk=window.__GAME__.network.setRoomLocked(!window.__GAME__.network.roomLocked); const b=document.getElementById('btn-lan-lock'); if(b) b.textContent=lk?'🔒 LOCKED':'🔓 OPEN'; window.__GAME__.ui.toast(lk?'Room LOCKED.':'Room UNLOCKED.'); window.__GAME__.ui.renderOnlinePlayers();">${net.roomLocked ? "🔒 LOCKED" : "🔓 OPEN"}</button>` : "";

    el.innerHTML = `
      <div class="sb-shell">
        <div class="sb-topbar">
          <div class="sb-server-info">
            <span class="sb-live-dot ${isOnline ? "online" : "solo"}"></span>
            <span class="sb-server-title">${isOnline ? `ROOM ${esc(net.roomCode || "LIVE")}` : "SOLO SANDBOX"}</span>
            <span class="sb-count-pill">${totalOnline}/${maxP} ${totalOnline === 1 ? "PLAYER" : "PLAYERS"}</span>
            ${g.weather ? `<span class="sb-env-pill">${g.weather.getTimeString()} • ${esc(g.weather.weather.toUpperCase())}</span>` : ""}
            ${hostCtrlHtml}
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

});
