// ============================================================================
// js/vehicles/planes/plane_cockpit_hud.js — 3D Cockpit Instruments, Live MFDs, HOTAS Animation & X-Ray Module Health Sync
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.PlaneManager.prototype, {
  // v21.2 LIVE 3-TIER 3D COCKPIT INSTRUMENTS, HOTAS ANIMATION, MODULE DAMAGE DIAGRAM & X-RAY HEALTH SYNC!
  _updateCockpitInstruments(p, ud, stepDt, isCockpitView, isOccupied, ctrlRoll, ctrlPitch, ctrlYaw, game) {
    // 1. Hide pilot's own head/torso in 1st-person cockpit view AND whenever plane is parked/unoccupied!
    if (ud.pilotBodyMeshes) {
      const showPilot = !!(isOccupied && !isCockpitView);
      for (let k = 0; k < ud.pilotBodyMeshes.length; k++) {
        if (ud.pilotBodyMeshes[k].visible !== showPilot) ud.pilotBodyMeshes[k].visible = showPilot;
      }
    }
    // 2. Soften canopy glass opacity cleanly from inside cockpit view so sky & clouds stay crystal-clear!
    if (ud.canopyGlassMat) {
      const wantOp = isCockpitView ? 0.14 : (ud.canopyBaseOpacity || 0.56);
      if (Math.abs(ud.canopyGlassMat.opacity - wantOp) > 0.01) {
        ud.canopyGlassMat.opacity = wantOp;
      }
    }

    // 2B. Visually detach Left/Right Wings (including pylons/pods/tanks/lights) & Tail Fins/Rudders + toggle exterior scorch/dent decals!
    const mods = p.modules || null;
    if (mods) {
      const showL = !mods.wingL || mods.wingL.hp > 0;
      const showR = !mods.wingR || mods.wingR.hp > 0;
      const showLOut = showL && (!mods.wingLOut || mods.wingLOut.hp > 0);
      const showROut = showR && (!mods.wingROut || mods.wingROut.hp > 0);
      const showT = !mods.tail  || mods.tail.hp  > 0;
      if (ud.wingMeshesL) {
        for (let k = 0; k < ud.wingMeshesL.length; k++) {
          if (ud.wingMeshesL[k].visible !== showL) ud.wingMeshesL[k].visible = showL;
        }
      }
      if (ud.wingMeshesR) {
        for (let k = 0; k < ud.wingMeshesR.length; k++) {
          if (ud.wingMeshesR[k].visible !== showR) ud.wingMeshesR[k].visible = showR;
        }
      }
      if (ud.wingOutMeshesL) {
        for (let k = 0; k < ud.wingOutMeshesL.length; k++) {
          if (ud.wingOutMeshesL[k].visible !== showLOut) ud.wingOutMeshesL[k].visible = showLOut;
        }
      }
      if (ud.wingOutMeshesR) {
        for (let k = 0; k < ud.wingOutMeshesR.length; k++) {
          if (ud.wingOutMeshesR[k].visible !== showROut) ud.wingOutMeshesR[k].visible = showROut;
        }
      }
      if (ud.tailMeshes) {
        for (let k = 0; k < ud.tailMeshes.length; k++) {
          if (ud.tailMeshes[k].visible !== showT) ud.tailMeshes[k].visible = showT;
        }
      }
      if (ud.damageVisuals) {
        const dv = ud.damageVisuals;
        if (dv.wingLStub) dv.wingLStub.visible = !showL;
        if (dv.wingRStub) dv.wingRStub.visible = !showR;
        if (dv.wingLDmg)  dv.wingLDmg.visible  = showL && !!(mods.wingL && mods.wingL.hp < 72);
        if (dv.wingRDmg)  dv.wingRDmg.visible  = showR && !!(mods.wingR && mods.wingR.hp < 72);
        if (dv.engLDmg)   dv.engLDmg.visible   = !!(mods.engineL && mods.engineL.hp < 72);
        if (dv.engRDmg)   dv.engRDmg.visible   = !!(mods.engineR && mods.engineR.hp < 72);
        if (dv.fuseDmg)   dv.fuseDmg.visible   = !!((mods.fuelTank && mods.fuelTank.hp < 72) || (mods.pilot && mods.pilot.hp < 72));
        if (dv.tailDmg)   dv.tailDmg.visible   = !!(mods.tail && mods.tail.hp < 72);
      }
      // 2C. Live [X] X-Ray Internal Module Health Coloring (Healthy -> Yellow -> Pulsing Red -> Charred Black)
      if (p.xrayOn && ud.moduleXrayMats) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.014);
        for (const mKey in ud.moduleXrayMats) {
          const mats = ud.moduleXrayMats[mKey];
          const mod = mods[mKey];
          if (!mod || !mats) continue;
          const frac = Math.max(0, Math.min(1, mod.hp / Math.max(1, mod.max || 100)));
          for (let k = 0; k < mats.length; k++) {
            const mt = mats[k];
            if (frac <= 0) {
              mt.color.setHex(0x262626);
              mt.emissive.setHex(0x140606);
              mt.emissiveIntensity = 0.25;
            } else if (frac < 0.35) {
              mt.color.setHex(0xef4444);
              mt.emissive.setHex(0xb91c1c);
              mt.emissiveIntensity = 0.45 + pulse * 0.65;
            } else if (frac < 0.72) {
              mt.color.setHex(0xfacc15);
              mt.emissive.setHex(0x854d0e);
              mt.emissiveIntensity = 0.55;
            } else {
              mt.color.setHex(mt.userData._baseColorHex !== undefined ? mt.userData._baseColorHex : 0x22c55e);
              mt.emissive.setHex(mt.userData._baseEmissiveHex !== undefined ? mt.userData._baseEmissiveHex : 0x111111);
              if (!mt.userData._isHotCore) mt.emissiveIntensity = 0.55;
            }
          }
        }
      }
    }

    const cr = ud.cockpitRig;
    if (!cr) return;
    const tier = cr.tier || "standard";

    // 3. Animate HOTAS Joystick / Yoke (Pitch + Roll), Sliding Engine Throttle + Afterburner Detent, Rudder Pedals & 3D Horizon Bar!
    if (cr.stickPivot) {
      const tgtP = (ctrlPitch || 0) * 0.34;
      const tgtR = (ctrlRoll || 0) * 0.36;
      cr.stickPivot.rotation.x += (tgtP - cr.stickPivot.rotation.x) * Math.min(1, stepDt * 16);
      cr.stickPivot.rotation.z += (tgtR - cr.stickPivot.rotation.z) * Math.min(1, stepDt * 16);
    }
    const thrVal = Math.max(0, Math.min(1, p.throttle || 0));
    const inAfterburner = (thrVal > 0.85 && p.fuel > 0 && p.spec && p.spec.engineType === "afterburner");
    if (cr.throttlePivot) {
      const tgtSlideZ = (cr.throttleBaseZ || 0) - 0.115 + thrVal * 0.235;
      const tgtThrRot = -0.22 + thrVal * 0.52 + (inAfterburner ? 0.08 : 0);
      cr.throttlePivot.position.z += (tgtSlideZ - cr.throttlePivot.position.z) * Math.min(1, stepDt * 14);
      cr.throttlePivot.rotation.x += (tgtThrRot - cr.throttlePivot.rotation.x) * Math.min(1, stepDt * 14);
    }
    if (cr.abDetentMat) {
      cr.abDetentMat.color.setHex(inAfterburner ? 0xff4518 : 0x5c1914);
    }
    if (cr.rudderL && cr.rudderR) {
      const ped = (ctrlYaw || 0) * 0.06;
      cr.rudderL.position.z = (cr._baseRudderZ !== undefined ? cr._baseRudderZ : (cr._baseRudderZ = cr.rudderL.position.z)) + ped;
      cr.rudderR.position.z = cr._baseRudderZ - ped;
    }
    if (cr.horizonBarPivot) {
      const tgtRoll3d = -(p.roll || 0);
      const tgtPitchY = (cr.horizonBaseY || 0) + Math.max(-0.048, Math.min(0.048, (p.pitch || 0) * 0.065));
      cr.horizonBarPivot.rotation.z += (tgtRoll3d - cr.horizonBarPivot.rotation.z) * Math.min(1, stepDt * 16);
      cr.horizonBarPivot.position.y += (tgtPitchY - cr.horizonBarPivot.position.y) * Math.min(1, stepDt * 16);
    }

    // 4. Flashing Master Caution / Stall Warning LED + Fuel / Gear / RWR Annunciators
    const isStall = p.isStalling !== undefined
      ? !!p.isStalling
      : (!p.onGround && !p.vtolMode && !(p.spec && p.spec.isHelicopter) && (p.speedKmh || 0) < ((p.spec && p.spec.stallKmh) || 70) * (p.gearDown ? 0.84 : 1.0));
    const fuelFrac = (p.fuel !== undefined ? p.fuel : 100) / Math.max(1, p.fuelCapacity || 100);
    const hpFrac = (p.hp !== undefined ? p.hp : 100) / Math.max(1, p.maxHp || 100);
    let anyModCrit = false;
    if (mods) {
      for (const mk in mods) { if ((mods[mk].hp / (mods[mk].max || 100)) < 0.5) { anyModCrit = true; break; } }
    }
    const blink = (Math.floor(performance.now() * 0.006) % 2) === 0;
    const masterCaution = isStall || fuelFrac < 0.22 || hpFrac < 0.55 || anyModCrit || (this.lockedTargetId && cr.isMilitary);
    if (cr.warnMasterMat) cr.warnMasterMat.color.setHex((masterCaution && blink) ? (isStall || anyModCrit ? 0xff2b44 : 0xffb703) : 0x332005);
    if (cr.warnStallMat)  cr.warnStallMat.color.setHex((isStall && blink) ? 0xff2b44 : 0x2a1014);
    if (cr.warnFuelMat)   cr.warnFuelMat.color.setHex(((fuelFrac < 0.22 || (mods && mods.fuelTank && mods.fuelTank.hp < 65)) && blink) ? 0xffb703 : 0x2a200c);
    if (cr.warnGearMat)   cr.warnGearMat.color.setHex(p.gearDown ? 0x22ff88 : 0x162b22);
    if (cr.warnRwrMat)    cr.warnRwrMat.color.setHex((this.lockedTargetId && cr.isMilitary) ? 0x00f0ff : 0x12222b);

    // 5. Render 3 Tier-Specific Cockpit Displays at ~10 Hz in Cockpit View!
    cr._mfdAccum = (cr._mfdAccum || 0) + stepDt;
    const forceFirstDraw = !cr._mfdDrawnOnce;
    if (!forceFirstDraw && (!isCockpitView || cr._mfdAccum < 0.10)) return;
    cr._mfdAccum = 0;
    cr._mfdDrawnOnce = true;
    if (typeof cr.customUpdate === "function") {
      cr.customUpdate(p, ctrlRoll, ctrlPitch);
      return;
    }

    const accentStr = tier === "primitive" ? "#f5c156" : ((p.id === "f205e") ? "#ff8c2b" : ((p.id === "falke140") ? "#00f0ff" : "#39ff88"));
    const avionicsGlitch = !!(mods && mods.avionics && mods.avionics.hp < 35 && Math.random() < 0.22);
    const hdgDeg = Math.round(((Math.atan2(Math.sin(p.yaw || 0), -Math.cos(p.yaw || 0)) * 180 / Math.PI) + 360) % 360);

    // Helper: draw vintage round steam gauge for Primitive tier
    const drawAnalogGauge = (ctx, gx, gy, gr, label, valTxt, needleAng, redFrac = 0.85) => {
      ctx.fillStyle = "#121512";
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8a7a52"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
      for (let t = 0; t < 12; t++) {
        const a = -Math.PI * 0.75 + (t / 11) * (Math.PI * 1.5);
        ctx.strokeStyle = (t / 11 >= redFrac) ? "#ef4444" : "#d6ccb0";
        ctx.lineWidth = (t % 3 === 0) ? 2.0 : 1.0;
        ctx.beginPath();
        ctx.moveTo(gx + Math.cos(a) * (gr - 7), gy + Math.sin(a) * (gr - 7));
        ctx.lineTo(gx + Math.cos(a) * (gr - 2), gy + Math.sin(a) * (gr - 2));
        ctx.stroke();
      }
      ctx.fillStyle = "#c8bfa2"; ctx.font = "bold 9px monospace"; ctx.textAlign = "center";
      ctx.fillText(label, gx, gy - gr * 0.32);
      ctx.fillStyle = "#f5d37a"; ctx.font = "bold 10px monospace";
      ctx.fillText(valTxt, gx, gy + gr * 0.56);
      ctx.strokeStyle = "#ff5b3b"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + Math.cos(needleAng) * (gr - 8), gy + Math.sin(needleAng) * (gr - 8)); ctx.stroke();
      ctx.fillStyle = "#d6ccb0"; ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.textAlign = "left";
    };

    // 5A. LEFT DISPLAY — PRIMITIVE ANALOG STEAM GAUGES | STANDARD NAV/TAC RADAR | MODERN AESA RADAR!
    if (cr.radMfd) {
      const { ctx, cv, tex } = cr.radMfd;
      const W = cv.width, H = cv.height;
      if (tier === "primitive") {
        // 3 Vintage Mechanical Round Gauges (Airspeed, Altimeter, Magnetic Compass!)
        ctx.fillStyle = "#1d221b";
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "#4d5444"; ctx.lineWidth = 3;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        const maxSpd = (p.spec && p.spec.maxKmh) || 260;
        const spdFrac = Math.min(1.05, (p.speedKmh || 0) / Math.max(100, maxSpd));
        drawAnalogGauge(ctx, W * 0.27, H * 0.30, 42, "KM/H", `${Math.round(p.speedKmh || 0)}`, -Math.PI * 0.75 + spdFrac * Math.PI * 1.5, 0.88);
        const altFrac = ((p.agl || 0) % 1000) / 1000;
        drawAnalogGauge(ctx, W * 0.73, H * 0.30, 42, "ALT m", `${Math.round(p.agl || 0)}`, -Math.PI * 0.5 + altFrac * Math.PI * 2, 1.1);
        // Bottom Magnetic Compass
        const compAng = ((hdgDeg - 90) * Math.PI) / 180;
        drawAnalogGauge(ctx, W * 0.50, H * 0.75, 40, "COMP", `${String(hdgDeg).padStart(3, "0")}°`, compAng, 1.1);
      } else {
        // Standard Classic Radar OR Modern AESA Tactical Radar!
        const cx = W * 0.5, cy = H * 0.54, R = W * 0.40;
        ctx.fillStyle = tier === "modern" ? "#030c14" : "#04130b";
        ctx.fillRect(0, 0, W, H);
        if (avionicsGlitch) {
          ctx.fillStyle = "#ef4444"; ctx.font = "bold 14px monospace";
          ctx.fillText("AVIONICS FAULT", 32, H * 0.5);
        } else {
          ctx.strokeStyle = tier === "modern" ? "rgba(0, 240, 255, 0.28)" : "rgba(57, 255, 136, 0.28)";
          ctx.lineWidth = 1.2;
          for (const f of [0.35, 0.70, 1.0]) { ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, Math.PI * 2); ctx.stroke(); }
          ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
          if (tier === "modern") {
            // AESA 120-degree forward scan cone & azimuth ticks
            ctx.strokeStyle = "rgba(0, 240, 255, 0.22)";
            ctx.beginPath();
            ctx.moveTo(cx, cy); ctx.lineTo(cx - R * 0.86, cy - R * 0.5);
            ctx.moveTo(cx, cy); ctx.lineTo(cx + R * 0.86, cy - R * 0.5);
            ctx.stroke();
          }

          const sw = (performance.now() * (tier === "modern" ? 0.0055 : 0.0040)) % (Math.PI * 2);
          ctx.fillStyle = tier === "modern" ? "rgba(0, 240, 255, 0.16)" : "rgba(57, 255, 136, 0.18)";
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, sw - 0.55, sw); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = accentStr; ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(sw) * R, cy + Math.sin(sw) * R); ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.beginPath(); ctx.moveTo(cx, cy - 6); ctx.lineTo(cx - 4.5, cy + 4.5); ctx.lineTo(cx + 4.5, cy + 4.5); ctx.closePath(); ctx.fill();

          const rdrModHp = (mods && mods.cftRadar) ? mods.cftRadar.hp : 100;
          const rdrScale = rdrModHp <= 0 ? 0.25 : (rdrModHp < 40 ? 0.50 : 1.0);
          const rangeM = ((p.spec && p.spec.radarRange) ? p.spec.radarRange : 3600) * rdrScale;
          const headAng = p.yaw || 0;
          const targets = (this.radarTargets && this.radarTargets.length > 0) ? this.radarTargets : [];
          for (let ti = 0; ti < targets.length; ti++) {
            const t = targets[ti];
            const dx = t.gx - p.gx, dz = t.gz - p.gz;
            const dist = Math.hypot(dx, dz);
            if (dist > rangeM) continue;
            const rel = headAng - Math.atan2(dx, dz);
            const rr = (dist / rangeM) * R;
            const bx = cx + Math.sin(rel) * rr;
            const by = cy - Math.cos(rel) * rr;
            ctx.fillStyle = t.kind === "AIR" ? "#38bdf8" : (t.kind === "KAIJU" ? "#ff3b5c" : "#ffd166");
            ctx.fillRect(bx - 3.5, by - 3.5, 7, 7);
            if (this.lockedTargetId === t.id) {
              ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.8;
              ctx.strokeRect(bx - 7, by - 7, 14, 14);
            }
          }
          ctx.fillStyle = rdrScale < 1 ? "#facc15" : accentStr;
          ctx.font = "bold 12px monospace";
          const rdrHdr = tier === "modern" ? `AESA ${(rangeM / 1000).toFixed(1)}K` : (cr.isMilitary ? `RADAR ${(rangeM / 1000).toFixed(1)}K` : "NAV SCOPE");
          ctx.fillText(rdrScale < 1 ? `${rdrHdr} [DEG]` : rdrHdr, 8, 16);
          ctx.fillText(`TGT:${targets.length}`, W - 52, 16);
        }
      }
      tex.needsUpdate = true;
    }

    // 5B. CENTER DISPLAY — PRIMITIVE MECHANICAL GYRO | STANDARD/MODERN PFD w/ 3D HORIZON BAR!
    if (cr.attMfd) {
      const { ctx, cv, tex } = cr.attMfd;
      const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.50;
      ctx.save();
      ctx.fillStyle = tier === "primitive" ? "#1c2019" : "#08121c";
      ctx.fillRect(0, 0, W, H);
      if (tier === "primitive") {
        ctx.beginPath(); ctx.arc(cx, cy - 2, 64, 0, Math.PI * 2); ctx.clip();
      } else {
        ctx.beginPath(); ctx.rect(14, 20, W - 28, H - 44); ctx.clip();
      }
      ctx.translate(cx, cy);
      ctx.rotate(-(p.roll || 0));
      const pOff = Math.max(-48, Math.min(48, (p.pitch || 0) * 64));
      ctx.fillStyle = tier === "primitive" ? "#2e5d7a" : "#1d6fa5"; ctx.fillRect(-140, -140 + pOff, 280, 140);
      ctx.fillStyle = tier === "primitive" ? "#4a331d" : "#6e4726"; ctx.fillRect(-140, pOff, 280, 140);
      ctx.strokeStyle = tier === "primitive" ? "#f5d37a" : "#ffffff"; ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.moveTo(-120, pOff); ctx.lineTo(120, pOff); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.65)"; ctx.lineWidth = 1.3;
      for (const dp of [-24, 24]) {
        ctx.beginPath(); ctx.moveTo(-26, pOff + dp); ctx.lineTo(26, pOff + dp); ctx.stroke();
      }
      ctx.restore();

      if (tier === "primitive") {
        ctx.strokeStyle = "#8a7a52"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(cx, cy - 2, 64, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#f5d37a"; ctx.font = "bold 11px monospace";
        ctx.fillText(`THR ${Math.round(thrVal * 100)}%`, 10, 15);
        ctx.fillText(`FUEL ${Math.round(fuelFrac * 100)}%`, W - 68, 15);
        ctx.fillStyle = isStall ? "#ff3b5c" : "#e2d8ba";
        ctx.fillText(isStall ? "!! STALL !!" : `GYRO  ${(p.gLoad || 1).toFixed(1)}G  ${p.gearDown ? "GR:DN" : "GR:UP"}`, 16, H - 7);
      } else {
        ctx.fillStyle = "#061018"; ctx.fillRect(0, 0, W, 20); ctx.fillRect(0, H - 24, W, 24);
        ctx.fillStyle = accentStr; ctx.font = "bold 12px monospace";
        ctx.fillText(`IAS ${Math.round(p.speedKmh || 0)}`, 8, 14);
        ctx.fillText(`ALT ${Math.round(p.agl || 0)}m`, W - 78, 14);
        ctx.fillStyle = isStall ? "#ff3b5c" : "#e6f4ff";
        ctx.fillText(isStall ? "!! STALL WARNING !!" : `HDG ${String(hdgDeg).padStart(3, "0")}°  ${(p.gLoad || 1).toFixed(1)}G`, 18, H - 7);
      }
      tex.needsUpdate = true;
    }

    // 5C. RIGHT DISPLAY — LIVE TOP-DOWN AIRCRAFT MODULE DAMAGE DIAGRAM + THR/FUEL/STORES!
    if (cr.sysMfd) {
      const { ctx, cv, tex } = cr.sysMfd;
      const W = cv.width, H = cv.height;
      ctx.fillStyle = tier === "primitive" ? "#191e17" : (tier === "modern" ? "#040c14" : "#061117");
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = tier === "primitive" ? "rgba(214, 180, 90, 0.55)" : "rgba(0, 240, 255, 0.40)";
      ctx.lineWidth = 1.6;
      ctx.strokeRect(4, 4, W - 8, H - 8);

      const modCol = (k) => {
        if (!mods || !mods[k]) return "#22ff88";
        const h = mods[k].hp;
        if (h <= 0) return "#3a3a3f";
        if (h < 35) return blink ? "#ff2b44" : "#b91c1c";
        if (h < 72) return "#facc15";
        return tier === "primitive" ? "#84cc16" : "#22ff88";
      };
      const modPct = (k) => (mods && mods[k]) ? Math.round(mods[k].hp) : 100;

      // Top Header Bar: Airframe Integrity + Throttle + Fuel
      const thrPct = Math.round(thrVal * 100);
      const fPct = Math.round(fuelFrac * 100);
      ctx.fillStyle = accentStr; ctx.font = "bold 11px monospace";
      ctx.fillText(`DMG SYS ${Math.round(hpFrac * 100)}%`, 9, 16);
      ctx.fillStyle = fPct < 20 ? "#ff3b5c" : "#38bdf8";
      ctx.fillText(`FL:${fPct}%`, W - 58, 16);

      // Center Top-Down Aircraft Silhouette Diagram (Nose UP, Left Wing on Screen Left, Right Wing on Screen Right!)
      const dx = W * 0.50, dy = H * 0.50;
      const isDelta = (p.id === "falke140" || p.id === "f205e");
      const isBiplane = (p.id === "an2");

      // 1. Left Wing (Screen Left) & Right Wing (Screen Right)
      const drawWingShape = (sideSign, mKey) => {
        const hpW = modPct(mKey);
        ctx.fillStyle = modCol(mKey);
        ctx.strokeStyle = hpW <= 0 ? "#ef4444" : "#0b141a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (isDelta) {
          ctx.moveTo(dx + sideSign * 10, dy - 18);
          ctx.lineTo(dx + sideSign * 62, dy + 16);
          ctx.lineTo(dx + sideSign * 56, dy + 24);
          ctx.lineTo(dx + sideSign * 10, dy + 14);
        } else if (isBiplane) {
          ctx.rect(sideSign < 0 ? dx - 68 : dx + 10, dy - 14, 58, 20);
        } else {
          ctx.moveTo(dx + sideSign * 10, dy - 10);
          ctx.lineTo(dx + sideSign * 64, dy + 6);
          ctx.lineTo(dx + sideSign * 60, dy + 17);
          ctx.lineTo(dx + sideSign * 10, dy + 10);
        }
        ctx.closePath();
        if (hpW > 0) ctx.fill();
        ctx.stroke();
        if (hpW <= 0) {
          // Red X for sheared wing!
          const wx = dx + sideSign * 36;
          ctx.strokeStyle = "#ff2b44"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(wx - 7, dy - 5); ctx.lineTo(wx + 7, dy + 9); ctx.moveTo(wx + 7, dy - 5); ctx.lineTo(wx - 7, dy + 9); ctx.stroke();
        }
      };
      drawWingShape(-1, "wingL");
      drawWingShape(1, "wingR");

      // 2. Tail & Horizontal Stabilizers
      ctx.fillStyle = modCol("tail");
      ctx.beginPath();
      ctx.moveTo(dx - 26, dy + 35); ctx.lineTo(dx + 26, dy + 35);
      ctx.lineTo(dx + 22, dy + 44); ctx.lineTo(dx - 22, dy + 44);
      ctx.closePath(); ctx.fill();

      // 3. Central Fuselage Shell (Outline)
      ctx.fillStyle = "#16242f";
      ctx.strokeStyle = accentStr; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 52);
      ctx.lineTo(dx + 12, dy - 26);
      ctx.lineTo(dx + 12, dy + 34);
      ctx.lineTo(dx + 5, dy + 46);
      ctx.lineTo(dx - 5, dy + 46);
      ctx.lineTo(dx - 12, dy + 34);
      ctx.lineTo(dx - 12, dy - 26);
      ctx.closePath();
      ctx.fill(); ctx.stroke();

      // 4. Nose Weapons / Guns Module (Military — twin cheek bars for F-205E!)
      if (mods && mods.guns) {
        ctx.fillStyle = modCol("guns");
        if (p.spec && p.spec.cannonTwin) {
          ctx.fillRect(dx - 13, dy - 42, 4, 15);
          ctx.fillRect(dx + 9, dy - 42, 4, 15);
        } else {
          ctx.fillRect(dx - 5, dy - 44, 10, 12);
        }
      }

      // 5. Pilot Cockpit Module
      ctx.fillStyle = modCol("pilot");
      ctx.beginPath(); ctx.ellipse(dx, dy - 22, 6, 9, 0, 0, Math.PI * 2); ctx.fill();

      // 6. Central Fuel Tank Module
      ctx.fillStyle = modCol("fuelTank");
      ctx.fillRect(dx - 8, dy - 8, 16, 17);

      // 7. Engine(s) Module (Single Nose/Mid OR Twin Nacelles)
      if (p.isTwinEng || (mods && mods.engineR)) {
        ctx.fillStyle = modCol("engineL"); ctx.fillRect(dx - 11, dy + 13, 8, 18);
        ctx.fillStyle = modCol("engineR"); ctx.fillRect(dx + 3,  dy + 13, 8, 18);
      } else {
        ctx.fillStyle = modCol("engineL"); ctx.fillRect(dx - 7, dy - 46, 14, 12);
      }

      // 8. Unique Special Module Diamond Marker!
      const spKey = p.specialModKey;
      if (spKey && mods && mods[spKey]) {
        ctx.fillStyle = modCol(spKey);
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(dx, dy - 2); ctx.lineTo(dx + 6, dy + 4); ctx.lineTo(dx, dy + 10); ctx.lineTo(dx - 6, dy + 4);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }

      // Compact Callout Labels around Silhouette
      ctx.font = "bold 9px monospace";
      ctx.fillStyle = modCol("wingL"); ctx.fillText(`LW:${modPct("wingL")}`, 8, dy - 16);
      ctx.fillStyle = modCol("wingR"); ctx.fillText(`RW:${modPct("wingR")}`, W - 46, dy - 16);
      ctx.fillStyle = modCol("engineL"); ctx.fillText(`E1:${modPct("engineL")}`, 8, dy + 32);
      if (mods && mods.engineR) {
        ctx.fillStyle = modCol("engineR"); ctx.fillText(`E2:${modPct("engineR")}`, W - 46, dy + 32);
      } else {
        ctx.fillStyle = modCol("tail"); ctx.fillText(`TL:${modPct("tail")}`, W - 46, dy + 32);
      }

      // Bottom Status Strip: Special Module + Throttle/Stores
      ctx.fillStyle = "#0a151f"; ctx.fillRect(6, H - 40, W - 12, 34);
      if (spKey && mods && mods[spKey]) {
        ctx.fillStyle = modCol(spKey); ctx.font = "bold 10px monospace";
        const spShort = (p.specialModLabel || spKey).slice(0, 14).toUpperCase();
        ctx.fillText(`◆ ${spShort} ${modPct(spKey)}%`, 9, H - 27);
      }
      ctx.fillStyle = inAfterburner ? "#ff5a18" : "#cde6ff"; ctx.font = "bold 10px monospace";
      if (cr.isMilitary) {
        ctx.fillText(`THR:${thrPct}% G:${p.ammoCannon || 0} M:${(p.ammoAAM || 0) + (p.ammoAGM || 0)}`, 9, H - 12);
      } else {
        ctx.fillText(`THR:${thrPct}%  GR:${p.gearDown ? "DN" : "UP"} ${p.vtolMode ? "VTOL" : "FLT"}`, 9, H - 12);
      }
      tex.needsUpdate = true;
    }
  }
});

