// ============================================================================
// js/core/player_health_and_bounty.js — Player Health/Armor, Respawn, Vehicle Gun Hits, Bounties & Armory Heists
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  // Unified vehicle hull HP damage helper (prevents scattered direct vs.health.body / bogus vs.health.chassis writes)
  applyVehicleBodyDamage(amount, minFloor = 0, targetVehicle = null) {
    const veh = targetVehicle || this.vehicle;
    if (!veh || !veh.vState || !veh.vState.health) return 0;
    const hlth = veh.vState.health;
    const prev = (typeof hlth.body === "number") ? hlth.body : 100;
    const next = Math.max(minFloor, prev - Math.max(0, Number(amount) || 0));
    hlth.body = next;
    return prev - next;
  },

  // v18.3 GUNFIRE DAMAGE TO TIRES, HEADLIGHTS, GLASS & TANK TRACKS (unified wrapper)
  applyGunfireHitToLocalVehicle(hx, hy, hz, caliber = 14) {
    if (!this.vehicle || !this.vehicle.vState) return;
    const d = Math.hypot(hx - this.vehicle.pos.x, hz - this.vehicle.pos.z);
    const hitRad = (this.vehicle.spec.bodyLen || 4.6) * 0.62 + (caliber >= 35 ? 3.2 : 0.8);
    if (d > hitRad) return;
    if (caliber >= 12.7 && this._applyIncomingOrdnanceDamage) {
      const shellKind = caliber >= 35 ? "auto40" : (caliber >= 28 ? "auto30" : (caliber >= 20 ? "auto23" : "mg"));
      this._applyIncomingOrdnanceDamage(hx, hy, hz, shellKind, caliber, false, undefined, undefined, undefined, null, { selfDirect: true });
      return;
    }
    const vs = this.vehicle.vState;
    const hlth = vs.health;
    const dmg = caliber >= 100 ? 65 : (caliber >= 30 ? 32 : 16);
    this.applyVehicleBodyDamage(dmg * 0.35, 5);
    hlth.glass = Math.max(0, (hlth.glass !== undefined ? hlth.glass : 100) - dmg * 1.1);
    if (Math.random() < 0.55) {
      if (Math.random() < 0.5) hlth.headlightL = 0; else hlth.headlightR = 0;
    }
    if (this.vehicle.spec.isTracked) {
      if (Math.random() < 0.5) hlth.trackL = Math.max(0, (hlth.trackL !== undefined ? hlth.trackL : 100) - dmg * 1.3);
      else hlth.trackR = Math.max(0, (hlth.trackR !== undefined ? hlth.trackR : 100) - dmg * 1.3);
      if (hlth.trackL < 15 || hlth.trackR < 15) this.ui.toast("💥 TANK TRACK SNAPPED BY GUNFIRE! Repair with [X] Field Repair!", true);
    } else if (vs.blownTires && vs.blownTires.length > 0 && Math.random() < 0.65) {
      const wi = Math.floor(Math.random() * vs.blownTires.length);
      vs.blownTires[wi] = true;
      this.ui.toast("💥 TIRE SHOT OUT! Swap spare or Field Repair [X]!", true);
    }
    if (this.audio) this.audio.playImpact(0.75);
  },

  // ==========================================================================
  // v19.9 SELF & ENEMY GUN DAMAGE TO LOCAL VEHICLE (Tires, Glass, Engine, Body)
  // ==========================================================================
  _raycastLocalVehicle(ox, oy, oz, rx, ry, rz, maxDist = 260) {
    if (!this.vehicle || !this.vehicle.spec) return null;
    const v = this.vehicle, sp = v.spec;
    const invQ = this._tmpQ1.copy(v.quat).invert();
    const relO = new THREE.Vector3(ox - v.pos.x, oy - v.pos.y, oz - v.pos.z).applyQuaternion(invQ);
    const relD = new THREE.Vector3(rx, ry, rz).applyQuaternion(invQ).normalize();

    // 1. Check individual tires/wheels first so players can snipe out tires!
    if (!sp.isTracked && Array.isArray(sp.wheels)) {
      let bestW = null;
      const wRad = (sp.wheelRadius || 0.42) + 0.14;
      for (let wi = 0; wi < sp.wheels.length; wi++) {
        const w = sp.wheels[wi];
        const wy = (v.wheels && v.wheels[wi] ? v.wheels[wi].visualOffsetY : w.y);
        const vx = w.x - relO.x, vy = wy - relO.y, vz = w.z - relO.z;
        const proj = vx * relD.x + vy * relD.y + vz * relD.z;
        if (proj < 0.35 || proj > maxDist) continue;
        const perp2 = (vx - relD.x * proj) ** 2 + (vy - relD.y * proj) ** 2 + (vz - relD.z * proj) ** 2;
        if (perp2 < wRad * wRad && (!bestW || proj < bestW.t)) {
          const lxW = relO.x + relD.x * proj, lyW = relO.y + relD.y * proj, lzW = relO.z + relD.z * proj;
          const nxW = w.x < 0 ? -1 : 1;
          bestW = { t: proj, part: "wheel", wheelIdx: wi, lx: lxW, ly: lyW, lz: lzW, nx: nxW, ny: 0, nz: 0 };
        }
      }
      if (bestW) return bestW;
    }

    // 2. OBB slab raycast against chassis hull (with exact face normal tracking for directional armor)
    const hw = (sp.bodyWidth || 2.0) * 0.52;
    const hh = (sp.bodyHeight || 1.7) * 0.58;
    const hl = (sp.bodyLen || 4.4) * 0.52;
    const minY = -0.15, maxY = hh * 2.0 + 0.15;
    let tMin = 0.35, tMax = maxDist;
    let hitNx = 0, hitNy = 0, hitNz = 1;
    const checkAxis = (o, d, bMin, bMax, ax, ay, az) => {
      if (Math.abs(d) < 1e-6) return (o >= bMin && o <= bMax);
      let t1 = (bMin - o) / d, t2 = (bMax - o) / d;
      let nSign = -1;
      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; nSign = 1; }
      if (t1 > tMin) {
        tMin = t1;
        hitNx = ax * nSign; hitNy = ay * nSign; hitNz = az * nSign;
      }
      tMax = Math.min(tMax, t2);
      return tMin <= tMax;
    };
    if (!checkAxis(relO.x, relD.x, -hw, hw, 1, 0, 0)) return null;
    if (!checkAxis(relO.y, relD.y, minY, maxY, 0, 1, 0)) return null;
    if (!checkAxis(relO.z, relD.z, -hl, hl, 0, 0, 1)) return null;
    if (tMin < 0.35 || tMin > maxDist) return null;

    const lx = relO.x + relD.x * tMin;
    const ly = relO.y + relD.y * tMin;
    const lz = relO.z + relD.z * tMin;
    let part = "body";
    if (ly > hh * 1.15 && Math.abs(lz) < hl * 0.65) part = "glass";
    else if (lz > hl * 0.72 && ly < hh * 1.15 && Math.abs(lx) > hw * 0.45) part = (lx < 0 ? "headlightR" : "headlightL");
    else if (sp.rearEngine ? (lz < -hl * 0.35) : (lz > hl * 0.35)) part = "engine";
    return { t: tMin, part, wheelIdx: -1, lx, ly, lz, nx: hitNx, ny: hitNy, nz: hitNz };
  },

  _applyGunHitToLocalVehicle(hx, hy, hz, rx, ry, rz, dmg = 30, calMm = 7.62, hitMeta = null, sourceLabel = "gunfire") {
    if (!this.vehicle || !this.vehicle.vState) return { tag: "HIT", crit: false, ricochet: false };
    const v = this.vehicle, vs = v.vState, sp = v.spec;
    // Delegate heavy MGs & autocannons (>= 12.7mm) to the unified War Thunder armor/penetration/spall solver!
    if (calMm >= 12.7 && this._applyIncomingOrdnanceDamage) {
      const shellKind = calMm >= 35 ? "auto40" : (calMm >= 28 ? "auto30" : (calMm >= 20 ? "auto23" : "mg"));
      const oxS = hx - (rx || 0) * 18, oyS = hy - (ry || 0) * 18, ozS = hz - (rz || 0) * 18;
      const hitInfo = {
        selfDirect: true,
        hitPeerId: this.network ? this.network.peerId : null,
        part: "hull",
        lx: hitMeta ? hitMeta.lx : undefined,
        ly: hitMeta ? hitMeta.ly : undefined,
        lz: hitMeta ? hitMeta.lz : undefined,
        nx: hitMeta ? hitMeta.nx : undefined,
        ny: hitMeta ? hitMeta.ny : undefined,
        nz: hitMeta ? hitMeta.nz : undefined
      };
      this._applyIncomingOrdnanceDamage(hx, hy, hz, shellKind, calMm, false, oxS, oyS, ozS, null, hitInfo);
      return { tag: `${Math.round(calMm)}mm PEN`, crit: true, ricochet: false };
    }

    // v20.0 TRUE ARMOR ENGINE INTEGRATION via KK.getVehicleCaps
    const caps = KK.getVehicleCaps ? KK.getVehicleCaps(sp) : {};
    const is140 = !!(caps.isSuperHeavy || sp.isSchreckensfurst || sp.id === "pzkpfw_140a4");
    const isMbt = !!(caps.isTank && !sp.isShilka);
    const isApc = !!(caps.isApc || (caps.isArmored && !isMbt));

    if (is140 && calMm < 45) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • 140A4 ARMOR", crit: false, ricochet: true };
    }
    if (isMbt && calMm < 20) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.30, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.30);
      return { tag: "RICOCHET • TANK ARMOR", crit: false, ricochet: true };
    }
    if (isApc && calMm < 12.7) {
      if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.28, "rock", this.weather ? this.weather.weather : "clear");
      if (this.audio && this.audio.playImpact) this.audio.playImpact(0.28);
      return { tag: "RICOCHET • APC ARMOR", crit: false, ricochet: true };
    }

    const hasK5 = (sp.id === "t72" && !!(vs.upgrades && vs.upgrades.t72Kontakt5));
    const mult = is140 ? 0.08 : (isMbt ? (hasK5 ? 0.20 : 0.36) : (isApc ? (calMm < 35 ? 0.24 : 0.65) : 1.0));
    const part = (hitMeta && hitMeta.part) ? hitMeta.part : "body";
    if (this.particles) this.particles.emitCrashBurst(hx, hy, hz, 0.48, "rock", this.weather ? this.weather.weather : "clear");
    if (this.audio && this.audio.playImpact) this.audio.playImpact(Math.min(0.85, 0.30 + calMm * 0.025));

    let tag = is140 ? "140A4 COMPOSITE HELD (-3%)" : (isMbt ? `TANK ARMOR -${Math.round(dmg * 0.30 * mult)}` : `CAR BODY -${Math.round(dmg * 0.30 * mult)}`);
    let crit = false;
    const hitLabels = [];

    // 3D LOCATIONAL BALLISTIC PENETRATION + SPALL CONE (damages ONLY the actual parts near the impact & inward spall!)
    const invQ = v.quat.clone().invert();
    const locHit = new THREE.Vector3(hx - v.pos.x, hy - v.pos.y, hz - v.pos.z).applyQuaternion(invQ);
    const locDir = new THREE.Vector3(rx || 0, (typeof ry === "number" ? ry : 0), rz || 0);
    if (locDir.lengthSq() > 0.0001) locDir.normalize().applyQuaternion(invQ);
    else locDir.set(0, 0, -Math.sign(locHit.z || 1));

    const penDepth = calMm >= 100 ? 1.35 : (calMm >= 14 ? 0.85 : 0.48);
    const spallR   = calMm >= 100 ? 1.65 : (calMm >= 14 ? 1.05 : 0.68);
    const spallCenter = locHit.clone().addScaledVector(locDir, penDepth * 0.55);
    const halfL = (sp.bodyLen || 4.2) * 0.5;
    const isRearEng = !!sp.rearEngine;
    const baseDmg = dmg * 0.34 * mult;
    this.applyVehicleBodyDamage(baseDmg * 0.85, is140 ? 50 : 5);

    if (part === "wheel" && hitMeta && hitMeta.wheelIdx >= 0 && !sp.isTracked && !isApc) {
      if (!vs.blownTires) vs.blownTires = sp.wheels.map(() => false);
      if (!vs.blownTires[hitMeta.wheelIdx]) {
        vs.blownTires[hitMeta.wheelIdx] = true;
        if (vs.tiresHP) vs.tiresHP[hitMeta.wheelIdx] = 0;
        if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
        const wLbl = (sp.wheels[hitMeta.wheelIdx] && sp.wheels[hitMeta.wheelIdx].id) || "TIRE";
        this.ui.toast(`🛞 ${wLbl} TIRE SHOT OUT (${sourceLabel})!`, true);
        if (this.onFoot && this.progression) this.progression.unlock("self_sabotage");
        hitLabels.push(`${wLbl} TIRE`); crit = true;
      }
    } else if (part === "glass" && !is140 && !isMbt) {
      vs.health.glass = Math.max(0, (vs.health.glass !== undefined ? vs.health.glass : 100) - dmg * 0.75 * mult);
      hitLabels.push("GLASS"); crit = true;
      // Small-arms rounds punching through civilian windshield can nick the driver!
      if (!this.onFoot && !isApc && this.damageLocalPlayer && Math.random() < 0.45) {
        this.damageLocalPlayer(Math.max(3, Math.round(dmg * 0.30)), sourceLabel, null, false, null, true);
      }
    } else if ((part === "headlightL" || part === "headlightR") && !is140 && !isMbt) {
      vs.health[part] = Math.max(0, (vs.health[part] !== undefined ? vs.health[part] : 100) - dmg * 1.4 * mult);
      hitLabels.push("HEADLIGHT"); crit = true;
    }

    // Distance from a 3D component (cx, cy, cz) to the entry-to-spall penetration segment
    const spallFalloff = (cx, cy, cz, extraR = 0) => {
      const rEff = spallR + extraR;
      const d1 = Math.hypot(cx - locHit.x, cy - locHit.y, cz - locHit.z);
      const d2 = Math.hypot(cx - spallCenter.x, cy - spallCenter.y, cz - spallCenter.z);
      const dMin = Math.min(d1, d2);
      return dMin < rEff ? (1.0 - dMin / rEff) : 0;
    };

    if (!is140 && vs.parts) {
      const frontAxleZ = (sp.wheels && sp.wheels[0]) ? sp.wheels[0].z : (halfL * 0.60);
      const engZ = isRearEng ? (-halfL * 0.54) : (halfL * 0.54);
      const radZ = halfL * 0.86;
      const gbxZ = isRearEng ? -0.45 : 0.22;
      const fuelZ = isRearEng ? (halfL * 0.52) : (-halfL * 0.62);

      // 1. Wheels, Shocks & Brakes at exact wheel coordinates
      const shockKeys = ["shockFL", "shockFR", "shockRL", "shockRR"];
      if (sp.wheels) {
        for (let wi = 0; wi < Math.min(4, sp.wheels.length); wi++) {
          const w = sp.wheels[wi];
          const fW = spallFalloff(w.x, w.y + 0.15, w.z, 0.18);
          if (fW > 0.05) {
            const sk = shockKeys[wi];
            if (vs.parts[sk]) {
              vs.parts[sk].hp = Math.max(5, vs.parts[sk].hp - baseDmg * 1.15 * fW);
              if (fW > 0.35) hitLabels.push(sk.toUpperCase());
            }
            if (vs.parts.brakeSystem) vs.parts.brakeSystem.hp = Math.max(5, vs.parts.brakeSystem.hp - baseDmg * 0.85 * fW);
            if (!sp.isTracked && !isApc && vs.tiresHP && vs.tiresHP[wi] !== undefined && fW > 0.32) {
              vs.tiresHP[wi] = Math.max(0, vs.tiresHP[wi] - baseDmg * 1.45 * fW);
              if (vs.tiresHP[wi] <= 0 && vs.blownTires && !vs.blownTires[wi]) {
                vs.blownTires[wi] = true;
                if (this.audio && this.audio.playTirePop) this.audio.playTirePop();
                hitLabels.push(`${w.id || "TIRE"} BLOWN`); crit = true;
              }
            }
          }
        }
      }

      // 2. Internal Mechanical Assemblies in true 3D local positions
      const modules = [
        { k: "radiator",        lbl: "RADIATOR",    x: 0, y: 0.62, z: radZ,   w: 1.15 },
        { k: "intercooler",     lbl: "INTERCOOLER", x: 0, y: 0.44, z: radZ,   w: 0.95 },
        { k: "waterPump",       lbl: "WATER PUMP",  x: 0, y: 0.60, z: radZ - 0.25, w: 0.85 },
        { k: "tieRods",         lbl: "STEERING",    x: 0, y: 0.34, z: frontAxleZ,   w: 1.05 },
        { k: "pistons",         lbl: "ENGINE",      x: 0, y: 0.68, z: engZ,   w: 0.95 },
        { k: "crankshaft",      lbl: "CRANK",       x: 0, y: 0.48, z: engZ,   w: 0.75 },
        { k: "sparkPlugs",      lbl: "IGNITION",    x: 0, y: 0.82, z: engZ,   w: 1.00 },
        { k: "exhaustManifold", lbl: "TURBO/EXH",   x: 0.28, y: 0.62, z: engZ - 0.15, w: 0.90 },
        { k: "clutchPack",      lbl: "CLUTCH",      x: 0, y: 0.42, z: gbxZ + 0.18, w: 1.05 },
        { k: "gearboxGears",    lbl: "GEARBOX",     x: 0, y: 0.42, z: gbxZ,   w: 0.95 },
        { k: "transferCase",    lbl: "4WD CASE",    x: 0, y: 0.38, z: gbxZ - 0.28, w: 0.90 },
        { k: "driveshaft",      lbl: "DRIVESHAFT",  x: 0, y: 0.32, z: -0.35,  w: 0.95 }
      ];
      for (let mi = 0; mi < modules.length; mi++) {
        const mod = modules[mi];
        if (!vs.parts[mod.k]) continue;
        const fM = spallFalloff(mod.x, mod.y, mod.z, 0.12);
        if (fM > 0.05) {
          vs.parts[mod.k].hp = Math.max(0, vs.parts[mod.k].hp - baseDmg * mod.w * fM);
          if (fM > 0.28 && hitLabels.length < 3) { hitLabels.push(mod.lbl); crit = true; }
        }
      }

      // 3. Fuel Tank puncture (rear underbody on front-engine cars!)
      const fFuel = spallFalloff(0, 0.44, fuelZ, 0.18);
      if (fFuel > 0.25 && vs.fuel > 0) {
        vs.fuel = Math.max(0, vs.fuel - (3.5 + calMm * 0.22) * fFuel);
        if (hitLabels.length < 3) hitLabels.push("FUEL LEAK");
        crit = true;
      }
    }

    if (hitLabels.length > 0) {
      tag = hitLabels.slice(0, 2).join(" + ") + " SPALL!";
    }
    if (v.applyExternalImpulse) {
      const imp = Math.min(2.4, (0.35 + calMm * 0.08) * (is140 ? 0.08 : (isMbt ? 0.14 : 1.0)));
      const yImp = is140 ? 0.01 : (isMbt ? 0.02 : 0.15 * mult);
      v.applyExternalImpulse(rx * imp, yImp, rz * imp, (Math.random() - 0.5) * (isMbt || is140 ? 0.04 : 0.3 * mult));
    }
    if (this.vehicleRig && this.vehicleRig.applyUpgrades) this.vehicleRig.applyUpgrades(vs);
    return { tag, crit, ricochet: false };
  },

  // ==========================================================================
  // v20.0 OBLAST PURSUIT: HEALTH/ARMOR, WASTED/BUSTED, HOLDUPS, BOUNTIES & MP POLICE!
  // ==========================================================================
  buyBodyArmor(tierId = "militsiya_tac") {
    const def = (KK.BODY_ARMORS && KK.BODY_ARMORS[tierId]) || (KK.BODY_ARMORS && KK.BODY_ARMORS.militsiya_tac) || { id: "militsiya_tac", name: "Tactical Vest", price: 1100, maxAp: 130, ballisticMit: 0.20, blastMit: 0.12 };
    const isRefill = (this.playerArmorTier === def.id && (this.playerArmor || 0) > 0);
    if (isRefill && (this.playerArmor || 0) >= def.maxAp) {
      this.ui.toast(`🛡️ ${def.name} is already at 100% (${def.maxAp} AP)!`);
      return;
    }
    const cost = isRefill ? Math.round(def.price * 0.65) : def.price;
    if (this.money < cost) {
      this.ui.toast(`Need $${cost.toLocaleString()} for ${def.name}!`, true);
      return;
    }
    this.money -= cost;
    this.playerArmorTier = def.id;
    this.playerArmorMax = def.maxAp;
    this.playerArmor = def.maxAp;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast(`🛡️ Equipped ${def.name} (${def.maxAp} AP • -${Math.round(def.ballisticMit * 100)}% Ballistic)!`);
  },

  buyMedkit() {
    if ((this.playerHp || 100) >= 100) { this.ui.toast("🩹 Health is already 100%!"); return; }
    if (this.money < 150) { this.ui.toast("Need $150 for Field Medkit!", true); return; }
    this.money -= 150;
    this.playerHp = 100;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this._saveProgress();
    if (this.ui && this.ui.activeModal === "gunshop") this.ui.renderGunShop();
    this.ui.toast("🩹 Used Field Medkit — Health restored to 100%!");
  },

  triggerShellShock(intensity = 0.65, veryClose = false) {
    const pwr = Math.max(0.25, Math.min(1.0, Number(intensity) || 0.6));
    this._shellShockPower = Math.max(this._shellShockPower || 0, pwr);
    this._shellShockTimer = Math.max(this._shellShockTimer || 0, veryClose ? 3.2 : 1.5);
    if (this.audio && this.audio.playBulletCrack) this.audio.playBulletCrack(veryClose);
    if (veryClose) {
      if (this.audio && this.audio.playTinnitusRing) this.audio.playTinnitusRing(pwr);
      if (this.progression) this.progression.unlock("shell_shocked");
    }
  },

  damageLocalPlayer(dmg = 15, sourceLabel = "gunfire", knockVec = null, isBlast = false, killerPeerId = null, bypassVehicle = false) {
    // STRICT RULE: If inside ANY car/truck/tank/boat/plane, player HP takes ZERO damage (unless a cryptid rips through a wrecked cab!)
    const inAnyVeh = !bypassVehicle && (!this.onFoot || !!this.ridingWithPeerId || !!this.ridingPlanePeerId || !!(this.planes && this.planes.activePlane) || !!(this.boats && this.boats.activeBoat));
    if (inAnyVeh || this.playerDead || this._wastedTimer > 0) return;

    let rem = Math.max(2, Number(dmg) || 12);
    const foodResist = this.getHomeDmgResist ? this.getHomeDmgResist() : 0;
    if (foodResist > 0) rem = Math.max(1, rem * (1.0 - foodResist));
    if ((this.playerArmor || 0) > 0) {
      const armDef = (this.playerArmorTier && KK.BODY_ARMORS) ? KK.BODY_ARMORS[this.playerArmorTier] : null;
      const mit = armDef ? (isBlast ? (armDef.blastMit || 0.1) : (armDef.ballisticMit || 0.15)) : 0.12;
      rem = Math.max(1, rem * (1.0 - mit));
      const absorb = Math.min(this.playerArmor, rem);
      this.playerArmor = Math.max(0, this.playerArmor - absorb);
      rem = Math.max(0, rem - absorb);
      if (this.playerArmor <= 0) this.playerArmorTier = null;
    }
    if (rem > 0) {
      this.playerHp = Math.max(0, (this.playerHp !== undefined ? this.playerHp : 100) - rem);
    }
    this._lastPlayerDmgAt = performance.now();
    this._bloodFlashTimer = Math.min(0.85, (this._bloodFlashTimer || 0) + 0.42);
    this.cameraShake = Math.max(this.cameraShake || 0, Math.min(0.85, 0.22 + (dmg || 15) * 0.012));
    this.triggerShellShock(Math.min(1.0, 0.45 + (dmg || 15) * 0.012), (dmg || 15) >= 22);
    if (knockVec && !this._knockRagdoll) {
      this._footKnock = { vx: knockVec.x || 0, vy: knockVec.y || 2.0, vz: knockVec.z || 0, yOff: Math.max(0.05, this._footKnock ? this._footKnock.yOff : 0.05) };
    }
    if (this.playerHp <= 0) {
      this._knockRagdoll = null;
      if (killerPeerId && this.playerBounty > 0 && this.network && this.network.send) {
        const kRp = this.network.remotePlayers ? this.network.remotePlayers.get(killerPeerId) : null;
        this.network.send({ type: "bounty_event", action: "claim", targetPeerId: this.network.peerId, hunterPeerId: killerPeerId, hunterCallsign: (kRp && kRp.callsign) || sourceLabel, amount: this.playerBounty });
      }
      this._triggerStatusOverlay("ELIMINATED", `Taken down by ${sourceLabel} — Recovering at nearest Garage (-$400)`, 400, knockVec);
    }
  },

  _respawnAtNearestGarage() {
    const liveP = this._getLiveListenerPos();
    let bestTown = KK.TOWNS[0], bestD = Infinity;
    if (this._lastVehicleWasPlane && Array.isArray(KK.AIRSTRIPS) && KK.AIRSTRIPS.length > 0) {
      for (const st of KK.AIRSTRIPS) {
        if (!st || st.x === undefined || st.z === undefined) continue;
        const d = Math.hypot(st.x - liveP.x, st.z - liveP.z);
        if (d < bestD) {
          bestD = d;
          bestTown = { name: st.name || "Airfield", x: st.x, z: st.z, garageX: st.x, garageZ: st.z, isMetro: false };
        }
      }
    } else {
      for (const tw of KK.TOWNS) {
        const gxT = tw.garageX !== undefined ? tw.garageX : tw.x;
        const gzT = tw.garageZ !== undefined ? tw.garageZ : tw.z;
        const d = Math.hypot(gxT - liveP.x, gzT - liveP.z);
        if (d < bestD) { bestD = d; bestTown = tw; }
      }
      if (this.world && Array.isArray(this.world.gpGarages)) {
        for (const gpg of this.world.gpGarages) {
          if (!gpg || gpg.x === undefined || gpg.z === undefined) continue;
          const d = Math.hypot(gpg.x - liveP.x, gpg.z - liveP.z);
          if (d < bestD) {
            bestD = d;
            bestTown = { name: gpg.name || "Track Pit Garage", x: gpg.x, z: gpg.z, garageX: gpg.x, garageZ: gpg.z, isMetro: false };
          }
        }
      }
      if (this.housingDistrict && this.housingDistrict.cfg) {
        const lgx = this.housingDistrict.cfg.x + 36;
        const lgz = this.housingDistrict.cfg.z + 76; // open driveway directly north of Solnechny Town Garage
        const dL = Math.hypot(lgx - liveP.x, lgz - liveP.z);
        if (dL < bestD) {
          bestD = dL;
          bestTown = { name: "Ostrov Solnechny Lagoon Garage", x: lgx, z: lgz, garageX: lgx, garageZ: lgz, isMetro: false };
        }
      }
    }
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const gPadX = bestTown.garageX !== undefined ? bestTown.garageX : bestTown.x;
    const gPadZ = bestTown.garageZ !== undefined ? bestTown.garageZ : bestTown.z;

    // v20.1 RESPAWN OUTSIDE GARAGE TRIGGER ZONE!
    // Place player & recovered vehicle in the open yard ~22–28m away from Garage/Dock/Armory pads
    // so pressing [F] boards your vehicle cleanly instead of opening the Garage Menu!
    let rx = bestTown.isMetro ? (gPadX + 4.5) : (bestTown.x + 8.0);
    let rz = bestTown.isMetro ? (gPadZ + 22.0) : (bestTown.z + 18.0);
    let cx = bestTown.isMetro ? (gPadX - 1.5) : (bestTown.x + 2.5);
    let cz = rz;
    const isSpotClear = (px, pz) => {
      const h = this.world.getTerrainInfo(px, pz, false).height;
      if (h < seaL + 0.5) return false;
      if (Math.hypot(px - gPadX, pz - gPadZ) < 16.5) return false;
      if (this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(px, pz)) return false;
      return true;
    };
    if (!isSpotClear(rx, rz) || !isSpotClear(cx, cz)) {
      for (let k = 0; k < 12; k++) {
        const ang = (k / 12) * Math.PI * 2;
        const tx = gPadX + Math.cos(ang) * 23.0;
        const tz = gPadZ + Math.sin(ang) * 23.0;
        const vtx = tx - Math.sin(ang) * 5.2;
        const vtz = tz + Math.cos(ang) * 5.2;
        if (isSpotClear(tx, tz) && isSpotClear(vtx, vtz)) {
          rx = tx; rz = tz; cx = vtx; cz = vtz;
          break;
        }
      }
    }
    const ry = Math.max(seaL, this.world.getTerrainInfo(rx, rz, false).height);

    this.playerDead = false;
    this._ragdollState = null;
    this._knockRagdoll = null;
    this.playerHp = 100;
    this.playerArmor = 0;
    this.playerArmorMax = 100;
    this.playerArmorTier = null;
    this.playerParachute = null;
    this._footJumpY = 0; this._footJumpVy = 0;
    this._footFallStartY = null; this._footWasAirborne = false;
    this._footKnock = null;
    this.onFoot = true;
    this.ridingWithPeerId = null;
    this.ridingPlanePeerId = null;
    this.walkingOnBoat = null;
    this.playerFoot.x = rx;
    this.playerFoot.y = ry;
    this.playerFoot.z = rz;
    if (this.localAvatar) {
      this.localAvatar.visible = true;
      this.localAvatar.rotation.set(0, this.playerFoot.yaw || 0, 0);
      this.world.toLocal(rx, ry, rz, this.localAvatar.position);
    }
    // Pull parked vehicle neatly onto the open yard beside you if stranded far away OR sitting inside a Garage/Dock/Armory trigger pad!
    if (this.vehicle) {
      const vehDist = Math.hypot(this.vehicle.pos.x - rx, this.vehicle.pos.z - rz);
      const vehInPad = (Math.hypot(this.vehicle.pos.x - gPadX, this.vehicle.pos.z - gPadZ) < 15.5) ||
        !!(this.world.getNearbyTownInteraction && this.world.getNearbyTownInteraction(this.vehicle.pos.x, this.vehicle.pos.z));
      if (vehDist > 65 || vehInPad) {
        const cy = Math.max(seaL, this.world.getTerrainInfo(cx, cz, false).height) + 0.9;
        this.vehicle.pos.set(cx, cy, cz);
        this.vehicle.vel.set(0, 0, 0);
        this.vehicle.angVel.set(0, 0, 0);
        this.vehicle.quat.identity();
      }
    }
    this.ui.toast(`🏥 Discharged near ${bestTown.name} Garage! Full health restored — press [F] beside your vehicle to board.`);
  },

  _triggerStatusOverlay(kind = "ELIMINATED", subtitle = "", fee = 400, knockVec = null) {
    if (!this.tutorialComplete) {
      this.playerHp = 100;
      this.wantedStars = 0;
      this.bustedTimer = 0;
      return;
    }
    if (this._wastedTimer > 0) return;
    const isElim = (kind === "ELIMINATED" || kind === "WASTED");
    this._wastedTimer = 3.1;
    this._pendingGarageRespawn = isElim;
    const lv = this.getPlayerLevel ? this.getPlayerLevel() : 1;
    const rookieWaived = (lv <= 3);
    const rookieHalf = (!rookieWaived && lv <= 5);
    const effFee = rookieWaived ? 0 : (rookieHalf ? Math.round((fee || 0) * 0.5) : (fee || 0));
    const paid = Math.min(this.money || 0, effFee);
    this.money = Math.max(0, (this.money || 0) - paid);
    if (this.activeHeist) this.activeHeist = null;
    this.clearWantedLevel();
    this.footAiming = false;
    this.footFireHeld = false;
    this.mouseFireHeld = false;
    this.closeRadialEmoteWheel();
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    this.playerDead = isElim;
    if (this.playerDead) {
      this._ragdollState = {
        vx: (knockVec && knockVec.x) ? knockVec.x : (Math.random() - 0.5) * 4,
        vy: (knockVec && knockVec.y) ? Math.max(2.5, knockVec.y) : 3.2,
        vz: (knockVec && knockVec.z) ? knockVec.z : (Math.random() - 0.5) * 4,
        rotX: 0, rotZ: 0,
        spinX: 4.5 + Math.random() * 3,
        spinZ: (Math.random() - 0.5) * 5
      };
      if (this.progression) this.progression.unlock("wasted_first");
    } else if (kind === "BUSTED") {
      if (!this.onFoot && this.vehicle) this.vehicle.vel.multiplyScalar(0.15);
      if (this.progression) this.progression.unlock("busted_first");
    }
    const ov = document.getElementById("status-overlay");
    const ttl = document.getElementById("status-title");
    const sub = document.getElementById("status-sub");
    if (ttl) {
      ttl.textContent = kind;
      ttl.style.color = kind === "BUSTED" ? "#38bdf8" : "#ff3b5c";
    }
    if (sub) sub.textContent = subtitle || (kind === "BUSTED" ? `Paid $${paid.toLocaleString()} bail & released` : `Hospital bill $${paid.toLocaleString()}`);
    if (ov) ov.classList.remove("hidden");
    if (this.audio && this.audio.playWastedSting) this.audio.playWastedSting();
    else if (this.audio && this.audio.playImpact) this.audio.playImpact(0.85);
    this._saveProgress();
  },

  placeBountyOnPeer(peerId, callsign, amount = 2500) {
    if (!peerId || !this.network || this.network.mode === "offline") {
      this.ui.toast("Connect to Online/LAN room to place bounties on other players!", true);
      return;
    }
    const amt = Math.max(500, Math.round(Number(amount) || 2500));
    if (this.money < amt) { this.ui.toast(`Need $${amt.toLocaleString()} to place a bounty!`, true); return; }
    this.money -= amt;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.network.send({ type: "bounty_event", action: "set", targetPeerId: peerId, targetCallsign: callsign, setterCallsign: this.network.callsign, amount: amt });
    this.ui.toast(`🎯 Placed a $${amt.toLocaleString()} BOUNTY on ${callsign}!`);
    if (this.ui.activeModal === "players") this.ui.renderOnlinePlayers();
  },

  _applyBountyEvent(msg) {
    if (!msg) return;
    if (msg.action === "set") {
      if (msg.targetPeerId === this.network.peerId) {
        this.playerBounty = (this.playerBounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 ${msg.setterCallsign || "Someone"} placed a $${this.playerBounty.toLocaleString()} BOUNTY on YOUR head! Watch out!`, true);
      } else {
        const rp = this.network.remotePlayers.get(msg.targetPeerId);
        if (rp) rp.bounty = (rp.bounty || 0) + (msg.amount || 2500);
        this.ui.toast(`🎯 BOUNTY ALERT: $${(msg.amount || 2500).toLocaleString()} on ${msg.targetCallsign || "a player"}! Tag them to collect!`);
      }
    } else if (msg.action === "claim") {
      if (msg.targetPeerId === this.network.peerId && this.playerBounty > 0) {
        this.playerBounty = 0;
        this.ui.toast(`💀 ${msg.hunterCallsign || "A hunter"} claimed the bounty on your head!`, true);
      }
      if (msg.hunterPeerId === this.network.peerId) {
        const reward = Math.max(500, Number(msg.amount) || 2500);
        this.money += reward;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        if (this.progression) { this.progression.addXp(180, "Bounty Hunter Claim"); this.progression.unlock("bounty_hunter"); }
        this.ui.toast(`💰 BOUNTY CLAIMED! Collected +$${reward.toLocaleString()}!`);
        this._saveProgress();
      }
      const rp = this.network.remotePlayers.get(msg.targetPeerId);
      if (rp) rp.bounty = 0;
    }
  },

  startArmoryHoldup() {
    if (!this.onFoot || this.ridingWithPeerId || this.ridingPlanePeerId) return;
    if (!this.equippedWeaponId) { this.ui.toast("🔫 Equip a firearm [E] before attempting a holdup!", true); return; }
    if (this.activeHeist && this.activeHeist.active) { this.ui.toast("Holdout already in progress — stay near the vault!", true); return; }
    const near = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
    if (!near || (near.type !== "armory" && near.type !== "garage")) {
      this.ui.toast("Walk up to any village Gun Shop / Armory [F] pad to hold up the register!", true);
      return;
    }
    const nowMs = performance.now();
    this._heistCooldowns = this._heistCooldowns || {};
    if ((this._heistCooldowns[near.town.id] || 0) > nowMs) {
      this.ui.toast(`Vault at ${near.town.name} is empty — try another village!`, true);
      return;
    }
    this._heistCooldowns[near.town.id] = nowMs + 120000;
    const payout = 4500 + Math.floor(Math.random() * 4000);
    this.activeHeist = {
      active: true,
      townId: near.town.id,
      townName: near.town.name,
      gx: this.playerFoot.x,
      gz: this.playerFoot.z,
      timer: 12.0,
      payout
    };
    this.addWantedStars(3, `Armed Holdup at ${near.town.name}`);
    if (this.network && this.network.send) {
      this.network.send({ type: "heist_alert", townName: near.town.name, callsign: this.network.callsign });
    }
    this.ui.toast(`💰 HOLDUP STARTED at ${near.town.name}! Hold ground for 12s to grab $${payout.toLocaleString()} — OMON incoming!`, true);
  },

  _spawnCashDrop(gx, gy, gz, amount = 450) {
    const grp = new THREE.Group();
    const matCash = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x0f5132, emissiveIntensity: 0.65, roughness: 0.5 });
    const stack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.34), matCash);
    stack.position.y = 0.45; grp.add(stack);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.36), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    band.position.y = 0.45; grp.add(band);
    this.world.toLocal(gx, gy, gz, grp.position);
    this.scene.add(grp);
    this.cashDrops.push({ gx, gy, gz, amount, timer: 45, mesh: grp });
  },

  _updateCashDropsAndHeist(dt, focusGx, focusGy, focusGz) {
    // 1. Wasted/Busted Ragdoll + Cinematic Overlay Countdown -> Respawn at Nearest Garage!
    if (this._wastedTimer > 0) {
      this._wastedTimer = Math.max(0, this._wastedTimer - dt);
      if (this.playerDead && this._ragdollState && this.localAvatar) {
        const rg = this._ragdollState;
        rg.vy -= 18.5 * dt;
        this.playerFoot.x += rg.vx * dt;
        this.playerFoot.y += rg.vy * dt;
        this.playerFoot.z += rg.vz * dt;
        const ghR = Math.max(KK.SEA_LEVEL || -32, this.world.getTerrainInfo(this.playerFoot.x, this.playerFoot.z, false).height);
        if (this.playerFoot.y <= ghR + 0.15) {
          this.playerFoot.y = ghR + 0.15;
          rg.vy = 0; rg.vx *= Math.exp(-6 * dt); rg.vz *= Math.exp(-6 * dt);
          rg.spinX *= Math.exp(-6 * dt); rg.spinZ *= Math.exp(-6 * dt);
        }
        rg.rotX = Math.min(Math.PI * 0.48, rg.rotX + rg.spinX * dt);
        rg.rotZ += rg.spinZ * dt;
        this.world.toLocal(this.playerFoot.x, this.playerFoot.y, this.playerFoot.z, this.localAvatar.position);
        this.localAvatar.rotation.set(rg.rotX, this.playerFoot.yaw || 0, rg.rotZ);
        if (this.localAvatar.userData && this.localAvatar.userData.animate) {
          this.localAvatar.userData.animate(0, false, false, false, false, null, { isDead: true });
        }
      }
      if (this._wastedTimer <= 0) {
        const ov = document.getElementById("status-overlay");
        if (ov) ov.classList.add("hidden");
        if (this._pendingGarageRespawn) {
          this._pendingGarageRespawn = false;
          this._respawnAtNearestGarage();
        } else {
          this.ui.toast("🚔 Bail posted! Wanted level cleared — you are free to go.");
        }
      }
    }

    // 1B. Shell-Shock Vision Blur/Vignette & Blood Flash Decay (display:none when idle = zero compositor blur cost!)
    const ssEl = this._elShellShock || (this._elShellShock = document.getElementById("shellshock-overlay"));
    if (this._shellShockTimer > 0) {
      this._shellShockTimer = Math.max(0, this._shellShockTimer - dt);
      const op = Math.min(0.88, (this._shellShockPower || 0.5) * Math.min(1.0, this._shellShockTimer / 1.1));
      if (ssEl) {
        if (ssEl.style.display !== "block") ssEl.style.display = "block";
        ssEl.style.opacity = op.toFixed(2);
      }
      if (this._shellShockTimer <= 0) this._shellShockPower = 0;
    } else if (ssEl && ssEl.style.display !== "none") {
      ssEl.style.opacity = "0";
      ssEl.style.display = "none";
    }
    const blEl = this._elBloodVig || (this._elBloodVig = document.getElementById("blood-vignette"));
    if (this._bloodFlashTimer > 0) {
      this._bloodFlashTimer = Math.max(0, this._bloodFlashTimer - dt * 1.4);
      if (blEl) {
        if (blEl.style.display !== "block") blEl.style.display = "block";
        blEl.style.opacity = Math.min(0.85, this._bloodFlashTimer * 1.25).toFixed(2);
      }
    } else if (blEl && blEl.style.display !== "none") {
      blEl.style.opacity = "0";
      blEl.style.display = "none";
    }

    // 1C. On-Foot Monster / Cryptid & Skinwalker Lethality (STRICTLY ZERO player HP dmg inside any vehicle!)
    if (this._monsterDmgCd > 0) this._monsterDmgCd = Math.max(0, this._monsterDmgCd - dt);
    if (this.onFoot && !this.playerDead && !this.ridingWithPeerId && !this.ridingPlanePeerId && this._monsterDmgCd <= 0) {
      const fx = this.playerFoot.x, fy = this.playerFoot.y, fz = this.playerFoot.z;
      if (this.cryptids && this.cryptids.allList) {
        for (const c of this.cryptids.allList) {
          if (!c || c.state === "dormant") continue;
          const dC = Math.hypot((c.gx || 0) - fx, (c.gz || 0) - fz);
          const hitR = (c.kind === "godzilla") ? 11.5 : ((c.kind === "trex" || c.kind === "sandworm") ? 5.2 : 3.0);
          if (dC < hitR && Math.abs((c.gy || 0) - fy) < 7.0) {
            this._monsterDmgCd = 1.65;
            const lethal = (c.kind === "godzilla" || c.kind === "trex" || c.kind === "sandworm");
            const kAng = Math.atan2(fx - (c.gx || 0), fz - (c.gz || 0));
            this.damageLocalPlayer(lethal ? 120 : 42, (c.name || c.kind || "Cryptid").toUpperCase(), { x: Math.sin(kAng) * 14, y: 7.5, z: Math.cos(kAng) * 14 });
            break;
          }
        }
      }
      if (this._monsterDmgCd <= 0 && this.skinwalker && this.skinwalker.active) {
        const dSw = Math.hypot((this.skinwalker.gx || 0) - fx, (this.skinwalker.gz || 0) - fz);
        if (dSw < 2.8 && Math.abs((this.skinwalker.gy || 0) - fy) < 3.5) {
          this._monsterDmgCd = 1.65;
          const kAng = Math.atan2(fx - this.skinwalker.gx, fz - this.skinwalker.gz);
          this.damageLocalPlayer(48, "SKINWALKER", { x: Math.sin(kAng) * 9, y: 4.5, z: Math.cos(kAng) * 9 });
        }
      }
    }

    // 2. Passive out-of-combat health regeneration up to 50 HP
    if (!this.playerDead && (this.playerHp || 100) < 50 && (performance.now() - (this._lastPlayerDmgAt || 0)) > 6500) {
      this.playerHp = Math.min(50, this.playerHp + dt * 5.0);
    }
    // 3. Auto-trigger Armory Holdup if aiming gun directly at Armory pad for 1.4s!
    if (this.onFoot && !this.playerDead && this.footAiming && this.equippedWeaponId && !(this.activeHeist && this.activeHeist.active)) {
      const nearA = this.world.getNearbyTownInteraction(this.playerFoot.x, this.playerFoot.z);
      if (nearA && nearA.type === "armory") {
        this._armoryAimHold = (this._armoryAimHold || 0) + dt;
        if (this._armoryAimHold >= 1.4) { this._armoryAimHold = 0; this.startArmoryHoldup(); }
      } else { this._armoryAimHold = 0; }
    } else { this._armoryAimHold = 0; }

    // 4. Active Village Armory / Vault Holdup holdout timer
    if (this.activeHeist && this.activeHeist.active) {
      const h = this.activeHeist;
      const dH = Math.hypot(focusGx - h.gx, focusGz - h.gz);
      if (dH > 32) {
        this.activeHeist = null;
        this.ui.toast(`❌ Fled ${h.townName} before clearing the vault — Holdup aborted!`, true);
      } else {
        h.timer -= dt;
        if (h.timer <= 0) {
          this.money += h.payout;
          this._heistCount = (this._heistCount || 0) + 1;
          if (this.audio && this.audio.playAchievementChime) this.audio.playAchievementChime(true);
          if (this.progression) {
            this.progression.addXp(240, `Armory Holdup (${h.townName})`);
            this.progression.unlock("first_holdup");
            if (this._heistCount >= 3) this.progression.unlock("heist_master");
          }
          this.ui.toast(`💰 VAULT CLEARED! Bagged +$${h.payout.toLocaleString()} at ${h.townName}! ESCAPE THE MILITSIYA!`);
          this.activeHeist = null;
          this._saveProgress();
        }
      }
    }

    // 5. Spinning collectible cash drops!
    for (let i = this.cashDrops.length - 1; i >= 0; i--) {
      const cd = this.cashDrops[i];
      cd.timer -= dt;
      if (cd.mesh) {
        this.world.toLocal(cd.gx, cd.gy, cd.gz, cd.mesh.position);
        cd.mesh.rotation.y += dt * 2.8;
      }
      const dC = Math.hypot(cd.gx - focusGx, cd.gz - focusGz);
      if (dC < 3.6 && Math.abs(cd.gy - focusGy) < 3.5) {
        this.money += cd.amount;
        if (this.audio && this.audio.playCash) this.audio.playCash();
        this.ui.toast(`💵 Picked up $${cd.amount.toLocaleString()} cash stack!`);
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      } else if (cd.timer <= 0) {
        if (cd.mesh) { this.scene.remove(cd.mesh); if (this._disposeObject3D) this._disposeObject3D(cd.mesh); }
        this.cashDrops.splice(i, 1);
      }
    }
  },

});
