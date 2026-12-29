// ============================================================================
// js/vehicles/planes/plane_physics.js — 6-DOF Fixed-Wing & Rotor-Disk Helicopter Flight Physics, Surface FX & Remote Sync
// ============================================================================
window.KK = window.KK || {};

// ============================================================================
// PHYSICS-DERIVED FIXED-WING AERODYNAMICS SOLVER (Zero Per-Frame Allocations!)
// Derives roll/pitch/yaw rates, rotational inertia (Ixx ~ m*b², Iyy ~ m*L²),
// thrust-to-weight (T/W), dynamic wing-loading stall speed & braking directly
// from real physical specs (emptyMassKg, wingspan, length, wingAreaM2, thrustKN)
// plus live fuel, ordnance & cargo mass — ZERO hardcoded plane-ID overrides!
// ============================================================================
KK.computePlaneAero = function computePlaneAero(sp, p, out) {
  const res = out || {};
  const span = Math.max(6.0, (sp && sp.wingspan) || 14.0);
  const len  = Math.max(6.0, (sp && sp.length) || 14.0);
  const emptyKg = (sp && sp.emptyMassKg) || (span > 60 ? 285000 : (span > 32 ? 92000 : 14000));
  const wingArea = Math.max(12.0, (sp && sp.wingAreaM2) || (span * len * 0.22));
  const thrustKN = (sp && sp.thrustKN) || Math.max(12, emptyKg * 0.0085);
  const ctrlPwr  = (sp && sp.controlPower) || (sp && sp.military ? 1.15 : 0.92);

  // Live dynamic mass: empty + fuel (Jet-A1 ~0.8 kg/L) + live ordnance + carried cargo
  const fuelL = p ? Math.max(0, p.fuel || 0) : ((sp && sp.fuelCapacity) || 2400) * 0.75;
  const fuelKg = fuelL * 0.80;
  let ordKg = 0;
  if (p) {
    if (typeof p.ordnanceMassKg === "number" && p.ordnanceMassKg > 0) {
      ordKg = p.ordnanceMassKg;
    } else {
      ordKg = (p.ammoBombs || 0) * 500 + (p.ammoAGM || 0) * 650 + (p.ammoAAM || 0) * 180 + (p.ammoSead || 0) * 360 + (p.ammoRockets || 0) * 18;
    }
  } else if (sp) {
    ordKg = (sp.ammoBombs || 0) * 500 + (sp.ammoAGM || 0) * 650 + (sp.ammoAAM || 0) * 180 + (sp.ammoSead || 0) * 360;
  }
  const cargoKg = p ? ((p.slungMassKg || 0) + (p.loadedLocalVehicle ? 18000 : 0)) : 0;
  const massKg = Math.max(900, emptyKg + fuelKg + ordKg + cargoKg);

  // Reference nominal combat/cruise mass (empty + 55% fuel + 50% ordnance) for clean baseline stall ratio
  const refFuelKg = ((sp && sp.fuelCapacity) || 2400) * 0.55 * 0.80;
  const refMassKg = Math.max(900, emptyKg + refFuelKg);

  // Thrust-to-Weight ratio & longitudinal acceleration (m/s²)
  const thrustN = thrustKN * 1000.0;
  const twr = thrustN / (massKg * 9.81);
  const accelMs2 = Math.max(4.2, (thrustN / massKg) * 1.85);

  // Wing loading (kg/m²) & dynamic mass-adjusted stall / takeoff speed multiplier
  const wingLoading = massKg / wingArea;
  const weightStallMult = Math.max(0.84, Math.min(1.28, Math.sqrt(massKg / refMassKg)));

  // Strictly realistic angular rates from wingspan b, length L, live mass m, and airspeed envelope
  const speedAuthCap = Math.min(1.0, Math.pow(((sp && sp.maxKmh) || 850) / 850, 0.42));
  const massRollFactor  = Math.min(1.08, Math.pow(18000 / massKg, 0.26));
  const massPitchFactor = Math.min(1.08, Math.pow(18000 / massKg, 0.22));
  const rollRate  = Math.max(0.17, Math.min(3.55, 2.45 * ctrlPwr * speedAuthCap * Math.pow(13.5 / span, 1.10) * massRollFactor));
  const pitchRate = Math.max(0.22, Math.min(2.05, 1.48 * ctrlPwr * speedAuthCap * Math.pow(17.5 / len,  0.82) * massPitchFactor));
  const turnRate  = Math.max(0.24, Math.min(1.55, 1.18 * ctrlPwr * Math.pow(15.0 / span, 0.65) * Math.min(1.08, Math.pow(18000 / massKg, 0.20))));

  // Rotational moments of inertia response rates (Ixx ~ m*b², Iyy ~ m*L²)
  const iRollRatio  = (massKg * span * span) / (18000 * 13.5 * 13.5);
  const iPitchRatio = (massKg * len  * len)  / (18000 * 18.0 * 18.0);
  const rollResp  = Math.max(1.25, Math.min(8.2, 7.8 / Math.pow(Math.max(0.35, iRollRatio),  0.28)));
  const pitchResp = Math.max(1.20, Math.min(7.6, 7.2 / Math.pow(Math.max(0.35, iPitchRatio), 0.26)));
  const yawResp   = Math.max(1.05, Math.min(6.4, pitchResp * 0.84));

  // Ground braking & takeoff rotation authority scaled by mass
  const brakeMassScale = Math.max(0.18, Math.min(1.15, Math.pow(18000 / massKg, 0.42)));
  const rotThreshold   = Math.min(0.95, 0.72 + Math.max(0, (massKg - 20000) / 300000) * 0.22);
  const rotRateMult    = Math.max(0.22, Math.min(0.68, 0.68 * Math.pow(18000 / massKg, 0.30)));

  res.massKg = massKg;
  res.twr = twr;
  res.wingLoading = wingLoading;
  res.accelMs2 = accelMs2;
  res.weightStallMult = weightStallMult;
  res.rollRate = rollRate;
  res.pitchRate = pitchRate;
  res.turnRate = turnRate;
  res.rollResp = rollResp;
  res.pitchResp = pitchResp;
  res.yawResp = yawResp;
  res.brakeMassScale = brakeMassScale;
  res.rotThreshold = rotThreshold;
  res.rotRateMult = rotRateMult;
  return res;
};

