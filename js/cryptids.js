// ============================================================================
// js/cryptids.js (v13) — Staged Buildup, Zero-Text Immersion, Articulated
// Klaxon Stalker, Animated Multi-Jaw Sandwyrm (Earth Rumble + Massive Internal Dmg),
// Volcanic T-Rex, Yeti, Snowman & Fat Ape's Farm Sanctuary Exclusion!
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
    return false;
  }

  // Handle KPVT 14.5mm autocannon hit from a rearmed BTR-80 (Staggers & retreats — never permakills!)
  // v14.2 EXPONENTIAL CALIBER STUN FORMULA (Anchored to T-72B 125mm = 9.5s base!)
  _isLandSafe(gx, gz, coastM = 10.0, riverPad = 18.0, mainlandOnly = true) {
    if (mainlandOnly && this.world.isMainlandDry) return this.world.isMainlandDry(gx, gz, coastM, riverPad);
    return this.world.isDryInland ? this.world.isDryInland(gx, gz, coastM, riverPad) : true;
  }

  _moveDryLand(ent, desiredAng, stepDist, extraCheck = null, allowSlide = true) {
    const offsets = allowSlide ? [0, 0.55, -0.55, 1.15, -1.15, 1.65, -1.65] : [0];
    for (let i = 0; i < offsets.length; i++) {
      const a = desiredAng + offsets[i];
      const nx = ent.gx + Math.sin(a) * stepDist;
      const nz = ent.gz + Math.cos(a) * stepDist;
      if (!this._isLandSafe(nx, nz)) continue;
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

  _makeShaggyFurTex(baseHex = "#3a2518", streakA = "rgba(18, 10, 6, 0.55)", streakB = "rgba(96, 68, 46, 0.36)") {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 256, 256);
    let s = 31337;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 420; i++) {
      ctx.strokeStyle = i % 2 === 0 ? streakA : streakB;
      ctx.lineWidth = 1.4 + rnd() * 2.4;
      const x = rnd() * 256, y = rnd() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 10, y + 12, x + (rnd() - 0.5) * 14, y + 26 + rnd() * 18);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  }

  _createYeti() {
    const grp = new THREE.Group();
    const furTex = this._makeShaggyFurTex("#3d2618", "rgba(16, 9, 5, 0.60)", "rgba(105, 74, 48, 0.35)");
    const fur   = new THREE.MeshStandardMaterial({ color: 0x4a3020, map: furTex, bumpMap: furTex, bumpScale: 0.25, roughness: 0.95 });
    const dark  = new THREE.MeshStandardMaterial({ color: 0x291a11, map: furTex, roughness: 0.96 });
    const skin  = new THREE.MeshStandardMaterial({ color: 0x261812, roughness: 0.88 });
    const eyeM  = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const tooth = new THREE.MeshStandardMaterial({ color: 0xf2ead7, roughness: 0.45 });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 1.65; grp.add(bodyPivot);
    // Hunched muscular gorilla-like torso & barrel chest
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), dark);
    pelvis.scale.set(1.05, 0.85, 0.92); bodyPivot.add(pelvis);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.22, 12, 10), fur);
    chest.scale.set(1.18, 1.15, 0.98); chest.position.set(0, 1.15, 0.22); chest.castShadow = true; bodyPivot.add(chest);
    const hump = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), fur);
    hump.scale.set(1.25, 0.82, 0.92); hump.position.set(0, 1.95, 0.08); bodyPivot.add(hump);

    // Sculpted ape skull, heavy brow ridge, glowing amber eyes & fanged jaw
    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.38, 0.62); bodyPivot.add(headGrp);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), fur);
    skull.scale.set(0.95, 1.05, 1.08); headGrp.add(skull);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.42), dark);
    brow.position.set(0, 0.22, 0.40); headGrp.add(brow);
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), skin);
    muzzle.scale.set(1.1, 0.85, 1.05); muzzle.position.set(0, -0.10, 0.46); headGrp.add(muzzle);
    for (const ex of [-0.20, 0.20]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), eyeM);
      eye.position.set(ex, 0.08, 0.54); headGrp.add(eye);
    }
    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.22, 0.26); headGrp.add(jawPivot);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.20, 0.48), skin);
    jaw.position.set(0, -0.08, 0.24); jawPivot.add(jaw);
    for (const fx of [-0.18, 0.18]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.20, 4), tooth);
      fang.position.set(fx, 0.08, 0.40); jawPivot.add(fang);
    }

    // Articulated knuckle-dragging gorilla arms (shoulder -> elbow -> clawed hand)
    const makeArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.48, 1.78, 0.22); bodyPivot.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 8), fur));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 1.35, 8), fur);
      upper.position.y = -0.68; upper.castShadow = true; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.35; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.24, 1.42, 8), dark);
      fore.position.y = -0.71; fore.castShadow = true; elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), skin);
      hand.scale.set(1.1, 0.75, 1.25); hand.position.y = -1.50; elbow.add(hand);
      return { shoulder, elbow };
    };
    const makeLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.62, -0.15, 0); bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.90, 8), fur);
      thigh.position.y = -0.45; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -0.90; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.78, 8), dark);
      shin.position.y = -0.39; shin.castShadow = true; knee.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.88), skin);
      foot.position.set(0, -0.76, 0.20); knee.add(foot);
      return { hip, knee };
    };
    const armL = makeArm(-1), armR = makeArm(1);
    const legL = makeLeg(-1), legR = makeLeg(1);

    grp.scale.setScalar(1.22);
    this.scene.add(grp);
    return {
      kind: "yeti", gx: 2250, gy: 15, gz: 720, tx: 2250, ty: 15, tz: 720,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      patrolWaypoints: [[2250, 720], [5100, 1950], [7200, -900], [4400, -2100]],
      patrolIdx: 1, ragdollTimer: 0, rvx: 0, rvy: 0, rvz: 0, rSpinX: 0, rSpinZ: 0, rRotX: 0, rRotZ: 0,
      stageTimer: 0, fleeTimer: 0, attackCd: 0, throwCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, bodyPivot, jawPivot, armL, armR, legL, legR
    };
  }

  _createSnowman() {
    const grp = new THREE.Group();
    const furTex = this._makeShaggyFurTex("#dcebf5", "rgba(130, 175, 205, 0.45)", "rgba(255, 255, 255, 0.55)");
    const fur  = new THREE.MeshStandardMaterial({ color: 0xe6f3fb, map: furTex, bumpMap: furTex, bumpScale: 0.28, roughness: 0.86 });
    const ice  = new THREE.MeshStandardMaterial({ color: 0x7ad7f0, emissive: 0x1a5b7a, emissiveIntensity: 0.65, roughness: 0.22, metalness: 0.15 });
    const skin = new THREE.MeshStandardMaterial({ color: 0x8bb0c4, roughness: 0.78 });
    const eyeM = new THREE.MeshBasicMaterial({ color: 0x00f5ff });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 1.85; grp.add(bodyPivot);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1.02, 10, 8), fur);
    pelvis.scale.set(1.05, 0.88, 0.92); bodyPivot.add(pelvis);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.36, 12, 10), fur);
    chest.scale.set(1.22, 1.18, 1.02); chest.position.set(0, 1.28, 0.18); chest.castShadow = true; bodyPivot.add(chest);
    // Jagged crystalline ice spires erupting from shoulders & spine!
    for (const [sx, sy, sz, h, rz] of [[-1.35, 2.35, -0.1, 1.8, 0.42], [1.35, 2.35, -0.1, 1.8, -0.42], [0, 2.55, -0.45, 1.6, 0], [-0.55, 2.15, -0.55, 1.25, 0.25], [0.55, 2.15, -0.55, 1.25, -0.25]]) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.32, h, 5), ice);
      sp.position.set(sx, sy, sz); sp.rotation.z = rz; sp.rotation.x = -0.28; bodyPivot.add(sp);
    }

    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.65, 0.58); bodyPivot.add(headGrp);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), fur);
    skull.scale.set(0.95, 1.08, 1.05); headGrp.add(skull);
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 5), ice);
      horn.position.set(sx * 0.44, 0.55, -0.05); horn.rotation.z = -sx * 0.42; headGrp.add(horn);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.095, 6, 6), eyeM);
      eye.position.set(sx * 0.22, 0.10, 0.58); headGrp.add(eye);
    }
    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.24, 0.28); headGrp.add(jawPivot);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.52), skin);
    jaw.position.set(0, -0.08, 0.24); jawPivot.add(jaw);

    const makeArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.62, 1.92, 0.18); bodyPivot.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.50, 8, 8), fur));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 1.50, 8), fur);
      upper.position.y = -0.75; upper.castShadow = true; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.50; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 1.56, 8), fur);
      fore.position.y = -0.78; fore.castShadow = true; elbow.add(fore);
      for (let c = -1; c <= 1; c++) {
        const ic = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.52, 4), ice);
        ic.position.set(c * 0.14, -1.78, 0.14); ic.rotation.x = Math.PI * 0.82; elbow.add(ic);
      }
      return { shoulder, elbow };
    };
    const makeLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.68, -0.15, 0); bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 1.0, 8), fur);
      thigh.position.y = -0.50; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -1.0; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.88, 8), fur);
      shin.position.y = -0.44; shin.castShadow = true; knee.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.96), skin);
      foot.position.set(0, -0.86, 0.22); knee.add(foot);
      return { hip, knee };
    };
    const armL = makeArm(-1), armR = makeArm(1);
    const legL = makeLeg(-1), legR = makeLeg(1);

    grp.scale.setScalar(1.28);
    this.scene.add(grp);
    return {
      kind: "snowman", gx: -14800, gy: 240, gz: -16500, tx: -14800, ty: 240, tz: -16500,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      patrolWaypoints: [[-14800, -16500], [-19200, -21400], [-16400, -25800], [-11500, -19800]],
      patrolIdx: 1, ragdollTimer: 0, rvx: 0, rvy: 0, rvz: 0, rSpinX: 0, rSpinZ: 0, rRotX: 0, rRotZ: 0,
      stageTimer: 0, fleeTimer: 0, attackCd: 0, throwCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, bodyPivot, jawPivot, armL, armR, legL, legR
    };
  }

  _createSandworm() {
    const grp = new THREE.Group();
    const matChitinA = new THREE.MeshStandardMaterial({ color: 0x9c7244, roughness: 0.88, metalness: 0.08 });
    const matChitinB = new THREE.MeshStandardMaterial({ color: 0x614222, roughness: 0.94 });
    const matSpine   = new THREE.MeshStandardMaterial({ color: 0x3b2615, roughness: 0.82 });
    const matGullet  = new THREE.MeshStandardMaterial({ color: 0x6b100b, emissive: 0x260402, roughness: 0.72 });
    const matAbyss   = new THREE.MeshBasicMaterial({ color: 0x120101 });
    const matTooth   = new THREE.MeshStandardMaterial({ color: 0xf7ebd2, roughness: 0.35, metalness: 0.15 });
    const matWake    = new THREE.MeshStandardMaterial({ color: 0xc99c63, roughness: 0.96, transparent: true, opacity: 0.88 });

    // Segment meshes live directly in grp (world-aligned local offsets driven by spline trail!)
    const segments = [];
    for (let i = 0; i < 16; i++) {
      const sGrp = new THREE.Group();
      const r = Math.max(5.2, 18.5 - i * 0.85);
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.90, r * 1.03, 19.0, 14),
        i % 2 === 0 ? matChitinA : matChitinB
      );
      cyl.rotation.x = Math.PI / 2; sGrp.add(cyl);
      const collar = new THREE.Mesh(new THREE.TorusGeometry(r * 0.98, 1.45, 7, 14), matSpine);
      sGrp.add(collar);
      for (const ang of [-0.55, 0, 0.55]) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5.2 - i * 0.18, 5), matSpine);
        sp.position.set(Math.sin(ang) * r, Math.cos(ang) * r + 1.4, 0);
        sp.rotation.z = -ang; sGrp.add(sp);
      }
      grp.add(sGrp); segments.push(sGrp);
    }

    const headSeg = segments[0];
    const throatOuter = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 10.5, 6.5, 14), matGullet);
    throatOuter.rotation.x = Math.PI / 2; throatOuter.position.z = 8.0; headSeg.add(throatOuter);
    const throatDeep = new THREE.Mesh(new THREE.CircleGeometry(10.4, 14), matAbyss);
    throatDeep.position.z = 9.4; headSeg.add(throatDeep);

    // Outer + inner concentric fang rings for terrifying gullet depth
    for (let t = 0; t < 16; t++) {
      const a = (t / 16) * Math.PI * 2;
      const fang = new THREE.Mesh(new THREE.ConeGeometry(1.15, 5.8, 5), matTooth);
      fang.position.set(Math.cos(a) * 11.4, Math.sin(a) * 11.4, 9.8);
      fang.rotation.z = a + Math.PI * 0.5; fang.rotation.x = Math.PI * 0.35;
      headSeg.add(fang);
    }
    for (let t = 0; t < 12; t++) {
      const a = (t / 12) * Math.PI * 2 + 0.15;
      const innerFang = new THREE.Mesh(new THREE.ConeGeometry(0.82, 4.2, 4), matTooth);
      innerFang.position.set(Math.cos(a) * 7.6, Math.sin(a) * 7.6, 8.6);
      innerFang.rotation.z = a + Math.PI * 0.5; innerFang.rotation.x = Math.PI * 0.42;
      headSeg.add(innerFang);
    }

    // 4 Tapered Organic Chitin Mandibles (multi-piece armored plates + curved inner tusks!)
    const jawFlaps = [];
    for (let j = 0; j < 4; j++) {
      const angle = (j / 4) * Math.PI * 2 + Math.PI * 0.25;
      const holder = new THREE.Group(); holder.rotation.z = angle; holder.position.z = 8.6;
      const hinge = new THREE.Group(); hinge.position.y = 14.5; holder.add(hinge);
      const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 6.2, 8.5, 6), matChitinB);
      basePlate.scale.set(1.15, 1.0, 0.36); basePlate.rotation.x = Math.PI * 0.5;
      basePlate.position.set(0, 0.6, 4.2); hinge.add(basePlate);
      const tipPlate = new THREE.Mesh(new THREE.ConeGeometry(3.9, 8.2, 6), matSpine);
      tipPlate.scale.set(1.1, 1.0, 0.34); tipPlate.rotation.x = Math.PI * 0.5;
      tipPlate.position.set(0, 0.1, 11.2); hinge.add(tipPlate);
      const innerFlesh = new THREE.Mesh(new THREE.ConeGeometry(3.0, 10.5, 6), matGullet);
      innerFlesh.scale.set(1.0, 1.0, 0.24); innerFlesh.rotation.x = Math.PI * 0.5;
      innerFlesh.position.set(0, -0.55, 6.2); hinge.add(innerFlesh);
      for (const [tx, tz, sz] of [[-3.4, 8.8, 5.6], [0, 12.2, 7.2], [3.4, 8.8, 5.6]]) {
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(1.1, sz, 5), matTooth);
        tusk.rotation.x = -Math.PI * 0.62; tusk.position.set(tx, -1.5, tz); hinge.add(tusk);
      }
      headSeg.add(holder); jawFlaps.push(hinge);
    }

    // Visible Traveling Surface Sand-Crest Wake (shows where the wyrm cruises underground!)
    const wakeMesh = new THREE.Group();
    const moundMain = new THREE.Mesh(new THREE.SphereGeometry(14.5, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), matWake);
    moundMain.scale.set(1.0, 0.38, 1.45); wakeMesh.add(moundMain);
    const moundTrail = new THREE.Mesh(new THREE.SphereGeometry(11.0, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.5), matWake);
    moundTrail.scale.set(0.95, 0.28, 1.6); moundTrail.position.set(0, 0, -16.0); wakeMesh.add(moundTrail);
    wakeMesh.visible = false;
    this.scene.add(wakeMesh);

    this.scene.add(grp);
    const startX = 2350, startZ = 3450;
    const trail = [];
    for (let i = 0; i < 24; i++) trail.push({ x: startX, y: 12, z: startZ - i * 16.0, yaw: 0 });
    return {
      kind: "sandworm", gx: startX, gy: 15, gz: startZ, tx: startX, ty: 15, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      patrolWaypoints: [
        [2350, 3450], [5200, 6200], [6400, 10600], [4900, 14800],
        [1800, 13400], [850, 8600], [1400, 5200]
      ],
      patrolIdx: 1, lastVibX: startX, lastVibZ: startZ, hasLastVib: false,
      stageTimer: 0, confusedTimer: 0, disengageTimer: 0, fleeTimer: 0,
      burrowTimer: 0, flinchTimer: 0, armorShock: 0, counterAccum: 0,
      eruptTimer: 0, cueCd: 0, attackCd: 0, dormantCd: 0,
      trail, mesh: grp, segments, jawFlaps, wakeMesh
    };
  }

  _makeMummifiedSkinTex() {
    if (this._mummifiedSkinTex) return this._mummifiedSkinTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#261915";
    ctx.fillRect(0, 0, 256, 256);
    let s = 4421;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Vertical dried sinew / bark-like flesh striations
    for (let i = 0; i < 190; i++) {
      const x = rnd() * 256, y = rnd() * 256;
      const w = 1.2 + rnd() * 4.2, h = 18 + rnd() * 68;
      ctx.fillStyle = i % 3 === 0 ? "rgba(12, 6, 5, 0.65)" : (i % 3 === 1 ? "rgba(74, 42, 34, 0.38)" : "rgba(48, 32, 26, 0.45)");
      ctx.fillRect(x, y, w, h);
    }
    // Mottled mummified necrosis / bark fissures
    for (let i = 0; i < 65; i++) {
      ctx.strokeStyle = i % 2 === 0 ? "rgba(8, 4, 4, 0.72)" : "rgba(92, 58, 46, 0.22)";
      ctx.lineWidth = 0.9 + rnd() * 1.6;
      const x = rnd() * 256, y = rnd() * 256;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + (rnd() - 0.5) * 18, y + 18, x + (rnd() - 0.5) * 24, y + 42);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 4);
    this._mummifiedSkinTex = tex;
    return tex;
  }

  _makeRustSirenTex() {
    if (this._rustSirenTex) return this._rustSirenTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#3f3a35";
    ctx.fillRect(0, 0, 256, 256);
    let s = 8837;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Oxidized rust patches & rainwater grime streaks
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(94, 46, 24, 0.34)" : "rgba(24, 22, 20, 0.40)";
      ctx.beginPath();
      ctx.ellipse(rnd() * 256, rnd() * 256, 6 + rnd() * 24, 4 + rnd() * 18, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = "rgba(110, 52, 22, 0.28)";
      ctx.fillRect(rnd() * 256, rnd() * 256, 1.5 + rnd() * 2.5, 16 + rnd() * 54);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    this._rustSirenTex = tex;
    return tex;
  }

  _createSirenHead() {
    const grp = new THREE.Group();
    const skinTex = this._makeMummifiedSkinTex();
    const rustTex = this._makeRustSirenTex();
    const matSkin  = new THREE.MeshStandardMaterial({ color: 0x3b2620, map: skinTex, bumpMap: skinTex, bumpScale: 0.28, roughness: 0.95 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x1b110f, map: skinTex, roughness: 0.97 });
    const matSinew = new THREE.MeshStandardMaterial({ color: 0x4d1f1b, roughness: 0.85 });
    const matSiren = new THREE.MeshStandardMaterial({ color: 0x524941, map: rustTex, bumpMap: rustTex, bumpScale: 0.22, roughness: 0.68, metalness: 0.45 });
    const matWire  = new THREE.MeshStandardMaterial({ color: 0x100f0f, roughness: 0.88 });
    const matMaw   = new THREE.MeshBasicMaterial({ color: 0x050101 });
    const matTooth = new THREE.MeshStandardMaterial({ color: 0xc9bba4, roughness: 0.58 });
    const matTongue = new THREE.MeshStandardMaterial({ color: 0x541818, roughness: 0.62 });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 8.4; grp.add(bodyPivot);
    // Skeletal protruding pelvis
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8), matSkin);
    pelvis.scale.set(1.12, 0.58, 0.65); bodyPivot.add(pelvis);

    const torsoPivot = new THREE.Group(); torsoPivot.position.y = 0.42; bodyPivot.add(torsoPivot);
    // Razor-thin mummified lumbar spine with jagged vertebrae
    const lowerSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.7, 8), matDark);
    lowerSpine.position.set(0, 1.32, -0.08); lowerSpine.rotation.x = 0.14; torsoPivot.add(lowerSpine);
    for (let v = 0; v < 7; v++) {
      const vert = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 5), matSkin);
      vert.rotation.x = -Math.PI * 0.45;
      vert.position.set(0, 0.48 + v * 0.48, -0.32 - v * 0.02); torsoPivot.add(vert);
    }
    // Emaciated hollow ribcage (thin core + protruding arched skeletal ribs!)
    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.26, 3.0, 9), matDark);
    chestCore.position.set(0, 3.75, 0.12); chestCore.rotation.x = 0.22; chestCore.castShadow = true; torsoPivot.add(chestCore);
    for (let r = 0; r < 6; r++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.62 + r * 0.055, 0.085, 6, 14), matSkin);
      rib.rotation.x = Math.PI * 0.5 + 0.18; rib.scale.set(1.25, 0.72, 1.0);
      rib.position.set(0, 2.38 + r * 0.44, 0.12 + r * 0.05); torsoPivot.add(rib);
    }
    // Wrapped black tendril/wire bands binding the torso
    for (let tw = 0; tw < 3; tw++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.042, 5, 12), matWire);
      wrap.rotation.x = Math.PI * 0.44 + (tw - 1) * 0.24; wrap.rotation.y = tw * 0.4;
      wrap.position.set(0, 2.8 + tw * 0.9, 0.14); torsoPivot.add(wrap);
    }
    // Bony gaunt clavicles & jutting shoulder blades
    for (const sx of [-1, 1]) {
      const clav = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 1.68, 7), matSkin);
      clav.rotation.z = sx * 1.40; clav.rotation.y = sx * 0.18;
      clav.position.set(sx * 0.82, 5.20, 0.32); torsoPivot.add(clav);
      const scap = new THREE.Mesh(new THREE.SphereGeometry(0.40, 7, 6), matDark);
      scap.scale.set(0.68, 1.35, 0.40); scap.position.set(sx * 0.62, 4.78, -0.36); torsoPivot.add(scap);
    }

    // CANONICAL SIREN HEAD: Dark rusted metal pole + TWO OPPOSITE-FACING ANTIQUE MEGAPHONES (teeth + tongue, NO sci-fi LEDs!)
    const headPivot = new THREE.Group(); headPivot.position.set(0, 5.38, 0.34); torsoPivot.add(headPivot);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 4.3, 9), matSiren);
    pole.position.y = 2.1; headPivot.add(pole);
    // Tightly coiled black wires spiraling up the pole
    for (let w = 0; w < 7; w++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.038, 5, 10), matWire);
      coil.rotation.x = Math.PI * 0.42 + (w % 2 === 0 ? 0.18 : -0.18);
      coil.position.y = 0.45 + w * 0.56; headPivot.add(coil);
    }
    for (const sx of [-1, 1]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.1, 5), matWire);
      cable.position.set(sx * 0.52, 1.25, -0.05); cable.rotation.z = -sx * 0.22;
      headPivot.add(cable);
    }

    const tongues = [];
    const buildSirenHorn = (sx, sy, rotY) => {
      const h = new THREE.Group(); h.position.set(sx, sy, 0.04); h.rotation.y = rotY;
      // Rusted rear siren housing / motor canister
      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.85, 10), matSiren);
      canister.rotation.x = Math.PI / 2; canister.position.z = -0.15; h.add(canister);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.85, 9), matSiren);
      neck.rotation.x = Math.PI / 2; neck.position.z = 0.48; h.add(neck);
      // Wide antique flared megaphone bell (open cone)
      const bell = new THREE.Mesh(new THREE.ConeGeometry(1.28, 2.55, 14, 1, true), matSiren);
      bell.rotation.x = -Math.PI / 2; bell.position.z = 1.65; h.add(bell);
      // Pitch-black abyssal throat inside the siren bell
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(1.14, 14), matMaw);
      mouth.position.z = 2.68; h.add(mouth);
      // Irregular jagged teeth lining the megaphone rim
      for (let ti = 0; ti < 12; ti++) {
        const ta = (ti / 12) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.32 + (ti % 3) * 0.09, 4), matTooth);
        tooth.position.set(Math.cos(ta) * 0.96, Math.sin(ta) * 0.96, 2.72);
        tooth.rotation.z = ta + Math.PI * 0.5;
        tooth.rotation.x = -0.25;
        h.add(tooth);
      }
      // Dark fleshy writhing tongue lolling slightly from the black speaker maw!
      const tonguePiv = new THREE.Group();
      tonguePiv.position.set(0, -0.15, 2.55);
      const tMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.20, 1.35, 7), matTongue);
      tMesh.rotation.x = Math.PI * 0.5 + 0.22; tMesh.position.set(0, -0.18, 0.58);
      tonguePiv.add(tMesh);
      h.add(tonguePiv);
      tongues.push(tonguePiv);
      headPivot.add(h);
    };
    // Canonical staggered OPPOSITE-FACING sirens (left-facing upper, right-facing lower!)
    buildSirenHorn(-0.22, 3.45, -Math.PI * 0.44);
    buildSirenHorn( 0.22, 2.15,  Math.PI * 0.46);

    // ABSURDLY LONG GROUND-SCRAPING SKELETAL ARMS (~11m total arm span hanging past knees to ankles!)
    const buildJointedArm = (side) => {
      const shoulder = new THREE.Group(); shoulder.position.set(side * 1.54, 5.05, 0.28); torsoPivot.add(shoulder);
      shoulder.add(new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), matSkin));
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.15, 5.4, 8), matSkin);
      upper.position.y = -2.7; upper.castShadow = true; shoulder.add(upper);
      // Twisted cable wrapping upper arm
      const armWire = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 4, 9), matWire);
      armWire.rotation.x = 1.25; armWire.position.y = -1.8; shoulder.add(armWire);
      const elbow = new THREE.Group(); elbow.position.y = -5.4; shoulder.add(elbow);
      elbow.add(new THREE.Mesh(new THREE.SphereGeometry(0.20, 7, 7), matDark));
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.10, 5.6, 8), matSkin);
      forearm.position.y = -2.8; forearm.castShadow = true; elbow.add(forearm);
      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.16), matDark);
      palm.position.y = -5.85; elbow.add(palm);
      // Long gnarled multi-jointed skeletal claws
      for (let f = -1.5; f <= 1.5; f += 1) {
        const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.010, 1.45, 5), matDark);
        finger.position.set(f * 0.095, -6.78, 0.18); finger.rotation.x = 0.36; elbow.add(finger);
      }
      return { shoulder, elbow };
    };

    const buildJointedLeg = (side) => {
      const hip = new THREE.Group(); hip.position.set(side * 0.66, -0.20, 0); bodyPivot.add(hip);
      hip.add(new THREE.Mesh(new THREE.SphereGeometry(0.30, 8, 8), matSkin));
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 4.2, 8), matSkin);
      thigh.position.y = -2.1; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -4.2; hip.add(knee);
      knee.add(new THREE.Mesh(new THREE.SphereGeometry(0.23, 7, 7), matDark));
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 4.1, 8), matSkin);
      shin.position.y = -2.05; shin.castShadow = true; knee.add(shin);
      const ankle = new THREE.Group(); ankle.position.y = -4.1; knee.add(ankle);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 1.38), matDark);
      foot.position.set(0, 0.05, 0.40); ankle.add(foot);
      return { hip, knee, ankle };
    };

    const armL = buildJointedArm(-1), armR = buildJointedArm(1);
    const legL = buildJointedLeg(-1), legR = buildJointedLeg(1);

    // Canonical Trevor Henderson height: ~40 ft (~13.4m) so he blends right at pine treetop height!
    grp.scale.setScalar(0.76);
    this.scene.add(grp);
    const startX = 3650, startZ = -350;
    return {
      kind: "sirenhead", gx: startX, gy: 18, gz: startZ, tx: startX, ty: 18, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      patrolWaypoints: [
        [3650, -350], [6400, -1800], [9200, 1200], [7400, 3600], [4200, 2400], [2900, 900]
      ],
      patrolIdx: 1, lastHeardX: startX, lastHeardZ: startZ, hasLastHeard: false,
      confusedTimer: 0, disengageTimer: 0, victoryTimer: 0, camoTimer: 0, camoCd: 0,
      headTwitchT: 0, headTwitchTarget: 0,
      stageTimer: 0, spawnCheckCd: 18, dormantCd: 0, fleeTimer: 0, attackCd: 0, sonicCd: 0, counterAccum: 0, cueCd: 0,
      mesh: grp, bodyPivot, torsoPivot, headPivot, armL, armR, legL, legR, tongues
    };
  }

  // v17.0.2 DETAILED NEUTRAL BRACHIOSAURUS (Sculpted Torso, 6-Segment Smooth Neck & 7-Segment Articulated Sweeping Tail!)
  _createBrachiosaurus(gx, gz, sc = 1.0) {
    const grp = new THREE.Group();
    const skinMat  = new THREE.MeshStandardMaterial({ color: 0x586b50, roughness: 0.86 });
    const darkMat  = new THREE.MeshStandardMaterial({ color: 0x3b4a35, roughness: 0.84 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x8e967b, roughness: 0.92 });
    const eyeMat   = new THREE.MeshBasicMaterial({ color: 0xf4c430 });
    const clawMat  = new THREE.MeshStandardMaterial({ color: 0x2a2620, roughness: 0.75 });

    // Sculpted organic torso (chest, mid-ribcage, sloping pelvis & underbelly)
    const chest = new THREE.Mesh(new THREE.SphereGeometry(2.55, 12, 10), skinMat);
    chest.scale.set(0.95, 1.05, 1.35); chest.position.set(0, 8.2, 1.6); chest.castShadow = true; grp.add(chest);
    const midBody = new THREE.Mesh(new THREE.SphereGeometry(2.65, 12, 10), skinMat);
    midBody.scale.set(1.0, 1.0, 1.55); midBody.position.set(0, 7.6, -0.4); midBody.castShadow = true; grp.add(midBody);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(2.15, 12, 10), skinMat);
    pelvis.scale.set(0.95, 0.92, 1.25); pelvis.position.set(0, 6.8, -2.9); pelvis.castShadow = true; grp.add(pelvis);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(2.2, 10, 8), bellyMat);
    belly.scale.set(0.92, 0.55, 1.85); belly.position.set(0, 5.7, -0.2); grp.add(belly);

    // Subtle dorsal ridge bumps along back
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 8, 6), darkMat);
      sp.scale.set(1.1, 0.65, 1.4);
      sp.position.set(0, 10.2 - i * 0.45, 2.2 - i * 1.05);
      grp.add(sp);
    }

    // 6-Segment Smooth Tapered & Curved Neck -> Sculpted Domed-Crest Head!
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 9.2, 3.3);
    const neckSegs = [];
    let nParent = neckPivot;
    const nRadii = [1.42, 1.22, 1.04, 0.88, 0.74, 0.62, 0.52];
    const nLen = 2.35;
    for (let i = 0; i < 6; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, nLen * 0.90, 0);
      segPiv.rotation.x = (i === 0) ? 0.44 : -0.055; // graceful upward S-curve
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(nRadii[i + 1], nRadii[i], nLen, 10), skinMat);
      cyl.position.y = nLen * 0.48; cyl.castShadow = true; segPiv.add(cyl);
      const joint = new THREE.Mesh(new THREE.SphereGeometry(nRadii[i + 1] * 1.01, 8, 8), skinMat);
      joint.position.y = nLen * 0.92; segPiv.add(joint);
      nParent.add(segPiv);
      neckSegs.push(segPiv);
      nParent = segPiv;
    }
    // Detailed Sauropod Head with Nasal Crest, Snout & Eyes
    const headGrp = new THREE.Group();
    headGrp.position.set(0, nLen * 0.95, 0.15);
    headGrp.rotation.x = -0.18;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.76, 10, 8), skinMat);
    cranium.scale.set(0.92, 0.95, 1.25); headGrp.add(cranium);
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.56, 10, 8), darkMat);
    crest.scale.set(0.75, 1.15, 1.05); crest.position.set(0, 0.58, 0.25); headGrp.add(crest);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.54, 1.28), skinMat);
    snout.position.set(0, -0.12, 1.02); headGrp.add(snout);
    for (const sx of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), eyeMat);
      eye.position.set(sx * 0.62, 0.16, 0.42); headGrp.add(eye);
    }
    nParent.add(headGrp);
    grp.add(neckPivot);

    // 7-Segment Smooth Articulated Sweeping Tail (Parented chain — zero broken seams!)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 6.9, -4.4);
    const tailSegs = [];
    let tParent = tailPivot;
    const tRadii = [1.55, 1.28, 1.02, 0.78, 0.56, 0.38, 0.22, 0.08];
    const tLen = 2.35;
    for (let i = 0; i < 7; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -tLen * 0.90);
      segPiv.rotation.x = (i < 3) ? -0.10 : 0.05; // smooth natural droop then gentle lift
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(tRadii[i + 1], tRadii[i], tLen, 10), skinMat);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -tLen * 0.48; cyl.castShadow = true; segPiv.add(cyl);
      const joint = new THREE.Mesh(new THREE.SphereGeometry(tRadii[i + 1] * 1.01, 8, 8), skinMat);
      joint.position.z = -tLen * 0.92; segPiv.add(joint);
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    grp.add(tailPivot);

    // 4 Muscular Pillar Legs w/ Knees, Feet & Claws
    const legs = [];
    for (const [lx, lz, h] of [[-1.75, 2.3, 7.2], [1.75, 2.3, 7.2], [-1.65, -2.8, 6.2], [1.65, -2.8, 6.2]]) {
      const lp = new THREE.Group(); lp.position.set(lx, h, lz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.72, h * 0.55, 10), skinMat);
      upper.position.y = -h * 0.27; upper.castShadow = true; lp.add(upper);
      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.74, 8, 8), skinMat);
      knee.position.y = -h * 0.54; lp.add(knee);
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.70, 0.78, h * 0.46, 10), skinMat);
      lower.position.y = -h * 0.77; lower.castShadow = true; lp.add(lower);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.90, 0.45, 10), darkMat);
      foot.position.y = -h + 0.22; lp.add(foot);
      for (const cx of [-0.36, 0, 0.36]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 6), clawMat);
        claw.rotation.x = Math.PI / 2; claw.position.set(cx, -h + 0.14, 0.82); lp.add(claw);
      }
      grp.add(lp); legs.push(lp);
    }

    grp.scale.set(sc, sc, sc);
    this.scene.add(grp);
    return {
      gx, gy: 38, gz, yaw: Math.random() * Math.PI * 2,
      homeX: gx, homeZ: gz, phase: Math.random() * 6.28,
      kickCd: 0, mesh: grp, neckPivot, neckSegs, tailPivot, tailSegs, legs, scale: sc
    };
  }

  // v17.0.2 DETAILED VOLCANIC T-REX (Sculpted Skull, Teeth, Osteoderms, Muscular Limbs & 5-Segment Sweeping Tail!)
  _createTRex() {
    const grp = new THREE.Group();
    const scaleMat  = new THREE.MeshStandardMaterial({ color: 0x354428, roughness: 0.84 });
    const darkMat   = new THREE.MeshStandardMaterial({ color: 0x222b1a, roughness: 0.86 });
    const bellyMat  = new THREE.MeshStandardMaterial({ color: 0x6b6043, roughness: 0.90 });
    const lavaMat   = new THREE.MeshStandardMaterial({ color: 0xa82e12, emissive: 0x4a1004, roughness: 0.65 });
    const eyeMat    = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const toothMat  = new THREE.MeshBasicMaterial({ color: 0xf7f2e1 });
    const tongueMat = new THREE.MeshStandardMaterial({ color: 0x8a2430, roughness: 0.6 });
    const clawMat   = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 0.65 });

    // Sculpted muscular theropod torso (ribcage + pelvis + underbelly)
    const chest = new THREE.Mesh(new THREE.SphereGeometry(1.58, 12, 10), scaleMat);
    chest.scale.set(0.92, 1.05, 1.55); chest.position.set(0, 5.15, 0.95); chest.rotation.x = -0.14; chest.castShadow = true; grp.add(chest);
    const hip = new THREE.Mesh(new THREE.SphereGeometry(1.62, 12, 10), scaleMat);
    hip.scale.set(0.98, 1.02, 1.35); hip.position.set(0, 4.75, -1.15); hip.castShadow = true; grp.add(hip);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), bellyMat);
    belly.scale.set(0.86, 0.62, 1.85); belly.position.set(0, 3.85, 0.1); grp.add(belly);

    // Volcanic dorsal osteoderm plates along spine
    for (let i = 0; i < 8; i++) {
      const plate = new THREE.Mesh(new THREE.ConeGeometry(0.32 - i * 0.02, 0.68 - i * 0.04, 5), lavaMat);
      plate.position.set(0, 6.45 - i * 0.14, 2.2 - i * 0.78);
      plate.rotation.x = -0.28;
      grp.add(plate);
    }

    // 5-Segment Smooth Articulated T-Rex Tail (Parented chain)
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 4.9, -2.5);
    const tailSegs = [];
    let tParent = tailPivot;
    const trRadii = [1.28, 1.02, 0.76, 0.52, 0.30, 0.10];
    const trLen = 1.95;
    for (let i = 0; i < 5; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -trLen * 0.90);
      segPiv.rotation.x = (i === 0) ? -0.06 : 0.03;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(trRadii[i + 1], trRadii[i], trLen, 9), scaleMat);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -trLen * 0.48; cyl.castShadow = true; segPiv.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(trRadii[i + 1] * 1.01, 8, 8), scaleMat);
      jnt.position.z = -trLen * 0.92; segPiv.add(jnt);
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    grp.add(tailPivot);

    // Thick Muscular Neck + Sculpted T-Rex Skull, Brow Ridges, Eyes & Hinged Tooth-Lined Jaw!
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 2.6, 10), scaleMat);
    neck.position.set(0, 6.05, 3.05); neck.rotation.x = 0.52; neck.castShadow = true; grp.add(neck);

    const headGrp = new THREE.Group();
    headGrp.position.set(0, 6.95, 4.25);
    const skullBack = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.52, 1.65), scaleMat);
    skullBack.position.set(0, 0.15, 0.1); skullBack.castShadow = true; headGrp.add(skullBack);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.12, 2.25), scaleMat);
    snout.position.set(0, 0.05, 1.65); snout.castShadow = true; headGrp.add(snout);
    const noseTip = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.88, 0.65), darkMat);
    noseTip.position.set(0, 0.02, 2.85); headGrp.add(noseTip);
    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.95), lavaMat);
      brow.position.set(sx * 0.82, 0.72, 0.68); headGrp.add(brow);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), eyeMat);
      eye.position.set(sx * 0.86, 0.42, 0.65); headGrp.add(eye);
      for (let ti = 0; ti < 5; ti++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), toothMat);
        tooth.rotation.x = Math.PI;
        tooth.position.set(sx * 0.56, -0.58, 0.85 + ti * 0.44);
        headGrp.add(tooth);
      }
    }
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.55, 0.25);
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.46, 2.75), bellyMat);
    lowerJaw.position.set(0, -0.18, 1.25); jawPivot.add(lowerJaw);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 1.85), tongueMat);
    tongue.position.set(0, 0.08, 1.15); jawPivot.add(tongue);
    for (const sx of [-1, 1]) {
      for (let ti = 0; ti < 4; ti++) {
        const lTooth = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 5), toothMat);
        lTooth.position.set(sx * 0.50, 0.16, 0.85 + ti * 0.46);
        jawPivot.add(lTooth);
      }
    }
    headGrp.add(jawPivot);
    grp.add(headGrp);

    // Iconic Tiny 2-Clawed Forearms
    for (const sx of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 1.15, 7), scaleMat);
      arm.position.set(sx * 1.15, 4.15, 2.55); arm.rotation.x = 0.68; grp.add(arm);
      for (const cx of [-0.08, 0.08]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 5), clawMat);
        cl.rotation.x = 1.2; cl.position.set(sx * 1.15 + cx, 3.62, 2.95); grp.add(cl);
      }
    }

    // Muscular Reverse-Jointed Hind Legs w/ 3-Toed Clawed Feet
    const makeLeg = (sx) => {
      const piv = new THREE.Group(); piv.position.set(sx, 4.4, -0.65);
      const thigh = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), scaleMat);
      thigh.scale.set(0.85, 1.35, 1.15); thigh.position.set(0, -1.0, 0.25); thigh.castShadow = true; piv.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.36, 2.55, 8), scaleMat);
      shin.position.set(0, -2.75, -0.35); shin.rotation.x = -0.22; shin.castShadow = true; piv.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.55), darkMat);
      foot.position.set(0, -4.18, 0.35); piv.add(foot);
      for (const tx of [-0.38, 0, 0.38]) {
        const toeClaw = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 5), clawMat);
        toeClaw.rotation.x = Math.PI / 2; toeClaw.position.set(tx, -4.22, 1.28); piv.add(toeClaw);
      }
      grp.add(piv); return piv;
    };
    const legL = makeLeg(-1.52), legR = makeLeg(1.52);
    grp.scale.set(1.75, 1.75, 1.75);
    this.scene.add(grp);
    return {
      kind: "trex", gx: -4350, gy: 38, gz: 1320, tx: -4350, ty: 38, tz: 1320,
      yaw: 0, tyaw: 0, phase: 0, state: "prowl",
      stageTimer: 0, fleeTimer: 0, attackCd: 0, counterAccum: 0, cueCd: 0, dormantCd: 0,
      mesh: grp, legL, legR, tailPivot, tailSegs, jawPivot
    };
  }

  _makeKaijuScaleTex() {
    if (this._kaijuScaleTex) return this._kaijuScaleTex;
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#161c21";
    ctx.fillRect(0, 0, 256, 256);
    let s = 7331;
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    // Layered craggy reptilian osteoderm scales
    for (let row = 0; row < 16; row++) {
      const y = row * 16;
      const xOff = (row % 2) * 10;
      for (let col = -1; col < 14; col++) {
        const x = col * 20 + xOff + (rnd() - 0.5) * 3;
        const lum = 24 + Math.floor(rnd() * 20);
        ctx.fillStyle = `rgb(${lum}, ${lum + 6}, ${lum + 10})`;
        ctx.beginPath();
        ctx.ellipse(x, y, 9.5, 7.2, (rnd() - 0.5) * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(6, 9, 12, 0.85)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Subtle highlighted ridge crest on each scale
        ctx.fillStyle = `rgba(110, 138, 155, ${0.06 + rnd() * 0.08})`;
        ctx.beginPath();
        ctx.ellipse(x - 1.5, y - 2.0, 4.2, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    this._kaijuScaleTex = tex;
    return tex;
  }

  _buildJaggedDorsalGeo(scale = 1.0) {
    const sh = new THREE.Shape();
    sh.moveTo(0, 0);
    sh.lineTo(-0.42 * scale, 0.22 * scale);
    sh.lineTo(-0.24 * scale, 0.44 * scale);
    sh.lineTo(-0.52 * scale, 0.72 * scale);
    sh.lineTo(-0.20 * scale, 0.88 * scale);
    sh.lineTo(0, 1.38 * scale);
    sh.lineTo(0.22 * scale, 0.86 * scale);
    sh.lineTo(0.50 * scale, 0.68 * scale);
    sh.lineTo(0.24 * scale, 0.42 * scale);
    sh.lineTo(0.40 * scale, 0.20 * scale);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, {
      depth: 0.28 * scale,
      bevelEnabled: true,
      bevelThickness: 0.07 * scale,
      bevelSize: 0.06 * scale,
      bevelSegments: 1
    });
    geo.translate(0, 0, -0.14 * scale);
    geo.rotateY(Math.PI / 2); // Align fin blade along creature's spine (Z axis)
    return geo;
  }

  // ============================================================================
  // 7. MOROZ-WRAITH ("THE BOREHOLE STALKER" — Severnyy NW Arctic Horror!)
  // Translucent frost-pale skeletal predator with split jaw, icicle ribcage,
  // backwards-bent digitigrade legs, headlight-reactive ambush & cryo-stall!
  // ============================================================================
  _createMorozWraith() {
    const grp = new THREE.Group();
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xbfe6f5, emissive: 0x0b2a3d, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.12, transparent: true, opacity: 0.88 });
    const matBone = new THREE.MeshStandardMaterial({ color: 0xd9f2ff, emissive: 0x164e63, emissiveIntensity: 0.35, roughness: 0.22, metalness: 0.25 });
    const matIce  = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x0284c7, emissiveIntensity: 0.65, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.82 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x0a131c, roughness: 0.92 });
    const matEye  = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
    const matMist = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 2.25;
    grp.add(bodyPivot);

    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.42), matSkin);
    bodyPivot.add(pelvis);

    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.22, 0);
    bodyPivot.add(torsoPivot);

    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.55, 7), matBone);
    spine.position.set(0, 0.78, -0.05); spine.castShadow = true;
    torsoPivot.add(spine);

    const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.36), matDark);
    chestCore.position.set(0, 0.98, 0.04);
    torsoPivot.add(chestCore);

    for (let r = 0; r < 5; r++) {
      const ry = 0.56 + r * 0.20;
      const rw = 0.44 + (r === 2 ? 0.14 : r === 3 ? 0.12 : 0.04);
      for (const s of [-1, 1]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.075, 0.38), matIce);
        rib.position.set(s * (rw * 0.46), ry, 0.12);
        rib.rotation.z = s * -0.22;
        rib.rotation.y = s * 0.28;
        torsoPivot.add(rib);
      }
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.58 + (r % 2) * 0.24, 5), matIce);
      spike.position.set(0, ry + 0.08, -0.28);
      spike.rotation.x = -0.75;
      torsoPivot.add(spike);
    }

    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 0.44), matSkin);
    collar.position.set(0, 1.48, 0.06);
    torsoPivot.add(collar);

    const mistRing = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.65, 14), matMist);
    mistRing.rotation.x = -Math.PI * 0.5;
    mistRing.position.set(0, 0.6, 0);
    torsoPivot.add(mistRing);

    const headPivot = new THREE.Group();
    headPivot.position.set(0, 1.62, 0.22);
    torsoPivot.add(headPivot);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.48, 6), matSkin);
    neck.position.set(0, 0.20, 0.06); neck.rotation.x = 0.35;
    headPivot.add(neck);

    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), matSkin);
    cranium.scale.set(0.88, 1.18, 1.08);
    cranium.position.set(0, 0.52, 0.18);
    headPivot.add(cranium);

    for (const s of [-1, 1]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.12), matDark);
      sock.position.set(s * 0.14, 0.56, 0.46); headPivot.add(sock);
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.06), matEye);
      eye.position.set(s * 0.14, 0.56, 0.52); headPivot.add(eye);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.52, 5), matIce);
      horn.position.set(s * 0.22, 0.86, 0.08); horn.rotation.set(-0.35, 0, s * -0.28);
      headPivot.add(horn);
    }

    const maw = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.22), matDark);
    maw.position.set(0, 0.30, 0.36); headPivot.add(maw);

    const jawLow = new THREE.Group(); jawLow.position.set(0, 0.24, 0.32); headPivot.add(jawLow);
    const jLowM = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.36), matBone);
    jLowM.position.set(0, -0.06, 0.14); jawLow.add(jLowM);

    const jawL = new THREE.Group(); jawL.position.set(-0.15, 0.32, 0.34); headPivot.add(jawL);
    const jLM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.34), matIce);
    jLM.position.set(-0.04, -0.06, 0.14); jawL.add(jLM);

    const jawR = new THREE.Group(); jawR.position.set(0.15, 0.32, 0.34); headPivot.add(jawR);
    const jRM = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.24, 0.34), matIce);
    jRM.position.set(0.04, -0.06, 0.14); jawR.add(jRM);

    const makeArm = (side) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.72, 1.44, 0.08);
      torsoPivot.add(shoulder);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.35, 6), matSkin);
      upper.position.y = -0.66; upper.castShadow = true; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.y = -1.32; shoulder.add(elbow);
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 1.42, 6), matBone);
      fore.position.y = -0.70; fore.castShadow = true; elbow.add(fore);
      for (const ci of [-1, 0, 1]) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.62, 4), matIce);
        cl.position.set(ci * 0.09, -1.58, 0.08);
        cl.rotation.x = 0.28;
        elbow.add(cl);
      }
      return { shoulder, elbow };
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);

    const makeLeg = (side) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.34, -0.10, 0);
      bodyPivot.add(hip);
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 1.18, 6), matSkin);
      thigh.position.y = -0.58; thigh.castShadow = true; hip.add(thigh);
      const knee = new THREE.Group(); knee.position.y = -1.16; hip.add(knee);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.07, 1.24, 6), matBone);
      shin.position.y = -0.60; shin.castShadow = true; knee.add(shin);
      const spur = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.42, 4), matIce);
      spur.position.set(0, -0.18, -0.16); spur.rotation.x = -0.9; knee.add(spur);
      return { hip, knee };
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);

    const startX = -67800, startZ = -64600;
    const startY = this.world.getTerrainInfo(startX, startZ, false).height;
    grp.position.set(startX, startY, startZ);
    grp.visible = false;
    this.scene.add(grp);

    return {
      kind: "moroz", gx: startX, gy: startY, gz: startZ, tx: startX, ty: startY, tz: startZ,
      yaw: 0, tyaw: 0, phase: 0, state: "patrol",
      attackCd: 0, shriekCd: 0, whisperCd: 0, recoilTimer: 0, fleeTimer: 0,
      counterAccum: 0, inHeadlights: false, jawOpen: 0,
      patrolWaypoints: [
        [-67800, -64600],
        [-74400, -64200],
        [-65200, -67200],
        [-71800, -69200],
        [-72400, -73200],
        [-64600, -75600],
        [-60400, -71400],
        [-69200, -61200]
      ],
      patrolIdx: 1,
      mesh: grp, bodyPivot, torsoPivot, headPivot, jawLow, jawL, jawR, mistRing,
      armL, armR, legL, legR
    };
  }

  _createGodzilla() {
    const grp = new THREE.Group();
    const scaleTex = this._makeKaijuScaleTex();
    const matScales  = new THREE.MeshStandardMaterial({ color: 0x222a31, map: scaleTex, bumpMap: scaleTex, bumpScale: 0.35, roughness: 0.86, metalness: 0.16 });
    const matArmorPl = new THREE.MeshStandardMaterial({ color: 0x2c363f, map: scaleTex, bumpMap: scaleTex, bumpScale: 0.42, roughness: 0.80, metalness: 0.22 });
    const matBelly   = new THREE.MeshStandardMaterial({ color: 0x3a434a, roughness: 0.90 });
    const matTooth   = new THREE.MeshStandardMaterial({ color: 0xebe6d8, roughness: 0.42 });
    const matClaw    = new THREE.MeshStandardMaterial({ color: 0x181a1c, roughness: 0.55, metalness: 0.25 });
    const matThroat  = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.14 });
    const matEye     = new THREE.MeshBasicMaterial({ color: 0x8ef9ff });

    const bodyPivot = new THREE.Group(); bodyPivot.position.y = 14.8; grp.add(bodyPivot);

    // 1. SCULPTED ORGANIC KAIJU TORSO (Overlapping muscular haunches, tapered ribcage, broad hunched chest!)
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(7.2, 14, 12), matScales);
    pelvis.scale.set(1.06, 1.05, 1.18); pelvis.position.set(0, 2.2, -0.6); pelvis.castShadow = true; bodyPivot.add(pelvis);

    const midTorso = new THREE.Mesh(new THREE.SphereGeometry(6.6, 14, 12), matScales);
    midTorso.scale.set(0.96, 1.24, 1.04); midTorso.position.set(0, 8.8, 0.8); midTorso.rotation.x = 0.14; midTorso.castShadow = true; bodyPivot.add(midTorso);

    const chest = new THREE.Mesh(new THREE.SphereGeometry(6.3, 14, 12), matArmorPl);
    chest.scale.set(1.12, 1.08, 1.02); chest.position.set(0, 15.2, 2.4); chest.rotation.x = 0.20; chest.castShadow = true; bodyPivot.add(chest);

    // Muscular sculpted traps / hunched shoulders (replaces raw dodecahedrons!)
    for (const sx of [-1, 1]) {
      const trap = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 8), matArmorPl);
      trap.scale.set(1.05, 1.25, 1.15); trap.position.set(sx * 4.9, 17.6, 1.8); trap.castShadow = true; bodyPivot.add(trap);
    }

    // Segmented armored underbelly scutes curving smoothly down the chest
    for (let r = 0; r < 7; r++) {
      const frac = r / 6;
      const wP = 6.2 - Math.abs(frac - 0.35) * 2.2;
      const scute = new THREE.Mesh(new THREE.SphereGeometry(wP * 0.55, 10, 6), r % 2 === 0 ? matBelly : matArmorPl);
      scute.scale.set(1.25, 0.42, 0.58);
      scute.position.set(0, 2.4 + r * 2.35, 5.4 + Math.sin(frac * Math.PI) * 1.4 + frac * 1.2);
      scute.rotation.x = 0.18; bodyPivot.add(scute);
    }

    // 2. ARTICULATED 3-SEGMENT CURVED MUSCULAR NECK + SCULPTED REPTILIAN KAIJU SKULL!
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 18.8, 3.2);
    bodyPivot.add(neckPivot);
    const neckSegs = [];
    let nParent = neckPivot;
    const nRadii = [4.4, 3.7, 3.1, 2.6];
    for (let i = 0; i < 3; i++) {
      const seg = new THREE.Group();
      if (i > 0) seg.position.set(0, 2.4, 0.65);
      seg.rotation.x = i === 0 ? 0.24 : -0.06;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(nRadii[i + 1], nRadii[i], 3.1, 12), matScales);
      cyl.position.y = 1.4; cyl.castShadow = true; seg.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(nRadii[i + 1] * 1.02, 10, 8), matScales);
      jnt.position.y = 2.6; seg.add(jnt);
      // Gills / neck ridges along sides
      for (const sx of [-1, 1]) {
        const gill = new THREE.Mesh(new THREE.SphereGeometry(0.9, 7, 6), matArmorPl);
        gill.scale.set(0.45, 0.85, 1.35); gill.position.set(sx * (nRadii[i + 1] * 0.95), 1.4, 0.2); seg.add(gill);
      }
      nParent.add(seg);
      neckSegs.push(seg);
      nParent = seg;
    }

    const headGrp = new THREE.Group(); headGrp.position.set(0, 2.5, 1.0);
    nParent.add(headGrp);

    // Sculpted organic reptilian skull (tapered cranium, angled brow crests, snout & nostrils — ZERO box soup!)
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(2.65, 12, 10), matScales);
    cranium.scale.set(0.95, 0.82, 1.25); cranium.position.set(0, 0.55, 0.8); cranium.castShadow = true; headGrp.add(cranium);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 2.15, 4.4, 10), matArmorPl);
    snout.scale.set(1.05, 0.72, 1.0); snout.rotation.x = Math.PI / 2; snout.position.set(0, 0.22, 4.1); snout.castShadow = true; headGrp.add(snout);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(1.38, 10, 8), matScales);
    noseTip.scale.set(1.02, 0.74, 0.95); noseTip.position.set(0, 0.26, 6.2); headGrp.add(noseTip);

    for (const sx of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.ConeGeometry(0.78, 2.9, 6), matArmorPl);
      brow.rotation.x = -Math.PI * 0.44; brow.rotation.z = sx * 0.30;
      brow.position.set(sx * 1.68, 1.55, 2.15); headGrp.add(brow);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 8), matScales);
      cheek.scale.set(0.62, 0.75, 1.35); cheek.position.set(sx * 1.92, 0.05, 1.5); headGrp.add(cheek);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 8), matEye);
      eye.scale.set(0.7, 0.55, 1.1); eye.position.set(sx * 1.62, 1.02, 2.75); headGrp.add(eye);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.65, 2.3, 6), matArmorPl);
      crest.position.set(sx * 1.55, 2.05, -0.75); crest.rotation.x = -0.82; headGrp.add(crest);
    }

    const throatGlow = new THREE.Mesh(new THREE.SphereGeometry(1.55, 10, 8), matThroat);
    throatGlow.position.set(0, -0.35, 2.4); headGrp.add(throatGlow);

    for (const sx of [-1, 1]) {
      for (let f = 0; f < 6; f++) {
        const fang = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.85 - f * 0.05, 5), matTooth);
        fang.rotation.x = Math.PI;
        fang.position.set(sx * (1.28 - f * 0.09), -0.68, 2.3 + f * 0.76);
        headGrp.add(fang);
      }
    }

    const jawPivot = new THREE.Group(); jawPivot.position.set(0, -0.45, 0.8);
    const jawBone = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.85, 5.4, 9), matBelly);
    jawBone.scale.set(1.05, 0.52, 1.0); jawBone.rotation.x = Math.PI / 2;
    jawBone.position.set(0, -0.48, 2.9); jawPivot.add(jawBone);
    for (const sx of [-1, 1]) {
      for (let f = 0; f < 5; f++) {
        const lFang = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72 - f * 0.04, 5), matTooth);
        lFang.position.set(sx * (1.08 - f * 0.08), 0.14, 1.7 + f * 0.82);
        jawPivot.add(lFang);
      }
    }
    headGrp.add(jawPivot);

    // VISIBLE COLOSSAL ATOMIC GAMMA BEAM (Core Laser + Plasma Halo + Blazing Impact Sphere!)
    const beamGroup = new THREE.Group();
    beamGroup.position.set(0, -0.30, 5.6);
    beamGroup.visible = false;
    const beamCoreGeo = new THREE.CylinderGeometry(1.35, 0.85, 1.0, 12, 1, true);
    beamCoreGeo.translate(0, 0.5, 0);
    beamCoreGeo.rotateX(Math.PI / 2);
    const matBeamCore = new THREE.MeshBasicMaterial({ color: 0xe6ffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    beamGroup.add(new THREE.Mesh(beamCoreGeo, matBeamCore));

    const beamHaloGeo = new THREE.CylinderGeometry(3.8, 2.1, 1.0, 14, 1, true);
    beamHaloGeo.translate(0, 0.5, 0);
    beamHaloGeo.rotateX(Math.PI / 2);
    const matBeamHalo = new THREE.MeshBasicMaterial({ color: 0x00d9ff, transparent: true, opacity: 0.44, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beamCore = beamGroup.children[0];
    const beamHalo = new THREE.Mesh(beamHaloGeo, matBeamHalo);
    beamGroup.add(beamHalo);
    headGrp.add(beamGroup);

    const beamImpact = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0x4df5ff, transparent: true, opacity: 0.84, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beamImpact.visible = false;
    this.scene.add(beamImpact);

    // Expanding Nuclear Pulse Shockwave Ring (Close-range radial ground wave!)
    const pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0x38f2ff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.22, 10, 28), pulseRingMat);
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.visible = false;
    this.scene.add(pulseRing);

    // Dynamic Cyan PointLight lighting up the snow mountains & player cockpit during Atomic Breath / Pulse!
    const dorsalLight = new THREE.PointLight(0x00e5ff, 0.0, 160, 1.6);
    dorsalLight.position.set(0, 14.0, -3.5);
    bodyPivot.add(dorsalLight);

    // 3. 7-SEGMENT SMOOTH ARTICULATED TAIL + LAYERED JAGGED MAPLE-LEAF DORSAL PLATES!
    const dorsalFins = [];
    const makeFinMat = () => new THREE.MeshStandardMaterial({ color: 0x35536b, emissive: 0x00ccff, emissiveIntensity: 0.28, roughness: 0.26 });
    const dorsalGeo = this._buildJaggedDorsalGeo(1.0);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.5, -5.8);
    const tailSegs = [];
    let tParent = tailPivot;
    const tRadii = [5.4, 4.4, 3.5, 2.7, 2.0, 1.35, 0.78, 0.25];
    const tLen = 6.2;
    for (let i = 0; i < 7; i++) {
      const segPiv = new THREE.Group();
      if (i > 0) segPiv.position.set(0, 0, -tLen * 0.88);
      segPiv.rotation.x = (i < 3) ? -0.11 : 0.06;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(tRadii[i + 1], tRadii[i], tLen, 11), matScales);
      cyl.rotation.x = -Math.PI / 2; cyl.position.z = -tLen * 0.48; cyl.castShadow = true; segPiv.add(cyl);
      const jnt = new THREE.Mesh(new THREE.SphereGeometry(tRadii[i + 1] * 1.02, 9, 8), matScales);
      jnt.position.z = -tLen * 0.90; segPiv.add(jnt);
      // Jagged dorsal fin on each tail segment (added tail-tip-first later for sequential lighting!)
      if (i < 6) {
        const m = makeFinMat();
        const sc = 3.6 - i * 0.42;
        const fin = new THREE.Mesh(dorsalGeo, m);
        fin.scale.set(sc * 0.9, sc * 1.15, sc * 0.95);
        fin.position.set(0, tRadii[i] * 0.72, -tLen * 0.45);
        fin.rotation.x = -0.30;
        segPiv.add(fin);
        segPiv._finMat = m;
      }
      tParent.add(segPiv);
      tailSegs.push(segPiv);
      tParent = segPiv;
    }
    // Push tail dorsal fin materials in tail-tip -> base order for iconic sequential charge glow!
    for (let i = 5; i >= 0; i--) {
      if (tailSegs[i]._finMat) dorsalFins.push(tailSegs[i]._finMat);
    }
    bodyPivot.add(tailPivot);

    // 3-Row Jagged Dorsal Fin Crest along spine (base -> neck!)
    for (let i = 7; i >= 0; i--) {
      const m = makeFinMat();
      const arch = Math.sin(((i + 0.6) / 8.5) * Math.PI);
      const sz = 2.6 + arch * 4.8;
      const finGrp = new THREE.Group();
      finGrp.position.set(0, 19.6 - i * 2.35, -2.2 - i * 0.58);
      const mainBlade = new THREE.Mesh(dorsalGeo, m);
      mainBlade.scale.set(sz * 0.85, sz * 1.25, sz * 0.95);
      mainBlade.rotation.x = -0.62;
      finGrp.add(mainBlade);
      for (const sx of [-1, 1]) {
        const sideBlade = new THREE.Mesh(dorsalGeo, m);
        sideBlade.scale.set(sz * 0.52, sz * 0.76, sz * 0.62);
        sideBlade.position.set(sx * sz * 0.42, -0.5, 0.3);
        sideBlade.rotation.x = -0.56; sideBlade.rotation.z = -sx * 0.36;
        finGrp.add(sideBlade);
      }
      bodyPivot.add(finGrp);
      dorsalFins.push(m);
    }

    // 4. ARTICULATED MUSCULAR ARMS (Shoulder -> Elbow -> Clawed Forearm)
    const makeArm = (sx) => {
      const shoulder = new THREE.Group(); shoulder.position.set(sx * 5.8, 15.8, 2.6);
      const shCap = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), matArmorPl);
      shoulder.add(shCap);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.45, 5.4, 9), matScales);
      upper.position.set(0, -2.5, 0.5); upper.rotation.x = -0.22; upper.castShadow = true; shoulder.add(upper);
      const elbow = new THREE.Group(); elbow.position.set(0, -5.0, 1.2); shoulder.add(elbow);
      elbow.add(new THREE.Mesh(new THREE.SphereGeometry(1.48, 8, 8), matArmorPl));
      const fore = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.15, 4.8, 9), matArmorPl);
      fore.position.set(0, -2.2, 1.4); fore.rotation.x = -0.68; fore.castShadow = true; elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 6), matScales);
      hand.scale.set(1.1, 0.75, 1.2); hand.position.set(0, -4.1, 3.0); elbow.add(hand);
      for (let c = -1; c <= 1; c++) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.9, 6), matClaw);
        claw.position.set(c * 0.72, -4.5, 4.1); claw.rotation.x = Math.PI * 0.62; elbow.add(claw);
      }
      bodyPivot.add(shoulder);
      return { shoulder, elbow };
    };
    const armL = makeArm(-1), armR = makeArm(1);

    // 5. ARTICULATED TITAN LEGS (Hip -> Sculpted Haunch -> Knee -> Calf -> Clawed Foot)
    const makeLeg = (sx) => {
      const hip = new THREE.Group(); hip.position.set(sx * 4.8, 1.4, 0.2);
      const haunch = new THREE.Mesh(new THREE.SphereGeometry(4.3, 12, 10), matScales);
      haunch.scale.set(0.92, 1.32, 1.18); haunch.position.set(0, -3.4, 0.4); haunch.castShadow = true; hip.add(haunch);
      const knee = new THREE.Group(); knee.position.set(0, -8.2, 0.8); hip.add(knee);
      knee.add(new THREE.Mesh(new THREE.SphereGeometry(2.9, 10, 8), matArmorPl));
      const calf = new THREE.Mesh(new THREE.CylinderGeometry(2.95, 3.45, 7.6, 11), matArmorPl);
      calf.position.set(0, -3.6, -0.3); calf.castShadow = true; knee.add(calf);
      const ankle = new THREE.Group(); ankle.position.set(0, -7.2, 0.2); knee.add(ankle);
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 1.8, 10), matScales);
      foot.scale.set(1.05, 1.0, 1.35); foot.position.set(0, 0.1, 1.2); ankle.add(foot);
      for (let t = -1; t <= 1; t++) {
        const toe = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.8, 6), matClaw);
        toe.position.set(t * 1.85, -0.25, 4.9); toe.rotation.x = Math.PI * 0.46; ankle.add(toe);
      }
      bodyPivot.add(hip);
      return { hip, knee, ankle };
    };
    const legL = makeLeg(-1), legR = makeLeg(1);

    this.scene.add(grp);
    const startX = -12500, startZ = -22500;
    return {
      kind: "godzilla", gx: startX, gy: 240, gz: startZ, tx: startX, ty: 240, tz: startZ,
      yaw: 0.4, tyaw: 0.4, phase: 0, state: "patrol",
      patrolWaypoints: [
        [-12500, -22500], [-6800, -19200], [-1800, -21400],
        [-4500, -26800], [-11200, -28400], [-17400, -25200]
      ],
      patrolIdx: 1,
      stageTimer: 0, cueCd: 0, attackCd: 0, empCd: 0, stompCd: 0, flashTimer: 0,
      staggerTimer: 0, staggerImmuneTimer: 0, pulseTimer: 0, pulseCd: 0, pulseHitDone: false,
      adaptedToMil: false, adaptTimer: 0, beamTimer: 0, beamCd: 11.0,
      tailWhipTimer: 0, tailWindup: 0, tailHitDone: false, kickTimer: 0,
      combatFatigue: 0, restTimer: 0, stalkAfarTimer: 16.0,
      beamTargetX: startX, beamTargetY: 240, beamTargetZ: startZ + 100,
      mesh: grp, bodyPivot, neckPivot, neckSegs, headGrp, tailPivot, tailSegs, jawPivot,
      armL, armR, legL, legR, dorsalFins, matSpine: dorsalFins[dorsalFins.length - 1],
      matThroat, dorsalLight, beamGroup, beamCore, beamHalo, beamImpact, pulseRing, pulseRingMat
    };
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

  update(dt, vehicle, weatherSys, particles, audio, ui, network, hazards, planesSys = null, gameCtx = null) {
    const apNow = (planesSys && planesSys.activePlane) ? planesSys.activePlane : null;
    const onFootNow = !!(gameCtx && gameCtx.onFoot && gameCtx.playerFoot && !apNow);
    const px = apNow ? apNow.gx : (onFootNow ? gameCtx.playerFoot.x : vehicle.pos.x);
    const py = apNow ? apNow.gy : (onFootNow ? gameCtx.playerFoot.y : vehicle.pos.y);
    const pz = apNow ? apNow.gz : (onFootNow ? gameCtx.playerFoot.z : vehicle.pos.z);
    const isAuthoritative = (!network || network.mode === "offline" || network.isHost);
    const players = this._collectPlayers(vehicle, network ? network.remotePlayers : null, planesSys, gameCtx);

    this.iceAuraStrength = 0;
    this.quicksandDrag = 0;
    this.anyThreatNear = false;
    this.cameraShakeOut = 0;
    this.empTrigger = null;
    this.planeCrashReason = null;

    if (isAuthoritative) {
      this._stepAuthoritativeAI(dt, players, weatherSys, audio, hazards);
      if (network && network.mode === "wss_host" && network.hostPeers && network.hostPeers.size > 0) {
        this.syncAccum += dt;
        let anyActive = false;
        let anyRagdoll = false;
        for (let ci = 0; ci < this.allList.length; ci++) {
          const st = this.allList[ci].state;
          if (st === "ragdoll") { anyRagdoll = true; anyActive = true; break; }
          if (st && st !== "dormant" && st !== "idle" && st !== "patrol") { anyActive = true; }
        }
        const syncRate = anyRagdoll ? 0.08 : (anyActive ? 0.25 : 2.5);
        if (this.syncAccum >= syncRate) {
          this.syncAccum = 0;
          network.send({ type: "cryptid_sync", cryptids: this.exportSyncState() });
        }
      }
    } else {
      const lf = Math.min(1, dt * 11);
      for (const c of this.allList) {
        const rLf = c.state === "ragdoll" ? Math.min(1, dt * 16) : lf;
        c.gx += (c.tx - c.gx) * rLf; c.gy += (c.ty - c.gy) * rLf; c.gz += (c.tz - c.gz) * rLf;
        let dy = c.tyaw - c.yaw;
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        c.yaw += dy * rLf;
        if (c.state === "ragdoll") {
          // Predict smooth head-over-heels tumble between packets & blend gently toward host rotation
          c.rRotX = (c.rRotX || 0) + (c.rSpinX || 8.0) * dt;
          c.rRotZ = (c.rRotZ || 0) + (c.rSpinZ || 6.0) * dt;
          if (typeof c.trRotX === "number") c.rRotX += (c.trRotX - c.rRotX) * Math.min(1, dt * 8);
          if (typeof c.trRotZ === "number") c.rRotZ += (c.trRotZ - c.rRotZ) * Math.min(1, dt * 8);
        }
        const pSpd = (c.state === "ragdoll") ? 18 : ((c.state === "strike" || c.state === "chase" || c.state === "flee") ? 13 : (c.state === "stalk" ? 4.5 : 1.8));
        c.phase += dt * pSpd;
      }
    }

    this._stepLocalEffectsAndVisuals(dt, vehicle, weatherSys, particles, audio, network, isAuthoritative, planesSys, ui, gameCtx);

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt; pr.vy -= 14.0 * dt;
      pr.gx += pr.vx * dt; pr.gy += pr.vy * dt; pr.gz += pr.vz * dt;
      pr.mesh.rotation.x += dt * 7; pr.mesh.rotation.z += dt * 4;
      this.world.toLocal(pr.gx, pr.gy, pr.gz, pr.mesh.position);
      const dHit = Math.hypot(pr.gx - px, pr.gz - pz);
      const groundH = this.world.getTerrainInfo(pr.gx, pr.gz, false).height;
      if (dHit < 2.9 && Math.abs(pr.gy - (py + 1.0)) < 2.4) {
        audio.playImpact(0.82);
        vehicle.applyExternalImpulse(pr.vx * 0.45, 5.5, pr.vz * 0.45, (Math.random() - 0.5) * 3.0);
        particles.emitCrashBurst(pr.gx, pr.gy, pr.gz, 0.7, pr.kind === "ice" ? "snow" : "gravel", weatherSys.weather);
        this.scene.remove(pr.mesh); this.projectiles.splice(i, 1);
      } else if (pr.life <= 0 || pr.gy < groundH) {
        particles.emitCrashBurst(pr.gx, groundH + 0.2, pr.gz, 0.4, pr.kind === "ice" ? "snow" : "gravel", weatherSys.weather);
        this.scene.remove(pr.mesh); this.projectiles.splice(i, 1);
      }
    }
  }

  _stepAuthoritativeAI(dt, players, weatherSys, audio, hazards) {
    // 1. KLAXON STALKER (Permanent Taiga Roamer + Utility-Pole Camouflage Ambush + Anti-Tank Flank + Sound Memory!)
    const sh = this.sirenhead;
    if (sh.dormantCd > 0) sh.dormantCd -= dt;
    if (sh.disengageTimer > 0) sh.disengageTimer = Math.max(0, sh.disengageTimer - dt);
    if (sh.victoryTimer > 0) sh.victoryTimer = Math.max(0, sh.victoryTimer - dt);
    if (sh.camoCd > 0) sh.camoCd = Math.max(0, sh.camoCd - dt);
    if (sh.recoilImmuneTimer > 0) sh.recoilImmuneTimer = Math.max(0, sh.recoilImmuneTimer - dt);
    if (sh.flankBurstTimer > 0) sh.flankBurstTimer = Math.max(0, sh.flankBurstTimer - dt);

    // Graduated sensory detection: quiet low-RPM crawl (<25 km/h, lights OFF) has short hearing radius;
    // headlights/normal driving heard farther; horn/lightbar/high speed heard from afar!
    let heardTarget = null, heardDist = 999999;
    let bumpedTarget = null;
    for (const p of players) {
      if (p.isPlane || this._inSanctuary(p.x, p.z, 25)) continue;
      if (this.world.getBiomeWeights(p.x, p.z).taiga <= 0.28) continue;
      const d = Math.hypot(p.x - sh.gx, p.z - sh.gz);
      // Accurate close physical body contact (~3.4m): even if dark & engine off, bumping into him alerts him!
      if (d < 3.4 && Math.abs(p.y - sh.gy) < 8.0) {
        bumpedTarget = p;
      }
      const isQuietCrawl = p.engineRunning && !p.headlights && !p.lightbar && !p.hornActive && p.speedKmh < 25;
      const isSilent = !p.engineRunning && !p.headlights && !p.lightbar && !p.hornActive && p.speedKmh < 5;
      let hearR = 0;
      if (isSilent) hearR = 0;
      else if (p.hornActive || p.lightbar) hearR = (sh.disengageTimer > 0) ? 260 : 390;
      else if (isQuietCrawl) hearR = (sh.disengageTimer > 0) ? 34 : 68;
      else if (p.headlights || p.speedKmh > 45) hearR = (sh.disengageTimer > 0) ? 120 : 255;
      else hearR = (sh.disengageTimer > 0) ? 75 : 175;
      if (d < hearR && d < heardDist) {
        heardDist = d; heardTarget = p;
      }
    }
    if (bumpedTarget) {
      heardTarget = bumpedTarget;
      heardDist = Math.hypot(bumpedTarget.x - sh.gx, bumpedTarget.z - sh.gz);
    }

    // Strict hunting-ground separation: Siren Head stays in Taiga SOUTH of z = -5200 (never overlaps Godzilla's z < -8200 peaks!)
    const shLandCheck = (nx, nz) => nz > -5200 && !this._inSanctuary(nx, nz, 40) && this.world.getBiomeWeights(nx, nz).taiga > 0.24;
    const dShToGz = Math.hypot(sh.gx - this.godzilla.gx, sh.gz - this.godzilla.gz);

    if (dShToGz < 560) {
      // APEX PREDATOR HIERARCHY: Siren Head panics and bolts away from Godzilla!
      sh.state = "flee";
      sh.fleeTimer = Math.max(sh.fleeTimer || 0, 14.0);
      sh.disengageTimer = Math.max(sh.disengageTimer || 0, 14.0);
      const fleeGzAng = Math.atan2(sh.gx - this.godzilla.gx, sh.gz - this.godzilla.gz);
      sh.yaw = fleeGzAng;
      this._moveDryInlandFlee(sh, fleeGzAng, 30.0 * dt);
      sh.phase += dt * 5.8;
    } else if (sh.state === "camouflage") {
      // CANONICAL UTILITY-POLE CAMOUFLAGE: Stands completely motionless like a rusted Soviet siren pole!
      // Springs violently into strike when prey drives close (<92m), shines headlights (<150m), or honks!
      sh.camoTimer = (sh.camoTimer || 0) - dt;
      const springTrigger = heardTarget && (
        heardDist < 92 ||
        (heardTarget.headlights && heardDist < 150) ||
        (heardTarget.hornActive && heardDist < 260) ||
        bumpedTarget
      );
      if (springTrigger) {
        sh.lastHeardX = heardTarget.x; sh.lastHeardZ = heardTarget.z; sh.hasLastHeard = true;
        sh.state = "strike";
        sh.camoCd = 38.0;
        if (audio) audio.playCryptidSound("sirenhead");
      } else if (sh.camoTimer <= 0) {
        sh.state = "patrol";
        sh.camoCd = 30.0;
      }
    } else if (sh.state === "victory") {
      // Post-hit 3.5s distorted victory wail over the impact spot -> gives player time to restart & flee!
      sh.phase += dt * 1.4;
      if (sh.victoryTimer <= 0) {
        sh.state = "patrol";
        sh.disengageTimer = 10.0;
        sh.patrolIdx = ((sh.patrolIdx || 0) + 1) % sh.patrolWaypoints.length;
      }
    } else if (sh.state === "recoil") {
      sh.recoilTimer = (sh.recoilTimer || 0) - dt;
      const target = heardTarget || players[0];
      if (target) {
        const bAng = Math.atan2(sh.gx - target.x, sh.gz - target.z);
        this._moveDryInlandFlee(sh, bAng, 4.8 * dt);
      }
      sh.phase += dt * 4.5;
      if (sh.recoilTimer <= 0) {
        sh.state = "flee";
        sh.fleeTimer = Math.max(14.0, sh.fleeTimer || 18.0);
        sh.disengageTimer = Math.max(14.0, sh.disengageTimer || 14.0);
      }
    } else if (sh.state === "flee") {
      sh.fleeTimer -= dt;
      this._stepPatrolLoop(sh, dt, 22.0, shLandCheck, 2.2);
      sh.phase += dt * 5.0;
      if (sh.fleeTimer <= 0) {
        sh.state = "patrol";
        sh.counterAccum = 0;
        sh.hasLastHeard = false;
      }
    } else if (sh.state === "confused") {
      // Reached last-known sound point — paces & circles slowly, cocking head side-to-side for ~8s!
      sh.confusedTimer = (sh.confusedTimer || 0) - dt;
      if (heardTarget) {
        sh.lastHeardX = heardTarget.x; sh.lastHeardZ = heardTarget.z; sh.hasLastHeard = true;
        sh.state = heardDist < 95 ? "strike" : "stalk";
        sh.stageTimer = 9.0;
      } else {
        const orbitAng = Math.atan2(sh.lastHeardX - sh.gx, sh.lastHeardZ - sh.gz) + 1.15;
        let dy = orbitAng - sh.yaw;
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        sh.yaw += dy * Math.min(1, dt * 1.8);
        this._moveDryLand(sh, sh.yaw, 4.8 * dt, shLandCheck, true);
        sh.phase += dt * 2.2;
        if (sh.confusedTimer <= 0) {
          // Gives up & visibly strides away toward next distant patrol waypoint (no 60s AFK wait!)
          sh.state = "patrol";
          sh.disengageTimer = 13.0;
          sh.migrateCd = 45.0;
          sh.hasLastHeard = false;
          sh.counterAccum = 0;
          sh.patrolIdx = ((sh.patrolIdx || 0) + 1) % sh.patrolWaypoints.length;
        }
      }
    } else if (sh.state === "stalk" || sh.state === "strike") {
      if (heardTarget) {
        sh.lastHeardX = heardTarget.x; sh.lastHeardZ = heardTarget.z; sh.hasLastHeard = true;
        sh.counterAccum = Math.max(0, sh.counterAccum - dt * 0.6);
      }
      if (sh.adaptTimer > 0) { sh.adaptTimer -= dt; if (sh.adaptTimer <= 0) sh.adaptedToMil = false; }

      const dToSound = Math.hypot(sh.lastHeardX - sh.gx, sh.lastHeardZ - sh.gz);
      let cAng = Math.atan2(sh.lastHeardX - sh.gx, sh.lastHeardZ - sh.gz);
      if (sh.state === "strike" && (sh.flankBurstTimer > 0 || (sh.adaptedToMil && dToSound > 16 && dToSound < 240))) {
        // Smart anti-tank flanking: darts sharply perpendicular to out-traverse heavy turrets!
        const fDir = sh.flankDir || 1;
        cAng += (sh.flankBurstTimer > 0) ? (fDir * 1.08) : (Math.sin(performance.now() * 0.0044) * 0.85);
      }
      let dy = cAng - sh.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      sh.yaw += dy * Math.min(1, dt * (sh.state === "strike" ? 5.2 : 2.5));

      const isStrike = (sh.state === "strike");
      const shSpd = isStrike
        ? ((sh.flankBurstTimer > 0) ? 43.0 : ((heardTarget && heardTarget.hasAcousticJammer) ? 26.0 : 35.5))
        : (dToSound > 110 ? 15.5 : 8.5);
      const moved = this._moveDryLand(sh, sh.yaw, shSpd * dt, shLandCheck, true);
      if (!moved) {
        sh.state = "patrol"; sh.disengageTimer = 8.0;
      }
      // Cadence matched to 8.3m leg length (~5.6 rad/s lope instead of 16.5 rad/s cartoon windmill!)
      sh.phase += dt * (isStrike ? 5.6 : 2.9);

      if (sh.state === "stalk") {
        sh.stageTimer -= dt;
        if (heardTarget && (sh.stageTimer <= 0 || heardDist < 85)) {
          sh.state = "strike";
        } else if (!heardTarget && dToSound < 16.0) {
          sh.state = "confused"; sh.confusedTimer = 8.0;
        }
      } else {
        // In strike: if sound stopped and we reached lastHeard -> enter confused search!
        if (!heardTarget && dToSound < 16.0) {
          sh.state = "confused"; sh.confusedTimer = 8.5;
        } else if (!heardTarget) {
          sh.counterAccum = (sh.counterAccum || 0) + dt;
          if (sh.counterAccum >= 4.2) { sh.state = "confused"; sh.confusedTimer = 7.0; sh.counterAccum = 0; }
        }
      }
    } else {
      // Permanent Taiga Patrol: always physically roaming the forest + off-screen territory drift ahead of road!
      sh.state = "patrol";
      if (heardTarget) {
        sh.lastHeardX = heardTarget.x; sh.lastHeardZ = heardTarget.z; sh.hasLastHeard = true;
        // If prey is approaching from mid-distance (120m-250m) and camo is ready -> freeze dead-still like a utility pole!
        if (sh.camoCd <= 0 && heardDist > 120 && heardDist < 250 && Math.random() < 0.55) {
          sh.state = "camouflage";
          sh.camoTimer = 16.0;
        } else {
          sh.state = heardDist < 70 ? "strike" : "stalk";
          sh.stageTimer = 8.5;
        }
      } else {
        this._maybeDriftTerritoryAhead(
          sh, dt, players,
          (p) => !p.isPlane && p.z > -5200 && this.world.getBiomeWeights(p.x, p.z).taiga > 0.34,
          950, 560, 740, 1400, shLandCheck
        );
        this._stepPatrolLoop(sh, dt, 10.5, shLandCheck, 1.5);
        sh.phase += dt * 2.5;
      }
    }
    if (!this._isLandSafe(sh.gx, sh.gz, 8.0, 14.0, true)) {
      sh.state = "patrol";
      const wp = sh.patrolWaypoints[0];
      sh.gx = wp[0]; sh.gz = wp[1]; sh.patrolIdx = 1;
    }
    sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;

    // 2. FOREST YETI (Permanent Taiga Roamer + Hilarious Ragdoll Launch When Shot!)
    const yt = this.yeti;
    if (yt.throwCd > 0) yt.throwCd -= dt;
    if (yt.dormantCd > 0) yt.dormantCd -= dt;
    const dYetiToSiren = Math.hypot(yt.gx - sh.gx, yt.gz - sh.gz);
    const ytLandCheck = (nx, nz) => this.world.getBiomeWeights(nx, nz).taiga > 0.30 && !this._inSanctuary(nx, nz, 40);
    const ytPick = this._pickStickyPair(yt, players, yt.gx, yt.gz, (p) => !p.isPlane && this.world.getBiomeWeights(p.x, p.z).taiga > 0.40 && this._isLandSafe(p.x, p.z, 10.0, 16.0, true), 560);

    if (yt.state === "ragdoll") {
      // Goofy cartwheeling ragdoll launch with ground bounce!
      yt.ragdollTimer -= dt;
      yt.rvy -= 24.0 * dt;
      yt.gx += yt.rvx * dt; yt.gy += yt.rvy * dt; yt.gz += yt.rvz * dt;
      yt.rRotX = (yt.rRotX || 0) + (yt.rSpinX || 8.0) * dt;
      yt.rRotZ = (yt.rRotZ || 0) + (yt.rSpinZ || 6.0) * dt;
      yt.phase += dt * 22.0;
      const gH = this.world.getTerrainInfo(yt.gx, yt.gz, false).height;
      if (yt.gy < gH) {
        yt.gy = gH;
        yt.rvy = Math.abs(yt.rvy) * 0.42;
        yt.rvx *= 0.62; yt.rvz *= 0.62;
        yt.rSpinX *= 0.65; yt.rSpinZ *= 0.65;
      }
      if (yt.ragdollTimer <= 0) {
        yt.state = "flee"; yt.fleeTimer = Math.max(12.0, yt.fleeTimer || 16.0);
        yt.rRotX = 0; yt.rRotZ = 0;
      }
    } else if (dYetiToSiren < 230 || this._inSanctuary(yt.gx, yt.gz, 35)) {
      yt.state = "flee"; yt.fleeTimer = 12;
      const rx = dYetiToSiren < 230 ? sh.gx : KK.FAT_APE_FARM.x, rz = dYetiToSiren < 230 ? sh.gz : KK.FAT_APE_FARM.z;
      const runAng = Math.atan2(yt.gx - rx, yt.gz - rz); yt.yaw = runAng;
      this._moveDryInlandFlee(yt, runAng, 20 * dt); yt.phase += dt * 11;
    } else if (yt.state === "flee") {
      yt.fleeTimer -= dt;
      const target = ytPick.player || players[0];
      const fAng = Math.atan2(yt.gx - target.x, yt.gz - target.z); yt.yaw = fAng;
      this._moveDryInlandFlee(yt, fAng, 18 * dt); yt.phase += dt * 10;
      if (yt.fleeTimer <= 0) { yt.state = "prowl"; yt.dormantCd = 35.0; yt.counterAccum = 0; }
    } else if (yt.dormantCd <= 0 && ytPick.player && ytPick.dist < 165) {
      const tp = ytPick.player;
      if (yt.state === "prowl") { yt.state = "stalk"; yt.stageTimer = 7.0; }
      const cAng = Math.atan2(tp.x - yt.gx, tp.z - yt.gz); yt.yaw = cAng;
      if (yt.state === "stalk") {
        yt.stageTimer -= dt; yt.phase += dt * 4.5;
        this._moveDryLand(yt, cAng, 5.2 * dt, ytLandCheck, true);
        if (yt.stageTimer <= 0 || ytPick.dist < 68) yt.state = "chase";
      } else {
        const spd = Math.min(20.5, 14.5 + ytPick.dist * 0.05);
        if (!this._moveDryLand(yt, cAng, spd * dt, ytLandCheck, true)) {
          yt.state = "flee"; yt.fleeTimer = 12;
        }
        yt.phase += dt * 9.5;
        if (ytPick.dist > 18 && ytPick.dist < 72 && yt.throwCd <= 0) {
          yt.throwCd = 4.4;
          const ft = Math.max(0.7, ytPick.dist / 28);
          this._spawnProjectile("log", yt.gx, yt.gy + 3.2, yt.gz,
            (tp.x - yt.gx) / ft + tp.vx * 0.45, (tp.y - yt.gy) / ft + 0.5 * 14 * ft, (tp.z - yt.gz) / ft + tp.vz * 0.45);
        }
      }
    } else {
      yt.state = "prowl";
      this._maybeDriftTerritoryAhead(yt, dt, players, (p) => !p.isPlane && this.world.getBiomeWeights(p.x, p.z).taiga > 0.36, 900, 440, 620, 1200, ytLandCheck);
      this._stepPatrolLoop(yt, dt, 6.2, ytLandCheck, 1.5);
      yt.phase += dt * 3.8;
    }
    if (yt.state !== "ragdoll") {
      if (!this._isLandSafe(yt.gx, yt.gz, 8.0, 14.0, true)) { yt.state = "prowl"; yt.gx = 5200; yt.gz = -1800; }
      yt.gy = this.world.getTerrainInfo(yt.gx, yt.gz, false).height;
    }

    // 3. ABOMINABLE SNOWMAN (Permanent Alpine Roamer + Hilarious Ragdoll Launch When Shot!)
    const sn = this.snowman;
    if (sn.throwCd > 0) sn.throwCd -= dt;
    if (sn.dormantCd > 0) sn.dormantCd -= dt;
    const isSnowArea = (p) => !p.isPlane && (p.y > 145 || weatherSys.weather === "snow");
    const snLandCheck = (nx, nz) => (this.world.getTerrainInfo(nx, nz, false).height > 135 || weatherSys.weather === "snow") && !this._inSanctuary(nx, nz, 40);
    const snPick = this._pickStickyPair(sn, players, sn.gx, sn.gz, isSnowArea, 560);
    const dSnowToGz = Math.hypot(sn.gx - this.godzilla.gx, sn.gz - this.godzilla.gz);

    if (sn.state === "ragdoll") {
      sn.ragdollTimer -= dt;
      sn.rvy -= 24.0 * dt;
      sn.gx += sn.rvx * dt; sn.gy += sn.rvy * dt; sn.gz += sn.rvz * dt;
      sn.rRotX = (sn.rRotX || 0) + (sn.rSpinX || 8.0) * dt;
      sn.rRotZ = (sn.rRotZ || 0) + (sn.rSpinZ || 6.0) * dt;
      sn.phase += dt * 22.0;
      const gH = this.world.getTerrainInfo(sn.gx, sn.gz, false).height;
      if (sn.gy < gH) {
        sn.gy = gH;
        sn.rvy = Math.abs(sn.rvy) * 0.44;
        sn.rvx *= 0.62; sn.rvz *= 0.62;
        sn.rSpinX *= 0.65; sn.rSpinZ *= 0.65;
      }
      if (sn.ragdollTimer <= 0) {
        sn.state = "flee"; sn.fleeTimer = Math.max(12.0, sn.fleeTimer || 16.0);
        sn.rRotX = 0; sn.rRotZ = 0;
      }
    } else if (dSnowToGz < 340) {
      sn.state = "flee"; sn.fleeTimer = 14;
      const runAng = Math.atan2(sn.gx - this.godzilla.gx, sn.gz - this.godzilla.gz);
      sn.yaw = runAng;
      this._moveDryInlandFlee(sn, runAng, 24 * dt); sn.phase += dt * 11;
    } else if (sn.state === "flee") {
      sn.fleeTimer -= dt;
      const target = snPick.player || players[0];
      const fAng = Math.atan2(sn.gx - target.x, sn.gz - target.z); sn.yaw = fAng;
      this._moveDryInlandFlee(sn, fAng, 19 * dt); sn.phase += dt * 10;
      if (sn.fleeTimer <= 0) { sn.state = "prowl"; sn.dormantCd = 35.0; sn.counterAccum = 0; }
    } else if (sn.dormantCd <= 0 && snPick.player && snPick.dist < 175) {
      const tp = snPick.player;
      if (sn.state === "prowl") { sn.state = "stalk"; sn.stageTimer = 7.5; }
      const cAng = Math.atan2(tp.x - sn.gx, tp.z - sn.gz); sn.yaw = cAng;
      if (sn.state === "stalk") {
        sn.stageTimer -= dt; sn.phase += dt * 4.2;
        this._moveDryLand(sn, cAng, 5.5 * dt, snLandCheck, true);
        if (sn.stageTimer <= 0 || snPick.dist < 72) sn.state = "chase";
      } else {
        if (!this._moveDryLand(sn, cAng, 16.5 * dt, snLandCheck, true)) {
          sn.state = "flee"; sn.fleeTimer = 12;
        }
        sn.phase += dt * 8.5;
        if (snPick.dist > 16 && snPick.dist < 78 && sn.throwCd <= 0) {
          sn.throwCd = 4.0;
          const ft = Math.max(0.7, snPick.dist / 30);
          this._spawnProjectile("ice", sn.gx, sn.gy + 3.6, sn.gz,
            (tp.x - sn.gx) / ft + tp.vx * 0.45, (tp.y - sn.gy) / ft + 0.5 * 14 * ft, (tp.z - sn.gz) / ft + tp.vz * 0.45);
        }
      }
    } else {
      sn.state = "prowl";
      this._maybeDriftTerritoryAhead(sn, dt, players, isSnowArea, 950, 460, 650, 1400, snLandCheck);
      this._stepPatrolLoop(sn, dt, 6.8, snLandCheck, 1.4);
      sn.phase += dt * 3.4;
    }
    if (sn.state !== "ragdoll") {
      if (!this._isLandSafe(sn.gx, sn.gz, 8.0, 14.0, true)) { sn.state = "prowl"; sn.gx = -5400; sn.gz = -12500; }
      sn.gy = this.world.getTerrainInfo(sn.gx, sn.gz, false).height;
    }

    // 4. SANDWYRM (Permanent Desert Dune Patrol + Seismic Vibration Memory + Confused Circle + Deep-Dive Escape!)
    const swm = this.sandworm;
    if (swm.dormantCd > 0) swm.dormantCd -= dt;
    if (swm.disengageTimer > 0) swm.disengageTimer = Math.max(0, swm.disengageTimer - dt);
    if (swm.flinchTimer > 0) swm.flinchTimer = Math.max(0, swm.flinchTimer - dt);
    if (swm.armorShock > 0 && swm.state !== "stalk" && swm.state !== "erupt") {
      swm.armorShock = Math.max(0, swm.armorShock - dt * 2.5);
    }

    // Graduated seismic detection: rock/asphalt/airborne are 100% safe; slow creep has small radius; fast sand driving rings loud!
    let vibTarget = null, vibDist = 999999;
    for (const p of players) {
      if (p.isPlane || this._inSanctuary(p.x, p.z, 25)) continue;
      if (this.world.getBiomeWeights(p.x, p.z).desert <= 0.36) continue;
      const gInfo = this.world.getTerrainInfo(p.x, p.z, true);
      const onSafeRock = (gInfo.surface === "asphalt" || gInfo.surface === "wood" || gInfo.surface === "rock" || gInfo.surface === "race_tarmac");
      if (onSafeRock || (p.y - gInfo.height) > 6.5) continue;
      const d = Math.hypot(p.x - swm.gx, p.z - swm.gz);
      let hearR = 0;
      if (!p.engineRunning && p.speedKmh < 4) hearR = 0;
      else if (p.speedKmh < 20 && !p.hornActive) hearR = (swm.disengageTimer > 0) ? 42 : 95;
      else if (p.speedKmh < 48) hearR = (swm.disengageTimer > 0) ? 90 : 250;
      else hearR = (swm.disengageTimer > 0) ? 140 : 365;
      if (d < hearR && d < vibDist) {
        vibDist = d; vibTarget = p;
      }
    }

    const wormLandCheck = (nx, nz) => !this._inSanctuary(nx, nz, 50) && this.world.getBiomeWeights(nx, nz).desert > 0.25;

    if (swm.state === "burrow") {
      swm.burrowTimer = Math.max(0, (swm.burrowTimer || 0) - dt);
      swm.phase += dt * 11.0;
      if (swm.burrowTimer <= 0) {
        swm.state = "flee";
        swm.fleeTimer = Math.max(18.0, swm.fleeTimer || 22.0);
        swm.disengageTimer = Math.max(18.0, swm.disengageTimer || 20.0);
        swm.patrolIdx = ((swm.patrolIdx || 0) + 1) % swm.patrolWaypoints.length;
      }
    } else if (swm.state === "flee") {
      // Deep-cruise recovery away from crater toward next distant desert waypoint (gives player ~20s fair escape!)
      swm.fleeTimer -= dt;
      this._stepPatrolLoop(swm, dt, 40.0, wormLandCheck, 2.2);
      swm.phase += dt * 6.5;
      if (swm.fleeTimer <= 0) {
        swm.state = "patrol";
        swm.counterAccum = 0;
        swm.hasLastVib = false;
      }
    } else if (swm.state === "erupt") {
      swm.eruptTimer -= dt;
      swm.phase += dt * 9.0;
      if (swm.eruptTimer <= 0) {
        // After breach (hit or miss), dive deep and cruise away for ~19s so damaged beginners can limp to rock/asphalt!
        swm.state = "flee";
        swm.fleeTimer = 19.0;
        swm.disengageTimer = 19.0;
        swm.patrolIdx = ((swm.patrolIdx || 0) + 1) % swm.patrolWaypoints.length;
      }
    } else if (swm.state === "confused") {
      // Arrived at last vibration point — circles underneath listening for ~6.5s before drifting back to patrol!
      swm.confusedTimer = (swm.confusedTimer || 0) - dt;
      if (vibTarget) {
        swm.lastVibX = vibTarget.x; swm.lastVibZ = vibTarget.z; swm.hasLastVib = true;
        swm.state = "stalk";
      } else {
        const orbitAng = Math.atan2(swm.lastVibX - swm.gx, swm.lastVibZ - swm.gz) + 1.15;
        let dy = orbitAng - swm.yaw;
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        swm.yaw += dy * Math.min(1, dt * 2.4);
        this._moveDryLand(swm, swm.yaw, 14.0 * dt, wormLandCheck, true);
        swm.phase += dt * 4.5;
        if (swm.confusedTimer <= 0) {
          swm.state = "patrol";
          swm.disengageTimer = 12.0;
          swm.hasLastVib = false;
          swm.counterAccum = 0;
          swm.patrolIdx = ((swm.patrolIdx || 0) + 1) % swm.patrolWaypoints.length;
        }
      }
    } else if (swm.state === "tremor" || swm.state === "stalk") {
      if (vibTarget) {
        swm.lastVibX = vibTarget.x; swm.lastVibZ = vibTarget.z; swm.hasLastVib = true;
        swm.counterAccum = Math.max(0, swm.counterAccum - dt * 0.4);
      }
      if (swm.adaptTimer > 0) { swm.adaptTimer -= dt; if (swm.adaptTimer <= 0) swm.adaptedToMil = false; }
      const dToLast = Math.hypot(swm.lastVibX - swm.gx, swm.lastVibZ - swm.gz);
      let cAng = Math.atan2(swm.lastVibX - swm.gx, swm.lastVibZ - swm.gz);
      if (swm.adaptedToMil && swm.state === "stalk" && dToLast > 30 && dToLast < 140) cAng += 0.48;
      let dy = cAng - swm.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      swm.yaw += dy * Math.min(1, dt * 3.0);
      const wormSpd = (swm.state === "tremor") ? 21.0 : (swm.adaptedToMil ? 43.0 : 38.0);
      this._moveDryLand(swm, swm.yaw, wormSpd * dt, wormLandCheck, true);
      swm.phase += dt * (swm.state === "tremor" ? 5.2 : 8.2);

      if (swm.state === "tremor") {
        swm.stageTimer -= dt;
        if (swm.stageTimer <= 0 || dToLast < 165) swm.state = "stalk";
      } else {
        if (vibTarget && vibDist < 23.0) {
          const gInfo = this.world.getTerrainInfo(vibTarget.x, vibTarget.z, true);
          if ((vibTarget.y - gInfo.height) < 7.0) {
            swm.state = "erupt"; swm.eruptTimer = 4.4;
            swm.gx = vibTarget.x; swm.gz = vibTarget.z; swm.gy = gInfo.height;
          }
        } else if (!vibTarget && dToLast < 28.0) {
          // Reached last-known tremor spot with no active vibration -> listen & circle!
          swm.state = "confused";
          swm.confusedTimer = 6.5;
        } else if (!vibTarget) {
          // Player cut engine far away -> lose patience if it takes too long
          swm.counterAccum = (swm.counterAccum || 0) + dt * 0.45;
          if (swm.counterAccum >= 4.0) {
            swm.state = "confused"; swm.confusedTimer = 5.0; swm.counterAccum = 0;
          }
        }
      }
    } else {
      // Permanent Desert Patrol: always physically roaming the Red Sands dunes + off-screen territory drift!
      swm.state = "patrol";
      if (vibTarget) {
        swm.lastVibX = vibTarget.x; swm.lastVibZ = vibTarget.z; swm.hasLastVib = true;
        swm.state = "tremor";
        swm.stageTimer = 7.5;
      } else {
        this._maybeDriftTerritoryAhead(
          swm, dt, players,
          (p) => !p.isPlane && this.world.getBiomeWeights(p.x, p.z).desert > 0.36,
          1050, 540, 720, 1800, wormLandCheck
        );
        this._stepPatrolLoop(swm, dt, 24.0, wormLandCheck, 1.5);
        swm.phase += dt * 4.2;
      }
    }
    if (!this._isLandSafe(swm.gx, swm.gz, 8.0, 14.0, true)) {
      swm.state = "patrol";
      const wp = swm.patrolWaypoints[0];
      swm.gx = wp[0]; swm.gz = wp[1]; swm.patrolIdx = 1;
    }
    swm.gy = this.world.getTerrainInfo(swm.gx, swm.gz, false).height;

    // 5. VOLCANIC T-REX (Fixed Aggro, 131 km/h Chase, Relocation & Fair Freeze Counterplay!)
    const rx = this.trex;
    if (rx.dormantCd > 0) rx.dormantCd -= dt;
    const rxPick = this._pickStickyPair(rx, players, rx.gx, rx.gz, (p) => this.world.getBiomeWeights(p.x, p.z).volcanic > 0.22, 680);
    const nearFlare = hazards ? hazards.getNearestFlare(rx.gx, rx.gz, 125) : null;

    if (nearFlare && rx.state !== "flee") {
      rx.state = "flare";
      const dFl = Math.hypot(nearFlare.gx - rx.gx, nearFlare.gz - rx.gz);
      const fAng = Math.atan2(nearFlare.gx - rx.gx, nearFlare.gz - rx.gz); rx.yaw = fAng;
      if (dFl > 6.5) { this._moveDryLand(rx, fAng, 26.0 * dt); rx.phase += dt * 12; }
      else rx.phase += dt * 6;
    } else if (rx.state === "flee") {
      rx.fleeTimer -= dt;
      const target = rxPick.player || players[0];
      const fAng = Math.atan2(rx.gx - target.x, rx.gz - target.z); rx.yaw = fAng;
      this._moveDryInlandFlee(rx, fAng, 22 * dt); rx.phase += dt * 12;
      if (rx.fleeTimer <= 0) { rx.state = "prowl"; rx.dormantCd = 45.0; rx.counterAccum = 0; }
    } else if (rx.dormantCd <= 0 && rxPick.player && rxPick.dist > 380) {
      // Relocate closer inside the volcanic zone if player drove far away (e.g. Far-West volcanic badlands)
      if (Math.random() < dt * 0.08) {
        const tgt = this._randomPlayerIn(players, (p) => this.world.getBiomeWeights(p.x, p.z).volcanic > 0.22) || rxPick.player;
        const ang = Math.random() * Math.PI * 2;
        const nx = tgt.x + Math.cos(ang) * 195, nz = tgt.z + Math.sin(ang) * 195;
        if (this.world.getBiomeWeights(nx, nz).volcanic > 0.20 && !this._inSanctuary(nx, nz, 45)) {
          rx.gx = nx; rx.gz = nz; rx.state = "prowl";
        }
      }
    } else if (rx.dormantCd <= 0 && rxPick.player && rxPick.dist < 240) {
      const tp = rxPick.player;
      const cAng = Math.atan2(tp.x - rx.gx, tp.z - rx.gz);
      // If you're right inside its bite reach (< 14m), freezing won't magically save you — it CHOMPS!
      const movingOrTooClose = (tp.speedKmh > 2.2) || (rxPick.dist < 14.0);
      if (movingOrTooClose) {
        rx.counterAccum = Math.max(0, rx.counterAccum - dt * 0.9);
        if (rx.state === "prowl") { rx.state = rxPick.dist < 95 ? "chase" : "stalk"; rx.stageTimer = 5.5; }
        rx.yaw = cAng;
        if (rx.state === "stalk") {
          rx.stageTimer -= dt; rx.phase += dt * 6.0;
          this._moveDryLand(rx, cAng, 10.5 * dt);
          if (rx.stageTimer <= 0 || rxPick.dist < 95) rx.state = "chase";
        } else {
          if (rx.adaptTimer > 0) { rx.adaptTimer -= dt; if (rx.adaptTimer <= 0) rx.adaptedToMil = false; }
          let mvAng = cAng;
          if (rx.adaptedToMil && rxPick.dist > 20 && rxPick.dist < 120) mvAng += Math.sin(performance.now() * 0.0036) * 0.68;
          rx.yaw = mvAng;
          const chaseSpd = rx.adaptedToMil ? 39.5 : 36.5;
          const nx = rx.gx + Math.sin(mvAng) * chaseSpd * dt, nz = rx.gz + Math.cos(mvAng) * chaseSpd * dt;
          if (this.world.getBiomeWeights(nx, nz).volcanic > 0.14 && !this._inSanctuary(nx, nz, 40)) {
            rx.gx = nx; rx.gz = nz;
          }
          rx.phase += dt * 13.5;
        }
      } else if (rx.state === "chase" || rx.state === "stalk") {
        // Player froze completely (< 2.2 km/h) outside jaws -> loses track after 3.2s!
        rx.yaw = cAng;
        rx.counterAccum += dt;
        rx.phase += dt * 2.4;
        if (rx.counterAccum >= 3.2) { rx.state = "flee"; rx.fleeTimer = 18; rx.counterAccum = 0; }
      }
    } else {
      rx.state = "prowl";
      rx.yaw += Math.sin(performance.now() * 0.00035) * dt * 0.5;
      const nx = rx.gx + Math.sin(rx.yaw) * 4.5 * dt, nz = rx.gz + Math.cos(rx.yaw) * 4.5 * dt;
      if (this.world.getBiomeWeights(nx, nz).volcanic > 0.24 && !this._inSanctuary(nx, nz, 45) && this._isLandSafe(nx, nz, 8.0, 18.0)) {
        rx.gx = nx; rx.gz = nz;
      } else {
        // Steer smoothly back toward volcanic territory instead of spinning like a helicopter!
        const homeAng = Math.atan2(-8500 - rx.gx, 1800 - rx.gz);
        let dyH = homeAng - rx.yaw;
        while (dyH > Math.PI) dyH -= Math.PI * 2; while (dyH < -Math.PI) dyH += Math.PI * 2;
        rx.yaw += Math.sign(dyH || 1) * Math.min(Math.abs(dyH), dt * 1.45);
        rx.gx += Math.sin(rx.yaw) * 3.0 * dt;
        rx.gz += Math.cos(rx.yaw) * 3.0 * dt;
      }
      rx.phase += dt * 4.0;
    }
    if (!this._isLandSafe(rx.gx, rx.gz, 8.0, 14.0, true)) { rx.state = "prowl"; rx.dormantCd = 40.0; rx.gx = -8500; rx.gz = 1800; }
    rx.gy = this.world.getTerrainInfo(rx.gx, rx.gz, false).height;

    // 6. GODZILLA (Permanent Northern Peaks Patrol + Territorial Scaling + Anti-Stagger-Lock + Nuclear Pulse!)
    const gz = this.godzilla;
    if (gz.adaptTimer > 0) { gz.adaptTimer -= dt; if (gz.adaptTimer <= 0) gz.adaptedToMil = false; }
    if (gz.beamCd > 0) gz.beamCd -= dt;
    if (gz.pulseCd > 0) gz.pulseCd = Math.max(0, gz.pulseCd - dt);
    if (gz.staggerImmuneTimer > 0) gz.staggerImmuneTimer = Math.max(0, gz.staggerImmuneTimer - dt);
    if (gz.tailWhipTimer > 0) gz.tailWhipTimer = Math.max(0, gz.tailWhipTimer - dt);
    if (gz.tailWindup > 0) gz.tailWindup = Math.max(0, gz.tailWindup - dt);
    if (gz.pulseTimer > 0) gz.pulseTimer = Math.max(0, gz.pulseTimer - dt);
    if (gz.kickTimer > 0) gz.kickTimer = Math.max(0, gz.kickTimer - dt);
    if (gz.combatFatigue > 0 && gz.state !== "charge" && gz.state !== "beam_fire") {
      gz.combatFatigue = Math.max(0, gz.combatFatigue - dt * 0.55);
    }

    const gzLandCheck = (nx, nz) => (nz < -8200 && nz > -40000 && Math.abs(nx) < 34000);

    // 75-SECOND ALPINE RETREAT AFTER HEAVY FIREPOWER (Marches back along ridge patrol!)
    if (gz.state === "resting") {
      gz.restTimer = (gz.restTimer || 0) - dt;
      gz.beamTimer = 0;
      this._stepPatrolLoop(gz, dt, 8.5, gzLandCheck, 1.1);
      gz.phase += dt * 1.6;
      gz.gy = this.world.getTerrainInfo(gz.gx, gz.gz, false).height;
      if (gz.restTimer <= 0) {
        gz.state = "patrol";
        gz.adaptedToMil = false;
      }
      return;
    }

    if (gz.staggerTimer > 0) {
      gz.staggerTimer -= dt;
      gz.tailWindup = 0;
      gz.gx -= Math.sin(gz.yaw) * 3.0 * dt;
      gz.gz = Math.min(-8200, gz.gz - Math.cos(gz.yaw) * 3.0 * dt);
      gz.phase += dt * 0.7;
      gz.gy = this.world.getTerrainInfo(gz.gx, gz.gz, false).height;
      return;
    }

    const isSnowyNorth = (p) => (p.z < -6800 && (p.isPlane ? (p.y < 1400) : (p.y > 55 || this.world.getBiomeWeights(p.x, p.z).mountains > 0.20)));
    const gzPick = this._pickStickyPair(gz, players, gz.gx, gz.gz, isSnowyNorth, 1450, true);

    if (gz.state === "nuclear_pulse") {
      // Close-range radial Nuclear Pulse shockwave (punishes tank face-hugging without freezing at 28m!)
      if (gz.pulseTimer <= 0) {
        gz.state = "charge";
        gz.pulseCd = 14.0;
        gz.attackCd = 4.5;
      }
    } else if (gz.state === "beam_charge" || gz.state === "beam_fire") {
      gz.beamTimer -= dt;
      if (gzPick.player) {
        const tp = gzPick.player;
        const cAng = Math.atan2(tp.x - gz.gx, tp.z - gz.gz);
        let dy = cAng - gz.yaw;
        while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
        gz.yaw += dy * Math.min(1, dt * (gz.state === "beam_charge" ? 2.2 : (tp.isPlane ? 1.45 : 0.95)));
        const sweepLat = gz.state === "beam_fire" ? Math.sin(gz.beamTimer * 2.6) * (tp.isPlane ? 20.0 : 12.0) : 0;
        const leadSec = tp.isPlane ? (gz.state === "beam_charge" ? 0.45 : 0.22) : 0.18;
        const aimX = tp.x + (tp.vx || 0) * leadSec + Math.cos(gz.yaw) * sweepLat;
        const aimZ = tp.z + (tp.vz || 0) * leadSec - Math.sin(gz.yaw) * sweepLat;
        const trackRate = gz.state === "beam_charge" ? 4.5 : (tp.isPlane ? 2.8 : 2.3);
        gz.beamTargetX += (aimX - gz.beamTargetX) * Math.min(1, dt * trackRate);
        gz.beamTargetZ += (aimZ - gz.beamTargetZ) * Math.min(1, dt * trackRate);
        const desY = tp.isPlane
          ? Math.max(this.world.getTerrainInfo(gz.beamTargetX, gz.beamTargetZ, false).height + 2.0, tp.y + (tp.vy || 0) * leadSec)
          : (this.world.getTerrainInfo(gz.beamTargetX, gz.beamTargetZ, false).height + 1.2);
        gz.beamTargetY += (desY - gz.beamTargetY) * Math.min(1, dt * trackRate);
      }
      if (gz.beamTimer <= 0) {
        if (gz.state === "beam_charge") {
          gz.state = "beam_fire";
          gz.beamTimer = 3.0;
          if (audio) audio.playCryptidSound("godzilla_beam_fire");
        } else {
          gz.state = "stalk_afar";
          gz.stalkAfarTimer = gz.adaptedToMil ? 5.0 : 14.0;
          gz.beamCd = gz.adaptedToMil ? 10.5 : 15.0;
        }
      }
    } else if (gz.state === "tail_windup" || gz.state === "tail_whip") {
      // Planted feet during flexible 7-segment tail whip — gentle 45° torso pivot (no beyblade spin!)
      if (gz.state === "tail_windup") {
        if (gz.tailWindup <= 0) {
          gz.state = "tail_whip";
          gz.tailWhipTimer = 1.15;
          gz.tailHitDone = false;
          if (audio) audio.playCryptidSound("godzilla");
        }
      } else {
        gz.yaw += dt * 0.85;
        if (gz.tailWhipTimer <= 0) {
          gz.state = "charge";
          gz.attackCd = 5.0;
        }
      }
    } else if (gzPick.player && gzPick.dist < (gzPick.player.isPlane ? 740 : 480)) {
      const tp = gzPick.player;
      const cAng = Math.atan2(tp.x - gz.gx, tp.z - gz.gz);
      let dy = cAng - gz.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
      gz.yaw += dy * Math.min(1, dt * (gz.adaptedToMil || tp.isPlane ? 1.55 : 0.92));

      // Fair Territorial Escalation: unprovoked civilian trucks >135m just get looming ridge-stalking!
      // Disengaging past 260m without shooting lets Godzilla return to his alpine patrol.
      const planeAgl = tp.isPlane ? (tp.y - gz.gy) : 0;
      const provoked = gz.adaptedToMil || (tp.isPlane ? (gzPick.dist < 560 && planeAgl < 480) : (gzPick.dist < 135 || (gzPick.dist < 195 && tp.speedKmh > 75)));
      if (!provoked && (gz.state !== "charge" || gzPick.dist > 260)) {
        gz.state = "stalk_afar";
        if (gz.stalkAfarTimer > 0) gz.stalkAfarTimer -= dt;
        if (gzPick.dist > 260) {
          this._stepPatrolLoop(gz, dt, 6.5, gzLandCheck, 0.9);
          gz.phase += dt * 1.4;
        }
      } else {
        // Active Combat Engagement (Ground & Anti-Air!)
        const beamMaxR = tp.isPlane ? 700 : (gz.adaptedToMil ? 280 : 185);
        const beamMinR = tp.isPlane ? 32 : 54;
        if (!tp.isPlane && gzPick.dist < 36.0 && gz.pulseCd <= 0) {
          // Close-range Nuclear Pulse shockwave!
          gz.state = "nuclear_pulse";
          gz.pulseTimer = 1.65;
          gz.pulseHitDone = false;
          if (audio) audio.playCryptidSound("godzilla_atomic_boom");
        } else if (gz.beamCd <= 0 && gzPick.dist > beamMinR && gzPick.dist < beamMaxR) {
          gz.state = "beam_charge";
          gz.beamTimer = 2.1;
          gz.beamTargetX = tp.x; gz.beamTargetY = tp.isPlane ? tp.y : (tp.y + 1.0); gz.beamTargetZ = tp.z;
          if (audio) { audio.playCryptidSound("godzilla_beam_charge"); audio.playCryptidSound("godzilla"); }
        } else if (!tp.isPlane && gzPick.dist >= 26.0 && gzPick.dist <= 56.0 && gz.attackCd <= 0) {
          gz.state = "tail_windup";
          gz.tailWindup = 0.72;
        } else {
          gz.state = "charge";
          if (gzPick.dist > 28.0) {
            const spd = gz.adaptedToMil ? 15.0 : 12.0;
            gz.gx += Math.sin(gz.yaw) * spd * dt;
            gz.gz = Math.min(-8200, gz.gz + Math.cos(gz.yaw) * spd * dt);
            gz.phase += dt * 2.8;
          } else {
            gz.phase += dt * 1.0;
          }
        }
      }
    } else {
      // Permanent Northern Snow Peaks Ridge Patrol + off-screen alpine migration across the 40km mountain range!
      gz.state = "patrol";
      this._maybeDriftTerritoryAhead(
        gz, dt, players, isSnowyNorth,
        1850, 1100, 1420, 2600, gzLandCheck
      );
      this._stepPatrolLoop(gz, dt, 7.5, gzLandCheck, 0.9);
      gz.phase += dt * 1.65;
    }
    if (!this._isLandSafe(gz.gx, gz.gz, 10.0, 10.0, true)) {
      gz.state = "patrol";
      const wp = gz.patrolWaypoints[0];
      gz.gx = wp[0]; gz.gz = wp[1]; gz.patrolIdx = 1;
    }
    gz.gy = this.world.getTerrainInfo(gz.gx, gz.gz, false).height;

    // 7. MOROZ-WRAITH ("THE BOREHOLE STALKER" — Severnyy Proving Ground NW Arctic!)
    const mw = this.moroz;
    if (mw) {
      if (mw.fleeTimer > 0) mw.fleeTimer -= dt;
      if (mw.recoilTimer > 0) mw.recoilTimer -= dt;
      if (mw.circleTimer > 0) mw.circleTimer -= dt;
      if (mw.counterAccum > 0) mw.counterAccum = Math.max(0, mw.counterAccum - dt * 0.18);
      const isOnSevernyy = (p) => Math.hypot(p.x + 65000, p.z + 67000) < 16800;
      const mwTarget = this._pickStickyPair(mw, players, mw.gx, mw.gz, isOnSevernyy, 1250);
      const mp = mwTarget.player;
      const mDist = mwTarget.dist;
      const seaL = (KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0);
      const mwLandCheck = (x, z) => (Math.hypot(x + 65000, z + 67000) < 16400 && this.world.getTerrainInfo(x, z, false).height > seaL + 1.5);

      // Actively relocate onto Severnyy near the player so he's never lost 12km away on the other side of the island!
      if (mp && mDist > 750 && mw.state !== "flee" && mw.state !== "ragdoll") {
        mw._relocTimer = (mw._relocTimer || 0) + dt;
        if (mw._relocTimer > 4.5) {
          mw._relocTimer = 0;
          for (let tries = 0; tries < 8; tries++) {
            const ang = Math.random() * Math.PI * 2;
            const r = 140 + Math.random() * 120;
            const candX = mp.x + Math.cos(ang) * r, candZ = mp.z + Math.sin(ang) * r;
            if (mwLandCheck(candX, candZ)) {
              mw.gx = candX; mw.gz = candZ; mw.state = "stalk";
              if (audio) audio.playCryptidSound("moroz_whisper");
              break;
            }
          }
        }
      } else {
        mw._relocTimer = 0;
      }

      if (mw.state === "ragdoll") {
        // Hilarious 30-second Team-Rocket bouncy tumbling ragdoll physics!
        mw.ragdollTimer = Math.max(0, (mw.ragdollTimer || 0) - dt);
        mw.rvy = (mw.rvy || 0) - 24.0 * dt;
        mw.gx += (mw.rvx || 0) * dt;
        mw.gy += mw.rvy * dt;
        mw.gz += (mw.rvz || 0) * dt;
        mw.rRotX = (mw.rRotX || 0) + (mw.rSpinX || 12) * dt;
        mw.rRotZ = (mw.rRotZ || 0) + (mw.rSpinZ || 10) * dt;
        mw.phase += dt * 22.0;
        const gH = this.world.getTerrainInfo(mw.gx, mw.gz, false).height;
        if (mw.gy <= gH + 0.55) {
          mw.gy = gH + 0.55;
          if (Math.abs(mw.rvy) > 4.5) {
            mw.rvy = Math.abs(mw.rvy) * 0.58;
            mw.rvx *= 0.72; mw.rvz *= 0.72;
            mw.rSpinX *= -0.78; mw.rSpinZ *= 0.82;
          } else {
            mw.rvy = 0;
            mw.rvx *= Math.exp(-2.8 * dt);
            mw.rvz *= Math.exp(-2.8 * dt);
            mw.rSpinX *= Math.exp(-2.2 * dt);
            mw.rSpinZ *= Math.exp(-2.2 * dt);
          }
        }
        if (mw.ragdollTimer <= 0) {
          mw.state = "flee";
          mw.fleeTimer = 14.0;
          mw.rRotX = 0; mw.rRotZ = 0;
          mw.gy = gH;
        }
      } else if (mw.state === "flee") {
        const awayAng = mp ? Math.atan2(mw.gx - mp.x, mw.gz - mp.z) : (mw.yaw + Math.PI);
        mw.yaw = awayAng;
        const step = 28.0 * dt;
        const nx = mw.gx + Math.sin(awayAng) * step, nz = mw.gz + Math.cos(awayAng) * step;
        if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
        mw.phase += dt * 11.5;
        if (mw.fleeTimer <= 0) mw.state = "patrol";
      } else if (mw.recoilTimer > 0 && mp) {
        mw.state = "recoil";
        const toP = Math.atan2(mp.x - mw.gx, mp.z - mw.gz);
        mw.yaw = toP;
        const flankAng = toP + Math.PI * 0.55;
        const step = 9.5 * dt;
        const nx = mw.gx + Math.sin(flankAng) * step, nz = mw.gz + Math.cos(flankAng) * step;
        if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
        mw.phase += dt * 7.5;
      } else if (mw.circleTimer > 0 && mp) {
        // Dynamic predatory circling / bounding back into snowdrifts (NEVER camps on top of your car!)
        mw.state = "circle";
        const toP = Math.atan2(mp.x - mw.gx, mp.z - mw.gz);
        const dirSign = mw.circleDir || 1;
        // If too close (< 24m), bound diagonally backwards; otherwise rapidly orbit around blind spots!
        const moveAng = (mDist < 24) ? (toP + Math.PI + dirSign * 0.65) : (toP + dirSign * (Math.PI * 0.52));
        mw.yaw = toP;
        const step = (mDist < 24 ? 26.0 : 22.0) * dt;
        const nx = mw.gx + Math.sin(moveAng) * step, nz = mw.gz + Math.cos(moveAng) * step;
        if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
        mw.phase += dt * 13.5;
      } else if (mp && mDist < 950) {
        const toP = Math.atan2(mp.x - mw.gx, mp.z - mw.gz);
        mw.yaw = toP;
        if (mw.inHeadlights && mDist < 92) {
          mw.recoilTimer = 1.6;
          mw.state = "recoil";
          if (audio) audio.playCryptidSound("moroz_recoil");
        } else if (mDist < 320 && !mw.inHeadlights) {
          mw.state = "sprint";
          // Weave slightly when rushing an on-foot shooter so it's genuinely scary & dynamic!
          const weave = mp.isOnFoot ? Math.sin(mw.phase * 0.35) * 0.28 : 0;
          const spd = mp.isOnFoot ? 22.0 : ((mDist < 45) ? 35.0 : 30.0);
          const nx = mw.gx + Math.sin(toP + weave) * spd * dt, nz = mw.gz + Math.cos(toP + weave) * spd * dt;
          if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
          mw.phase += dt * 15.5;
        } else {
          mw.state = "stalk";
          const spd = 12.5;
          const nx = mw.gx + Math.sin(toP) * spd * dt, nz = mw.gz + Math.cos(toP) * spd * dt;
          if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
          mw.phase += dt * 6.2;
        }
      } else {
        mw.state = "patrol";
        if (mp && mDist > 1100 && mDist < 4200 && Math.random() < dt * 0.08) {
          const ang = Math.random() * Math.PI * 2;
          const candX = mp.x + Math.cos(ang) * 480, candZ = mp.z + Math.sin(ang) * 480;
          if (mwLandCheck(candX, candZ)) { mw.gx = candX; mw.gz = candZ; }
        }
        const wp = mw.patrolWaypoints[mw.patrolIdx % mw.patrolWaypoints.length];
        const dxW = wp[0] - mw.gx, dzW = wp[1] - mw.gz;
        const dW = Math.hypot(dxW, dzW);
        if (dW < 85) mw.patrolIdx = (mw.patrolIdx + 1) % mw.patrolWaypoints.length;
        else {
          mw.yaw = Math.atan2(dxW, dzW);
          const nx = mw.gx + Math.sin(mw.yaw) * 11.0 * dt, nz = mw.gz + Math.cos(mw.yaw) * 11.0 * dt;
          if (mwLandCheck(nx, nz)) { mw.gx = nx; mw.gz = nz; }
        }
        mw.phase += dt * 4.8;
      }
      if (mw.state !== "ragdoll") {
        mw.gy = this.world.getTerrainInfo(mw.gx, mw.gz, false).height;
      }
      if (this.world.resolveBuildingCollision) {
        const bMw = this.world.resolveBuildingCollision(mw.gx, mw.gz, mw.gy, 1.35, 4.2);
        if (bMw.hit) {
          mw.gx = bMw.x; mw.gz = bMw.z;
          if (mw.state === "ragdoll") { mw.rvx = -(mw.rvx || 0) * 0.6; mw.rvz = -(mw.rvz || 0) * 0.6; }
        }
      }
    }
  }

  _stepLocalEffectsAndVisuals(dt, vehicle, weatherSys, particles, audio, network, isAuthoritative, planesSys = null, ui = null, gameCtx = null) {
    const ap = (planesSys && planesSys.activePlane) ? planesSys.activePlane : null;
    const onFoot = !!(gameCtx && gameCtx.onFoot && gameCtx.playerFoot && !ap);
    const pf = onFoot ? gameCtx.playerFoot : null;
    const px = ap ? ap.gx : (onFoot ? pf.x : vehicle.pos.x);
    const py = ap ? ap.gy : (onFoot ? pf.y : vehicle.pos.y);
    const pz = ap ? ap.gz : (onFoot ? pf.z : vehicle.pos.z);
    const hitPlayerOnFoot = (dmg, pushYaw, horizPush, upPush, toastMsg, srcLabel = "CRYPTID", isBlast = false) => {
      if (!onFoot || !gameCtx || !pf) return false;
      const kv = { x: Math.sin(pushYaw) * horizPush, y: upPush, z: Math.cos(pushYaw) * horizPush };
      if (typeof gameCtx.damageLocalPlayer === "function") {
        gameCtx.damageLocalPlayer(dmg, srcLabel, kv, isBlast, null, false);
      } else if (typeof gameCtx.playerHp === "number") {
        gameCtx.playerHp = Math.max(0, gameCtx.playerHp - dmg);
      }
      this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.0);
      if (toastMsg && ui) ui.toast(toastMsg, true);
      return true;
    };
    const hitWreckedCab = (dmg, srcLabel) => {
      if (onFoot || ap || !gameCtx || !vehicle || !vehicle.vState || !vehicle.vState.health) return;
      const isArmored = !!(vehicle.spec && (vehicle.spec.isTracked || vehicle.spec.id === "btr80" || vehicle.spec.id === "komodo_std" || vehicle.spec.id === "komodo_recon" || vehicle.spec.id === "komodo_turret"));
      if (!isArmored && vehicle.vState.health.body <= 12 && typeof gameCtx.damageLocalPlayer === "function") {
        gameCtx.damageLocalPlayer(dmg, srcLabel, null, true, null, true);
      }
    };
    const playerGroundY = this.world.getTerrainInfo(px, pz, true).height;
    const altAboveGround = py - playerGroundY;
    const upg = (vehicle.vState && vehicle.vState.upgrades) || {};
    const isP140 = !!vehicle.spec.isSchreckensfurst;
    const hasEmpShield = isP140 || (vehicle.spec.id === "t72" && !!upg.t72EmpShield);
    const hasAcousticJam = isP140 || (vehicle.spec.id === "t72" && !!upg.t72AcousticJammer);
    const hasKontakt5 = isP140 || (vehicle.spec.id === "t72" && !!upg.t72Kontakt5);
    const k5Dmg = isP140 ? 0.22 : (hasKontakt5 ? 0.35 : 1.0);
    const k5Fling = isP140 ? 0.24 : (hasKontakt5 ? 0.36 : 1.0);

    const sendCounter = (kind, amt) => {
      if (isAuthoritative) this.applyRemoteCounter(kind, amt);
      else if (network && network.mode !== "offline") network.send({ type: "cryptid_counter", kind, amt });
    };

    // 1. KLAXON STALKER PREDATORY LOPING GAIT, CONFUSED SEARCH & SONIC ENGINE-STALL!
    const sh = this.sirenhead;
    if (sh.attackCd > 0) sh.attackCd -= dt;
    if (sh.cueCd > 0) sh.cueCd -= dt;
    if (this.world.resolveBuildingCollision) {
      const bSH = this.world.resolveBuildingCollision(sh.gx, sh.gz, sh.gy, 2.0, 14.0);
      if (bSH.hit) { sh.gx = bSH.x; sh.gz = bSH.z; }
    }
    const dSH = Math.hypot(sh.gx - px, sh.gz - pz);
    this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
    sh.mesh.rotation.y = sh.yaw;
    sh.mesh.visible = (dSH < 720);
    if (audio && audio.updateSirenHeadContinuous) {
      // Compute left/right stereo pan relative to player's facing yaw so you hear which side of the trees he's on!
      const pYaw = ap ? (ap.yaw || 0) : (vehicle.yaw || 0);
      const toShAng = Math.atan2(sh.gx - px, sh.gz - pz);
      const relAng = toShAng - pYaw;
      // Right vector dot direction: -sin(relAng) for +Z forward, +X left in Three.js standard yaw
      const shPan = Math.max(-0.92, Math.min(0.92, -Math.sin(relAng)));
      audio.updateSirenHeadContinuous(dt, sh.state, dSH, shPan);
    }

    if (sh.mesh.visible) {
      const ph = sh.phase;
      // Unnatural periodic head-cocking twitch (frozen completely dead-still during utility-pole camouflage!)
      if (sh.state === "camouflage") {
        sh.headPivot.rotation.z += (0 - sh.headPivot.rotation.z) * Math.min(1, dt * 8.0);
      } else {
        sh.headTwitchT = (sh.headTwitchT || 0) - dt;
        if (sh.headTwitchT <= 0) {
          sh.headTwitchT = (sh.state === "confused") ? (0.45 + Math.random() * 0.75) : (1.1 + Math.random() * 2.2);
          sh.headTwitchTarget = (Math.random() - 0.5) * (sh.state === "confused" ? 0.68 : 0.32);
        }
        sh.headPivot.rotation.z += ((sh.headTwitchTarget || 0) - sh.headPivot.rotation.z) * Math.min(1, dt * 12.0);
      }

      // Writhing fleshy tongues inside the dark opposite-facing megaphone bells!
      if (sh.tongues) {
        const tNow = performance.now() * 0.008;
        const tAmp = (sh.state === "strike" || sh.state === "victory") ? 0.36 : (sh.state === "camouflage" ? 0.02 : 0.14);
        for (let ti = 0; ti < sh.tongues.length; ti++) {
          sh.tongues[ti].rotation.x = Math.sin(tNow + ti * 2.1) * tAmp;
          sh.tongues[ti].rotation.y = Math.cos(tNow * 1.3 + ti * 1.7) * tAmp;
        }
      }

      // Helper for grounded bipedal stride (bend knee on swing-recovery, straighten on stance, counter-twist torso!)
      const applyBipedGait = (hipAmp, kneeAmp, leanFwd, bobAmp, armStyle) => {
        const sL = Math.sin(ph), sR = Math.sin(ph + Math.PI);
        const cL = Math.cos(ph), cR = Math.cos(ph + Math.PI);
        sh.bodyPivot.position.y = 8.15 - Math.abs(sL) * bobAmp;
        sh.bodyPivot.rotation.z = sL * 0.065;
        sh.torsoPivot.rotation.x = leanFwd + Math.sin(ph * 2) * 0.03;
        sh.torsoPivot.rotation.y = -sL * 0.16;
        sh.legL.hip.rotation.x = -sL * hipAmp - leanFwd * 0.25;
        sh.legL.knee.rotation.x = Math.max(0.06, cL * kneeAmp);
        if (sh.legL.ankle) sh.legL.ankle.rotation.x = -sh.legL.hip.rotation.x * 0.45 - sh.legL.knee.rotation.x * 0.5;
        sh.legR.hip.rotation.x = -sR * hipAmp - leanFwd * 0.25;
        sh.legR.knee.rotation.x = Math.max(0.06, cR * kneeAmp);
        if (sh.legR.ankle) sh.legR.ankle.rotation.x = -sh.legR.hip.rotation.x * 0.45 - sh.legR.knee.rotation.x * 0.5;

        if (armStyle === "limp") {
          sh.armL.shoulder.rotation.x = -leanFwd * 0.7 + sL * 0.14;
          sh.armL.elbow.rotation.x = -0.10 - Math.max(0, -sL) * 0.14;
          sh.armR.shoulder.rotation.x = -leanFwd * 0.7 + sR * 0.14;
          sh.armR.elbow.rotation.x = -0.10 - Math.max(0, -sR) * 0.14;
        } else {
          sh.armL.shoulder.rotation.x = -0.68 + sL * 0.52;
          sh.armL.elbow.rotation.x = -0.32 - Math.max(0, -sL) * 0.48;
          sh.armR.shoulder.rotation.x = -0.68 + sR * 0.52;
          sh.armR.elbow.rotation.x = -0.32 - Math.max(0, -sR) * 0.48;
        }
      };

      if (sh.state === "camouflage") {
        // DEAD-STILL UTILITY POLE POSE: Ramrod straight, arms pressed tight to sides, completely motionless!
        sh.bodyPivot.position.y = 8.40;
        sh.bodyPivot.rotation.z = 0;
        sh.torsoPivot.rotation.x = 0.02;
        sh.torsoPivot.rotation.y = 0;
        sh.headPivot.rotation.y = 0;
        sh.legL.hip.rotation.x = 0; sh.legL.knee.rotation.x = 0.02;
        sh.legR.hip.rotation.x = 0; sh.legR.knee.rotation.x = 0.02;
        if (sh.legL.ankle) sh.legL.ankle.rotation.x = 0;
        if (sh.legR.ankle) sh.legR.ankle.rotation.x = 0;
        sh.armL.shoulder.rotation.x = 0; sh.armL.elbow.rotation.x = -0.04;
        sh.armR.shoulder.rotation.x = 0; sh.armR.elbow.rotation.x = -0.04;
      } else if (sh.state === "recoil") {
        sh.bodyPivot.position.y = 7.9 + Math.sin(ph * 2.0) * 0.20;
        sh.bodyPivot.rotation.z = Math.sin(ph * 2.5) * 0.10;
        sh.torsoPivot.rotation.x = -0.32 + Math.sin(ph * 2.8) * 0.12;
        sh.torsoPivot.rotation.y = Math.sin(ph * 3.0) * 0.18;
        sh.headPivot.rotation.y = Math.sin(ph * 4.2) * 0.35;
        sh.armL.shoulder.rotation.x = -2.10; sh.armL.elbow.rotation.x = -1.25;
        sh.armR.shoulder.rotation.x = -2.10; sh.armR.elbow.rotation.x = -1.25;
        sh.legL.hip.rotation.x = -0.22; sh.legL.knee.rotation.x = 0.25;
        sh.legR.hip.rotation.x =  0.22; sh.legR.knee.rotation.x = 0.25;
      } else if (sh.state === "victory") {
        // Towering triumph broadcast over the wreck
        sh.bodyPivot.position.y = 8.35 + Math.sin(ph * 1.5) * 0.08;
        sh.bodyPivot.rotation.z = 0;
        sh.torsoPivot.rotation.x = -0.18 + Math.sin(ph * 2.0) * 0.06;
        sh.torsoPivot.rotation.y = Math.sin(ph * 1.2) * 0.25;
        sh.headPivot.rotation.y = Math.sin(ph * 1.8) * 0.55;
        sh.legL.hip.rotation.x = 0.08; sh.legL.knee.rotation.x = 0.10;
        sh.legR.hip.rotation.x = -0.08; sh.legR.knee.rotation.x = 0.10;
        sh.armL.shoulder.rotation.x = -0.35; sh.armL.elbow.rotation.x = -0.20;
        sh.armR.shoulder.rotation.x = -0.35; sh.armR.elbow.rotation.x = -0.20;
      } else if (sh.state === "confused") {
        // Slow wary searching prowl + sweeping siren-head scan
        applyBipedGait(0.32, 0.45, 0.22, 0.14, "limp");
        sh.headPivot.rotation.y = Math.sin(ph * 1.35) * 0.72;
      } else if (sh.state === "patrol" || sh.state === "stalk") {
        applyBipedGait(0.46, 0.58, sh.state === "stalk" ? 0.28 : 0.14, 0.22, "limp");
        sh.headPivot.rotation.y = Math.sin(ph * 0.6) * 0.24;
      } else {
        // Heavy predatory loping sprint (long strides, hunched forward, reaching claws!)
        applyBipedGait(0.76, 0.92, 0.36, 0.36, "lunge");
        sh.headPivot.rotation.y = Math.sin(ph * 0.8) * 0.10;
      }
    }

    if (sh.sonicCd > 0) sh.sonicCd -= dt;
    if (dSH < 420) {
      this.anyThreatNear = (sh.state === "stalk" || sh.state === "strike" || sh.state === "confused");

      // SIGNATURE ATTACK 1 — SONIC ENGINE BLACKOUT / HEAVY TANK HULL RESONANCE (0–95m during strike):
      // Scrambles gauges, flickers/kills lights & KILLS IGNITION on unshielded vehicles — and rings armored hulls like a bell!
      if (!ap && sh.state === "strike" && dSH < 95.0 && sh.sonicCd <= 0) {
        sh.sonicCd = 11.5;
        audio.playCryptidSound("siren_sonic_blast");
        if (isP140) {
          // Even the 140A4's massive steel hull rings with anomalous acoustic resonance!
          this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.96);
          this.empTrigger = { dur: 3.4, kind: "sonic" };
          vehicle.applyExternalImpulse((Math.random() - 0.5) * 6.0, 1.4, (Math.random() - 0.5) * 6.0, (Math.random() > 0.5 ? 1 : -1) * 2.4);
          if (ui) ui.toast("📢 HULL RESONANCE! Siren Head's scream rattled your 140A4 optics & aim!", true);
        } else {
          const sShake = hasAcousticJam ? 0.52 : 1.18;
          const sDur = hasEmpShield ? 2.2 : (hasAcousticJam ? 3.2 : 6.0);
          const killsIgn = (!hasEmpShield && !hasAcousticJam);
          this.cameraShakeOut = Math.max(this.cameraShakeOut, sShake);
          this.empTrigger = { dur: sDur, kind: "sonic", killIgnition: killsIgn };
          if (killsIgn && (vehicle.engineRunning || vehicle.ignitionOn)) {
            vehicle.ignitionOn = false;
            vehicle.engineRunning = false;
            vehicle.rpm = 0;
            if (vehicle.headlights) vehicle.headlights = false;
            if (ui) ui.toast("📢 SIREN SONIC BLAST KILLED YOUR IGNITION! Crank [I] or go dark!", true);
          }
        }
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(6 * (isP140 ? 0.45 : k5Dmg)));
        if (vehicle.steerAngle !== undefined) vehicle.steerAngle += (Math.random() - 0.5) * 0.35;
      }

      // SIGNATURE ATTACK 2 — ACCURATE BODY-CONTACT SLAM / TANK HULL-RIP (< 5.8m tight physical hitbox!):
      const shCanHit = (sh.state === "strike" || sh.state === "stalk" || sh.state === "confused");
      if (!ap && shCanHit && dSH < 5.8 && altAboveGround < 5.5 && Math.abs(py - sh.gy) < 10.0 && sh.attackCd <= 0) {
        sh.attackCd = 8.0;
        audio.playCryptidSound("sirenhead"); audio.playImpact(1.0);
        const slamAng = sh.yaw + (Math.random() - 0.5) * 0.7;
        const shFling = isP140 ? 0.58 : k5Fling;
        vehicle.applyExternalImpulse(
          Math.sin(slamAng) * 32 * shFling,
          (isP140 ? 9.5 : 24.0) * shFling,
          Math.cos(slamAng) * 32 * shFling,
          (Math.random() > 0.5 ? 1 : -1) * (isP140 ? 5.8 : 8.5) * shFling
        );
        vehicle.cargoStrapped = false;
        const p = vehicle.vState.parts;
        const shDmg = isP140 ? 0.55 : k5Dmg;
        for (const id of ["radiator", "intercooler", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods"]) {
          if (p[id]) p[id].hp = Math.max(12, p[id].hp - (16 + Math.random() * 12) * shDmg);
        }
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(30 * shDmg));
        if (vehicle.damageHeadlights) vehicle.damageHeadlights(48, 0);
        particles.emitCrashBurst(px, py, pz, 1.4, "gravel", weatherSys.weather);
        if (isAuthoritative) { sh.state = "victory"; sh.victoryTimer = 3.2; sh.flankBurstTimer = 2.0; }
      }
    }

    // 2. FOREST YETI (Articulated Gorilla Gait, Goofy Ragdoll Cartwheel & Non-Fling Hood-Slam!)
    const yt = this.yeti;
    if (yt.attackCd > 0) yt.attackCd -= dt;
    if (yt.cueCd > 0) yt.cueCd -= dt;
    if (yt.state !== "ragdoll" && this.world.resolveBuildingCollision) {
      const bYt = this.world.resolveBuildingCollision(yt.gx, yt.gz, yt.gy, 1.6, 4.5);
      if (bYt.hit) { yt.gx = bYt.x; yt.gz = bYt.z; }
    }
    const dYeti = Math.hypot(yt.gx - px, yt.gz - pz);
    this.world.toLocal(yt.gx, yt.gy, yt.gz, yt.mesh.position);
    yt.mesh.visible = dYeti < 480;
    if (yt.mesh.visible) {
      if (yt.state === "ragdoll") {
        // Tumbling head-over-heels with flailing limbs!
        yt.mesh.rotation.set(yt.rRotX || 0, yt.yaw, yt.rRotZ || 0);
        const fl = Math.sin(yt.phase);
        yt.armL.shoulder.rotation.x = -2.2 + fl * 1.1; yt.armL.elbow.rotation.x = -0.6;
        yt.armR.shoulder.rotation.x = -2.2 - fl * 1.1; yt.armR.elbow.rotation.x = -0.6;
        yt.legL.hip.rotation.x = fl * 0.9; yt.legL.knee.rotation.x = 0.8;
        yt.legR.hip.rotation.x = -fl * 0.9; yt.legR.knee.rotation.x = 0.8;
        if (yt.jawPivot) yt.jawPivot.rotation.x = 0.72;
      } else {
        yt.mesh.rotation.set(0, yt.yaw, 0);
        const sL = Math.sin(yt.phase), sR = Math.sin(yt.phase + Math.PI);
        yt.bodyPivot.position.y = 1.65 + Math.abs(sL) * 0.18;
        yt.bodyPivot.rotation.x = yt.state === "chase" ? 0.28 : 0.14;
        yt.legL.hip.rotation.x = -sL * 0.68; yt.legL.knee.rotation.x = Math.max(0.12, Math.cos(yt.phase) * 0.75);
        yt.legR.hip.rotation.x = -sR * 0.68; yt.legR.knee.rotation.x = Math.max(0.12, Math.cos(yt.phase + Math.PI) * 0.75);
        yt.armL.shoulder.rotation.x = yt.state === "flee" ? -2.3 : (-0.35 + sL * 0.72);
        yt.armL.elbow.rotation.x = -0.45;
        yt.armR.shoulder.rotation.x = yt.state === "flee" ? -2.3 : (-0.35 + sR * 0.72);
        yt.armR.elbow.rotation.x = -0.45;
        if (yt.jawPivot) yt.jawPivot.rotation.x = yt.state === "chase" ? (0.35 + Math.abs(sL) * 0.35) : 0.08;
      }
    }
    if ((yt.state === "stalk" || yt.state === "chase") && dYeti < 165) {
      this.anyThreatNear = true;
      if (yt.cueCd <= 0) {
        if (yt.state === "chase") { audio.playCryptidSound("yeti"); yt.cueCd = 6.5; }
        else { audio.playStagedCue("yeti_breath", Math.max(0.28, 1 - dYeti / 165)); yt.cueCd = 5.0; }
      }
      const spookRate = (vehicle.hornActive ? 1.55 : 0) + (vehicle.lightbar ? 1.35 : 0) + (vehicle.headlights && dYeti < 45 ? 0.55 : 0);
      if (spookRate > 0) sendCounter("yeti", spookRate * dt);
      // SIGNATURE NON-FLING HOOD-SLAM: Crushes hood, shatters headlights & rocks suspension downward!
      if (!ap && yt.state === "chase" && dYeti < 7.6 && altAboveGround < 5.0 && yt.attackCd <= 0) {
        yt.attackCd = 4.8;
        audio.playImpact(0.95); audio.playCryptidSound("yeti");
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.95);
        vehicle.applyExternalImpulse(Math.sin(yt.yaw) * 11 * k5Fling, -4.0, Math.cos(yt.yaw) * 11 * k5Fling, (Math.random() - 0.5) * 4.5 * k5Fling);
        vehicle.cargoStrapped = false;
        const p = vehicle.vState.parts;
        for (const id of ["radiator", "intercooler", "shockFL", "shockFR"]) {
          if (p[id]) p[id].hp = Math.max(12, p[id].hp - (12 + Math.random() * 10) * k5Dmg);
        }
        if (vehicle.damageHeadlights) vehicle.damageHeadlights(60, 0);
        particles.emitCrashBurst(px, py + 0.8, pz, 1.0, "gravel", weatherSys.weather);
      }
    }

    // 3. ABOMINABLE SNOWMAN (Articulated Cryo-Beast, Goofy Ragdoll Cartwheel & Deep-Freeze Stall!)
    const sn = this.snowman;
    if (sn.attackCd > 0) sn.attackCd -= dt;
    if (sn.cueCd > 0) sn.cueCd -= dt;
    if (sn.state !== "ragdoll" && this.world.resolveBuildingCollision) {
      const bSn = this.world.resolveBuildingCollision(sn.gx, sn.gz, sn.gy, 1.6, 4.5);
      if (bSn.hit) { sn.gx = bSn.x; sn.gz = bSn.z; }
    }
    const dSnow = Math.hypot(sn.gx - px, sn.gz - pz);
    this.world.toLocal(sn.gx, sn.gy, sn.gz, sn.mesh.position);
    sn.mesh.visible = dSnow < 480 && (sn.gy > 130 || weatherSys.weather === "snow" || sn.state === "ragdoll");
    if (sn.mesh.visible) {
      if (sn.state === "ragdoll") {
        sn.mesh.rotation.set(sn.rRotX || 0, sn.yaw, sn.rRotZ || 0);
        const fl = Math.sin(sn.phase);
        sn.armL.shoulder.rotation.x = -2.2 + fl * 1.1; sn.armL.elbow.rotation.x = -0.6;
        sn.armR.shoulder.rotation.x = -2.2 - fl * 1.1; sn.armR.elbow.rotation.x = -0.6;
        sn.legL.hip.rotation.x = fl * 0.9; sn.legL.knee.rotation.x = 0.8;
        sn.legR.hip.rotation.x = -fl * 0.9; sn.legR.knee.rotation.x = 0.8;
        if (sn.jawPivot) sn.jawPivot.rotation.x = 0.72;
      } else {
        sn.mesh.rotation.set(0, sn.yaw, 0);
        const sL = Math.sin(sn.phase), sR = Math.sin(sn.phase + Math.PI);
        sn.bodyPivot.position.y = 1.85 + Math.abs(sL) * 0.20;
        sn.bodyPivot.rotation.x = sn.state === "chase" ? 0.24 : 0.10;
        sn.legL.hip.rotation.x = -sL * 0.62; sn.legL.knee.rotation.x = Math.max(0.10, Math.cos(sn.phase) * 0.68);
        sn.legR.hip.rotation.x = -sR * 0.62; sn.legR.knee.rotation.x = Math.max(0.10, Math.cos(sn.phase + Math.PI) * 0.68);
        sn.armL.shoulder.rotation.x = -0.28 + sL * 0.65; sn.armL.elbow.rotation.x = -0.40;
        sn.armR.shoulder.rotation.x = -0.28 + sR * 0.65; sn.armR.elbow.rotation.x = -0.40;
        if (sn.jawPivot) sn.jawPivot.rotation.x = sn.state === "chase" ? (0.38 + Math.abs(sL) * 0.34) : 0.08;
      }
    }
    if ((sn.state === "stalk" || sn.state === "chase") && dSnow < 175) {
      this.anyThreatNear = true;
      this.iceAuraStrength = Math.max(0.26, Math.min(0.92, 1.0 - dSnow / 175));
      if (Math.random() < 0.32) particles.emitFrostOrSand(px, py + 0.5, pz, true, 3);
      if (sn.cueCd <= 0) {
        if (sn.state === "chase") { audio.playCryptidSound("snowman"); sn.cueCd = 7.0; }
        else { audio.playStagedCue("frost_chime", Math.max(0.32, 1 - dSnow / 175)); sn.cueCd = 4.8; }
      }
      const eng = KK.ENGINES[vehicle.vState.engineId] || KK.ENGINES.umz_24;
      const revHigh = vehicle.engineRunning && (vehicle.rpm > eng.redlineRpm * 0.72 || vehicle.egtTemp > 510);
      const heatRate = (revHigh ? 1.15 : 0) + (vehicle.backfireTimer > 0 ? 4.5 : 0);
      if (heatRate > 0) sendCounter("snowman", heatRate * dt);
      // SIGNATURE NON-FLING DEEP-FREEZE STALL: Flash-freezes coolant & stalls unheated engines!
      if (!ap && sn.state === "chase" && dSnow < 8.2 && altAboveGround < 5.0 && sn.attackCd <= 0) {
        sn.attackCd = 5.0;
        audio.playImpact(0.85); audio.playCryptidSound("snowman");
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.85);
        vehicle.applyExternalImpulse(Math.sin(sn.yaw) * 10 * k5Fling, 2.2 * k5Fling, Math.cos(sn.yaw) * 10 * k5Fling, (Math.random() - 0.5) * 4.5 * k5Fling);
        vehicle.coolantTemp = Math.max(24, (vehicle.coolantTemp || 82) - 34);
        if (!revHigh && !isP140 && (vehicle.engineRunning || vehicle.ignitionOn)) {
          vehicle.ignitionOn = false;
          vehicle.engineRunning = false;
          vehicle.rpm = 0;
          this.empTrigger = this.empTrigger || { dur: 2.0, kind: "frost", killIgnition: true };
          if (ui) ui.toast("❄ ABOMINABLE CRYO-FREEZE! Engine froze solid — crank [I] & REV HIGH to thaw!", true);
        }
        particles.emitFrostOrSand(px, py + 1, pz, true, 18);
      }
    }

    // 4. ANIMATED 15x SANDWYRM (Terrain-Conforming Spline, Visible Burrow Dive, Sinkhole Pull & Breach Maul!)
    const swm = this.sandworm;
    if (swm.attackCd > 0) swm.attackCd -= dt;
    if (swm.cueCd > 0) swm.cueCd -= dt;
    const dWorm = Math.hypot(swm.gx - px, swm.gz - pz);
    this.sandwormDist = dWorm;
    this.sandwormActive = (swm.state === "tremor" || swm.state === "stalk" || swm.state === "erupt" || swm.state === "confused");

    // Record breadcrumb trail as the head moves so the 16 segments snake naturally along terrain dunes!
    if (swm.trail && swm.trail.length > 0) {
      const headPt = swm.trail[0];
      if (Math.hypot(swm.gx - headPt.x, swm.gz - headPt.z) >= 14.5) {
        swm.trail.unshift({ x: swm.gx, y: swm.gy, z: swm.gz, yaw: swm.yaw });
        if (swm.trail.length > 26) swm.trail.pop();
      }
    }

    // Surface traveling sand-crest wake (visible while cruising/tremoring/searching underground!)
    const showWake = (swm.state === "patrol" || swm.state === "tremor" || swm.state === "confused" || swm.state === "flee") && dWorm < 620;
    if (swm.wakeMesh) {
      swm.wakeMesh.visible = showWake;
      if (showWake) {
        this.world.toLocal(swm.gx, swm.gy - 0.6, swm.gz, swm.wakeMesh.position);
        swm.wakeMesh.rotation.y = swm.yaw;
        const pulse = 1.0 + Math.sin(swm.phase * 1.8) * 0.12;
        swm.wakeMesh.scale.set(pulse, 0.85 + Math.sin(swm.phase * 2.4) * 0.18, pulse);
        if (dWorm < 440 && Math.random() < (swm.state === "patrol" ? 0.22 : 0.45)) {
          particles.emitFrostOrSand(swm.gx + (Math.random() - 0.5) * 10, swm.gy + 0.8, swm.gz + (Math.random() - 0.5) * 10, false, 3);
        }
      }
    }

    let splineMode = "hidden";
    if (swm.state === "burrow") {
      // FIXED: Visible 3.6-second nose-first burrowing dive into the dunes w/ massive sand plume!
      this.anyThreatNear = false;
      swm.mesh.visible = dWorm < 680;
      splineMode = "burrow";
      const frac = Math.max(0, Math.min(1, 1.0 - ((swm.burrowTimer || 0) / 3.6)));
      const groundH = this.world.getTerrainInfo(swm.gx, swm.gz, false).height;
      const diveY = frac < 0.22
        ? (16.0 + Math.sin((frac / 0.22) * Math.PI * 0.5) * 14.0)
        : (30.0 - ((frac - 0.22) / 0.78) * 66.0);
      this.world.toLocal(swm.gx, groundH + diveY, swm.gz, swm.mesh.position);
      swm.mesh.rotation.set(-0.35 + frac * 1.72, swm.yaw + Math.sin(frac * 14.0) * 0.30, 0);
      this.cameraShakeOut = Math.max(this.cameraShakeOut, Math.max(0, 1 - dWorm / 280) * 0.58 * (1 - frac));
      if (Math.random() < 0.90) {
        particles.emitFrostOrSand(swm.gx + (Math.random() - 0.5) * 16, groundH + 2.5, swm.gz + (Math.random() - 0.5) * 16, false, 9);
      }
    } else if ((swm.state === "tremor" || swm.state === "confused") && dWorm < 360) {
      this.anyThreatNear = true; swm.mesh.visible = false;
      const prox = Math.max(0, 1.0 - dWorm / 360);
      this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * (swm.state === "confused" ? 0.22 : 0.30));
      if (swm.cueCd <= 0) {
        audio.playStagedCue("sand_tremor", 0.32 + prox * 0.55);
        swm.cueCd = swm.state === "confused" ? 3.1 : 2.3;
      }
    } else if (swm.state === "erupt") {
      this.anyThreatNear = true; swm.mesh.visible = dWorm < 780;
      splineMode = "erupt";
      const tNorm = Math.max(0, Math.min(1, 1.0 - (swm.eruptTimer / 4.4)));
      const archH = Math.sin(tNorm * Math.PI) * 76.0;
      const groundH = this.world.getTerrainInfo(swm.gx, swm.gz, false).height;
      this.world.toLocal(swm.gx, groundH + archH - 16.0, swm.gz, swm.mesh.position);
      swm.mesh.rotation.set(-Math.PI * 0.44 + tNorm * Math.PI * 0.88, swm.yaw, 0);
      this.cameraShakeOut = Math.max(this.cameraShakeOut, Math.max(0, 1 - dWorm / 280) * 0.95);
      if (Math.random() < 0.80) particles.emitFrostOrSand(swm.gx, groundH + 2.0, swm.gz, false, 7);

      // SIGNATURE BREACH MAULING (Low violent heave + lateral sand-drag roll + undercarriage damage — no cartoon orbit-yeet!)
      if (!ap && dWorm < 28.0 && altAboveGround < 8.5 && swm.attackCd <= 0) {
        swm.attackCd = 8.0;
        audio.playCryptidSound("sandworm"); audio.playImpact(1.0);
        const dragAng = swm.yaw + (Math.random() - 0.5) * 1.1;
        vehicle.applyExternalImpulse(
          Math.sin(dragAng) * 21.0 * k5Fling,
          11.5 * k5Fling,
          Math.cos(dragAng) * 21.0 * k5Fling,
          (Math.random() > 0.5 ? 1 : -1) * 9.5 * k5Fling
        );
        vehicle.cargoStrapped = false;
        const p = vehicle.vState.parts;
        for (const id of ["driveshaft", "shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "radiator", "gearboxGears"]) {
          if (p[id]) p[id].hp = Math.max(8, p[id].hp - (20 + Math.random() * 18) * k5Dmg);
        }
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(38 * k5Dmg));
        if (vehicle.damageHeadlights) vehicle.damageHeadlights(55, 0);
        if (vehicle._damageTire) vehicle._damageTire(Math.floor(Math.random() * vehicle.wheels.length), 100, "sandwyrm");
        particles.emitFrostOrSand(px, py + 1.0, pz, false, 24);
      }
    } else if (swm.state === "stalk" && dWorm < 520) {
      this.anyThreatNear = true; swm.mesh.visible = true;
      splineMode = "stalk";
      this.world.toLocal(swm.gx, swm.gy - 7.5, swm.gz, swm.mesh.position);
      swm.mesh.rotation.set(0, 0, 0); // Individual segments oriented in world space along spline trail!
      const prox = Math.max(0, 1.0 - dWorm / 380);
      this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * 0.62);
      if (swm.cueCd <= 0) { audio.playStagedCue("sand_tremor", 0.55 + prox * 0.45); swm.cueCd = 1.6; }
      if (Math.random() < 0.72) particles.emitFrostOrSand(swm.gx, swm.gy + 2.0, swm.gz, false, 6);

      // SIGNATURE SINKHOLE VORTEX PULL: Actively drags vehicle inward toward the worm's crater while bogging wheels!
      if (!ap && dWorm < 75 && altAboveGround < 3.0) {
        const pullStrength = Math.min(0.88, (1 - dWorm / 75) * 0.92);
        this.quicksandDrag = Math.max(this.quicksandDrag, pullStrength);
        if (dWorm > 8.0 && vehicle.vel) {
          const toWx = (swm.gx - px) / dWorm, toWz = (swm.gz - pz) / dWorm;
          const pullAccel = 7.5 * pullStrength * dt * k5Fling;
          vehicle.vel.x += toWx * pullAccel;
          vehicle.vel.z += toWz * pullAccel;
        }
      }
    } else {
      swm.mesh.visible = false;
    }

    if (swm.mesh.visible) {
      if (splineMode === "stalk" && swm.trail && swm.trail.length >= 2) {
        // Terrain-conforming world-space spline along the dune surface!
        const flinchAmp = (swm.flinchTimer || 0) > 0 ? 5.5 : 0;
        for (let i = 0; i < swm.segments.length; i++) {
          const seg = swm.segments[i];
          const tIdx = Math.min(swm.trail.length - 1, i);
          const pt = swm.trail[tIdx];
          const prev = swm.trail[Math.max(0, tIdx - 1)];
          const segYaw = (i === 0) ? swm.yaw : Math.atan2(prev.x - pt.x, prev.z - pt.z);
          const sway = Math.sin(swm.phase - i * 0.55) * (3.2 + i * 0.22 + flinchAmp);
          const wx = pt.x + Math.cos(segYaw) * sway;
          const wz = pt.z - Math.sin(segYaw) * sway;
          const groundY = this.world.getTerrainInfo(wx, wz, false).height;
          const wy = groundY - 5.5 + Math.cos(swm.phase * 0.9 - i * 0.45) * 2.8;
          seg.position.set(wx - swm.gx, wy - (swm.gy - 7.5), wz - swm.gz);
          seg.rotation.set(0, segYaw, Math.sin(swm.phase * 0.6 - i * 0.35) * 0.20);
        }
      } else {
        // Arching breach / nose-dive burrowing curve in local head frame
        const flinchAmp = (swm.flinchTimer || 0) > 0 ? 4.5 : 0;
        for (let i = 0; i < swm.segments.length; i++) {
          const seg = swm.segments[i];
          const archDrop = (splineMode === "erupt" || splineMode === "burrow") ? (-i * i * 0.42) : 0;
          seg.position.set(
            Math.sin(swm.phase - i * 0.52) * (3.8 + i * 0.24 + flinchAmp),
            Math.cos(swm.phase * 0.85 - i * 0.45) * 3.0 + archDrop,
            -i * 17.2
          );
          seg.rotation.set(splineMode === "erupt" ? (i * 0.045) : 0, 0, Math.sin(swm.phase * 0.6 - i * 0.35) * 0.18);
        }
      }
      const jawOpen = (swm.state === "erupt" || swm.state === "burrow")
        ? (-0.48 + Math.sin(swm.phase * 2.4) * 0.34)
        : (-0.16 + Math.sin(swm.phase * 1.6) * 0.22);
      for (const flap of swm.jawFlaps) flap.rotation.x = jawOpen;
    }

    // 5. VOLCANIC T-REX (Jaw Chomp Yeet + Tail Whip + Real Internal Mechanical Damage!)
    const rx = this.trex;
    if (rx.attackCd > 0) rx.attackCd -= dt;
    if (rx.cueCd > 0) rx.cueCd -= dt;
    const dRex = Math.hypot(rx.gx - px, rx.gz - pz);
    // Exact forward Jaw & rear Tail world hitboxes matching the 3D T-Rex mesh!
    const jawX = rx.gx + Math.sin(rx.yaw) * 5.2, jawZ = rx.gz + Math.cos(rx.yaw) * 5.2;
    const tailX = rx.gx - Math.sin(rx.yaw) * 7.0, tailZ = rx.gz - Math.cos(rx.yaw) * 7.0;
    const dJaw = Math.hypot(jawX - px, jawZ - pz);
    const dTail = Math.hypot(tailX - px, tailZ - pz);

    if (this.world.resolveBuildingCollision) {
      const bRx = this.world.resolveBuildingCollision(rx.gx, rx.gz, rx.gy, 3.2, 8.0);
      if (bRx.hit) { rx.gx = bRx.x; rx.gz = bRx.z; }
    }
    this.world.toLocal(rx.gx, rx.gy, rx.gz, rx.mesh.position);
    rx.mesh.rotation.y = rx.yaw; rx.mesh.visible = dRex < 480;
    if (rx.mesh.visible) {
      const sw = Math.sin(rx.phase) * 0.62;
      rx.legL.rotation.x = sw; rx.legR.rotation.x = -sw;
      rx.tailPivot.rotation.y = Math.sin(rx.phase * 0.8) * 0.22;
      if (rx.tailSegs) {
        for (let ti = 1; ti < rx.tailSegs.length; ti++) {
          rx.tailSegs[ti].rotation.y = Math.sin(rx.phase * 0.8 - ti * 0.5) * 0.14;
        }
      }
      rx.jawPivot.rotation.x = (rx.state === "chase" || rx.state === "flare" || dJaw < 14) ? (0.42 + Math.abs(Math.sin(rx.phase * 1.5)) * 0.48) : 0.10;
    }

    if (dRex < 240 && (rx.state === "stalk" || rx.state === "chase" || rx.state === "prowl")) {
      if (rx.state === "stalk" || rx.state === "chase") {
        this.anyThreatNear = true;
        const prox = Math.max(0, 1 - dRex / 240);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * 0.42);
        if (rx.cueCd <= 0) {
          if (rx.state === "chase" && Math.random() < 0.40) { audio.playCryptidSound("trex"); rx.cueCd = 3.8; }
          else { audio.playStagedCue("trex_stomp", 0.40 + prox * 0.60); rx.cueCd = rx.state === "chase" ? 0.58 : 1.25; }
        }
        // Only send remote freeze counter from non-host clients (prevents 2x double-counting on host!)
        if (!isAuthoritative && vehicle.speedKmh < 2.2 && dRex > 14.0) {
          sendCounter("trex", dt * 0.9);
        }
      }

      // ATTACK 1 — JAW CHOMP & MASSIVE FLING (Triggers in chase/stalk OR if you ram straight into it!)
      const inBiteRange = (dJaw < 12.2 || dRex < 16.5);
      const canBite = (rx.state === "chase" || rx.state === "stalk" || (rx.state === "prowl" && vehicle.speedKmh > 4.0));
      if (canBite && inBiteRange && altAboveGround < 6.5 && rx.attackCd <= 0) {
        rx.attackCd = 5.5;
        if (isAuthoritative) rx.state = "chase";
        audio.playCryptidSound("trex"); audio.playImpact(1.0);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.05);

        const flingAng = rx.yaw + (Math.random() - 0.5) * 0.9;
        vehicle.applyExternalImpulse(Math.sin(flingAng) * 38 * k5Fling, 34.0 * k5Fling, Math.cos(flingAng) * 38 * k5Fling, (Math.random() - 0.5) * 9.5 * k5Fling);
        vehicle.cargoStrapped = false;

        // Crushing Tyrannosaur bite internal mechanical damage!
        const p = vehicle.vState.parts;
        for (const id of ["radiator", "intercooler", "pistons", "headGasket", "shockFL", "shockFR", "tieRods"]) {
          if (p[id]) p[id].hp = Math.max(10, p[id].hp - (18 + Math.random() * 14) * k5Dmg);
        }
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - 38);
        if (vehicle.damageHeadlights) vehicle.damageHeadlights(65, 0);
        if (vehicle._damageTire && Math.random() < 0.65) {
          vehicle._damageTire(Math.floor(Math.random() * vehicle.wheels.length), 100, "trex");
        }
        particles.emitCrashBurst(px, py, pz, 1.4, "rock", weatherSys.weather);
      }
      // ATTACK 2 — SWEEPING TAIL WHIP (If you try to skirt behind its tail!)
      else if (canBite && dTail < 7.8 && altAboveGround < 6.5 && rx.attackCd <= 0) {
        rx.attackCd = 5.0;
        if (isAuthoritative) rx.state = "chase";
        audio.playCryptidSound("trex"); audio.playImpact(0.95);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.85);

        const sideAng = rx.yaw + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
        vehicle.applyExternalImpulse(Math.sin(sideAng) * 32, 22.0, Math.cos(sideAng) * 32, (Math.random() - 0.5) * 10.5);
        const p = vehicle.vState.parts;
        for (const id of ["shockRL", "shockRR", "driveshaft", "antiRollBar"]) {
          if (p[id]) p[id].hp = Math.max(12, p[id].hp - (16 + Math.random() * 12));
        }
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - 26);
        particles.emitCrashBurst(px, py, pz, 1.2, "rock", weatherSys.weather);
      }
    }

    // 5B. NEUTRAL BRACHIOSAURUS HERD (Peaceful grazers — ONLY kick you away if you ram into them!)
    if (this.brachios) {
      for (const br of this.brachios) {
        br.phase += dt * 1.1;
        if (br.kickCd > 0) br.kickCd = Math.max(0, br.kickCd - dt);
        const toHomeX = br.homeX - br.gx, toHomeZ = br.homeZ - br.gz;
        if (Math.hypot(toHomeX, toHomeZ) > 130) {
          const hYaw = Math.atan2(toHomeX, toHomeZ);
          let diff = hYaw - br.yaw;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          br.yaw += diff * Math.min(1, dt * 0.6);
        } else {
          br.yaw += Math.sin(br.phase * 0.25) * dt * 0.14;
        }
        br.gx += Math.sin(br.yaw) * 2.4 * dt;
        br.gz += Math.cos(br.yaw) * 2.4 * dt;
        if (this.world.resolveBuildingCollision) {
          const bBr = this.world.resolveBuildingCollision(br.gx, br.gz, br.gy, 3.8 * (br.scale || 1), 12.0);
          if (bBr.hit) { br.gx = bBr.x; br.gz = bBr.z; br.yaw += 0.8 * dt; }
        }
        const tBr = this.world.getTerrainInfo(br.gx, br.gz, false);
        br.gy = tBr ? tBr.height : br.gy;
        this.world.toLocal(br.gx, br.gy, br.gz, br.mesh.position);
        br.mesh.rotation.y = br.yaw;
        const dBr = Math.hypot(br.gx - px, br.gz - pz);
        br.mesh.visible = dBr < 540;
        if (br.mesh.visible) {
          br.neckPivot.rotation.x = Math.sin(br.phase * 0.45) * 0.10;
          if (br.neckSegs) {
            for (let ni = 1; ni < br.neckSegs.length; ni++) {
              br.neckSegs[ni].rotation.z = Math.sin(br.phase * 0.45 - ni * 0.35) * 0.04;
            }
          }
          br.tailPivot.rotation.y = Math.sin(br.phase * 0.65) * 0.12;
          if (br.tailSegs) {
            for (let ti = 1; ti < br.tailSegs.length; ti++) {
              br.tailSegs[ti].rotation.y = Math.sin(br.phase * 0.65 - ti * 0.45) * 0.11;
            }
          }
          for (let li = 0; li < br.legs.length; li++) {
            br.legs[li].rotation.x = Math.sin(br.phase + (li % 2 === 0 ? 0 : Math.PI)) * 0.18;
          }
        }
        const hitRad = 5.4 * br.scale;
        if (dBr < hitRad && Math.abs(br.gy - py) < 9.0 && br.kickCd <= 0) {
          br.kickCd = 2.6;
          const pushX = (px - br.gx) / Math.max(0.5, dBr);
          const pushZ = (pz - br.gz) / Math.max(0.5, dBr);
          vehicle.applyExternalImpulse(pushX * 26.0, 11.5, pushZ * 26.0, (Math.random() - 0.5) * 5.0);
          if (audio) audio.playImpact(0.95);
          vehicle.emit("toast", "🦕 BRACHIOSAURUS KICKED YOU AWAY! Don't ram the gentle giants!");
        }
      }
    }

    // 6. GODZILLA ARTICULATED KAIJU ANIMATIONS, 7-SEG TAIL WHIP, NUCLEAR PULSE & THERMAL ATOMIC BREATH!
    const gz = this.godzilla;
    if (gz.cueCd > 0) gz.cueCd -= dt;
    if (gz.stompCd > 0) gz.stompCd -= dt;
    if (gz.attackCd > 0) gz.attackCd -= dt;
    if (gz.empCd > 0) gz.empCd -= dt;
    if (gz.flashTimer > 0) gz.flashTimer -= dt;
    if (this.world.resolveBuildingCollision) {
      const bGz = this.world.resolveBuildingCollision(gz.gx, gz.gz, gz.gy, 5.5, 32.0);
      if (bGz.hit) { gz.gx = bGz.x; gz.gz = bGz.z; }
    }
    const dGz = Math.hypot(gz.gx - px, gz.gz - pz);
    this.world.toLocal(gz.gx, gz.gy, gz.gz, gz.mesh.position);
    gz.mesh.rotation.y = gz.yaw;
    // Permanent ridge titan: visible from 1650m on the ground / 2400m from aircraft!
    gz.mesh.visible = dGz < (ap ? 2400 : 1650);

    if (gz.mesh.visible) {
      const ph = gz.phase;
      const isBeamChg  = (gz.state === "beam_charge");
      const isBeamFire = (gz.state === "beam_fire");
      const isCharging = (gz.state === "charge");
      const isResting  = (gz.state === "resting");
      const isStalking = (gz.state === "stalk_afar");
      const isTailWind = (gz.state === "tail_windup");
      const isTailWhip = (gz.state === "tail_whip");
      const isPulse    = (gz.state === "nuclear_pulse");
      const isBraced   = (isBeamChg || isBeamFire || isTailWind || isTailWhip || isPulse);

      // Articulated Titan Legs (Hip -> Knee -> Ankle!)
      if (isBraced) {
        gz.legL.hip.rotation.x = -0.18; gz.legL.knee.rotation.x = 0.28; gz.legL.ankle.rotation.x = -0.10;
        gz.legR.hip.rotation.x =  0.16; gz.legR.knee.rotation.x = 0.22; gz.legR.ankle.rotation.x = -0.14;
      } else {
        const sL = Math.sin(ph), sR = Math.sin(ph + Math.PI);
        const cL = Math.cos(ph), cR = Math.cos(ph + Math.PI);
        const amp = isCharging ? 0.44 : 0.30;
        gz.legL.hip.rotation.x = -sL * amp;
        gz.legL.knee.rotation.x = Math.max(0.08, cL * amp * 1.15);
        gz.legL.ankle.rotation.x = -gz.legL.hip.rotation.x * 0.45 - gz.legL.knee.rotation.x * 0.45;
        gz.legR.hip.rotation.x = -sR * amp;
        gz.legR.knee.rotation.x = Math.max(0.08, cR * amp * 1.15);
        gz.legR.ankle.rotation.x = -gz.legR.hip.rotation.x * 0.45 - gz.legR.knee.rotation.x * 0.45;
      }

      // Heavy Kaiju Weight & Torso Pitch
      gz.bodyPivot.position.y = (isResting ? 13.8 : 14.8) - (isBraced ? 0.55 : Math.abs(Math.sin(ph)) * 0.72);
      gz.bodyPivot.rotation.z = isBraced ? 0 : Math.sin(ph) * 0.045;
      gz.bodyPivot.rotation.x = isBeamFire ? -0.18 : (isPulse ? -0.12 : (isTailWind ? 0.18 : (isCharging ? 0.14 : 0.04)));

      // Articulated 3-Segment Neck & Head Crane (rears back to charge/roar, thrusts forward to fire!)
      if (gz.neckPivot && gz.neckSegs) {
        const neckPitch = isBeamFire ? 0.26 : (isBeamChg || isPulse ? -0.18 : (isCharging ? 0.16 : 0.04));
        gz.neckPivot.rotation.x = neckPitch;
        for (let ni = 0; ni < gz.neckSegs.length; ni++) {
          gz.neckSegs[ni].rotation.y = isBeamFire ? 0 : Math.sin(ph * 0.7 - ni * 0.3) * 0.05;
        }
      }

      // Flexible 7-Segment Articulated Tail (Smooth S-wave march + coiled whip crack!)
      if (isTailWind) {
        const wProg = 1.0 - (gz.tailWindup || 0) / 0.72;
        gz.tailPivot.rotation.y = -0.75 * wProg;
        if (gz.tailSegs) {
          for (let ti = 1; ti < gz.tailSegs.length; ti++) gz.tailSegs[ti].rotation.y = -0.24 * wProg;
        }
      } else if (isTailWhip) {
        const wFrac = 1.0 - (gz.tailWhipTimer || 0) / 1.15;
        gz.tailPivot.rotation.y = -0.75 + wFrac * 1.75;
        if (gz.tailSegs) {
          for (let ti = 1; ti < gz.tailSegs.length; ti++) {
            const lag = Math.max(0, Math.min(1, wFrac * 1.35 - ti * 0.07));
            gz.tailSegs[ti].rotation.y = -0.24 + lag * 0.58;
          }
        }
      } else {
        gz.tailPivot.rotation.y = Math.sin(ph * 0.75) * (isResting ? 0.14 : 0.28);
        if (gz.tailSegs) {
          for (let ti = 1; ti < gz.tailSegs.length; ti++) {
            gz.tailSegs[ti].rotation.y = Math.sin(ph * 0.75 - ti * 0.48) * (isResting ? 0.08 : 0.18);
          }
        }
      }

      // Articulated Arms (Shoulder + Elbow)
      const armSw = Math.sin(ph) * 0.22;
      gz.armL.shoulder.rotation.x = isBeamFire || isPulse ? -0.75 : (isTailWind ? -0.45 : (-0.18 + armSw));
      gz.armL.elbow.rotation.x    = isBeamFire || isPulse ? -0.45 : -0.62;
      gz.armR.shoulder.rotation.x = isBeamFire || isPulse ? -0.75 : (isTailWind ? -0.45 : (-0.18 - armSw));
      gz.armR.elbow.rotation.x    = isBeamFire || isPulse ? -0.45 : -0.62;

      gz.jawPivot.rotation.x = isBeamFire ? 0.96
        : (isPulse ? 0.88
        : (isBeamChg ? (0.42 + (1.0 - gz.beamTimer / 2.1) * 0.48)
        : ((isCharging || isTailWhip || gz.flashTimer > 0) ? (0.46 + Math.sin(ph * 2.2) * 0.20) : 0.10)));
      if (gz.matThroat) {
        gz.matThroat.opacity = isBeamFire || isPulse ? 0.98
          : (isBeamChg ? (0.25 + (1.0 - gz.beamTimer / 2.1) * 0.70) : (gz.flashTimer > 0 ? 0.75 : 0.10));
      }

      // Sequential Tail-to-Neck Jagged Dorsal Plate Illumination + Dynamic Cyan PointLight!
      const nFins = gz.dorsalFins.length;
      const chgProgress = isBeamChg ? Math.max(0, Math.min(1, 1.0 - (gz.beamTimer / 2.1))) : 0;
      for (let f = 0; f < nFins; f++) {
        const finFrac = f / Math.max(1, nFins - 1);
        let inten = isResting ? 0.06 : 0.30;
        if (isBeamFire || isPulse) inten = 5.4 + Math.sin(performance.now() * 0.032 + f) * 1.2;
        else if (isBeamChg) inten = finFrac <= chgProgress ? 4.6 : 0.35;
        else if (gz.flashTimer > 0) inten = 4.0;
        else if (isTailWind || isTailWhip) inten = 2.4;
        else if (isCharging) inten = 1.65 + Math.sin(performance.now() * 0.012 - f * 0.4) * 0.8;
        else if (isStalking) inten = 0.65 + Math.sin(performance.now() * 0.004 - f * 0.25) * 0.28;
        gz.dorsalFins[f].emissiveIntensity = inten;
      }
      if (gz.dorsalLight) {
        gz.dorsalLight.intensity = (isBeamFire || isPulse) ? 7.5
          : (isBeamChg ? (1.2 + chgProgress * 5.0)
          : (isCharging ? 1.8 : 0.45));
      }

      // Expanding Nuclear Pulse Shockwave Ring visual!
      if (gz.pulseRing && gz.pulseRingMat) {
        if (isPulse) {
          const pFrac = Math.max(0, Math.min(1, 1.0 - (gz.pulseTimer / 1.65)));
          gz.pulseRing.visible = true;
          this.world.toLocal(gz.gx, gz.gy + 6.0, gz.gz, gz.pulseRing.position);
          const rad = 6.0 + pFrac * 52.0;
          gz.pulseRing.scale.set(rad, rad, rad * 0.35);
          gz.pulseRingMat.opacity = Math.max(0, (1.0 - pFrac) * 0.85);
        } else {
          gz.pulseRing.visible = false;
        }
      }

      if (isBeamFire) {
        gz.beamGroup.visible = true;
        gz.beamImpact.visible = true;
        if (!this._tmpMouthWorld) this._tmpMouthWorld = new THREE.Vector3();
        if (!this._tmpBeamTgt) this._tmpBeamTgt = new THREE.Vector3();
        const mouthWorld = this._tmpMouthWorld;
        gz.beamGroup.getWorldPosition(mouthWorld);
        const tgtLocal = this.world.toLocal(gz.beamTargetX, gz.beamTargetY, gz.beamTargetZ, this._tmpBeamTgt);
        const beamLen = Math.max(18, Math.min(780, mouthWorld.distanceTo(tgtLocal)));
        gz.beamGroup.lookAt(tgtLocal);
        const flicker = 0.90 + Math.random() * 0.28;
        gz.beamCore.scale.set(flicker, flicker, beamLen);
        gz.beamHalo.scale.set(flicker * 1.12, flicker * 1.12, beamLen);
        gz.beamImpact.position.copy(tgtLocal);
        gz.beamImpact.scale.setScalar(0.85 + Math.random() * 0.45);
        if (Math.random() < 0.80) particles.emitFrostOrSand(gz.beamTargetX, gz.beamTargetY + 1.0, gz.beamTargetZ, true, 6);

        if (ap) {
          const mGx = mouthWorld.x + this.world.originX, mGy = mouthWorld.y, mGz = mouthWorld.z + this.world.originZ;
          const bdx = gz.beamTargetX - mGx, bdy = gz.beamTargetY - mGy, bdz = gz.beamTargetZ - mGz;
          const bLen2 = bdx * bdx + bdy * bdy + bdz * bdz || 1;
          const tProj = Math.max(0, Math.min(1.15, ((px - mGx) * bdx + (py - mGy) * bdy + (pz - mGz) * bdz) / bLen2));
          const cpx = mGx + bdx * tProj, cpy = mGy + bdy * tProj, cpz = mGz + bdz * tProj;
          const dBeam3D = Math.hypot(px - cpx, py - cpy, pz - cpz);
          if (dBeam3D < 32.0 && gz.empCd <= 0) {
            gz.empCd = 1.15;
            this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.35);
            this.empTrigger = { dur: 4.2, kind: "radiation" };
            ap.hp = Math.max(0, (ap.hp || 100) - 24);
            ap.throttle = Math.max(0.22, (ap.throttle || 0.6) - 0.35);
            ap.rollRate = (ap.rollRate || 0) + (Math.random() > 0.5 ? 1 : -1) * 2.4;
            ap.pitchRate = (ap.pitchRate || 0) + (Math.random() - 0.4) * 1.4;
            if (particles) particles.emitCrashBurst(px, py, pz, 1.8, "rock", weatherSys ? weatherSys.weather : "clear");
            if (audio) audio.playImpact(0.95);
            if (ui) ui.toast(`☢ GODZILLA ATOMIC BREATH HIT! Airframe ${Math.round(ap.hp)}% — Evade & pop flares [B]!`, true);
            if (ap.hp <= 0) this.planeCrashReason = "GODZILLA ATOMIC BREATH";
          }
        } else {
          // SIGNATURE THERMAL MELTDOWN ATOMIC BREATH (Superheats coolant/EGT + Radiation EMP — grounded push!)
          const dBeamToPlayer = Math.hypot(gz.beamTargetX - px, gz.beamTargetZ - pz);
          if (dBeamToPlayer < 24.0 && gz.empCd <= 0) {
            gz.empCd = 1.25;
            this.cameraShakeOut = Math.max(this.cameraShakeOut, hasEmpShield ? 0.55 : 1.25);
            if (!isP140) this.empTrigger = { dur: hasEmpShield ? 1.8 : 8.5, kind: "radiation" };
            const empScale = hasEmpShield ? 0.25 : 1.0;
            const bAng = Math.atan2(px - gz.gx, pz - gz.gz);
            vehicle.applyExternalImpulse(Math.sin(bAng) * 12 * k5Fling, 2.2 * k5Fling, Math.cos(bAng) * 12 * k5Fling, (Math.random() - 0.5) * 2.2 * k5Fling);
            vehicle.coolantTemp = Math.min(134, (vehicle.coolantTemp || 85) + 28 * empScale);
            vehicle.egtTemp = Math.min(980, (vehicle.egtTemp || 350) + 210 * empScale);
            vehicle.vState.health.body = Math.max(6, vehicle.vState.health.body - Math.round(18 * k5Dmg));
            const p = vehicle.vState.parts;
            for (const id of ["sparkPlugs", "fuelInjectors", "radiator", "intercooler"]) {
              if (p[id]) p[id].hp = Math.max(10, p[id].hp - (9 + Math.random() * 6) * empScale);
            }
          }
        }
      } else {
        gz.beamGroup.visible = false;
        gz.beamImpact.visible = false;
      }
    } else {
      gz.beamGroup.visible = false;
      gz.beamImpact.visible = false;
      if (gz.pulseRing) gz.pulseRing.visible = false;
      if (gz.dorsalLight) gz.dorsalLight.intensity = 0;
    }

    // STRIDE-SYNCED SEISMIC FOOTSTEPS (Shakes the ground & rattles the camera on EVERY footfall up to 740m!)
    const gzWalking = (gz.state === "patrol" || gz.state === "stalk_afar" || gz.state === "charge" || gz.state === "resting");
    const stepHalf = Math.floor(gz.phase / Math.PI);
    if (gz._lastStepHalf === undefined) gz._lastStepHalf = stepHalf;
    if (gzWalking && stepHalf !== gz._lastStepHalf) {
      gz._lastStepHalf = stepHalf;
      if (dGz < (ap ? 850 : 740)) {
        const sProx = Math.pow(Math.max(0, 1.0 - dGz / (ap ? 850 : 740)), 1.15);
        audio.playStagedCue("godzilla_stomp", Math.min(1.0, 0.35 + sProx * 0.72));
        if (!ap) this.cameraShakeOut = Math.max(this.cameraShakeOut, Math.max(0.14, sProx * 0.92));
        particles.emitFrostOrSand(gz.gx, gz.gy + 1.0, gz.gz, true, 9);
      }
    }

    if (dGz < (ap ? 780 : 540) && gz.state !== "resting") {
      this.anyThreatNear = (gz.state === "charge" || gz.state === "beam_charge" || gz.state === "beam_fire" || gz.state === "tail_windup" || gz.state === "tail_whip" || gz.state === "nuclear_pulse");
      const prox = Math.max(0, 1.0 - dGz / (ap ? 780 : 540));
      if (gz.cueCd <= 0 && dGz < (ap ? 660 : 460)) {
        if (gz.state === "charge" || gz.state === "stalk_afar" || gz.adaptedToMil || ap) {
          audio.playCryptidSound("godzilla");
          gz.cueCd = gz.state === "stalk_afar" ? 16.5 : 11.5;
          if (ap && dGz < 145 && (py - gz.gy) < 120) {
            this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.92);
            ap.rollRate = (ap.rollRate || 0) + (Math.random() > 0.5 ? 1 : -1) * 1.9;
            if (ui) ui.toast("☢ KAIJU ROAR SHOCKWAVE! Severe turbulence near Godzilla!", true);
          }
        } else {
          audio.playStagedCue("godzilla_hum", 0.35 + prox * 0.5);
          gz.cueCd = 9.5;
        }
      }
      if (ap && gz.state === "beam_charge" && gz._airWarnCd !== true) {
        gz._airWarnCd = true;
        if (ui) ui.toast("⚠ KAIJU ATOMIC BEAM LOCKED ON AIRCRAFT! Pull high-G evasive turn!", true);
      } else if (gz.state !== "beam_charge") {
        gz._airWarnCd = false;
      }

      // LOW-ALTITUDE KAIJU WING-SWAT (Fly <58m above Godzilla within 68m -> swat!)
      if (ap && dGz < 68.0 && (py - gz.gy) < 58.0 && gz.attackCd <= 0) {
        gz.attackCd = 4.5;
        gz.tailWhipTimer = 1.0;
        audio.playCryptidSound("godzilla"); audio.playImpact(1.0);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.45);
        ap.hp = Math.max(0, (ap.hp || 100) - 36);
        const sAng = Math.atan2(px - gz.gx, pz - gz.gz);
        ap.vx = (ap.vx || 0) + Math.sin(sAng) * 34;
        ap.vy = (ap.vy || 0) + 18;
        ap.vz = (ap.vz || 0) + Math.cos(sAng) * 34;
        ap.rollRate = (ap.rollRate || 0) + (Math.random() > 0.5 ? 1 : -1) * 3.8;
        if (particles) particles.emitCrashBurst(px, py, pz, 2.2, "rock", weatherSys ? weatherSys.weather : "clear");
        if (ui) ui.toast(`🦖 GODZILLA SWATTED YOUR AIRCRAFT! Hull ${Math.round(ap.hp)}% — Pull UP!`, true);
        if (ap.hp <= 0) this.planeCrashReason = "GODZILLA KAIJU SWAT";
      }

      const kaijuFling = isP140 ? 0.55 : (hasKontakt5 ? 0.65 : 1.0);

      // SIGNATURE CLOSE-RANGE NUCLEAR PULSE (< 52m during nuclear_pulse):
      // Radial ground shockwave that stalls unshielded engines, spikes heat & skids you horizontally across snow!
      if (!ap && gz.state === "nuclear_pulse" && !gz.pulseHitDone && (gz.pulseTimer || 0) < 1.15 && dGz < 52.0 && altAboveGround < 16.0) {
        gz.pulseHitDone = true;
        audio.playImpact(1.0);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.35);
        const empScale = hasEmpShield ? 0.25 : 1.0;
        if (!isP140) {
          this.empTrigger = { dur: hasEmpShield ? 1.8 : 7.0, kind: "radiation", killIgnition: !hasEmpShield };
          if (!hasEmpShield && (vehicle.engineRunning || vehicle.ignitionOn)) {
            vehicle.ignitionOn = false;
            vehicle.engineRunning = false;
            vehicle.rpm = 0;
          }
        }
        const outAng = Math.atan2(px - gz.gx, pz - gz.gz);
        // Heavy grounded horizontal skid-push (NOT a cartoon sky-launch!)
        vehicle.applyExternalImpulse(
          Math.sin(outAng) * 32.0 * kaijuFling,
          4.5 * kaijuFling,
          Math.cos(outAng) * 32.0 * kaijuFling,
          (Math.random() - 0.5) * 4.5 * kaijuFling
        );
        vehicle.coolantTemp = Math.min(132, (vehicle.coolantTemp || 85) + 24 * empScale);
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(24 * k5Dmg));
        if (ui) ui.toast("☢ GODZILLA NUCLEAR PULSE! Engine stalled & thermal spike!", true);
        particles.emitFrostOrSand(px, py + 1.5, pz, true, 28);
      }

      // SIGNATURE COILED TAIL SWEEP (24m–58m): Heavy grounded lateral broadside smash (low vertical lift, huge roll!)
      if (!ap && gz.state === "tail_whip" && !gz.tailHitDone && (gz.tailWhipTimer || 0) < 0.78 && dGz < 58.0 && altAboveGround < 14.0) {
        gz.tailHitDone = true;
        audio.playImpact(1.0);
        this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.15);
        const outAng = Math.atan2(px - gz.gx, pz - gz.gz);
        const sweepAng = outAng + 0.85;
        vehicle.applyExternalImpulse(
          Math.sin(sweepAng) * 34.0 * kaijuFling,
          7.5 * kaijuFling,
          Math.cos(sweepAng) * 34.0 * kaijuFling,
          (Math.random() > 0.5 ? 1 : -1) * 9.5 * kaijuFling
        );
        vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(32 * k5Dmg));
        const p = vehicle.vState.parts;
        for (const id of ["shockFL", "shockFR", "shockRL", "shockRR", "tieRods", "driveshaft"]) {
          if (p[id]) p[id].hp = Math.max(8, p[id].hp - (18 + Math.random() * 14) * k5Dmg);
        }
        particles.emitFrostOrSand(px, py + 1.5, pz, true, 24);
      }
    }

    // 7. MOROZ-WRAITH VISUALS, HEADLIGHT-REACTIVE AMBUSH, NUMBERS-STATION WHISPERS & CRYO-STALL!
    const mw = this.moroz;
    if (mw && mw.mesh) {
      if (mw.attackCd > 0) mw.attackCd -= dt;
      if (mw.shriekCd > 0) mw.shriekCd -= dt;
      if (mw.whisperCd > 0) mw.whisperCd -= dt;
      const dMw = Math.hypot(px - mw.gx, pz - mw.gz);
      if (this.world.resolveBuildingCollision) {
        const bMwL = this.world.resolveBuildingCollision(mw.gx, mw.gz, mw.gy, 1.35, 4.2);
        if (bMwL.hit) { mw.gx = bMwL.x; mw.gz = bMwL.z; }
      }
      mw.mesh.visible = (dMw < (mw.state === "ragdoll" ? 1400 : 620));

      let litByBeams = false;
      if (!ap && !onFoot && vehicle && vehicle.headlights && dMw < 92 && dMw > 1.5) {
        this._mwFwd.set(0, 0, 1).applyQuaternion(vehicle.quat);
        const dirX = (mw.gx - px) / dMw, dirZ = (mw.gz - pz) / dMw;
        const dot = this._mwFwd.x * dirX + this._mwFwd.z * dirZ;
        if (dot > 0.84) litByBeams = true;
      }
      mw.inHeadlights = litByBeams;

      if (mw.mesh.visible) {
        this.world.toLocal(mw.gx, mw.gy, mw.gz, mw.mesh.position);
        mw.mesh.rotation.y = mw.yaw;
        const ph = mw.phase;
        if (mw.mistRing) mw.mistRing.rotation.z += dt * 2.4;
        mw.bodyPivot.rotation.set(0, 0, 0);

        if (mw.state === "ragdoll") {
          // Wild noodle-limb flailing cartwheel ragdoll!
          mw.bodyPivot.position.y = 1.4;
          mw.bodyPivot.rotation.set(mw.rRotX || 0, 0, mw.rRotZ || 0);
          mw.torsoPivot.rotation.x = Math.sin(ph * 1.3) * 0.65;
          mw.headPivot.rotation.x = Math.cos(ph * 1.9) * 0.8;
          mw.headPivot.rotation.y = Math.sin(ph * 2.1) * 0.9;
          mw.armL.shoulder.rotation.x = Math.sin(ph * 1.7) * 2.4;
          mw.armR.shoulder.rotation.x = -Math.cos(ph * 1.8) * 2.4;
          mw.armL.elbow.rotation.x = Math.sin(ph * 2.3) * 1.2;
          mw.armR.elbow.rotation.x = Math.cos(ph * 2.3) * 1.2;
          mw.legL.hip.rotation.x = Math.cos(ph * 1.6) * 1.9;
          mw.legR.hip.rotation.x = -Math.sin(ph * 1.6) * 1.9;
          mw.legL.knee.rotation.x = Math.abs(Math.sin(ph * 2.0)) * 1.4;
          mw.legR.knee.rotation.x = Math.abs(Math.cos(ph * 2.0)) * 1.4;
          mw.jawOpen = 0.7 + Math.sin(ph * 3.0) * 0.3;
        } else if (mw.state === "sprint" || mw.state === "circle") {
          mw.bodyPivot.position.y = 1.25 + Math.abs(Math.sin(ph)) * 0.28;
          mw.torsoPivot.rotation.x = 1.18 + Math.sin(ph) * 0.16;
          mw.headPivot.rotation.x = -0.82;
          mw.headPivot.rotation.y = Math.sin(ph * 1.4) * 0.25;
          mw.armL.shoulder.rotation.x = -1.55 + Math.sin(ph) * 0.95;
          mw.armR.shoulder.rotation.x = -1.55 - Math.sin(ph) * 0.95;
          mw.armL.elbow.rotation.x = -0.45; mw.armR.elbow.rotation.x = -0.45;
          mw.legL.hip.rotation.x = -Math.sin(ph) * 0.85;
          mw.legR.hip.rotation.x =  Math.sin(ph) * 0.85;
          mw.legL.knee.rotation.x = 0.65; mw.legR.knee.rotation.x = 0.65;
          mw.jawOpen = 0.85;
        } else if (mw.state === "recoil") {
          mw.bodyPivot.position.y = 2.15 + Math.sin(ph * 2.2) * 0.08;
          mw.torsoPivot.rotation.x = -0.22;
          mw.headPivot.rotation.x = 0.12;
          mw.headPivot.rotation.y = Math.sin(ph * 4.5) * 0.42;
          mw.armL.shoulder.rotation.x = -2.25; mw.armL.elbow.rotation.x = -1.15;
          mw.armR.shoulder.rotation.x = -2.05; mw.armR.elbow.rotation.x = -1.15;
          mw.legL.hip.rotation.x = 0.22; mw.legR.hip.rotation.x = -0.22;
          mw.jawOpen = 1.0;
        } else {
          mw.bodyPivot.position.y = 2.25 + Math.abs(Math.sin(ph)) * 0.14;
          mw.torsoPivot.rotation.x = 0.26 + Math.sin(ph * 0.5) * 0.06;
          mw.headPivot.rotation.x = -0.15;
          mw.headPivot.rotation.y = Math.sin(ph * 0.9) * 0.36;
          mw.armL.shoulder.rotation.x =  Math.sin(ph) * 0.45 - 0.18;
          mw.armR.shoulder.rotation.x = -Math.sin(ph) * 0.45 - 0.18;
          mw.armL.elbow.rotation.x = -0.35; mw.armR.elbow.rotation.x = -0.35;
          mw.legL.hip.rotation.x = -Math.sin(ph) * 0.52;
          mw.legR.hip.rotation.x =  Math.sin(ph) * 0.52;
          mw.legL.knee.rotation.x = Math.max(0, Math.sin(ph)) * 0.45;
          mw.legR.knee.rotation.x = Math.max(0, -Math.sin(ph)) * 0.45;
          mw.jawOpen = (mw.state === "stalk") ? 0.35 : 0.08;
        }
        if (mw.jawLow) mw.jawLow.rotation.x = mw.jawOpen * 0.72;
        if (mw.jawL)   mw.jawL.rotation.y = -mw.jawOpen * 0.58;
        if (mw.jawR)   mw.jawR.rotation.y =  mw.jawOpen * 0.58;
      }

      if (dMw < 180 && mw.state !== "flee" && mw.state !== "ragdoll") {
        this.anyThreatNear = true;
        if (mw.whisperCd <= 0 && dMw < 140) {
          mw.whisperCd = 7.5 + Math.random() * 4.0;
          if (audio) audio.playCryptidSound("moroz_whisper");
        }
        if (!ap && dMw < 54) {
          const chill = 1.0 - dMw / 54;
          this.iceAuraStrength = Math.max(this.iceAuraStrength, chill * 0.92);
          if (vehicle && typeof vehicle.coolantTemp === "number") {
            vehicle.coolantTemp = Math.max(-28, vehicle.coolantTemp - chill * 14.0 * dt);
          }
        }
        if (!ap && mw.state === "sprint" && dMw < 28.0 && mw.shriekCd <= 0 && !litByBeams) {
          mw.shriekCd = 13.0;
          mw.circleTimer = 3.2; mw.circleDir = (Math.random() > 0.5 ? 1 : -1);
          if (audio) audio.playCryptidSound("moroz_shriek");
          this.cameraShakeOut = Math.max(this.cameraShakeOut, 0.95);
          if (onFoot) {
            hitPlayerOnFoot(18, Math.atan2(px - mw.gx, pz - mw.gz), 4.5, 4.5, "❄️ MOROZ-WRAITH CRYO-SHRIEK! It's circling you in the snow!", "MOROZ-WRAITH", true);
          } else if (!hasEmpShield && !isP140) {
            this.empTrigger = { dur: 4.5, kind: "frost", killIgnition: true };
            if (vehicle.engineRunning || vehicle.ignitionOn) {
              vehicle.ignitionOn = false;
              vehicle.engineRunning = false;
              vehicle.rpm = 0;
            }
            if (ui) ui.toast("❄️ MOROZ-WRAITH CRYO-SHRIEK FROZE YOUR IGNITION! It's circling for another ambush!", true);
          } else if (ui) {
            ui.toast("❄️ MOROZ-WRAITH SHRIEK! Keep headlights on it or open fire!", true);
          }
          particles.emitFrostOrSand(px, py + 1.2, pz, true, 22);
        }
        if (!ap && (mw.state === "sprint" || mw.state === "stalk") && dMw < 5.6 && altAboveGround < 5.0 && mw.attackCd <= 0) {
          mw.attackCd = 4.5;
          // Immediately bound back out and circle for another ambush instead of camping!
          mw.circleTimer = 4.0 + Math.random() * 1.8;
          mw.circleDir = (Math.random() > 0.5 ? 1 : -1);
          if (audio) { audio.playCryptidSound("moroz_shriek"); audio.playImpact(0.95); }
          this.cameraShakeOut = Math.max(this.cameraShakeOut, 1.05);
          if (onFoot) {
            hitPlayerOnFoot(46, mw.yaw, 9.5, 7.5, "❄️ MOROZ-WRAITH SLASHED YOU! Shoot it or scramble back to your rig!", "MOROZ-WRAITH", false);
          } else {
            vehicle.applyExternalImpulse(Math.sin(mw.yaw) * 18 * k5Fling, 5.5 * k5Fling, Math.cos(mw.yaw) * 18 * k5Fling, (Math.random() - 0.5) * 6.5 * k5Fling);
            vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - Math.round(28 * k5Dmg));
            if (vehicle.damageHeadlights) vehicle.damageHeadlights(36, 0);
            hitWreckedCab(42, "MOROZ-WRAITH (CAB BREACH)");
            if (ui) ui.toast("❄️ MOROZ-WRAITH TORE INTO YOUR CHASSIS & BOUNDED BACK INTO THE SNOW!", true);
          }
          particles.emitFrostOrSand(px, py + 1.0, pz, true, 24);
        }
      }
    }

    // 8. UNIFIED ON-FOOT CRYPTID MAULING (When player exits vehicle, ALL cryptids actually hunt & hurt the player!)
    if (onFoot && pf) {
      for (let i = 0; i < this.allList.length; i++) {
        const c = this.allList[i];
        if (!c || c.kind === "moroz") continue;
        if (c.state === "dormant" || c.state === "flee" || c.state === "ragdoll" || c.state === "resting" || c.state === "submerged") continue;
        const dc = Math.hypot(c.gx - px, c.gz - pz);
        const reach = c.kind === "godzilla" ? 18.0 : (c.kind === "sandworm" ? 14.0 : (c.kind === "trex" ? 8.5 : 6.2));
        if (dc < reach && altAboveGround < 6.0 && (c.attackCd || 0) <= 0) {
          c.attackCd = 3.2;
          const outAng = Math.atan2(px - c.gx, pz - c.gz);
          const dmg = c.kind === "godzilla" ? 95 : (c.kind === "trex" || c.kind === "sandworm" ? 62 : (c.kind === "sirenhead" ? 52 : 38));
          const label = String(c.kind).toUpperCase();
          if (audio) { audio.playCryptidSound(c.kind); audio.playImpact(0.95); }
          hitPlayerOnFoot(dmg, outAng, 10.5, 8.0, `⚠️ ${label} MAULED YOU!`, label, c.kind === "godzilla");
          particles.emitCrashBurst(px, py + 1.0, pz, 0.9, "gravel", weatherSys.weather);
        }
      }
    }
  }
};
