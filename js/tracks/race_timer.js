// ============================================================================
// KRASNO-KAMENKA — DEDICATED RACETRACK TIMING, CHECKPOINTS & LEADERBOARDS
// ============================================================================
window.KK = window.KK || {};

KK.RaceTimer = {
  // Explicit Finite State Machine:
  // "IDLE"      -> Off-track or parked with no active run
  // "STAGED"    -> On grid/approach, ready for countdown or rolling start
  // "COUNTDOWN" -> Personal 3-second start sequence (no 50s red-light wait!)
  // "RACING"    -> Active timed lap in progress
  // "COOLDOWN"  -> Post-finish resting state; timer completely halted until re-staged

  _ensureState(game) {
    if (!game._raceState) {
      game._raceState = {
        phase: "IDLE",
        trackId: null,
        lapStartMs: 0,
        countdownStartMs: 0,
        lastCountdownDigit: -1,
        nextCheckpoint: 0,
        reverseDir: false,
        prevX: null,
        prevZ: null,
        cooldownUntilMs: 0,
        lastFrameMs: performance.now(),
        pausedAccumMs: 0
      };
    }
    return game._raceState;
  },

  resetRun(game, newPhase = "IDLE", cooldownMs = 0) {
    const st = this._ensureState(game);
    st.phase = newPhase;
    st.lapStartMs = 0;
    st.countdownStartMs = 0;
    st.lastCountdownDigit = -1;
    st.nextCheckpoint = 0;
    st.reverseDir = false;
    st.pausedAccumMs = 0;
    st.cooldownUntilMs = cooldownMs > 0 ? (performance.now() + cooldownMs) : 0;

    // Sync legacy fields so any external HUD/world readers stay compatible
    game.gpLapStartMs = 0;
    game.gpNextCheckpoint = 0;
    game.gpReverseDir = false;
    game.gpInGate = false;
  },

  // 2D Line-Segment Intersection + Forward Direction Check
  // Prevents parked jitter, reverse crossings, and high-speed low-FPS tunneling
  _crossedGate(x0, z0, x1, z1, gx, gz, dirX, dirZ, halfWidth) {
    if (x0 === null || z0 === null) return 0;
    // Perpendicular gate line segment (A -> B)
    const perpX = -dirZ;
    const perpZ = dirX;
    const ax = gx - perpX * halfWidth;
    const az = gz - perpZ * halfWidth;
    const bx = gx + perpX * halfWidth;
    const bz = gz + perpZ * halfWidth;

    const rX = x1 - x0, rZ = z1 - z0;
    const sX = bx - ax, sZ = bz - az;
    const denom = rX * sZ - rZ * sX;
    if (Math.abs(denom) < 1e-6) return 0; // Parallel to gate line

    const qpx = ax - x0, qpz = az - z0;
    const t = (qpx * sZ - qpz * sX) / denom;
    const u = (qpx * rZ - qpz * rX) / denom;

    // Crossed within segment bounds (t in [0, 1], u in [0, 1])
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
      const forwardDot = rX * dirX + rZ * dirZ;
      return forwardDot >= 0 ? 1 : -1;
    }
    return 0;
  },

  // Derive unit forward vector of the start/finish straight
  _getGateForward(gpZone, gateX, gateZ) {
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
    // Support both KK.RaceTimer.update(game, dt) and KK.RaceTimer.update.call(game, dt)
    if (!game || !game.vehicle) game = this;
    if (!game || !game.vehicle) return;

    const st = this._ensureState(game);
    const nowMs = performance.now();

    // Detect browser tab switch / major pause spike (> 500ms) and freeze elapsed lap time
    const frameGap = nowMs - st.lastFrameMs;
    st.lastFrameMs = nowMs;
    if (frameGap > 500 && st.phase === "RACING" && st.lapStartMs > 0) {
      st.lapStartMs += frameGap;
      game.gpLapStartMs = st.lapStartMs;
    }

    const inBoat = !!(game.boats && game.boats.activeBoat);
    const inPlane = !!(game.planes && game.planes.activePlane);

    // Cancel any active run cleanly if player exits vehicle or switches to boat/aircraft
    if (game.onFoot || inBoat || inPlane) {
      if (st.phase !== "IDLE") {
        this.resetRun(game, "IDLE");
      }
      st.prevX = null;
      st.prevZ = null;
      game.gpNearTrack = false;
      if (game._updateTrackNavArrow) game._updateTrackNavArrow(dt, null, 0, 0, null);
      return;
    }

    const gx = game.vehicle.pos.x;
    const gz = game.vehicle.pos.z;
    const speedKmh = Math.abs(game.vehicle.speedKmh || 0);

    // Find nearest racetrack zone
    let gpZone = null, bestTrackD = Infinity;
    for (const z of (KK.SMOOTH_TARMAC_ZONES || [])) {
      if (!z.isGpCircuit) continue;
      const maxR = Math.max(z.rx || 1200, z.rz || 1200) + 1200;
      const dZ = Math.hypot(gx - z.cx, gz - z.cz);
      if (dZ < maxR && dZ < bestTrackD) {
        bestTrackD = dZ;
        gpZone = z;
      }
    }

    game.gpNearTrack = !!gpZone;

    // Left track area or switched tracks -> reset cleanly
    if (!gpZone || (st.trackId && st.trackId !== gpZone.id)) {
      if (st.phase !== "IDLE") {
        this.resetRun(game, "IDLE");
      }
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
    const cps = gpZone.checkpoints || [];
    const dGate = Math.hypot(gx - gateX, gz - gateZ);

    // Cooldown expiry check (post-race rest period)
    if (st.phase === "COOLDOWN") {
      if (nowMs >= st.cooldownUntilMs && dGate > 45) {
        st.phase = "IDLE";
      }
    }

    // Personal, on-demand staging & lights (no 50-second wall-clock red light wait!)
    let lightTxt = "READY — APPROACH GRID OR CROSS LINE";
    let virtualSecInMin = 55.0; // Default green for world traffic light meshes

    if (st.phase === "COOLDOWN") {
      const remCool = Math.max(0, Math.ceil((st.cooldownUntilMs - nowMs) / 1000));
      lightTxt = remCool > 0
        ? `COOLDOWN (${remCool}s) — PARK OR DRIVE AWAY TO REST`
        : "RESTING — DRIVE PAST START LINE FOR NEW LAP";
      virtualSecInMin = 25.0; // Red while resting so lights don't flash
    } else if (st.phase === "IDLE") {
      // If driver pulls onto grid and stops/slows within 38m, enter STAGED -> 3s personal countdown
      if (dGate < 38 && speedKmh < 8) {
        st.phase = "STAGED";
        st.countdownStartMs = nowMs;
        st.lastCountdownDigit = 4;
        if (game.ui) game.ui.toast("🟡 STAGED ON GRID — 3-SECOND LAUNCH COUNTDOWN!");
      } else {
        lightTxt = "GREEN — FLYING START READY";
        virtualSecInMin = 55.0;
      }
    }

    if (st.phase === "STAGED") {
      const elapsedCd = (nowMs - st.countdownStartMs) / 1000;
      const rem = Math.ceil(3.0 - elapsedCd);
      if (rem > 0) {
        lightTxt = `RED — LAUNCH IN ${rem}s`;
        virtualSecInMin = 47.0 + elapsedCd;
        if (rem !== st.lastCountdownDigit) {
          st.lastCountdownDigit = rem;
          if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
        }
        // Jump-start check: crossed line before countdown finished
        const cross = this._crossedGate(st.prevX, st.prevZ, gx, gz, gateX, gateZ, gateFwd.x, gateFwd.z, 22);
        if (cross !== 0) {
          if (game.ui) game.ui.toast("⚠ JUMP START! Countdown reset — hold position for GREEN!", true);
          st.countdownStartMs = nowMs;
          st.lastCountdownDigit = 4;
        }
      } else {
        st.phase = "COUNTDOWN"; // Lights green! Waiting for driver to launch across line
        if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
        if (game.ui) game.ui.toast("🟢 LIGHTS GREEN — GO! CROSS START LINE!");
      }
    }

    if (st.phase === "COUNTDOWN") {
      lightTxt = "🟢 GREEN — GO!";
      virtualSecInMin = 55.0;
      // If driver sits parked on green for > 15s without moving, return to IDLE cleanly
      if ((nowMs - st.countdownStartMs) > 18000 && speedKmh < 3) {
        st.phase = "IDLE";
      }
    }

    if (st.phase === "RACING") {
      const curElap = ((nowMs - st.lapStartMs) / 1000).toFixed(2);
      lightTxt = `RACING — ${curElap}s (CP ${st.nextCheckpoint}/${cps.length})`;
      virtualSecInMin = 55.0;
    }

    const trackBoard = game._getTrackTop5(gpZone.id);
    if (game.world && game.world.updateGpTrafficLights) {
      game.world.updateGpTrafficLights(virtualSecInMin, gpZone);
    }
    if (game.world && game.world.updateGpLeaderboard) {
      game.world.updateGpLeaderboard(trackBoard, lightTxt, gpZone);
    }

    // ========================================================================
    // CHECKPOINT PROGRESSION (Strict Order + Anti-Overlap Radius + Forward Vec)
    // ========================================================================
    if (st.phase === "RACING" && st.lapStartMs > 0 && cps.length > 0 && st.nextCheckpoint < cps.length) {
      const CP_RADIUS = 32; // Tightened from 44m to prevent switchback/adjacent road bleed
      if (st.nextCheckpoint === 0 && cps.length > 1) {
        const dFirst = Math.hypot(gx - cps[0].x, gz - cps[0].z);
        const dLast  = Math.hypot(gx - cps[cps.length - 1].x, gz - cps[cps.length - 1].z);
        if (dFirst < CP_RADIUS) {
          st.reverseDir = false;
          st.nextCheckpoint = 1;
          game.gpReverseDir = false;
          game.gpNextCheckpoint = 1;
          if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
          const elap = ((nowMs - st.lapStartMs) / 1000).toFixed(1);
          if (game.ui) game.ui.toast(`✅ CHECKPOINT 1/${cps.length} — ${elap}s`);
        } else if (dLast < CP_RADIUS) {
          st.reverseDir = true;
          st.nextCheckpoint = 1;
          game.gpReverseDir = true;
          game.gpNextCheckpoint = 1;
          if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
          const elap = ((nowMs - st.lapStartMs) / 1000).toFixed(1);
          if (game.ui) game.ui.toast(`✅ CHECKPOINT 1/${cps.length} (REV) — ${elap}s`);
        }
      } else {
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
                : `✅ CHECKPOINT ${st.nextCheckpoint}/${cps.length} — ${elap}s`
            );
          }
        }
      }
    }

    if (game.world && game.world.updateGpCheckpointColors) {
      const visIdx = st.reverseDir ? Math.max(0, cps.length - 1 - st.nextCheckpoint) : st.nextCheckpoint;
      game.world.updateGpCheckpointColors(visIdx, st.phase === "RACING", gpZone);
    }

    // ========================================================================
    // START / FINISH LINE PLANE CROSSING DETECTION
    // ========================================================================
    const crossDir = this._crossedGate(st.prevX, st.prevZ, gx, gz, gateX, gateZ, gateFwd.x, gateFwd.z, 22);

    if (crossDir !== 0 && speedKmh >= 10) {
      if (st.phase === "RACING") {
        const elapsedMs = nowMs - st.lapStartMs;
        const allCpsCleared = (cps.length === 0 || st.nextCheckpoint >= cps.length);

        if (allCpsCleared && elapsedMs >= 8000) {
          // VALID OFFICIAL LAP FINISH!
          const lapSec = elapsedMs / 1000;
          game.gpLastLapSec = lapSec;

          const vid = game.vehicle.vState.vehicleId;
          const carName = (game.vehicle.spec && game.vehicle.spec.name) ? game.vehicle.spec.name : vid;
          const driverName = (game.network && game.network.callsign) ? game.network.callsign : "DRIVER";
          const prevBest = game.gpBestLaps[vid];
          const isPB = (!prevBest || lapSec < prevBest);
          if (isPB) {
            game.gpBestLaps[vid] = +lapSec.toFixed(2);
            try { localStorage.setItem("kk_gp_best_laps_v1", JSON.stringify(game.gpBestLaps)); } catch (_) {}
          }

          const madeTop5 = game._recordGpLeaderboardEntry(driverName, carName, vid, lapSec, true, gpZone);
          const mm = Math.floor(lapSec / 60);
          const ss = (lapSec % 60).toFixed(2).padStart(5, "0");
          const tShort = gpZone.isRallyTrack ? "RALLY STAGE" : (gpZone.isNordschleife ? "NORDSCHLEIFE" : "GP");

          if (game.ui) {
            game.ui.toast(
              `🏁 OFFICIAL ${tShort} LAP: ${mm}:${ss}${madeTop5 ? " — TOP 5 LEADERBOARD!" : (isPB ? " — NEW PERSONAL BEST!" : "")}`,
              isPB || madeTop5
            );
          }

          // CRITICAL FIX: Enter COOLDOWN instead of auto-starting another lap!
          // You can safely pull over, park, and rest with zero fake lap times.
          // If you want another hotlap, simply drive past the start line again after 5s!
          this.resetRun(game, "COOLDOWN", 5000);
        } else if (!allCpsCleared && elapsedMs >= 8000) {
          if (game.ui) {
            game.ui.toast(`⚠ LAP INVALID — Missed checkpoints (${st.nextCheckpoint}/${cps.length}). Timer reset.`, true);
          }
          this.resetRun(game, "COOLDOWN", 3000);
        }
      } else if (st.phase === "COUNTDOWN" || st.phase === "IDLE") {
        // Start a fresh timed lap (works for both standing grid launch and rolling flying start)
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
      this.world.updateGpLeaderboard(trimmed, "COOLDOWN — RESTING", tz);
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

  warpToRaceTrack(trackId = null) {
    if (this.audio) this.audio.init();
    const zones = KK.SMOOTH_TARMAC_ZONES || [];
    const tz = (trackId && zones.find((z) => z.id === trackId))
      || zones.find((z) => z.isGpCircuit)
      || zones[0];

    let gx = -62099, gz = 63132, yaw = Math.PI * 0.5;
    if (tz) {
      if (tz.startX !== undefined && tz.startZ !== undefined) {
        gx = tz.startX;
        gz = tz.startZ;
        yaw = tz.startYaw !== undefined ? tz.startYaw : (-tz.yaw + Math.PI * 0.5);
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
      this.ui.toast(`🏁 Warped to ${tz ? tz.name : "Krasny-Ring GP"} Start/Finish Grid!`);
    }
  }
});
