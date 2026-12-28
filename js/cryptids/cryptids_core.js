// ============================================================================
// js/cryptids/cryptids_core.js — CryptidManager Core, Sanctuary/Land Safety, Combat Hit Registration & Network Sync
// ============================================================================
window.KK = window.KK || {};

KK.CryptidManager = class CryptidManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.projectiles = [];
    this.syncAccum = 0;
    this.anyThreatNear = false;
    this.cameraShakeOut = 0;
    this.empTrigger = null; // { dur, kind: "sonic" | "radiation" } consumed by main.js!

    this.geoLog = new THREE.CylinderGeometry(0.28, 0.32, 3.2, 6);
    this.geoLog.rotateZ(Math.PI / 2);
    this.matLog = new THREE.MeshStandardMaterial({ color: 0x523924, roughness: 0.94 });
    this.geoIceBall = new THREE.DodecahedronGeometry(0.68, 0);
    this.matIceBall = new THREE.MeshStandardMaterial({ color: 0xbceeff, emissive: 0x1c4a66, roughness: 0.35 });

    this.yeti = this._createYeti();
    this.snowman = this._createSnowman();
    this.sandworm = this._createSandworm();
    this.sirenhead = this._createSirenHead();
    this.trex = this._createTRex();
    this.brachios = [
      this._createBrachiosaurus(-4210, 1210, 1.05),
      this._createBrachiosaurus(-4490, 1430, 0.95),
      this._createBrachiosaurus(-4140, 1480, 1.12)
    ];
    this.godzilla = this._createGodzilla();
    this.moroz = this._createMorozWraith();
    this._mwFwd = new THREE.Vector3();

    this.allList = [this.yeti, this.snowman, this.sandworm, this.sirenhead, this.trex, this.godzilla, this.moroz];
    this.sandwormDist = 9999;
    this.sandwormActive = false;
    this.iceAuraStrength = 0;
    this.quicksandDrag = 0;
  }

  _inSanctuary(gx, gz, pad = 35) {
    if (KK.FAT_APE_FARM && Math.hypot(gx - KK.FAT_APE_FARM.x, gz - KK.FAT_APE_FARM.z) < (KK.FAT_APE_FARM.radius + pad)) return true;
    if (KK.BUTTONS_MESA && Math.hypot(gx - KK.BUTTONS_MESA.x, gz - KK.BUTTONS_MESA.z) < (KK.BUTTONS_MESA.radius + pad)) return true;
    if (KK.HOUSING_DISTRICT && Math.abs(gx - KK.HOUSING_DISTRICT.x) < (360 + pad) && Math.abs(gz - KK.HOUSING_DISTRICT.z) < (240 + pad)) return true;
    return false;
  }

  // Handle KPVT 14.5mm autocannon hit from a rearmed BTR-80 (Staggers & retreats — never permakills!)
  // v14.2 EXPONENTIAL CALIBER STUN FORMULA (Anchored to T-72B 125mm = 9.5s base!)
  _isLandSafe(gx, gz, coastM = 10.0, riverPad = 18.0, mainlandOnly = true, allowRivers = false) {
    if (allowRivers) {
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const islInfo = this.world.getIslandInfo ? this.world.getIslandInfo(gx, gz) : null;
      if (mainlandOnly && (!islInfo || !islInfo.island || islInfo.island.id !== 0 || islInfo.mask < 0.72)) return false;
      const b = this.world.getBiomeWeights ? this.world.getBiomeWeights(gx, gz) : null;
      if (b && (b.ocean || 0) > 0.08) return false;
      const ti = this.world.getTerrainInfo ? this.world.getTerrainInfo(gx, gz, false) : null;
      if (ti && ti.height < seaL + coastM) return false;
      return true;
    }
    if (mainlandOnly && this.world.isMainlandDry) return this.world.isMainlandDry(gx, gz, coastM, riverPad);
    return this.world.isDryInland ? this.world.isDryInland(gx, gz, coastM, riverPad) : true;
  }

  _moveDryLand(ent, desiredAng, stepDist, extraCheck = null, allowSlide = true) {
    const allowRivers = !!(ent && (ent.canCrossRivers || ent.kind === "sirenhead"));
    const offsets = allowSlide ? [0, 0.55, -0.55, 1.15, -1.15, 1.65, -1.65] : [0];
    for (let i = 0; i < offsets.length; i++) {
      const a = desiredAng + offsets[i];
      const nx = ent.gx + Math.sin(a) * stepDist;
      const nz = ent.gz + Math.cos(a) * stepDist;
      if (!this._isLandSafe(nx, nz, 10.0, 18.0, true, allowRivers)) continue;
      if (extraCheck && !extraCheck(nx, nz)) continue;
      ent.gx = nx;
      ent.gz = nz;
      return true;
    }
    return false;
  }

  _moveDryInlandFlee(ent, fleeAng, stepDist) {
    // Prefer fleeing away from player; if blocked by ocean/river, steer toward dry mainland interior!
    if (this._moveDryLand(ent, fleeAng, stepDist, null, true)) return true;
    const toCenter = Math.atan2(-ent.gx, -ent.gz);
    return this._moveDryLand(ent, toCenter, stepDist, null, true);
  }

  _calcCaliberStun(caliberMm = 125, shellMult = 1.0) {
    return +(9.5 * Math.pow(Math.max(10, caliberMm) / 125.0, 2.2) * shellMult).toFixed(2);
  }

  applyBulletHit(gx, gy, gz, audio, hasAcousticJam = false, caliberMm = 14.5) {
    // Exponential caliber power: 14.5mm (~0.10x), 23mm (~0.24x), 40mm (~0.80x)
    const calPow = Math.pow(Math.max(12, caliberMm) / 40.0, 2.1);
    const plk = KK._activePlakuchiy;
    if (plk && plk.alive && plk.mesh && plk.mesh.visible && Math.hypot(plk.gx - gx, plk.gz - gz) < 1.65 && gy >= plk.gy - 0.2 && gy <= plk.gy + 3.6) {
      const dmg = Math.max(18, caliberMm * 2.4);
      const res = plk.damage(dmg, { x: gx, y: gy, z: gz }, window._kkGame || null);
      if (audio && audio.playImpact) audio.playImpact(0.45);
      return { hit: true, name: `Plakuchiy (${res.zone})`, kind: "plakuchiy" };
    }
    for (const c of this.allList) {
      if (c.state === "dormant" || c.state === "submerged" || c.state === "resting") continue;
      if (c.kind === "sandworm" && c.state !== "stalk" && c.state !== "erupt" && c.state !== "burrow") continue;
      const hitRad = c.kind === "godzilla" ? 26 : (c.kind === "sandworm" ? 28 : 11);
      if (Math.hypot(c.gx - gx, c.gz - gz) < hitRad && Math.abs(c.gy - gy) < 42) {
        c.adaptedToMil = true;
        c.adaptTimer = 95.0;
        if (c.kind === "godzilla") {
          c.flashTimer = Math.max(c.flashTimer || 0, 0.5 + calPow * 0.8);
          // Small arms ricochet off kaiju scales; only heavy 35mm+ autocannons chip fatigue (no stagger-lock!)
          c.combatFatigue = (c.combatFatigue || 0) + (caliberMm >= 35 ? 3.2 : (caliberMm >= 20 ? 0.8 : 0.15));
          if (c.combatFatigue >= 100 && c.state !== "resting") {
            c.state = "resting"; c.restTimer = 75.0; c.combatFatigue = 0; c.beamTimer = 0;
            if (audio) audio.playCryptidSound("godzilla");
            return { hit: true, kind: "godzilla", staggered: true };
          }
          if (Math.random() < 0.22 && audio) audio.playCryptidSound("godzilla");
          return { hit: true, kind: "godzilla" };
        }
        if (c.kind === "sandworm") {
          // Armored chitin: small arms barely scratch it, and gunfire draws its seismic aggro!
          c.lastVibX = gx; c.lastVibZ = gz; c.hasLastVib = true;
          if (c.state === "patrol" || c.state === "confused") {
            c.state = "tremor"; c.stageTimer = 5.0;
          }
          const wormAdd = (caliberMm >= 35 ? 1.35 : (caliberMm >= 20 ? 0.52 : 0.18)) * Math.max(0.25, calPow * 1.25);
          c.counterAccum = (c.counterAccum || 0) + wormAdd;
          if (c.counterAccum >= 4.2) {
            const retreatDur = Math.max(16.0, Math.min(34.0, this._calcCaliberStun(caliberMm, 1.0) * 4.2 + 14.0));
            c.state = "burrow"; c.burrowTimer = 3.6; c.fleeTimer = retreatDur; c.eruptTimer = 0; c.counterAccum = 0;
            if (audio) audio.playCryptidSound("sandworm");
            return { hit: true, kind: "sandworm", staggered: true };
          }
          return { hit: true, kind: "sandworm", staggered: false };
        }
        if (c.kind === "sirenhead") {
          // Fix autocannon stunlock freeze: immune to repeated recoil for 14s; gunfire triggers rapid flank-evasion!
          c.lastHeardX = gx; c.lastHeardZ = gz; c.hasLastHeard = true;
          c.flankDir = (c.flankDir || 1) * (Math.random() < 0.35 ? -1 : 1);
          if (c.state === "recoil" || c.state === "flee") {
            return { hit: true, kind: "sirenhead", staggered: false };
          }
          if ((c.recoilImmuneTimer || 0) > 0) {
            // Shrugs off bullets while dashing perpendicular to turret aim!
            c.flankBurstTimer = Math.max(c.flankBurstTimer || 0, 2.2);
            if (c.state !== "strike") c.state = "strike";
            return { hit: true, kind: "sirenhead", staggered: false };
          }
          const addSH = (hasAcousticJam ? 1.15 : 0.55) * Math.max(0.25, calPow * 1.4);
          c.counterAccum = (c.counterAccum || 0) + addSH;
          if (c.counterAccum >= 2.6) {
            c.state = "recoil"; c.recoilTimer = 1.6; c.recoilImmuneTimer = 14.0;
            c.fleeTimer = 8.0; c.disengageTimer = 8.0; c.counterAccum = 0;
            if (audio) audio.playCryptidSound("sirenhead");
            return { hit: true, kind: "sirenhead", staggered: true };
          }
          return { hit: true, kind: "sirenhead", staggered: false };
        }
        if (c.kind === "moroz") {
          const addMw = 1.15 * Math.max(0.35, calPow * 1.45);
          c.counterAccum = (c.counterAccum || 0) + addMw;
          if (c.counterAccum >= 1.9) {
            c.state = "flee"; c.fleeTimer = 24.0; c.counterAccum = 0; c.recoilTimer = 0;
            if (audio) audio.playCryptidSound("moroz_shriek");
            return { hit: true, kind: "moroz", staggered: true };
          }
          c.recoilTimer = Math.max(c.recoilTimer || 0, 1.4);
          if (audio) audio.playCryptidSound("moroz_recoil");
          return { hit: true, kind: "moroz", staggered: false };
        }
        // YETI & ABOMINABLE SNOWMAN: Hilarious tumbling ragdoll launch when shot!
        if (c.kind === "yeti" || c.kind === "snowman") {
          if (c.state === "ragdoll") return { hit: true, kind: c.kind, staggered: false };
          const addAmt = 1.25 * Math.max(0.35, calPow * 1.5);
          c.counterAccum = (c.counterAccum || 0) + addAmt;
          if (c.counterAccum >= 1.6) {
            const awayAng = Math.atan2(c.gx - gx, c.gz - gz) + (Math.random() - 0.5) * 0.4;
            const launchSpd = Math.min(48, 16 + calPow * 28);
            c.state = "ragdoll";
            c.ragdollTimer = 3.2;
            c.rvx = Math.sin(awayAng) * launchSpd;
            c.rvy = Math.min(28, 11 + calPow * 15);
            c.rvz = Math.cos(awayAng) * launchSpd;
            c.rSpinX = (Math.random() > 0.5 ? 1 : -1) * (7.5 + Math.random() * 5.0);
            c.rSpinZ = (Math.random() - 0.5) * 9.0;
            c.fleeTimer = 18.0;
            c.counterAccum = 0;
            if (audio) audio.playCryptidSound(c.kind);
            return { hit: true, kind: c.kind, staggered: true };
          }
          return { hit: true, kind: c.kind, staggered: false };
        }
        const addAmt = 1.15 * Math.max(0.25, calPow * 1.45);
        c.counterAccum = (c.counterAccum || 0) + addAmt;
        if (c.counterAccum >= 2.2) {
          const retreatDur = Math.max(8.0, Math.min(48.0, this._calcCaliberStun(caliberMm, 1.0) * 6.5 + 12.0));
          c.state = "flee"; c.lockedTargetId = null; c.fleeTimer = retreatDur;
          c.counterAccum = 0;
          if (audio) audio.playCryptidSound(c.kind);
          return { hit: true, kind: c.kind, staggered: true };
        }
        return { hit: true, kind: c.kind, staggered: false };
      }
    }
    return { hit: false };
  }

  // TANK & ARTILLERY CANNON IMPACT (Exponential Caliber Stun w/ 125mm = 9.5s Base + Pinpoint APFSDS!)
  applyCannonHit(gx, gy, gz, shellType = "he", audio = null, caliberMm = null) {
    const isAp    = (shellType === "ap" || shellType === "ap140");
    const isHe    = (shellType === "he" || shellType === "hesh140");
    const isTherm = (shellType === "therm" || shellType === "therm140");
    const isRlg   = (shellType === "rlg140");
    const cal = caliberMm || ((shellType === "ap140" || shellType === "hesh140" || shellType === "therm140" || shellType === "rlg140") ? 140 : (shellType === "rocket122" ? 122 : 125));

    // v14.2: APFSDS IS A SINGLE PINPOINT DART (ZERO BLAST RADIUS!) — HE/HESH/Thermobaric have wide blast shockwaves!
    const blastRad = isAp ? 0.0 : (isTherm ? 46.0 : (shellType === "rocket122" ? 42.0 : (isRlg ? 30.0 : (isHe ? 26.0 : 22.0))));

    const plk = KK._activePlakuchiy;
    if (plk && plk.alive && plk.mesh && plk.mesh.visible) {
      const dPlk = Math.hypot(plk.gx - gx, plk.gz - gz);
      const hitR = isAp ? 1.85 : Math.max(2.6, blastRad * 0.52);
      const hitY = isAp ? 2.4 : Math.max(4.5, blastRad * 0.45);
      if (dPlk < hitR && Math.abs(plk.gy + 1.65 - gy) < hitY) {
        const dmg = Math.max(240, cal * 3.8) * Math.max(0.35, 1.0 - dPlk / (hitR + 2));
        const res = plk.damage(dmg, { x: gx, y: gy, z: gz }, window._kkGame || null);
        if (audio && audio.playImpact) audio.playImpact(0.9);
        return { hit: true, name: `Plakuchiy (${res.zone})`, kind: "plakuchiy" };
      }
    }

    const swm = this.sandworm;
    // HE / Thermobaric desert blast acts as a seismic lure (draws the Sandwyrm toward the crater!)
    if ((isHe || isTherm) && this.world.getBiomeWeights(gx, gz).desert > 0.36 && (swm.state === "patrol" || swm.state === "confused" || swm.state === "tremor") && Math.hypot(swm.gx - gx, swm.gz - gz) < 620) {
      swm.lastVibX = gx; swm.lastVibZ = gz; swm.hasLastVib = true;
      swm.state = "tremor";
      swm.stageTimer = 5.5;
      return { hit: true, kind: "sandworm" };
    }

    for (const c of this.allList) {
      if (c.state === "dormant" || c.state === "submerged" || c.state === "resting") continue;
      if (c.kind === "sandworm" && c.state !== "stalk" && c.state !== "erupt" && c.state !== "burrow") continue;
      // Tight direct body hitbox for pinpoint APFSDS vs full radius + blast for HE/Thermobaric!
      const entRad = isAp
        ? (c.kind === "godzilla" ? 13.5 : (c.kind === "sandworm" ? 16.0 : 5.5))
        : (c.kind === "godzilla" ? 26.0 : (c.kind === "sandworm" ? 28.0 : 10.5));
      const d = Math.hypot(c.gx - gx, c.gz - gz);
      if (d < (entRad + blastRad) && Math.abs(c.gy - gy) < (isAp ? 32 : 52)) {
        c.adaptedToMil = true;
        c.adaptTimer = 110.0;
        const shellMult = isTherm ? 1.42 : (isRlg ? 1.18 : (isAp ? 1.12 : 1.0));
        const stunSec = this._calcCaliberStun(cal, shellMult); // 125mm HE = 9.5s EXACT!

        if (c.kind === "godzilla") {
          c.flashTimer = 3.5;
          // Anti-stagger-lock: brief recoil with 16s stagger immunity; NEVER interrupts an active Atomic Breath!
          const canFlinch = (c.staggerImmuneTimer || 0) <= 0 && c.state !== "beam_fire";
          if (canFlinch) {
            c.staggerTimer = Math.max(c.staggerTimer || 0, Math.min(2.2, 1.35 + (cal >= 140 ? 0.55 : 0.25)));
            c.staggerImmuneTimer = 16.0;
            c.attackCd = Math.max(c.attackCd || 0, 2.5);
          }
          // Heavy cannon combat fatigue -> sustained firepower forces Godzilla back to his ridge patrol for 75s!
          const fatigueAdd = (cal >= 140 ? 28 : (cal >= 125 ? 21 : 14)) * (isTherm ? 1.32 : (isAp ? 1.12 : 1.0));
          c.combatFatigue = (c.combatFatigue || 0) + fatigueAdd;
          if (c.combatFatigue >= 100) {
            c.state = "resting";
            c.restTimer = 75.0; // Retreats to high alpine ridge for 75s instead of 3-minute nap
            c.combatFatigue = 0;
            c.beamTimer = 0;
            c.staggerTimer = 0;
          }
          if (audio) audio.playCryptidSound("godzilla");
          return { hit: true, kind: "godzilla", staggered: canFlinch, stunSec: canFlinch ? c.staggerTimer : 0 };
        }
        if (c.kind === "sirenhead") {
          // Heavy cannon forces short recoil -> aggressive flanking dash (NEVER permanently stunlocks!)
          c.lastHeardX = gx; c.lastHeardZ = gz; c.hasLastHeard = true;
          c.flankDir = (c.flankDir || 1) * -1;
          if ((c.recoilImmuneTimer || 0) <= 0 && c.state !== "recoil") {
            c.state = "recoil";
            c.recoilTimer = 1.9;
            c.recoilImmuneTimer = 14.0;
            c.fleeTimer = 9.0;
            c.disengageTimer = 7.0;
            c.counterAccum = 0;
            if (audio) audio.playCryptidSound("siren_sonic_blast");
            return { hit: true, kind: "sirenhead", staggered: true, stunSec: 1.9 };
          }
          c.flankBurstTimer = 3.0;
          if (audio) audio.playCryptidSound("sirenhead");
          return { hit: true, kind: "sirenhead", staggered: false, stunSec: 0 };
        }
        if (c.kind === "sandworm") {
          // Armored chitin: 1 Thermobaric or erupting mouth-shot forces immediate burrow; otherwise 2 tank shells!
          const shockAdd = (c.state === "erupt" ? 105 : (isTherm ? 100 : (isHe ? 62 : 48))) * (cal >= 140 ? 1.2 : 1.0);
          c.armorShock = (c.armorShock || 0) + shockAdd;
          c.lastVibX = gx; c.lastVibZ = gz; c.hasLastVib = true;
          if (c.armorShock >= 100) {
            c.state = "burrow";
            c.burrowTimer = 3.6;
            c.fleeTimer = Math.max(22.0, Math.min(34.0, stunSec * 2.6));
            c.disengageTimer = 22.0;
            c.armorShock = 0;
            c.counterAccum = 0;
            c.eruptTimer = 0;
            if (audio) audio.playCryptidSound("sandworm");
            return { hit: true, kind: "sandworm", staggered: true, stunSec };
          } else {
            // Pain thrash & immediate enrage toward the shooter!
            c.flinchTimer = 1.4;
            if (c.state === "patrol" || c.state === "confused" || c.state === "tremor") {
              c.state = "stalk";
            }
            if (audio) audio.playCryptidSound("sandworm");
            return { hit: true, kind: "sandworm", staggered: false, stunSec: 1.4 };
          }
        }
        if (c.kind === "yeti" || c.kind === "snowman") {
          // TEAM-ROCKET TANK SHELL RAGDOLL LAUNCH! Sends Yeti/Snowman cartwheeling across the trees!
          const awayAng = Math.atan2(c.gx - gx, c.gz - gz) + (Math.random() - 0.5) * 0.35;
          const power = (cal >= 140 ? 68 : (cal >= 125 ? 56 : 44)) * (isTherm ? 1.25 : 1.0);
          c.state = "ragdoll";
          c.ragdollTimer = 4.2;
          c.rvx = Math.sin(awayAng) * power;
          c.rvy = 26 + Math.random() * 12;
          c.rvz = Math.cos(awayAng) * power;
          c.rSpinX = (Math.random() > 0.5 ? 1 : -1) * (10.5 + Math.random() * 6.0);
          c.rSpinZ = (Math.random() - 0.5) * 12.0;
          c.fleeTimer = 22.0;
          c.counterAccum = 0;
          if (audio) audio.playCryptidSound(c.kind);
          return { hit: true, kind: c.kind, staggered: true, stunSec };
        }
        if (c.kind === "moroz") {
          // 30-SECOND TEAM-ROCKET TANK-SHELL RAGDOLL YEET!
          const awayAng = Math.atan2(c.gx - gx, c.gz - gz) + (Math.random() - 0.5) * 0.35;
          const power = (cal >= 140 ? 92 : (cal >= 125 ? 78 : 62)) * (isTherm ? 1.25 : 1.0);
          c.state = "ragdoll";
          c.ragdollTimer = 30.0;
          c.rvx = Math.sin(awayAng) * power;
          c.rvy = 34 + Math.random() * 16;
          c.rvz = Math.cos(awayAng) * power;
          c.rRotX = c.rRotX || 0;
          c.rRotZ = c.rRotZ || 0;
          c.rSpinX = (Math.random() > 0.5 ? 1 : -1) * (13.0 + Math.random() * 7.0);
          c.rSpinZ = (Math.random() - 0.5) * 16.0;
          c.lockedTargetId = null;
          c.fleeTimer = 14.0;
          c.circleTimer = 0;
          c.counterAccum = 0;
          if (audio) audio.playCryptidSound("moroz_shriek");
          return { hit: true, kind: "moroz", staggered: true, stunSec: 30.0 };
        }
        c.state = "flee"; c.lockedTargetId = null;
        c.fleeTimer = Math.max(22.0, stunSec * 3.2);
        c.counterAccum = 0;
        if (audio) audio.playCryptidSound(c.kind);
        return { hit: true, kind: c.kind, staggered: true, stunSec };
      }
    }
    return { hit: false };
  }

  summonMorozNear(px, pz, audio, ui) {
    const mw = this.moroz;
    if (!mw) return;
    const ang = Math.random() * Math.PI * 2;
    mw.gx = px + Math.cos(ang) * 95;
    mw.gz = pz + Math.sin(ang) * 95;
    mw.gy = this.world.getTerrainInfo(mw.gx, mw.gz, false).height;
    mw.state = "stalk";
    mw.fleeTimer = 0;
    mw.recoilTimer = 0;
    mw.shriekCd = 2.0;
    mw.whisperCd = 0;
    if (mw.mesh) {
      mw.mesh.visible = true;
      this.world.toLocal(mw.gx, mw.gy, mw.gz, mw.mesh.position);
    }
    if (audio) audio.playCryptidSound("moroz_shriek");
    if (ui) ui.toast("❄️ THE MOROZ-WRAITH HAS EMERGED NEARBY! Shine your headlights [L] to hold it back!", true);
  }

  // FLIR WHITE-HOT THERMAL SIGNATURE HIGHLIGHT (Makes cryptids blaze white-hot through night & fog!)
  setThermalMode(isFlir) {
    if (this._thermalOn === isFlir) return;
    this._thermalOn = isFlir;
    for (const c of this.allList) {
      if (!c.mesh) continue;
      c.mesh.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          if (!m.emissive) continue;
          if (isFlir) {
            if (m._origEmissiveHex === undefined) {
              m._origEmissiveHex = m.emissive.getHex();
              m._origEmissiveInt = m.emissiveIntensity !== undefined ? m.emissiveIntensity : 1.0;
            }
            m.emissive.setHex(0xffffff);
            m.emissiveIntensity = 1.65;
          } else if (m._origEmissiveHex !== undefined) {
            m.emissive.setHex(m._origEmissiveHex);
            m.emissiveIntensity = m._origEmissiveInt;
          }
        }
      });
    }
  }

  _spawnProjectile(kind, gx, gy, gz, vx, vy, vz) {
    if (this.projectiles.length > 8) return;
    const mesh = new THREE.Mesh(
      kind === "log" ? this.geoLog : this.geoIceBall,
      kind === "log" ? this.matLog : this.matIceBall
    );
    mesh.castShadow = true; this.scene.add(mesh);
    this.projectiles.push({ kind, gx, gy, gz, vx, vy, vz, life: 4.5, mesh });
  }

  // v17.3 FULL MULTIPLAYER MONSTER & GODZILLA ATOMIC BEAM SYNC!
  exportSyncState() {
    const out = {};
    for (const c of this.allList) {
      const entry = {
        x: +c.gx.toFixed(1), y: +c.gy.toFixed(1), z: +c.gz.toFixed(1),
        yaw: +c.yaw.toFixed(2), st: c.state, ph: +c.phase.toFixed(2),
        et: +(c.eruptTimer || 0).toFixed(2),
        vis: (c.mesh ? (c.mesh.visible ? 1 : 0) : 1)
      };
      if (c.kind === "yeti" || c.kind === "snowman" || c.kind === "moroz") {
        if (c.state === "ragdoll") {
          entry.rx = +(c.rRotX || 0).toFixed(2);
          entry.rz = +(c.rRotZ || 0).toFixed(2);
          entry.rsx = +(c.rSpinX || 0).toFixed(1);
          entry.rsz = +(c.rSpinZ || 0).toFixed(1);
        }
      }
      if (c.kind === "sandworm") {
        entry.bt = +(c.burrowTimer || 0).toFixed(2);
      }
      if (c.kind === "godzilla") {
        entry.stT = +(c.stageTimer || 0).toFixed(2);
        entry.twT = +(c.tailWhipTimer || 0).toFixed(2);
        entry.kT  = +(c.kickTimer || 0).toFixed(2);
        entry.npT = +(c.pulseTimer || 0).toFixed(2);
        entry.bX  = +(c.beamTargetX || c.gx).toFixed(1);
        entry.bZ  = +(c.beamTargetZ || c.gz).toFixed(1);
      }
      out[c.kind] = entry;
    }
    return out;
  }

  applySyncState(cryptidDict) {
    if (!cryptidDict || typeof cryptidDict !== "object") return;
    for (const c of this.allList) {
      const s = cryptidDict[c.kind]; if (!s) continue;
      c.tx = s.x; c.ty = s.y; c.tz = s.z; c.tyaw = s.yaw;
      c.state = s.st || c.state; c.eruptTimer = s.et || 0;
      if (typeof s.ph === "number") c.phase = s.ph;
      if (c.kind === "yeti" || c.kind === "snowman" || c.kind === "moroz") {
        if (c.state === "ragdoll") {
          if (typeof s.rx === "number") c.trRotX = s.rx;
          if (typeof s.rz === "number") c.trRotZ = s.rz;
          if (typeof s.rsx === "number") c.rSpinX = s.rsx;
          if (typeof s.rsz === "number") c.rSpinZ = s.rsz;
        } else {
          c.rRotX = 0; c.rRotZ = 0; c.trRotX = 0; c.trRotZ = 0; c.rSpinX = 0; c.rSpinZ = 0;
        }
      }
      if (c.kind === "sandworm" && typeof s.bt === "number") {
        c.burrowTimer = s.bt;
      }
      if (c.kind === "godzilla") {
        if (typeof s.stT === "number") c.stageTimer = s.stT;
        if (typeof s.twT === "number") c.tailWhipTimer = s.twT;
        if (typeof s.kT  === "number") c.kickTimer = s.kT;
        if (typeof s.npT === "number") c.pulseTimer = s.npT;
        if (typeof s.bX  === "number") c.beamTargetX = s.bX;
        if (typeof s.bZ  === "number") c.beamTargetZ = s.bZ;
      }
      if (Math.hypot(c.gx - c.tx, c.gz - c.tz) > 65) {
        c.gx = c.tx; c.gy = c.ty; c.gz = c.tz; c.yaw = c.tyaw;
      }
      if (c.mesh && s.vis) c.mesh.visible = true;
    }
  }

  applyRemoteCounter(kind, amount) {
    const map = { yeti: this.yeti, snowman: this.snowman, sandworm: this.sandworm, sirenhead: this.sirenhead, trex: this.trex, moroz: this.moroz };
    const c = map[kind];
    if (!c || c.state === "flee" || c.state === "dormant") return;
    c.counterAccum = (c.counterAccum || 0) + amount;
    if (c.counterAccum >= 2.2) { c.state = "flee"; c.lockedTargetId = null; c.fleeTimer = 26; c.counterAccum = 0; }
  }

  _collectPlayers(vehicle, remotePlayersMap, planesSys = null, gameCtx = null) {
    const ap = (planesSys && planesSys.activePlane) ? planesSys.activePlane : null;
    const onFoot = !!(gameCtx && gameCtx.onFoot && gameCtx.playerFoot && !ap);
    const pf = onFoot ? gameCtx.playerFoot : null;
    const upgLocal = (vehicle.vState && vehicle.vState.upgrades) || {};
    const localVid = (vehicle.spec && vehicle.spec.id) || "";
    const localJam = !onFoot && !!(vehicle.spec && (vehicle.spec.isSchreckensfurst || (localVid === "t72" && upgLocal.t72AcousticJammer)));
    const list = [ap ? {
      isLocal: true, isPlane: true, isOnFoot: false, plane: ap, vehicleId: ap.id || "",
      x: ap.gx, y: ap.gy, z: ap.gz,
      vx: ap.vx || 0, vy: ap.vy || 0, vz: ap.vz || 0,
      speedKmh: ap.speedKmh || 0, rpm: 3200, engineRunning: (ap.fuel || 0) > 0,
      headlights: !!ap.lightsOn, lightbar: false, hornActive: false, hasAcousticJammer: false
    } : onFoot ? {
      isLocal: true, isPlane: false, isOnFoot: true, vehicleId: "on_foot",
      x: pf.x, y: pf.y, z: pf.z,
      vx: pf.vx || 0, vy: pf.vy || 0, vz: pf.vz || 0,
      speedKmh: Math.hypot(pf.vx || 0, pf.vz || 0) * 3.6, rpm: 0, engineRunning: false,
      headlights: false, lightbar: false, hornActive: false, hasAcousticJammer: false
    } : {
      isLocal: true, isPlane: false, isOnFoot: false, vehicleId: localVid,
      x: vehicle.pos.x, y: vehicle.pos.y, z: vehicle.pos.z,
      vx: vehicle.vel.x, vy: vehicle.vel.y || 0, vz: vehicle.vel.z,
      speedKmh: vehicle.speedKmh, rpm: vehicle.rpm || 0, engineRunning: vehicle.engineRunning,
      headlights: vehicle.headlights, lightbar: vehicle.lightbar, hornActive: vehicle.hornActive,
      hasAcousticJammer: localJam
    }];
    if (remotePlayersMap) {
      for (const rp of remotePlayersMap.values()) {
        if (rp.plane && rp.plane.id) {
          list.push({
            isLocal: false, isPlane: true,
            x: rp.plane.x, y: rp.plane.y, z: rp.plane.z,
            vx: rp.plane.vx || 0, vy: rp.plane.vy || 0, vz: rp.plane.vz || 0,
            speedKmh: Math.hypot(rp.plane.vx || 0, rp.plane.vy || 0, rp.plane.vz || 0) * 3.6,
            engineRunning: true, headlights: !!rp.plane.lgt, lightbar: false, hornActive: false
          });
        } else {
          list.push({
            isLocal: false, isPlane: false, x: rp.gx, y: rp.gy, z: rp.gz,
            vx: rp.vx || 0, vy: 0, vz: rp.vz || 0,
            speedKmh: Math.hypot(rp.vx || 0, rp.vz || 0) * 3.6,
            engineRunning: rp.engOn !== undefined ? !!rp.engOn : true,
            headlights: rp.headlights, lightbar: rp.lightbar, hornActive: !!rp.hornActive
          });
        }
      }
    }
    return list;
  }

  _randomPlayerIn(players, filterFn) {
    const elig = [];
    for (const p of players) {
      if (this._inSanctuary(p.x, p.z, 10)) continue;
      if (!filterFn || filterFn(p)) elig.push(p);
    }
    return elig.length > 0 ? elig[Math.floor(Math.random() * elig.length)] : null;
  }

  // v17.3 GODZILLA HIGHEST-VALUE TARGET SCORING (Prioritizes 140A4 / Tanks / Armed Military / Expensive Vehicles!)
  _stepPatrolLoop(ent, dt, speed, extraCheck = null, turnRate = 1.6) {
    const wps = ent.patrolWaypoints;
    if (!wps || wps.length === 0) return;
    let idx = ent.patrolIdx || 0;
    const wp = wps[idx % wps.length];
    const dWp = Math.hypot(wp[0] - ent.gx, wp[1] - ent.gz);
    if (dWp < 120) {
      ent.patrolIdx = (idx + 1) % wps.length;
    }
    const tgt = wps[ent.patrolIdx % wps.length];
    const desAng = Math.atan2(tgt[0] - ent.gx, tgt[1] - ent.gz);
    let dy = desAng - ent.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    ent.yaw += dy * Math.min(1, dt * turnRate);
    if (!this._moveDryLand(ent, ent.yaw, speed * dt, extraCheck, true)) {
      // Blocked by water/sanctuary -> advance to next waypoint cleanly
      ent.patrolIdx = (ent.patrolIdx + 1) % wps.length;
    }
  }

  // Off-screen territory migration: keeps permanent roamers relevant across a 40km+ map!
  // Only triggers when completely out of sightline (dist > minFarDist) and NOT disengaging,
  // re-centering the patrol loop ahead of the player's corridor so they naturally emerge from fog/treeline!
  _maybeDriftTerritoryAhead(ent, dt, players, biomeFilter, minFarDist, aheadMin, aheadMax, loopRad, landCheck) {
    if (ent.migrateCd > 0) { ent.migrateCd -= dt; return; }
    if ((ent.disengageTimer || 0) > 0) return;
    const pick = this._nearestPlayerIn(players, ent.gx, ent.gz, biomeFilter);
    if (!pick.player) return;
    const tp = pick.player;
    if (pick.dist > minFarDist) {
      const spd = Math.hypot(tp.vx || 0, tp.vz || 0);
      const baseAng = spd > 4.0 ? Math.atan2(tp.vx, tp.vz) : (Math.random() * Math.PI * 2);
      for (let tries = 0; tries < 6; tries++) {
        const ang = baseAng + (Math.random() - 0.5) * (tries < 3 ? 0.85 : Math.PI * 2);
        const dist = aheadMin + Math.random() * (aheadMax - aheadMin);
        const nx = tp.x + Math.sin(ang) * dist;
        const nz = tp.z + Math.cos(ang) * dist;
        if (!this._isLandSafe(nx, nz, 10.0, 18.0, true)) continue;
        if (landCheck && !landCheck(nx, nz)) continue;
        ent.gx = nx; ent.gz = nz;
        ent.gy = this.world.getTerrainInfo(nx, nz, false).height;
        // Re-center the patrol loop around this active biome sector
        const wps = [];
        for (let k = 0; k < 6; k++) {
          const wa = (k / 6) * Math.PI * 2 + 0.3;
          wps.push([nx + Math.sin(wa) * loopRad, nz + Math.cos(wa) * loopRad]);
        }
        ent.patrolWaypoints = wps;
        ent.patrolIdx = 0;
        // Reset Sandwyrm spline trail so segments don't stretch across the map!
        if (ent.trail) {
          for (let i = 0; i < ent.trail.length; i++) {
            ent.trail[i] = { x: nx, y: ent.gy, z: nz - i * 15.0, yaw: ent.yaw };
          }
        }
        ent.migrateCd = 28.0;
        return;
      }
      ent.migrateCd = 6.0;
    } else if (pick.dist > 260 && pick.dist < minFarDist) {
      // Gentle long-range predator drift: angle patrol slightly toward the player's travel corridor
      const toP = Math.atan2(tp.x - ent.gx, tp.z - ent.gz);
      let dy = toP - ent.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      ent.yaw += dy * Math.min(1, dt * 0.45);
    }
  }

  _highestValueTargetIn(players, cx, cz, filterFn) {
    let best = null, bestScore = -1e9;
    for (const p of players) {
      if (this._inSanctuary(p.x, p.z, 10)) continue;
      if (filterFn && !filterFn(p)) continue;
      const d = Math.hypot(p.x - cx, p.z - cz);
      const vid = p.vehicleId || "";
      const valBonus = (vid === "pzkpfw_140a4") ? 900
        : (vid === "t72" || vid === "harimau" || vid === "shilka" || vid === "bm21") ? 600
        : (vid === "komodo_turret" || vid === "komodo_std" || vid === "btr80") ? 380
        : (vid === "gtr_r35" || vid === "porsche_dakar") ? 220 : 0;
      const score = valBonus - d * 0.45;
      if (score > bestScore) { bestScore = score; best = p; }
    }
    return best;
  }

  // v17.4 STICKY MONSTER TARGET LOCK (Strict single-target commitment — zero ping-ponging or spinning!)
  _pickStickyTarget(ent, players, cx, cz, filterFn, useHVT = false, maxKeepDist = 520) {
    if (ent.lockedTargetId) {
      for (const p of players) {
        if ((p.id || p.peerId || "local") === ent.lockedTargetId) {
          if (this._inSanctuary(p.x, p.z, 10)) break;
          const d = Math.hypot(p.x - cx, p.z - cz);
          if (d <= maxKeepDist && (!filterFn || filterFn(p))) return p;
        }
      }
      ent.lockedTargetId = null;
    }
    const chosen = useHVT
      ? this._highestValueTargetIn(players, cx, cz, filterFn)
      : this._nearestPlayerIn(players, cx, cz, filterFn).player;
    if (chosen) ent.lockedTargetId = chosen.id || chosen.peerId || "local";
    return chosen;
  }

  _pickStickyPair(ent, players, cx, cz, filterFn, maxKeepDist = 620, useHVT = false) {
    const p = this._pickStickyTarget(ent, players, cx, cz, filterFn, useHVT, maxKeepDist);
    return { player: p, dist: p ? Math.hypot(p.x - cx, p.z - cz) : 999999 };
  }

  _nearestPlayerIn(players, cx, cz, filterFn) {
    let best = null, bestD = 999999;
    for (const p of players) {
      if (this._inSanctuary(p.x, p.z, 10)) continue;
      if (filterFn && !filterFn(p)) continue;
      const d = Math.hypot(p.x - cx, p.z - cz);
      if (d < bestD) { bestD = d; best = p; }
    }
    return { player: best, dist: bestD };
  }
};
