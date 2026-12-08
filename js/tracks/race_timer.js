// ============================================================================
// KRASNO-KAMENKA — DEDICATED RACETRACK TIMING, CHECKPOINTS & LEADERBOARDS
// ============================================================================
window.KK = window.KK || {};

KK.RaceTimer = {
  // Explicit Finite State Machine:
  // "IDLE"     -> On/near track, ready for rolling flying start or pulling onto grid to stage
  // "PARKED"   -> Sat on grid after green timeout without launching; won't re-stage until moving >18m
  // "STAGED"   -> Stopped on grid (<34m behind/at start): 3.0s 5-pod red countdown
  // "GO"       -> Lights GREEN! 15s standing-launch window
  // "RACING"   -> Active timed lap in progress
  // "COOLDOWN" -> 4s post-finish celebration/cooldown; automatically returns to IDLE when elapsed

  _ensureState(game) {
    if (!game._raceState) {
      game._raceState = {
        phase: "IDLE",
        trackId: null,
        lapStartMs: 0,
        countdownStartMs: 0,
        lastLightPod: 0,
        nextCheckpoint: 0,
        reverseDir: false,
        prevX: null,
        prevZ: null,
        parkedX: 0,
        parkedZ: 0,
        cooldownUntilMs: 0,
        lastFrameMs: performance.now(),
        lastStatusTxt: "READY — STAGE ON GRID"
      };
    }
    return game._raceState;
  },

  formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "--:--.--";
    const mm = Math.floor(sec / 60);
    const ss = (sec % 60).toFixed(2).padStart(5, "0");
    return `${String(mm).padStart(2, "0")}:${ss}`;
  },

  resetRun(game, newPhase = "IDLE", cooldownMs = 0) {
    const st = this._ensureState(game);
    st.phase = newPhase;
    st.lapStartMs = 0;
    st.countdownStartMs = 0;
    st.lastLightPod = 0;
    st.nextCheckpoint = 0;
    st.reverseDir = false;
    st.cooldownUntilMs = cooldownMs > 0 ? (performance.now() + cooldownMs) : 0;

    // Sync legacy fields so any external HUD/world readers stay compatible
    game.gpLapStartMs = 0;
    game.gpNextCheckpoint = 0;
    game.gpReverseDir = false;
    game.gpInGate = false;
    if (newPhase === "IDLE") {
      this._hideHud();
    }
  },

  _hideHud() {
    const el = document.getElementById("hud-race-timer");
    if (el && !el.classList.contains("hidden")) el.classList.add("hidden");
  },

  isInStartCircle(game) {
    if (!game || !game.vehicle || game.onFoot) return false;
    const gx = game.vehicle.pos.x, gz = game.vehicle.pos.z;
    for (const z of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (!z.isGpCircuit) continue;
      const gateX = (z.startX !== undefined) ? z.startX : -62099;
      const gateZ = (z.startZ !== undefined) ? z.startZ : 63132;
      const gateFwd = this._getGateForward(z, gateX, gateZ);
      const scX = (z.startCircleX !== undefined) ? z.startCircleX : (gateX - gateFwd.x * 16.0);
      const scZ = (z.startCircleZ !== undefined) ? z.startCircleZ : (gateZ - gateFwd.z * 16.0);
      if (Math.hypot(gx - scX, gz - scZ) < 10.5) return true;
    }
    return false;
  },

  isRacingOrStaged(game) {
    if (!game || !game._raceTimerState) return false;
    const p = game._raceTimerState.phase;
    return p === "STAGED" || p === "GO" || p === "RACING";
  },

  quitRace(game) {
    if (!game) return;
    this.resetRun(game, "IDLE");
    this._hideHud();
    if (game._updateTrackNavArrow) game._updateTrackNavArrow(0, null, 0, 0, null);
    if (game.ui) game.ui.toast("🏁 Race cancelled.");
  },

  triggerManualStart(game) {
    if (!game || !game.vehicle || game.onFoot) return;
    const st = this._ensureState(game);
    if (st.phase === "STAGED" || st.phase === "GO" || st.phase === "RACING") return;
    // Immediately end all active police chases when starting a race!
    if (game.clearWantedLevel && (game.wantedStars || 0) > 0) {
      game.clearWantedLevel("🏁 Race Start — Police chase called off!");
    }
    if (game.entities && game.entities.npcTraffic) {
      for (let i = 0; i < game.entities.npcTraffic.length; i++) {
        const c = game.entities.npcTraffic[i];
        if (c && c.isPolice) c.chasingPlayer = false;
      }
    }
    st.phase = "STAGED";
    st.countdownStartMs = performance.now();
    st.lastLightPod = 0;
    if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game.ui) game.ui.toast("🏁 PERSONAL 5-SECOND LAUNCH SEQUENCE STARTED — HOLD FOR GREEN!");
  },

  _updateHud(game, gpZone, st, nowMs, litPods, isGreen, cps, inStartCircle = false) {
    const el = document.getElementById("hud-race-timer");
    if (!el) return;
    const isActivePhase = (st.phase === "STAGED" || st.phase === "GO" || st.phase === "RACING" || st.phase === "COOLDOWN");
    if (!gpZone || (!inStartCircle && !isActivePhase)) {
      if (!el.classList.contains("hidden")) el.classList.add("hidden");
      return;
    }
    if (el.classList.contains("hidden")) el.classList.remove("hidden");

    const nameEl = document.getElementById("rt-track-name");
    const phaseEl = document.getElementById("rt-phase-badge");
    const timeEl = document.getElementById("rt-live-time");
    const cpEl = document.getElementById("rt-cp-readout");
    const pbEl = document.getElementById("rt-pb-readout");
    const podsWrap = document.getElementById("rt-lights");
    const goBtn = document.getElementById("rt-go-btn");
    const quitBtn = document.getElementById("rt-quit-btn");
    const clearBtn = document.getElementById("rt-clear-btn");

    const shortTitle = gpZone.shortTitle || (gpZone.isRallyTrack ? "TROPIKA RALLY" : (gpZone.isNordschleife ? "ZOLOTOY RING" : "ZOLOTOY GP"));
    if (nameEl && nameEl.textContent !== shortTitle) nameEl.textContent = shortTitle;

    let badgeTxt = inStartCircle ? "IN START CIRCLE" : "READY";
    let badgeCls = inStartCircle ? "rt-badge rt-green" : "rt-badge";
    if (st.phase === "STAGED") {
      const rem = Math.max(1, Math.ceil(5.0 - (nowMs - st.countdownStartMs) / 1000));
      badgeTxt = `STARTING IN ${rem}...`;
      badgeCls = "rt-badge rt-red";
    } else if (st.phase === "GO") {
      badgeTxt = "GREEN — ZOOM!";
      badgeCls = "rt-badge rt-green";
    } else if (st.phase === "RACING") {
      badgeTxt = st.reverseDir ? "RACING (REV)" : "RACING";
      badgeCls = "rt-badge rt-racing";
    } else if (st.phase === "COOLDOWN") {
      badgeTxt = "LAP COMPLETE";
      badgeCls = "rt-badge rt-gold";
    }
    if (phaseEl) {
      if (phaseEl.textContent !== badgeTxt) phaseEl.textContent = badgeTxt;
      if (phaseEl.className !== badgeCls) phaseEl.className = badgeCls;
    }

    if (goBtn) {
      const showGo = inStartCircle && (st.phase === "IDLE" || st.phase === "PARKED" || st.phase === "COOLDOWN");
      goBtn.classList.toggle("hidden", !showGo);
    }
    if (quitBtn) {
      const showQuit = (st.phase === "STAGED" || st.phase === "GO" || st.phase === "RACING");
      quitBtn.classList.toggle("hidden", !showQuit);
    }
    if (clearBtn) {
      const showClear = inStartCircle && (st.phase === "IDLE" || st.phase === "PARKED" || st.phase === "COOLDOWN");
      clearBtn.classList.toggle("hidden", !showClear);
    }

    if (podsWrap) {
      const pods = podsWrap.children;
      for (let i = 0; i < pods.length; i++) {
        const cls = isGreen ? "rt-pod green" : (i < litPods ? "rt-pod red" : "rt-pod");
        if (pods[i].className !== cls) pods[i].className = cls;
      }
    }

    if (timeEl) {
      const curSec = (st.phase === "RACING" && st.lapStartMs > 0)
        ? (nowMs - st.lapStartMs) / 1000
        : (game.gpLastLapSec || 0);
      timeEl.textContent = (st.phase === "RACING" || game.gpLastLapSec) ? this.formatTime(curSec) : "00:00.00";
    }
    if (cpEl) {
      cpEl.textContent = `CP ${st.nextCheckpoint}/${cps.length}`;
    }
    if (pbEl && game.vehicle && game.vehicle.vState) {
      const vid = game.vehicle.vState.vehicleId;
      const pbKey = `${gpZone.id}:${vid}`;
      const pbSec = (game.gpBestLaps && (game.gpBestLaps[pbKey] || (gpZone.id === "zolotoy_gp_circuit" ? game.gpBestLaps[vid] : null))) || null;
      pbEl.textContent = pbSec ? `PB ${this.formatTime(pbSec)}` : "PB --:--.--";
    }
  },

  // 2D Line-Segment Intersection + Forward Direction Check
  _crossedGate(x0, z0, x1, z1, gx, gz, dirX, dirZ, halfWidth) {
    if (x0 === null || z0 === null) return 0;
    const perpX = -dirZ;
    const perpZ = dirX;
    const ax = gx - perpX * halfWidth;
    const az = gz - perpZ * halfWidth;
    const bx = gx + perpX * halfWidth;
    const bz = gz + perpZ * halfWidth;

    const rX = x1 - x0, rZ = z1 - z0;
    const sX = bx - ax, sZ = bz - az;
    const denom = rX * sZ - rZ * sX;
    if (Math.abs(denom) < 1e-6) return 0;

    const qpx = ax - x0, qpz = az - z0;
    const t = (qpx * sZ - qpz * sX) / denom;
    const u = (qpx * rZ - qpz * rX) / denom;

    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      const forwardDot = rX * dirX + rZ * dirZ;
      return forwardDot >= 0 ? 1 : -1;
    }
    return 0;
  },

  _getGateForward(gpZone, gateX, gateZ) {
    if (gpZone && gpZone.startDirX !== undefined && gpZone.startDirZ !== undefined) {
      return { x: gpZone.startDirX, z: gpZone.startDirZ };
    }
    if (gpZone && gpZone.startYaw !== undefined) {
      return { x: Math.sin(gpZone.startYaw), z: Math.cos(gpZone.startYaw) };
    }
    const navPts = gpZone && gpZone.navPts;
    if (navPts && navPts.length > 2) {
      let bestI = 0, bestD2 = Infinity;
      for (let i = 0; i < navPts.length; i++) {
        const dx = navPts[i].x - gateX, dz = navPts[i].z - gateZ;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
      const nextI = (bestI + 1) % navPts.length;
      const dx = navPts[nextI].x - navPts[bestI].x;
      const dz = navPts[nextI].z - navPts[bestI].z;
      const len = Math.hypot(dx, dz) || 1;
      return { x: dx / len, z: dz / len };
    }
    const yaw = (gpZone && gpZone.yaw !== undefined) ? (-gpZone.yaw + Math.PI * 0.5) : (Math.PI * 0.5);
    return { x: Math.sin(yaw), z: Math.cos(yaw) };
  },

  update(game, dt) {
    if (!game || !game.vehicle) game = this;
    if (!game || !game.vehicle) return;

    const st = this._ensureState(game);
    const nowMs = performance.now();

    // Detect browser tab switch / pause spike (> 500ms) and freeze elapsed lap time
    const frameGap = nowMs - st.lastFrameMs;
    st.lastFrameMs = nowMs;
    if (frameGap > 500 && st.phase === "RACING" && st.lapStartMs > 0) {
      st.lapStartMs += frameGap;
      game.gpLapStartMs = st.lapStartMs;
    }

    const inBoat = !!(game.boats && game.boats.activeBoat);
    const inPlane = !!(game.planes && game.planes.activePlane);

    if (game.onFoot || inBoat || inPlane || game.playerDead) {
      if (st.phase !== "IDLE") this.resetRun(game, "IDLE");
      else this._hideHud();
      st.prevX = null;
      st.prevZ = null;
      game.gpNearTrack = false;
      if (game._updateTrackNavArrow) game._updateTrackNavArrow(dt, null, 0, 0, null);
      return;
    }

    const gx = game.vehicle.pos.x;
    const gz = game.vehicle.pos.z;
    const speedKmh = Math.abs(game.vehicle.speedKmh || 0);

    // Teleport / fast-travel displacement guard (> 65m in 1 frame)
    const teleported = (st.prevX !== null && st.prevZ !== null && Math.hypot(gx - st.prevX, gz - st.prevZ) > 65);
    if (teleported) {
      if (st.phase === "RACING") this.resetRun(game, "IDLE");
      st.prevX = gx;
      st.prevZ = gz;
    }

    // Find nearest racetrack zone
    let gpZone = null, bestTrackD = Infinity;
    for (const z of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (!z.isGpCircuit) continue;
      const maxR = Math.max(z.rx || 1200, z.rz || 1200) + 950;
      const dZ = Math.hypot(gx - z.cx, gz - z.cz);
      if (dZ < maxR && dZ < bestTrackD) {
        bestTrackD = dZ;
        gpZone = z;
      }
    }

    game.gpNearTrack = !!gpZone;

    if (!gpZone || (st.trackId && st.trackId !== gpZone.id)) {
      if (st.phase !== "IDLE") this.resetRun(game, "IDLE");
      else this._hideHud();
      st.trackId = gpZone ? gpZone.id : null;
      st.prevX = gx;
      st.prevZ = gz;
      if (game._updateTrackNavArrow) game._updateTrackNavArrow(dt, null, 0, 0, null);
      return;
    }
    st.trackId = gpZone.id;

    const gateX = (gpZone.startX !== undefined) ? gpZone.startX : -62099;
    const gateZ = (gpZone.startZ !== undefined) ? gpZone.startZ : 63132;
    const gateFwd = this._getGateForward(gpZone, gateX, gateZ);
    const scX = (gpZone.startCircleX !== undefined) ? gpZone.startCircleX : (gateX - gateFwd.x * 16.0);
    const scZ = (gpZone.startCircleZ !== undefined) ? gpZone.startCircleZ : (gateZ - gateFwd.z * 16.0);
    const cps = gpZone.checkpoints || [];
    const dGate = Math.hypot(gx - gateX, gz - gateZ);
    const dCircle = Math.hypot(gx - scX, gz - scZ);
    const inStartCircle = dCircle < 10.5;
    const gateHalfW = Math.max(16, (gpZone.trackWidth || 20) * 0.5 + 8);

    // Keyboard shortcut [G] inside Start Circle to trigger personal 5->1 countdown!
    if (inStartCircle && game.keys && game.keys.KeyG && (st.phase === "IDLE" || st.phase === "PARKED" || st.phase === "COOLDOWN")) {
      game.keys.KeyG = false;
      this.triggerManualStart(game);
    }

    if (st.phase === "COOLDOWN" && nowMs >= st.cooldownUntilMs) {
      st.phase = "IDLE";
    }

    let lightTxt = inStartCircle ? "IN START CIRCLE — PRESS GO [G]" : "DRIVE TO START CIRCLE";
    let litPods = 0;
    let isGreen = false;

    if (st.phase === "COOLDOWN") {
      const remCool = Math.max(0, Math.ceil((st.cooldownUntilMs - nowMs) / 1000));
      lightTxt = remCool > 0 ? `FINISH — READY IN ${remCool}s` : "DRIVE TO START CIRCLE";
      litPods = 0;
      isGreen = false;
    } else if (st.phase === "IDLE") {
      lightTxt = inStartCircle ? "PRESS [G] / GO TO LAUNCH" : "DRIVE TO CYAN START CIRCLE";
      litPods = 0;
      isGreen = true;
    }

    if (st.phase === "STAGED") {
      // Personal 5 -> 4 -> 3 -> 2 -> 1 -> ZOOM! countdown (1 pod per second, local-player only!)
      if (dGate > 55) {
        st.phase = "IDLE";
        litPods = 0;
        isGreen = true;
      } else {
        const elapsedCd = (nowMs - st.countdownStartMs) / 1000;
        const podsNow = Math.min(5, Math.floor(elapsedCd) + 1);
        const rem = Math.ceil(5.0 - elapsedCd);
        if (elapsedCd < 5.0) {
          litPods = podsNow;
          isGreen = false;
          lightTxt = `LAUNCH IN ${rem}...`;
          if (podsNow !== st.lastLightPod) {
            st.lastLightPod = podsNow;
            if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
            if (game.ui) game.ui.toast(`🔴 ${rem}...`);
          }
          // Jump-start check
          if (!teleported) {
            const cross = this._crossedGate(st.prevX, st.prevZ, gx, gz, gateX, gateZ, gateFwd.x, gateFwd.z, gateHalfW);
            if (cross !== 0) {
              if (game.ui) game.ui.toast("⚠ JUMP START! Countdown reset — hold for GREEN!", true);
              st.countdownStartMs = nowMs;
              st.lastLightPod = 0;
            }
          }
        } else {
          st.phase = "GO";
          st.countdownStartMs = nowMs;
          litPods = 5;
          isGreen = true;
          if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
          if (game.ui) game.ui.toast("🟢 GO!! ZOOM!!", true);
        }
      }
    }

    if (st.phase === "GO") {
      lightTxt = "GREEN — ZOOM!";
      litPods = 5;
      isGreen = true;
      if ((nowMs - st.countdownStartMs) > 15000 && speedKmh < 5) {
        st.phase = "IDLE";
        litPods = 0;
      }
    }

    if (st.phase === "RACING") {
      const wholeSec = Math.floor((nowMs - st.lapStartMs) / 1000);
      lightTxt = `RACING — ${wholeSec}s (CP ${st.nextCheckpoint}/${cps.length})`;
      litPods = 5;
      isGreen = true;
    }

    st.lastStatusTxt = lightTxt;

    const trackBoard = game._getTrackTop5(gpZone.id);
    if (game.world && game.world.updateGpTrafficLights) {
      game.world.updateGpTrafficLights(litPods, isGreen, gpZone);
    }
    if (game.world && game.world.updateGpLeaderboard) {
      game.world.updateGpLeaderboard(trackBoard, lightTxt, gpZone);
    }

    // ========================================================================
    // CHECKPOINT PROGRESSION (Strict Order + Direction Lock)
    // ========================================================================
    if (st.phase === "RACING" && st.lapStartMs > 0 && cps.length > 0 && st.nextCheckpoint < cps.length) {
      const CP_RADIUS = Math.max(24, (gpZone.trackWidth || 20) * 0.5 + 16);
      const targetIdx = st.reverseDir ? (cps.length - 1 - st.nextCheckpoint) : st.nextCheckpoint;
      const cp = cps[targetIdx];
      if (cp && Math.hypot(gx - cp.x, gz - cp.z) < CP_RADIUS) {
        st.nextCheckpoint++;
        game.gpNextCheckpoint = st.nextCheckpoint;
        if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
        const elap = ((nowMs - st.lapStartMs) / 1000).toFixed(1);
        if (game.ui) {
          game.ui.toast(
            st.nextCheckpoint >= cps.length
              ? `✅ FINAL CHECKPOINT (${cps.length}/${cps.length}) — ${elap}s! SPRINT TO FINISH!`
              : `✅ CHECKPOINT ${st.nextCheckpoint}/${cps.length}${st.reverseDir ? " (REV)" : ""} — ${elap}s`
          );
        }
      }
    }

    if (game.world && game.world.updateGpCheckpointColors) {
      game.world.updateGpCheckpointColors(st.nextCheckpoint, st.phase === "RACING", gpZone, st.reverseDir);
    }

    // ========================================================================
    // START / FINISH LINE PLANE CROSSING DETECTION
    // ========================================================================
    const crossDir = teleported ? 0 : this._crossedGate(st.prevX, st.prevZ, gx, gz, gateX, gateZ, gateFwd.x, gateFwd.z, gateHalfW);

    if (crossDir !== 0 && speedKmh >= 8) {
      if (st.phase === "RACING") {
        const elapsedMs = nowMs - st.lapStartMs;
        const allCpsCleared = (cps.length === 0 || st.nextCheckpoint >= cps.length);

        if (allCpsCleared && elapsedMs >= 8000) {
          const lapSec = elapsedMs / 1000;
          game.gpLastLapSec = lapSec;

          const vid = game.vehicle.vState.vehicleId;
          const carName = (game.vehicle.spec && game.vehicle.spec.name) ? game.vehicle.spec.name : vid;
          const driverName = (game.network && game.network.callsign) ? game.network.callsign : "DRIVER";
          const pbKey = `${gpZone.id}:${vid}`;
          const prevBest = game.gpBestLaps[pbKey] || (gpZone.id === "zolotoy_gp_circuit" ? game.gpBestLaps[vid] : null);
          const isPB = (!prevBest || lapSec < prevBest);
          if (isPB) {
            game.gpBestLaps[pbKey] = +lapSec.toFixed(2);
            try { localStorage.setItem("kk_gp_best_laps_v1", JSON.stringify(game.gpBestLaps)); } catch (_) {}
          }

          const madeTop5 = game._recordGpLeaderboardEntry(driverName, carName, vid, lapSec, true, gpZone);
          const tShort = gpZone.shortTitle || (gpZone.isRallyTrack ? "RALLY STAGE" : (gpZone.isNordschleife ? "NORDSCHLEIFE" : "GP"));

          if (game.ui) {
            game.ui.toast(
              `🏁 OFFICIAL ${tShort} LAP: ${this.formatTime(lapSec)}${madeTop5 ? " — TOP 5 LEADERBOARD!" : (isPB ? " — NEW PERSONAL BEST!" : "")}`,
              isPB || madeTop5
            );
          }

          this.resetRun(game, "COOLDOWN", 4000);
        } else if (!allCpsCleared && elapsedMs >= 8000) {
          if (game.ui) {
            game.ui.toast(`⚠ LAP INVALID — Missed checkpoints (${st.nextCheckpoint}/${cps.length}). Timer reset.`, true);
          }
          this.resetRun(game, "COOLDOWN", 2500);
        }
      } else if (st.phase === "GO") {
        st.phase = "RACING";
        st.lapStartMs = nowMs;
        st.nextCheckpoint = 0;
        st.reverseDir = (crossDir === -1);
        game.gpLapStartMs = nowMs;
        game.gpNextCheckpoint = 0;
        game.gpReverseDir = st.reverseDir;
        if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
        if (game.ui) {
          game.ui.toast(`🟢 TIMED LAP STARTED${st.reverseDir ? " (REVERSE)" : ""}! Hit all ${cps.length} checkpoints!`);
        }
      }
    }

    // Update Live Race Timer HUD
    this._updateHud(game, gpZone, st, nowMs, litPods, isGreen, cps, inStartCircle);

    // Update 3D navigation chevron
    if (game._updateTrackNavArrow) {
      game._updateTrackNavArrow(dt, gpZone, gateX, gateZ, cps);
    }

    st.prevX = gx;
    st.prevZ = gz;
  }
};

