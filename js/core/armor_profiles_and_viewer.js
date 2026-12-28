// ============================================================================
// js/core/armor_profiles_and_viewer.js — Armor Profiles, Shell Penetration Tables, Hitcam & Protection Analysis Viewer
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  _getShellProfiles() {
    if (!KK.SHELL_PROFILES) {
      KK.SHELL_PROFILES = {
        pzfz140:   { id: "pzfz140",   name: "140mm PzFz-140 APFSDS",  cal: 140, type: "ap",   pen0: 920, vel: 1850, dropPerKm: 0.08 },
        nav406:    { id: "nav406",    name: "406mm B-37 Naval AP",    cal: 406, type: "ap",   pen0: 720, vel: 830,  dropPerKm: 0.05 },
        nav305:    { id: "nav305",    name: "305mm Obukhovskii AP",   cal: 305, type: "ap",   pen0: 510, vel: 762,  dropPerKm: 0.06 },
        nav127:    { id: "nav127",    name: "127mm Naval SAP-AP",     cal: 127, type: "ap",   pen0: 210, vel: 792,  dropPerKm: 0.09 },
        l27_120:   { id: "l27_120",   name: "120mm L27A1 APFSDS",     cal: 120, type: "ap",   pen0: 565, vel: 1650, dropPerKm: 0.10 },
        "3bm42":   { id: "3bm42",     name: "125mm 3BM42 APFSDS",     cal: 125, type: "ap",   pen0: 540, vel: 1700, dropPerKm: 0.11 },
        m1060:     { id: "m1060",     name: "105mm M1060 APFSDS",     cal: 105, type: "ap",   pen0: 440, vel: 1520, dropPerKm: 0.13 },
        l23_120:   { id: "l23_120",   name: "120mm L23 APFSDS",       cal: 120, type: "ap",   pen0: 410, vel: 1534, dropPerKm: 0.12 },
        dm33_105:  { id: "dm33_105",  name: "105mm DM33 APFSDS",      cal: 105, type: "ap",   pen0: 408, vel: 1455, dropPerKm: 0.13 },
        l28_105:   { id: "l28_105",   name: "105mm L28A1 APDS",       cal: 105, type: "ap",   pen0: 303, vel: 1478, dropPerKm: 0.17 },
        pzgr39_75: { id: "pzgr39_75", name: "75mm PzGr.39/42 APCBC",  cal: 75,  type: "ap",   pen0: 192, vel: 935,  dropPerKm: 0.22 },
        pzgr39_88: { id: "pzgr39_88", name: "88mm PzGr.39 APCBC",     cal: 88,  type: "ap",   pen0: 165, vel: 773,  dropPerKm: 0.21 },
        m62_76:    { id: "m62_76",    name: "76mm M62 APCBC",         cal: 76,  type: "ap",   pen0: 149, vel: 792,  dropPerKm: 0.23 },
        br365_85:  { id: "br365_85",  name: "85mm BR-365A APHEBC",    cal: 85,  type: "ap",   pen0: 148, vel: 792,  dropPerKm: 0.22 },
        "3bk29":   { id: "3bk29",     name: "125mm 3BK29 HEAT-FS",    cal: 125, type: "heat", pen0: 600, vel: 915,  dropPerKm: 0.00 },
        hesh140:   { id: "hesh140",   name: "140mm HESH-140",         cal: 140, type: "hesh", pen0: 210, vel: 780,  dropPerKm: 0.00 },
        "3of26":   { id: "3of26",     name: "125mm 3OF26 HE-FRAG",    cal: 125, type: "he",   pen0: 52,  vel: 850,  dropPerKm: 0.00 },
        pg7v:      { id: "pg7v",      name: "85mm PG-7V RPG-7 HEAT",  cal: 85,  type: "heat", pen0: 280, vel: 295,  dropPerKm: 0.00 },
        ap40:      { id: "ap40",      name: "40mm AutoKanone AP",     cal: 40,  type: "ap",   pen0: 145, vel: 1200, dropPerKm: 0.18 },
        ap30:      { id: "ap30",      name: "30mm 3UBR8 APDS",        cal: 30,  type: "ap",   pen0: 82,  vel: 970,  dropPerKm: 0.22 }
      };
    }
    return KK.SHELL_PROFILES;
  },

  _inferShellProfileId(cal, label = "") {
    const l = String(label || "").toLowerCase();
    if (l.includes("hesh")) return "hesh140";
    if (l.includes("heat") || l.includes("rpg")) return cal >= 100 ? "3bk29" : "pg7v";
    if (l.includes("he") || l.includes("frag") || l.includes("therm")) return "3of26";
    if (cal >= 135) return "pzfz140";
    if (cal >= 120) return "3bm42";
    if (cal >= 100) return "m1060";
    if (cal >= 35) return "ap40";
    return "ap30";
  },

  evaluateArmorHit(zoneRha, rawAngleDeg, shellId = "3bm42", rangeM = 500, hasEra = false, eraFace = null) {
    const profs = this._getShellProfiles();
    const sh = profs[shellId] || profs["3bm42"];
    const cal = sh.cal || 125;
    const isAp = (sh.type === "ap");
    const isHesh = (sh.type === "hesh");
    const isHeat = (sh.type === "heat");
    const isHe = (sh.type === "he");
    const penAtRange = Math.round(sh.pen0 * Math.max(0.45, 1.0 - (sh.dropPerKm || 0) * (Math.max(0, rangeM) / 1000)));
    const overmatchRatio = cal / Math.max(8, zoneRha);
    const normDeg = isAp
      ? (4.0 + Math.min(18.0, Math.max(0, overmatchRatio - 0.85) * 14.0))
      : 0;
    const clampedRaw = Math.max(0, Math.min(89, rawAngleDeg || 0));
    const impactAngle = Math.max(0, clampedRaw - normDeg);
    const cosEff = Math.cos(impactAngle * (Math.PI / 180));
    const fullSlope = 1.0 / Math.max(0.28, cosEff);
    const effSlope = isHesh ? (1.0 + (fullSlope - 1.0) * 0.5) : fullSlope;
    // Kontakt-5 / STURM heavy ERA degrades BOTH CE (+360mm) and KE (+115mm)!
    const eraActive = !!(hasEra && eraFace);
    const eraBonus = eraActive ? (isAp ? 115 : (isHeat ? 360 : 180)) : 0;
    const effArmor = Math.round(zoneRha * effSlope + eraBonus);
    const ricAngle = isAp
      ? (overmatchRatio >= 1.75 ? 89 : (overmatchRatio >= 1.15 ? 81 : 76))
      : (isHeat ? 80 : 88);
    let verdict = "NON-PENETRATION";
    let color = "#ef4444";
    if (clampedRaw >= ricAngle && !isHe) {
      verdict = "RICOCHET"; color = "#f59e0b";
    } else if (penAtRange >= effArmor * 1.10) {
      verdict = "PENETRATION"; color = "#34d399";
    } else if (penAtRange >= effArmor * 0.90) {
      verdict = "POSSIBLE"; color = "#facc15";
    }
    const ricChance = clampedRaw >= ricAngle ? 100 : (clampedRaw > ricAngle - 10 ? Math.round(((clampedRaw - (ricAngle - 10)) / 10) * 70) : 0);
    return {
      shell: sh, penAtRange, zoneRha, rawAngle: clampedRaw, normDeg,
      effArmor, eraBonus, eraActive, overmatchRatio, ricAngle, ricChance, verdict, color
    };
  },

  showTankHitCam(data) {
    const card = this._elHitCam || (this._elHitCam = document.getElementById("wt-hitcam-card"));
    if (!card || !data) return;
    const titleEl = document.getElementById("wt-hitcam-title");
    const svgEl = document.getElementById("wt-hitcam-svg");
    const mathEl = document.getElementById("wt-hitcam-math");
    const modsEl = document.getElementById("wt-hitcam-mods");
    const isRic = (data.verdict === "RICOCHET" || data.verdict === "NON-PENETRATION");
    card.classList.remove("hidden", "ricochet", "kill");
    if (data.isKill) card.classList.add("kill");
    else if (isRic) card.classList.add("ricochet");
    if (titleEl) titleEl.textContent = `${data.verdict} — ${data.zone || "HULL"}`;
    if (mathEl) {
      mathEl.textContent = `PEN ${Math.round(data.penMm || 0)}mm vs ${Math.round(data.effMm || 0)}mm RHAe (${(data.angleDeg || 0).toFixed(0)}°)`;
    }
    if (modsEl) {
      const ms = Array.isArray(data.modules) ? data.modules : [];
      modsEl.innerHTML = ms.length > 0
        ? ms.map((m) => `<span class="wt-hitcam-chip${m.includes("TRACK") ? " warn" : ""}">${m}</span>`).join("")
        : `<span class="wt-hitcam-chip warn">${isRic ? "NO INTERNAL DAMAGE" : "SPALLING"}</span>`;
    }
    if (svgEl) {
      const sk = data.sideKey || "front";
      const ix = sk === "side" ? 44 : 90;
      const iy = sk === "front" ? 26 : (sk === "rear" ? 86 : 56);
      const sx = sk === "side" ? 10 : 90;
      const sy = sk === "front" ? 4 : (sk === "rear" ? 106 : 56);
      const spallSvg = isRic
        ? `<line x1="${ix}" y1="${iy}" x2="${ix + 34}" y2="${iy - 16}" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 2"/>`
        : `<polygon points="${ix},${iy} ${sk === "side" ? 124 : 74},${sk === "front" ? 78 : (sk === "rear" ? 34 : 42)} ${sk === "side" ? 124 : 106},${sk === "front" ? 78 : (sk === "rear" ? 34 : 70)}" fill="rgba(255,140,40,0.38)" stroke="#fb923c" stroke-width="1"/>`;
      svgEl.innerHTML =
        `<rect x="52" y="20" width="76" height="72" rx="6" fill="rgba(30,41,59,0.85)" stroke="#64748b" stroke-width="1.5"/>`
        + `<rect x="44" y="22" width="8" height="68" rx="2" fill="rgba(71,85,105,0.7)"/>`
        + `<rect x="128" y="22" width="8" height="68" rx="2" fill="rgba(71,85,105,0.7)"/>`
        + `<circle cx="90" cy="54" r="19" fill="rgba(51,65,85,0.9)" stroke="#94a3b8" stroke-width="1.4"/>`
        + `<line x1="90" y1="35" x2="90" y2="8" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>`
        + `<rect x="74" y="72" width="32" height="14" rx="2" fill="rgba(245,158,11,0.28)" stroke="#f59e0b" stroke-width="0.9"/>`
        + spallSvg
        + `<line x1="${sx}" y1="${sy}" x2="${ix}" y2="${iy}" stroke="${isRic ? "#fbbf24" : "#34d399"}" stroke-width="2.4"/>`
        + `<circle cx="${ix}" cy="${iy}" r="4" fill="${isRic ? "#fbbf24" : "#ff4d5a"}"/>`;
    }
    if (this._hitCamTimer) clearTimeout(this._hitCamTimer);
    this._hitCamTimer = setTimeout(() => { card.classList.add("hidden"); }, data.isKill ? 4200 : 3200);
  },

  _getArmorProfile(spec, vs) {
    const id = spec ? spec.id : "";
    const hasK5 = (id === "t72" && !!(vs && vs.upgrades && vs.upgrades.t72Kontakt5 && !(vs.stowedUpgrades && vs.stowedUpgrades.t72Kontakt5)));
    const hasSturm = !!(vs && vs.upgrades && vs.upgrades.sturmKit && !(vs.stowedUpgrades && vs.stowedUpgrades.sturmKit));
    const sturmAdd = hasSturm ? 85 : 0;
    if (spec && spec.isKingTigerModern) {
      return { front: 980, turret: 1080, turretFront: 1080, turretSide: 440, turretRear: 220, sideFront: 420, sideRear: 240, rear: 200, roof: 110, belly: 120, hasEra: true };
    }
    if (spec && spec.isTigerModern) {
      return { front: 820, turret: 920, turretFront: 920, turretSide: 380, turretRear: 200, sideFront: 360, sideRear: 220, rear: 180, roof: 95, belly: 95, hasEra: true };
    }
    if (spec && spec.isMausModern) {
      return { front: 1450, turret: 1650, turretFront: 1650, turretSide: 740, turretRear: 380, sideFront: 680, sideRear: 440, rear: 360, roof: 210, belly: 260, hasEra: true };
    }
    if (spec && spec.isEisenkoloss) {
      return { front: 1180, turret: 1380, turretFront: 1380, turretSide: 580, turretRear: 260, sideFront: 560, sideRear: 320, rear: 260, roof: 165, belly: 220, hasEra: true };
    }
    if (spec && spec.isSchreckensfurst) {
      return { front: 900 + sturmAdd, turret: 950 + sturmAdd, turretFront: 950 + sturmAdd, turretSide: 420 + sturmAdd * 0.5, turretRear: 180, sideFront: 460 + sturmAdd * 0.5, sideRear: 200, rear: 180, roof: 85, belly: 65, hasEra: true };
    }
    if (id === "t72") {
      return { front: (hasK5 ? 560 : 460) + sturmAdd, turret: (hasK5 ? 640 : 540) + sturmAdd, turretFront: (hasK5 ? 640 : 540) + sturmAdd, turretSide: (hasK5 ? 240 : 190) + sturmAdd * 0.5, turretRear: 95, sideFront: 120 + sturmAdd * 0.4, sideRear: 80, rear: 50, roof: 45, belly: 35, hasEra: hasK5 || hasSturm };
    }
    if (id === "tm_sherman_fury") {
      return { front: 93, turret: 89, turretFront: 89, turretSide: 64, turretRear: 64, sideFront: 38, sideRear: 38, rear: 38, roof: 25, belly: 25, hasEra: false };
    }
    if (id === "tm_t34_85") {
      return { front: 90, turret: 90, turretFront: 90, turretSide: 75, turretRear: 52, sideFront: 45, sideRear: 45, rear: 40, roof: 20, belly: 20, hasEra: false };
    }
    if (id === "tm_panther_g") {
      return { front: 140, turret: 110, turretFront: 110, turretSide: 45, turretRear: 45, sideFront: 50, sideRear: 40, rear: 40, roof: 16, belly: 16, hasEra: false };
    }
    if (id === "tm_tiger_131") {
      return { front: 102, turret: 120, turretFront: 120, turretSide: 82, turretRear: 82, sideFront: 82, sideRear: 62, rear: 82, roof: 26, belly: 26, hasEra: false };
    }
    if (id === "tm_centurion_mk13") {
      return { front: 145, turret: 152, turretFront: 152, turretSide: 89, turretRear: 89, sideFront: 51, sideRear: 51, rear: 38, roof: 29, belly: 25, hasEra: false };
    }
    if (id === "tm_t55") {
      return { front: 190, turret: 205, turretFront: 205, turretSide: 130, turretRear: 65, sideFront: 80, sideRear: 80, rear: 45, roof: 30, belly: 20, hasEra: false };
    }
    if (id === "tm_m48_patton") {
      return { front: 175, turret: 178, turretFront: 178, turretSide: 76, turretRear: 51, sideFront: 76, sideRear: 51, rear: 35, roof: 25, belly: 25, hasEra: false };
    }
    if (id === "tm_chieftain_mk10") {
      return { front: 275, turret: 360, turretFront: 360, turretSide: 140, turretRear: 65, sideFront: 65, sideRear: 50, rear: 38, roof: 35, belly: 28, hasEra: false };
    }
    if (id === "tm_leopard_1a5") {
      return { front: 140, turret: 110, turretFront: 110, turretSide: 60, turretRear: 50, sideFront: 45, sideRear: 35, rear: 30, roof: 25, belly: 20, hasEra: false };
    }
    if (id === "tm_challenger_2") {
      return { front: 620, turret: 740, turretFront: 740, turretSide: 280, turretRear: 110, sideFront: 160, sideRear: 95, rear: 65, roof: 55, belly: 45, hasEra: false };
    }
    if (id === "harimau") {
      return { front: 210 + sturmAdd, turret: 230 + sturmAdd, turretFront: 230 + sturmAdd, turretSide: 105 + sturmAdd * 0.4, turretRear: 60, sideFront: 95 + sturmAdd * 0.4, sideRear: 65, rear: 45, roof: 35, belly: 30, hasEra: hasSturm };
    }
    if (id === "p1000_ratte") {
      return { front: 380, turret: 420, turretFront: 420, turretSide: 280, turretRear: 220, sideFront: 260, sideRear: 220, rear: 180, roof: 150, belly: 120, hasEra: true };
    }
    if (id === "pantsir_dev") {
      return { front: 55, turret: 48, turretFront: 48, turretSide: 32, turretRear: 24, sideFront: 32, sideRear: 24, rear: 20, roof: 18, belly: 18, hasEra: false };
    }
    if (id === "shilka" || id === "tm_m42_duster") {
      return { front: 28, turret: 24, turretFront: 24, turretSide: 18, turretRear: 15, sideFront: 18, sideRear: 16, rear: 15, roof: 12, belly: 10, hasEra: false };
    }
    if (id === "bm21") {
      return { front: 18, turret: 14, turretFront: 14, turretSide: 12, turretRear: 10, sideFront: 12, sideRear: 10, rear: 10, roof: 8, belly: 10, hasEra: false };
    }
    if (id === "btr80" || id === "komodo_turret" || id === "komodo_std" || id === "komodo_recon" || id === "humvee_recon" || id === "humvee_turret") {
      return { front: 26, turret: 22, turretFront: 22, turretSide: 16, turretRear: 14, sideFront: 16, sideRear: 14, rear: 12, roof: 10, belly: 10, hasEra: false };
    }
    return { front: 6, turret: 6, turretFront: 6, turretSide: 6, turretRear: 5, sideFront: 6, sideRear: 6, rear: 6, roof: 5, belly: 5, hasEra: false };
  },

  setProtectionShell(shellId) {
    this._paShellId = shellId || "3bm42";
    this._lastArmorTipHtml = "";
  },

  setProtectionRange(val) {
    this._paRangeM = Math.max(50, Math.min(2000, Number(val) || 500));
    const lbl = document.getElementById("pa-range-lbl");
    if (lbl) lbl.textContent = `${this._paRangeM}m`;
    this._lastArmorTipHtml = "";
  },

  _getNavalArmorProfile(boat) {
    const id = boat ? boat.id : "";
    if (id === "sovetsky_soyuz") {
      return { belt: 420, turret: 495, barbette: 425, deck: 155, conning: 425, bowStern: 75, superstruct: 50, hasEra: false };
    }
    if (id === "marat") {
      return { belt: 225, turret: 305, barbette: 250, deck: 76, conning: 254, bowStern: 125, superstruct: 38, hasEra: false };
    }
    if (id === "liberty") {
      return { belt: 28, turret: 35, barbette: 25, deck: 18, conning: 40, bowStern: 18, superstruct: 14, hasEra: false };
    }
    if (id === "zubr") {
      return { belt: 24, turret: 30, barbette: 22, deck: 16, conning: 28, bowStern: 18, superstruct: 14, hasEra: false };
    }
    if (id === "serna") {
      return { belt: 22, turret: 20, barbette: 18, deck: 14, conning: 24, bowStern: 16, superstruct: 12, hasEra: false };
    }
    return { belt: 10, turret: 10, barbette: 10, deck: 8, conning: 12, bowStern: 8, superstruct: 6, hasEra: false };
  },

  toggleArmorViewer() {
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (!activeBoat && (!this.vehicle || !this.vehicleRig || !this.vehicleRig.setArmorViewerMode)) return;
    this.armorViewerActive = !this.armorViewerActive;
    if (!this._paShellId) this._paShellId = activeBoat ? (activeBoat.id === "sovetsky_soyuz" ? "nav406" : (activeBoat.id === "marat" ? "nav305" : "nav127")) : "3bm42";
    if (!this._paRangeM) this._paRangeM = 500;
    if (activeBoat) {
      this._armorViewerBoat = this.armorViewerActive ? activeBoat : null;
      if (this.boats.setBoatArmorViewerMode) this.boats.setBoatArmorViewerMode(activeBoat, this.armorViewerActive);
      if (this.armorViewerActive && activeBoat.spec && activeBoat.spec.isBattleship) {
        const wantSh = activeBoat.id === "sovetsky_soyuz" ? "nav406" : "nav305";
        this._paShellId = wantSh;
        const sel = document.getElementById("pa-shell-sel");
        if (sel) sel.value = wantSh;
      }
      if (!this.armorViewerActive && this._paSimTimeout) {
        clearTimeout(this._paSimTimeout);
        this._paSimTimeout = null;
        if (this.boats.setBoatXray) this.boats.setBoatXray(activeBoat, false);
      }
    } else {
      if (this._armorViewerBoat && this.boats && this.boats.setBoatArmorViewerMode) {
        this.boats.setBoatArmorViewerMode(this._armorViewerBoat, false);
      }
      this._armorViewerBoat = null;
      const prof = this._getArmorProfile(this.vehicle.spec, this.vehicle.vState);
      this.vehicleRig.setArmorViewerMode(this.armorViewerActive, prof);
      if (!this.armorViewerActive && this._paSimTimeout) {
        clearTimeout(this._paSimTimeout);
        this._paSimTimeout = null;
        if (this.vehicleRig.setXrayMode) this.vehicleRig.setXrayMode(false);
      }
    }
    const ban = document.getElementById("armor-viewer-banner");
    const tip = document.getElementById("armor-viewer-tooltip");
    if (ban) ban.classList.toggle("hidden", !this.armorViewerActive);
    if (tip && !this.armorViewerActive) tip.classList.add("hidden");
  },

  _raycastArmorViewerHit() {
    if (!this.armorViewerActive || !this.camera) return null;
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (activeBoat && activeBoat.exteriorGroup) {
      activeBoat.mesh.updateMatrixWorld(true);
      this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
      const rawHits = this._armorRaycaster.intersectObject(activeBoat.exteriorGroup, true);
      const hit = rawHits.find((h) => {
        const o = h.object;
        if (!o || !o.visible || o.renderOrder >= 10) return false;
        const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
        return !!(m0 && !m0.transparent && m0.depthWrite !== false);
      });
      if (!hit) return null;
      const localPt = this._tmpArmPt || (this._tmpArmPt = new THREE.Vector3());
      localPt.copy(hit.point);
      activeBoat.mesh.worldToLocal(localPt);

      const sp = activeBoat.spec || { len: 20, width: 6, deckY: 2.0 };
      const prof = this._getNavalArmorProfile(activeBoat);
      const deckY = sp.deckY || 2.0;
      const halfL = (sp.len || 20) * 0.5;
      const halfW = (sp.width || 6) * 0.5;
      let inTurret = false;
      if (activeBoat.deckGuns) {
        for (const dg of activeBoat.deckGuns) {
          if (!dg.yawPiv) continue;
          let cur = hit.object;
          while (cur) {
            if (cur === dg.yawPiv) { inTurret = true; break; }
            if (cur === activeBoat.mesh) break;
            cur = cur.parent;
          }
          if (inTurret) break;
        }
      }
      let zoneName = "MAIN ARMORED BELT", nominal = prof.belt, sideKey = "side";
      if (inTurret) {
        zoneName = sp.isBattleship ? "MAIN BATTERY TURRET ARMOR" : "DECK GUN SHIELD";
        nominal = prof.turret;
        sideKey = "turret";
      } else if (localPt.y > deckY + (sp.isBattleship ? 6.0 : 2.2)) {
        zoneName = localPt.z > 0 ? "ARMORED CONNING TOWER / BRIDGE" : "SUPERSTRUCTURE / FUNNELS";
        nominal = localPt.z > 0 ? prof.conning : prof.superstruct;
        sideKey = "turret";
      } else if (localPt.y >= deckY - 0.5 && Math.abs(localPt.x) < halfW * 0.88) {
        zoneName = sp.isBattleship ? "ARMORED CITADEL DECK" : "WEATHER DECK";
        nominal = prof.deck;
        sideKey = "rear";
      } else if (Math.abs(localPt.z) > halfL * 0.62) {
        zoneName = localPt.z > 0 ? "BOW HULL PLATING" : "STERN HULL / STEERING GEAR";
        nominal = prof.bowStern;
        sideKey = localPt.z > 0 ? "front" : "rear";
      }

      let angleDeg = 0;
      const worldN = (this._tmpArmN || (this._tmpArmN = new THREE.Vector3())).set(0, 1, 0);
      if (hit.face && hit.object) {
        worldN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).normalize();
        const viewDir = (this._tmpArmDir || (this._tmpArmDir = new THREE.Vector3())).copy(this.camera.position).sub(hit.point).normalize();
        const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
        angleDeg = Math.acos(cosT) * (180 / Math.PI);
      }
      const ev = this.evaluateArmorHit(nominal, angleDeg, this._paShellId || "nav305", this._paRangeM || 500, false, null);
      return { hit, localPt: localPt.clone(), worldN: worldN.clone(), zoneName, inTurret, sideKey, ev, isBoat: true, boat: activeBoat };
    }

    if (!this.vehicleRig) return null;
    this.vehicleRig.root.updateMatrixWorld(true);
    this._armorRaycaster.setFromCamera(this._armorMouseNdc, this.camera);
    const rawHits = this._armorRaycaster.intersectObject(this.vehicleRig.root, true);
    const rootObj = this.vehicleRig.root;
    const isHierarchyVisible = (obj) => {
      let cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        if (cur === rootObj) return true;
        cur = cur.parent;
      }
      return true;
    };
    const hit = rawHits.find((h) => {
      const o = h.object;
      if (!o || !isHierarchyVisible(o) || o.renderOrder >= 10) return false;
      const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
      return !!(m0 && !m0.transparent && m0.depthWrite !== false);
    });
    if (!hit) return null;

    const sp = this.vehicle.spec;
    const prof = this._getArmorProfile(sp, this.vehicle.vState);
    const activeTurret = this.vehicleRig.armorTurretPivot || null;
    const hullRef = this.vehicleRig.armorChassis || rootObj;
    let inTurret = false;
    if (activeTurret) {
      let cur = hit.object;
      while (cur) {
        if (cur === activeTurret) { inTurret = true; break; }
        if (cur === rootObj) break;
        cur = cur.parent;
      }
    }
    const localPt = this._tmpArmPt || (this._tmpArmPt = new THREE.Vector3());
    localPt.copy(hit.point);
    (inTurret ? activeTurret : hullRef).worldToLocal(localPt);

    const halfW = (sp.bodyWidth || 3.2) * 0.42;
    const halfL = (sp.bodyLen || 6.2) * 0.34;
    const is140 = !!sp.isSchreckensfurst;
    const hullRoofY = is140 ? 1.56 : (sp.isTracked ? 1.52 : 1.72);
    const turRoofY  = is140 ? 0.78 : (sp.isTracked ? 0.68 : 0.62);
    const turSideW  = is140 ? 1.05 : Math.max(0.65, halfW * 0.56);
    const turRearZ  = is140 ? -1.15 : -Math.max(0.75, halfL * 0.45);
    const turFrontZ = is140 ? 1.05 : Math.max(0.65, halfL * 0.38);

    let zoneName = "FRONT GLACIS", nominal = prof.front, eraFace = "front", sideKey = "front";
    if (inTurret) {
      sideKey = "turret";
      if (localPt.y > turRoofY) { zoneName = "TURRET ROOF"; nominal = prof.roof; eraFace = null; }
      else if (localPt.z < turRearZ) { zoneName = "TURRET REAR / BUSTLE"; nominal = prof.turretRear; eraFace = null; }
      else if (Math.abs(localPt.x) > turSideW && localPt.z < turFrontZ) { zoneName = "TURRET SIDE"; nominal = prof.turretSide; eraFace = "side"; }
      else { zoneName = "TURRET FRONT / MANTLET"; nominal = prof.turretFront; eraFace = "front"; }
    } else {
      if (localPt.y < 0.56) { zoneName = "BELLY PLATE"; nominal = prof.belly; eraFace = null; }
      else if (localPt.y > hullRoofY && localPt.z < halfL * 0.52) { zoneName = "HULL ROOF / ENGINE DECK"; nominal = prof.roof; eraFace = null; sideKey = "rear"; }
      else if (Math.abs(localPt.x) > halfW) {
        zoneName = localPt.z >= 0 ? "FRONT-SIDE HULL" : "REAR-SIDE HULL";
        nominal = localPt.z >= 0 ? prof.sideFront : prof.sideRear;
        eraFace = localPt.z >= 0 ? "side" : null;
        sideKey = "side";
      } else if (localPt.z < -halfL) { zoneName = "REAR HULL / ENGINE DECK"; nominal = prof.rear; eraFace = null; sideKey = "rear"; }
    }

    let angleDeg = 0;
    const worldN = (this._tmpArmN || (this._tmpArmN = new THREE.Vector3())).set(0, 1, 0);
    if (hit.face && hit.object) {
      worldN.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).normalize();
      const viewDir = (this._tmpArmDir || (this._tmpArmDir = new THREE.Vector3())).copy(this.camera.position).sub(hit.point).normalize();
      const cosT = Math.max(0.15, Math.min(1.0, Math.abs(worldN.dot(viewDir))));
      angleDeg = Math.acos(cosT) * (180 / Math.PI);
    }
    const ev = this.evaluateArmorHit(nominal, angleDeg, this._paShellId || "3bm42", this._paRangeM || 500, prof.hasEra, eraFace);
    return { hit, localPt: localPt.clone(), worldN: worldN.clone(), zoneName, inTurret, sideKey, ev, isBoat: false };
  },

  // v32.8.0 CLICK-TO-SIMULATE 3D X-RAY PROTECTION ANALYSIS SHOT (TANKS & SHIPS!)
  simulateProtectionShot() {
    const res = this._raycastArmorViewerHit();
    if (!res) return false;
    const { hit, worldN, zoneName, sideKey, ev, isBoat, boat } = res;
    if (!isBoat && !this.vehicleRig) return false;
    const isBounce = (ev.verdict === "RICOCHET" || ev.verdict === "NON-PENETRATION");
    const camPos = this.camera.position;
    const shotDir = hit.point.clone().sub(camPos).normalize();
    const ox = hit.point.x + this.world.originX, oy = hit.point.y, oz = hit.point.z + this.world.originZ;
    const beamLen = isBoat ? 38 : 16;
    // Incoming shell beam
    this._spawnTracerBeam(ox - shotDir.x * beamLen, oy - shotDir.y * beamLen, oz - shotDir.z * beamLen, ox, oy, oz, isBounce ? 0xfbbf24 : 0x38bdf8, isBoat ? 0.16 : 0.08);
    if (isBounce) {
      const refl = shotDir.clone().reflect(worldN).normalize();
      this._spawnTracerBeam(ox, oy, oz, ox + refl.x * (isBoat ? 30 : 14), oy + refl.y * (isBoat ? 30 : 14), oz + refl.z * (isBoat ? 30 : 14), 0xfbbf24, isBoat ? 0.14 : 0.07);
      if (this.audio && this.audio.playArmorRicochet) this.audio.playArmorRicochet(ev.shell.cal);
    } else {
      if (isBoat && boat && this.boats) {
        if (this.boats.setBoatXray) this.boats.setBoatXray(boat, true);
        if (this._paSimTimeout) clearTimeout(this._paSimTimeout);
        this._paSimTimeout = setTimeout(() => {
          if (this.boats && this.boats.setBoatXray) this.boats.setBoatXray(boat, false);
          if (this.armorViewerActive && this.boats && this.boats.setBoatArmorViewerMode) {
            this.boats.setBoatArmorViewerMode(boat, true);
          }
        }, 3200);
      } else if (this.vehicleRig && this.vehicleRig.setXrayMode) {
        this.vehicleRig.setXrayMode(true);
        if (this._paSimTimeout) clearTimeout(this._paSimTimeout);
        this._paSimTimeout = setTimeout(() => {
          if (this.vehicleRig && this.vehicleRig.setXrayMode) this.vehicleRig.setXrayMode(false);
          if (this.armorViewerActive && this.vehicleRig.setArmorViewerMode) {
            this.vehicleRig.setArmorViewerMode(true, this._getArmorProfile(this.vehicle.spec, this.vehicle.vState));
          }
        }, 3200);
      }
      const penL = isBoat ? 12.0 : 3.8;
      this._spawnTracerBeam(ox, oy, oz, ox + shotDir.x * penL, oy + shotDir.y * penL, oz + shotDir.z * penL, 0xff4d5a, isBoat ? 0.18 : 0.09);
      for (let k = 0; k < 8; k++) {
        const sp = shotDir.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.65, (Math.random() - 0.5) * 0.55, (Math.random() - 0.5) * 0.65)).normalize();
        const len = (isBoat ? 5.5 : 1.4) + Math.random() * (isBoat ? 6.5 : 1.8);
        this._spawnTracerBeam(ox, oy, oz, ox + sp.x * len, oy + sp.y * len, oz + sp.z * len, 0xfb923c, isBoat ? 0.10 : 0.045);
      }
      if (this.audio && this.audio.playArmorClang) this.audio.playArmorClang(ev.shell.cal, false);
    }
    const isTmTank = !isBoat && !!(this.vehicle && this.vehicle.spec && this.vehicle.spec.isTonkMuseum);
    const simMods = isBounce ? [] : (
      isBoat
        ? (sideKey === "turret" ? ["SHELL MAGAZINE", "BARBETTE", "MAIN GUNS"]
          : (sideKey === "side" ? ["BOILER ROOM", "SHELL MAGAZINE", "HULL BREACH"]
          : (sideKey === "rear" ? ["STEAM TURBINES", "RUDDER GEAR", "PROPELLER SHAFT"]
          : ["FWD COMPARTMENT", "FLOODING", "BULKHEAD"])))
        : (isTmTank
          ? (sideKey === "turret" ? ["GUN BREECH", "GUNNER", "LOADER", "BUSTLE RACK"]
            : (sideKey === "rear" ? ["ENGINE BLOCK", "RADIATORS", "FUEL TANKS"]
            : (sideKey === "side" ? ["SPONSON AMMO RACK", "CREW", "FUEL TANK"]
            : ["DRIVER", "TRANSMISSION", "HULL AMMO"])))
          : (sideKey === "turret" ? ["GUN BREECH", "TURRET RING", "GUNNER"]
            : (sideKey === "rear" ? ["ENGINE", "RADIATOR", "TRANSMISSION"]
            : (sideKey === "side" ? ["AMMO CAROUSEL", "FUEL TANK", "CREW"]
            : ["DRIVER", "TRANSMISSION", "AMMO RACK"]))))
    );
    const isAmmoSim = !isBounce && simMods.some((m) => m.includes("AMMO") || m.includes("RACK") || m.includes("MAGAZINE"));
    if (isAmmoSim) {
      if (this.particles) this.particles.emitCrashBurst(ox, oy + 0.4, oz, isBoat ? 5.0 : 2.2, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playCookoffJet) this.audio.playCookoffJet();
    }
    this.showTankHitCam({
      verdict: isAmmoSim ? (isBoat ? "MAGAZINE DETONATION" : "AMMO RACK DETONATION") : ev.verdict, isKill: isAmmoSim,
      targetName: isBoat ? boat.spec.name : this.vehicle.spec.name,
      zone: zoneName, penMm: ev.penAtRange, effMm: ev.effArmor, angleDeg: ev.rawAngle,
      sideKey, modules: simMods
    });
    return true;
  },

  _getArmorMaterialName(spec, isBoat, boat) {
    if (isBoat) return (boat && boat.spec && boat.spec.isBattleship) ? "Krupp Cemented Naval Steel" : "Mild Marine Hull Steel";
    if (!spec) return "Rolled Homogeneous Steel (RHA)";
    if (spec.id === "tm_challenger_2") return "Dorchester / Chobham Composite";
    if (spec.id === "tm_chieftain_mk10") return "Stillbrew Composite + Cast Steel";
    if (spec.id === "tm_sherman_fury" || spec.id === "tm_t34_85") return "Cast & Welded Homogeneous Steel";
    if (spec.isSchreckensfurst) return "Winter-Basalt NERA Composite + RHA";
    if (spec.id === "t72") return "Composite Laminate + Kontakt ERA";
    if (spec.isTracked) return "Rolled Homogeneous Steel (RHA)";
    return "Structural / Light Armor Steel";
  },

  _updateArmorViewerTooltip() {
    const tip = this._elArmorTip || (this._elArmorTip = document.getElementById("armor-viewer-tooltip"));
    const activeBoat = (this.boats && this.boats.activeBoat && !this.onFoot) ? this.boats.activeBoat : null;
    if (!tip || !this.armorViewerActive || (!activeBoat && !this.vehicleRig) || !this.camera) return;
    const mp = this._armorMousePx || { x: 0, y: 0 };
    const cp = this.camera.position, cq = this.camera.quaternion;
    const sig = `${Math.round(mp.x)},${Math.round(mp.y)}|${cp.x.toFixed(2)},${cp.y.toFixed(2)},${cp.z.toFixed(2)}|${cq.x.toFixed(3)},${cq.y.toFixed(3)},${cq.z.toFixed(3)}|${this._paShellId || ""}|${this._paRangeM || 500}|${activeBoat ? activeBoat.id : (this.activeVehicleId || "")}`;
    if (this._lastArmorRaySig === sig) return;
    this._lastArmorRaySig = sig;
    const res = this._raycastArmorViewerHit();
    if (!res) { tip.classList.add("hidden"); return; }
    const { zoneName, ev, isBoat, boat } = res;
    const matLbl = this._getArmorMaterialName(this.vehicle ? this.vehicle.spec : null, isBoat, boat);
    const eraStr = ev.eraActive ? ` <span style="color:#38bdf8;">(+${ev.eraBonus}mm ERA)</span>` : "";
    const ratioPct = Math.max(4, Math.min(100, Math.round((ev.penAtRange / Math.max(1, ev.effArmor * 1.15)) * 100)));
    const html = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">`
      + `<span style="color:${ev.color};font-weight:900;font-size:12px;">${ev.verdict}</span>`
      + `<span style="color:#94a3b8;font-size:9.5px;">${ev.shell.cal}mm ${ev.shell.type.toUpperCase()}</span></div>`
      + `<div style="color:#7dd3fc;font-weight:800;margin-top:1px;">${zoneName}</div>`
      + `<div style="color:#94a3b8;font-size:9.5px;margin-bottom:4px;">${matLbl}</div>`
      + `<div style="height:5px;background:rgba(255,255,255,0.12);border-radius:3px;overflow:hidden;margin-bottom:4px;">`
      + `<div style="height:100%;width:${ratioPct}%;background:${ev.color};"></div></div>`
      + `<div>Shell Pen @ ${this._paRangeM || 500}m: <b>${ev.penAtRange} mm</b></div>`
      + `<div style="color:#fde047;">Effective RHAe: <b>${ev.effArmor} mm</b>${eraStr}</div>`
      + `<div>Nominal: <b>${ev.zoneRha} mm</b> @ <b>${ev.rawAngle.toFixed(1)}°</b>${ev.ricChance > 0 ? ` • Ric: <b style="color:#fbbf24;">${ev.ricChance}%</b>` : ""}</div>`
      + `<div style="color:#94a3b8;font-size:9.5px;margin-top:3px;">Click plate to simulate 3D X-Ray shot</div>`;
    if (this._lastArmorTipHtml !== html) {
      this._lastArmorTipHtml = html;
      tip.innerHTML = html;
    }
    tip.style.left = Math.min(window.innerWidth - 285, mp.x + 16) + "px";
    tip.style.top = Math.min(window.innerHeight - 165, mp.y + 16) + "px";
    tip.classList.remove("hidden");
  },

  toggleFcsLaser() {
    if (!this.vehicle || this.onFoot) return;
    const vid = this.vehicle.vState.vehicleId;
    const spec = this.vehicle.spec;
    const caps = (KK.getVehicleCaps && spec) ? KK.getVehicleCaps(vid, spec) : null;
    const hasStab = !!(spec && (spec.isSchreckensfurst || spec.hasFcs)) || vid === "harimau" || vid === "t72" || !!(caps && caps.hasStabilizer);
    if (!hasStab) {
      this.ui.toast("FCS & Gun Stabilizer is only equipped on stabilized tanks!", true);
      return;
    }
    this.fcsLaserOn = !this.fcsLaserOn;
    if (this.fcsLaserOn && this.camera) {
      const cd = this._tmpCamDir;
      this.camera.getWorldDirection(cd);
      this.fcsWorldYaw = Math.atan2(cd.x, cd.z);
      this.fcsWorldPitch = Math.max(-0.75, Math.min(0.95, Math.asin(Math.max(-0.98, Math.min(0.98, cd.y)))));
    }
    this.fcsPitchClamped = "";
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
  }
});
