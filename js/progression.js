// ============================================================================
// js/progression.js (v19.0 ONLINE) — Persistent Ranks (10 Tiers w/ Real Perks)
// & 24 Achievements with Animated Gold Unlock Banners & Auto-Tracking!
// ============================================================================
window.KK = window.KK || {};

KK.ProgressionManager = class ProgressionManager {
  constructor(game) {
    this.game = game;
    this.xp = 0;
    this.unlocked = {};       // achievementId -> timestamp
    this.visitedIslands = {}; // islandId -> true
    this._bannerQueue = [];
    this._bannerTimer = 0;
    this._checkAccum = 0;
    this._lastRankLevel = 1;
    // v21.2 Live stunt & close-call state trackers for achievements!
    this._closeShaveArmed = false;
    this._closeShaveTimer = 0;
    this._invertedTime = 0;
    this._oneWingTime = 0;
    this._carAirTime = 0;
    this._patrolKills = 0;
    this._loadLocal();
  }

  _loadLocal() {
    try {
      const raw = localStorage.getItem("kk_progression_v19");
      if (raw) {
        const d = JSON.parse(raw);
        this.loadSave(d);
      }
    } catch (_) {}
  }

  _saveLocal() {
    try {
      localStorage.setItem("kk_progression_v19", JSON.stringify(this.exportSave()));
    } catch (_) {}
  }

  exportSave() {
    return {
      xp: Math.floor(this.xp || 0),
      unlocked: Object.assign({}, this.unlocked),
      visitedIslands: Object.assign({}, this.visitedIslands)
    };
  }

  loadSave(d) {
    if (!d || typeof d !== "object") return;
    if (typeof d.xp === "number" && isFinite(d.xp)) this.xp = Math.max(this.xp, Math.floor(d.xp));
    if (d.unlocked && typeof d.unlocked === "object") Object.assign(this.unlocked, d.unlocked);
    if (d.visitedIslands && typeof d.visitedIslands === "object") Object.assign(this.visitedIslands, d.visitedIslands);
    this._lastRankLevel = this.getRankInfo().level;
  }

  getRankInfo() {
    const ranks = KK.RANKS || [{ level: 1, xp: 0, title: "Oblast Rookie", badge: "🥉", color: "#94a3b8", contractBonus: 0, discount: 0, perk: "" }];
    let cur = ranks[0];
    let next = ranks[1] || null;
    for (let i = 0; i < ranks.length; i++) {
      if (this.xp >= ranks[i].xp) {
        cur = ranks[i];
        next = ranks[i + 1] || null;
      }
    }
    const span = next ? Math.max(1, next.xp - cur.xp) : 1;
    const pct = next ? Math.min(100, Math.round(((this.xp - cur.xp) / span) * 100)) : 100;
    return {
      level: cur.level,
      title: cur.title,
      badge: cur.badge,
      color: cur.color,
      contractBonus: cur.contractBonus || 0,
      discount: cur.discount || 0,
      perk: cur.perk || "",
      xp: this.xp,
      nextXp: next ? next.xp : cur.xp,
      nextTitle: next ? next.title : "MAX RANK",
      pct
    };
  }

  getContractPayoutMult() {
    return 1.0 + (this.getRankInfo().contractBonus || 0);
  }

  getCostDiscountMult() {
    return 1.0 - (this.getRankInfo().discount || 0);
  }

  addXp(amount, reason = "") {
    const amt = Math.round(amount || 0);
    if (amt <= 0) return;
    const prevLv = this.getRankInfo().level;
    this.xp += amt;
    const nowInfo = this.getRankInfo();
    this._saveLocal();
    if (nowInfo.level > prevLv) {
      this._lastRankLevel = nowInfo.level;
      this._enqueueBanner({
        kicker: `RANK UP! LEVEL ${nowInfo.level}`,
        title: `${nowInfo.badge} ${nowInfo.title}`,
        sub: `New Perk Unlocked: ${nowInfo.perk}`,
        accent: nowInfo.color
      });
      if (this.game && this.game.audio && this.game.audio.playAchievementChime) {
        this.game.audio.playAchievementChime(true);
      }
    }
  }

  unlock(achId) {
    if (!achId || this.unlocked[achId]) return false;
    const def = (KK.ACHIEVEMENTS || []).find((a) => a.id === achId);
    if (!def) return false;
    this.unlocked[achId] = Date.now();
    if (this.game && def.cash > 0) {
      this.game.money = (this.game.money || 0) + def.cash;
    }
    this._enqueueBanner({
      kicker: `🏆 ACHIEVEMENT UNLOCKED • ${def.cat.toUpperCase()}`,
      title: `${def.icon} ${def.name}`,
      sub: `${def.desc} (+$${def.cash.toLocaleString()} • +${def.xp} XP)`,
      accent: "#ffd166"
    });
    if (this.game && this.game.audio && this.game.audio.playAchievementChime) {
      this.game.audio.playAchievementChime(false);
    }
    this.addXp(def.xp, def.name);
    this._saveLocal();
    if (this.game && this.game._saveProgress) this.game._saveProgress(false);
    return true;
  }

  _enqueueBanner(item) {
    this._bannerQueue.push(item);
    if (this._bannerTimer <= 0) this._showNextBanner();
  }

  _showNextBanner() {
    const el = document.getElementById("achievement-banner");
    if (!el) { this._bannerQueue.length = 0; return; }
    const item = this._bannerQueue.shift();
    if (!item) {
      el.classList.remove("show");
      return;
    }
    el.style.borderColor = item.accent || "#ffd166";
    el.innerHTML = `
      <div class="ach-kicker" style="color:${item.accent || "#ffd166"};">${item.kicker}</div>
      <div class="ach-title">${item.title}</div>
      <div class="ach-sub">${item.sub}</div>`;
    el.classList.add("show");
    this._bannerTimer = 4.6;
  }

  update(dt, focusGx, focusGz) {
    if (this._bannerTimer > 0) {
      this._bannerTimer -= dt;
      if (this._bannerTimer <= 0) {
        if (this._bannerQueue.length > 0) {
          this._showNextBanner();
        } else {
          const el = document.getElementById("achievement-banner");
          if (el) el.classList.remove("show");
        }
      }
    }

    // High-frequency stunt timers (runs every frame — ultra lightweight!)
    const gNow = this.game;
    if (gNow) {
      const apLive = gNow.planes && gNow.planes.activePlane;
      if (apLive && !apLive.onGround) {
        // 1. Close Shave to Crashing into Ground: dive below 18m AGL at 260+ km/h, then pull back up above 34m!
        if (apLive.agl < 18 && apLive.agl > 1.2 && apLive.speedKmh >= 260 && !apLive.vtolMode) {
          this._closeShaveArmed = true;
          this._closeShaveTimer = 6.0;
          if (apLive.agl < 14 && apLive.speedKmh >= 400) this.unlock("tree_trimmer");
        } else if (this._closeShaveArmed) {
          this._closeShaveTimer -= dt;
          if (apLive.agl >= 34) {
            this._closeShaveArmed = false;
            this.unlock("close_shave");
          } else if (this._closeShaveTimer <= 0) {
            this._closeShaveArmed = false;
          }
        }
        // 2. Inverted flight (> 3s upside-down above 80m AGL!)
        if (apLive.agl > 80 && Math.abs(apLive.roll || 0) > 2.35) {
          this._invertedTime += dt;
          if (this._invertedTime >= 3.0) this.unlock("inverted_ace");
        } else {
          this._invertedTime = Math.max(0, this._invertedTime - dt * 2);
        }
        // 3. One-Wing Wonder (stay airborne 8+ seconds after losing a wing!)
        const mL = apLive.modules;
        if (mL && ((mL.wingL && mL.wingL.hp <= 0) || (mL.wingR && mL.wingR.hp <= 0))) {
          this._oneWingTime += dt;
          if (this._oneWingTime >= 8.0) this.unlock("one_wing_wonder");
        } else {
          this._oneWingTime = 0;
        }
        if ((apLive.gLoad || 1) >= 7.5) this.unlock("g_monster");
      } else {
        this._closeShaveArmed = false;
        this._invertedTime = 0;
        this._oneWingTime = 0;
      }

      // 4. Ground vehicle airtime tracker (Dukes of Kamenka!)
      if (!gNow.onFoot && !apLive && !(gNow.boats && gNow.boats.activeBoat) && gNow.vehicle) {
        const vAir = !gNow.vehicle.grounded && gNow.vehicle.speedKmh > 45;
        if (vAir) {
          this._carAirTime += dt;
          if (this._carAirTime >= 2.0) this.unlock("airtime_car");
        } else {
          this._carAirTime = 0;
        }
      }
    }

    this._checkAccum += dt;
    if (this._checkAccum < 0.75) return;
    this._checkAccum = 0;

    const g = this.game;
    if (!g) return;

    // 1. Track visited islands across the 200km archipelago + Island-specific achievements!
    if (KK.ISLANDS) {
      for (let i = 0; i < KK.ISLANDS.length; i++) {
        const isl = KK.ISLANDS[i];
        const nx = (focusGx - isl.cx) / (isl.rx * 1.15);
        const nz = (focusGz - isl.cz) / (isl.rz * 1.15);
        if (nx * nx + nz * nz <= 1.0) {
          if (!this.visitedIslands[isl.id]) {
            this.visitedIslands[isl.id] = true;
            this.addXp(85, "Discovered " + isl.name);
            const cnt = Object.keys(this.visitedIslands).length;
            if (cnt >= 3) this.unlock("island_hopper");
            if (cnt >= 6) this.unlock("archipelago_tour");
          }
          if (isl.id === 1) this.unlock("visit_tropika");
          else if (isl.id === 3) this.unlock("visit_severnyy");
          else if (isl.id === 4) this.unlock("visit_coral_cay");
          else if (isl.id === 5) this.unlock("visit_site140");
          else if (isl.id === 10) this.unlock("fortress_sight");
          break;
        }
      }
    }
    if (KK.AI_FORTRESS && Math.hypot(focusGx - KK.AI_FORTRESS.cx, focusGz - KK.AI_FORTRESS.cz) < 3100) {
      this.unlock("fortress_sight");
    }

    // 2. Landmark & Lore Sanctuary visits (Zolotoy Airport, Clarkson, Hammond, James May, Mega-Bridge!)
    const zia = (KK.AIRSTRIPS || []).find((a) => a.id === "savanna_strip");
    if (zia && !this.unlocked.zolotoy_airport && Math.hypot(focusGx - zia.x, focusGz - zia.z) < 420) {
      this.unlock("zolotoy_airport");
    }
    if (KK.CLARKSON_FARM && Math.hypot(focusGx - KK.CLARKSON_FARM.x, focusGz - KK.CLARKSON_FARM.z) < (KK.CLARKSON_FARM.radius || 220) + 80) {
      this.unlock("visit_clarkson");
    }
    if (KK.HAMMOND_MESA && Math.hypot(focusGx - KK.HAMMOND_MESA.x, focusGz - KK.HAMMOND_MESA.z) < (KK.HAMMOND_MESA.radius || 240) + 80) {
      this.unlock("visit_hammond");
    }
    if (KK.JAMES_MAY_BAR && Math.hypot(focusGx - KK.JAMES_MAY_BAR.x, focusGz - KK.JAMES_MAY_BAR.z) < 220) {
      this.unlock("visit_may_bar");
    }
    if (KK.MEGA_BRIDGE && Math.hypot(focusGx - KK.MEGA_BRIDGE.midX, focusGz - KK.MEGA_BRIDGE.midZ) < 2800) {
      this.unlock("mega_bridge_run");
    }

    // 3. Driving speed, off-road, night, storm, wealth, fleet & armory checks
    const ap = g.planes && g.planes.activePlane;
    const ab = g.boats && g.boats.activeBoat;
    if (!g.onFoot && !ap && !ab && g.vehicle) {
      const vSpd = g.vehicle.speedKmh || 0;
      if (vSpd >= 200) this.unlock("speed_demon");
      if (vSpd >= 300) this.unlock("speed_300");
      if (g.vehicle.pos && g.vehicle.pos.y >= 220) this.unlock("offroad_climber");
      if (vSpd >= 50 && g.vehicle.vState && Array.isArray(g.vehicle.vState.blownTires) && g.vehicle.vState.blownTires.some(Boolean)) {
        this.unlock("flat_tire_hero");
      }
      if (vSpd >= 60 && g.vehicle.headlights && g.weather && g.weather.isNight) {
        this.unlock("night_driver");
      }
      if (g.world && g.world.bridges && vSpd >= 8) {
        for (let bi = 0; bi < g.world.bridges.length; bi++) {
          const br = g.world.bridges[bi];
          if (Math.hypot(focusGx - br.x, focusGz - br.z) < 35) { this.unlock("bridge_crosser"); break; }
        }
      }
    }
    const curSpdAny = ap ? (ap.speedKmh || 0) : (ab ? (ab.speedKmh || 0) : (g.vehicle ? (g.vehicle.speedKmh || 0) : 0));
    if (curSpdAny >= 50 && g.weather && (g.weather.weather === "storm" || g.weather.weather === "snow" || g.weather.weather === "hurricane")) {
      this.unlock("storm_runner");
    }

    if ((g.money || 0) >= 1000000) this.unlock("millionaire");
    if ((g.money || 0) >= 5000000) this.unlock("oblast_oligarch");
    if (g.stats && (g.stats.deliveries || 0) >= 1) this.unlock("first_delivery");
    if (g.stats && (g.stats.deliveries || 0) >= 5) this.unlock("veteran_hauler");
    if (g.stats && (g.stats.deliveries || 0) >= 10) this.unlock("haul_10");
    if (g.ownedVehicles && Object.keys(g.ownedVehicles).length >= 4) this.unlock("collector_fleet");
    if (g.ownedWeapons) {
      const wCnt = Object.keys(g.ownedWeapons).length;
      if (wCnt >= 3) this.unlock("armory_collector");
      if (wCnt >= 6) this.unlock("full_arsenal");
      if (wCnt >= (KK.WEAPON_ORDER ? KK.WEAPON_ORDER.length : 9)) this.unlock("master_arsenal");
    }
    if (g.ownedPlanes) {
      const pCnt = Object.values(g.ownedPlanes).filter(Boolean).length;
      if (pCnt >= 3) this.unlock("air_baron");
    }
    if (ab) {
      this.unlock("sea_captain");
      if ((ab.speedKmh || 0) >= 70) this.unlock("high_seas_knot");
    }

    // 4. Aviation milestone checks (Burj Mahiba Flyby, Mach 1/2, Cloud Deck, Stratosphere, Night Hawk, X-Ray, Cockpit!)
    if (ap) {
      if (!ap.onGround && ap.agl > 18) this.unlock("first_flight");
      if (ap.speedKmh >= 1225) this.unlock("supersonic");
      if (ap.speedKmh >= 2200) this.unlock("mach_two");
      if (!ap.onGround && ap.gy >= 550) this.unlock("cloud_surfer");
      if (!ap.onGround && ap.gy >= 1200) this.unlock("stratosphere");
      if (!ap.onGround && ap.agl >= 100 && ap.lightsOn && g.weather && g.weather.isNight) this.unlock("night_hawk");
      if (ap.xrayOn) this.unlock("xray_engineer");
      if (!ap.onGround && ap.agl >= 60 && g.planeCamMode === 1) this.unlock("cockpit_pilot");
      if (KK.ZOLOTOY_CITY && !ap.onGround && ap.gy > 80 && Math.hypot(ap.gx - KK.ZOLOTOY_CITY.cx, ap.gz - KK.ZOLOTOY_CITY.cz) < 420) {
        this.unlock("burj_flyby");
      }
    }

    // 5. Cryptids, Titans & Ocean Monster Encounters!
    if (g.cryptids) {
      if (g.cryptids.godzilla && Math.hypot(focusGx - g.cryptids.godzilla.gx, focusGz - g.cryptids.godzilla.gz) < 450) {
        this.unlock("godzilla_spotter");
      }
      if ((g.cryptids.yeti && g.cryptids.yeti.state !== "dormant" && Math.hypot(focusGx - g.cryptids.yeti.gx, focusGz - g.cryptids.yeti.gz) < 160) ||
          (g.cryptids.snowman && g.cryptids.snowman.state !== "dormant" && Math.hypot(focusGx - g.cryptids.snowman.gx, focusGz - g.cryptids.snowman.gz) < 160)) {
        this.unlock("yeti_encounter");
      }
      if (g.cryptids.sandworm && g.cryptids.sandworm.state !== "dormant" && Math.hypot(focusGx - g.cryptids.sandworm.gx, focusGz - g.cryptids.sandworm.gz) < 190) {
        this.unlock("sandworm_dodge");
      }
      if (g.cryptids.sirenhead && g.cryptids.sirenhead.state !== "dormant" && Math.hypot(focusGx - g.cryptids.sirenhead.gx, focusGz - g.cryptids.sirenhead.gz) < 190) {
        this.unlock("siren_survivor");
      }
    }
    if (g.oceanCryptids) {
      for (const oc of [g.oceanCryptids.megalodon, g.oceanCryptids.kraken, g.oceanCryptids.yamato]) {
        if (oc && oc.state !== "dormant" && Math.hypot(focusGx - oc.gx, focusGz - oc.gz) < 380) {
          this.unlock("sea_monster"); break;
        }
      }
    }
    if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas)) {
      for (const m of g.savannaMechas.mechas) {
        if (m && m.isPatrol && Math.hypot(focusGx - m.gx, focusGz - m.gz) < 310) {
          this.unlock("mecha_witness"); break;
        }
      }
    }
  }
};