Object.assign(KK.Game.prototype, {
  _ensureTrackNavArrow() {
    if (this._trackNavArrow) return this._trackNavArrow;
    const grp = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.92 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.58 });

    const tipGeo = new THREE.ConeGeometry(0.56, 1.35, 4);
    tipGeo.rotateX(Math.PI * 0.5);
    tipGeo.rotateZ(Math.PI * 0.25);
    const tip = new THREE.Mesh(tipGeo, coreMat);
    tip.scale.set(1.0, 0.36, 1.0);
    tip.position.set(0, 0, 0.72);
    grp.add(tip);

    const shaftGeo = new THREE.BoxGeometry(0.36, 0.16, 1.05);
    const shaft = new THREE.Mesh(shaftGeo, coreMat);
    shaft.position.set(0, 0, -0.32);
    grp.add(shaft);

    const backTipGeo = new THREE.ConeGeometry(0.66, 1.50, 4);
    backTipGeo.rotateX(Math.PI * 0.5);
    backTipGeo.rotateZ(Math.PI * 0.25);
    const backTip = new THREE.Mesh(backTipGeo, glowMat);
    backTip.scale.set(1.0, 0.22, 1.0);
    backTip.position.set(0, -0.09, 0.72);
    grp.add(backTip);

    grp.userData.coreMat = coreMat;
    grp.visible = false;
    grp.frustumCulled = false;
    grp.renderOrder = 6;
    this.scene.add(grp);
    this._trackNavArrow = grp;
    return grp;
  },

  _updateTrackNavArrow(dt, gpZone, gateX, gateZ, cps) {
    const arrow = this._ensureTrackNavArrow();
    const isRacing = !!(this._raceState && this._raceState.phase === "RACING");
    const shouldShow = !!(
      this.gpNearTrack && gpZone && !this.onFoot &&
      !(this.boats && this.boats.activeBoat) &&
      !(this.planes && this.planes.activePlane) &&
      this.vehicle
    );
    if (!shouldShow) {
      arrow.visible = false;
      return;
    }

    const vx = this.vehicle.pos.x, vy = this.vehicle.pos.y, vz = this.vehicle.pos.z;
    const navPts = gpZone.navPts;
    let tx = gateX, tz = gateZ;
    let colorHex = 0x00f5ff;

    if (navPts && navPts.length > 6) {
      let bestI = 0, bestD2 = Infinity;
      for (let i = 0; i < navPts.length; i++) {
        const dx = navPts[i].x - vx, dz = navPts[i].z - vz;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) { bestD2 = d2; bestI = i; }
      }
      const distToTrack = Math.sqrt(bestD2);
      const allCpsCleared = (isRacing && cps && cps.length > 0 && this.gpNextCheckpoint >= cps.length);

      if (distToTrack > 48 && !isRacing) {
        tx = gateX; tz = gateZ;
        colorHex = 0x00f5ff;
      } else {
        const spdKmh = this.vehicle.speedKmh || 0;
        const lookDistM = Math.max(70, Math.min(185, 72 + spdKmh * 0.45));
        const dirStep = this.gpReverseDir ? -1 : 1;
        const nLen = navPts.length;
        let accum = 0, curI = bestI, guard = 0;
        while (accum < lookDistM && guard < nLen) {
          const nextI = (curI + dirStep + nLen) % nLen;
          accum += Math.hypot(navPts[nextI].x - navPts[curI].x, navPts[nextI].z - navPts[curI].z);
          curI = nextI;
          guard++;
        }
        tx = navPts[curI].x;
        tz = navPts[curI].z;
        if (allCpsCleared) {
          colorHex = 0x2de08b;
          if (Math.hypot(gateX - vx, gateZ - vz) < 220) {
            tx = gateX; tz = gateZ;
          }
        } else {
          colorHex = 0xffd166;
        }
      }
    } else if (isRacing && cps && cps.length > 0 && this.gpNextCheckpoint < cps.length) {
      const targetIdx = this.gpReverseDir ? (cps.length - 1 - this.gpNextCheckpoint) : this.gpNextCheckpoint;
      const cp = cps[targetIdx];
      if (cp) { tx = cp.x; tz = cp.z; colorHex = 0xffd166; }
    }

    const dx = tx - vx, dz = tz - vz;
    if (dx * dx + dz * dz < 4.0) {
      arrow.visible = false;
      return;
    }

    const targetYaw = Math.atan2(dx, dz);
    if (this._trackArrowYaw === undefined || !arrow.visible) {
      this._trackArrowYaw = targetYaw;
    } else {
      let diff = targetYaw - this._trackArrowYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this._trackArrowYaw += diff * Math.min(1, dt * 11.0);
    }

    const bob = Math.sin(performance.now() * 0.0055) * 0.14;
    this.world.toLocal(vx, vy + 2.85 + bob, vz, arrow.position);
    arrow.rotation.set(0, this._trackArrowYaw, 0);
    if (arrow.userData.coreMat) arrow.userData.coreMat.color.setHex(colorHex);
    arrow.visible = true;
  },

  _getTrackTop5(trackId = "zolotoy_gp_circuit") {
    if (!this.trackLeaderboards) this.trackLeaderboards = {};
    const id = trackId || "zolotoy_gp_circuit";
    if (!this.trackLeaderboards[id]) {
      let loaded = [];
      if (id === "zolotoy_gp_circuit" && Array.isArray(this.gpTop5)) {
        loaded = this.gpTop5.slice();
      } else {
        try {
          loaded = JSON.parse(localStorage.getItem("kk_track_lb_" + id) || "[]");
          if (!Array.isArray(loaded)) loaded = [];
        } catch (_) { loaded = []; }
      }
      // Sanitize corrupted entries
      this.trackLeaderboards[id] = loaded
        .filter((e) => e && isFinite(e.timeSec) && e.timeSec >= 8)
        .sort((a, b) => a.timeSec - b.timeSec)
        .slice(0, 5);
    }
    return this.trackLeaderboards[id];
  },

  _recordGpLeaderboardEntry(callsign, carName, vehicleId, timeSec, broadcast = false, tz = null) {
    if (!isFinite(timeSec) || timeSec < 8) return false;
    const trackId = (tz && tz.id) ? tz.id : "zolotoy_gp_circuit";
    const entry = {
      callsign: String(callsign || "DRIVER").slice(0, 16),
      carName: String(carName || vehicleId || "CAR").slice(0, 22),
      vehicleId: String(vehicleId || ""),
      timeSec: +Number(timeSec).toFixed(2),
      recordedAt: Date.now()
    };
    const board = this._getTrackTop5(trackId).slice();
    board.push(entry);
    board.sort((a, b) => a.timeSec - b.timeSec);
    const trimmed = board.slice(0, 5);
    this.trackLeaderboards[trackId] = trimmed;

    if (trackId === "zolotoy_gp_circuit") {
      this.gpTop5 = trimmed;
      try { localStorage.setItem("kk_gp_leaderboard_v2", JSON.stringify(trimmed)); } catch (_) {}
    } else {
      try { localStorage.setItem("kk_track_lb_" + trackId, JSON.stringify(trimmed)); } catch (_) {}
    }

    const madeTop5 = trimmed.includes(entry);
    if (this.world && this.world.updateGpLeaderboard) {
      const keepStatus = (this._raceState && this._raceState.lastStatusTxt) ? this._raceState.lastStatusTxt : "READY — STAGE ON GRID";
      this.world.updateGpLeaderboard(trimmed, keepStatus, tz);
    }
    if (broadcast && madeTop5 && this.network && this.network.mode !== "offline") {
      this.network.send({
        type: "gp_record",
        trackId,
        callsign: entry.callsign,
        carName: entry.carName,
        vehicleId: entry.vehicleId,
        timeSec: entry.timeSec
      });
    }
    return madeTop5;
  },

  clearTrackLeaderboard(trackId = null, broadcast = true, skipConfirm = false) {
    const zones = (KK.SMOOTH_TARMAC_ZONES || []).filter((z) => z && z.isGpCircuit);
    const activeId = (this._raceState && this._raceState.trackId) ? this._raceState.trackId : null;
    const targetId = trackId || activeId || "all";
    const isAll = (targetId === "all");
    const targetZones = isAll ? zones : zones.filter((z) => z.id === targetId);
    if (targetZones.length === 0) return false;

    const label = isAll
      ? "ALL racetrack leaderboards & personal bests"
      : `${targetZones[0].shortTitle || targetZones[0].name} leaderboard & personal bests`;

    if (!skipConfirm && typeof window !== "undefined" && typeof window.confirm === "function") {
      if (!window.confirm(`Clear ${label}? This removes old lap times so everyone starts fresh.`)) {
        return false;
      }
    }

    if (!this.trackLeaderboards) this.trackLeaderboards = {};
    if (!this.gpBestLaps) this.gpBestLaps = {};

    for (const tz of targetZones) {
      this.trackLeaderboards[tz.id] = [];
      if (tz.id === "zolotoy_gp_circuit") {
        this.gpTop5 = [];
        try { localStorage.removeItem("kk_gp_leaderboard_v2"); } catch (_) {}
      }
      try { localStorage.removeItem("kk_track_lb_" + tz.id); } catch (_) {}

      // Also clear personal bests belonging to this track
      const prefix = `${tz.id}:`;
      for (const k of Object.keys(this.gpBestLaps)) {
        if (k.startsWith(prefix) || (tz.id === "zolotoy_gp_circuit" && !k.includes(":"))) {
          delete this.gpBestLaps[k];
        }
      }

      if (this.world && this.world.updateGpLeaderboard) {
        const keepStatus = (this._raceState && this._raceState.trackId === tz.id && this._raceState.lastStatusTxt)
          ? this._raceState.lastStatusTxt
          : "READY — STAGE ON GRID";
        if (tz._leaderboard) tz._leaderboard.lastKey = "";
        this.world.updateGpLeaderboard([], keepStatus, tz);
      }
    }

    try { localStorage.setItem("kk_gp_best_laps_v1", JSON.stringify(this.gpBestLaps)); } catch (_) {}
    if (isAll || (this._raceState && this._raceState.trackId === targetId)) {
      this.gpLastLapSec = 0;
    }

    if (broadcast && this.network && this.network.mode !== "offline") {
      this.network.send({
        type: "gp_clear",
        trackId: targetId,
        callsign: (this.network && this.network.callsign) || "DRIVER"
      });
    }

    if (this.ui && !skipConfirm) {
      this.ui.toast(`🗑 Cleared ${label}!`);
    }
    return true;
  },

  warpToRaceTrack(trackId = null) {
    if (this.audio) this.audio.init();
    const zones = KK.SMOOTH_TARMAC_ZONES || [];
    const tz = (trackId && zones.find((z) => z.id === trackId))
      || zones.find((z) => z.isGpCircuit)
      || zones[0];

    let gx = -62099, gz = 63132, yaw = Math.PI * 0.5;
    if (tz) {
      if (tz.startX !== undefined && tz.startZ !== undefined) {
        yaw = tz.startYaw !== undefined ? tz.startYaw : (-tz.yaw + Math.PI * 0.5);
        const dirX = tz.startDirX !== undefined ? tz.startDirX : Math.sin(yaw);
        const dirZ = tz.startDirZ !== undefined ? tz.startDirZ : Math.cos(yaw);
        // Spawn 18m BEHIND the start line on Pole Position so staging triggers cleanly with zero jump-start trap!
        gx = tz.startX - dirX * 18.0;
        gz = tz.startZ - dirZ * 18.0;
      } else {
        const c = Math.cos(tz.yaw || 0), s = Math.sin(tz.yaw || 0);
        const lxG = tz.isGpCircuit ? -240 : (tz.rx || 0);
        const lzG = tz.isGpCircuit ? -500 : 0;
        gx = tz.cx + lxG * c + lzG * s;
        gz = tz.cz - lxG * s + lzG * c;
        yaw = Math.atan2(c, -s);
      }
    }

    this.world.updateChunks(gx, gz, true);
    const ty = this.world.getTerrainInfo(gx, gz, true).height;
    this._prepareVehicleForWarp(gx, ty + 1.15, gz, yaw, 0);

    // Full state reset on warp
    KK.RaceTimer.resetRun(this, "IDLE");
    if (this._raceState) {
      this._raceState.trackId = tz ? tz.id : null;
      this._raceState.prevX = gx;
      this._raceState.prevZ = gz;
    }

    if (this.ui) {
      this.ui.toast(`🏁 Warped to ${tz ? tz.name : "Zolotoy GP"} Pole Position!`);
    }
  }
});
