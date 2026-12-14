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
      let totalCashBonus = 0;
      const ranks = KK.RANKS || [];
      for (let lv = prevLv + 1; lv <= nowInfo.level; lv++) {
        const r = ranks.find((x) => x.level === lv);
        if (r && r.cashBonus > 0) totalCashBonus += r.cashBonus;
      }
      if (this.game && totalCashBonus > 0) {
        this.game.money = (this.game.money || 0) + totalCashBonus;
        if (this.game._saveProgress) this.game._saveProgress(false);
      }
      this._enqueueBanner({
        kicker: `RANK UP! LEVEL ${nowInfo.level} / 50`,
        title: `${nowInfo.badge} ${nowInfo.title}`,
        sub: `${totalCashBonus > 0 ? `+$${totalCashBonus.toLocaleString()} Rank Bonus • ` : ""}${nowInfo.perk}`,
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

    this._checkAccum += dt;
    if (this._checkAccum < 0.75) return;
    this._checkAccum = 0;

    const g = this.game;
    if (!g) return;

    // 0. Passive Distance XP (+25 XP per km) & Exploration Cash (+$1 per 100m in any vehicle, incl. passengers #25!)
    if (typeof focusGx === "number" && typeof focusGz === "number") {
      if (this._lastDistX !== undefined) {
        const stepM = Math.hypot(focusGx - this._lastDistX, focusGz - this._lastDistZ);
        if (stepM > 0.5 && stepM < 600) {
          this._distXpAccum = (this._distXpAccum || 0) + stepM;
          if (this._distXpAccum >= 1000) {
            const kms = Math.floor(this._distXpAccum / 1000);
            this._distXpAccum -= kms * 1000;
            this.addXp(kms * 25, "Distance Traveled");
          }
          const inAnyVehicle = !g.onFoot || !!g.ridingWithPeerId || !!g.ridingPlanePeerId || !!(g.planes && g.planes.activePlane) || !!(g.boats && g.boats.activeBoat);
          if (inAnyVehicle) {
            this._distCashAccum = (this._distCashAccum || 0) + stepM;
            if (this._distCashAccum >= 100) {
              const dollars = Math.floor(this._distCashAccum / 100);
              this._distCashAccum -= dollars * 100;
              g.money = (g.money || 0) + dollars;
            }
          }
        }
      }
      this._lastDistX = focusGx;
      this._lastDistZ = focusGz;
    }

    // 1. Track visited islands across the 200km archipelago
    if (KK.ISLANDS) {
      for (let i = 0; i < KK.ISLANDS.length; i++) {
        const isl = KK.ISLANDS[i];
        const nx = (focusGx - isl.cx) / (isl.rx * 1.05);
        const nz = (focusGz - isl.cz) / (isl.rz * 1.05);
        if (nx * nx + nz * nz <= 1.0) {
          if (!this.visitedIslands[isl.id]) {
            this.visitedIslands[isl.id] = true;
            this.addXp(85, "Discovered " + isl.name);
            const cnt = Object.keys(this.visitedIslands).length;
            if (cnt >= 3) this.unlock("island_hopper");
            if (cnt >= 6) this.unlock("archipelago_tour");
          }
          if (isl.id === 10) this.unlock("fortress_sight");
          break;
        }
      }
    }
    if (KK.AI_FORTRESS && Math.hypot(focusGx - KK.AI_FORTRESS.cx, focusGz - KK.AI_FORTRESS.cz) < 3100) {
      this.unlock("fortress_sight");
    }

    // 2. Zolotoy International Airport visit
    const zia = (KK.AIRSTRIPS || []).find((a) => a.id === "savanna_strip");
    if (zia && !this.unlocked.zolotoy_airport && Math.hypot(focusGx - zia.x, focusGz - zia.z) < 420) {
      this.unlock("zolotoy_airport");
    }

    // 3. Driving speed, wealth, fleet & armory checks
    if (!g.onFoot && (!g.planes || !g.planes.activePlane) && g.vehicle && g.vehicle.speedKmh >= 200) {
      this.unlock("speed_demon");
    }
    if ((g.money || 0) >= 1000000) this.unlock("millionaire");
    if (g.stats && (g.stats.deliveries || 0) >= 1) this.unlock("first_delivery");
    if (g.stats && (g.stats.deliveries || 0) >= 5) this.unlock("veteran_hauler");
    if (g.ownedVehicles && Object.keys(g.ownedVehicles).length >= 4) this.unlock("collector_fleet");
    if (g.ownedWeapons && Object.keys(g.ownedWeapons).length >= 3) this.unlock("armory_collector");
    if (g.ownedPlanes) {
      const pCnt = Object.values(g.ownedPlanes).filter(Boolean).length;
      if (pCnt >= 3) this.unlock("air_baron");
    }
    if (g.boats && g.boats.activeBoat) this.unlock("sea_captain");

    // 4. Aviation milestone checks (Burj Mahiba Flyby, Mach 1, Airborne!)
    const ap = g.planes && g.planes.activePlane;
    if (ap) {
      if (!ap.onGround && ap.agl > 18) this.unlock("first_flight");
      if (ap.speedKmh >= 1225) this.unlock("supersonic");
      if (KK.ZOLOTOY_CITY && !ap.onGround && ap.gy > 80 && Math.hypot(ap.gx - KK.ZOLOTOY_CITY.cx, ap.gz - KK.ZOLOTOY_CITY.cz) < 420) {
        this.unlock("burj_flyby");
      }
    }
  }
};