Object.assign(KK.PlaneManager.prototype, {
  // ==========================================================================
  // REVAMPED 6-DOF QUATERNION FLIGHT PHYSICS, SUSPENSION, FUEL, BRAKES & CRASHES!
  // ==========================================================================
  update(dt, input, game) {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const stepDt = Math.min(0.05, Math.max(0.001, dt));
    if (this._stallBeepCd > 0) this._stallBeepCd -= stepDt;
    if (this._wakeSprayCd > 0) this._wakeSprayCd -= stepDt;
    if (this._dustSprayCd > 0) this._dustSprayCd -= stepDt;
    if (this._brakeSmokeCd > 0) this._brakeSmokeCd -= stepDt;

    let wakeVisible = false;
    let dustVisible = false;

    for (let i = this.spawnedPlanes.length - 1; i >= 0; i--) {
      const p = this.spawnedPlanes[i];
      const sp = p.spec;
      const isActive = (this.activePlane === p);
      if (p.cannonCd > 0) p.cannonCd = Math.max(0, p.cannonCd - stepDt);
      if (p.ordnanceCd > 0) p.ordnanceCd = Math.max(0, p.ordnanceCd - stepDt);
      if (p.flareCd > 0) p.flareCd = Math.max(0, p.flareCd - stepDt);
      if (p.spawnGrace > 0) p.spawnGrace = Math.max(0, p.spawnGrace - stepDt);

      // Process Cascading 5-Flare Salvo!
      if (p.flareSalvoLeft > 0) {
        p.flareSalvoTimer -= stepDt;
        if (p.flareSalvoTimer <= 0) {
          const sideSign = (p.flareSalvoLeft % 2 === 0) ? -1 : 1;
          this._ejectSingleFlare(p, sideSign, game);
          p.flareSalvoLeft--;
          p.flareSalvoTimer = 0.052;
        }
      }

      let ctrlRoll = 0, ctrlPitch = 0, ctrlYaw = 0, braking = false;
      const prevGx = p.gx, prevGy = p.gy, prevGz = p.gz;
      const prevSpeedMs = p.speedMs || 0;
      const mods = p.modules || null;
      const _mf = (m) => (m ? Math.max(0, Math.min(1, m.hp / (m.max || 100))) : 1.0);
      // Split-wing modularity (An-225 has Inboard 62% + Outboard 38% per side; standard planes use single wingL/wingR)
      const wLInF = _mf(mods && mods.wingL);
      const wRInF = _mf(mods && mods.wingR);
      const wLFrac = (mods && mods.wingLOut) ? (wLInF > 0 ? (0.62 * wLInF + 0.38 * _mf(mods.wingLOut)) : 0) : wLInF;
      const wRFrac = (mods && mods.wingROut) ? (wRInF > 0 ? (0.62 * wRInF + 0.38 * _mf(mods.wingROut)) : 0) : wRInF;
      const wingLiftFrac = (wLFrac + wRFrac) * 0.5;

      // Generalized N-engine thrust & lever-arm-weighted asymmetric yaw torque (1, 2, 4, or 6 individual engines!)
      let avgEngFrac = 1.0;
      let engAsymTorque = 0.0;
      let engLFrac = 1.0;
      let engRFrac = 1.0;
      if (mods) {
        let engSum = 0, engCnt = 0, asymSum = 0;
        for (const ek in mods) {
          const em = mods[ek];
          if (em && em.isEngine) {
            const ef = _mf(em);
            engSum += ef;
            engCnt++;
            asymSum += ef * (em.side || 0) * (em.arm || 0.6);
            if ((em.side || 0) >= 0) engLFrac = Math.min(engLFrac, ef);
            if ((em.side || 0) <= 0) engRFrac = Math.min(engRFrac, ef);
          }
        }
        if (engCnt > 0) {
          avgEngFrac = engSum / engCnt;
          engAsymTorque = asymSum / Math.max(1, engCnt * 0.5);
        }
      }
      const tailFrac = _mf(mods && mods.tail);
      const fuelTankFrac = _mf(mods && mods.fuelTank);
      const liftFanFrac = _mf(mods && mods.liftFan);
      const oilCoolerFrac = _mf(mods && mods.oilCooler);
      const tvcFrac = _mf(mods && mods.tvcCore);
      const pontoonFrac = _mf(mods && mods.pontoons);
      const avionicsFrac = _mf(mods && mods.avionics);
      const cftFrac = _mf(mods && mods.cftRadar);

      if (p.vtolMode && sp.vtol && mods && mods.liftFan && liftFanFrac <= 0) {
        p.vtolMode = false;
        if (isActive && game && game.ui) game.ui.toast("⚠ VTOL LIFT-FAN DESTROYED! Hover offline — fly conventionally!", true);
      }
      const vtolLifting = !!(isActive && p.vtolMode && sp.vtol && p.fuel > 0 && p.throttle > 0.50 && liftFanFrac > 0.20 && avgEngFrac > 0.10);

      if (p.brokenUp) {
        // v32.2 BROKEN-UP SPLIT AIRFRAME: Engines dead, zero lift, tumbling uncontrollably under gravity until impact!
        p.throttle = 0;
        p.vtolMode = false;
        p.airbraking = false;
        p.groundBraking = false;
        p.vy = (p.vy || 0) - 16.5 * stepDt;
        const airDrag = Math.exp(-0.18 * stepDt);
        p.vx = (p.vx || 0) * airDrag;
        p.vz = (p.vz || 0) * airDrag;
        p.gx += p.vx * stepDt;
        p.gy += p.vy * stepDt;
        p.gz += p.vz * stepDt;
        p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
        p.speedKmh = p.speedMs * 3.6;

        // Tumble nose-down & roll uncontrollably
        const dQ = this._tmpQ || (this._tmpQ = new THREE.Quaternion());
        const dE = this._tmpE || (this._tmpE = new THREE.Euler());
        dE.set((p._tumbleRx || 0.65) * stepDt, (p._tumbleRy || 0.35) * stepDt, (p._tumbleRz || 1.15) * stepDt, "YXZ");
        dQ.setFromEuler(dE);
        p.quat.multiply(dQ).normalize();

        // Heavy fire & thick black smoke trail pouring from the broken rear bulkhead!
        p._breakupSmokeCd = (p._breakupSmokeCd || 0) - stepDt;
        if (p._breakupSmokeCd <= 0 && game && game.particles) {
          p._breakupSmokeCd = 0.045;
          game.particles.emitRGB(
            p.gx + (Math.random() - 0.5) * 1.4, p.gy + (Math.random() - 0.5) * 1.2, p.gz + (Math.random() - 0.5) * 1.4,
            (Math.random() - 0.5) * 5, 3.0 + Math.random() * 4.0, (Math.random() - 0.5) * 5,
            1.0, 0.38 + Math.random() * 0.25, 0.05, 2.2 + Math.random() * 1.4, 1.5, 1.1
          );
          game.particles.emitRGB(
            p.gx + (Math.random() - 0.5) * 1.8, p.gy + (Math.random() - 0.5) * 1.5, p.gz + (Math.random() - 0.5) * 1.8,
            (Math.random() - 0.5) * 6, 4.5 + Math.random() * 5.0, (Math.random() - 0.5) * 6,
            0.12, 0.12, 0.14, 3.8 + Math.random() * 2.2, 2.5, 2.8
          );
        }
      } else if (isActive && input) {
        ctrlRoll = input.roll || 0;
        ctrlPitch = input.pitch || 0;
        ctrlYaw = input.yaw || 0;
        braking = !!input.brake;
        p._lastCtrlRoll = ctrlRoll;
        p._lastCtrlPitch = ctrlPitch;
        p._lastCtrlYaw = ctrlYaw;

        // Fuel Check, Realistic Consumption + Punctured Fuel Tank / CFT Leak!
        if (p.fuel <= 0) {
          p.fuel = 0;
          p.throttle = Math.max(0, p.throttle - 0.8 * stepDt);
          if (p.vtolMode) {
            p.vtolMode = false;
            if (game && game.ui) game.ui.toast("⚠ VTOL HOVER LOST — Fuel exhausted! Glide carefully!", true);
          }
        } else {
          const thrDelta = (input.thrUp ? 0.65 : 0) - (input.thrDown ? 0.72 : 0);
          let maxThr = sp.engineType === "afterburner" ? 1.15 : 1.10; // Universal WEP!
          // Engine thermal loop: WEP heats engine; >108°C gently caps WEP until cooled!
          const curTemp = p.engineTemp !== undefined ? p.engineTemp : 48;
          const coolBoost = 1.0 + Math.min(0.8, (p.speedMs || 0) / 140);
          if (p.throttle > 1.0) {
            const heatRate = (sp.engineType === "afterburner" ? 4.8 : 6.2) * ((mods && mods.oilCooler && oilCoolerFrac < 0.5) ? 1.8 : 1.0);
            p.engineTemp = Math.min(118, curTemp + heatRate * stepDt);
          } else {
            p.engineTemp = Math.max(36, curTemp - (3.8 * coolBoost + (1.0 - p.throttle) * 2.5) * stepDt);
          }
          if (p.engineTemp > 108) maxThr = Math.min(maxThr, 0.96);
          // Special Module: An-2 Oil Cooler overheating limits radial throttle!
          if (mods && mods.oilCooler && oilCoolerFrac < 0.50) maxThr = Math.min(maxThr, 0.58 + oilCoolerFrac * 0.45);
          p.throttle = Math.max(0, Math.min(maxThr, p.throttle + thrDelta * stepDt));
          const abMult = p.throttle > 1.0 ? 2.4 : 1.0;
          const baseBurn = (p.fortressSpec && p.fortressSpec.fuelBurnPerSec) ? p.fortressSpec.fuelBurnPerSec : (sp.fuelBurnPerSec || 2.0);
          let burn = baseBurn * (0.08 + p.throttle * 0.92) * abMult * stepDt;
          // Punctured fuel tank OR damaged F-15E CFT actively leaks fuel!
          if (fuelTankFrac < 0.65) burn += (sp.fuelBurnPerSec || 2.0) * (1.0 - fuelTankFrac / 0.65) * 4.2 * stepDt;
          if (mods && mods.cftRadar && cftFrac < 0.45) burn += (sp.fuelBurnPerSec || 2.0) * 1.4 * stepDt;
          p.fuel = Math.max(0, p.fuel - burn);
          if (p.fuel <= p.fuelCapacity * 0.18 && !p.lowFuelWarned) {
            p.lowFuelWarned = true;
            if (game && game.ui) game.ui.toast(`⛽ LOW FUEL (<18%)! Land at any Airstrip Hangar or AZS Station to refuel!`, true);
          }
          if (p.fuel > 0.5 && p.fuelExhaustedWarned) p.fuelExhaustedWarned = false;
          if (p.fuel <= 0) {
            if (p.vtolMode) p.vtolMode = false;
            if (!p.fuelExhaustedWarned) {
              p.fuelExhaustedWarned = true;
              if (game && game.ui) game.ui.toast(`⚠ FUEL EXHAUSTED — ENGINE FLAMEOUT! Glide carefully to an emergency landing!`, true);
            }
          }
        }

        // ACTIVE ENGINE / FUEL FIRE SIMULATION (DoT + cut throttle & dive to extinguish!)
        if (!p.onGround && (avgEngFrac < 0.28 || fuelTankFrac < 0.22) && (p.fireLevel || 0) <= 0.01 && p.fuel > 0 && Math.random() < stepDt * 0.65) {
          p.fireLevel = 0.65;
          if (isActive && this.showCritBanner) this.showCritBanner("🔥 ENGINE / FUEL FIRE! CUT THROTTLE [S] & DIVE!", "warn");
        }
        if ((p.fireLevel || 0) > 0.01) {
          if (p.throttle <= 0.06 && (p.speedKmh || 0) > Math.max(180, (sp.stallKmh || 80) * 1.9)) {
            p.fireLevel = Math.max(0, p.fireLevel - 0.36 * stepDt);
            if (p.fireLevel <= 0.01 && isActive && this.showCritBanner) {
              p.fireLevel = 0;
              this.showCritBanner("✅ ENGINE FIRE EXTINGUISHED!", "crit");
            }
          } else {
            p.fireLevel = Math.min(1.0, p.fireLevel + 0.03 * stepDt);
            p.hp = Math.max(0, p.hp - p.fireLevel * 4.6 * stepDt);
            if (mods && mods.fuelTank) mods.fuelTank.hp = Math.max(0, mods.fuelTank.hp - p.fireLevel * 2.8 * stepDt);
            if (p.hp <= 0 && !p.brokenUp) this._triggerPlaneBreakup(p, "FUEL FIRE EXPLOSION", game);
          }
        }

        // Auto-refuel if parked/taxiing slowly near an Airstrip Hangar OR AZS Gas Station!
        if (p.onGround && p.speedKmh < 12 && p.fuel < p.fuelCapacity * 0.99) {
          const nearStrip = this.findNearbyAirstrip(p.gx, p.gz, 95);
          const nearGas = game && game.gasStations && game.gasStations.getNearbyStation ? game.gasStations.getNearbyStation(p.gx, p.gz, 35) : null;
          if (nearStrip || nearGas) {
            p.fuel = Math.min(p.fuelCapacity, p.fuel + p.fuelCapacity * 0.25 * stepDt);
            p.lowFuelWarned = false;
          }
        }

        p.airbraking = !p.onGround && braking;
        p.groundBraking = p.onGround && braking;

        if (sp.isHelicopter) {
          // v29.9 REWORKED HELICOPTER FLIGHT DYNAMICS (True 3D Rotor-Disk Thrust Vector + SAS + ETL + Ground Effect + Sling Load!)
          // Default plane controls:
          //   W / S        = Collective Up / Down (0.50 = hover neutral unloaded)
          //   ArrowUp/Down = Cyclic Nose Down (accelerate forward) / Nose Up (flare, brake, reverse)
          //   ArrowL / R   = Cyclic Bank Left / Right (strafe at low speed, coordinated turn at cruise)
          //   A / D        = Tail Rotor Yaw Left / Right
          //   Space        = Auto-Hover Stabilizer & Airbrake
          p.isStalling = false;
          const hasPwr = (p.fuel > 0);
          const heliPwr = hasPwr ? Math.max(0.22, 0.35 + 0.65 * avgEngFrac) : 0.0;
          const tailAuthH = 0.35 + 0.65 * tailFrac;

          // Underslung cargo weight factor (0.0 unloaded -> 1.0 at max sling weight)
          const slingLoadFrac = (sp.slingTransport && p.loadedLocalVehicle)
            ? Math.max(0, Math.min(1.0, (p.slungMassKg || 2000) / Math.max(1000, sp.slingMaxKg || 35000)))
            : 0.0;
          const slingLiftMult = 1.0 - slingLoadFrac * 0.22;
          const slingAgilMult = 1.0 - slingLoadFrac * 0.18;
          const hoverThrNeutral = 0.50 + slingLoadFrac * 0.14;

          if (p.heliPitch === undefined) {
            this._tmpE.setFromQuaternion(p.quat, "YXZ");
            p.heliPitch = this._tmpE.x || 0;
            p.heliRoll  = this._tmpE.z || 0;
            p.heliYaw   = this._tmpE.y || 0;
          }

          const hSpdNow = Math.hypot(p.vx, p.vz);
          const maxMsH = ((sp.maxKmh || 280) / 3.6) * slingAgilMult;

          if (p.onGround) {
            // Stay planted cleanly on landing gear while spooling up collective!
            p.heliPitch += (0 - p.heliPitch) * Math.min(1, stepDt * 7.0);
            p.heliRoll  += (0 - p.heliRoll)  * Math.min(1, stepDt * 7.0);
            p.heliYaw   += (ctrlYaw * 0.65 * tailAuthH) * stepDt;
            p.vx *= Math.exp(-6.5 * stepDt);
            p.vz *= Math.exp(-6.5 * stepDt);
            if (hasPwr && p.throttle > hoverThrNeutral + 0.01) {
              p.onGround = false;
              p.vy = Math.max(p.vy, (p.throttle - (hoverThrNeutral - 0.02)) * 13.5 * heliPwr * slingLiftMult);
            }
          } else {
            // 1. CYCLIC PITCH & ROLL with Smooth Stability Augmentation (SAS)
            const maxPitch = braking ? 0.06 : (0.44 * slingAgilMult); // ~25° nose down/up
            const maxBank  = braking ? 0.06 : (0.60 * slingAgilMult); // ~34° bank
            const tgtPitch = braking ? 0 : (ctrlPitch * maxPitch);
            const tgtRoll  = braking ? 0 : (ctrlRoll  * maxBank);
            const respP = braking ? 7.0 : (Math.abs(ctrlPitch) > 0.05 ? 4.8 : 2.6);
            const respR = braking ? 7.0 : (Math.abs(ctrlRoll)  > 0.05 ? 5.2 : 2.8);
            p.heliPitch += (tgtPitch - p.heliPitch) * Math.min(1, stepDt * respP);
            p.heliRoll  += (tgtRoll  - p.heliRoll)  * Math.min(1, stepDt * respR);

            // 2. TAIL ROTOR YAW + COORDINATED BANK TURN AT CRUISE SPEED
            const cruiseBlend = Math.min(1.0, hSpdNow / 24.0);
            const bankTurnYaw = -Math.sin(p.heliRoll) * (sp.turnRate || 1.55) * 0.95 * cruiseBlend * slingAgilMult;
            const pedalYaw    = ctrlYaw * (sp.turnRate || 1.55) * (1.28 - 0.35 * cruiseBlend) * tailAuthH * slingAgilMult;
            p.heliYaw += (pedalYaw + bankTurnYaw) * stepDt;

            this._tmpQ.setFromEuler(this._tmpE.set(p.heliPitch, p.heliYaw, p.heliRoll, "YXZ"));
            p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 12.0));

            // 3. TRUE 3D ROTOR-DISK THRUST VECTOR ALONG LOCAL +Y MAST!
            // ArrowUp (ctrlPitch > 0) pitches nose DOWN -> local +Y tilts FORWARD (+Z) -> smooth forward flight!
            // ArrowDown (ctrlPitch < 0) pitches nose UP -> local +Y tilts BACKWARD (-Z) -> flare/brake/reverse!
            this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();
            const gAcc = 19.6;
            const aglNow = Math.max(0, p.agl || 0);
            const groundEffect = aglNow < 9.0 ? (1.0 + (1.0 - aglNow / 9.0) * 0.16) : 1.0;
            const etlBoost = 1.0 + Math.min(0.20, (hSpdNow / 26.0) * 0.20); // Effective Translational Lift!

            if (hasPwr) {
              // Auto-hover collective stabilization when holding Spacebar
              if (braking) {
                p.throttle += (hoverThrNeutral - p.throttle) * Math.min(1, stepDt * 3.8);
              }
              const tiltCos = Math.max(0.72, this._tmpUp.y);
              // Collective mapping: 0.50 = hover neutral (1.0g unloaded), 1.0 = ~1.88g climb, 0.0 = ~0.36g safe controlled descent
              const collScale = (p.throttle >= 0.50)
                ? (1.0 + (p.throttle - 0.50) * 1.76)
                : (0.36 + (p.throttle / 0.50) * 0.64);
              const ceilH = sp.serviceCeilingM || 6200;
              p.serviceCeilingM = ceilH;
              const altRatioH = Math.max(0, (p.gy || 0) / ceilH);
              const airDensH = altRatioH > 0.85 ? Math.max(0.28, 1.0 - (altRatioH - 0.85) * 2.5) : 1.0;
              if (altRatioH > 1.0) {
                p._ceilOverSec = (p._ceilOverSec || 0) + stepDt;
                if (!p.ceilingFlameout && p._ceilOverSec > 5.0 && Math.random() < stepDt * 0.32) p.ceilingFlameout = true;
              } else {
                p._ceilOverSec = Math.max(0, (p._ceilOverSec || 0) - stepDt * 2.0);
                if (p.ceilingFlameout && altRatioH < 0.94) p.ceilingFlameout = false;
              }
              const totalLiftAcc = (p.ceilingFlameout ? 0.25 : 1.0) * (gAcc / tiltCos) * collScale * heliPwr * slingLiftMult * groundEffect * etlBoost * airDensH;

              // Vertical acceleration + gentle hover deadband damping near hover neutral collective
              let ay = totalLiftAcc * this._tmpUp.y - gAcc;
              const inHoverBand = Math.abs(p.throttle - hoverThrNeutral) < 0.055;
              const vDamp = braking ? 4.2 : (inHoverBand ? 2.8 : 0.95);
              p.vy = (p.vy + ay * stepDt) * Math.exp(-vDamp * stepDt);

              // Horizontal rotor-disk thrust vector!
              const horizBoost = (1.55 + ((sp.accel || 30) - 24) * 0.025) * slingAgilMult;
              const ax = braking ? 0 : (this._tmpUp.x * totalLiftAcc * horizBoost);
              const az = braking ? 0 : (this._tmpUp.z * totalLiftAcc * horizBoost);
              const dragLin = braking ? 3.9 : 0.34;
              const dragQuad = braking ? 0.02 : (0.0085 * (hSpdNow / Math.max(10, maxMsH)));
              const dragTotal = dragLin + dragQuad * hSpdNow;
              p.vx += (ax - p.vx * dragTotal) * stepDt;
              p.vz += (az - p.vz * dragTotal) * stepDt;
            } else {
              // Fuel-out Autorotation: survivable cushioned descent instead of brick nose-dive!
              p.vy = Math.max(-9.5, p.vy - 6.8 * stepDt);
              p.vx *= Math.exp(-0.55 * stepDt);
              p.vz *= Math.exp(-0.55 * stepDt);
            }

            const newHSpd = Math.hypot(p.vx, p.vz);
            if (newHSpd > maxMsH) {
              const sc = maxMsH / newHSpd;
              p.vx *= sc; p.vz *= sc;
            }
          }

          p.gx += p.vx * stepDt; p.gy += p.vy * stepDt; p.gz += p.vz * stepDt;
          p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
          p.speedKmh = p.speedMs * 3.6;
          p.gLoad = 1.0 + Math.min(1.8, Math.abs(p.heliRoll) * 1.45 + Math.max(0, p.vy) * 0.04);
          p.pitch = p.heliPitch; p.roll = p.heliRoll; p.yaw = p.heliYaw;
        } else if (p.vtolMode && sp.vtol && p.fuel > 0) {
          p.isStalling = false;
          // FALKE-140 VTOL HOVER PHYSICS (Fixed runway liftoff + Lift-Fan & Engine Health Scaling!)
          this._tmpE.setFromQuaternion(p.quat, "YXZ");
          let yv = this._tmpE.y;
          yv += ((ctrlYaw || -ctrlRoll * 0.75) * 1.25 * (0.35 + 0.65 * tailFrac)) * stepDt;
          const tRoll = ctrlRoll * 0.28 + (wLFrac - wRFrac) * 0.18;
          const tPitch = ctrlPitch * 0.22;
          this._tmpQ.setFromEuler(this._tmpE.set(tPitch, yv, tRoll, "YXZ"));
          p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 6.0));
          const vtolPwr = Math.max(0.12, liftFanFrac * (0.35 + 0.65 * avgEngFrac));
          const liftAcc = (p.throttle - 0.46) * 48.0 * vtolPwr;
          if (p.onGround && vtolLifting) {
            // Immediate clean breakaway from runway surface when throttling past 50% in VTOL Hover!
            p.onGround = false;
            p.vy = Math.max(p.vy, (p.throttle - 0.45) * 14.0 * vtolPwr);
          } else {
            p.vy = (p.vy + liftAcc * stepDt) * Math.exp(-1.85 * stepDt);
          }
          const fwdCmd = (ctrlPitch < 0 ? 1 : (ctrlPitch > 0 ? -1 : 0)) * 52 * vtolPwr;
          const sY = Math.sin(yv), cY = Math.cos(yv);
          const dragV = braking ? 3.8 : 1.4;
          p.vx += (sY * fwdCmd - p.vx * dragV) * stepDt;
          p.vz += (cY * fwdCmd - p.vz * dragV) * stepDt;
          p.gx += p.vx * stepDt; p.gy += p.vy * stepDt; p.gz += p.vz * stepDt;
          p.speedMs = Math.hypot(p.vx, p.vy, p.vz);
          p.speedKmh = p.speedMs * 3.6;
          p.gLoad = 1.0;
        } else {
          // TRUE 6-DOF QUATERNION AERODYNAMICS + PHYSICS-DERIVED MASS, INERTIA, WING LOADING & T/W!
          const aero = KK.computePlaneAero(sp, p, this._tmpAero || (this._tmpAero = {}));
          const tvcSpeedMult = (mods && mods.tvcCore && tvcFrac < 0.45) ? (0.80 + tvcFrac * 0.44) : 1.0;
          const tvcAgilMult  = (mods && mods.tvcCore && tvcFrac < 0.45) ? (0.68 + tvcFrac * 0.70) : 1.0;
          const maxMs = ((sp.maxKmh || 300) / 3.6) * tvcSpeedMult;
          const vneMs = ((sp.vneKmh || ((sp.maxKmh || 300) * 1.24)) / 3.6) * tvcSpeedMult;
          const cornerMs = ((sp.cornerKmh || ((sp.maxKmh || 300) * 0.62)) / 3.6);

          // Multi-Stage Flaps [Q]: 0=RAISED, 1=COMBAT (+18% turn), 2=TAKEOFF, 3=LANDING (auto-retract on overspeed!)
          let fStage = p.flapsStage || 0;
          if (!p.onGround && fStage > 0 && p.speedMs > maxMs * (fStage === 1 ? 0.74 : 0.56)) {
            p.flapsStage = 0; fStage = 0;
            if (isActive && game && game.ui) game.ui.toast("⚠ FLAPS AUTO-RETRACTED — Airspeed too high!", true);
          }
          const flapStallMult = fStage === 3 ? 0.76 : (fStage === 2 ? 0.84 : (fStage === 1 ? 0.90 : (p.gearDown ? 0.88 : 1.0)));
          const flapTurnBoost = fStage === 1 ? 1.18 : (fStage === 2 ? 1.10 : (fStage === 3 ? 1.04 : 1.0));
          const flapDrag      = fStage === 3 ? 0.24 : (fStage === 2 ? 0.14 : (fStage === 1 ? 0.08 : 0.0));

          const geSpan = Math.max(8.0, (sp.wingspan || 14.0) * 0.65);
          const geProx = (!p.onGround && (p.agl || 0) < geSpan) ? Math.max(0, 1.0 - (p.agl || 0) / geSpan) : 0.0;
          const baseStallMs = ((sp.stallKmh || 70) / 3.6) * aero.weightStallMult * flapStallMult * (1.0 - geProx * 0.12);
          const stallMs = baseStallMs / Math.max(0.46, Math.sqrt(Math.max(0.18, wingLiftFrac)));
          const takeoffMs = ((sp.takeoffKmh || 95) / 3.6) * aero.weightStallMult;

          // War Thunder Corner-Speed Authority Bell Curve + High-Speed Control Compression!
          let ctrlAuth;
          if (p.onGround) {
            ctrlAuth = Math.min(1, p.speedMs / Math.max(8, takeoffMs * 0.55));
          } else {
            const lowAuth = Math.min(1.0, p.speedMs / Math.max(12, cornerMs * 0.85));
            const cornerBonus = 1.0 + 0.14 * Math.exp(-Math.pow((p.speedMs - cornerMs) / Math.max(25, cornerMs * 0.45), 2));
            const compDrop = p.speedMs > maxMs * 0.88 ? Math.max(0.70, 1.0 - ((p.speedMs - maxMs * 0.88) / Math.max(40, vneMs - maxMs * 0.88)) * 0.30) : 1.0;
            ctrlAuth = Math.max(0.24, lowAuth * cornerBonus * compDrop);
          }
          const tailAuth = 0.24 + 0.76 * tailFrac;

          if (p.onGround) {
            // Ground Rollout: A/D steers nosewheel, ArrowDown rotates nose up for liftoff!
            const steer = ctrlYaw * (1.05 * Math.min(1, p.speedMs / 10 + 0.20)) * stepDt;
            this._tmpQ2.setFromAxisAngle(this._tmpUp.set(0, 1, 0), steer);
            p.quat.premultiply(this._tmpQ2).normalize();

            if (p.speedMs >= takeoffMs * aero.rotThreshold && ctrlPitch < 0) {
              const dp = ctrlPitch * aero.pitchRate * aero.rotRateMult * tailAuth * stepDt;
              this._tmpQ2.setFromAxisAngle(this._tmpRight.set(1, 0, 0), dp);
              p.quat.multiply(this._tmpQ2).normalize();
            }
            p.angRoll = 0; p.angPitch = 0; p.angYaw = 0; p.gLoad = 1.0; p.glocTimer = 0;
            p.pilotGStamina = Math.min(1.0, (p.pilotGStamina !== undefined ? p.pilotGStamina : 1.0) + stepDt * 0.45);
            p.blackoutLevel = Math.max(0, (p.blackoutLevel || 0) - stepDt * 1.5);
            p.redoutLevel = Math.max(0, (p.redoutLevel || 0) - stepDt * 1.5);
            p.aoaDeg = 0; p.buffetLevel = 0; p._velDir = null;
          } else {
            // FULL 360° UNRESTRICTED FLIGHT ROTATIONS IN LOCAL AIRCRAFT FRAME (Physics-Derived Inertia & Authority!)
            const wingDiff = wLFrac - wRFrac;
            const wingRollTorque = wingDiff * (sp.military ? 0.78 : 0.92) * (0.60 + 0.40 * Math.min(1.2, stallMs / Math.max(12, p.speedMs)));
            const engYawPull = p.isTwinEng ? engAsymTorque * 0.30 * Math.max(0.15, p.throttle) : 0;
            const tailFlutter = (tailFrac < 0.45 ? Math.sin(performance.now() * 0.014) * (0.45 - tailFrac) * 0.50 : 0)
              + ((mods && mods.avionics && avionicsFrac < 0.40) ? Math.sin(performance.now() * 0.009) * 0.12 : 0);

            // Real G-LOC / Blackout control authority loss
            if (p.glocTimer === undefined) p.glocTimer = 0;
            if (p.glocRecoveryCd === undefined) p.glocRecoveryCd = 0;
            if (p.glocRecoveryCd > 0) p.glocRecoveryCd = Math.max(0, p.glocRecoveryCd - stepDt);
            if (p.glocTimer > 0) {
              p.glocTimer = Math.max(0, p.glocTimer - stepDt);
              if (p.glocTimer <= 0) {
                // Pilot regains consciousness: clear blackout & grant 4s grace so G-LOC never loops infinitely
                p.glocRecoveryCd = 4.0;
                p.pilotGStamina = Math.max(p.pilotGStamina || 0, 0.58);
                p.blackoutLevel = 0.42;
                p.redoutLevel = 0.25;
              }
            }
            const maxGLocVisual = Math.max(p.blackoutLevel || 0, p.redoutLevel || 0);
            const gCtrlScale = p.glocTimer > 0
              ? 0.0
              : (maxGLocVisual > 0.55 ? Math.max(0.16, 1.0 - (maxGLocVisual - 0.55) * 1.85) : 1.0);
            const effRoll  = ctrlRoll  * gCtrlScale;
            const effPitch = ctrlPitch * gCtrlScale;
            const effYaw   = ctrlYaw   * gCtrlScale;

            const rollCtrlScale = (0.45 + 0.55 * wingLiftFrac) * tvcAgilMult;
            const tRollRate  = effRoll  * aero.rollRate  * ctrlAuth * rollCtrlScale + wingRollTorque;
            const tPitchRate = effPitch * aero.pitchRate * ctrlAuth * tailAuth * flapTurnBoost * tvcAgilMult + tailFlutter;
            const tYawRate   = effYaw   * aero.turnRate  * 0.72 * ctrlAuth * tailAuth + engYawPull;

            p.angRoll  += (tRollRate  - p.angRoll)  * Math.min(1, stepDt * aero.rollResp);
            p.angPitch += (tPitchRate - p.angPitch) * Math.min(1, stepDt * aero.pitchResp);
            p.angYaw   += (tYawRate   - p.angYaw)   * Math.min(1, stepDt * aero.yawResp);

            this._tmpQ2.setFromEuler(this._tmpE.set(p.angPitch * stepDt, p.angYaw * stepDt, p.angRoll * stepDt, "YXZ"));
            p.quat.multiply(this._tmpQ2).normalize();

            if (input.autopilotHold && p.glocTimer <= 0) {
              this._tmpE.setFromQuaternion(p.quat, "YXZ");
              this._tmpE.z *= Math.exp(-2.4 * stepDt);
              this._tmpE.x *= Math.exp(-1.5 * stepDt);
              p.quat.setFromEuler(this._tmpE);
            }

            this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
            this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();
            // Subtle coordinated bank turn assist scaled by physics-derived turnRate
            const liftYawDelta = (this._tmpUp.x * this._tmpFwd.z - this._tmpUp.z * this._tmpFwd.x);
            this._tmpQ2.setFromAxisAngle(this._tmpV3.set(0, 1, 0), +liftYawDelta * aero.turnRate * 0.35 * ctrlAuth * Math.max(0.35, wingLiftFrac) * stepDt);
            p.quat.premultiply(this._tmpQ2).normalize();

            // TRUE SIGNED NORMAL G-LOAD (-5G to +12.5G) & GRADUAL PILOT G-LOC / REDOUT!
            const gravUp = this._tmpUp.y;
            const centripetalUp = (-p.angPitch * p.speedMs) / 9.81;
            p.gLoad = Math.max(-5.0, Math.min(12.5, gravUp + centripetalUp));
            const gLimP = sp.gLimitPos || 8.5;
            const gLimN = sp.gLimitNeg || -3.0;
            if (p.pilotGStamina === undefined) p.pilotGStamina = 1.0;
            if (p.blackoutLevel === undefined) p.blackoutLevel = 0;
            if (p.redoutLevel === undefined) p.redoutLevel = 0;
            if (p.gLoad > 5.4) {
              p.pilotGStamina = Math.max(0, p.pilotGStamina - ((p.gLoad - 5.2) * 0.085) * stepDt);
              if (isActive && game && game.audio && game.audio.playGStrain && Math.random() < stepDt * 1.4) {
                game.audio.playGStrain(Math.min(1, (p.gLoad - 5.0) / 4.5));
              }
            } else if (p.gLoad < -2.4) {
              p.pilotGStamina = Math.max(0, p.pilotGStamina - ((-p.gLoad - 2.3) * 0.11) * stepDt);
            } else {
              p.pilotGStamina = Math.min(1.0, p.pilotGStamina + 0.26 * stepDt);
            }
            // Gradual blackout (positive G fatigue) and separate gradual redout (strong negative G < -2.35G only!)
            const tgtBlack = p.glocTimer > 0 ? 1.0 : (p.gLoad > 2.5 ? Math.max(0, Math.min(1, (0.76 - p.pilotGStamina) / 0.76)) : 0);
            p.blackoutLevel += (tgtBlack - p.blackoutLevel) * (1.0 - Math.exp(-(tgtBlack > p.blackoutLevel ? 2.4 : 1.8) * stepDt));
            if (p.gLoad < -2.35) {
              p.redoutLevel = Math.min(1.0, p.redoutLevel + ((-p.gLoad - 2.30) * 0.28) * stepDt);
            } else {
              p.redoutLevel = Math.max(0.0, p.redoutLevel - 0.65 * stepDt);
            }
            // Trigger full G-LOC unconsciousness when stamina bottoms out or blackout/redout saturates
            if (p.glocTimer <= 0 && p.glocRecoveryCd <= 0 && (p.blackoutLevel >= 0.94 || p.redoutLevel >= 0.94 || (p.pilotGStamina <= 0.03 && Math.abs(p.gLoad) > 5.5))) {
              p.glocTimer = 2.8;
              p.blackoutLevel = 1.0;
              if (isActive && game && game.audio && game.audio.playGStrain) game.audio.playGStrain(1.0);
            }
            // Over-G structural stress warning & buffet above aircraft G-limit
            if (p.gLoad > gLimP || p.gLoad < gLimN) {
              p.buffetLevel = Math.max(p.buffetLevel || 0, 0.55);
            }
          }

          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
          this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat).normalize();

          // REALISTIC ENERGY FIGHTING: 9.81 m/s² Gravity, T/W Thrust, Quadratic Drag (v²) & Induced Turn Drag!
          const brakeMassScale = aero.brakeMassScale;
          const gearDrag = p.gearDown ? 0.15 : 0.0;
          const dmgDrag = (1.0 - wingLiftFrac) * 0.22 + ((p.onWater && mods && mods.pontoons && pontoonFrac < 0.45) ? 0.55 : 0);
          const airbrakeDrag = p.airbraking ? (11.5 + 20.0 * Math.min(1.0, p.speedMs / 100.0)) * (0.45 + 0.55 * brakeMassScale) : 0.0;
          const wheelBrakeDrag = p.groundBraking ? (30.0 * brakeMassScale) : 0.0;
          const rudderSlipDrag = (!p.onGround && Math.abs(p.angYaw || 0) > 0.06) ? Math.abs(p.angYaw) * p.speedMs * 0.10 : 0.0;
          const gAbs = Math.abs(p.gLoad || 1.0);
          const energyRet = sp.energyRetention || 0.80;
          const gBleedDrag = (!p.onGround && gAbs > 1.45) ? Math.pow(gAbs - 1.35, 1.55) * (4.6 - energyRet * 1.9) : 0.0;
          const ordDrag = Math.min(0.28, p.ordnanceDrag || 0); // Internal bays contribute 0.000 drag!
          const effMaxMs = maxMs * Math.max(0.35, 1.0 - gearDrag - flapDrag - dmgDrag - ordDrag * 0.55);
          // Fixed Bug #1: use sp.maxKmh (not sp.maxSpeedKmh!)
          const ceilM = sp.serviceCeilingM || (sp.devOnly || (sp.maxKmh || 0) >= 2400 ? 26000 : (sp.military ? 18500 : ((sp.wingspan || 16) > 35 ? 13500 : 7500)));
          p.serviceCeilingM = ceilM;
          const altRatio = Math.max(0, (p.gy || 0) / Math.max(1000, ceilM));
          const airDensMult = altRatio > 0.85 ? Math.max(0.18, 1.0 - (altRatio - 0.85) * 2.8) : 1.0;
          if (altRatio > 1.0) {
            p._ceilOverSec = (p._ceilOverSec || 0) + stepDt;
            if (!p.ceilingFlameout && p._ceilOverSec > 4.5 && Math.random() < stepDt * (0.28 + (altRatio - 1.0) * 1.6)) {
              p.ceilingFlameout = true;
            }
          } else {
            p._ceilOverSec = Math.max(0, (p._ceilOverSec || 0) - stepDt * 2.0);
            if (p.ceilingFlameout && altRatio < 0.94) p.ceilingFlameout = false;
          }
          let abBoost = 1.0;
          if (p.throttle > 1.0) {
            if (sp.engineType === "afterburner") {
              const abFrac = Math.min(1.0, (p.throttle - 1.0) / 0.15);
              abBoost = 1.0 + abFrac * 0.58; // Realistic reheat surge (+58% thrust -> ~26% higher top speed & fierce climb!)
            } else {
              const wepFrac = Math.min(1.0, (p.throttle - 1.0) / 0.10);
              abBoost = 1.0 + wepFrac * 0.22;
            }
          }
          const thrustAcc = (p.fuel > 0 && !p.ceilingFlameout ? Math.min(1.0, p.throttle) * abBoost * aero.accelMs2 * avgEngFrac * airDensMult : 0);
          const vRatio = p.speedMs / Math.max(1, effMaxMs);
          // Quadratic parasitic drag (v²): gliding & boom-and-zoom dives retain speed realistically!
          const aeroDrag = (vRatio * vRatio) * aero.accelMs2 * (0.94 + gearDrag + flapDrag + dmgDrag + ordDrag * 1.35) * (1.16 - energyRet * 0.26);
          const gravAcc = p.onGround ? 0 : (-this._tmpFwd.y * 9.81);
          const totalAcc = thrustAcc - aeroDrag - gBleedDrag - rudderSlipDrag - airbrakeDrag - wheelBrakeDrag + gravAcc;

          const abVneCap = (sp.engineType === "afterburner" && p.throttle > 1.0) ? (vneMs * 1.24) : (vneMs * 1.06);
          p.speedMs = Math.max(0, Math.min(abVneCap, p.speedMs + totalAcc * stepDt));
          if (p.groundBraking && p.speedMs < 1.2) p.speedMs = 0;
          p.speedKmh = p.speedMs * 3.6;

          // Overspeed Vne airframe flutter / buffet!
          if (!p.onGround && p.speedMs > vneMs * 0.93) {
            const ovF = Math.min(1.0, (p.speedMs - vneMs * 0.93) / Math.max(15, vneMs * 0.13));
            p.buffetLevel = Math.max(p.buffetLevel || 0, ovF * 0.85);
            p.overspeedSec = (p.overspeedSec || 0) + stepDt;
            if (isActive && game && game.audio && game.audio.playOverspeedFlutter && Math.random() < stepDt * 4.5) {
              game.audio.playOverspeedFlutter(ovF);
            }
          } else {
            p.overspeedSec = Math.max(0, (p.overspeedSec || 0) - stepDt * 2.0);
            p.buffetLevel = Math.max(0, (p.buffetLevel || 0) - stepDt * 2.5);
          }

          if (p.airbraking && game && p.speedKmh > 140) {
            game.cameraShake = Math.max(game.cameraShake || 0, 0.08);
          }
          if (p.groundBraking && p.speedKmh > 25 && this._brakeSmokeCd <= 0 && game && game.particles) {
            this._brakeSmokeCd = 0.055;
            game.particles.emitRGB(p.gx, p.gy - sp.gearHeight + 0.3, p.gz, (Math.random() - 0.5) * 2, 1.8, (Math.random() - 0.5) * 2, 0.85, 0.85, 0.88, 1.3, 0.0, 1.2);
          }

          // PSEUDO-AoA VELOCITY VECTOR LAG (eliminates nose-on-rails stiffness & gives turns physical bite!)
          if (!p._velDir) p._velDir = this._tmpFwd.clone();
          if (p.onGround || p.speedMs < 5) {
            p._velDir.copy(this._tmpFwd);
            p.aoaDeg = 0;
          } else {
            const liftChaseRate = (3.6 + ctrlAuth * 2.6) * flapTurnBoost * Math.max(0.35, wingLiftFrac);
            p._velDir.lerp(this._tmpFwd, Math.min(1, stepDt * liftChaseRate)).normalize();
            const sinAoa = Math.max(-1, Math.min(1, -p._velDir.dot(this._tmpUp)));
            p.aoaDeg = Math.asin(sinAoa) * (180 / Math.PI);
          }

          let sinkVy = 0;
          if (!p.onGround && wingLiftFrac < 0.82) {
            const liftSpdBoost = Math.min(1.0, p.speedMs / Math.max(15, stallMs * 1.35));
            sinkVy -= (1.0 - wingLiftFrac) * (1.0 - liftSpdBoost * 0.78) * 12.0;
          }
          const critAoa = sp.military ? 22.0 : 17.0;
          const isAoaStall = !p.onGround && !p.vtolMode && Math.abs(p.aoaDeg || 0) > critAoa && p.speedMs < cornerMs * 0.95;
          const isStallingNow = !p.onGround && !p.vtolMode && (p.speedMs < stallMs || isAoaStall);
          p.isStalling = isStallingNow;
          if (isStallingNow) {
            const axX = this._axisX || (this._axisX = new THREE.Vector3(1, 0, 0));
            const axZ = this._axisZ || (this._axisZ = new THREE.Vector3(0, 0, 1));
            const stallDef = Math.max(
              isAoaStall ? 0.35 : 0,
              Math.min(1.0, (stallMs - p.speedMs) / Math.max(1, stallMs))
            );
            p.buffetLevel = Math.max(p.buffetLevel || 0, stallDef * 0.75);
            const geSinkMult = 1.0 - geProx * 0.45;
            sinkVy -= Math.pow(stallDef, 1.35) * 13.5 * geSinkMult;
            if (this._tmpFwd.y > -0.58) {
              this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
              const invSign = this._tmpUp.y >= -0.05 ? 1 : -1;
              const noseDropRate = (0.14 + Math.pow(stallDef, 1.2) * 0.85) * stepDt * invSign;
              this._tmpQ.setFromAxisAngle(axX, noseDropRate);
              p.quat.multiply(this._tmpQ);
            }
            // Asymmetric wing-drop incipient spin tendency!
            const dropDir = (wLFrac < wRFrac) ? -1 : ((p.angRoll >= 0) ? 1 : -1);
            const wingDrop = (dropDir * 0.38 + Math.sin(performance.now() * 0.015) * 0.25) * stallDef * stepDt;
            this._tmpQ.setFromAxisAngle(axZ, wingDrop);
            p.quat.multiply(this._tmpQ).normalize();
            this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
            if (this._stallBeepCd <= 0 && stallDef > 0.06 && game && game.audio && game.audio.playStallBeep) {
              game.audio.playStallBeep();
              this._stallBeepCd = 0.42;
            }
          }
          // Hurricane & Tornado aerodynamic forces on aircraft (#27)!
          let wxDrift = 0, wyDrift = 0, wzDrift = 0;
          const massResist = Math.max(0.32, Math.min(1.0, Math.pow(20000 / Math.max(1000, aero.massKg), 0.30)));
          if (game && game.weather && !p.onGround) {
            const effH = game.weather.effHurr || 0;
            if (effH > 0.08) {
              wxDrift += (game.weather.windX || 0) * effH * 0.85 * massResist;
              wzDrift += (game.weather.windZ || 0) * effH * 0.85 * massResist;
              const tNowW = performance.now() * 0.005;
              wyDrift += Math.sin(tNowW * 1.7 + p.gx * 0.02) * effH * 9.5 * massResist;
              const hRoll = Math.sin(tNowW * 2.3) * effH * 0.45 * massResist * stepDt;
              this._tmpQ2.setFromAxisAngle(this._tmpV3.set(0, 0, 1), hRoll);
              p.quat.multiply(this._tmpQ2).normalize();
              if (isActive && game) game.cameraShake = Math.max(game.cameraShake || 0, effH * 0.35);
            }
          }
          if (game && game.hazards && game.hazards.tornado && game.hazards.tornado.active) {
            const tn = game.hazards.tornado;
            const dTn = Math.hypot(p.gx - tn.gx, p.gz - tn.gz);
            if (dTn < 260) {
              const pullT = Math.pow(1.0 - dTn / 260, 1.5) * massResist;
              const nxT = (tn.gx - p.gx) / Math.max(1, dTn), nzT = (tn.gz - p.gz) / Math.max(1, dTn);
              wxDrift += (nxT * 28 - nzT * 42) * pullT;
              wzDrift += (nzT * 28 + nxT * 42) * pullT;
              wyDrift += (24 * pullT);
              this._tmpQ2.setFromAxisAngle(this._tmpV3.set(0, 0, 1), (Math.random() - 0.5) * pullT * 2.2 * stepDt);
              p.quat.multiply(this._tmpQ2).normalize();
              if (isActive && game) game.cameraShake = Math.max(game.cameraShake || 0, pullT * 0.75);
            }
          }
          p.vx = p._velDir.x * p.speedMs + wxDrift;
          p.vy = p._velDir.y * p.speedMs + sinkVy + wyDrift;
          p.vz = p._velDir.z * p.speedMs + wzDrift;

          if (p.onGround && (p.groundBraking || p.throttle < 0.25 || p.speedMs < takeoffMs * 0.88 || p.vy < 1.5)) p.vy = 0;
          p.gx += p.vx * stepDt;
          p.gy += p.vy * stepDt;
          p.gz += p.vz * stepDt;
        }
      } else if (!p.onGround) {
        // REALISTIC PILOTLESS AIRBORNE PHYSICS (Exiting mid-air NEVER freezes the plane in the sky!)
        // Engines gradually spool down, aircraft noses into a ballistic glide/dive until ground/water impact -> FIREBALL!
        p.throttle *= Math.exp(-0.22 * stepDt);
        p.vtolMode = false;
        p.airbraking = false;
        p.groundBraking = false;
        const maxMs = (sp.maxKmh || 300) / 3.6;
        // Slowly pitch nose downward under unpiloted gravity
        this._tmpQ2.setFromAxisAngle(this._tmpRight.set(1, 0, 0), 0.16 * stepDt);
        p.quat.multiply(this._tmpQ2).normalize();
        this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
        const gravAcc = -this._tmpFwd.y * 19.5;
        const dragAcc = (p.speedMs / Math.max(1, maxMs)) * (sp.accel || 22) * 0.72;
        p.speedMs = Math.max(24, Math.min(maxMs * 1.15, p.speedMs + (p.throttle * (sp.accel || 22) - dragAcc + gravAcc) * stepDt));
        p.speedKmh = p.speedMs * 3.6;
        p.vx = this._tmpFwd.x * p.speedMs;
        p.vy = this._tmpFwd.y * p.speedMs - 9.8 * stepDt * 2.2;
        p.vz = this._tmpFwd.z * p.speedMs;
        p.gx += p.vx * stepDt;
        p.gy += p.vy * stepDt;
        p.gz += p.vz * stepDt;
      } else {
        // Parked on runway: gently coast to a complete stop
        p.throttle *= Math.exp(-2.8 * stepDt);
        p.speedMs *= Math.exp(-1.8 * stepDt);
        if (p.speedMs < 0.35) p.speedMs = 0;
        p.speedKmh = p.speedMs * 3.6;
        this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat).normalize();
        p.vx = this._tmpFwd.x * p.speedMs;
        p.vy = 0;
        p.vz = this._tmpFwd.z * p.speedMs;
        p.gx += p.vx * stepDt;
        p.gz += p.vz * stepDt;
        p.airbraking = false; p.groundBraking = false;
      }

      // Extract Euler angles (yaw/pitch/roll) from Quaternion for HUD, Camera & Multiplayer sync
      this._tmpE.setFromQuaternion(p.quat, "YXZ");
      p.pitch = this._tmpE.x;
      p.yaw   = this._tmpE.y;
      p.roll  = this._tmpE.z;

      // 1. SWEPT MECHA & SOLID BUILDING COLLISIONS (Substepped to prevent Mach 2.4 tunneling; includes pilotless airborne planes!)
      const checkCol = (isActive || !p.onGround) && (p.spawnGrace || 0) <= 0 && !p.crashed;
      if (checkCol) {
        const moveDist = Math.hypot(p.gx - prevGx, p.gy - prevGy, p.gz - prevGz);
        const colSteps = Math.max(1, Math.min(6, Math.ceil(moveDist / 6.0)));
        const hasMecha = !!(game && game.savannaMechas && game.savannaMechas.checkPlaneCollision);
        const hasBldg = !!(this.world && this.world.getNearbyBuildingColliders);
        const pRad = Math.max(3.8, (sp.wingspan || 11.0) * 0.32);
        const bCols = hasBldg
          ? this.world.getNearbyBuildingColliders((prevGx + p.gx) * 0.5, (prevGz + p.gz) * 0.5, pRad + moveDist * 0.5 + 4.0)
          : null;
        let crashedCol = false;
        for (let cs = 1; cs <= colSteps; cs++) {
          const t = cs / colSteps;
          const sx = prevGx + (p.gx - prevGx) * t;
          const sy = prevGy + (p.gy - prevGy) * t;
          const sz = prevGz + (p.gz - prevGz) * t;
          if (hasMecha) {
            const hitM = game.savannaMechas.checkPlaneCollision(sx, sy, sz, 6.5, game.particles, game.audio, game);
            if (hitM) {
              p.gx = sx; p.gy = sy; p.gz = sz;
              this._crashPlane(p, `COLLISION WITH ${hitM.name || "EINHEIT TITAN"}`, game);
              crashedCol = true;
              break;
            }
          }
          if (bCols && bCols.length > 0) {
            let hitB = null;
            for (let bi = 0; bi < bCols.length; bi++) {
              const b = bCols[bi];
              if (sy - 1.6 > b.yMax || sy + 2.2 < b.yMin) continue;
              if (sx + pRad < b.minX || sx - pRad > b.maxX) continue;
              if (sz + pRad < b.minZ || sz - pRad > b.maxZ) continue;
              hitB = b;
              break;
            }
            if (hitB) {
              p.gx = sx; p.gy = sy; p.gz = sz;
              this._crashPlane(p, `COLLISION WITH ${(hitB.label || "BUILDING").toUpperCase()}`, game);
              crashedCol = true;
              break;
            }
          }
        }
        if (crashedCol) continue;
      }

      // 2. GROUND, WATER SURFACE, UNEVEN SLOPE ALIGNMENT, OLEO SUSPENSION & DESTRUCTIVE CRASH CHECK!
      const gInfo = this.world.getTerrainInfo(p.gx, p.gz, false);
      const nextGroundY = gInfo.height;
      const rc = this.world.getRiverChannel ? this.world.getRiverChannel(p.gx, p.gz) : null;
      const overRiver = !!(rc && rc.seg && rc.dist < rc.seg.halfWidth + 1.5 && nextGroundY < rc.waterY + 0.25);
      const overRiverFx = !!(rc && rc.seg && rc.dist < rc.seg.halfWidth + 14);
      const overOcean = (nextGroundY < seaL - 0.25);
      const overWater = overOcean || overRiver;
      const overWaterFx = overOcean || overRiverFx;
      const waterSurfY = (overRiver || overRiverFx) ? Math.max(seaL, rc.waterY) : seaL;
      // Always clamp surface height to water level over ocean/rivers so non-amphibious planes cannot fly underwater!
      let nextSurfY = overWater ? Math.max(nextGroundY, waterSurfY + (sp.amphibious ? 0.15 : 0.0)) : nextGroundY;
      if (game && game.housingDistrict && game.housingDistrict.getHelipadSurfaceY) {
        const hpY = game.housingDistrict.getHelipadSurfaceY(p.gx, p.gz, p.gy);
        if (hpY !== null && hpY > nextSurfY) nextSurfY = hpY;
      }
      // v21.0.4 Exact 3-point taildragger height offset (-0.34m at rest -> +0.09m as tail lifts on takeoff roll!)
      let tdHOff = 0;
      if (sp.isTaildragger && p.gearDown) {
        const toMsTd = (sp.takeoffKmh || 76) / 3.6;
        const tailLiftTd = Math.max(0, Math.min(1, (p.speedMs - toMsTd * 0.42) / (toMsTd * 0.44)));
        tdHOff = -0.34 * (1.0 - tailLiftTd) + 0.09 * tailLiftTd;
      }
      const floorY = nextSurfY + (p.gearDown ? (sp.gearHeight + tdHOff) : (sp.amphibious ? 1.85 : 1.05));
      p.agl = Math.max(0, p.gy - floorY);

      const groundSnapTol = p.onGround ? 0.55 : 0.14;
      // Prevent clipping beneath runway/terrain during a last-second landing flare
      if (p.gy < floorY && !vtolLifting && p.vy > 0.35) {
        p.gy = floorY;
      }
      if (p.gy <= floorY + groundSnapTol && !vtolLifting && p.vy <= 0.35) {
        const impactVy = Math.abs(p.vy);
        this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
        const invertedHit = (this._tmpUp.y < 0.25);

        // TIERED LANDING & CRASH CONDITIONS (Respect 1.5s spawnGrace so freshly spawned planes never explode on runway!)
        if (!p.onGround && !(p.spawnGrace > 0)) {
          if (p.brokenUp) {
            this._crashPlane(p, p.breakupReason || "AIRFRAME BREAKUP IMPACT", game);
            continue;
          }
          if (!isActive) {
            this._crashPlane(p, "PILOTLESS CRASH", game);
            continue;
          }
          if (overWater && (!sp.amphibious || (mods && mods.pontoons && pontoonFrac < 0.30))) {
            this._crashPlane(p, sp.amphibious ? "PONTOONS DESTROYED — WATER FLOODING" : "WATER IMPACT", game);
            continue;
          }
          if (invertedHit) {
            this._crashPlane(p, "INVERTED GROUND IMPACT", game);
            continue;
          }
          const isBellyTouch = (!p.gearDown && !sp.amphibious && !sp.isHelicopter && p.speedMs > 24);
          const maxSurvivableVy = sp.isHelicopter ? 22.0 : 24.0;
          if (isBellyTouch && impactVy > 12.5) {
            this._crashPlane(p, "GEAR-UP BELLY CRASH", game);
            continue;
          }
          if (impactVy > maxSurvivableVy) {
            this._crashPlane(p, "HARD IMPACT", game);
            continue;
          }
          // Survivable Gear-Up Belly Landing OR Hard Landing (14.5..24 m/s): hull damage + sparks + warning instead of instant fireball!
          if (isBellyTouch || impactVy > 14.5) {
            const maxHpVal = p.maxHp || 120;
            const dmgFrac = isBellyTouch
              ? (0.24 + Math.min(0.28, (impactVy / 12.5) * 0.28))
              : (0.12 + Math.min(0.42, ((impactVy - 14.5) / Math.max(1, maxSurvivableVy - 14.5)) * 0.42));
            const dmgAmt = Math.max(8, Math.round(maxHpVal * dmgFrac));
            p.hp = Math.max(0, (p.hp !== undefined ? p.hp : maxHpVal) - dmgAmt);
            if (isBellyTouch) p.speedMs *= 0.72;
            if (game && game.particles) {
              for (let spk = 0; spk < 8; spk++) {
                game.particles.emitRGB(
                  p.gx + (Math.random() - 0.5) * 3.0, nextSurfY + 0.35, p.gz + (Math.random() - 0.5) * 3.0,
                  (Math.random() - 0.5) * 9, 2.5 + Math.random() * 5.0, (Math.random() - 0.5) * 9,
                  1.0, 0.72, 0.22, 1.15, -9.5, 0.75
                );
              }
            }
            if (game && game.audio && game.audio.playImpact) game.audio.playImpact(0.85);
            if (game) game.cameraShake = Math.max(game.cameraShake || 0, 0.65);
            if (p.hp <= 0) {
              this._crashPlane(p, isBellyTouch ? "GEAR-UP BELLY CRASH" : "HARD IMPACT", game);
              continue;
            }
            if (game && game.ui) {
              game.ui.toast(
                isBellyTouch
                  ? `⚠ GEAR-UP BELLY LANDING (-${dmgAmt} HP)! Lower landing gear [G] before touchdown!`
                  : `⚠ HARD LANDING (-${dmgAmt} HP, ${impactVy.toFixed(1)} m/s)! Flare earlier to soften touchdown!`,
                true
              );
            }
          }
        }

        // SAFE TOUCHDOWN -> 3-POINT UNEVEN TERRAIN SLOPE ALIGNMENT & SPRING-DAMPER OLEO COMPRESSION!
        if (!p.onGround && impactVy > 1.2) {
          const shock = Math.min(1.0, impactVy / 10.5);
          const rollBias = Math.max(-0.35, Math.min(0.35, p.roll || 0));
          p.gearComp.nose = Math.min(1.0, p.gearComp.nose + shock * 0.85);
          p.gearComp.left = Math.min(1.0, p.gearComp.left + shock * (0.95 + rollBias));
          p.gearComp.right = Math.min(1.0, p.gearComp.right + shock * (0.95 - rollBias));
          if (game && game.audio && game.audio.playImpact) game.audio.playImpact(Math.min(0.65, impactVy * 0.06));
          if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
            // Twin main-gear touchdown rubber smoke puffs!
            const sYt = Math.sin(p.yaw), cYt = Math.cos(p.yaw);
            const tSpan = Math.min(2.8, sp.wingspan * 0.16);
            const tdY = floorY - sp.gearHeight + 0.25;
            const puffs = overWater ? 2 : 3;
            for (let tp = 0; tp < puffs; tp++) {
              const side = (tp % 2 === 0) ? 1 : -1;
              game.particles.emitRGB(
                p.gx + cYt * tSpan * side, tdY, p.gz - sYt * tSpan * side,
                -sYt * (2 + Math.random() * 3), 1.4 + Math.random() * 1.4, -cYt * (2 + Math.random() * 3),
                overWater ? 0.80 : 0.90, overWater ? 0.92 : 0.90, overWater ? 1.0 : 0.92,
                1.25, -0.5, 1.8
              );
            }
          }
          if (isActive && game) {
            game.cameraShake = Math.max(game.cameraShake || 0, Math.min(0.42, shock * 0.38));
          }
          if (p.wasAirborne && p.maxAltThisFlight >= 55 && isActive && game && game.progression) {
            p.wasAirborne = false;
            if (overWater && sp.amphibious) game.progression.unlock("water_skimmer");
            else game.progression.unlock("butter_landing");
            if (mods && ((mods.wingL && mods.wingL.hp <= 0) || (mods.wingR && mods.wingR.hp <= 0) || (mods.engineL && mods.engineL.hp <= 0) || (mods.engineR && mods.engineR.hp <= 0))) {
              game.progression.unlock("wing_miracle");
            }
            if ((p.fuel / Math.max(1, p.fuelCapacity)) < 0.15 || (mods && mods.fuelTank && mods.fuelTank.hp < 65)) {
              game.progression.unlock("fuel_leaker");
            }
            p.maxAltThisFlight = 0;
          }
        }

        p.gy = floorY;
        p.onGround = true;
        p.onWater = overWater && sp.amphibious;
        if (p.vy < 0) p.vy = 0;

        // Sample terrain heights at Nose (+Z), Left Main (+X), and Right Main (-X) to tilt chassis onto uneven ground!
        const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw);
        const fSpan = sp.length * 0.32, wSpan = Math.min(3.5, sp.wingspan * 0.22);
        const hNose = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx + sY * fSpan, p.gz + cY * fSpan, false).height;
        const hTail = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx - sY * fSpan, p.gz - cY * fSpan, false).height;
        const hLeft = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx + cY * wSpan, p.gz - sY * wSpan, false).height;
        const hRght = p.onWater ? waterSurfY : this.world.getTerrainInfo(p.gx - cY * wSpan, p.gz + sY * wSpan, false).height;

        const slopePitch = -Math.atan2(hNose - hTail, fSpan * 2);
        const slopeRoll  =  Math.atan2(hLeft - hRght, wSpan * 2);

        // REAL PHYSICS-BASED GROUND SUSPENSION & WEIGHT TRANSFER (Like Cars — ZERO nose dip at 0 km/h!)
        const longDecel = (prevSpeedMs - p.speedMs) / stepDt; // Only >0 when ACTUALLY decelerating from motion!
        const brakeTorque = (p.speedMs > 0.6 && longDecel > 0.2) ? Math.min(0.065, longDecel * 0.0022) : 0;
        const accelSquat  = (p.speedMs > 0.6 && longDecel < -0.5) ? Math.max(-0.042, longDecel * 0.0014) : 0;
        const latRollBias = (p.speedMs > 2.0) ? Math.max(-0.06, Math.min(0.06, -ctrlYaw * Math.min(1, p.speedMs / 35) * 0.045)) : 0;

        // Smooth damped harmonic spring-damper for chassis pitch & roll suspension
        const targetSuspP = brakeTorque + accelSquat;
        const targetSuspR = latRollBias;
        p.suspPitchVel += ((targetSuspP - (p.suspPitch || 0)) * 34.0 - (p.suspPitchVel || 0) * 8.5) * stepDt;
        p.suspPitch = (p.suspPitch || 0) + p.suspPitchVel * stepDt;
        p.suspRollVel  += ((targetSuspR - (p.suspRoll  || 0)) * 32.0 - (p.suspRollVel  || 0) * 8.2) * stepDt;
        p.suspRoll  = (p.suspRoll  || 0) + p.suspRollVel  * stepDt;

        let gearBiasPitch = 0;
        if (sp.isTaildragger && !p.onWater) {
          const toMs = (sp.takeoffKmh || 76) / 3.6;
          const tailLiftFrac = Math.max(0, Math.min(1, (p.speedMs - toMs * 0.42) / (toMs * 0.44)));
          gearBiasPitch = (sp.groundPitchRad !== undefined ? sp.groundPitchRad : -0.184) * (1.0 - tailLiftFrac);
        }
        const wantPitch = (p.speedMs >= (sp.takeoffKmh || 95) / 3.6 * 0.72 && ctrlPitch < 0)
          ? Math.min(slopePitch + gearBiasPitch, p.pitch)
          : (slopePitch + gearBiasPitch + p.suspPitch);
        this._tmpQ.setFromEuler(this._tmpE.set(wantPitch, p.yaw, slopeRoll + p.suspRoll, "YXZ"));
        p.quat.slerp(this._tmpQ, Math.min(1, stepDt * 8.5));

        // Individual oleo suspension compression driven by real slope + weight transfer (ZERO fake jump at 0 km/h!)
        const diveLoad = Math.max(0, p.suspPitch * 7.5);
        const rollLoad = p.suspRoll * 5.0;
        const bumpL = Math.max(0, Math.min(1, 0.20 + (hLeft - nextGroundY) * 0.35 + Math.max(0, -rollLoad)));
        const bumpR = Math.max(0, Math.min(1, 0.20 + (hRght - nextGroundY) * 0.35 + Math.max(0,  rollLoad)));
        const bumpN = Math.max(0, Math.min(1, 0.20 + (hNose - nextGroundY) * 0.35 + diveLoad));
        p.gearComp.left  += (bumpL - p.gearComp.left)  * Math.min(1, stepDt * 12);
        p.gearComp.right += (bumpR - p.gearComp.right) * Math.min(1, stepDt * 12);
        p.gearComp.nose  += (bumpN - p.gearComp.nose)  * Math.min(1, stepDt * 12);
      } else {
        p.onGround = false;
        p.onWater = false;
        // Gear relaxes to full unloaded extension in flight
        p.gearComp.nose  += (0 - p.gearComp.nose)  * Math.min(1, stepDt * 8);
        p.gearComp.left  += (0 - p.gearComp.left)  * Math.min(1, stepDt * 8);
        p.gearComp.right += (0 - p.gearComp.right) * Math.min(1, stepDt * 8);
        if (p.agl > 10) p.wasAirborne = true;
        if (p.agl > p.maxAltThisFlight) p.maxAltThisFlight = p.agl;
      }

      // 3A. LOW-ALTITUDE WATER GROUND-EFFECT (<100m over sea or river!)
      if (isActive && overWater && !p.onGround) {
        const altAboveWater = p.gy - waterSurfY;
        if (altAboveWater > 0.5 && altAboveWater < 100.0 && (p.speedKmh > 55 || p.vtolMode || sp.isHelicopter)) {
          wakeVisible = true;
          const prox = Math.pow(1.0 - altAboveWater / 100.0, 1.25);
          const spdF = Math.min(1.2, (p.speedKmh / 260) + ((p.vtolMode || sp.isHelicopter) ? 0.85 : 0.15));
          const eff = Math.min(1.0, prox * spdF);
          const wk = this.waterWake;
          wk.phase = (wk.phase + stepDt * (1.35 + eff * 2.1)) % 1.0;
          const scrollSpd = stepDt * (0.45 + (p.speedKmh / 140) * 1.15);
          if (wk.wakeTexL) wk.wakeTexL.offset.y = (wk.wakeTexL.offset.y - scrollSpd) % 1.0;
          if (wk.wakeTexR) wk.wakeTexR.offset.y = (wk.wakeTexR.offset.y - scrollSpd) % 1.0;
          if (wk.wakeTexC) wk.wakeTexC.offset.y = (wk.wakeTexC.offset.y - scrollSpd * 1.35) % 1.0;

          this.world.toLocal(p.gx, waterSurfY + 0.18, p.gz, wk.grp.position);
          wk.grp.rotation.y = p.yaw; wk.grp.visible = true;
          const wingScale = (p.id === "an225" || p.id === "an225_mil") ? 1.85 : (p.id === "il76" ? 1.35 : 1.0);
          const baseSc = (0.62 + (altAboveWater / 100.0) * 1.15 + eff * 0.65) * wingScale;
          const ringsW = [wk.ring1, wk.ring2, wk.ring3];
          for (let ri = 0; ri < ringsW.length; ri++) {
            const rm = ringsW[ri];
            if (!rm) continue;
            const ph = (wk.phase + ri / 3) % 1.0;
            const fade = Math.sin(ph * Math.PI);
            rm.scale.setScalar(baseSc * (0.48 + ph * 1.65));
            rm.rotation.z = (ri % 2 === 0 ? 1 : -1) * ph * 0.9;
            rm.material.opacity = fade * eff * (0.62 - ri * 0.06);
          }
          const vLen = (0.58 + eff * 1.35) * wingScale;
          const vWid = (0.72 + eff * 0.68) * wingScale;
          wk.wakeL.scale.set(vWid, vLen, 1); wk.wakeR.scale.set(vWid, vLen, 1);
          wk.wakeC.scale.set(vWid * 0.95, vLen * 0.92, 1);
          wk.wakeL.material.opacity = eff * 0.68;
          wk.wakeR.material.opacity = eff * 0.68;
          wk.wakeC.material.opacity = eff * 0.58;

          if (this._wakeSprayCd <= 0 && game && game.particles) {
            this._wakeSprayCd = Math.max(0.016, 0.055 - eff * 0.038);
            const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw), rX = cY, rZ = -sY;
            const spreadW = (4.8 + altAboveWater * 0.20) * wingScale;
            for (const side of [-1, 1]) {
              const px = p.gx - sY * (7 + Math.random() * 18) + rX * side * (spreadW * (0.35 + Math.random() * 0.65));
              const pz = p.gz - cY * (7 + Math.random() * 18) + rZ * side * (spreadW * (0.35 + Math.random() * 0.65));
              game.particles.emitRGB(px, waterSurfY + 0.45, pz, rX * (5 + eff * 14) * side - sY * 5, 3.2 + eff * 15.5 + Math.random() * 5.0, rZ * (5 + eff * 14) * side - cY * 5, 0.88, 0.97, 1.0, 2.0 + eff * 3.0, -5.2, 1.55 + eff * 1.15);
            }
          }
        }
      }

      // 3B. LOW-ALTITUDE GROUND / DIRT / SAND / SNOW DOWNWASH VORTEX (<55m over land!)
      if (isActive && !overWater && p.agl < 55.0 && (p.speedKmh > 65 || (p.vtolMode && p.throttle > 0.35) || sp.isHelicopter)) {
        dustVisible = true;
        const proxD = Math.pow(1.0 - p.agl / 55.0, 1.32);
        const effD = Math.min(1.0, proxD * ((p.speedKmh / 240) + ((p.vtolMode || sp.isHelicopter) ? 0.95 : 0.20)));
        const gd = this.groundDust;
        gd.phase = (gd.phase + stepDt * (1.55 + effD * 2.1)) % 1.0;
        gd.spin = (gd.spin || 0) + stepDt * (1.4 + effD * 2.8);
        if (gd.trailTex) gd.trailTex.offset.y = (gd.trailTex.offset.y - stepDt * (0.5 + p.speedKmh / 150)) % 1.0;
        this.world.toLocal(p.gx, nextGroundY + 0.25, p.gz, gd.grp.position);
        gd.grp.rotation.y = p.yaw;
        gd.grp.visible = true;
        // Biome-matched dust color (Arctic Snow, Savanna Gold Sand, Taiga Dirt)
        const bio = (this.world.getBiomeName ? this.world.getBiomeName(p.gx, p.gz) : "").toLowerCase();
        const dRgb = bio.includes("arctic") || bio.includes("ice") || bio.includes("snow") ? [0.92, 0.96, 1.0]
          : (bio.includes("savanna") || bio.includes("zolotoy") || bio.includes("dune") ? [0.86, 0.74, 0.50] : [0.60, 0.49, 0.36]);
        const wingScaleD = (p.id === "an225" || p.id === "an225_mil") ? 1.80 : (p.id === "il76" ? 1.30 : 1.0);
        const dRings = [gd.ring1, gd.ring2, gd.ring3];
        for (let di = 0; di < dRings.length; di++) {
          const dm = dRings[di];
          if (!dm) continue;
          const dp = (gd.phase + di / 3) % 1.0;
          const fadeD = Math.sin(dp * Math.PI);
          dm.material.color.setRGB(dRgb[0], dRgb[1], dRgb[2]);
          dm.scale.setScalar((0.55 + dp * 1.75) * wingScaleD);
          dm.rotation.z = (di % 2 === 0 ? 1 : -1) * gd.spin * (0.75 + di * 0.2);
          dm.material.opacity = fadeD * effD * (0.64 - di * 0.08);
        }
        if (gd.trail) {
          gd.trail.material.color.setRGB(dRgb[0], dRgb[1], dRgb[2]);
          gd.trail.scale.set((0.75 + effD * 0.65) * wingScaleD, (0.55 + effD * 1.15) * wingScaleD, 1);
          gd.trail.material.opacity = effD * Math.min(1, p.speedKmh / 140) * 0.48;
        }

        if (this._dustSprayCd <= 0 && game && game.particles) {
          this._dustSprayCd = Math.max(0.020, 0.062 - effD * 0.042);
          const sY = Math.sin(p.yaw), cY = Math.cos(p.yaw), rX = cY, rZ = -sY;
          for (const side of [-1, 1]) {
            const ang = Math.random() * Math.PI * 2;
            const px = p.gx - sY * (6 + Math.random() * 12) + rX * side * ((4 + Math.random() * 9) * wingScaleD);
            const pz = p.gz - cY * (6 + Math.random() * 12) + rZ * side * ((4 + Math.random() * 9) * wingScaleD);
            game.particles.emitRGB(px, nextGroundY + 0.55, pz, Math.cos(ang) * (6 + effD * 12), 2.4 + effD * 11.5, Math.sin(ang) * (6 + effD * 12), dRgb[0], dRgb[1], dRgb[2], 2.2 + effD * 2.8, -2.5, 1.7 + effD * 1.1);
          }
        }
      }

      // 4. ANIMATE 3D MESH (Quaternion, Control Surfaces, Airbrakes, Spring-Damper Gear, Fuel Bar, Lights!)
      this.world.toLocal(p.gx, p.gy, p.gz, p.mesh.position);
      p.mesh.quaternion.copy(p.quat);
      const ud = p.mesh.userData;
      if (ud) {
        if (ud.props) {
          const baseSpd = (p.fuel > 0 ? (0.8 + p.throttle * 30.0) : 0.25) * stepDt;
          for (let k = 0; k < ud.props.length; k++) {
            const pr = ud.props[k];
            if (pr.userData && pr.userData._awacsRotodome) {
              pr.rotation.y += stepDt * 1.45;
              continue;
            }
            const ek = pr.userData && pr.userData.engineKey;
            const eMod = (ek && mods && mods[ek]) ? mods[ek] : null;
            const eMult = eMod ? (eMod.hp > 0 ? (0.25 + 0.75 * (eMod.hp / (eMod.max || 100))) : 0.04) : (avgEngFrac > 0.02 ? 1.0 : 0.05);
            if (pr.userData && pr.userData.isTurbofan) {
              const rpmFrac = Math.max(0, Math.min(1, (p.fuel > 0 ? (0.06 + p.throttle * 0.94) : 0) * eMult));
              // Cap visual spin below 60Hz Nyquist strobe threshold so spinner spiral reads smoothly
              pr.rotation.z += (0.75 + rpmFrac * 7.6) * stepDt;
              const blurOp = Math.max(0, Math.min(0.92, (rpmFrac - 0.16) * 1.25));
              if (pr.userData.blurDisc && pr.userData.blurMat) {
                pr.userData.blurDisc.visible = blurOp > 0.02;
                pr.userData.blurMat.opacity = blurOp;
                if (blurOp > 0.02) pr.userData.blurDisc.rotation.z -= (2.4 + rpmFrac * 5.2) * stepDt;
              }
              if (pr.userData.bladeMat) {
                const bladeOp = Math.max(0.14, 1.0 - Math.max(0, rpmFrac - 0.22) * 1.25);
                pr.userData.bladeMat.opacity = bladeOp;
                if (pr.userData.bladesGrp) pr.userData.bladesGrp.visible = bladeOp > 0.16;
              }
            } else {
              pr.rotation.z += baseSpd * eMult;
            }
          }
        }
        if (ud.mainRotor) {
          const rSpd = (p.fuel > 0 && avgEngFrac > 0.02 ? (8.5 + p.throttle * 26.0 * (0.35 + 0.65 * avgEngFrac)) : 0.45) * stepDt;
          ud.mainRotor.rotation.y += rSpd;
          if (ud.mainRotorUpper) ud.mainRotorUpper.rotation.y -= rSpd;
        }
        if (ud.tailRotor) {
          const trSpd = (p.fuel > 0 && avgEngFrac > 0.02 && tailFrac > 0.05 ? (18.0 + p.throttle * 38.0 * tailFrac) : 0.4) * stepDt;
          ud.tailRotor.rotation.x += trSpd;
        }
        if (ud.gunTurrets && ud.gunTurrets.length > 0) {
          let aimWorldDir = null;
          const lockedTgt = (isActive && this.getLockedTarget) ? this.getLockedTarget() : null;
          if (lockedTgt && lockedTgt.dist < 1650) {
            const projSpd = 920;
            const tof = lockedTgt.dist / projSpd;
            const lx = lockedTgt.gx + (lockedTgt.vx || 0) * tof;
            const ly = lockedTgt.gy + (lockedTgt.vy || 0) * tof + 0.5 * 9.81 * tof * tof;
            const lz = lockedTgt.gz + (lockedTgt.vz || 0) * tof;
            this._tmpV2.set(lx - p.gx, ly - p.gy, lz - p.gz).normalize();
            aimWorldDir = this._tmpV2;
          } else if (isActive && game && game.camera) {
            this._tmpV2.set(0, 0, -1).applyQuaternion(game.camera.quaternion).normalize();
            aimWorldDir = this._tmpV2;
          }
          let rawAz360 = 0, rawAzFwd = 0, rawEl = 0;
          if (aimWorldDir) {
            this._tmpQ.copy(p.quat).invert();
            this._tmpV3.copy(aimWorldDir).applyQuaternion(this._tmpQ).normalize();
            rawAz360 = Math.atan2(this._tmpV3.x, this._tmpV3.z);
            rawAzFwd = Math.atan2(this._tmpV3.x, Math.max(0.05, this._tmpV3.z));
            rawEl = Math.asin(Math.max(-1, Math.min(1, this._tmpV3.y)));
          }
          const slew = Math.min(1, stepDt * 14.0);
          const firing = !!(isActive && game && game._planeCannonHeld && (p.weaponMode || "CANNON") === "CANNON" && p.ammoCannon > 0);
          p._barrelSpinVel = firing ? 38.0 : Math.max(0, (p._barrelSpinVel || 0) - stepDt * 24.0);
          const activeTurrets = (Array.isArray(p.turrets) && p.turrets.length > 0) ? p.turrets : ud.gunTurrets;
          for (let ti = 0; ti < activeTurrets.length; ti++) {
            const tr = activeTurrets[ti];
            if (tr.dead || (tr.hp !== undefined && tr.hp <= 0)) {
              tr.dead = true;
              continue;
            }
            const maxAz = tr.maxAz !== undefined ? tr.maxAz : 0.96;
            const minEl = tr.minEl !== undefined ? tr.minEl : -0.85;
            const maxEl = tr.maxEl !== undefined ? tr.maxEl : 0.35;
            const full360 = maxAz >= Math.PI - 0.05;
            const tgtAz = full360 ? rawAz360 : Math.max(-maxAz, Math.min(maxAz, rawAzFwd));
            const tgtEl = Math.max(minEl, Math.min(maxEl, rawEl));
            let dAz = tgtAz - (tr._az || 0);
            if (full360) {
              while (dAz > Math.PI) dAz -= Math.PI * 2;
              while (dAz < -Math.PI) dAz += Math.PI * 2;
            }
            tr._az = (tr._az || 0) + dAz * slew;
            tr._el = (tr._el || 0) + (tgtEl - (tr._el || 0)) * slew;
            if (tr.yawPivot) tr.yawPivot.rotation.y = tr._az;
            if (tr.pitchPivot) tr.pitchPivot.rotation.x = -tr._el;
            if (tr.xrayYawPivot) tr.xrayYawPivot.rotation.y = tr._az;
            if (tr.xrayPitchPivot) tr.xrayPitchPivot.rotation.x = -tr._el;
            if (tr.spinGroup && p._barrelSpinVel > 0.05) tr.spinGroup.rotation.z += p._barrelSpinVel * stepDt;
          }
        }
        if (ud.afterburners) {
          const abVisBase = p.fuel > 0 && p.throttle > 0.35;
          const abOp = Math.min(0.95, Math.max(0, (p.throttle - 0.30) * 1.05));
          const abSc = 0.65 + p.throttle * 0.98 + Math.sin(performance.now() * 0.05) * 0.12;
          for (let k = 0; k < ud.afterburners.length; k++) {
            const c = ud.afterburners[k];
            const ek = c.userData && c.userData.engineKey;
            const eAlive = !(ek && mods && mods[ek] && mods[ek].hp <= 0);
            c.visible = abVisBase && eAlive;
            c.material.opacity = abOp;
            c.scale.set(1, abSc, 1);
          }
        }
        // Fixed-wing twin cannon recoil & 3D muzzle flash decay (F-205E 35mm Twin Rail-Autocannons!)
        if (ud.cannonRecoilMeshes && ud.cannonRecoilMeshes.length > 0) {
          for (let ri = 0; ri < ud.cannonRecoilMeshes.length; ri++) {
            const rm = ud.cannonRecoilMeshes[ri];
            if (rm.userData._recoil > 0.001) {
              rm.userData._recoil = Math.max(0, rm.userData._recoil - stepDt * 3.8);
              rm.position.z = rm.userData._baseZ - rm.userData._recoil;
            }
          }
        }
        if (ud.cannonMuzzleFlashes && ud.cannonMuzzleFlashes.length > 0) {
          for (let fi = 0; fi < ud.cannonMuzzleFlashes.length; fi++) {
            const fm = ud.cannonMuzzleFlashes[fi];
            if (fm.userData._flashT > 0) {
              fm.userData._flashT = Math.max(0, fm.userData._flashT - stepDt);
              fm.visible = fm.userData._flashT > 0;
              const s = 0.7 + Math.random() * 0.55;
              fm.scale.set(s, 0.8 + Math.random() * 0.6, s);
            } else if (fm.visible) {
              fm.visible = false;
            }
          }
        }
        const fAnimStage = (p.flapsStage || 0);
        const flapDroopRad = -fAnimStage * 0.16; // Visible trailing-edge flap droop (Combat -9°, Takeoff -18°, Landing -27°)!
        if (ud.ailerons) {
          for (let k = 0; k < ud.ailerons.length; k++) {
            const a = ud.ailerons[k];
            // ArrowLeft (ctrlRoll = -1) -> Left (+1) aileron trails UP (+), Right (-1) trails DOWN (-), plus symmetric flap droop!
            const tgt = -ctrlRoll * a.side * 0.44 + flapDroopRad;
            a.mesh.rotation.x += (tgt - a.mesh.rotation.x) * Math.min(1, stepDt * 14);
          }
        }
        if (ud.elevators) {
          for (let k = 0; k < ud.elevators.length; k++) {
            const ev = ud.elevators[k];
            const meshEv = ev.mesh || ev;
            // FIXED ELEVATOR SIGN: ArrowDown (ctrlPitch = -1, pull nose UP) -> rear elevator trailing edge swings UP (+) !
            // Forward canards sit ahead of CG -> trailing edge swings DOWN (-) to lift nose UP!
            const tgt = ev.isCanard ? (ctrlPitch * 0.34) : (-ctrlPitch * 0.42);
            meshEv.rotation.x += (tgt - meshEv.rotation.x) * Math.min(1, stepDt * 14);
          }
        }
        if (ud.rudders) {
          for (let k = 0; k < ud.rudders.length; k++) {
            // FIXED RUDDER SIGN: A (ctrlYaw = +1, yaw nose LEFT +X) -> rudder trailing edge (-Z) swings LEFT (+X) via NEGATIVE rotY!
            const tgt = -ctrlYaw * 0.44;
            ud.rudders[k].rotation.y += (tgt - ud.rudders[k].rotation.y) * Math.min(1, stepDt * 14);
          }
        }
        // Animate Airbrake & Flap Panels [SPACE]
        const tgtAb = Math.max(p.airbraking ? 1.0 : 0.0, fAnimStage / 3.0);
        p.airbrakeAnim += (tgtAb - p.airbrakeAnim) * Math.min(1, stepDt * 8.0);
        if (ud.airbrakes) {
          for (let k = 0; k < ud.airbrakes.length; k++) {
            const ab = ud.airbrakes[k];
            ab.mesh.rotation[ab.axis] = ab.openAngle * p.airbrakeAnim;
          }
        }
        // Revamped Kinematic Landing Gear: 3-Stage Bay Doors + Swing-Fold Struts, Spinning Tires,
        // Nose Steering, Folding V-Scissors, Bogie Pitch-Leveling & Silent Per-Plane Overspeed Shear!
        if (sp.retractableGear) {
          const targetG = (p.gearDown && !p.gearShorn) ? 1.0 : 0.0;
          const gearSpeed = p.gearShorn ? 14.0 : 1.65;
          p.gearAnim += (targetG - p.gearAnim) * Math.min(1, stepDt * gearSpeed);
          if (Math.abs(targetG - p.gearAnim) < 0.004) p.gearAnim = targetG;

          // Silent per-plane aerodynamic overspeed gear stress & shear-off (NO toast, NO warning!)
          if (!p.onGround && !p.gearShorn && p.gearAnim > 0.35) {
            const engT = sp.engineType || "jet";
            const vMax = sp.maxKmh || 650;
            const gearLimitKmh = sp.gearLimitKmh || (
              engT === "prop"
                ? Math.max(320, Math.min(430, vMax * 0.52))
                : (vMax >= 1200 ? Math.max(540, Math.min(680, vMax * 0.36)) : Math.max(460, Math.min(540, vMax * 0.58)))
            );
            const spdKmh = p.speedKmh || 0;
            if (spdKmh > gearLimitKmh) {
              const over = (spdKmh - gearLimitKmh) / 135;
              p.gearStress = (p.gearStress || 0) + (0.18 + over * over * 0.85) * stepDt;
              if (game && this.activePlane === p) {
                game.cameraShake = Math.max(game.cameraShake || 0, Math.min(0.45, 0.08 + over * 0.22));
              }
              if (p.gearStress >= 1.0) {
                p.gearShorn = true;
                p.gearDown = false;
                p.gearAnim = 0;
                p.hp = Math.max(1, (p.hp !== undefined ? p.hp : (p.maxHp || 150)) - Math.round((p.maxHp || 150) * 0.08));
                if (game && this.activePlane === p) game.cameraShake = Math.max(game.cameraShake || 0, 0.95);
                if (game && game.audio && game.audio.playImpact) game.audio.playImpact(0.95);
                if (game && game.particles) {
                  for (let sk = 0; sk < 12; sk++) {
                    game.particles.emitRGB(
                      p.gx + (Math.random() - 0.5) * 3.2, p.gy - 1.2, p.gz + (Math.random() - 0.5) * 3.2,
                      (p.vx || 0) * 0.55 + (Math.random() - 0.5) * 14, -4 - Math.random() * 8, (p.vz || 0) * 0.55 + (Math.random() - 0.5) * 14,
                      sk < 7 ? 1.0 : 0.22, sk < 7 ? 0.68 : 0.22, sk < 7 ? 0.18 : 0.24,
                      sk < 7 ? 1.3 : 1.8, -11.0, 1.4
                    );
                  }
                }
              }
            } else if (p.gearStress > 0) {
              p.gearStress = Math.max(0, p.gearStress - stepDt * 0.12);
            }
          }
        }

        // Track tire angular speed (rolls on tarmac, coasts down smoothly after liftoff!)
        const tgtSpin = p.onGround ? (p.speedMs || 0) : 0;
        p._wheelRollMs = p.onGround
          ? tgtSpin
          : ((p._wheelRollMs || 0) * Math.max(0, 1 - stepDt * 1.35));

        const gA = sp.retractableGear ? (p.gearShorn ? 0 : p.gearAnim) : 1.0;
        // 3-stage kinematic curves: doors open 0..0.32, legs swing down 0.20..0.92
        const doorOpenFrac = Math.max(0, Math.min(1, gA / 0.32));
        const legDeployFrac = Math.max(0, Math.min(1, (gA - 0.20) / 0.72));
        const legEase = legDeployFrac * legDeployFrac * (3 - 2 * legDeployFrac); // Smoothstep!
        const stressJitter = (!p.onGround && (p.gearStress || 0) > 0.15) ? (Math.sin((p._animT || 0) * 58) * 0.055 * p.gearStress) : 0;

        let hasKinematicLegs = false;
        if (ud.gearLegs && ud.gearLegs.length > 0) {
          const steerTarget = (p.onGround && gA > 0.85) ? (ctrlYaw * 0.56) : 0;
          p._noseSteer = (p._noseSteer || 0) + (steerTarget - (p._noseSteer || 0)) * Math.min(1, stepDt * 10);
          for (let k = 0; k < ud.gearLegs.length; k++) {
            const gl = ud.gearLegs[k];
            const comp = p.gearComp[gl.role] || 0;
            if (gl.lowerGrp) gl.lowerGrp.position.y = comp * gl.travel;
            if (gl.scissorTop) gl.scissorTop.rotation.x = 0.52 + comp * 0.55;
            if (gl.scissorBot) gl.scissorBot.rotation.x = -0.52 - comp * 0.55;
            if (gl.steerPivot) gl.steerPivot.rotation.y = p._noseSteer;
            if (gl.bogiePivot && gl.isBogie) {
              const tgtPitch = p.onGround ? 0 : 0.22;
              gl.bogiePivot.rotation.x += (tgtPitch - gl.bogiePivot.rotation.x) * Math.min(1, stepDt * 5.5);
            }
            if (gl.wheels && gl.wheels.length > 0 && p._wheelRollMs > 0.05) {
              const dTheta = (p._wheelRollMs / Math.max(0.22, gl.wheelR || 0.4)) * stepDt;
              for (let wi = 0; wi < gl.wheels.length; wi++) gl.wheels[wi].rotation.x += dTheta;
            }
            if (gl.legPivot) {
              hasKinematicLegs = true;
              const foldAng = (1 - legEase) * (Math.PI * 0.50) * (gl.foldSign || 1) + stressJitter;
              if (gl.foldAxis === "x") gl.legPivot.rotation.x = foldAng;
              else gl.legPivot.rotation.z = foldAng;
              gl.legPivot.visible = gA > 0.14;
            }
            if (gl.doorPivot) {
              gl.doorPivot.rotation.z = (gl.side || 1) * 1.48 * doorOpenFrac;
            }
          }
        }
        if (ud.gearGroup && sp.retractableGear) {
          if (hasKinematicLegs) {
            ud.gearGroup.scale.y = 1.0;
            ud.gearGroup.visible = !p.gearShorn && gA > 0.01;
          } else {
            ud.gearGroup.scale.y = Math.max(0.01, gA);
            ud.gearGroup.visible = !p.gearShorn && gA > 0.04;
          }
        }
        if (ud.vtolNozzles && ud.vtolNozzles.length > 0) {
          const tRot = p.vtolMode ? -Math.PI * 0.48 : 0;
          for (let k = 0; k < ud.vtolNozzles.length; k++) ud.vtolNozzles[k].rotation.x += (tRot - ud.vtolNozzles[k].rotation.x) * Math.min(1, stepDt * 5.0);
        }
        if (ud.vtolDoors && ud.vtolDoors.length > 0) {
          const dRot = p.vtolMode ? -0.92 : 0;
          for (let k = 0; k < ud.vtolDoors.length; k++) ud.vtolDoors[k].rotation.x += (dRot - ud.vtolDoors[k].rotation.x) * Math.min(1, stepDt * 5.0);
        }
        if (ud.bombBayDoors && ud.bombBayDoors.length > 0) {
          if (p._bombBayTimer > 0) p._bombBayTimer = Math.max(0, p._bombBayTimer - stepDt);
          const bayOpen = (p.weaponMode === "BOMB" || p.weaponMode === "AGM" || (p._bombBayTimer || 0) > 0);
          for (let k = 0; k < ud.bombBayDoors.length; k++) {
            const bd = ud.bombBayDoors[k];
            const wantZ = bayOpen ? (bd.side * 1.48) : 0;
            bd.pivot.rotation.z += (wantZ - bd.pivot.rotation.z) * Math.min(1, stepDt * 6.5);
          }
          if (ud.bombBayRotary && ud.bombBayRotary.length > 0 && bayOpen) {
            for (let k = 0; k < ud.bombBayRotary.length; k++) ud.bombBayRotary[k].rotation.z += stepDt * 1.4;
          }
        }
        if (p.xrayOn) {
          // Bottom-anchored fuel drain (drops cleanly toward floor of center & swept wing bladders!)
          if (ud.fuelVisuals) {
            const fFrac = Math.max(0.02, p.fuel / Math.max(1, p.fuelCapacity));
            for (let k = 0; k < ud.fuelVisuals.length; k++) {
              const fv = ud.fuelVisuals[k];
              fv.mesh.scale.y = fFrac;
              fv.mesh.position.y = fv.baseY - fv.fullH * 0.5 * (1.0 - fFrac);
            }
          }
          // Spinning turbine fan blades / radial prop driveshaft
          if (ud.xrayRotors) {
            const rSpd = (p.fuel > 0 && avgEngFrac > 0.05 ? (2.5 + p.throttle * 26.0 * avgEngFrac) : 0.2) * stepDt;
            for (let k = 0; k < ud.xrayRotors.length; k++) ud.xrayRotors[k].rotation.z += rSpd;
          }
          // Spinning VTOL dorsal lift-fan when hover mode is engaged
          if (ud.xrayLiftFans && ud.xrayLiftFans.length > 0) {
            const lfSpd = (p.vtolMode && p.fuel > 0 && liftFanFrac > 0.1 ? (10.0 + p.throttle * 24.0) : 0.4) * stepDt;
            for (let k = 0; k < ud.xrayLiftFans.length; k++) ud.xrayLiftFans[k].rotation.y += lfSpd;
          }
          // Throttle-driven combustion / exhaust heat glow (only on healthy/intact engines)
          if (ud.xrayHotCores && ud.xrayHotCores.length > 0) {
            const heatI = p.fuel > 0 ? (0.35 + p.throttle * 1.15) : 0.12;
            for (let k = 0; k < ud.xrayHotCores.length; k++) {
              const hc = ud.xrayHotCores[k];
              const mHp = (mods && mods[hc.modKey]) ? mods[hc.modKey].hp : 100;
              if (mHp >= 72 && hc.mesh && hc.mesh.material) hc.mesh.material.emissiveIntensity = heatI;
            }
          }
        }
        if (ud.navLightsGroup) {
          ud.navLightsGroup.visible = !!p.lightsOn;
          if (p.lightsOn && ud.navLightsGroup.userData.beacon) {
            ud.navLightsGroup.userData.beacon.visible = (Math.floor(performance.now() * 0.004) % 2 === 0);
          }
        }
        const inLocalCockpit = !!(isActive && game && game.planeCamMode === 1);
        this._updateCockpitInstruments(p, ud, stepDt, inLocalCockpit, isActive, ctrlRoll, ctrlPitch, ctrlYaw, game);
      }

      // Live Module Damage Visual FX (#60): Per-Engine 3D Nozzle Smoke/Fire aligned to exact 3D exhaust ends!
      if (game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        const EXHAUST_TABLE = this._exhaustTable || (this._exhaustTable = {
          an225:        [["engine1", 30.04, 1.33, -2.20], ["engine2", 21.25, 1.72, 1.10], ["engine3", 12.46, 2.13, 4.40], ["engine4", -12.46, 2.13, 4.40], ["engine5", -21.25, 1.72, 1.10], ["engine6", -30.04, 1.33, -2.20]],
          an225_mil:    [["engine1", 30.04, 1.33, -2.20], ["engine2", 21.25, 1.72, 1.10], ["engine3", 12.46, 2.13, 4.40], ["engine4", -12.46, 2.13, 4.40], ["engine5", -21.25, 1.72, 1.10], ["engine6", -30.04, 1.33, -2.20]],
          il76:         [["engine1", 14.50, 0.86, -1.42], ["engine2", 8.11, 1.11, 0.98], ["engine3", -8.11, 1.11, 0.98], ["engine4", -14.50, 0.86, -1.42]],
          a140_awacs:   [["engine1", 20.01, 1.19, -1.96], ["engine2", 11.19, 1.53, 1.35], ["engine3", -11.19, 1.53, 1.35], ["engine4", -20.01, 1.19, -1.96]],
          k160_bomber:  [["engine1", 5.71, 1.18, -12.81], ["engine2", 3.67, 1.18, -12.81], ["engine3", -3.67, 1.18, -12.81], ["engine4", -5.71, 1.18, -12.81]],
          k95_bomber:   [["engine1", 13.18, 2.30, -3.11], ["engine2", 6.34, 2.30, 0.06], ["engine3", -6.34, 2.30, 0.06], ["engine4", -13.18, 2.30, -3.11]],
          sokol700:     [["engineL", 1.88, 0.96, -7.75], ["engineR", -1.88, 0.96, -7.75]],
          su25:         [["engineL", 1.12, 0.38, -5.55], ["engineR", -1.12, 0.38, -5.55]],
          f15e:         [["engineL", 0.86, 0.42, -8.50], ["engineR", -0.86, 0.42, -8.50]],
          su34:         [["engineL", 1.34, 0.22, -9.55], ["engineR", -1.34, 0.22, -9.55]],
          falke140:     [["engineL", 0.84, 0.36, -7.55], ["engineR", -0.84, 0.36, -7.55]],
          f205e:        [["engineL", 1.18, 0.68, -10.35], ["engineR", -1.18, 0.68, -10.35]],
          an2:          [["engineL", 0, 0.40, 3.95]],
          pelikan:      [["engineL", 0, 0.72, 3.35]],
          mi8:          [["engineL", 2.18, 1.82, -0.45], ["engineR", -2.18, 1.82, -0.45]],
          mi24:         [["engineL", 1.25, 1.45, -0.65], ["engineR", -1.25, 1.45, -0.65]],
          ka52_dev:     [["engineL", 1.70, 1.10, -0.85], ["engineR", -1.70, 1.10, -0.85]],
          uh60_zolotoy: [["engineL", 1.15, 1.28, -1.15], ["engineR", -1.15, 1.28, -1.15]]
        });
        const engOffsets = EXHAUST_TABLE[p.id] || (p.isTwinEng
          ? [["engineL", 1.2, 0.45, -(sp.length || 14) * 0.46], ["engineR", -1.2, 0.45, -(sp.length || 14) * 0.46]]
          : [["engineL", 0, 0.45, -(sp.length || 11) * 0.42]]);
        this._tmpRight.set(1, 0, 0).applyQuaternion(p.quat);
        this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
        this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat);
        for (let ei = 0; ei < engOffsets.length; ei++) {
          const [ek, exL, eyL, ezL] = engOffsets[ei];
          const modE = mods && mods[ek];
          if (modE && modE.wing && mods[modE.wing] && mods[modE.wing].hp <= 0) continue;
          const eFrac = modE ? Math.max(0, (modE.hp || 0) / Math.max(1, modE.max || modE.maxHp || 100)) : 1.0;
          if ((eFrac < 0.72 || (p.fireLevel || 0) > 0.05) && Math.random() < (eFrac < 0.30 || (p.fireLevel || 0) > 0.1 ? 0.78 : 0.42)) {
            const isFire = eFrac < 0.28 || (p.fireLevel || 0) > 0.1;
            const sx = p.gx + this._tmpRight.x * exL + this._tmpUp.x * eyL + this._tmpFwd.x * ezL;
            const sy = p.gy + this._tmpRight.y * exL + this._tmpUp.y * eyL + this._tmpFwd.y * ezL;
            const sz = p.gz + this._tmpRight.z * exL + this._tmpUp.z * eyL + this._tmpFwd.z * ezL;
            const exhVx = (p.vx || 0) * 0.35 - this._tmpFwd.x * 16 + (Math.random() - 0.5) * 1.8;
            const exhVy = (p.vy || 0) * 0.35 - this._tmpFwd.y * 16 + 0.6 + Math.random() * 0.9;
            const exhVz = (p.vz || 0) * 0.35 - this._tmpFwd.z * 16 + (Math.random() - 0.5) * 1.8;
            game.particles.emitRGB(sx, sy, sz, exhVx, exhVy, exhVz, isFire ? 1.0 : 0.16, isFire ? 0.40 : 0.16, isFire ? 0.06 : 0.18, isFire ? 2.4 : 2.1, 0.2, 2.6);
          }
        }
        if (fuelTankFrac < 0.65 && p.fuel > 0 && Math.random() < 0.38) {
          game.particles.emitRGB(p.gx, p.gy - 0.5, p.gz, (Math.random() - 0.5) * 1.2, -0.4, (Math.random() - 0.5) * 1.2, 0.90, 0.95, 1.0, 1.35, -0.2, 1.9);
        }
        // High-Altitude Volumetric Engine Contrail Ribbons (sourced from each live jet engine!)
        this._updatePlaneContrails(p, engOffsets, mods, stepDt, game);
      }

      // High-G Wingtip Condensation Ribbons (when pulling tight high-speed maneuvers!)
      if (!p.onGround && p.speedKmh > 250 && (Math.abs(ctrlPitch) > 0.45 || Math.abs(ctrlRoll) > 0.65) &&
          game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
        p._vortexCd = (p._vortexCd || 0) - stepDt;
        if (p._vortexCd <= 0) {
          p._vortexCd = 0.032;
          this._tmpRight.set(1, 0, 0).applyQuaternion(p.quat);
          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat);
          const halfSpan = sp.wingspan * 0.47;
          const tailShift = -sp.length * 0.14;
          for (const side of [-1, 1]) {
            // Never emit wingtip condensation trails from a wing that has been torn off!
            if (side === 1 && wLFrac <= 0) continue;
            if (side === -1 && wRFrac <= 0) continue;
            const wx = p.gx + this._tmpRight.x * halfSpan * side + this._tmpFwd.x * tailShift;
            const wy = p.gy + this._tmpRight.y * halfSpan * side + this._tmpFwd.y * tailShift;
            const wz = p.gz + this._tmpRight.z * halfSpan * side + this._tmpFwd.z * tailShift;
            game.particles.emitRGB(wx, wy, wz, 0, 0.25, 0, 0.94, 0.97, 1.0, 0.55, 0.0, 2.2);
          }
        }
      }

      // Aerobatic / Cosmetic Smoke [,]: streams cleanly from BOTH wingtips (or stub-wing tips on gunships)!
      if (p.smokeOn && game && game.particles) {
        p.smokeCd -= stepDt;
        if (p.smokeCd <= 0) {
          p.smokeCd = 0.019;
          const rgb = this.getSmokeRgb(p.smokeColorId);
          this._tmpRight.set(1, 0, 0).applyQuaternion(p.quat);
          this._tmpUp.set(0, 1, 0).applyQuaternion(p.quat);
          this._tmpFwd.set(0, 0, 1).applyQuaternion(p.quat);
          const WINGTIP_SMOKE = this._wingtipSmokeTable || (this._wingtipSmokeTable = {
            an225:        [43.6, 2.55, -8.5],
            an225_mil:    [43.6, 2.55, -8.5],
            il76:         [17.6, 2.15, -3.6],
            sokol700:     [9.4,  0.35, -2.4],
            su25:         [7.0,  0.22, -1.6],
            f15e:         [6.35, 0.28, -3.2],
            su34:         [7.15, 0.18, -3.6],
            falke140:     [6.65, 0.20, -2.8],
            f205e:        [7.9,  0.24, -3.6],
            an2:          [8.8,  1.25,  0.4],
            pelikan:      [7.1,  1.10, -0.2],
            mi24:         [3.35, 0.25,  0.45],
            uh60_zolotoy: [2.95, 0.22,  0.85],
            ka52_dev:     [3.65, 0.18,  0.15]
          });
          const wt = WINGTIP_SMOKE[p.id];
          if (sp.isHelicopter && !wt) {
            // Utility heli (Mi-8) without stub wings -> tail boom tip
            const sx = p.gx + this._tmpUp.x * 1.15 - this._tmpFwd.x * (sp.length * 0.48);
            const sy = p.gy + this._tmpUp.y * 1.15 - this._tmpFwd.y * (sp.length * 0.48);
            const sz = p.gz + this._tmpUp.z * 1.15 - this._tmpFwd.z * (sp.length * 0.48);
            game.particles.emitRGB(sx, sy, sz, (Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 1.1, rgb[0], rgb[1], rgb[2], 1.85, 0.0, 2.9);
          } else {
            const halfSpan = wt ? wt[0] : (sp.wingspan * 0.48);
            const tipY     = wt ? wt[1] : 0.28;
            const tipZ     = wt ? wt[2] : (-sp.length * 0.16);
            const pSize    = (p.id === "an225" || p.id === "an225_mil") ? 3.2 : (p.id === "il76" ? 2.4 : 1.55);
            for (const side of [-1, 1]) {
              if (side === 1 && wLFrac <= 0) continue;
              if (side === -1 && wRFrac <= 0) continue;
              const sx = p.gx + this._tmpRight.x * halfSpan * side + this._tmpUp.x * tipY + this._tmpFwd.x * tipZ;
              const sy = p.gy + this._tmpRight.y * halfSpan * side + this._tmpUp.y * tipY + this._tmpFwd.y * tipZ;
              const sz = p.gz + this._tmpRight.z * halfSpan * side + this._tmpUp.z * tipY + this._tmpFwd.z * tipZ;
              game.particles.emitRGB(sx, sy, sz, (Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 0.9, rgb[0], rgb[1], rgb[2], pSize, 0.0, 3.2);
            }
          }
        }
      }

      // v29.6 Cargo Transport Ramp / An-225 Hinged Nose Visor Animation & Carried Vehicle 6-DOF Sync + Mi-8 Underslung Hoist!
      if (sp.cargoTransport) {
        if (sp.slingTransport) {
          const rig = ud && ud.slingRig;
          const hasLoad = !!(p.loadedLocalVehicle && game && game.vehicle);
          if (rig && rig.group) rig.group.visible = hasLoad;
          if (hasLoad) {
            const veh = game.vehicle;
            const vsp = veh.spec || {};
            const vehHalfH = ((vsp.bodyHeight || 1.55) * 0.5) + (vsp.wheelRadius || 0.45);
            const hookLoc = (rig && rig.attachLocal) ? rig.attachLocal : this._tmpV1.set(0, sp.slingAttachY || -0.78, sp.slingAttachZ || 0.65);
            const hookOffW = this._tmpV2.copy(hookLoc).applyQuaternion(p.quat);
            const hookWx = p.gx + hookOffW.x;
            const hookWy = p.gy + hookOffW.y;
            const hookWz = p.gz + hookOffW.z;

            // Damped pendulum swing driven by helicopter horizontal acceleration
            const prevVx = p._prevSlingVx !== undefined ? p._prevSlingVx : (p.vx || 0);
            const prevVz = p._prevSlingVz !== undefined ? p._prevSlingVz : (p.vz || 0);
            const axH = Math.max(-22, Math.min(22, ((p.vx || 0) - prevVx) / stepDt));
            const azH = Math.max(-22, Math.min(22, ((p.vz || 0) - prevVz) / stepDt));
            p._prevSlingVx = p.vx || 0;
            p._prevSlingVz = p.vz || 0;

            const slingLen = (sp.slingLength || 5.8) + vehHalfH * 0.85;
            if (p.onGround) {
              p.slingSwingX = (p.slingSwingX || 0) * Math.exp(-8.0 * stepDt);
              p.slingSwingZ = (p.slingSwingZ || 0) * Math.exp(-8.0 * stepDt);
              p.slingSwingVx = 0;
              p.slingSwingVz = 0;
            } else {
              const kPend = 7.2, cPend = 3.4;
              const drvX = -axH * 0.042;
              const drvZ = -azH * 0.042;
              p.slingSwingVx = ((p.slingSwingVx || 0) + (drvX - (p.slingSwingX || 0) * kPend - (p.slingSwingVx || 0) * cPend) * stepDt);
              p.slingSwingVz = ((p.slingSwingVz || 0) + (drvZ - (p.slingSwingZ || 0) * kPend - (p.slingSwingVz || 0) * cPend) * stepDt);
              p.slingSwingX = Math.max(-0.30, Math.min(0.30, (p.slingSwingX || 0) + p.slingSwingVx * stepDt));
              p.slingSwingZ = Math.max(-0.30, Math.min(0.30, (p.slingSwingZ || 0) + p.slingSwingVz * stepDt));
            }

            const sx = p.slingSwingX || 0;
            const sz = p.slingSwingZ || 0;
            const sMag = Math.min(0.42, Math.hypot(sx, sz));
            const vehX = hookWx + Math.sin(sx) * slingLen;
            const vehZ = hookWz + Math.sin(sz) * slingLen;
            const rawVehY = hookWy - Math.cos(sMag) * slingLen;
            const ghVeh = this.world ? this.world.getTerrainInfo(vehX, vehZ, false).height : (p.gy - 10);
            const minVehY = ghVeh + vehHalfH * 0.92;
            const touchingGround = rawVehY <= minVehY + 0.05;
            const vehY = Math.max(rawVehY, minVehY);

            veh.pos.set(vehX, vehY, vehZ);
            veh.vel.set(p.vx || 0, p.vy || 0, p.vz || 0);
            if (veh.angVel) veh.angVel.set(0, 0, 0);
            if (veh.quat) {
              const swayScale = touchingGround ? 0.0 : 0.42;
              this._tmpE.set(-sz * swayScale, p.yaw || 0, sx * swayScale, "YXZ");
              veh.quat.setFromEuler(this._tmpE);
            }

            // Update 3D steel cable + spreader ring + 4 corner straps in Mi-8 local space!
            if (rig && rig.mainCable && rig.straps && rig.straps.length === 4) {
              const invQ = (this._slingInvQ || (this._slingInvQ = new THREE.Quaternion())).copy(p.quat).invert();
              const vTopW = (this._slingV1 || (this._slingV1 = new THREE.Vector3()));
              const vSprL = (this._slingV2 || (this._slingV2 = new THREE.Vector3()));
              const vCorL = (this._slingV3 || (this._slingV3 = new THREE.Vector3()));
              const segDir = (this._slingDir || (this._slingDir = new THREE.Vector3()));
              const upY = (this._slingUpY || (this._slingUpY = new THREE.Vector3(0, 1, 0)));

              const placeSeg = (mesh, aL, bL, rad) => {
                segDir.subVectors(bL, aL);
                const len = segDir.length();
                if (len < 0.04) {
                  mesh.visible = false;
                  return;
                }
                mesh.visible = true;
                mesh.position.addVectors(aL, bL).multiplyScalar(0.5);
                mesh.scale.set(rad, len, rad);
                segDir.multiplyScalar(1 / len);
                mesh.quaternion.setFromUnitVectors(upY, segDir);
              };

              const attachH = (vsp.bodyHeight || 1.55) * 0.46;
              const spreadRise = Math.min(1.55, Math.max(0.55, (hookWy - (vehY + attachH)) * 0.35));
              vTopW.set(vehX - p.gx, (vehY + attachH + spreadRise) - p.gy, vehZ - p.gz);
              vSprL.copy(vTopW).applyQuaternion(invQ);

              placeSeg(rig.mainCable, hookLoc, vSprL, 0.045);
              if (rig.spreaderRing) rig.spreaderRing.position.copy(vSprL);

              const hw = (vsp.bodyWidth || 2.1) * 0.42;
              const hl = (vsp.bodyLen || 4.4) * 0.36;
              const corners = [
                [ hw, attachH,  hl],
                [-hw, attachH,  hl],
                [ hw, attachH, -hl],
                [-hw, attachH, -hl]
              ];
              for (let ci = 0; ci < 4; ci++) {
                vCorL.set(corners[ci][0], corners[ci][1], corners[ci][2]);
                if (veh.quat) vCorL.applyQuaternion(veh.quat);
                vCorL.set(vehX + vCorL.x - p.gx, vehY + vCorL.y - p.gy, vehZ + vCorL.z - p.gz);
                vCorL.applyQuaternion(invQ);
                placeSeg(rig.straps[ci], vSprL, vCorL, 0.032);
              }
            }
          }
        } else {
          const tgtRamp = p.rampOpen ? 1 : 0;
          p.rampProgress = (p.rampProgress || 0) + (tgtRamp - (p.rampProgress || 0)) * Math.min(1, stepDt * 2.8);
          if (ud) {
            if (ud.noseVisorPivot) {
              // An-225 Mriya iconic upward-opening nose visor (swings up 68 degrees!)
              ud.noseVisorPivot.rotation.x = -p.rampProgress * 1.18;
            }
            if (ud.cargoRampPivot) {
              if (sp.rampType === "nose") {
                ud.cargoRampPivot.visible = p.rampProgress > 0.20;
                ud.cargoRampPivot.rotation.x = Math.max(0, (p.rampProgress - 0.20) / 0.80) * 0.44;
              } else {
                // Il-76MD rear clamshell ramp folds UP flush (+0.36 rad) when closed, swings DOWN (-0.56 rad) onto runway when open!
                ud.cargoRampPivot.rotation.x = 0.36 - p.rampProgress * 0.92;
              }
            }
          }
          if (p.loadedLocalVehicle && game && game.vehicle) {
            const bayOff = this._tmpV1.set(0, (sp.cargoDeckY || 1.55) + 0.42, sp.cargoBayZ || 0).applyQuaternion(p.quat);
            game.vehicle.pos.set(p.gx + bayOff.x, p.gy + bayOff.y, p.gz + bayOff.z);
            game.vehicle.vel.set(p.vx || 0, p.vy || 0, p.vz || 0);
            if (game.vehicle.angVel) game.vehicle.angVel.set(0, 0, 0);
            if (game.vehicle.quat) game.vehicle.quat.copy(p.quat);
          }
        }
      }
      // v32.0.7 FPS Overhaul: Distance-cull unoccupied parked planes far from camera
      if (p.mesh) {
        if (isActive || !p.onGround || (p.speedMs || 0) > 1.0) {
          if (!p.mesh.visible) p.mesh.visible = true;
        } else {
          const pDistSq = p.mesh.position.x * p.mesh.position.x + p.mesh.position.z * p.mesh.position.z;
          const pMaxDist = (this.world && this.world._isAirborne) ? 4200 : 2200;
          const pVis = pDistSq <= (pMaxDist * pMaxDist);
          if (p.mesh.visible !== pVis) p.mesh.visible = pVis;
        }
      }
    }

    if (!wakeVisible && this.waterWake && this.waterWake.grp.visible) this.waterWake.grp.visible = false;
    if (!dustVisible && this.groundDust && this.groundDust.grp.visible) this.groundDust.grp.visible = false;

    // 5. High-Intensity Pooled Landing Light [L] (Illuminates Runways & Ground Ahead!)
    if (this.activePlane && this.activePlane.lightsOn) {
      const ap = this.activePlane;
      this._tmpFwd.set(0, 0, 1).applyQuaternion(ap.quat);
      this._tmpUp.set(0, 1, 0).applyQuaternion(ap.quat);
      this.world.toLocal(ap.gx + this._tmpFwd.x * 7.5 - this._tmpUp.x * 0.7, ap.gy + this._tmpFwd.y * 7.5 - this._tmpUp.y * 0.7, ap.gz + this._tmpFwd.z * 7.5 - this._tmpUp.z * 0.7, this.sharedLandingLight.position);
      this.sharedLandingTarget.position.set(
        this.sharedLandingLight.position.x + (this._tmpFwd.x - this._tmpUp.x * 0.18) * 140,
        this.sharedLandingLight.position.y + (this._tmpFwd.y - this._tmpUp.y * 0.18) * 140,
        this.sharedLandingLight.position.z + (this._tmpFwd.z - this._tmpUp.z * 0.18) * 140
      );
      this.sharedLandingLight.intensity = 10.5;
    } else if (this.sharedLandingLight.intensity > 0) {
      this.sharedLandingLight.intensity = 0;
    }

    // 6. Step Epic 5-Flare Salvos w/ Thick Curling Smoke Trails!
    for (let i = this.activeFlares.length - 1; i >= 0; i--) {
      const fl = this.activeFlares[i];
      fl.life -= stepDt;
      fl.vy -= 9.2 * stepDt;
      fl.vx *= Math.exp(-0.85 * stepDt);
      fl.vz *= Math.exp(-0.85 * stepDt);
      fl.gx += fl.vx * stepDt; fl.gy += fl.vy * stepDt; fl.gz += fl.vz * stepDt;
      this.world.toLocal(fl.gx, fl.gy, fl.gz, fl.mesh.position);
      const flick = 0.85 + Math.sin(performance.now() * 0.08 + i) * 0.25;
      fl.mesh.scale.setScalar(flick);
      fl.smokeCd -= stepDt;
      if (fl.smokeCd <= 0 && game && game.particles) {
        fl.smokeCd = 0.022;
        game.particles.emitRGB(fl.gx, fl.gy, fl.gz, (Math.random() - 0.5) * 1.5, 0.9, (Math.random() - 0.5) * 1.5, 1.0, 0.92, 0.72, 1.65, 0.0, 2.6);
      }
      if (fl.life <= 0) {
        this.scene.remove(fl.mesh);
        this.activeFlares.splice(i, 1);
      }
    }

    if (this.activeMissiles.length > 0) this._updateGuidedMissiles(stepDt, game);
    // v21.0 ANIMATE EXPANDING PLANE FIREBALLS & PHYSICAL 3D TUMBLING CRASH DEBRIS!
    for (let i = this.activeFireballs.length - 1; i >= 0; i--) {
      const fb = this.activeFireballs[i];
      fb.age += stepDt;
      const frac = fb.age / fb.maxAge;
      if (frac >= 1.0) {
        this.scene.remove(fb.grp);
        fb.grp.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        this.activeFireballs.splice(i, 1);
        continue;
      }
      this.world.toLocal(fb.gx, fb.gy + frac * 14.0, fb.gz, fb.grp.position);
      const grow = 1.0 + Math.pow(frac, 0.45) * 4.8;
      fb.coreM.scale.setScalar(grow * 0.72);
      fb.midM.scale.setScalar(grow * 1.05);
      fb.outM.scale.setScalar(grow * 1.38);
      fb.ringM.scale.setScalar(1.0 + Math.pow(frac, 0.55) * 14.5);
      fb.coreM.material.opacity = Math.max(0, 1.0 - frac * 1.9);
      fb.midM.material.opacity  = Math.max(0, 0.85 * (1.0 - frac * 1.25));
      fb.outM.material.opacity  = Math.max(0, 0.55 * (1.0 - frac));
      fb.ringM.material.opacity = Math.max(0, 0.80 * (1.0 - frac * 1.35));
    }
    for (let i = this.activeDebris.length - 1; i >= 0; i--) {
      const d = this.activeDebris[i];
      d.life -= stepDt;
      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.activeDebris.splice(i, 1);
        continue;
      }
      d.vy -= 24.5 * stepDt;
      d.gx += d.vx * stepDt; d.gy += d.vy * stepDt; d.gz += d.vz * stepDt;
      const gH = Math.max(seaL, this.world.getTerrainInfo(d.gx, d.gz, false).height);
      if (d.gy < gH + 0.35) {
        d.gy = gH + 0.35;
        d.vy = -d.vy * 0.36;
        d.vx *= 0.68; d.vz *= 0.68;
        d.rx *= 0.62; d.ry *= 0.62; d.rz *= 0.62;
      }
      d.mesh.rotation.x += d.rx * stepDt;
      d.mesh.rotation.y += d.ry * stepDt;
      d.mesh.rotation.z += d.rz * stepDt;
      this.world.toLocal(d.gx, d.gy, d.gz, d.mesh.position);
      d.trailCd -= stepDt;
      if (d.trailCd <= 0 && game && game.particles) {
        d.trailCd = d.flaming ? 0.045 : 0.085;
        if (d.flaming && d.life > 2.0) {
          game.particles.emitRGB(d.gx, d.gy, d.gz, (Math.random() - 0.5) * 2.5, 4.5, (Math.random() - 0.5) * 2.5, 1.0, 0.45, 0.08, 1.6, 0.4, 0.65);
        }
        game.particles.emitRGB(d.gx, d.gy + 0.3, d.gz, (Math.random() - 0.5) * 2.0, 3.2, (Math.random() - 0.5) * 2.0, 0.16, 0.16, 0.18, 2.2, 1.0, 1.4);
      }
    }
  },

  // ==========================================================================
  // MULTIPLAYER REMOTE PLANE SYNC + THUNDEROUS FLYOVER FEED
  // ==========================================================================
  syncRemotePlanes(remotePlayersMap, dt, game) {
    const activeIds = new Set();
    const flyList = this._remoteFlyoverScratch;
    flyList.length = 0;

    if (remotePlayersMap) {
      for (const [pid, rp] of remotePlayersMap.entries()) {
        if (!rp.plane || !rp.plane.id || !KK.PLANES[rp.plane.id]) continue;
        activeIds.add(pid);
        let entry = this.remotePlanes.get(pid);
        if (!entry || entry.id !== rp.plane.id) {
          if (entry && entry.mesh) this.scene.remove(entry.mesh);
          const mesh = this._buildAircraftMesh(rp.plane.id);
          const spR = KK.PLANES[rp.plane.id];
          const tagSpr = this._makePlaneTagSprite(`✈ ${rp.callsign || "PILOT"} • ${spR ? spR.id.toUpperCase() : "JET"}`);
          mesh.add(tagSpr);
          this.scene.add(mesh);
          entry = {
            id: rp.plane.id,
            callsign: rp.callsign || "PILOT",
            engineType: spR.engineType,
            mesh,
            quat: new THREE.Quaternion(),
            gx: rp.plane.x, gy: rp.plane.y, gz: rp.plane.z,
            vx: rp.plane.vx || 0, vy: rp.plane.vy || 0, vz: rp.plane.vz || 0,
            abAnim: 0, smokeCd: 0
          };
          if (this._thermalEnabled) this._applyThermalToMesh(mesh, true);
          this.remotePlanes.set(pid, entry);
        }
        const lf = Math.min(1, dt * 12);
        entry.vx = rp.plane.vx || 0; entry.vy = rp.plane.vy || 0; entry.vz = rp.plane.vz || 0;
        if (Math.hypot((rp.plane.x || 0) - entry.gx, (rp.plane.z || 0) - entry.gz) > 280) {
          entry.gx = rp.plane.x || 0; entry.gy = rp.plane.y || 0; entry.gz = rp.plane.z || 0;
        } else {
          entry.gx += entry.vx * dt * 0.65 + (rp.plane.x - entry.gx) * lf;
          entry.gy += entry.vy * dt * 0.65 + (rp.plane.y - entry.gy) * lf;
          entry.gz += entry.vz * dt * 0.65 + (rp.plane.z - entry.gz) * lf;
        }
        this.world.toLocal(entry.gx, entry.gy, entry.gz, entry.mesh.position);
        if (rp.plane.qw !== undefined) {
          this._tmpQ.set(rp.plane.qx || 0, rp.plane.qy || 0, rp.plane.qz || 0, rp.plane.qw || 1).normalize();
          entry.quat.slerp(this._tmpQ, Math.min(1, dt * 14));
          entry.mesh.quaternion.copy(entry.quat);
        } else {
          entry.mesh.rotation.set(rp.plane.p || 0, rp.plane.yaw || 0, rp.plane.r || 0, "YXZ");
        }
        const ud = entry.mesh.userData;
        const isRemOcc = (rp.plane.occ !== 0);
        const remSpd = Math.hypot(entry.vx || 0, entry.vy || 0, entry.vz || 0);
        if (ud) {
          const rThr = rp.plane.thr !== undefined ? rp.plane.thr : (isRemOcc ? 0.7 : 0);
          if (ud.pilotBodyMeshes) {
            for (let pk = 0; pk < ud.pilotBodyMeshes.length; pk++) {
              if (ud.pilotBodyMeshes[pk].visible !== isRemOcc) ud.pilotBodyMeshes[pk].visible = isRemOcc;
            }
          }
          if (ud.props) {
            const pSpin = (isRemOcc || rThr > 0.05 || remSpd > 6) ? dt * (2 + rThr * 28) : 0;
            if (pSpin > 0) {
              const remRpm = Math.max(0, Math.min(1, 0.08 + rThr * 0.92));
              const remBlur = Math.max(0, Math.min(0.92, (remRpm - 0.16) * 1.25));
              const remBlade = Math.max(0.14, 1.0 - Math.max(0, remRpm - 0.22) * 1.25);
              for (const pr of ud.props) {
                if (pr.userData && pr.userData.isTurbofan) {
                  pr.rotation.z += (0.75 + remRpm * 7.6) * dt;
                  if (pr.userData.blurDisc && pr.userData.blurMat) {
                    pr.userData.blurDisc.visible = remBlur > 0.02;
                    pr.userData.blurMat.opacity = remBlur;
                    if (remBlur > 0.02) pr.userData.blurDisc.rotation.z -= (2.4 + remRpm * 5.2) * dt;
                  }
                  if (pr.userData.bladeMat) {
                    pr.userData.bladeMat.opacity = remBlade;
                    if (pr.userData.bladesGrp) pr.userData.bladesGrp.visible = remBlade > 0.16;
                  }
                } else {
                  pr.rotation.z += pSpin;
                }
              }
            }
          }
          if (ud.afterburners) {
            const abVis = (isRemOcc || rThr > 0.35) && rThr > 0.35;
            const abOp = Math.min(0.92, Math.max(0, (rThr - 0.30) * 1.05));
            for (const c of ud.afterburners) { c.visible = abVis; c.material.opacity = abOp; c.scale.set(1, 0.7 + rThr * 0.9, 1); }
          }
          if (ud.ailerons) {
            const rCr = rp.plane.cr || 0;
            for (const a of ud.ailerons) a.mesh.rotation.x += (-rCr * a.side * 0.42 - a.mesh.rotation.x) * Math.min(1, dt * 12);
          }
          if (ud.elevators) {
            const rCp = rp.plane.cp || 0;
            for (const ev of ud.elevators) {
              const mEv = ev.mesh || ev;
              mEv.rotation.x += ((ev.isCanard ? rCp * 0.34 : -rCp * 0.42) - mEv.rotation.x) * Math.min(1, dt * 12);
            }
          }
          if (ud.rudders) {
            const rCy = rp.plane.cy || 0;
            for (const rd of ud.rudders) rd.rotation.y += (-rCy * 0.42 - rd.rotation.y) * Math.min(1, dt * 12);
          }
          if (ud.airbrakes) {
            entry.abAnim += ((rp.plane.ab ? 1 : 0) - entry.abAnim) * Math.min(1, dt * 8);
            for (const ab of ud.airbrakes) ab.mesh.rotation[ab.axis] = ab.openAngle * entry.abAnim;
          }
          if (ud.vtolNozzles) {
            const tRot = rp.plane.vt ? -Math.PI * 0.48 : 0;
            for (const vn of ud.vtolNozzles) vn.rotation.x += (tRot - vn.rotation.x) * Math.min(1, dt * 5);
          }
          if (ud.vtolDoors) {
            const dRot = rp.plane.vt ? -0.92 : 0;
            for (const vd of ud.vtolDoors) vd.rotation.x += (dRot - vd.rotation.x) * Math.min(1, dt * 5);
          }
          if (ud.navLightsGroup) ud.navLightsGroup.visible = !!rp.plane.l;
          if (ud.gearGroup) ud.gearGroup.visible = !!rp.plane.g;
          // Sync visible missing wing / tail battle damage on remote multiplayer aircraft!
          const rShowL = (rp.plane.wl !== 0);
          const rShowR = (rp.plane.wr !== 0);
          const rShowT = (rp.plane.wt !== 0);
          if (ud.wingMeshesL) for (let k = 0; k < ud.wingMeshesL.length; k++) ud.wingMeshesL[k].visible = rShowL;
          if (ud.wingMeshesR) for (let k = 0; k < ud.wingMeshesR.length; k++) ud.wingMeshesR[k].visible = rShowR;
          if (ud.tailMeshes)  for (let k = 0; k < ud.tailMeshes.length; k++)  ud.tailMeshes[k].visible  = rShowT;
          if (ud.damageVisuals) {
            if (ud.damageVisuals.wingLStub) ud.damageVisuals.wingLStub.visible = !rShowL;
            if (ud.damageVisuals.wingRStub) ud.damageVisuals.wingRStub.visible = !rShowR;
          }
        }
        if (rp.plane.sm && game && game.particles) {
          entry.smokeCd -= dt;
          if (entry.smokeCd <= 0) {
            entry.smokeCd = 0.04;
            const rgb = this.getSmokeRgb(rp.plane.sc || "cyan");
            game.particles.emitRGB(entry.gx, entry.gy, entry.gz, 0, 0, 0, rgb[0], rgb[1], rgb[2], 2.0, 0.0, 2.4);
          }
        }
        // Only feed loud flyover engine audio when occupied OR moving / throttle up!
        if (isRemOcc || (rp.plane.thr || 0) > 0.10 || remSpd > 10) {
          flyList.push(entry);
        }
      }
    }

    if (this.world && this.world.reconJets) {
      for (let i = 0; i < this.world.reconJets.length; i++) {
        const j = this.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        flyList.push({
          gx: j.gx, gy: j.gy, gz: j.gz,
          vx: j.vx || 0, vy: j.vy || 0, vz: j.vz || 0,
          engineType: "afterburner"
        });
      }
    }

    // Also include any unmanned/gliding local planes in flyList so bystanders hear their own plane screaming past!
    for (let i = 0; i < this.spawnedPlanes.length; i++) {
      const lp = this.spawnedPlanes[i];
      if (!lp || lp === this.activePlane) continue;
      if ((lp.speedMs || 0) > 8 || (lp.throttle || 0) > 0.12) {
        flyList.push({
          gx: lp.gx, gy: lp.gy, gz: lp.gz,
          vx: lp.vx || 0, vy: lp.vy || 0, vz: lp.vz || 0,
          engineType: (lp.spec && lp.spec.engineType) || "jet"
        });
      }
    }

    for (const [pid, entry] of this.remotePlanes.entries()) {
      if (!activeIds.has(pid)) {
        if (entry.mesh) {
          this.scene.remove(entry.mesh);
          this._disposePlaneMesh(entry.mesh);
        }
        this.remotePlanes.delete(pid);
      }
    }
    return flyList;
  },

  // ==========================================================================
  // v32.29.0 HIGH-ALTITUDE VOLUMETRIC ENGINE CONTRAILS
  // Crossed dual-plane 3D ice-crystal vapor ribbons sourced from each jet
  // engine exhaust nozzle above 380m MSL (smooth ramp to full density at 760m).
  // ==========================================================================
  _getContrailMat() {
    if (this._contrailMat) return this._contrailMat;
    if (typeof THREE === "undefined") return null;
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 64;
    const ctx = cv.getContext("2d");
    // Feathered wispy ice-vapor ribbon (transparent at lateral edges, dense sunlit core)
    const grad = ctx.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0.00, "rgba(255,255,255,0.00)");
    grad.addColorStop(0.18, "rgba(232,244,255,0.22)");
    grad.addColorStop(0.42, "rgba(248,252,255,0.72)");
    grad.addColorStop(0.50, "rgba(255,255,255,0.92)");
    grad.addColorStop(0.58, "rgba(248,252,255,0.72)");
    grad.addColorStop(0.82, "rgba(232,244,255,0.22)");
    grad.addColorStop(1.00, "rgba(255,255,255,0.00)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 64);
    // Subtle organic condensation wisps along ribbon length
    for (let i = 0; i < 48; i++) {
      const x = Math.random() * 256;
      const y = 16 + Math.random() * 32;
      const r = 6 + Math.random() * 14;
      const g2 = ctx.createRadialGradient(x, y, 1, x, y, r);
      g2.addColorStop(0, "rgba(255,255,255,0.22)");
      g2.addColorStop(1, "rgba(255,255,255,0.0)");
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    this._contrailMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexColors: true,
      blending: THREE.AdditiveBlending
    });
    return this._contrailMat;
  },

  _disposePlaneContrails(plane) {
    if (!plane || !Array.isArray(plane._contrailRibbons)) return;
    for (let i = 0; i < plane._contrailRibbons.length; i++) {
      const rib = plane._contrailRibbons[i];
      if (!rib) continue;
      if (rib.mesh && rib.mesh.parent) rib.mesh.parent.remove(rib.mesh);
      if (rib.geo && typeof rib.geo.dispose === "function") rib.geo.dispose();
    }
    plane._contrailRibbons = null;
  },

  _createContrailRibbon(maxPts) {
    const mat = this._getContrailMat();
    if (!mat) return null;
    // Two crossed quads per segment (horizontal + vertical) so ribbon is volumetric from all angles
    const vertsPerPt = 4; // 2 horiz + 2 vert
    const posArr = new Float32Array(maxPts * vertsPerPt * 3);
    const colArr = new Float32Array(maxPts * vertsPerPt * 3);
    const uvArr  = new Float32Array(maxPts * vertsPerPt * 2);
    const idxArr = [];
    for (let i = 0; i < maxPts; i++) {
      const base = i * 4;
      uvArr[(base + 0) * 2 + 1] = 0;
      uvArr[(base + 1) * 2 + 1] = 1;
      uvArr[(base + 2) * 2 + 1] = 0;
      uvArr[(base + 3) * 2 + 1] = 1;
      if (i < maxPts - 1) {
        const a = base, b = base + 4;
        // Horizontal ribbon strip
        idxArr.push(a + 0, a + 1, b + 0, a + 1, b + 1, b + 0);
        // Vertical ribbon strip
        idxArr.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
    geo.setIndex(idxArr);
    geo.setDrawRange(0, 0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.visible = false;
    mesh.renderOrder = 3;
    if (this.scene) this.scene.add(mesh);
    const pts = [];
    for (let i = 0; i < maxPts; i++) {
      pts.push({ gx: 0, gy: 0, gz: 0, rx: 1, ry: 0, rz: 0, ux: 0, uy: 1, uz: 0, u: 0, age: 99, active: false });
    }
    return { mesh, geo, posArr, colArr, uvArr, pts, maxPts, totalDist: 0, count: 0 };
  },

  _updatePlaneContrails(p, engOffsets, mods, stepDt, game) {
    if (!p || !p.spec || !this.scene || !this.world) return;
    const sp = p.spec;
    // Jet, afterburner & heavy high-altitude turboprop (K-95 Bear) aircraft form engine contrails
    if (sp.engineType !== "jet" && sp.engineType !== "afterburner" && p.id !== "k95_bomber") return;

    const isAn225 = (p.id === "an225" || p.id === "an225_mil");
    const isHeavy = (isAn225 || p.id === "il76" || p.id === "a140_awacs" || p.id === "k160_bomber" || p.id === "k95_bomber");
    // Heavy multi-engine airlifters/bombers/AWACS form visible vapor trails lower (150m+ MSL, full at 360m+ MSL); jets start at 220m MSL
    const altStart = isHeavy ? 150 : 220;
    const altSpan  = isHeavy ? 210 : 240;
    const altFrac = Math.max(0, Math.min(1, ((p.gy || 0) - altStart) / altSpan));
    const minSpd = isHeavy ? 155 : 185;
    const speedOk = !p.onGround && !p.crashed && (p.speedKmh || 0) > minSpd && (p.fuel || 0) > 0 && (p.throttle || 0) > 0.10;
    // Lazy-allocate contrail ribbons ONLY when aircraft climbs into contrail altitude!
    if (!p._contrailRibbons) {
      if (!speedOk || altFrac <= 0.02) return;
      p._contrailRibbons = [];
      for (let i = 0; i < engOffsets.length; i++) {
        p._contrailRibbons.push(this._createContrailRibbon(48));
      }
    }

    const MAX_PTS = 48;
    const MAX_AGE = isAn225 ? 7.2 : (isHeavy ? 6.2 : 5.4);
    const baseW = isAn225 ? 1.65 : (isHeavy ? 1.05 : 0.42);
    const expandW = isAn225 ? 8.2 : (isHeavy ? 5.8 : 3.3);
    const stepDist = isAn225 ? 9.5 : (isHeavy ? 10.5 : 7.0);

    if (!this._tmpContrailLocal) this._tmpContrailLocal = new THREE.Vector3();
    const loc = this._tmpContrailLocal;

    for (let ei = 0; ei < engOffsets.length; ei++) {
      const rib = p._contrailRibbons[ei];
      if (!rib) continue;
      const [ek, exL, eyL, ezL] = engOffsets[ei];
      const modE = mods && mods[ek];
      const wingDead = !!(modE && modE.wing && mods[modE.wing] && mods[modE.wing].hp <= 0);
      const eFrac = modE ? Math.max(0, (modE.hp || 0) / Math.max(1, modE.max || modE.maxHp || 100)) : 1.0;
      const emitting = speedOk && altFrac > 0.02 && !wingDead && eFrac > 0.15;

      // Age existing points and prune expired tail
      let activeCount = 0;
      for (let i = 0; i < rib.count; i++) {
        const pt = rib.pts[i];
        pt.age += stepDt;
        pt.gy += stepDt * 0.22;
        if (pt.age < MAX_AGE) activeCount = i + 1;
        else pt.active = false;
      }
      rib.count = activeCount;

      if (emitting) {
        const gapZ = ezL - (isHeavy ? 2.6 : 1.6);
        const nx = p.gx + this._tmpRight.x * exL + this._tmpUp.x * eyL + this._tmpFwd.x * gapZ;
        const ny = p.gy + this._tmpRight.y * exL + this._tmpUp.y * eyL + this._tmpFwd.y * gapZ;
        const nz = p.gz + this._tmpRight.z * exL + this._tmpUp.z * eyL + this._tmpFwd.z * gapZ;

        if (rib.count === 0) {
          const h = rib.pts[0];
          h.gx = nx; h.gy = ny; h.gz = nz;
          h.rx = this._tmpRight.x; h.ry = this._tmpRight.y; h.rz = this._tmpRight.z;
          h.ux = this._tmpUp.x;    h.uy = this._tmpUp.y;    h.uz = this._tmpUp.z;
          h.u = rib.totalDist; h.age = 0; h.active = true;
          rib.count = 1;
        } else {
          // Measure world distance from anchor point (pts[1] if present, else pts[0])
          const anchor = rib.count > 1 ? rib.pts[1] : rib.pts[0];
          const dMoved = Math.hypot(nx - anchor.gx, ny - anchor.gy, nz - anchor.gz);
          if (dMoved > 85) {
            // Re-entered contrail altitude/throttle after flying far away — start a fresh ribbon instead of stretching across the sky!
            const h0 = rib.pts[0];
            h0.gx = nx; h0.gy = ny; h0.gz = nz;
            h0.rx = this._tmpRight.x; h0.ry = this._tmpRight.y; h0.rz = this._tmpRight.z;
            h0.ux = this._tmpUp.x;    h0.uy = this._tmpUp.y;    h0.uz = this._tmpUp.z;
            h0.u = rib.totalDist; h0.age = 0; h0.active = true;
            rib.count = 1;
          } else {
            if (rib.count === 1 || dMoved >= stepDist) {
              const newCount = Math.min(MAX_PTS, rib.count + 1);
              for (let i = newCount - 1; i > 0; i--) {
                const dst = rib.pts[i], src = rib.pts[i - 1];
                dst.gx = src.gx; dst.gy = src.gy; dst.gz = src.gz;
                dst.rx = src.rx; dst.ry = src.ry; dst.rz = src.rz;
                dst.ux = src.ux; dst.uy = src.uy; dst.uz = src.uz;
                dst.u = src.u; dst.age = src.age; dst.active = src.active;
              }
              rib.totalDist += dMoved / 38.0;
              rib.count = newCount;
            }
            // Head point ALWAYS tracks live nozzle smoothly with world-locked UV (ZERO jitter!)
            const h = rib.pts[0];
            const hPrev = rib.count > 1 ? rib.pts[1] : h;
            const segD = Math.hypot(nx - hPrev.gx, ny - hPrev.gy, nz - hPrev.gz);
            h.gx = nx; h.gy = ny; h.gz = nz;
            h.rx = this._tmpRight.x; h.ry = this._tmpRight.y; h.rz = this._tmpRight.z;
            h.ux = this._tmpUp.x;    h.uy = this._tmpUp.y;    h.uz = this._tmpUp.z;
            h.u = hPrev.u + segD / 38.0;
            h.age = 0; h.active = true;
          }
        }
      }

      if (rib.count < 2) {
        rib.mesh.visible = false;
        continue;
      }
      rib.mesh.visible = true;
      rib.geo.setDrawRange(0, (rib.count - 1) * 12);

      const posArr = rib.posArr;
      const colArr = rib.colArr;
      const uvArr  = rib.uvArr;
      const thrBoost = 0.65 + 0.35 * Math.min(1.15, p.throttle || 0.5);
      const peakBr = Math.min(1.0, (0.45 + 0.55 * altFrac) * thrBoost);

      for (let i = 0; i < rib.count; i++) {
        const pt = rib.pts[i];
        const lifeT = Math.min(1.0, pt.age / MAX_AGE);
        const w = baseW + (lifeT * (0.45 + 0.55 * lifeT)) * expandW;
        const fadeIn = Math.min(1.0, i / 1.8);
        const fadeOut = (1.0 - lifeT) * (1.0 - lifeT);
        const br = peakBr * fadeIn * fadeOut;

        this.world.toLocal(pt.gx, pt.gy, pt.gz, loc);
        const vBase = i * 12;
        posArr[vBase + 0] = loc.x - pt.rx * w; posArr[vBase + 1] = loc.y - pt.ry * w; posArr[vBase + 2] = loc.z - pt.rz * w;
        posArr[vBase + 3] = loc.x + pt.rx * w; posArr[vBase + 4] = loc.y + pt.ry * w; posArr[vBase + 5] = loc.z + pt.rz * w;
        posArr[vBase + 6] = loc.x - pt.ux * w; posArr[vBase + 7] = loc.y - pt.uy * w; posArr[vBase + 8] = loc.z - pt.uz * w;
        posArr[vBase + 9] = loc.x + pt.ux * w; posArr[vBase + 10] = loc.y + pt.uy * w; posArr[vBase + 11] = loc.z + pt.uz * w;

        const uBase = i * 8;
        uvArr[uBase + 0] = pt.u;
        uvArr[uBase + 2] = pt.u;
        uvArr[uBase + 4] = pt.u;
        uvArr[uBase + 6] = pt.u;

        const cr = br * (0.96 - lifeT * 0.06);
        const cg = br * (0.98 - lifeT * 0.03);
        const cb = br;
        for (let k = 0; k < 4; k++) {
          const cbIdx = vBase + k * 3;
          colArr[cbIdx + 0] = cr;
          colArr[cbIdx + 1] = cg;
          colArr[cbIdx + 2] = cb;
        }
      }
      rib.geo.attributes.position.needsUpdate = true;
      rib.geo.attributes.color.needsUpdate = true;
      rib.geo.attributes.uv.needsUpdate = true;
    }
  },

  syncContrailsOriginShift(dx, dz) {
    if (!this.spawnedPlanes || (!dx && !dz)) return;
    for (let pi = 0; pi < this.spawnedPlanes.length; pi++) {
      const p = this.spawnedPlanes[pi];
      if (!p || !Array.isArray(p._contrailRibbons)) continue;
      for (let ri = 0; ri < p._contrailRibbons.length; ri++) {
        const rib = p._contrailRibbons[ri];
        if (!rib || !rib.mesh || !rib.mesh.visible || rib.count < 2) continue;
        const posArr = rib.posArr;
        const vEnd = rib.count * 12;
        for (let vi = 0; vi < vEnd; vi += 3) {
          posArr[vi] += dx;
          posArr[vi + 2] += dz;
        }
        rib.geo.attributes.position.needsUpdate = true;
      }
    }
  }
});