// ============================================================================
// SHARED HIGH-RES (1280×360) STRATEGIC FLIGHT DECK AVIONICS (An-225, IL-76, A-140M AWACS)
//   • Crisp PFD (Artificial Horizon + Pitch Ladder + IAS/ALT Tapes + VSI)
//   • Rotating 360° ND / HSI (or Live SHMEL-140 AWACS ECCM Radar Scope!)
//   • 4-Engine / 6-Engine EICAS N1% + EGT°C Bars + Fuel Gauge
//   • Illuminated Annunciator Matrix + Live Top-Down Airframe Health Schematic
// ============================================================================
KK.drawLargePlaneDash = function drawLargePlaneDash(ctx, p, opts = {}) {
  const W = 1280, H = 360;
  const engCount = opts.engines || 6;
  const isAwacs = !!(p && p.spec && p.spec.isAwacs);
  const isMil = !!opts.military;
  const title = isAwacs ? "A-140M SHMEL AWACS" : (opts.title || (engCount === 6 ? "AN-225 MRIYA" : "IL-76MD CANDID"));

  // Dark slate-turquoise Soviet strategic flight deck backing with subtle bezel frame
  ctx.fillStyle = isAwacs ? "#0f172a" : (isMil ? "#141916" : "#183e49");
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = isMil ? "#7f1d1d" : "#334155";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  const mfdBox = (x, y, w, h, hdr) => {
    ctx.fillStyle = "#060b10";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = isAwacs ? "#0284c7" : (isMil ? "#991b1b" : "#476a75");
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    if (hdr) {
      ctx.fillStyle = isMil ? "#1c1010" : "#0d1b24";
      ctx.fillRect(x + 2, y + 2, w - 4, 22);
      ctx.fillStyle = isAwacs ? "#38bdf8" : (isMil ? "#f87171" : "#94a3b8");
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "left";
      ctx.fillText(hdr, x + 8, y + 17);
    }
  };

  // --- MFD 1 (x=14..326): PRIMARY FLIGHT DISPLAY (PFD) ---
  mfdBox(14, 14, 312, 332, "PFD // ATTITUDE & AIR DATA");
  const pfdCx = 170, pfdCy = 188, pfdR = 104;
  ctx.save();
  ctx.beginPath();
  ctx.rect(86, 52, 168, 252);
  ctx.clip();
  ctx.translate(pfdCx, pfdCy);
  ctx.rotate(-(p.roll || 0));
  const pitchPx = Math.max(-96, Math.min(96, -(p.pitch || 0) * 165));
  ctx.fillStyle = "#0c5a8a"; ctx.fillRect(-160, -180 + pitchPx, 320, 180);
  ctx.fillStyle = "#5c3c1e"; ctx.fillRect(-160, pitchPx, 320, 180);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-140, pitchPx); ctx.lineTo(140, pitchPx); ctx.stroke();
  ctx.lineWidth = 1.6;
  for (let dp = -4; dp <= 4; dp++) {
    if (dp === 0) continue;
    const ly = pitchPx + dp * 24;
    const lw = (dp % 2 === 0) ? 34 : 18;
    ctx.beginPath(); ctx.moveTo(-lw, ly); ctx.lineTo(lw, ly); ctx.stroke();
  }
  ctx.restore();
  // Fixed golden aircraft flight director wings
  ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(pfdCx - 42, pfdCy); ctx.lineTo(pfdCx - 12, pfdCy); ctx.lineTo(pfdCx - 12, pfdCy + 9);
  ctx.moveTo(pfdCx + 42, pfdCy); ctx.lineTo(pfdCx + 12, pfdCy); ctx.lineTo(pfdCx + 12, pfdCy + 9);
  ctx.stroke();
  ctx.fillStyle = "#facc15"; ctx.fillRect(pfdCx - 3, pfdCy - 3, 6, 6);

  // Left IAS Speed Tape + Right Altitude / AGL Tape
  const spdKmh = Math.round(p.speedKmh || 0);
  const altM = Math.round(Math.max(0, p.gy || p.agl || 0));
  const aglM = Math.round(Math.max(0, p.agl || 0));
  const vsiMs = Math.round(p.vy || 0);
  ctx.fillStyle = "rgba(8, 18, 26, 0.92)";
  ctx.fillRect(22, 52, 60, 252);
  ctx.fillRect(258, 52, 60, 252);
  ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 1.8;
  ctx.strokeRect(22, 164, 60, 32);
  ctx.strokeStyle = "#facc15";
  ctx.strokeRect(258, 164, 60, 32);
  ctx.fillStyle = "#38bdf8"; ctx.font = "bold 17px monospace"; ctx.textAlign = "center";
  ctx.fillText(`${spdKmh}`, 52, 186);
  ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px monospace";
  ctx.fillText("KM/H", 52, 68);
  ctx.fillText(`M ${(spdKmh / 1225).toFixed(2)}`, 52, 294);
  ctx.fillStyle = "#facc15"; ctx.font = "bold 16px monospace";
  ctx.fillText(`${altM}`, 288, 186);
  ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px monospace";
  ctx.fillText("ALT M", 288, 68);
  ctx.fillStyle = aglM < 80 && !p.onGround ? "#ef4444" : "#22c55e";
  ctx.fillText(`R ${aglM}m`, 288, 294);
  ctx.fillStyle = vsiMs >= 0 ? "#22c55e" : "#fb923c";
  ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
  ctx.fillText(`VSI ${vsiMs >= 0 ? "+" : ""}${vsiMs} m/s   THR ${Math.round((p.throttle || 0) * 100)}%`, 170, 330);

  // --- MFD 2 (x=338..620): NAVIGATION DISPLAY / HSI OR SHMEL-140 AWACS RADAR ---
  mfdBox(338, 14, 282, 332, isAwacs ? "SHMEL-140 // 360° AWACS ECCM" : (isMil ? "TACTICAL // HSI & WEAPONS" : "ND // COMPASS HSI & NAV"));
  const ndCx = 479, ndCy = 186, ndR = 112;
  let hdgRad = p.yaw || 0;
  if (p.quat) {
    const q = p.quat;
    hdgRad = Math.atan2(2 * (q.x * q.z + q.w * q.y), -(1 - 2 * (q.x * q.x + q.y * q.y)));
  }
  const hdgDeg = ((Math.round((-hdgRad * 180) / Math.PI) % 360) + 360) % 360;
  ctx.strokeStyle = isAwacs ? "#0ea5e9" : (isMil ? "#7f1d1d" : "#2e5463"); ctx.lineWidth = 1.6;
  for (const rMul of [0.35, 0.68, 1.0]) {
    ctx.beginPath(); ctx.arc(ndCx, ndCy, ndR * rMul, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.save();
  ctx.translate(ndCx, ndCy);
  ctx.rotate(hdgRad);
  const dirs = [["N", 0, "#ef4444"], ["E", Math.PI * 0.5, "#e2e8f0"], ["S", Math.PI, "#e2e8f0"], ["W", Math.PI * 1.5, "#e2e8f0"]];
  ctx.font = "bold 14px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const [dl, da, dc] of dirs) {
    ctx.fillStyle = dc;
    ctx.fillText(dl, Math.sin(da) * (ndR - 14), -Math.cos(da) * (ndR - 14));
  }
  ctx.restore();
  ctx.textBaseline = "alphabetic";
  if (isAwacs) {
    const sw = ((typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.0022) % (Math.PI * 2);
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ndCx, ndCy); ctx.lineTo(ndCx + Math.sin(sw) * ndR, ndCy - Math.cos(sw) * ndR); ctx.stroke();
    ctx.fillStyle = "#22c55e"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    ctx.fillText("ECCM BURN-THROUGH ACTIVE • [T] PAINT", ndCx, 330);
  } else if (isMil) {
    ctx.fillStyle = "#facc15"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    ctx.fillText(`HDG ${String(hdgDeg).padStart(3, "0")}°  AGM:${p.ammoAGM !== undefined ? p.ammoAGM : 48}  GUN:${p.ammoCannon !== undefined ? p.ammoCannon : 3000}`, ndCx, 330);
  } else {
    ctx.fillStyle = "#38bdf8"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
    ctx.fillText(`HDG ${String(hdgDeg).padStart(3, "0")}°`, ndCx, 330);
  }
  ctx.fillStyle = "#facc15";
  ctx.beginPath(); ctx.moveTo(ndCx, ndCy - 12); ctx.lineTo(ndCx - 7, ndCy + 8); ctx.lineTo(ndCx + 7, ndCy + 8); ctx.closePath(); ctx.fill();

  // --- MFD 3 (x=632..920): MULTI-ENGINE EICAS (4 OR 6 ENGINES) + FUEL ---
  mfdBox(632, 14, 288, 332, `EICAS // ${engCount}× TURBOFAN & FUEL`);
  const barW = engCount === 6 ? 34 : 52;
  const barGap = engCount === 6 ? 10 : 14;
  const startX = 632 + Math.floor((288 - (engCount * barW + (engCount - 1) * barGap)) * 0.5);
  for (let e = 0; e < engCount; e++) {
    const bx = startX + e * (barW + barGap);
    const eMod = p.modules && p.modules[`engine${e + 1}`];
    const eHp = eMod ? (eMod.hp / (eMod.max || 100)) : 1.0;
    const n1 = eHp <= 0 ? 0 : Math.round((24 + (p.throttle || 0) * 76) * (0.35 + 0.65 * eHp));
    ctx.fillStyle = "#0b161c"; ctx.fillRect(bx, 56, barW, 178);
    ctx.strokeStyle = "#334155"; ctx.lineWidth = 1.5; ctx.strokeRect(bx, 56, barW, 178);
    const fillH = Math.round((n1 / 100) * 174);
    ctx.fillStyle = eHp <= 0 ? "#ef4444" : (eHp < 0.5 ? "#facc15" : (n1 > 92 ? "#fb923c" : "#22c55e"));
    ctx.fillRect(bx + 2, 56 + (176 - fillH), barW - 4, fillH);
    ctx.fillStyle = "#e2e8f0"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillText(eHp <= 0 ? "FAIL" : `${n1}%`, bx + barW * 0.5, 50);
    ctx.fillStyle = eHp <= 0 ? "#ef4444" : "#94a3b8";
    ctx.fillText(`E${e + 1}`, bx + barW * 0.5, 250);
  }
  const fuelPct = p.fuelCapacity ? Math.max(0, Math.min(1, (p.fuel || 0) / p.fuelCapacity)) : 1.0;
  ctx.fillStyle = "#0b161c"; ctx.fillRect(648, 272, 256, 30);
  ctx.strokeStyle = "#334155"; ctx.strokeRect(648, 272, 256, 30);
  ctx.fillStyle = fuelPct < 0.2 ? "#ef4444" : "#38bdf8";
  ctx.fillRect(650, 274, Math.round(252 * fuelPct), 26);
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
  ctx.fillText(`TOTAL FUEL ${Math.round(fuelPct * 100)}%`, 776, 292);
  ctx.fillStyle = isMil ? "#f87171" : "#94a3b8"; ctx.font = "bold 11px monospace";
  ctx.fillText(title, 776, 330);

  // --- MFD 4 (x=932..1266): ANNUNCIATORS + LIVE AIRFRAME HEALTH SCHEMATIC ---
  mfdBox(932, 14, 334, 332, isMil ? "FORTRESS // SYSTEMS & TURRETS" : "SYSTEMS // STATUS & DAMAGE");
  const pill = (x, y, w, txt, on, col) => {
    ctx.fillStyle = on ? col : "#131e26";
    ctx.fillRect(x, y, w, 34);
    ctx.strokeStyle = on ? "#ffffff" : "#2d3f4a"; ctx.lineWidth = 1.4;
    ctx.strokeRect(x, y, w, 34);
    ctx.fillStyle = on ? "#050a0e" : "#556873";
    ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillText(txt, x + w * 0.5, y + 21);
  };
  pill(944, 52,  144, p.gearDown ? "GEAR DOWN" : "GEAR UP", p.gearDown, "#22c55e");
  pill(944, 96,  144, p.rampOpen ? "RAMP/VISOR OPEN" : "RAMP SHUT", p.rampOpen, "#f59e0b");
  pill(944, 140, 144, isAwacs ? "DATALINK ON" : (p.loadedLocalVehicle ? "CARGO LOCKED" : "HOLD READY"), isAwacs || !!p.loadedLocalVehicle, "#38bdf8");
  pill(944, 184, 144, p.onGround ? "ON GROUND" : "AIRBORNE", !p.onGround, "#a78bfa");
  const stallWarn = !p.onGround && (p.speedKmh || 0) < ((p.spec && p.spec.stallKmh) || 150) * 1.08;
  pill(944, 228, 144, stallWarn ? "STALL WARN!" : "FLT ENVELOPE OK", stallWarn, "#ef4444");
  pill(944, 272, 144, `FLARES: ${p.flares || 0}`, (p.flares || 0) > 0, "#facc15");

  // Crisp Top-Down Airframe Health Schematic (right half of MFD 4)
  const hpCol = (k) => {
    const m = p.modules && p.modules[k];
    const h = m ? (m.hp / (m.max || 100)) : 1.0;
    return h <= 0 ? "#ef4444" : (h < 0.5 ? "#facc15" : "#22c55e");
  };
  const sx = 1178, sy = (opts.turrets && opts.turrets.length) ? 156 : 178;
  ctx.fillStyle = hpCol("fuelTank"); ctx.fillRect(sx - 10, sy - 92, 20, 176);
  ctx.fillStyle = hpCol("wingL"); ctx.fillRect(sx - 76, sy - 24, 66, 24);
  ctx.fillStyle = hpCol("wingR"); ctx.fillRect(sx + 10, sy - 24, 66, 24);
  ctx.fillStyle = hpCol("tail"); ctx.fillRect(sx - 38, sy + 72, 76, 15);
  const eOffs = engCount === 6 ? [-64, -44, -24, 24, 44, 64] : [-56, -30, 30, 56];
  for (let i = 0; i < eOffs.length; i++) {
    ctx.fillStyle = hpCol(`engine${i + 1}`);
    ctx.fillRect(sx + eOffs[i] - 4, sy - 2, 8, 16);
  }
  if (opts.turrets && opts.turrets.length) {
    for (let ti = 0; ti < Math.min(3, opts.turrets.length); ti++) {
      const tr = opts.turrets[ti];
      const pct = tr.maxHp > 0 ? Math.max(0, Math.min(1, tr.hp / tr.maxHp)) : 0;
      ctx.fillStyle = tr.dead ? "#ef4444" : (pct < 0.5 ? "#facc15" : "#22c55e");
      ctx.font = "bold 10px monospace"; ctx.textAlign = "center";
      const shortLbl = ti === 0 ? "FWD-TUR" : (ti === 1 ? "AFT-TUR" : "BLY-TUR");
      ctx.fillText(`${shortLbl}: ${tr.dead ? "FAIL" : Math.round(pct * 100) + "%"}`, sx, 282 + ti * 16);
    }
  } else {
    ctx.fillStyle = "#94a3b8"; ctx.font = "bold 11px monospace"; ctx.textAlign = "center";
    ctx.fillText("AIRFRAME HP", sx, 326);
  }
};

