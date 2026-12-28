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
  },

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
      { act: v.spec.isTracked ? "tracks" : "tires", ico: v.spec.isTracked ? "🛡️" : "⭕", lbl: v.spec.isTracked ? "TRACKS" : `TIRES (${vs.spareTires || 0} SPARE)`, pct: tirePct, tag: v.spec.isTracked ? (tirePct <= 15 ? "SNAPPED" : (tirePct < 50 ? "DAMAGED" : "")) : (blownCnt > 0 ? `${blownCnt} FLAT` : ""), btn: v.spec.isTracked ? "FIX TRACK" : "SWAP" },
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

  _invSilhouetteSvg(kind, color = "#e2e8f0") {
    const s = (paths) => `<svg viewBox="0 0 48 48" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">${paths}</svg>`;
    switch (kind) {
      case "pistol":
        return s(`<path d="M10 17h26v6H24l-2 4h-5l-3 10H9l3-14H10v-6z" fill="${color}"/><rect x="36" y="18" width="4" height="3" fill="${color}" opacity="0.7"/>`);
      case "rifle":
        return s(`<path d="M4 25l8-3h24l2-2h6v3h-6l-2 2H26l1 7h-4l-1-7h-6l-5 6H5l-1-6z" fill="${color}"/><rect x="19" y="18" width="10" height="2.5" rx="1" fill="${color}" opacity="0.7"/>`);
      case "shotgun":
        return s(`<path d="M4 26l9-4h28v3H21l-3 3h-5l-5 5H4v-7z" fill="${color}"/><rect x="20" y="25" width="14" height="3" rx="1" fill="${color}" opacity="0.75"/>`);
      case "heavy":
        return s(`<path d="M4 23h30l3-2h7v5h-7l-3-1H25v8h-7v-8H11l-4 5H4v-7z" fill="${color}"/><rect x="14" y="17" width="14" height="3" rx="1" fill="${color}" opacity="0.75"/>`);
      case "launcher":
        return s(`<path d="M5 21h32l6-3v12l-6-3H5v-6z" fill="${color}"/><rect x="18" y="27" width="4" height="8" rx="1" fill="${color}" opacity="0.8"/><rect x="28" y="27" width="4" height="7" rx="1" fill="${color}" opacity="0.8"/>`);
      case "coffee":
        return s(`<path d="M12 18h18v14a7 7 0 01-7 7h-4a7 7 0 01-7-7V18z" fill="${color}"/><path d="M30 21h4a4 4 0 010 8h-4" stroke="${color}" stroke-width="3.2"/><path d="M16 11c0 2 2 2 2 4M22 10c0 2 2 2 2 4" stroke="${color}" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>`);
      case "croissant":
        return s(`<path d="M9 28c2-9 10-14 15-14s13 5 15 14c-4 3-9 2-15 2s-11 1-15-2z" fill="${color}"/><path d="M18 16l-2 13M30 16l2 13" stroke="#0f172a" stroke-width="2.2" opacity="0.55"/>`);
      case "gelato":
        return s(`<circle cx="24" cy="17" r="9" fill="${color}"/><path d="M16 23h16l-8 19-8-19z" fill="${color}" opacity="0.78"/>`);
      case "borscht":
        return s(`<path d="M8 23h32a16 14 0 01-32 0z" fill="${color}"/><rect x="16" y="37" width="16" height="3" rx="1.5" fill="${color}" opacity="0.8"/><path d="M17 13c0 3 2 3 2 6M24 11c0 3 2 3 2 6M31 13c0 3 2 3 2 6" stroke="${color}" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>`);
      case "pelmeni":
        return s(`<ellipse cx="24" cy="31" rx="17" ry="6" fill="${color}" opacity="0.45"/><path d="M12 27c2-6 8-6 10 0H12zM21 25c2-6 8-6 10 0H21zM27 28c2-6 8-6 10 0H27z" fill="${color}"/>`);
      case "shashlik":
        return s(`<line x1="8" y1="39" x2="40" y2="9" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/><rect x="13" y="25" width="7" height="7" rx="2" transform="rotate(-45 16.5 28.5)" fill="${color}"/><rect x="21" y="17" width="7" height="7" rx="2" transform="rotate(-45 24.5 20.5)" fill="${color}"/><rect x="29" y="10" width="6" height="6" rx="2" transform="rotate(-45 32 13)" fill="${color}"/>`);
      case "pancakes":
        return s(`<ellipse cx="24" cy="33" rx="15" ry="4.5" fill="${color}" opacity="0.75"/><ellipse cx="24" cy="27" rx="14" ry="4.5" fill="${color}" opacity="0.88"/><ellipse cx="24" cy="21" rx="13" ry="4.5" fill="${color}"/><rect x="21" y="15" width="6" height="4" rx="1" fill="#fde047"/>`);
      case "feast":
        return s(`<ellipse cx="24" cy="34" rx="17" ry="5" fill="${color}" opacity="0.45"/><path d="M12 29c0-9 6-14 14-14 7 0 11 5 11 12 0 4-3 6-7 6H16c-2.5 0-4-1.5-4-4z" fill="${color}"/><circle cx="38" cy="20" r="3" fill="${color}" opacity="0.8"/>`);
      case "groceries":
        return s(`<path d="M12 18h24l-2 22H14L12 18z" fill="${color}"/><path d="M17 18v-4a7 7 0 0114 0v4" stroke="${color}" stroke-width="2.8"/><circle cx="19" cy="14" r="3" fill="#22c55e"/><circle cx="29" cy="15" r="2.6" fill="#ef4444"/>`);
      case "flashlight":
        return s(`<path d="M10 20h17l6-4v16l-6-4H10v-8z" fill="${color}"/><path d="M35 18l7-3M35 24h8M35 30l7 3" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>`);
      case "flare":
        return s(`<rect x="20" y="18" width="8" height="22" rx="2" fill="${color}"/><path d="M24 6l3 7 6-2-4 5 5 3-7-1-3 4-3-4-7 1 5-3-4-5 6 2 3-7z" fill="#fb923c"/>`);
      case "tire":
        return s(`<circle cx="24" cy="24" r="15" stroke="${color}" stroke-width="6"/><circle cx="24" cy="24" r="5" fill="${color}" opacity="0.75"/>`);
      case "jerrycan":
        return s(`<path d="M14 14h14l6 6v20H14V14z" fill="${color}"/><rect x="17" y="9" width="9" height="4" rx="1" fill="${color}" opacity="0.8"/><path d="M19 23l10 10M29 23L19 33" stroke="#0f172a" stroke-width="2.6" opacity="0.5"/>`);
      case "wrench":
        return s(`<path d="M31 9a8 8 0 00-7 11L11 33a3 3 0 104 4l13-13a8 8 0 0011-7l-5 5-4-4 5-5a7 7 0 00-4-4z" fill="${color}"/>`);
      case "armor":
        return s(`<path d="M14 10h6l4 4 4-4h6l4 8-4 4v16H14V22l-4-4 4-8z" fill="${color}"/>`);
      case "crate":
        return s(`<rect x="10" y="10" width="28" height="28" rx="3" stroke="${color}" stroke-width="3.2" fill="${color}" fill-opacity="0.25"/><path d="M12 12l24 24M36 12L12 36" stroke="${color}" stroke-width="2.6"/>`);
      default:
        return s(`<rect x="12" y="12" width="24" height="24" rx="4" fill="${color}"/>`);
    }
  },

  renderInventory() {
    const el = document.getElementById("inventory-content");
    if (!el) return;
    const g = this.game, vs = g.vehicle.vState;
    const carrying = g.playerFoot && g.playerFoot.carryingCrate ? g.playerFoot.carryingCrate.cargoType : null;
    const owned = g.ownedWeapons || { mosin: { mag: 5, reserve: 30 } };
    const eqId = g.equippedWeaponId || null;
    const nearTown = g.world && g.playerFoot ? g.world.getNearbyTownInteraction(g.playerFoot.x, g.playerFoot.z) : null;
    const foodInv = g.foodInventory || {};
    const hb = g.homeBuffs || {};

    const activeBuffTags = [];
    if (hb.food && hb.food.timer > 0) activeBuffTags.push(`${hb.food.icon || "🍲"} ${hb.food.name}: ${hb.food.label} (${Math.ceil(hb.food.timer / 60)}m)`);
    if ((hb.wellRested || 0) > 0) activeBuffTags.push(`🛏️ Well-Rested +15% Pay (${Math.ceil(hb.wellRested / 60)}m)`);
    if ((hb.partyHype || 0) > 0) activeBuffTags.push(`🎉 Party Hype +20% Pay (${Math.ceil(hb.partyHype / 60)}m)`);
    if ((hb.poolRefreshed || 0) > 0) activeBuffTags.push(`🏊 Pool Refresh +14% Sprint (${Math.ceil(hb.poolRefreshed / 60)}m)`);

    // Build unified Minecraft-style item slot list!
    const items = [];
    for (const wid of Object.keys(owned)) {
      const w = KK.WEAPONS && KK.WEAPONS[wid];
      const st = owned[wid];
      if (!w || !st) continue;
      const isEq = (eqId === wid);
      const sil = (wid === "makarov" || wid === "deagle" || w.category === "Pistol") ? "pistol"
        : ((wid === "toz34" || wid === "saiga" || w.category === "Shotgun") ? "shotgun"
        : ((wid === "pkm" || wid === "mg3" || w.category === "Heavy") ? "heavy"
        : ((wid === "rpg7" || wid === "igla" || w.category === "Launcher") ? "launcher" : "rifle")));
      items.push({
        key: "w_" + wid, cat: "weapons", name: w.name, badge: `${st.mag}/${st.reserve}`,
        sub: `${w.caliber} • DMG ${w.damage || 30}${w.pellets > 1 ? "×" + w.pellets : ""}`,
        desc: `${w.category} — Mag ${st.mag}/${w.magSize}, Reserve ${st.reserve} rds. [LMB] Fire • [RMB] Aim • [R] Reload.`,
        sil, color: isEq ? "#2de08b" : "#ffd166", active: isEq,
        actions: isEq
          ? `<button class="btn small" onclick="window.__GAME__.reloadEquippedWeapon(); window.__GAME__.ui.renderInventory();">🔄 RELOAD</button>
             <button class="btn warn small" onclick="window.__GAME__.equipWeapon(null)">HOLSTER</button>`
          : `<button class="btn primary small" onclick="window.__GAME__.equipWeapon('${wid}')">🔫 EQUIP</button>`
      });
    }

    for (const rid of (KK.FOOD_RECIPE_ORDER || [])) {
      const rec = KK.FOOD_RECIPES && KK.FOOD_RECIPES[rid];
      if (!rec) continue;
      const qty = foodInv[rid] || 0;
      if (qty <= 0) continue;
      items.push({
        key: "f_" + rid, cat: "food", name: rec.name, badge: `x${qty}`,
        sub: `${rec.buffLabel} (${Math.round((rec.durSec || 300) / 60)}m)`,
        desc: `${rec.desc} Stack: ${qty}/${rec.maxStack || 6}.`,
        sil: rid, color: "#38bdf8", active: false,
        actions: `<button class="btn primary small" onclick="window.__GAME__.eatFoodItem('${rid}')">🍽️ EAT NOW</button>`
      });
    }

    if ((g.groceryCount || 0) > 0) {
      items.push({
        key: "g_groceries", cat: "food", name: "Fresh Mart Groceries", badge: `x${g.groceryCount}`,
        sub: "Solnechny 24/7 Mini-Mart Ingredients",
        desc: "Use at your Home Kitchen stove to cook Gourmet Berry Pancakes & Grandma's Sunday Feast!",
        sil: "groceries", color: "#34d399", active: false,
        actions: `<span class="tag-ok">COOK AT HOME STOVE</span>`
      });
    }

    if ((g.playerArmor || 0) > 0) {
      items.push({
        key: "t_armor", cat: "gear", name: `Body Armor (${Math.round(g.playerArmor)}/${Math.round(g.playerArmorMax || 100)})`, badge: `${Math.round(g.playerArmor)}%`,
        sub: g.playerArmorTier ? g.playerArmorTier.toUpperCase() : "TACTICAL VEST",
        desc: "Absorbs ballistic & cryptid damage while on foot.",
        sil: "armor", color: "#60a5fa", active: true,
        actions: `<span class="tag-ok">WORN</span>`
      });
    }

    items.push({
      key: "t_flashlight", cat: "gear", name: "Tactical LED Flashlight", badge: g.flashlightOn ? "ON" : "OFF",
      sub: "95m Beam • Toggle [L] on foot",
      desc: "High-output tactical beam for exploring dark roads, ruins & forests on foot.",
      sil: "flashlight", color: g.flashlightOn ? "#fde047" : "#94a3b8", active: !!g.flashlightOn,
      actions: `<button class="btn ${g.flashlightOn ? "warn" : "primary"} small" onclick="window.__GAME__.toggleFlashlight(); window.__GAME__.ui.renderInventory();">${g.flashlightOn ? "🔦 TURN OFF [L]" : "🔦 TURN ON [L]"}</button>`
    });

    items.push({
      key: "t_flares", cat: "gear", name: "Road Flares", badge: `x${g.flareCount || 0}`,
      sub: "Repels Skinwalkers • Press [G]",
      desc: "Illuminates dense fog/night, lures Vulkan T-Rex & repels Skinwalkers. Restocks in towns.",
      sil: "flare", color: "#fb923c", active: false,
      actions: `<button class="btn accent small" onclick="window.__GAME__.throwRoadFlare(); window.__GAME__.ui.renderInventory();" ${(g.flareCount || 0) <= 0 ? "disabled" : ""}>🔥 THROW FLARE [G]</button>`
    });

    items.push({
      key: "t_spares", cat: "gear", name: "Spare Tires", badge: `x${vs.spareTires || 0}`,
      sub: "Stored on Vehicle Rack",
      desc: "Walk beside any blown wheel & press [F] to mount a fresh tire.",
      sil: "tire", color: "#cbd5e1", active: false,
      actions: `<span class="tag-ok">${vs.spareTires || 0}x READY</span>`
    });

    items.push({
      key: "t_jerrycan", cat: "gear", name: "Emergency Jerrycan (+18L)", badge: "$120",
      sub: "Engine Bay Refuel",
      desc: "Walk to your vehicle's engine bay & press [F] to refuel or patch.",
      sil: "jerrycan", color: "#f87171", active: false,
      actions: `<span class="tag-ok">FIELD USE</span>`
    });

    items.push({
      key: "t_wrench", cat: "gear", name: "Soviet Field Wrench Kit", badge: "TOOL",
      sub: "Roadside Repair Kit",
      desc: "Patches engine, radiator, lights, tie-rods & hydrolock in the field.",
      sil: "wrench", color: "#94a3b8", active: false,
      actions: `<span class="tag-ok">EQUIPPED</span>`
    });

    if (carrying) {
      items.push({
        key: "t_crate", cat: "gear", name: `Cargo Crate (${carrying.toUpperCase()})`, badge: "HELD",
        sub: "Walk to Truck Bed & Press [F]",
        desc: "Currently carried in hands. Walk to your vehicle bed and press [F] to load.",
        sil: "crate", color: "#f59e0b", active: true,
        actions: `<span class="tag-ok">IN HANDS</span>`
      });
    }

    const tab = this._invTab || "all";
    const filtered = tab === "all" ? items : items.filter((it) => it.cat === tab);
    if (!this._invSelectedKey || !filtered.some((it) => it.key === this._invSelectedKey)) {
      this._invSelectedKey = filtered.length > 0 ? filtered[0].key : null;
    }
    const sel = filtered.find((it) => it.key === this._invSelectedKey) || null;
    const minSlots = Math.max(24, Math.ceil(filtered.length / 6) * 6);

    let gridHtml = "";
    for (let i = 0; i < minSlots; i++) {
      const it = filtered[i];
      if (it) {
        const isSel = sel && sel.key === it.key;
        gridHtml += `
          <button type="button" onclick="window.__GAME__.ui._invSelectedKey='${it.key}'; window.__GAME__.ui.renderInventory();"
            title="${it.name}"
            style="position:relative;aspect-ratio:1/1;background:${isSel ? "rgba(56,189,248,0.22)" : "rgba(15,23,42,0.88)"};
            border:2px solid ${isSel ? "#38bdf8" : (it.active ? "#2de08b" : "#334155")};
            box-shadow:inset 2px 2px 0 rgba(0,0,0,0.65), inset -2px -2px 0 rgba(255,255,255,0.06);
            border-radius:6px;padding:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:border-color 0.12s;">
            <div style="width:42px;height:42px;pointer-events:none;">${this._invSilhouetteSvg(it.sil, it.color)}</div>
            ${it.active ? `<span style="position:absolute;top:4px;left:5px;width:7px;height:7px;border-radius:50%;background:#2de08b;box-shadow:0 0 6px #2de08b;"></span>` : ""}
            <span style="position:absolute;bottom:3px;right:5px;font-family:monospace;font-size:11px;font-weight:800;color:#f8fafc;text-shadow:1px 1px 0 #000;">${it.badge}</span>
          </button>`;
      } else {
        gridHtml += `
          <div style="aspect-ratio:1/1;background:rgba(10,16,28,0.55);border:2px solid #1e293b;
            box-shadow:inset 2px 2px 0 rgba(0,0,0,0.55), inset -2px -2px 0 rgba(255,255,255,0.03);
            border-radius:6px;"></div>`;
      }
    }

    const tabBtn = (id, lbl) => `
      <button type="button" class="btn small ${tab === id ? "primary" : "ghost"}"
        onclick="window.__GAME__.ui._invTab='${id}'; window.__GAME__.ui.renderInventory();">${lbl}</button>`;

    const topNav = `
      <div class="info-box small" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${tabBtn("all", `🎒 ALL (${items.length})`)}
          ${tabBtn("weapons", `🔫 WEAPONS (${Object.keys(owned).length})`)}
          ${tabBtn("food", `🍲 FOOD & MART`)}
          ${tabBtn("gear", `🔧 TOOLS & GEAR`)}
          ${tabBtn("emotes", `💃 EMOTES (${(KK.EMOTES_CATALOG || []).length})`)}
        </div>
        ${nearTown ? `<button class="btn accent small" onclick="window.__GAME__.ui.openModal('gunshop');">🔫 GUN SHOP</button>` : ""}
      </div>`;

    if (tab === "emotes") {
      const emotes = KK.EMOTES_CATALOG || [];
      const quick = (g.getQuickEmotes ? g.getQuickEmotes() : (KK.DEFAULT_QUICK_EMOTES || []));
      const editSlot = (typeof this._emoteEditSlot === "number") ? this._emoteEditSlot : 0;
      const eCat = this._emoteCat || "All";
      const cats = ["All", "Social", "Dance & Party", "Chill & RP", "Fun & Action"];
      const shown = (eCat === "All") ? emotes : emotes.filter((e) => e.cat === eCat);

      el.innerHTML = `
        ${topNav}
        <div class="info-box small" style="margin-bottom:8px;border-color:#38bdf8;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:4px;">
            <b style="color:#38bdf8;">🎡 6-SLOT QUICK RADIAL WHEEL (Left-Click On Foot)</b>
            <span class="muted">Click a slot below, then click <b>+ SLOT #${editSlot + 1}</b> on any emote!</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:5px;">
            ${[0, 1, 2, 3, 4, 5].map((si) => {
              const eid = quick[si] || "wave";
              const ed = emotes.find((e) => e.id === eid) || { icon: "✨", short: eid };
              const act = (si === editSlot);
              return `<button type="button" class="btn small ${act ? "primary" : ""}" style="padding:6px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;"
                onclick="window.__GAME__.ui._emoteEditSlot=${si}; window.__GAME__.ui.renderInventory();">
                <span style="font-size:10px;opacity:0.75;">SLOT ${si + 1}</span>
                <span style="font-size:17px;">${ed.icon}</span>
                <span style="font-size:10px;font-weight:800;">${ed.short}</span>
              </button>`;
            }).join("")}
          </div>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          ${cats.map((c) => `<button type="button" class="btn small ${eCat === c ? "primary" : "ghost"}" style="font-size:11px;padding:4px 8px;" onclick="window.__GAME__.ui._emoteCat='${c}'; window.__GAME__.ui.renderInventory();">${c}</button>`).join("")}
        </div>
        <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;max-height:285px;overflow-y:auto;padding-right:4px;">
          ${shown.map((em) => {
            const inSlot = quick.indexOf(em.id);
            return `
              <div style="background:rgba(15,23,42,0.72);border:1px solid ${inSlot >= 0 ? "#38bdf8" : "rgba(255,255,255,0.10)"};border-radius:8px;padding:8px;display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
                <div style="display:flex;align-items:center;gap:6px;">
                  <span style="font-size:20px;">${em.icon}</span>
                  <div style="min-width:0;">
                    <div style="font-size:11px;font-weight:800;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${em.name}</div>
                    <div style="font-size:9px;color:${inSlot >= 0 ? "#38bdf8" : "#94a3b8"};">${inSlot >= 0 ? `★ Wheel Slot #${inSlot + 1}` : em.cat}</div>
                  </div>
                </div>
                <div style="display:flex;gap:4px;">
                  <button type="button" class="btn primary small" style="flex:1;font-size:10px;padding:4px 3px;" onclick="window.__GAME__.ui.closeModal(); if(!window.__GAME__.onFoot){window.__GAME__.ui.toast('Step out of your vehicle [F] to emote!',true);} else { window.__GAME__.selectRadialEmote('${em.id}'); }">▶ PLAY</button>
                  <button type="button" class="btn small" style="font-size:10px;padding:4px 5px;" onclick="window.__GAME__.setQuickEmoteSlot(${editSlot},'${em.id}'); window.__GAME__.ui.toast('🎡 Assigned ${em.name} to Wheel Slot #${editSlot + 1}!'); window.__GAME__.ui.renderInventory();">+ #${editSlot + 1}</button>
                </div>
              </div>`;
          }).join("")}
        </div>`;
      return;
    }

    el.innerHTML = `
      ${topNav}
      ${activeBuffTags.length > 0 ? `<div class="info-box small" style="margin-bottom:8px;border-color:#2de08b;color:#a7f3d0;"><b>✨ ACTIVE BOOSTS:</b> ${activeBuffTags.join(" &nbsp;•&nbsp; ")}</div>` : ""}
      <div style="display:grid;grid-template-columns:minmax(0,1.45fr) minmax(220px,1fr);gap:12px;align-items:start;">
        <div style="display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;padding:8px;background:rgba(8,13,24,0.72);border:2px solid #334155;border-radius:8px;">
          ${gridHtml}
        </div>
        <div class="info-box small" style="min-height:220px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;border-color:#38bdf8;">
          ${sel ? `
            <div>
              <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                <div style="width:54px;height:54px;padding:6px;background:rgba(15,23,42,0.9);border:2px solid ${sel.color};border-radius:8px;flex-shrink:0;">
                  ${this._invSilhouetteSvg(sel.sil, sel.color)}
                </div>
                <div>
                  <div style="font-weight:800;font-size:14px;color:${sel.color};">${sel.name}</div>
                  <div class="small" style="color:#80faff;">${sel.sub}</div>
                </div>
              </div>
              <div class="small muted" style="line-height:1.45;">${sel.desc}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px solid rgba(255,255,255,0.10);">
              ${sel.actions}
            </div>
          ` : `<div class="small muted" style="padding:18px;text-align:center;">No items in this category yet! Cook meals at home or shop at the Gun Shop &amp; 24/7 Mini-Mart.</div>`}
        </div>
      </div>`;
  },

  _renderKeybindCards() {
    const wrap = document.getElementById("kb-list-wrap");
    if (!wrap || !KK.KEYBINDS) return;
    const activeCat = KK.getActiveControlCategory ? KK.getActiveControlCategory(this.game) : "driving";
    const filterCat = this.kbFilterCat === "active" ? activeCat : (this.kbFilterCat || "all");
    const items = KK.searchKeybinds ? KK.searchKeybinds(this.kbSearch, filterCat) : KK.KEYBINDS;
    if (items.length === 0) {
      wrap.innerHTML = `<div class="info-box small muted" style="text-align:center;padding:18px;">No controls match "${(this.kbSearch || "").replace(/</g, "&lt;")}". Try clearing your search or switching category.</div>`;
      return;
    }
    wrap.innerHTML = `<div class="kb-grid">${items.map((kb) => `
      <div class="kb-row">
        <div class="kb-row-meta">
          <b>${kb.label}</b>
          <span>${kb.desc}</span>
        </div>
        <div class="kb-keys">${kb.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</div>
      </div>`).join("")}</div>`;
  },

  renderEnvControls() {
    const el = document.getElementById("env-content");
    if (!el) return;
    const g = this.game, w = g.weather, ps = g.particles;
    const ic = (name) => (KK.Icons ? KK.Icons.svg(name) : "");
    const canControlWorld = !g.canControlWorldSettings || g.canControlWorldSettings();
    const isDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser());
    const validTabs = ["controls", "graphics", "audio", "world", "tools", "ranks", "guide"];
    const tab = validTabs.includes(this.envTab) ? this.envTab : "controls";

    const navBtn = (id, iconName, label, badge = "") => `
      <button class="cmd-nav-btn ${tab === id ? "active" : ""}" onclick="window.__GAME__.ui.envTab='${id}'; window.__GAME__.ui.renderEnvControls();">
        ${ic(iconName)}<span>${label}</span>${badge ? `<span class="cmd-nav-badge">${badge}</span>` : ""}
      </button>`;

    const hostLockBanner = canControlWorld
      ? ""
      : `<div class="info-box small" style="border-color:rgba(239,68,68,0.55);background:rgba(127,29,29,0.28);color:#fecaca;">
           <b>HOST-ONLY CONTROLS</b> — You are connected as a guest in multiplayer. Only the <b>Room Host</b> can change weather, time of day, rebuild world bridges, or summon disasters &amp; cryptids.
         </div>`;
    const disAttr = canControlWorld ? "" : 'disabled style="opacity:0.45;cursor:not-allowed;"';

    const toggleRow = (title, sub, isOn, onclickJs) => `
      <div class="kk-toggle-row" onclick="${onclickJs}">
        <div class="kk-toggle-meta"><b>${title}</b><span>${sub}</span></div>
        <div class="kk-switch ${isOn ? "on" : ""}" aria-checked="${isOn ? "true" : "false"}"></div>
      </div>`;

    let bodyHtml = "";

    if (tab === "controls") {
      if (!g.driverAssists) {
        let sA = { abs: true, tcs: false, esc: false };
        try { const r = localStorage.getItem("kk_driver_assists_v1"); if (r) { const p = JSON.parse(r); if (p) sA = { abs: p.abs !== false, tcs: !!p.tcs, esc: !!p.esc }; } } catch (_) {}
        g.driverAssists = sA;
      }
      const da = g.driverAssists;
      const activeCat = KK.getActiveControlCategory ? KK.getActiveControlCategory(g) : "driving";
      const activeCatObj = (KK.KEYBIND_CATEGORIES || []).find((c) => c.id === activeCat);
      const curFilter = this.kbFilterCat || "active";
      const chip = (cid, lbl, extraCls = "") => `<button class="kb-chip ${curFilter === cid ? "active" : ""} ${extraCls}" onclick="window.__GAME__.ui.kbFilterCat='${cid}'; window.__GAME__.ui.renderEnvControls();">${lbl}</button>`;

      bodyHtml = `
        <div class="admin-card">
          <div class="admin-card-title">${ic("sliders")} STEERING &amp; DRIVER ASSISTS</div>
          <div class="slider-group" style="margin-bottom:10px;">
            <label>Steering Sensitivity: <b id="env-steer-sens-lbl">${Math.round((g.steerSensitivity ?? 1.0) * 100)}%</b></label>
            <input type="range" min="0.40" max="1.80" step="0.05" value="${(g.steerSensitivity ?? 1.0).toFixed(2)}"
              oninput="document.getElementById('env-steer-sens-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.steerSensitivity=parseFloat(this.value); try{localStorage.setItem('kk_steer_sens_v1', this.value);}catch(_){}" />
          </div>
          <div class="cmd-toggle-grid">
            ${toggleRow("ABS (Anti-Lock Brakes)", "Prevents wheel lockup under hard braking", da.abs, "const g=window.__GAME__; g.driverAssists.abs=!g.driverAssists.abs; try{localStorage.setItem('kk_driver_assists_v1',JSON.stringify(g.driverAssists));}catch(_){} g.ui.renderEnvControls();")}
            ${toggleRow("TCS (Traction Control)", "Limits wheelspin on mud, snow & tarmac", da.tcs, "const g=window.__GAME__; g.driverAssists.tcs=!g.driverAssists.tcs; try{localStorage.setItem('kk_driver_assists_v1',JSON.stringify(g.driverAssists));}catch(_){} g.ui.renderEnvControls();")}
            ${toggleRow("ESC (Stability Control)", "Dampens high-speed oversteer & fishtailing", da.esc, "const g=window.__GAME__; g.driverAssists.esc=!g.driverAssists.esc; try{localStorage.setItem('kk_driver_assists_v1',JSON.stringify(g.driverAssists));}catch(_){} g.ui.renderEnvControls();")}
          </div>
        </div>
        <div class="admin-card">
          <div class="admin-card-title">${ic("keyboard")} KEYBIND DIRECTORY</div>
          <div class="kb-toolbar" style="margin-bottom:10px;">
            <div class="kb-search-wrap">
              ${ic("search")}
              <input id="kb-search-input" type="text" placeholder="Search actions or keys (e.g. winch, flares, F, radar)..." value="${(this.kbSearch || "").replace(/"/g, "&quot;")}"
                oninput="window.__GAME__.ui.kbSearch=this.value; window.__GAME__.ui._renderKeybindCards();" />
            </div>
          </div>
          <div class="kb-cat-chips" style="margin-bottom:10px;">
            ${chip("active", `ACTIVE: ${(activeCatObj ? activeCatObj.label : activeCat).toUpperCase()}`, "live-mode")}
            ${chip("all", "ALL")}
            ${(KK.KEYBIND_CATEGORIES || []).map((c) => chip(c.id, c.label.toUpperCase())).join("")}
          </div>
          <div id="kb-list-wrap"></div>
        </div>`;
    } else if (tab === "graphics") {
      bodyHtml = `
        <div class="admin-card">
          <div class="admin-card-title">${ic("monitor")} LIVE PERFORMANCE &amp; QUALITY PRESETS</div>
          <div class="admin-stat-strip" style="margin-bottom:12px;">
            <div><span>LIVE FPS</span><b style="color:${ps.fpsSmooth < 35 ? '#fb7185' : '#4ade80'}">${Math.round(ps.fpsSmooth)}</b></div>
            <div><span>DRAW CALLS</span><b style="color:#38bdf8;">${g.renderer && g.renderer.info ? g.renderer.info.render.calls : 0}</b></div>
            <div><span>PARTICLES</span><b>${ps.activeCount}/${ps.budget}</b></div>
            <div><span>CHUNKS</span><b>${g.world.chunks.size}</b></div>
          </div>
          <div class="admin-grid">
            <div>
              <div class="small muted" style="margin-bottom:5px;"><b>Graphics Quality</b></div>
              <div class="kk-seg" style="margin-bottom:10px;">
                <button class="kk-seg-btn ${g.gfxPreset === 'potato' ? 'active amber' : ''}" onclick="window.__GAME__.setGraphicsPreset('potato')">POTATO</button>
                <button class="kk-seg-btn ${g.gfxPreset === 'low' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('low')">LOW</button>
                <button class="kk-seg-btn ${g.gfxPreset === 'med' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('med')">MED</button>
                <button class="kk-seg-btn ${g.gfxPreset === 'high' ? 'active' : ''}" onclick="window.__GAME__.setGraphicsPreset('high')">HIGH</button>
              </div>
              <div class="small muted" style="margin-bottom:5px;"><b>Resolution Scale</b></div>
              <div class="kk-seg">
                <button class="kk-seg-btn ${g.perfOpts && g.perfOpts.resScale === 0.5 ? 'active amber' : ''}" onclick="window.__GAME__.setResolutionScale(0.5)">0.5x</button>
                <button class="kk-seg-btn ${g.perfOpts && g.perfOpts.resScale === 0.75 ? 'active' : ''}" onclick="window.__GAME__.setResolutionScale(0.75)">0.75x</button>
                <button class="kk-seg-btn ${g.perfOpts && g.perfOpts.resScale === 1.0 ? 'active' : ''}" onclick="window.__GAME__.setResolutionScale(1.0)">1.0x</button>
                <button class="kk-seg-btn ${!g.perfOpts || g.perfOpts.resScale > 1.0 ? 'active' : ''}" onclick="window.__GAME__.setResolutionScale(1.5)">NATIVE</button>
              </div>
            </div>
            <div>
              <div class="small muted" style="margin-bottom:5px;"><b>Particle Budget</b></div>
              <div class="kk-seg" style="margin-bottom:10px;">
                <button class="kk-seg-btn ${ps.quality === 'off' ? 'active warn' : ''}" onclick="window.__GAME__.setParticleQuality('off')">OFF</button>
                <button class="kk-seg-btn ${ps.quality === 'low' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('low')">LOW</button>
                <button class="kk-seg-btn ${ps.quality === 'med' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('med')">MED</button>
                <button class="kk-seg-btn ${ps.quality === 'high' ? 'active' : ''}" onclick="window.__GAME__.setParticleQuality('high')">HIGH</button>
                <button class="kk-seg-btn" onclick="window.__GAME__.clearParticlesNow()">FLUSH</button>
              </div>
              <div class="btn-row">
                <button class="btn small" onclick="window.__GAME__.togglePhotoMode(); window.__GAME__.ui.closeModal();">${ic("camera")} PHOTO MODE [F8]</button>
                <button class="btn accent small" onclick="window.__GAME__.ui.closeModal(); setTimeout(() => window.__GAME__.captureScreenshot(), 120);">${ic("camera")} SNAP PNG [F9]</button>
              </div>
            </div>
          </div>
          <div class="cmd-toggle-grid" style="margin-top:12px;">
            ${toggleRow("Dynamic Shadows", "Real-time sun & vehicle shadows", !!(g.perfOpts && g.perfOpts.shadows), "window.__GAME__.togglePerfOpt('shadows')")}
            ${toggleRow("Rain & Snow FX", "3D weather precipitation particles", !!(g.perfOpts && g.perfOpts.weatherFx), "window.__GAME__.togglePerfOpt('weatherFx')")}
            ${toggleRow("City Skyline Detail", "Zolotoy towers & distant props", !!(g.perfOpts && g.perfOpts.cityDetail), "window.__GAME__.togglePerfOpt('cityDetail')")}
            ${toggleRow("Trails & Shell Casings", "Tire smoke, contrails & brass", !!(g.perfOpts && g.perfOpts.fxTrails), "window.__GAME__.togglePerfOpt('fxTrails')")}
            ${toggleRow("Screen Shake & Blur", "Impact feedback & blast shake", !!(g.perfOpts && g.perfOpts.screenShake), "window.__GAME__.togglePerfOpt('screenShake')")}
            ${toggleRow("Multiplayer Dust", "Remote player tire & wake plumes", !!g.remoteDustEnabled, "window.__GAME__.toggleRemoteDust()")}
          </div>
        </div>
        <div class="admin-card">
          <div class="admin-card-title">${ic("layers")} HUD LAYOUT &amp; INTERFACE</div>
          <div class="small muted" style="margin-bottom:6px;"><b>HUD Density Preset</b></div>
          <div class="kk-seg" style="margin-bottom:12px;">
            <button class="kk-seg-btn ${this.hudDensity === 'full' ? 'active amber' : ''}" onclick="window.__GAME__.ui.hudDensity='full'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs(); window.__GAME__.ui.renderEnvControls();">FULL TELEMETRY</button>
            <button class="kk-seg-btn ${this.hudDensity === 'minimal' ? 'active amber' : ''}" onclick="window.__GAME__.ui.hudDensity='minimal'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs(); window.__GAME__.ui.renderEnvControls();">MINIMAL</button>
            <button class="kk-seg-btn ${this.hudDensity === 'clean' ? 'active amber' : ''}" onclick="window.__GAME__.ui.hudDensity='clean'; window.__GAME__.ui.applyHudPrefs(); window.__GAME__.ui._saveHudPrefs(); window.__GAME__.ui.renderEnvControls();">CLEAN (HOVER TO REVEAL)</button>
          </div>
          <div class="admin-grid">
            <div class="slider-group">
              <label>HUD Scale: <b id="env-hud-scale-lbl">${Math.round((this.hudScale || 1) * 100)}%</b></label>
              <input type="range" min="0.85" max="1.15" step="0.05" value="${(this.hudScale || 1).toFixed(2)}"
                oninput="document.getElementById('env-hud-scale-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.ui.setHudScale(this.value);" />
            </div>
            <div class="slider-group">
              <label>HUD Opacity: <b id="env-hud-op-lbl">${Math.round((this.hudOpacity || 1) * 100)}%</b></label>
              <input type="range" min="0.55" max="1.00" step="0.05" value="${(this.hudOpacity || 1).toFixed(2)}"
                oninput="document.getElementById('env-hud-op-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.ui.setHudOpacity(this.value);" />
            </div>
          </div>
        </div>`;
    } else if (tab === "audio") {
      bodyHtml = `
        <div class="admin-card">
          <div class="admin-card-title">${ic("volume")} AUDIO MIXER &amp; OBLAST RADIO</div>
          <div class="slider-group" style="margin-bottom:10px;">
            <label>Master Output Volume: <b id="env-vol-lbl">${Math.round(g.audio.volume * 100)}%</b> ${g.audio.muted ? '<span style="color:#fb7185;">(MUTED)</span>' : ""}</label>
            <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
              <input type="range" min="0" max="1" step="0.05" value="${g.audio.volume.toFixed(2)}"
                oninput="document.getElementById('env-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('master', parseFloat(this.value))" />
              <button class="btn small ${g.audio.muted ? "warn" : "primary"}" onclick="window.__GAME__.toggleAudioMute()">${g.audio.muted ? "UNMUTE" : "MUTE"}</button>
            </div>
          </div>
          <div class="admin-grid">
            <div class="slider-group">
              <label>Engine, Exhaust &amp; Turbo: <b id="env-eng-vol-lbl">${Math.round((g.audio.engineVol ?? 0.85) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.engineVol ?? 0.85).toFixed(2)}"
                oninput="document.getElementById('env-eng-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('engine', parseFloat(this.value))" />
            </div>
            <div class="slider-group">
              <label>Radio Music (Up to 150%): <b id="env-rad-vol-lbl">${Math.round((g.audio.radioVol ?? 1.0) * 100)}%</b></label>
              <input type="range" min="0" max="1.5" step="0.05" value="${(g.audio.radioVol ?? 1.0).toFixed(2)}"
                oninput="document.getElementById('env-rad-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('radio', parseFloat(this.value))" />
            </div>
            <div class="slider-group">
              <label>Weapons &amp; Explosions: <b id="env-wpn-vol-lbl">${Math.round((g.audio.weaponVol ?? 0.90) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.weaponVol ?? 0.90).toFixed(2)}"
                oninput="document.getElementById('env-wpn-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('weapons', parseFloat(this.value))" />
            </div>
            <div class="slider-group">
              <label>Weather &amp; Ambience: <b id="env-amb-vol-lbl">${Math.round((g.audio.ambientVol ?? 0.85) * 100)}%</b></label>
              <input type="range" min="0" max="1" step="0.05" value="${(g.audio.ambientVol ?? 0.85).toFixed(2)}"
                oninput="document.getElementById('env-amb-vol-lbl').textContent=Math.round(this.value*100)+'%'; window.__GAME__.audio.setChannelVolume('ambient', parseFloat(this.value))" />
            </div>
          </div>
          <div class="btn-row" style="margin-top:8px;">
            <button class="btn small primary" onclick="window.__GAME__.cycleRadioStation(); window.__GAME__.ui.renderEnvControls();">${ic("radio")} RADIO: ${["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"][g.radioStation || 0]}</button>
            <button class="btn small" onclick="window.__GAME__.audio.resetAudioMix(); window.__GAME__.ui.renderEnvControls();">${ic("refresh")} RESET MIX</button>
            <button class="btn small ${g.perfOpts && g.perfOpts.ambience ? 'primary' : ''}" onclick="window.__GAME__.togglePerfOpt('ambience')">AMBIENCE: ${g.perfOpts && g.perfOpts.ambience ? 'ON' : 'OFF'}</button>
          </div>
        </div>`;
    } else if (tab === "world") {
      const weathers = [
        ["clear", ic("sun"), "Clear Sky"],
        ["overcast", ic("cloud"), "Overcast"],
        ["rain", ic("rain"), "Heavy Rain"],
        ["storm", ic("storm"), "Thunderstorm"],
        ["fog", ic("fog"), "Dense Fog"],
        ["snow", ic("snow"), "Alpine Snow"]
      ];
      const times = [
        [5.8,  ic("sun"),  "DAWN",     "05:48"],
        [12.5, ic("sun"),  "NOON",     "12:30"],
        [18.6, ic("moon"), "SUNSET",   "18:36"],
        [23.2, ic("moon"), "MIDNIGHT", "23:12"]
      ];
      const speeds = [[0, "PAUSED (0x)"], [0.5, "SLOW (0.5x)"], [1, "NORMAL (1x)"], [3, "FAST (3x)"]];

      bodyHtml = `
        ${hostLockBanner}
        <div class="admin-grid">
          <div class="admin-card">
            <div class="admin-card-title">${ic("sun")} TIME OF DAY &amp; SKY CLOCK ${canControlWorld ? "" : "(HOST ONLY)"}</div>
            <div class="admin-clock-readout">
              <span class="clock-big" id="env-time-lbl">${w.getTimeString()}</span>
              <span class="badge">${w.isNight ? "NIGHTTIME" : "DAYLIGHT"} • ${w.timeScale}x</span>
            </div>
            <div class="slider-group" style="margin:8px 0 12px 0;">
              <input type="range" min="0" max="23.95" step="0.15" value="${w.timeOfDay.toFixed(2)}" ${canControlWorld ? "" : "disabled"}
                oninput="document.getElementById('env-time-lbl').textContent=parseFloat(this.value).toFixed(1)+'h'; window.__GAME__.setServerEnv({ timeOfDay: parseFloat(this.value) })" />
            </div>
            <div class="admin-pill-grid4">
              ${times.map(([hr, icSvg, nm, sub]) => `
                <button class="admin-tile" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeOfDay: ${hr} })">
                  <span class="tile-ic">${icSvg}</span><b>${nm}</b><span class="small muted">${sub}</span>
                </button>`).join("")}
            </div>
            <div class="small muted" style="margin:10px 0 5px 0;"><b>Day/Night Cycle Speed:</b></div>
            <div class="kk-seg">
              ${speeds.map(([sp, lbl]) => `<button class="kk-seg-btn ${Math.abs((w.timeScale ?? 1) - sp) < 0.05 ? "active" : ""}" ${disAttr} onclick="window.__GAME__.setServerEnv({ timeScale: ${sp} })">${lbl}</button>`).join("")}
            </div>
          </div>

          <div class="admin-card">
            <div class="admin-card-title">${ic("cloud")} DYNAMIC WEATHER ${canControlWorld ? "" : "(HOST ONLY)"}</div>
            <div class="admin-stat-strip" style="margin-bottom:10px;">
              <div><span>CLOUDS</span><b>${Math.round(((w.state && w.state.cloudCover) || 0) * 100)}%</b></div>
              <div><span>WIND</span><b>${Math.round(((w.state && w.state.windSpeed) || 0) * 3.6)} km/h</b></div>
              <div><span>WETNESS</span><b>${Math.round(((w.state && w.state.wetness) || 0) * 100)}%</b></div>
              <div><span>GRIP</span><b>${Math.round((w.getGripModifier ? w.getGripModifier() : 1) * 100)}%</b></div>
            </div>
            <div class="admin-pill-grid3">
              ${weathers.map(([id, icSvg, nm]) => `
                <button class="admin-tile ${w.weather === id ? "active" : ""}" ${disAttr} onclick="window.__GAME__.setServerEnv({ weather: '${id}' })">
                  <span class="tile-ic">${icSvg}</span><b>${nm}</b>
                </button>`).join("")}
            </div>
            <div style="margin-top:10px;">
              ${toggleRow("Auto-Evolving Weather Fronts", "Natural 20–30s buildups evolving every 3.5–6.5 min", w.autoWeather !== false, canControlWorld ? "window.__GAME__.weather.autoWeather = !(window.__GAME__.weather.autoWeather !== false); window.__GAME__.ui.renderEnvControls();" : "")}
            </div>
          </div>
        </div>`;
    } else if (tab === "tools") {
      bodyHtml = `
        ${hostLockBanner}
        <div class="admin-grid">
          <div class="admin-card">
            <div class="admin-card-title">${ic("wrench")} PERSONAL RECOVERY &amp; RIG TOOLS</div>
            <div class="admin-action-list">
              <div class="admin-action-row">
                <div><b>Emergency Tow to Nearest Town Garage</b><div class="small muted">Extracts your rig out of ravines or rivers ($350)</div></div>
                <button class="btn accent small" onclick="window.__GAME__.emergencyTowNearestTown()">TOW ($350)</button>
              </div>
              <div class="admin-action-row">
                <div><b>Coast Guard Ocean Rescue (Nearest Harbor)</b><div class="small muted">Airlifts you &amp; your rig out of open ocean or sunken ships (Free)</div></div>
                <button class="btn primary small" onclick="window.__GAME__.coastGuardRescueToNearestPort('Requested via Radio')">🚁 RESCUE</button>
              </div>
              <div class="admin-action-row">
                <div><b>Right Flipped Vehicle (Jack Recovery)</b><div class="small muted">Same as pressing [U] in the field</div></div>
                <button class="btn primary small" onclick="window.__GAME__.vehicle.flipUpright(window.__GAME__.world); window.__GAME__.ui.closeModal();">FLIP RIG</button>
              </div>
              <div class="admin-action-row">
                <div><b>Return to Title &amp; Showroom</b><div class="small muted">Switch spawn island, customize driver, or change starting rig</div></div>
                <button class="btn primary small" onclick="window.__GAME__.ui.closeModal(); window.__GAME__.startMenu.open();">TITLE MENU</button>
              </div>
              <div class="admin-action-row">
                <div><b>Freeze / Lock Turret for Screenshots</b><div class="small muted">Locks turret aim while orbiting camera freely [MMB]</div></div>
                <button class="btn small ${g.turretFrozen ? 'warn' : 'primary'}" onclick="window.__GAME__.toggleTurretFreeze(); window.__GAME__.ui.renderEnvControls();">${g.turretFrozen ? 'UNLOCK' : 'FREEZE'}</button>
              </div>
              <div class="admin-action-row">
                <div><b>Mount / Stow Snorkel Tube (Free)</b><div class="small muted">Hide bulky snorkel when not wading deep water</div></div>
                <button class="btn small" onclick="window.__GAME__.toggleActiveSnorkel(); window.__GAME__.ui.renderEnvControls();">TOGGLE</button>
              </div>
              <div class="admin-action-row">
                <div><b>Teleport to Specific Player</b><div class="small muted">Choose any connected teammate on the 200 km map</div></div>
                <div style="display:flex;gap:6px;align-items:center;">
                  <select id="tp-peer-select" class="btn small" style="max-width:140px;background:#0f172a;color:#f1f5f9;">
                    ${g.network && g.network.remotePlayers && g.network.remotePlayers.size > 0
                      ? Array.from(g.network.remotePlayers.entries()).map(([pid, rp]) => `<option value="${pid}">${rp.callsign || pid.slice(0, 6)}</option>`).join("")
                      : `<option value="">No players online</option>`}
                  </select>
                  <button class="btn primary small" onclick="window.__GAME__.teleportToFriend(document.getElementById('tp-peer-select')?.value || null)">TELEPORT</button>
                </div>
              </div>
            </div>
          </div>

          <div class="admin-card" style="border-color:${canControlWorld ? 'rgba(239,68,68,0.38)' : 'var(--kk-border)'};">
            <div class="admin-card-title" style="color:${canControlWorld ? '#fda4af' : '#94a3b8'};">${ic("zap")} HOST WORLD &amp; STORM SUMMONS ${canControlWorld ? "" : "(HOST ONLY)"}</div>
            <div class="admin-action-list">
              <div class="admin-action-row">
                <div><b>Rebuild All Broken Wooden Bridges</b><div class="small muted">Restores every snapped plank across the Oblast</div></div>
                <button class="btn small" ${disAttr} onclick="window.__GAME__.repairAllBridgesLAN()">REBUILD ALL</button>
              </div>
              <div class="admin-action-row">
                <div><b>Spawn Realistic Tornado</b><div class="small muted">Touches down near a random driver with mass-scaled suction</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.spawnTornadoNow()">TORNADO</button>
              </div>
              <div class="admin-action-row">
                <div><b>Scramble Bandit Squadron (Dogfight)</b><div class="small muted">Vectors 3 evasive AI bandits into your airspace (~1.2km)</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.scrambleBanditWave()">✈ BANDITS</button>
              </div>
              <div class="admin-action-row">
                <div><b>Summon Armored Platoon (Tank Battle)</b><div class="small muted">Deploys 2× Spetsnaz T-72B + 1× OMON BTR-80 ~280m ahead</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.summonArmoredPlatoon()">🛡 TANKS</button>
              </div>
              <div class="admin-action-row">
                <div><b>Summon Enemy Naval Squadron (Sea Battle)</b><div class="small muted">Deploys 2× Hostile Corvettes + 1× Heavy Gunboat ~500m off your bow</div></div>
                <button class="btn warn small" ${disAttr} onclick="window.__GAME__.summonNavalSquadron()">⚓ FLEET</button>
              </div>
            </div>
            <div class="admin-card-title" style="color:#7dd3fc;margin-top:14px;">OPEN-SEA HURRICANE SUMMON (HOST ONLY • SEA)</div>
            <div class="sea-trigger-grid">
              <button class="btn btn-abyssal hurricane" ${disAttr} onclick="window.__GAME__?.triggerTestHurricane?.(5);"><b>CAT-5 HURRICANE</b><small>Eyewall winds &amp; calm eye</small></button>
            </div>
          </div>
        </div>`;
    } else if (tab === "ranks") {
      const prog = g.progression;
      const ri = prog ? prog.getRankInfo() : { level: 1, title: "Oblast Rookie", badge: "🥉", color: "#94a3b8", xp: 0, nextXp: 250, nextTitle: "Mud Runner", pct: 0, perk: "" };
      const unlockedMap = prog ? prog.unlocked : {};
      const allAch = KK.ACHIEVEMENTS || [];
      const unlockedCnt = allAch.filter((a) => !!unlockedMap[a.id]).length;
      const achCards = allAch.map((a) => {
        const done = !!unlockedMap[a.id];
        return `<div class="ach-card ${done ? "unlocked" : ""}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <b style="color:${done ? "#fbbf24" : "#cbd5e1"};font-size:12px;">${a.icon} ${a.name}</b>
            <span class="small" style="color:${done ? "#4ade80" : "#64748b"};font-weight:800;">${done ? "✓ DONE" : a.cat}</span>
          </div>
          <div class="small muted" style="margin-top:3px;line-height:1.35;">${a.desc}</div>
          <div class="small" style="margin-top:4px;color:#7dd3fc;font-family:var(--kk-mono);">+$${a.cash.toLocaleString()} • +${a.xp} XP</div>
        </div>`;
      }).join("");
      bodyHtml = `
        <div class="admin-card" style="border-color:${ri.color}66;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <div class="small muted">CURRENT ARCHIPELAGO RANK</div>
              <b style="font-size:18px;color:${ri.color};">${ri.badge} LEVEL ${ri.level} — ${ri.title.toUpperCase()}</b>
              <div class="small" style="color:#4ade80;margin-top:2px;">Active Perk: ${ri.perk}</div>
            </div>
            <div style="text-align:right;font-family:var(--kk-mono);">
              <b style="color:#fbbf24;font-size:14px;">${ri.xp.toLocaleString()} / ${ri.nextXp.toLocaleString()} XP</b>
              <div class="small muted">Next: ${ri.nextTitle} (${ri.pct}%)</div>
            </div>
          </div>
          <div class="sm-surv-track" style="height:10px;margin-top:8px;"><div class="sm-surv-fill" style="width:${ri.pct}%;background:${ri.color};"></div></div>
        </div>
        <div class="admin-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <div class="admin-card-title" style="color:#fbbf24;margin:0;">${ic("trophy")} RACETRACK LEADERBOARDS</div>
            <button class="btn warn small" onclick="if(window.__GAME__.clearTrackLeaderboard('all', true, false)) window.__GAME__.ui.renderEnvControls();">CLEAR ALL TRACKS</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;">
            ${(KK.SMOOTH_TARMAC_ZONES || []).filter((z) => z && z.isGpCircuit).map((tz) => {
              const board = (g._getTrackTop5 ? g._getTrackTop5(tz.id) : []) || [];
              const top = board[0];
              const topTxt = top ? `#1 ${KK.RaceTimer.formatTime(top.timeSec)} (${top.callsign})` : "No times set";
              return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(12,18,29,0.85);border:1px solid var(--kk-border);border-radius:8px;padding:8px 10px;">
                <div>
                  <div style="font-weight:800;font-size:11.5px;color:#fef3c7;">${tz.shortTitle || tz.name}</div>
                  <div class="small muted" style="font-size:10px;">${board.length}/5 entries · ${topTxt}</div>
                </div>
                <button class="btn small" onclick="if(window.__GAME__.clearTrackLeaderboard('${tz.id}', true, false)) window.__GAME__.ui.renderEnvControls();">CLEAR</button>
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="admin-card">
          <div class="admin-card-title" style="color:#fbbf24;">${ic("trophy")} ACHIEVEMENTS (${unlockedCnt} / ${allAch.length} UNLOCKED)</div>
          <div class="ach-grid">${achCards}</div>
        </div>`;
    } else if (tab === "guide") {
      const steps = [
        ["1", "DRIVE, DRIVETRAIN & WINCH", "Engine starts idling — press <b>[WASD]</b> to drive, <b>[Space]</b> handbrake, <b>[P]</b> park hold, <b>[V]</b> 2H/4H/4L transfer case, <b>[2]/[3]</b> diff locks, <b>[T]/[Y]</b> winch/cut, <b>[U]</b> flip rig, and <b>[I]</b> ignition."],
        ["2", "CONTRACTS, TRAILERS & CO-OP", "Pull into any Town Cargo Warehouse (<b>[F]</b>) or open <b>[J]</b> to haul intra-island or cross-ocean freight. Hitch Flatbed, Log, Car-Carrier, or Fuel/Repair trailers — or run shared LAN/Online Convoys."],
        ["3", "3D X-RAY & FIELD REPAIR", "Individual parts (radiator, shocks, pistons, injectors, tires, taillights) wear and break directionally. Hold <b>[X]</b> for live 3D X-Ray diagnostics, or exit (<b>[Shift+F]</b>) and press <b>[F]</b> at your engine bay to field-repair."],
        ["4", "GARAGE, TUNING & FLEET", "Drive into any Town Garage (<b>[F]</b>) for Dealership, <b>3D X-Ray Blueprint &amp; Parts</b> (tires, brands, engine swaps, turbos, lifts), Paint/Stance, and Dyno Tuning."],
        ["5", "200 × 200 KM ARCHIPELAGO", "Explore 31 towns across 10 islands: Krasno-Kamenka Mainland, <b>Zolotoy City</b> (Burj Mahiba &amp; GP circuit), <b>Ostrov Tropika</b> &amp; outer spice/volcanic isles, Arctic ports, and radioactive <b>Site-140</b>. Open Map with <b>[M]</b>."],
        ["6", "AVIATION & PARACHUTES", "Visit any Airstrip Hangar (<b>[F]</b>) to summon aircraft. Fly 6-DOF with <b>[W/S]</b> throttle, <b>Arrow Keys</b> pitch/roll, <b>[G]</b> gear, <b>[B]</b> flares, <b>[1/2/3]</b> weapons, and <b>[Shift+F]</b> to parachute eject."],
        ["7", "NAVAL PORTS & BARGES", "Drive onto cyan Ocean Port pads (<b>[F]</b>) to summon Patrol Boats, Strela-X1, Serna Landing Barge, or Zubr Hovercraft. Press <b>[U]</b> to drop barge ramps and ferry vehicles across the sea!"],
        ["8", "FIREARMS, ARMORIES & MILITSIYA", "Visit Town Gun Shops (<b>[F]</b>) for firearms &amp; armor. On foot: <b>[E]</b> Inventory, <b>[LMB/RMB]</b> shoot/ADS, <b>[R]</b> reload. Causing chaos triggers 5-star Militsiya &amp; Zolotoy Police chases."],
        ["9", "RACE TRACKS & START CIRCLE", "Drive into the glowing green <b>Start Circle</b> on any circuit and click <b>GO</b> (or press <b>[G]</b>) for a personal 5→1 countdown without affecting other players!"]
      ];
      const tipsOn = g.tipsEnabled !== false;
      bodyHtml = `
        <div class="admin-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div class="admin-card-title" style="color:#c084fc;margin:0;">${ic("book")} FIELD MANUAL — ${KK.VERSION || "v32.2.4"} ARCHIPELAGO</div>
            <div class="btn-row">
              ${(g.isRookieProtected && g.isRookieProtected()) || (g.money || 0) < 500 ? `<button class="btn primary small" onclick="window.__GAME__.freeRookieTowToNearestTown()">FREE ROOKIE TOW ($0)</button>` : ""}
              ${(g.canClaimReliefGrant && g.canClaimReliefGrant().eligible) ? `<button class="btn accent small" onclick="window.__GAME__.claimReliefGrant(); window.__GAME__.ui.renderEnvControls();">+$2,500 RELIEF GRANT</button>` : ""}
              <button class="btn small ${tipsOn ? "accent" : ""}" onclick="window.__GAME__.tipsEnabled = !(window.__GAME__.tipsEnabled !== false); window.__GAME__._saveProgress(false); window.__GAME__.ui.renderEnvControls();">${tipsOn ? "FIELD TIPS: ON" : "FIELD TIPS: OFF"}</button>
              <button class="btn small" onclick="window.__GAME__.resetContextualTips(); window.__GAME__.ui.renderEnvControls();">RESET TIPS</button>
              <button class="btn small primary" onclick="window.__GAME__.restartTutorial(); window.__GAME__.ui.closeModal();">REPLAY TUTORIAL</button>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:9px;">
            ${steps.map(([num, title, desc]) => `
              <div style="background:rgba(12,18,29,0.86);border:1px solid var(--kk-border);border-radius:9px;padding:10px 12px;">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;">
                  <span style="display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;border-radius:50%;background:rgba(168,85,247,0.22);border:1px solid rgba(192,132,252,0.5);color:#e9d5ff;font-family:var(--kk-mono);font-weight:900;font-size:11px;">${num}</span>
                  <span style="color:#f1f5f9;font-weight:800;font-size:11.5px;letter-spacing:0.4px;">${title}</span>
                </div>
                <div style="font-size:11.5px;line-height:1.45;color:var(--kk-text-soft);">${desc}</div>
              </div>`).join("")}
          </div>
        </div>
        ${(isDev || String((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "").trim().toLowerCase() === "silver") ? `
        <div class="admin-card" style="border-color:${isDev ? 'rgba(34,197,94,0.45)' : 'rgba(245,158,11,0.35)'};">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div class="admin-card-title" style="margin:0;color:${isDev ? '#4ade80' : '#fbbf24'};">${ic("key")} DEVELOPER ACCESS ${isDev ? "— VERIFIED ✓" : ""}</div>
              <div class="small muted" style="margin-top:2px;">${isDev ? "Dev vehicles, F-205E & Zolotoy MG-3 are unlocked in your garage, hangar & armory." : "Enter your developer access code to unlock dev-exclusive test vehicles, aircraft & weapons."}</div>
            </div>
            ${isDev ? `
              <div class="btn-row">
                <button class="btn accent small" onclick="window.__GAME__.grantDevTestFunds()">+$2M TEST FUNDS</button>
                <button class="btn warn small" onclick="window.__GAME__.revokeDevAccess()">LOCK DEV MODE</button>
              </div>` : `
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <input id="opt-dev-code" type="password" class="admin-search" style="width:190px;" placeholder="Enter dev access code..." onkeydown="if(event.key==='Enter') window.__GAME__.submitDevAccessCode('opt-dev-code','opt-dev-msg')" />
                <button class="btn primary small" onclick="window.__GAME__.submitDevAccessCode('opt-dev-code','opt-dev-msg')">VERIFY</button>
              </div>`}
          </div>
          <div id="opt-dev-msg" class="small" style="margin-top:6px;min-height:14px;"></div>
        </div>` : ""}`;
    }

    const canSeeDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser()) || String((g.network && g.network.callsign) || localStorage.getItem("kk_callsign") || "").trim().toLowerCase() === "silver";
    el.innerHTML = `
      <div class="cmd-shell">
        <nav class="cmd-nav" aria-label="Command Center Sections">
          <div class="cmd-nav-group">Preferences</div>
          ${navBtn("controls", "keyboard", "Controls & Input")}
          ${navBtn("graphics", "monitor",  "Graphics & HUD")}
          ${navBtn("audio",    "volume",   "Audio & Radio")}
          <div class="cmd-nav-group">Sandbox</div>
          ${navBtn("world",    "globe",    "World & Weather", canControlWorld ? "" : "HOST")}
          ${navBtn("tools",    "wrench",   "Tools & Summons")}
          <div class="cmd-nav-group">Progression</div>
          ${navBtn("ranks",    "trophy",   "Ranks & Records")}
          ${navBtn("guide",    "book",     canSeeDev ? "Manual & Dev" : "Field Manual")}
        </nav>
        <div class="cmd-main">${bodyHtml}</div>
      </div>`;

    if (tab === "controls") this._renderKeybindCards();
  },

  renderHousePlotModal() {
    const el = document.getElementById("house-plot-content");
    if (!el) return;
    const g = this.game;
    const hd = g.housingDistrict;
    if (!hd) {
      el.innerHTML = `<div class="info-box small muted">Kamenka Pines housing district is not initialized yet.</div>`;
      return;
    }
    const plotId = g._activeHousePlotId || 1;
    const plot = hd.plots.find((p) => p.id === plotId) || hd.plots[0];
    const owned = g.ownedHouseVariants || {};
    const curVar = plot.variantId ? (KK.HOUSE_VARIANTS && KK.HOUSE_VARIANTS[plot.variantId]) : null;
    const isMine = !plot.variantId || !!plot.ownerIsLocal;
    const draft = g._houseColorDraft || {};
    const curWall = draft.wall || plot.wallColor || (curVar ? curVar.defaultWall : "#e2d5c1");
    const curAccent = draft.accent || plot.accentColor || (curVar ? curVar.defaultAccent : "#5c4033");
    const curRoof = draft.roof || plot.roofColor || (curVar ? curVar.defaultRoof : "#5d2e28");

    const wallSwatches = ["#e2d5c1", "#efe5d5", "#f1f5f9", "#cbd5e1", "#e6c9a8", "#d4e2d4", "#d9c2b0", "#334155"];
    const accentSwatches = ["#5c4033", "#3e5c47", "#334155", "#1e293b", "#7c2d12", "#0f766e", "#b45309", "#64748b"];
    const roofSwatches = ["#5d2e28", "#2f3e46", "#1e293b", "#3f2e26", "#0f172a", "#4a5568", "#7f1d1d", "#14532d"];

    const swatchRow = (kind, list, activeHex) => list.map((hex) => `
      <button type="button" onclick="window.__GAME__.setHousePlotColors(${plot.id},'${kind}','${hex}')"
        style="width:24px;height:24px;border-radius:6px;border:2px solid ${activeHex === hex ? "#00f5d4" : "rgba(255,255,255,0.22)"};background:${hex};cursor:pointer;"
        title="${hex}"></button>`).join("");

    const variantCards = (KK.HOUSE_VARIANT_ORDER || []).map((vid) => {
      const v = KK.HOUSE_VARIANTS[vid];
      if (!v) return "";
      const isOwned = !!owned[vid];
      const isActiveHere = plot.variantId === vid;
      const canAfford = g.money >= v.price;
      const features = [
        `🛏️ ${v.bedrooms} Bed${v.bedrooms > 1 ? "s" : ""}`,
        `${v.floors} Floor${v.floors > 1 ? "s" : ""}`,
        v.hasShowroom ? "🚗 2-Car Glass Showroom" : null,
        v.hasPool ? "🏊 Pool" : null,
        v.hasDj ? "🎉 DJ Booth" : null,
        v.hasHelipad ? "🚁 Helipad" : null
      ].filter(Boolean).join(" • ");
      return `
        <div class="upg-row ${isActiveHere ? "installed" : ""}">
          <div>
            <b style="color:${isActiveHere ? "#2de08b" : "#f8fafc"};">🏡 ${v.name}</b>
            <span class="badge" style="margin-left:6px;border-color:${isOwned ? "#2de08b" : "#ffd166"};color:${isOwned ? "#2de08b" : "#ffd166"};">${isActiveHere ? "BUILT HERE" : (isOwned ? "OWNED" : "$" + v.price.toLocaleString())}</span>
            <div class="small" style="color:#80faff;margin-top:2px;">${features}</div>
            <div class="small muted">${v.desc}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            ${isActiveHere
              ? `<span class="tag-ok">ACTIVE</span>`
              : (isMine
                ? `<button class="btn ${isOwned || canAfford ? "primary" : ""} small" onclick="window.__GAME__.claimOrUpgradeHousePlot(${plot.id},'${vid}')" ${(!isOwned && !canAfford) ? "disabled" : ""}>${isOwned ? "BUILD FREE" : "BUY & BUILD"}</button>`
                : `<span class="small muted">CLAIMED</span>`)}
          </div>
        </div>`;
    }).join("");

    const radioNames = KK.RADIO_STATION_NAMES || ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];
    const curRadioName = radioNames[(plot.radioStation || 0) % radioNames.length];

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <b>🏝️ OSTROV SOLNECHNY — PLOT #${plot.id}</b>
          <div class="small muted">${curVar
            ? `Currently built: <b style="color:#2de08b;">${curVar.name}</b> (${plot.ownerName}) • Walk inside &amp; press <b>[F]</b> on doors, lights, TV (3 channels!), Home Radio, beds &amp; stove!`
            : `Empty residential plot on Solnechnaya Street. Pick any of the 7 walk-in homes below to claim &amp; build!`}</div>
        </div>
        <div style="font-weight:800;color:#2de08b;">CASH: $${Math.round(g.money || 0).toLocaleString()}</div>
      </div>

      ${curVar && isMine ? `
        <div class="info-box small" style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn ${plot.partyOn ? "warn" : "accent"} small" onclick="window.__GAME__.toggleHousePlotParty(${plot.id})">${plot.partyOn ? "🎉 END PARTY" : "🎉 HOST HOUSE PARTY (+20% PAY)"}</button>
            <button class="btn primary small" onclick="window.__GAME__.cycleHousePlotRadio(${plot.id})">📻 RADIO: ${curRadioName}</button>
            <button class="btn ${plot.locked ? "warn" : "primary"} small" onclick="window.__GAME__.toggleHousePlotLock(${plot.id})">${plot.locked ? "🔒 DOORS LOCKED" : "🔓 DOORS UNLOCKED"}</button>
          </div>
          <button class="btn ghost small" onclick="window.__GAME__.clearHousePlot(${plot.id})">🗑 CLEAR PLOT</button>
        </div>` : ""}

      <div class="small" style="color:#ffd166;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">HOUSE VARIANTS (7 WALK-IN HOMES — UP TO $4.0M IMPERIAL COMPOUND)</div>
      <div class="upgrade-list" style="margin-bottom:12px;">${variantCards}</div>

      ${isMine ? `
        <div class="small" style="color:#80faff;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">EXTERIOR PAINT &amp; ROOF PALETTE</div>
        <div class="info-box small" style="display:grid;gap:8px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span style="width:70px;font-weight:700;">WALLS:</span>${swatchRow("wall", wallSwatches, curWall)}</div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span style="width:70px;font-weight:700;">TRIM:</span>${swatchRow("accent", accentSwatches, curAccent)}</div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span style="width:70px;font-weight:700;">ROOF:</span>${swatchRow("roof", roofSwatches, curRoof)}</div>
        </div>` : ""}`;
  },

  renderKitchenModal() {
    const el = document.getElementById("kitchen-content");
    if (!el) return;
    const g = this.game;
    const foodInv = g.foodInventory || {};
    const groceries = g.groceryCount || 0;
    const freePatron = (g.charityDonated || 0) >= 1500000;
    const label = g._activeKitchenLabel || "Home Kitchen";

    const rows = (KK.FOOD_RECIPE_ORDER || []).map((rid) => {
      const rec = KK.FOOD_RECIPES && KK.FOOD_RECIPES[rid];
      if (!rec) return "";
      const qty = foodInv[rid] || 0;
      const maxStack = rec.maxStack || 6;
      const full = qty >= maxStack;
      const canCook = rec.needsGrocery ? (groceries > 0) : (freePatron || (g.money || 0) >= (rec.cost || 0));
      const costBadge = rec.needsGrocery
        ? `🛒 1 MART GROCERY`
        : (freePatron ? "FREE (PATRON)" : (rec.cost > 0 ? "$" + rec.cost : "FREE"));
      return `
        <div class="upg-row ${qty > 0 ? "installed" : ""}">
          <div>
            <b style="color:#f8fafc;">${rec.icon} ${rec.name}</b>
            <span class="badge" style="margin-left:6px;border-color:${rec.needsGrocery ? "#38bdf8" : "#ffd166"};color:${rec.needsGrocery ? "#38bdf8" : "#ffd166"};">${costBadge}</span>
            <span class="badge" style="margin-left:4px;border-color:${qty > 0 ? "#2de08b" : "#64748b"};color:${qty > 0 ? "#2de08b" : "#94a3b8"};">IN BAG: ${qty}/${maxStack}</span>
            <div class="small" style="color:#2de08b;margin-top:2px;">${rec.buffLabel} (${Math.round((rec.durSec || 300) / 60)} min)</div>
            <div class="small muted">${rec.desc}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button class="btn primary small" onclick="window.__GAME__.cookMeal('${rid}')" ${(full || !canCook) ? "disabled" : ""}>${full ? "FULL" : (rec.needsGrocery && groceries <= 0 ? "NEED MART" : "🍳 COOK")}</button>
            ${qty > 0 ? `<button class="btn accent small" onclick="window.__GAME__.eatFoodItem('${rid}'); window.__GAME__.ui.renderKitchenModal();">🍽️ EAT NOW</button>` : ""}
          </div>
        </div>`;
    }).join("");

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <b>🍳 ${label.toUpperCase()}</b>
          <div class="small muted">Cook hot meals here &amp; pack them into your <b>[E] Inventory</b>! Shop at <b>Solnechny 24/7 Mini-Mart</b> for Fresh Groceries to unlock Gourmet Pancakes &amp; Sunday Feast!</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="badge" style="border-color:#38bdf8;color:#38bdf8;">🛒 GROCERIES: ${groceries}</span>
          <span style="font-weight:800;color:#2de08b;">$${Math.round(g.money || 0).toLocaleString()}</span>
          <button class="btn small" onclick="window.__GAME__.ui.openModal('inventory')">🎒 OPEN [E] BAG</button>
        </div>
      </div>
      <div class="upgrade-list">${rows}</div>`;
  },

  renderCharityModal() {
    const el = document.getElementById("charity-content");
    if (!el) return;
    const g = this.game;
    const donated = g.charityDonated || 0;
    const rank = g.getCharityRank ? g.getCharityRank() : "Community Supporter";
    const boostPct = g.getCharityPayMult ? Math.round((g.getCharityPayMult() - 1) * 100) : 0;
    const milestones = KK.CHARITY_MILESTONES || [];

    const mRows = milestones.map((m) => {
      const done = donated >= m.amount;
      return `
        <div class="upg-row ${done ? "installed" : ""}">
          <div>
            <b style="color:${done ? "#2de08b" : "#f8fafc"};">${done ? "✅" : "🔒"} ${m.title}</b>
            <span class="badge" style="margin-left:6px;border-color:${done ? "#2de08b" : "#ffd166"};color:${done ? "#2de08b" : "#ffd166"};">$${m.amount.toLocaleString()}</span>
            <div class="small muted" style="margin-top:2px;">${m.perk}</div>
          </div>
          <div>${done ? `<span class="tag-ok">UNLOCKED</span>` : `<span class="small muted">${Math.min(99, Math.floor((donated / m.amount) * 100))}%</span>`}</div>
        </div>`;
    }).join("");

    const tiers = [10000, 100000, 500000, 1000000];
    const btns = tiers.map((amt) => `
      <button class="btn ${(g.money || 0) >= amt ? "primary" : ""} small" onclick="window.__GAME__.donateToCharity(${amt})" ${(g.money || 0) < amt ? "disabled" : ""}>💖 DONATE $${amt.toLocaleString()}</button>`).join("");

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <b>💖 SOLNECHNY COMMUNITY FOUNDATION</b>
          <div class="small muted">Invest your courier fortune back into Ostrov Solnechny! Every <b>$100,000</b> donated grants a permanent <b>+1% Delivery Pay Boost</b> (up to +30%) and visually upgrades the Town Fountain Plaza!</div>
        </div>
        <div style="text-align:right;">
          <div style="font-weight:800;color:#ffd166;">RANK: ${rank}</div>
          <div class="small" style="color:#2de08b;">DONATED: $${donated.toLocaleString()} • +${boostPct}% PAY</div>
          <div class="small muted">WALLET: $${Math.round(g.money || 0).toLocaleString()}</div>
        </div>
      </div>
      <div class="info-box small" style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        ${btns}
      </div>
      <div class="small" style="color:#ffd166;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">COMMUNITY MILESTONES &amp; TOWN UPGRADES</div>
      <div class="upgrade-list">${mRows}</div>`;
  },

  renderPartyDjModal() {
    const el = document.getElementById("party_dj-content");
    if (!el) return;
    const g = this.game;
    const hd = g.housingDistrict;
    if (!hd) return;
    const isOn = !!hd.beachPartyOn;
    const curSt = hd.beachPartyStation || 2;
    const echoOn = hd.beachPartyEcho !== false;
    const themeIdx = hd.beachPartyTheme || 0;
    const themes = ["Cyber Neon", "Sunset Gold", "Tropical Rave"];
    const tracks = KK.RADIO_STATION_NAMES || ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];

    let trackBtns = "";
    for (let i = 1; i < tracks.length; i++) {
      const active = isOn && curSt === i;
      trackBtns += `
        <button type="button" class="btn ${active ? "primary" : "ghost"} small"
          onclick="window.__GAME__.housingDistrict.setBeachPartyState({ on: true, station: ${i} }, window.__GAME__); window.__GAME__.ui.renderPartyDjModal();"
          style="justify-content:flex-start;text-align:left;">
          ${active ? "🔊 PLAYING:" : "🎵"} ${tracks[i]}
        </button>`;
    }

    el.innerHTML = `
      <div class="info-box small" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;border-color:${isOn ? "#2de08b" : "#38bdf8"};">
        <div>
          <b>🎧 SOLNECHNY BEACH PARTY — LIVE DJ CONSOLE</b>
          <div class="small muted">Control the Beachfront Concert PA! Music plays with deep stadium echo strictly within the Beach Party Stage &amp; Dancefloor area (58m).</div>
        </div>
        <button type="button" class="btn ${isOn ? "warn" : "primary"}"
          onclick="window.__GAME__.housingDistrict.setBeachPartyState({ on: ${!isOn} }, window.__GAME__); window.__GAME__.ui.renderPartyDjModal();">
          ${isOn ? "⏹ END BEACH PARTY" : "🎉 START BEACH PARTY (+20% PAY)"}
        </button>
      </div>
      <div class="info-box small" style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn ${echoOn ? "primary" : "ghost"} small"
          onclick="window.__GAME__.housingDistrict.setBeachPartyState({ echo: ${!echoOn} }, window.__GAME__); window.__GAME__.ui.renderPartyDjModal();">
          🔊 CONCERT PA ECHO: ${echoOn ? "ON" : "OFF"}
        </button>
        <button type="button" class="btn accent small"
          onclick="window.__GAME__.housingDistrict.setBeachPartyState({ theme: ${(themeIdx + 1) % 3} }, window.__GAME__); window.__GAME__.ui.renderPartyDjModal();">
          🌈 LIGHT SHOW: ${themes[themeIdx]}
        </button>
        <button type="button" class="btn primary small"
          onclick="window.__GAME__.housingDistrict.launchFireworksSalvo(76, 102, 6); window.__GAME__.ui.toast('🎆 Stage Fireworks Salvo Launched!');">
          🎆 FIREWORKS SALVO
        </button>
        <button type="button" class="btn small"
          onclick="window.__GAME__.housingDistrict.triggerStageConfetti(window.__GAME__);">
          💨 STAGE CONFETTI BURST
        </button>
      </div>
      <div class="small" style="color:#ffd166;font-weight:800;margin:6px 0 5px 0;letter-spacing:0.6px;">SELECT BEACH STAGE TRACK (WHITE BAT AUDIO)</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;">
        ${trackBtns}
      </div>`;
  }
});
