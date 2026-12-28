// ============================================================================
// js/ui/ui_modals_world_and_settings.js — Field Repair, Co-op Pit Crew, Inventory, Settings/Env & Housing Modals
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.UIManager.prototype, {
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
        ${(isDev || (g.isDevPanelArmed && g.isDevPanelArmed())) ? `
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

    const canSeeDev = !!(g.isDevVerifiedUser && g.isDevVerifiedUser()) || !!(g.isDevPanelArmed && g.isDevPanelArmed());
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
