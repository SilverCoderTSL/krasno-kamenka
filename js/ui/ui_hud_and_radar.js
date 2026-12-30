// ============================================================================
// js/ui/ui_hud_and_radar.js — Live Driving/Flight/Naval HUD, Compass, Mini-Radar, Shilka Radar & Windshield Overlay
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.UIManager.prototype, {
  // ==========================================================================
  // LIVE TOP COMPASS TAPE + ROTATING 1.6KM MINI-RADAR
  // ==========================================================================
  drawCompassAndRadar(game) {
    if (this.activeModal || (game.startMenu && game.startMenu.isOpen)) return;
    // Throttle 2D Canvas Compass & Mini-Radar to 10Hz (every 2nd HUD tick) for zero Canvas2D CPU overhead!
    this._radarTick = ((this._radarTick || 0) + 1) & 1;
    if (this._radarTick !== 0) return;

    const ap = game.planes ? game.planes.activePlane : null;
    const ab = game.boats ? game.boats.activeBoat : null;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot ? game.playerFoot.x : game.vehicle.pos.x));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot ? game.playerFoot.z : game.vehicle.pos.z));

    let headingDeg = 0;
    if (ap) {
      headingDeg = (Math.atan2(Math.sin(ap.yaw), -Math.cos(ap.yaw)) * 180 / Math.PI + 360) % 360;
    } else if (ab) {
      headingDeg = (Math.atan2(Math.sin(ab.yaw), -Math.cos(ab.yaw)) * 180 / Math.PI + 360) % 360;
    } else if (game.onFoot) {
      headingDeg = (Math.atan2(Math.sin(game.playerFoot.yaw), -Math.cos(game.playerFoot.yaw)) * 180 / Math.PI + 360) % 360;
    } else {
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(game.vehicle.quat);
      headingDeg = (Math.atan2(fwd.x, -fwd.z) * 180 / Math.PI + 360) % 360;
    }

    const cv = this._getEl("compass-canvas");
    if (cv) {
      const ctx = this._compassCtx || (this._compassCtx = cv.getContext("2d")), W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "rgba(10, 16, 24, 0.84)";
      ctx.fillRect(0, 0, W, H);
      const fovDeg = 130, pxPerDeg = W / fovDeg;
      const startDeg = Math.floor((headingDeg - fovDeg * 0.5) / 5) * 5;
      const endDeg = Math.ceil((headingDeg + fovDeg * 0.5) / 5) * 5;
      const cardinals = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" };
      ctx.textAlign = "center";

      for (let d = startDeg; d <= endDeg; d += 5) {
        const normD = ((d % 360) + 360) % 360;
        const screenX = W * 0.5 + (d - headingDeg) * pxPerDeg;
        const isCard = (normD % 45 === 0), isMajor = (normD % 15 === 0);
        ctx.strokeStyle = isCard ? "#ffd166" : (isMajor ? "#7b93ab" : "#3a4b5c");
        ctx.lineWidth = isCard ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(screenX, H - 2); ctx.lineTo(screenX, H - (isCard ? 12 : (isMajor ? 9 : 5))); ctx.stroke();
        if (isCard) {
          ctx.fillStyle = normD === 0 ? "#ff5c77" : "#ffd166";
          ctx.font = "bold 12px monospace"; ctx.fillText(cardinals[normD], screenX, 14);
        } else if (isMajor) {
          ctx.fillStyle = "#9db4c9"; ctx.font = "10px monospace"; ctx.fillText(String(normD).padStart(3, "0"), screenX, 13);
        }
      }

      const plotMarker = (gx, gz, label, color, isDiamond = false) => {
        const dx = gx - px, dz = gz - pz, dist = Math.hypot(dx, dz);
        const targetDeg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
        let diff = targetDeg - headingDeg;
        while (diff > 180) diff -= 360; while (diff < -180) diff += 360;
        const mx = W * 0.5 + Math.max(-fovDeg * 0.48, Math.min(fovDeg * 0.48, diff)) * pxPerDeg;
        ctx.fillStyle = color;
        if (isDiamond) {
          ctx.beginPath(); ctx.moveTo(mx, 17); ctx.lineTo(mx + 5, 23); ctx.lineTo(mx, 29); ctx.lineTo(mx - 5, 23); ctx.closePath(); ctx.fill();
        } else { ctx.beginPath(); ctx.arc(mx, 23, 3.5, 0, Math.PI * 2); ctx.fill(); }
        if (Math.abs(diff) < fovDeg * 0.46) {
          ctx.font = "bold 9.5px monospace";
          ctx.fillText(`${label} ${dist >= 1000 ? (dist / 1000).toFixed(1) + "k" : Math.round(dist) + "m"}`, mx, 39);
        }
      };

      // Zero-GC nearest 2 towns & nearest landmark scan
      let bestT1 = null, bestD1 = Infinity, bestT2 = null, bestD2 = Infinity;
      for (let ti = 0; ti < KK.TOWNS.length; ti++) {
        const t = KK.TOWNS[ti];
        const d = Math.hypot(t.x - px, t.z - pz);
        if (d < bestD1) { bestT2 = bestT1; bestD2 = bestD1; bestT1 = t; bestD1 = d; }
        else if (d < bestD2) { bestT2 = t; bestD2 = d; }
      }
      if (bestT1) plotMarker(bestT1.x, bestT1.z, bestT1.name.split(" ")[0], "#2de08b", false);
      if (bestT2) plotMarker(bestT2.x, bestT2.z, bestT2.name.split(" ")[0], "#2de08b", false);
      let nearLmObj = null, nearLmDist = 6500;
      for (let li = 0; li < KK.LANDMARKS.length; li++) {
        const l = KK.LANDMARKS[li];
        const d = Math.hypot(l.x - px, l.z - pz);
        if (d < nearLmDist) { nearLmDist = d; nearLmObj = l; }
      }
      if (nearLmObj) plotMarker(nearLmObj.x, nearLmObj.z, "★" + nearLmObj.type.toUpperCase(), "#ffbe0b", true);
      if (KK.FAT_APE_FARM && Math.hypot(KK.FAT_APE_FARM.x - px, KK.FAT_APE_FARM.z - pz) < 4500) {
        plotMarker(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z, "FARM", "#80ed99", false);
      }
      if (KK.HOUSING_DISTRICT && Math.hypot(KK.HOUSING_DISTRICT.x - px, KK.HOUSING_DISTRICT.z - pz) < 5500) {
        plotMarker(KK.HOUSING_DISTRICT.x, KK.HOUSING_DISTRICT.z, "HOMES", "#38bdf8", false);
      }
      if (KK.CAPTAIN_SLOW_BAR && Math.hypot(KK.CAPTAIN_SLOW_BAR.x - px, KK.CAPTAIN_SLOW_BAR.z - pz) < 4500) {
        plotMarker(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z, "PUB", "#ffb703", false);
      }
      if (KK.BUTTONS_MESA && Math.hypot(KK.BUTTONS_MESA.x - px, KK.BUTTONS_MESA.z - pz) < 5500) {
        plotMarker(KK.BUTTONS_MESA.x, KK.BUTTONS_MESA.z, "MESA", "#f4a261", false);
      }
      const mbComp = (game.world && game.world.megaBridge) || KK.MEGA_BRIDGE;
      if (mbComp && typeof mbComp.startX === "number" && typeof mbComp.endX === "number") {
        const dxM = mbComp.endX - mbComp.startX, dzM = mbComp.endZ - mbComp.startZ;
        const lenSqM = dxM * dxM + dzM * dzM;
        if (lenSqM > 1) {
          const tM = Math.max(0, Math.min(1, ((px - mbComp.startX) * dxM + (pz - mbComp.startZ) * dzM) / lenSqM));
          const nxM = mbComp.startX + dxM * tM, nzM = mbComp.startZ + dzM * tM;
          const dM = Math.hypot(nxM - px, nzM - pz);
          if (dM > 250 && dM < 8500) plotMarker(nxM, nzM, "BRIDGE", "#00f5ff", true);
        }
      }
      for (const rp of game.network.remotePlayers.values()) plotMarker(rp.gx, rp.gz, rp.callsign, "#ffd166", false);
      if (game.waypoint) plotMarker(game.waypoint.x, game.waypoint.z, "GPS", "#c084fc", true);

      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath(); ctx.moveTo(W * 0.5, 2); ctx.lineTo(W * 0.5 - 5, 9); ctx.lineTo(W * 0.5 + 5, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(10,16,24,0.92)"; ctx.fillRect(W * 0.5 - 22, H - 15, 44, 14);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 11px monospace";
      ctx.fillText(String(Math.round(headingDeg)).padStart(3, "0") + "°", W * 0.5, H - 4);
    }

    const rcv = this._getEl("mini-radar-canvas");
    if (rcv) {
      const rctx = this._miniRadarCtx || (this._miniRadarCtx = rcv.getContext("2d")), RW = rcv.width, RH = rcv.height;
      const cx = RW * 0.5, cy = RH * 0.5, R = RW * 0.46, headRad = (headingDeg * Math.PI) / 180;
      let radarRange = 1200;
      if (ap) {
        radarRange = (ap.speedKmh || 0) > 450 ? 6000 : 4000;
      } else if (ab) {
        radarRange = 2500;
      } else if (game.onFoot) {
        radarRange = 300;
      } else if (game.vehicle) {
        const spd = Math.abs(game.vehicle.speedKmh || 0);
        radarRange = spd > 140 ? 1800 : (spd > 65 ? 1200 : 800);
      }
      const capEl = this._getEl("mini-radar-caption");
      const capTxt = (radarRange >= 1000 ? `${(radarRange / 1000).toFixed(1)}KM` : `${radarRange}M`) + (ap ? " AIR [M]" : (ab ? " SEA [M]" : " RADAR [M]"));
      if (capEl && this._hudLastVal._radarCap !== capTxt) {
        this._hudLastVal._radarCap = capTxt;
        capEl.textContent = capTxt;
      }
      rctx.clearRect(0, 0, RW, RH); rctx.save();
      rctx.beginPath(); rctx.arc(cx, cy, R, 0, Math.PI * 2); rctx.clip();
      rctx.fillStyle = "rgba(9, 14, 22, 0.90)"; rctx.fillRect(0, 0, RW, RH);
      rctx.strokeStyle = "rgba(148, 163, 184, 0.16)"; rctx.lineWidth = 1;
      rctx.beginPath(); rctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); rctx.stroke();

      const cosH = Math.cos(headRad), sinH = Math.sin(headRad), invRangeR = R / radarRange;
      const radX = (gx, gz) => cx + ((gx - px) * cosH + (gz - pz) * sinH) * invRangeR;
      const radY = (gx, gz) => cy + (-(gx - px) * sinH + (gz - pz) * cosH) * invRangeR;
      // Draw Great Krasnaya Continuous Canyon River on Mini-Radar!
      if (game.world.riverSegments && game.world.riverSegments.length > 0) {
        rctx.strokeStyle = "rgba(36, 148, 198, 0.85)";
        rctx.lineWidth = 5.5;
        rctx.lineCap = "round";
        rctx.beginPath();
        const rivLim = radarRange + 1200;
        for (let ri = 0; ri < game.world.riverSegments.length; ri++) {
          const rs = game.world.riverSegments[ri];
          if (Math.abs(rs.x0 - px) > rivLim && Math.abs(rs.x1 - px) > rivLim) continue;
          if (Math.abs(rs.z0 - pz) > rivLim && Math.abs(rs.z1 - pz) > rivLim) continue;
          rctx.moveTo(radX(rs.x0, rs.z0), radY(rs.x0, rs.z0));
          rctx.lineTo(radX(rs.x1, rs.z1), radY(rs.x1, rs.z1));
        }
        rctx.stroke();
      }
      rctx.fillStyle = "rgba(38, 130, 175, 0.55)";
      for (const rv of KK.RIVERS) {
        if (Math.hypot(rv.x - px, rv.z - pz) > radarRange + rv.rx) continue;
        rctx.beginPath(); rctx.arc(radX(rv.x, rv.z), radY(rv.x, rv.z), Math.max(4, rv.rx * invRangeR), 0, Math.PI * 2); rctx.fill();
      }
      rctx.strokeStyle = "#b89f78"; rctx.lineWidth = 2.4; rctx.beginPath();
      const rdLim = radarRange + 1000;
      for (let si = 0; si < game.world.roadSegments.length; si++) {
        const seg = game.world.roadSegments[si];
        if (Math.abs(seg.x0 - px) > rdLim && Math.abs(seg.x1 - px) > rdLim) continue;
        if (Math.abs(seg.z0 - pz) > rdLim && Math.abs(seg.z1 - pz) > rdLim) continue;
        rctx.moveTo(radX(seg.x0, seg.z0), radY(seg.x0, seg.z0));
        rctx.lineTo(radX(seg.x1, seg.z1), radY(seg.x1, seg.z1));
      }
      rctx.stroke();

      // Draw nearby Airstrips on Mini-Radar as glowing gold runways!
      if (KK.AIRSTRIPS) {
        for (const a of KK.AIRSTRIPS) {
          if (Math.hypot(a.x - px, a.z - pz) > radarRange + a.len) continue;
          const sY = Math.sin(a.yaw || 0), cY = Math.cos(a.yaw || 0);
          const x0a = a.x - sY * a.len * 0.5, z0a = a.z - cY * a.len * 0.5;
          const x1a = a.x + sY * a.len * 0.5, z1a = a.z + cY * a.len * 0.5;
          rctx.strokeStyle = a.isInternational ? "#ffd166" : "#00f0ff";
          rctx.lineWidth = a.isInternational ? 4.2 : 3.0;
          rctx.beginPath(); rctx.moveTo(radX(x0a, z0a), radY(x0a, z0a)); rctx.lineTo(radX(x1a, z1a), radY(x1a, z1a)); rctx.stroke();
          rctx.fillStyle = "#ffd166"; rctx.font = "bold 9px monospace"; rctx.textAlign = "center";
          rctx.fillText("✈", radX(a.x, a.z), radY(a.x, a.z) + 3);
        }
      }

      // Draw 6-Lane Savanna Mega-Bridge on Mini-Radar when within range!
      const mbRad = (game.world && game.world.megaBridge) || KK.MEGA_BRIDGE;
      if (mbRad && typeof mbRad.startX === "number" && typeof mbRad.endX === "number") {
        const dxB = mbRad.endX - mbRad.startX, dzB = mbRad.endZ - mbRad.startZ;
        const lenSqB = dxB * dxB + dzB * dzB;
        if (lenSqB > 1) {
          const tNear = Math.max(0, Math.min(1, ((px - mbRad.startX) * dxB + (pz - mbRad.startZ) * dzB) / lenSqB));
          const nearX = mbRad.startX + dxB * tNear, nearZ = mbRad.startZ + dzB * tNear;
          if (Math.hypot(nearX - px, nearZ - pz) < radarRange + 240) {
            const lenB = Math.sqrt(lenSqB);
            const padT = (radarRange + 420) / lenB;
            const t0 = Math.max(0, tNear - padT);
            const t1 = Math.min(1, tNear + padT);
            const bx0 = radX(mbRad.startX + dxB * t0, mbRad.startZ + dzB * t0);
            const by0 = radY(mbRad.startX + dxB * t0, mbRad.startZ + dzB * t0);
            const bx1 = radX(mbRad.startX + dxB * t1, mbRad.startZ + dzB * t1);
            const by1 = radY(mbRad.startX + dxB * t1, mbRad.startZ + dzB * t1);
            const rLen = Math.hypot(bx1 - bx0, by1 - by0);
            if (rLen > 0.5) {
              const rnx = -(by1 - by0) / rLen;
              const rny = (bx1 - bx0) / rLen;
              rctx.save();
              rctx.lineCap = "round";
              rctx.strokeStyle = "rgba(0, 229, 255, 0.30)";
              rctx.lineWidth = 11;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.strokeStyle = "#081826";
              rctx.lineWidth = 7.2;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.strokeStyle = "#00f5ff";
              rctx.lineWidth = 1.4;
              rctx.beginPath();
              rctx.moveTo(bx0 + rnx * 3.4, by0 + rny * 3.4); rctx.lineTo(bx1 + rnx * 3.4, by1 + rny * 3.4);
              rctx.moveTo(bx0 - rnx * 3.4, by0 - rny * 3.4); rctx.lineTo(bx1 - rnx * 3.4, by1 - rny * 3.4);
              rctx.stroke();
              rctx.strokeStyle = "#ffd166";
              rctx.lineWidth = 1.8;
              rctx.beginPath(); rctx.moveTo(bx0, by0); rctx.lineTo(bx1, by1); rctx.stroke();
              rctx.restore();
            }
          }
        }
      }
      if (KK.RIVER_FORDS) {
        for (const fd of KK.RIVER_FORDS) {
          if (Math.hypot(fd.x - px, fd.z - pz) > radarRange) continue;
          rctx.fillStyle = "#48cae4"; rctx.beginPath(); rctx.arc(radX(fd.x, fd.z), radY(fd.x, fd.z), 3.6, 0, Math.PI * 2); rctx.fill();
        }
      }
      for (const br of KK.BRIDGES) {
        if (Math.hypot(br.x - px, br.z - pz) > radarRange) continue;
        rctx.fillStyle = "#ff9f1c"; rctx.fillRect(radX(br.x, br.z) - 3, radY(br.x, br.z) - 3, 6, 6);
      }
      for (const tw of KK.TOWNS) {
        if (Math.hypot(tw.x - px, tw.z - pz) > radarRange) continue;
        rctx.fillStyle = "#2de08b"; rctx.beginPath(); rctx.arc(radX(tw.x, tw.z), radY(tw.x, tw.z), 4.2, 0, Math.PI * 2); rctx.fill();
      }
      if (KK.FAT_APE_FARM && Math.hypot(KK.FAT_APE_FARM.x - px, KK.FAT_APE_FARM.z - pz) < radarRange) {
        rctx.fillStyle = "#80ed99"; rctx.beginPath(); rctx.arc(radX(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z), radY(KK.FAT_APE_FARM.x, KK.FAT_APE_FARM.z), 5.2, 0, Math.PI * 2); rctx.fill();
      }
      if (KK.HOUSING_DISTRICT && Math.hypot(KK.HOUSING_DISTRICT.x - px, KK.HOUSING_DISTRICT.z - pz) < radarRange) {
        rctx.fillStyle = "#38bdf8"; rctx.beginPath(); rctx.arc(radX(KK.HOUSING_DISTRICT.x, KK.HOUSING_DISTRICT.z), radY(KK.HOUSING_DISTRICT.x, KK.HOUSING_DISTRICT.z), 5.4, 0, Math.PI * 2); rctx.fill();
      }
      if (KK.CAPTAIN_SLOW_BAR && Math.hypot(KK.CAPTAIN_SLOW_BAR.x - px, KK.CAPTAIN_SLOW_BAR.z - pz) < radarRange) {
        rctx.fillStyle = "#ffb703"; rctx.beginPath(); rctx.arc(radX(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z), radY(KK.CAPTAIN_SLOW_BAR.x, KK.CAPTAIN_SLOW_BAR.z), 4.8, 0, Math.PI * 2); rctx.fill();
      }
      for (const lm of KK.LANDMARKS) {
        if (Math.hypot(lm.x - px, lm.z - pz) > radarRange) continue;
        rctx.fillStyle = "#ffbe0b"; rctx.beginPath(); rctx.arc(radX(lm.x, lm.z), radY(lm.x, lm.z), 4.0, 0, Math.PI * 2); rctx.fill();
      }
      // v20.0 OBLAST FLASHING RED/BLUE POLICE BLIPS, VISION CONES, ROADBLOCKS & CASH DROPS ON MINI-RADAR!
      const polBlink = Math.floor(performance.now() / 220) % 2 === 0;
      const drawRadarPol = (gxP, gzP, yawP, isHeavy, isTank) => {
        if (Math.hypot(gxP - px, gzP - pz) > radarRange) return;
        rctx.save();
        rctx.translate(radX(gxP, gzP), radY(gxP, gzP));
        rctx.rotate(-(yawP || 0) - headRad + Math.PI);
        rctx.fillStyle = polBlink ? "rgba(255, 42, 72, 0.28)" : "rgba(30, 168, 255, 0.28)";
        rctx.beginPath(); rctx.moveTo(0, 0); rctx.arc(0, 0, isTank ? 22 : 16, -Math.PI * 0.5 - 0.42, -Math.PI * 0.5 + 0.42); rctx.closePath(); rctx.fill();
        rctx.fillStyle = polBlink ? "#ff2a48" : "#1ea8ff";
        rctx.strokeStyle = "#ffffff"; rctx.lineWidth = 1.2;
        rctx.beginPath(); rctx.arc(0, 0, isTank ? 4.8 : (isHeavy ? 4.0 : 3.2), 0, Math.PI * 2); rctx.fill(); rctx.stroke();
        rctx.restore();
      };
      if (game.militiaPatrols) {
        for (const p of game.militiaPatrols) if (!p.dead) drawRadarPol(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
      }
      if (game.remotePolicePatrols) {
        for (const arr of game.remotePolicePatrols.values()) {
          for (const p of arr) if (!p.dead) drawRadarPol(p.gx, p.gz, p.yaw, p.isHeavy, p.isTank);
        }
      }
      if (game.policeRoadblocks) {
        for (const rb of game.policeRoadblocks) {
          if (Math.hypot(rb.gx - px, rb.gz - pz) > radarRange) continue;
          rctx.fillStyle = "#ff5722"; rctx.fillRect(radX(rb.gx, rb.gz) - 4, radY(rb.gx, rb.gz) - 2.5, 8, 5);
        }
      }
      if (game.cashDrops) {
        for (const cd of game.cashDrops) {
          if (Math.hypot(cd.gx - px, cd.gz - pz) > radarRange) continue;
          rctx.fillStyle = "#22c55e"; rctx.beginPath(); rctx.arc(radX(cd.gx, cd.gz), radY(cd.gx, cd.gz), 3.2, 0, Math.PI * 2); rctx.fill();
        }
      }
      if (game.network && game.network.remotePlayers) {
        for (const rp of game.network.remotePlayers.values()) {
          const rxP = rp.onFoot ? (rp.footX || rp.gx) : rp.gx;
          const rzP = rp.onFoot ? (rp.footZ || rp.gz) : rp.gz;
          if (Math.hypot(rxP - px, rzP - pz) > radarRange) continue;
          rctx.fillStyle = (rp.bounty > 0 || rp.wantedStars > 0) ? "#ff3b5c" : "#00f5d4";
          rctx.beginPath(); rctx.arc(radX(rxP, rzP), radY(rxP, rzP), (rp.bounty > 0) ? 4.5 : 3.5, 0, Math.PI * 2); rctx.fill();
        }
      }
      if (game.waypoint) {
        let wx = radX(game.waypoint.x, game.waypoint.z), wy = radY(game.waypoint.x, game.waypoint.z);
        const dCenter = Math.hypot(wx - cx, wy - cy);
        if (dCenter > R - 6) { wx = cx + ((wx - cx) / dCenter) * (R - 6); wy = cy + ((wy - cy) / dCenter) * (R - 6); }
        const flOn = (game.radarFlashTimer > 0) && (Math.floor(game.radarFlashTimer * 5) % 2 === 0);
        rctx.fillStyle = flOn ? "#ffffff" : "#a855f7";
        rctx.beginPath(); rctx.arc(wx, wy, flOn ? 7.0 : 5.2, 0, Math.PI * 2); rctx.fill();
        rctx.strokeStyle = "#c084fc"; rctx.lineWidth = flOn ? 2.5 : 1.4; rctx.stroke();
      }
      const nx = radX(px, pz - radarRange * 0.88), ny = radY(px, pz - radarRange * 0.88);
      rctx.fillStyle = "#ff5c77"; rctx.font = "bold 10px monospace"; rctx.textAlign = "center"; rctx.fillText("N", nx, ny + 3);
      rctx.fillStyle = "#ffffff"; rctx.beginPath();
      rctx.moveTo(cx, cy - 6); rctx.lineTo(cx + 4.5, cy + 5); rctx.lineTo(cx, cy + 2.5); rctx.lineTo(cx - 4.5, cy + 5); rctx.closePath(); rctx.fill();
      rctx.restore();
      const ringFlash = (game.radarFlashTimer > 0) && (Math.floor(game.radarFlashTimer * 5) % 2 === 0);
      const wantedFlash = (game.wantedStars || 0) > 0;
      const wantedCol = (Math.floor(performance.now() / 240) % 2 === 0) ? "#ff2a48" : "#1ea8ff";
      rctx.strokeStyle = wantedFlash ? wantedCol : (ringFlash ? "#a855f7" : "rgba(0, 229, 255, 0.45)");
      rctx.lineWidth = wantedFlash ? 3.8 : (ringFlash ? 4.5 : 2);
      rctx.beginPath(); rctx.arc(cx, cy, R, 0, Math.PI * 2); rctx.stroke();
    }
  },

  // Live 2D Windshield Raindrops, Mud Splatters & Sweeping Wiper Arcs (Cockpit Cam ONLY!)
  updateWindshieldOverlay(dt, game) {
    // 2D wipers/mud stay on the 3D glass; show crisp 2D spiderweb cracks in cockpit/hood cam when windshield is cracked!
    const cv = this._getEl("windshield-canvas");
    if (!cv) return;
    const vs = game && game.vehicle && game.vehicle.vState;
    const glassHp = (vs && vs.health && typeof vs.health.glass === "number") ? vs.health.glass : 100;
    const isTracked = !!(game && game.vehicle && game.vehicle.spec && game.vehicle.spec.isTracked);
    const inCabCam = (!game.onFoot && !game.ridingWithPeerId && !(game.planes && game.planes.activePlane) && !(game.boats && game.boats.activeBoat) && (game.camMode === 1 || game.camMode === 3));
    const showCrack = inCabCam && !isTracked && glassHp < 55;
    if (this._lastShowCrack !== showCrack) {
      this._lastShowCrack = showCrack;
      cv.classList.toggle("hidden", !showCrack);
    }
    if (!showCrack) { this._lastDrawnCrackTier = -1; return; }

    const tier = glassHp < 20 ? 2 : 1;
    const resized = (cv.width !== window.innerWidth || cv.height !== window.innerHeight);
    if (resized) { cv.width = window.innerWidth; cv.height = window.innerHeight; }
    if (!resized && this._lastDrawnCrackTier === tier) return;
    this._lastDrawnCrackTier = tier;

    const c2d = this._windshieldCtx || (this._windshieldCtx = cv.getContext("2d"));
    const cw = cv.width, ch = cv.height;
    c2d.clearRect(0, 0, cw, ch);
    const drawWeb = (cx, cy, maxR, rays, rings) => {
      c2d.save();
      c2d.strokeStyle = "rgba(235, 248, 255, 0.72)";
      c2d.shadowColor = "rgba(10, 20, 35, 0.75)";
      c2d.shadowBlur = 3;
      c2d.lineWidth = 2.0;
      for (let r = 0; r < rays; r++) {
        const a = (r / rays) * Math.PI * 2 + 0.18;
        const len = maxR * (0.62 + ((r * 37) % 10) * 0.045);
        c2d.beginPath();
        c2d.moveTo(cx, cy);
        const mx = cx + Math.cos(a + 0.05) * len * 0.52;
        const my = cy + Math.sin(a + 0.05) * len * 0.52;
        c2d.lineTo(mx, my);
        c2d.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
        c2d.stroke();
      }
      c2d.lineWidth = 1.4;
      for (let k = 1; k <= rings; k++) {
        const rad = (maxR * 0.72 * k) / rings;
        c2d.beginPath();
        for (let r = 0; r <= rays; r++) {
          const a = (r / rays) * Math.PI * 2 + 0.18;
          const jitter = 0.88 + (((r + k) * 19) % 5) * 0.05;
          const px = cx + Math.cos(a) * rad * jitter;
          const py = cy + Math.sin(a) * rad * jitter;
          if (r === 0) c2d.moveTo(px, py); else c2d.lineTo(px, py);
        }
        c2d.stroke();
      }
      c2d.restore();
    };
    const scale = Math.min(cw, ch);
    drawWeb(cw * 0.24, ch * 0.34, scale * 0.26, 11, 3);
    if (tier >= 2) {
      drawWeb(cw * 0.74, ch * 0.42, scale * 0.30, 13, 4);
      drawWeb(cw * 0.48, ch * 0.22, scale * 0.20, 9, 2);
    }
    return;
  },

  _updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, focusGx, focusGz) {
    // 1. Auto-expand Online/LAN box on connection; keep compact in Solo mode unless toggled
    const isOnline = !!(game.network && game.network.mode !== "offline");
    if (isOnline && !this._lanLastOnline) {
      this._lanUserCollapsedOnline = false;
      this.toggleLanPanel(true);
    } else if (!isOnline && this._lanLastOnline) {
      this._lanUserCollapsedOnline = false;
    }
    this._lanLastOnline = isOnline;
    if (isOnline && !this._lanExpanded && !this._lanUserCollapsedOnline) {
      this.toggleLanPanel(true);
    }

    // 2. Foreboding Sea Threat & Cat 1-5 Hurricane HUD Banner + Vignette/Helm Pulse
    const oc = game.oceanCryptids;
    const seaWarn = (oc && oc.activeWarning) ? oc.activeWarning : null;
    const seaDread = (oc && typeof oc.seaDreadLevel === "number") ? oc.seaDreadLevel : 0;
    const hEff = (game.hazards && typeof game.hazards.getHurricaneEffectAt === "function")
      ? game.hazards.getHurricaneEffectAt(focusGx, focusGz) : null;
    const hasHurr = !!(hEff && hEff.active);

    const isEyewall = !!(hasHurr && hEff.inEyewall);
    const isDread = seaDread > 0.35;
    if (this._hudLastVal["_body:dread"] !== isDread) {
      this._hudLastVal["_body:dread"] = isDread;
      document.body.classList.toggle("sea-dread-active", isDread);
    }
    if (this._hudLastVal["_body:eyewall"] !== isEyewall) {
      this._hudLastVal["_body:eyewall"] = isEyewall;
      document.body.classList.toggle("hurricane-eyewall-active", isEyewall);
    }
    setCls("hud-helm", "sea-dread-active", isDread);
    setCls("hud-helm", "hurricane-eyewall-active", isEyewall);

    const showSeaBanner = !!(seaWarn || hasHurr);
    setCls("sea-threat-banner", "hidden", !showSeaBanner);
    if (showSeaBanner) {
      let bannerHtml = "";
      if (seaWarn) {
        const kind = seaWarn.kind || "kraken";
        const sev = seaWarn.severity || "omen";
        const kickerMap = {
          kraken: "🦑 ABYSSAL SONAR CONTACT // TRENCH LEVIATHAN",
          megalodon: "🦈 APEX SURFACE CONTACT // ABYSSAL MEGALODON",
          yamato: "⚓ GHOST DREADNOUGHT RADAR // YAMATO"
        };
        const kicker = kickerMap[kind] || "🌊 ABYSSAL ANOMALY DETECTED";
        const safeTitle = String(seaWarn.title || "UNKNOWN SEA CONTACT").replace(/</g, "&lt;");
        const safeDetail = String(seaWarn.detail || "").replace(/</g, "&lt;");
        bannerHtml += `<div class="sea-threat-card kind-${kind} sev-${sev}">
          <div class="sea-threat-kicker">${kicker}</div>
          <div class="sea-threat-title">${safeTitle}</div>
          ${safeDetail ? `<div class="sea-threat-detail">${safeDetail}</div>` : ""}
        </div>`;
      }
      if (hasHurr) {
        const cat = Math.max(1, Math.min(5, Math.round(hEff.cat || 3)));
        const phase = hEff.inEye ? "INSIDE THE EYE" : (hEff.inEyewall ? "EYEWALL" : "APPROACHING");
        const phaseCls = hEff.inEye ? "phase-eye" : (hEff.inEyewall ? "phase-eyewall" : "phase-approaching");
        const baseHpa = [1002, 988, 974, 956, 938, 915][cat] || 956;
        const hpa = Math.round(baseHpa - (hEff.inEye ? 6 : (hEff.intensity || 0) * 4));
        const distM = typeof hEff.dist === "number" ? hEff.dist : 0;
        const distTxt = distM >= 1000 ? `${(distM / 1000).toFixed(1)} km` : `${Math.round(distM)} m`;
        bannerHtml += `<div class="hurricane-baro-card ${phaseCls}">
          <span class="hbaro-cat">🌀 CAT-${cat} HURRICANE</span>
          <span class="hbaro-phase">${phase}</span>
          <span class="hbaro-meta">${hpa} hPa • ${distTxt}</span>
        </div>`;
      }
      setHtml("sea-threat-banner", bannerHtml);
    }

    // 3. Unified Context Action Dock state sync (Car / Naval / Aviation / On-Foot)
    const activePlane = game.planes ? game.planes.activePlane : null;
    const activeBoat = game.boats ? game.boats.activeBoat : null;
    const showPlaneBtns = !!activePlane;
    const showBoatBtns = !activePlane && !!activeBoat;
    const showFootBtns = !activePlane && !activeBoat && !!game.onFoot;
    const showCarBtns = !activePlane && !activeBoat && !game.onFoot && !game.ridingWithPeerId;

    setCls("quick-veh-btns", "hidden", !showCarBtns);
    setCls("quick-boat-btns", "hidden", !showBoatBtns);
    setCls("quick-plane-btns", "hidden", !showPlaneBtns);
    setCls("quick-foot-btns", "hidden", !showFootBtns);

    if (showCarBtns && game.vehicle) {
      const veh = game.vehicle;
      setCls("qbtn-lights", "on", !!veh.headlights);
      setTxt("qbtn-4wd-lbl", veh.driveMode || "4H");
      setCls("qbtn-4wd", "on", veh.driveMode === "4H" || veh.driveMode === "4L" || veh.driveMode === "AWD" || veh.driveMode === "TRK");
      setCls("qbtn-4wd", "warn", veh.driveMode === "4L");
      setCls("qbtn-diffs", "on", !!(veh.frontLock || veh.rearLock));
      setCls("qbtn-winch", "on", !!(veh.winch && veh.winch.active));
    } else if (showBoatBtns && activeBoat) {
      const hasCargoRamp = !!((activeBoat.spec && activeBoat.spec.maxPayloadKg) > 0);
      const floodNow = (activeBoat.floodLevel || 0) > 0.06;
      const fireNow = (activeBoat.fireLevel || 0) > 0.05;
      const dcReady = (activeBoat.dcRepairCd || 0) <= 0.05;
      setCls("qbtn-boat-bilge", "on", !!activeBoat.bilgePumpOn);
      setCls("qbtn-boat-bilge", "warn", floodNow && !activeBoat.bilgePumpOn);
      setCls("qbtn-boat-dc", "warn", (fireNow || floodNow) && dcReady);
      setCls("qbtn-boat-dc", "on", !dcReady);
      setCls("qbtn-boat-ramp", "hidden", !hasCargoRamp);
      setCls("qbtn-boat-ramp", "on", hasCargoRamp && !activeBoat.deckLocked);
      setCls("qbtn-boat-anchor", "warn", !!activeBoat.anchored);
      setCls("qbtn-boat-lights", "on", !!activeBoat.navLightsOn);
    } else if (showPlaneBtns && activePlane) {
      setCls("qbtn-flt-gear", "on", !!activePlane.gearDown);
      setCls("qbtn-flt-lights", "on", !!activePlane.lightsOn);
      setCls("qbtn-flt-smoke", "on", !!activePlane.smokeOn);
      setCls("qbtn-flt-flares", "warn", !!(activePlane.spec && activePlane.spec.military && activePlane.flares > 0));
      const hasVtol = !!(activePlane.spec && activePlane.spec.vtol);
      setCls("qbtn-flt-vtol", "hidden", !hasVtol);
      setCls("qbtn-flt-vtol", "on", !!activePlane.vtolMode);
    }
  },

  updateHUD(game) {
    if (!game || !game.vehicle || !game.vehicle.vState || !game.vehicle.spec) return;
    const v = game.vehicle, vs = v.vState, spec = v.spec, eng = KK.ENGINES[vs.engineId] || KK.ENGINES[spec.stockEngineId];
    const cache = this._hudCache, last = this._hudLastVal;
    const getEl = (id) => cache[id] || (cache[id] = document.getElementById(id));
    const setTxt = (id, val) => {
      const s = String(val);
      if (last[id] === s) return;
      last[id] = s;
      const e = getEl(id);
      if (e) e.textContent = s;
    };
    const setHtml = (id, html) => {
      const k = id + ":h";
      if (last[k] === html) return;
      last[k] = html;
      const e = getEl(id);
      if (e) e.innerHTML = html;
    };
    const setStyle = (id, prop, val) => {
      const k = id + ":s:" + prop;
      if (last[k] === val) return;
      last[k] = val;
      const e = getEl(id);
      if (e) e.style[prop] = val;
    };
    const setAttr = (id, attr, val) => {
      const k = id + ":a:" + attr;
      if (last[k] === val) return;
      last[k] = val;
      const e = getEl(id);
      if (e) e.setAttribute(attr, val);
    };
    const setCls = (id, cls, force) => {
      const b = !!force;
      const k = id + ":c:" + cls;
      if (last[k] === b) return;
      last[k] = b;
      const e = getEl(id);
      if (e) e.classList.toggle(cls, b);
    };
    const updateWpDock = (ox, oz, headingDeg) => {
      if (game.waypoint) {
        const dx = game.waypoint.x - ox, dz = game.waypoint.z - oz;
        const distM = Math.hypot(dx, dz);
        const bearing = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
        const relDeg = ((bearing - headingDeg + 540) % 360) - 180;
        setTxt("hud-wp-label", game.waypoint.label || "WAYPOINT");
        setTxt("hud-wp-dist", distM < 1000 ? `${Math.round(distM)} m` : `${(distM / 1000).toFixed(2)} km`);
        setTxt("hud-wp-hdg", `HDG ${String(Math.round(bearing) % 360).padStart(3, "0")}°`);
        setStyle("hud-wp-arrow", "transform", `rotate(${Math.round(relDeg)}deg)`);
        setCls("hud-waypoint", "hidden", false);
      } else {
        setCls("hud-waypoint", "hidden", true);
      }
    };

    const engOverall = KK.getEngineOverallHealth(vs);
    const activePlane = game.planes ? game.planes.activePlane : null;
    const activeBoat = game.boats ? game.boats.activeBoat : null;
    if (game.progression) {
      const ri = game.progression.getRankInfo();
      setTxt("hud-rank-pill", `${ri.badge} LV.${ri.level}`);
    }
    setCls("hud-dash", "hidden", !!activeBoat || !!activePlane || !!game.onFoot);
    setCls("hud-helm", "hidden", !activeBoat || !!activePlane);
    setCls("hud-flight", "hidden", !activePlane);
    if (activeBoat || activePlane) setCls("hud-foot-panel", "hidden", true);

    if (activePlane) {
      const sp = activePlane.spec;
      let hdgRad;
      if (activePlane.quat) {
        const q = activePlane.quat;
        const fx = 2 * (q.x * q.z + q.w * q.y);
        const fz = 1 - 2 * (q.x * q.x + q.y * q.y);
        hdgRad = (fx * fx + fz * fz > 1e-4) ? Math.atan2(fx, -fz) : Math.atan2(Math.sin(activePlane.yaw), -Math.cos(activePlane.yaw));
      } else {
        hdgRad = Math.atan2(Math.sin(activePlane.yaw), -Math.cos(activePlane.yaw));
      }
      const hdg = Math.round(((hdgRad * 180 / Math.PI) + 360) % 360);
      const thrPct = Math.round((activePlane.throttle || 0) * 100);
      const isStall = !activePlane.onGround && !activePlane.vtolMode && activePlane.speedKmh < (sp.stallKmh || 70);
      const fltState = activePlane.vtolMode ? "VTOL HOVER" : (activePlane.onWater ? "WATER" : (activePlane.onGround ? "RUNWAY" : (isStall ? "STALL!" : (activePlane.speedKmh >= 1225 ? "MACH 1+" : "AIRBORNE"))));

      const isHeli = !!sp.isHelicopter;
      const isMil = !!sp.military && !isHeli;
      setCls("hud-flight", "flt-theme-heli", isHeli);
      setCls("hud-flight", "flt-theme-mil", isMil);
      setCls("hud-flight", "flt-theme-civil", !isHeli && !isMil);
      const ceilM = activePlane.serviceCeilingM || (sp.serviceCeilingM || (isHeli ? 6200 : (sp.devOnly || (sp.maxKmh || 0) >= 2400 ? 26000 : (sp.military ? 18500 : ((sp.wingspan || 16) > 35 ? 13500 : 7500)))));
      const altNow = Math.max(0, activePlane.gy || activePlane.agl || 0);
      const ceilFrac = altNow / Math.max(1000, ceilM);
      const hpPct = Math.round(((activePlane.hp !== undefined ? activePlane.hp : activePlane.maxHp || 100) / Math.max(1, activePlane.maxHp || 100)) * 100);
      const fuelPct = Math.round(((activePlane.fuel !== undefined ? activePlane.fuel : 100) / Math.max(1, activePlane.fuelCapacity || 100)) * 100);
      const iconFlt = isHeli ? "🚁" : (isMil ? "🎯" : "✈");
      setTxt("flt-name", `${iconFlt} ${sp.name.toUpperCase()}`);
      setTxt("flt-mode", activePlane.fireLevel > 0.05 ? "ON FIRE" : (activePlane.ceilingFlameout ? "FLAMEOUT" : (activePlane.fuel <= 0 ? "NO FUEL" : (activePlane.airbraking ? "AIRBRAKE" : (activePlane.groundBraking ? "BRAKING" : fltState)))));
      setTxt("flt-hp-pct", `${hpPct}%`);
      setStyle("flt-hp-bar", "width", `${Math.max(0, Math.min(100, hpPct))}%`);
      setStyle("flt-hp-bar", "background", hpPct <= 25 ? "#ef4444" : (hpPct <= 55 ? "#f59e0b" : "linear-gradient(90deg, #10b981, #34d399)"));
      setStyle("flt-hp-pct", "color", hpPct <= 25 ? "#ff4d6d" : (hpPct <= 55 ? "#fbbf24" : "#34d399"));

      setTxt("flt-kmh", String(Math.round(activePlane.speedKmh || 0)));
      const machStr = !isHeli ? ` M${((activePlane.speedKmh || 0) / 1225).toFixed(2)}` : "";
      const engTemp = Math.round(activePlane.engineTemp || 68);
      const isWep = !isHeli && (activePlane.throttle || 0) > 1.005;
      const wepTag = isWep ? ` WEP ${engTemp}°C` : (engTemp >= 94 ? ` ${engTemp}°C` : "");
      setTxt("flt-thr-lbl", `${isHeli ? "COL" : "THR"} ${thrPct}%${wepTag}${machStr}`);
      setStyle("flt-thr-bar", "width", `${Math.max(0, Math.min(100, thrPct))}%`);
      setCls("flt-thr-bar", "ab", !isHeli && (isWep || thrPct >= 92));

      const aglM = Math.round(activePlane.agl || 0);
      setTxt("flt-alt", `${aglM}m AGL`);
      setTxt("flt-ceil-lbl", `MAX ${(ceilM / 1000).toFixed(1)}km`);
      setStyle("flt-ceil-bar", "width", `${Math.max(0, Math.min(100, ceilFrac * 100))}%`);
      setCls("flt-alt", "flt-alt-crit", ceilFrac >= 0.92);
      const altCol = ceilFrac >= 0.92 ? "#ff2a48" : (ceilFrac >= 0.78 ? "#fb923c" : (ceilFrac >= 0.65 ? "#facc15" : (isHeli ? "#fde68a" : (isMil ? "#34d399" : "#7dd3fc"))));
      setStyle("flt-alt", "color", altCol);
      setStyle("flt-ceil-bar", "background", altCol);

      const vsi = Math.round(activePlane.vy || 0);
      setTxt("flt-hdg", `HDG ${String(hdg).padStart(3, "0")}° • VSI ${vsi >= 0 ? "+" : ""}${vsi}m/s`);

      setTxt("flt-fuel", `${fuelPct}%`);
      setStyle("flt-fuel", "color", fuelPct <= 18 ? "#ff4d6d" : (fuelPct <= 40 ? "#ffd166" : "#2de08b"));
      setTxt("flt-gload-lbl", isHeli ? "ROTOR" : "G-LOAD");
      const gVal = activePlane.gLoad !== undefined ? activePlane.gLoad : 1.0;
      setTxt("flt-gload", isHeli ? `${Math.round(62 + thrPct * 0.38)}%` : `${gVal >= 0 ? "+" : ""}${gVal.toFixed(1)}G`);
      setStyle("flt-gload", "color", (!isHeli && (gVal > 6.5 || gVal < -2.2)) ? "#ff4d6d" : ((!isHeli && gVal > 4.5) ? "#fbbf24" : "#e2e8f0"));
      setTxt("flt-gear", isHeli ? (activePlane.onGround ? "SKIDS" : "AIR") : (activePlane.gearDown ? "DOWN" : "UP"));
      setStyle("flt-gear", "color", activePlane.gearDown ? "#2de08b" : "#ffd166");

      const sysTags = [];
      if (!isHeli) sysTags.push(game.planeControlMode === 2 ? "MAIM" : "KB");
      const flpNames = ["", "FLAP:CMB", "FLAP:TO", "FLAP:LDG"];
      if (activePlane.flapsStage > 0) sysTags.push(flpNames[activePlane.flapsStage] || "FLAP");
      if (activePlane.vtolMode) sysTags.push("VTOL");
      if (activePlane.airbraking || activePlane.groundBraking) sysTags.push("BRK");
      if (activePlane.lightsOn) sysTags.push("NAV");
      if (activePlane.smokeOn) sysTags.push("SMK");
      setTxt("flt-sys", sysTags.length > 0 ? sysTags.join("·") : "NOMINAL");

      setTxt("qbtn-flt-ctrl-lbl", game.planeControlMode === 2 ? "MOUSE" : "KB");
      const isArmed = !!(sp.military || activePlane.ammoCannon > 0 || activePlane.ammoAAM > 0 || activePlane.ammoAGM > 0 || activePlane.ammoBombs > 0 || activePlane.ammoRockets > 0);
      setCls("flt-weapons-strip", "hidden", !isArmed);
      if (isArmed) {
        const curWm = activePlane.weaponMode || "CANNON";
        const modeLabels = {
          CANNON: sp.cannonName ? sp.cannonName.split(" ").slice(0, 2).join(" ") : "GUNS",
          AAM: sp.aamName || "AAM",
          AGM: sp.agmName || "AGM",
          BOMB: sp.bombName || "BOMBS",
          ROCKET: sp.rocketName || "ROCKETS"
        };
        setTxt("flt-wpn-mode", modeLabels[curWm] || curWm);
        const isLocked = !!(game.planes && game.planes.lockedTargetId);
        setTxt("flt-lock-state", isLocked ? "LOCKED" : (curWm === "BOMB" || curWm === "ROCKET" ? "CCIP" : "SEARCH"));
        setCls("flt-lock-state", "locked", isLocked);
        const ordDragPct = +((activePlane.ordnanceDrag || 0) * 100).toFixed(1);
        const hasBayLoaded = Array.isArray(activePlane.hardpoints) && activePlane.hardpoints.some((h) => h.internal && h.rounds > 0);
        setTxt("flt-drag-pill", ordDragPct > 0.05 ? `DRAG +${ordDragPct}%` : (hasBayLoaded ? "BAY · 0% DRAG" : "CLEAN"));
        setCls("flt-drag-pill", "ext", ordDragPct > 0.05);
        const setChip = (id, keyN, lbl, val, isSel, show = true) => {
          const el = getEl(id);
          if (!el) return;
          setCls(id, "hidden", !show);
          setCls(id, "active", !!isSel);
          const html = keyN ? `<small>${keyN}</small>${lbl} <b>${val}</b>` : `${lbl} <b>${val}</b>`;
          if (el._lastChipHtml !== html) {
            el._lastChipHtml = html;
            el.innerHTML = html;
          }
        };
        const hasHp = Array.isArray(activePlane.hardpoints) && activePlane.hardpoints.length > 0;
        const hpHasKind = (k) => hasHp && activePlane.hardpoints.some((h) => h.kind === k);
        setChip("flt-ammo-gun", "1", "GUN", activePlane.ammoCannon || 0, curWm === "CANNON", true);
        setChip("flt-ammo-aam", "2", "AA", activePlane.ammoAAM || 0, curWm === "AAM", hpHasKind("AAM") || (activePlane.ammoAAM || 0) > 0 || (!hasHp && (sp.ammoAAM || 0) > 0));
        setChip("flt-ammo-agm", "3", "AG", activePlane.ammoAGM || 0, curWm === "AGM", hpHasKind("AGM") || (activePlane.ammoAGM || 0) > 0 || (!hasHp && (sp.ammoAGM || 0) > 0));
        setChip("flt-ammo-bmb", "4", "BMB", activePlane.ammoBombs || 0, curWm === "BOMB", hpHasKind("BOMB") || (activePlane.ammoBombs || 0) > 0 || (!hasHp && (sp.ammoBombs || 0) > 0));
        setChip("flt-ammo-rkt", "5", "RKT", activePlane.ammoRockets || 0, curWm === "ROCKET", hpHasKind("ROCKET") || (activePlane.ammoRockets || 0) > 0 || (!hasHp && (sp.ammoRockets || 0) > 0));
        setChip("flt-ammo-flr", "", "FLR", activePlane.flares || 0, false, true);

        const pyEl = getEl("flt-pylon-ribbon");
        if (pyEl) {
          if (hasHp) {
            setCls("flt-pylon-ribbon", "hidden", false);
            const kCols = { AAM: "#38bdf8", AGM: "#f97316", BOMB: "#eab308", ROCKET: "#ef4444", FUEL: "#2de08b" };
            let pHtml = "";
            for (let hi = 0; hi < activePlane.hardpoints.length; hi++) {
              const hp = activePlane.hardpoints[hi];
              if (hp.storeId === "empty") continue;
              const loaded = (hp.kind === "FUEL") || (hp.rounds > 0);
              const isAct = loaded && hp.kind === curWm;
              const col = kCols[hp.kind] || "#94a3b8";
              const cnt = hp.kind === "FUEL" ? "F" : hp.rounds;
              pHtml += `<span class="flt-pylon-pip ${hp.internal ? "bay" : ""} ${loaded ? "loaded" : ""} ${isAct ? "active-kind" : ""}" style="--pip-col:${col};" title="${hp.label}${hp.internal ? " (Internal Bay)" : ""}">${hp.internal ? "B" : hp.id}:${cnt}</span>`;
            }
            if (!pHtml) pHtml = `<span class="flt-pylon-pip">ALL STATIONS CLEAN</span>`;
            if (pyEl._lastPylonHtml !== pHtml) {
              pyEl._lastPylonHtml = pHtml;
              pyEl.innerHTML = pHtml;
            }
          } else {
            setCls("flt-pylon-ribbon", "hidden", true);
          }
        }
      }

      setTxt("hud-coords", `${(activePlane.gx / 1000).toFixed(2)}km, ${(activePlane.gz / 1000).toFixed(2)}km | AIRBORNE`);
      setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
      setTxt("hud-time", game.weather.getTimeString());
      setTxt("hud-weather", game.weather.weather.toUpperCase());
      setTxt("hud-biome", game.world.getBiomeName(activePlane.gx, activePlane.gz));
      const fltCs = (game.network && game.network.callsign) || (this._cachedFallbackCallsign !== undefined ? this._cachedFallbackCallsign : (this._cachedFallbackCallsign = (localStorage.getItem("kk_callsign") || "DRIVER")));
      setTxt("hud-account-pill", "👤 " + fltCs);
      setCls("hud-cargo-box", "hidden", true);
      const planeHdgDeg = (Math.atan2(Math.sin(activePlane.yaw), -Math.cos(activePlane.yaw)) * 180 / Math.PI + 360) % 360;
      updateWpDock(activePlane.gx, activePlane.gz, planeHdgDeg);
      const fltWarns = [];
      if ((activePlane.fireLevel || 0) > 0.05) fltWarns.push("🔥 ENGINE FIRE! CUT THROTTLE [S] & DIVE TO EXTINGUISH!");
      if ((activePlane.overspeedSec || 0) > 0.25) fltWarns.push("⚠ OVERSPEED — REDUCE THROTTLE! WING FLUTTER!");
      if ((activePlane.glocTimer || 0) > 0) fltWarns.push(`⚫ G-LOC UNCONSCIOUS (${activePlane.glocTimer.toFixed(1)}s) — CONTROLS LOCKED!`);
      else if ((activePlane.pilotGStamina !== undefined ? activePlane.pilotGStamina : 1) < 0.28) fltWarns.push("⚠ G-LOC BLACKOUT — EASE STICK!");
      if (engTemp >= 104) fltWarns.push(`🔥 ENGINE OVERHEAT (${engTemp}°C) — EASE WEP!`);
      if (activePlane.ceilingFlameout) fltWarns.push("🔥 ENGINE FLAMEOUT — DESCEND BELOW SERVICE CEILING!");
      else if (ceilFrac >= 0.92) fltWarns.push(`⚠ APPROACHING SERVICE CEILING (${Math.round(ceilM)}m) — THIN AIR!`);
      if (isStall) fltWarns.push("⚠ STALL WARNING — INCREASE THROTTLE [W] OR PITCH DOWN!");
      if (activePlane.modules) {
        for (const [mk, m] of Object.entries(activePlane.modules)) {
          if (m && m.hp < 65) {
            const extra = (mk === "fuelTank") ? " LEAKING" : "";
            fltWarns.push(`⚠ ${m.label.toUpperCase()}${extra} ${Math.round(m.hp)}%`);
          }
        }
      }
      if (game.aiFortress && game.aiFortress.getVaultPrompt) {
        const vp = game.aiFortress.getVaultPrompt(activePlane.gx, activePlane.gy, activePlane.gz);
        if (vp) fltWarns.unshift(vp.label);
      }
      setTxt("hud-warnings", fltWarns.slice(0, 4).join(" • "));
      this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, activePlane.gx, activePlane.gz);
      this.drawCompassAndRadar(game);
      this.drawShilkaRadar(game);
      return;
    }

    if (activeBoat) {
      const sp = activeBoat.spec;
      const kts = Math.round((activeBoat.speedKmh || 0) / 1.852);
      const hdg = Math.round(((Math.atan2(Math.sin(activeBoat.yaw), -Math.cos(activeBoat.yaw)) * 180 / Math.PI) + 360) % 360);
      const thr = activeBoat.throttleCmd || 0;
      const boatCr = !!(game.boatCruiseOn && !activeBoat.anchored);
      const getTeleLabel = (t, bst) => {
        if (bst && t > 0.4) return "FLANK";
        if (t >= 0.85) return "FULL AHEAD";
        if (t >= 0.60) return "3/4 AHEAD";
        if (t >= 0.35) return "1/2 AHEAD";
        if (t > 0.08)  return "1/4 AHEAD";
        if (t <= -0.50) return "FULL ASTERN";
        if (t < -0.08)  return "HALF ASTERN";
        return "ALL STOP";
      };
      const tele = activeBoat.anchored ? (sp.amphibious ? "CUSHION OFF" : "ANCHORED")
        : (boatCr ? `CRUISE ${Math.round((game.boatCruiseKmh || 0) / 1.852)}K` : getTeleLabel(thr, activeBoat.boostCmd));
      const depthTxt = activeBoat.isBeached ? "BEACHED" : (activeBoat.waterDepth < 3.5 ? `SHOAL ${activeBoat.waterDepth.toFixed(1)}m` : `${Math.round(activeBoat.waterDepth)}m`);
      const loadT = (game.boats.getPayloadKg(activeBoat, game.network ? game.network.remotePlayers : null) / 1000).toFixed(1);
      const maxT = Math.round((sp.maxPayloadKg || 0) / 1000);

      const hpPct = Math.max(0, Math.round(((activeBoat.hp ?? sp.maxHp ?? 200) / Math.max(1, activeBoat.maxHp || sp.maxHp || 200)) * 100));
      const floodPct = Math.round((activeBoat.floodLevel || 0) * 100);
      const ammoTxt = sp.armed ? ` | GUNS: ${activeBoat.gunAmmo ?? 0}` : "";

      setTxt("helm-vessel-name", `⚓ ${sp.name.toUpperCase()}`);
      setTxt("helm-telegraph", activeBoat.sinking ? "SINKING!" : tele);
      setTxt("helm-hp-pct", `${hpPct}%`);
      setStyle("helm-hp-bar", "width", `${Math.max(0, Math.min(100, hpPct))}%`);
      setStyle("helm-hp-bar", "background", hpPct <= 28 ? "#ef4444" : (hpPct <= 58 ? "#f59e0b" : "linear-gradient(90deg, #10b981, #34d399)"));
      setStyle("helm-hp-pct", "color", hpPct <= 28 ? "#ff4d6d" : (hpPct <= 58 ? "#fbbf24" : "#34d399"));

      const bilgeOn = !!activeBoat.bilgePumpOn;
      const firePct = Math.round((activeBoat.fireLevel || 0) * 100);
      const dcCd = Math.max(0, activeBoat.dcRepairCd || 0);
      setHtml("helm-bilge-pill", bilgeOn
        ? (floodPct > 0 ? `💧 PUMPING <small>B</small>` : `💧 BILGE: ON <small>B</small>`)
        : `💧 BILGE: OFF <small>B</small>`);
      setCls("helm-bilge-pill", "on", bilgeOn);
      setCls("helm-bilge-pill", "warn", !bilgeOn && floodPct >= 8);

      setHtml("helm-dc-pill", dcCd > 0.1
        ? `🔧 CD ${Math.ceil(dcCd)}s <small>T</small>`
        : (firePct > 5 ? `🔥 FIRE ${firePct}% <small>T</small>` : `🔧 REPAIR <small>T</small>`));
      setCls("helm-dc-pill", "ready", dcCd <= 0.1 && firePct <= 5 && floodPct < 15);
      setCls("helm-dc-pill", "cd", dcCd > 0.1);
      setCls("helm-dc-pill", "warn", dcCd <= 0.1 && (firePct > 5 || floodPct >= 15 || hpPct <= 40));

      setTxt("helm-flood-pill", `🌊 ${floodPct}%`);
      setCls("helm-flood-pill", "warn", floodPct >= 15);
      setCls("helm-flood-pill", "on", floodPct > 0 && floodPct < 15);

      setTxt("helm-kts", String(kts));
      setTxt("helm-kmh", `${Math.round(activeBoat.speedKmh || 0)} KM/H`);
      setTxt("helm-hdg", `HDG ${String(hdg).padStart(3, "0")}°`);
      setTxt("helm-depth", depthTxt);
      setTxt("helm-payload", maxT > 0 ? `${loadT}/${maxT}t` : "WARSHIP");
      setTxt("helm-lock", maxT > 0 ? (activeBoat.deckLocked ? "LOCKED" : "OPEN") : "N/A");
      setStyle("helm-lock", "color", activeBoat.deckLocked ? "#ffd166" : "#2de08b");
      setTxt("helm-anchor", sp.amphibious ? (activeBoat.anchored ? "DUMPED" : "HOVER") : (activeBoat.anchored ? "DROPPED" : "WEIGHED"));
      setStyle("helm-anchor", "color", activeBoat.anchored ? "#ff9f1c" : "#2de08b");

      // War Thunder Naval Watertight Compartment Paper-Doll Strip!
      const compEl = getEl("helm-compartments");
      if (compEl) {
        const comps = activeBoat.compartments || [];
        const cNames = comps.length >= 5 ? ["BOW", "FWD", "MID", "AFT", "STN"] : (comps.length === 4 ? ["BOW", "FWD", "AFT", "STN"] : ["BOW", "MID", "STN"]);
        const cHtml = comps.map((c, idx) => {
          const fl = Math.round((c.flood || 0) * 100);
          const br = (c.breach || 0) > 0.002;
          const cls = br ? "breach" : (fl >= 12 ? "flood" : "");
          return `<span class="helm-comp-cell ${cls}">${cNames[idx] || ("C" + (idx + 1))}${fl > 0 ? " " + fl + "%" : ""}</span>`;
        }).join("");
        setHtml("helm-compartments", cHtml);
      }
      // Unified Naval Weapon Bar ([1] HE / [2] AP / [3] AA-VT / [4] SEC)
      setCls("helm-weapons-strip", "hidden", !sp.armed);
      if (sp.armed) {
        const shNow = activeBoat.shellType || "HE";
        const wgNow = activeBoat.weaponGroup || "main";
        const hasSec = !!(game.boats && game.boats.getAvailableWeaponGroups && game.boats.getAvailableWeaponGroups(activeBoat).includes("secondary"));
        setCls("helm-shell-he", "active", shNow === "HE" && wgNow !== "secondary");
        setCls("helm-shell-ap", "active", shNow === "AP" && wgNow !== "secondary");
        setCls("helm-shell-vt", "active", shNow === "VT" || wgNow === "aa");
        setCls("helm-shell-sec", "hidden", !hasSec);
        setCls("helm-shell-sec", "active", wgNow === "secondary");
        setHtml("helm-ammo-cnt", `RDS <b>${activeBoat.gunAmmo ?? 0}</b>`);
      }
      // Naval Director Binocular Sight Overlay (RMB)
      const showNavS = !!(game.navalSightOn && sp.armed && !game.ui.activeModal);
      setCls("naval-sight-overlay", "hidden", !showNavS);
      if (showNavS) {
          const lockedNav = game.boats && game.boats.lockedNavalTarget;
          let nearTgt = null, nearD = 4500;
          if (lockedNav) {
            nearTgt = `🔒 ${lockedNav.name}`;
            nearD = lockedNav.dist;
          } else {
            const ebs = game.boats && game.boats.enemyBoats;
            if (ebs) {
              for (const eb of ebs) {
                if (eb.sinking) continue;
                const d = Math.hypot(eb.gx - activeBoat.gx, eb.gz - activeBoat.gz);
                if (d < nearD) { nearD = d; nearTgt = eb.name; }
              }
            }
            const ym = game.oceanCryptids && game.oceanCryptids.yamato;
            if (ym && ym.state !== "dormant") {
              const dY = Math.hypot(ym.gx - activeBoat.gx, ym.gz - activeBoat.gz);
              if (dY < nearD) { nearD = dY; nearTgt = "IJN YAMATO"; }
            }
          }
          setTxt("naval-rng-lbl", nearTgt ? `${nearTgt} • ${Math.round(nearD)}m` : "RNG: OPEN SEA [SHIFT] LOCK");
          const nzLbls = ["2.0×", "4.0×", "8.0×"];
          setTxt("naval-zoom-lbl", `BINOC ${nzLbls[game.navalZoomIdx !== undefined ? game.navalZoomIdx : 1] || "4.0×"} [SCROLL]`);
          const shNames = { HE: "HE-FRAG", AP: "SAP-AP", VT: "HE-VT FLAK" };
          const grpLbls = { main: "MAIN", secondary: "SEC", aa: "AA" };
          const curGrp = activeBoat.weaponGroup || "main";
          setTxt("naval-shell-lbl", `[N] ${grpLbls[curGrp] || "MAIN"} • ${shNames[activeBoat.shellType || "HE"]}`);
          const slewErr = activeBoat.turretAlignErrDeg || 0;
          setTxt("naval-turret-lbl", (activeBoat.gunCd || 0) > 0.05
            ? `RELOAD ${activeBoat.gunCd.toFixed(1)}s`
            : (slewErr > 5 ? `SLEWING ${slewErr}°` : (lockedNav ? "FCS ON TARGET" : "SALVO READY")));
      }

      setTxt("hud-coords", `${(activeBoat.gx / 1000).toFixed(2)}km, ${(activeBoat.gz / 1000).toFixed(2)}km | SEA HELM`);
      setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
      setTxt("hud-time", game.weather.getTimeString());
      setTxt("hud-weather", game.weather.weather.toUpperCase());
      setTxt("hud-biome", game.world.getBiomeName(activeBoat.gx, activeBoat.gz));
      const boatCs = (game.network && game.network.callsign) || (this._cachedFallbackCallsign !== undefined ? this._cachedFallbackCallsign : (this._cachedFallbackCallsign = (localStorage.getItem("kk_callsign") || "DRIVER")));
      setTxt("hud-account-pill", "👤 " + boatCs);
      setCls("hud-cargo-box", "hidden", true);
      const boatHdgDeg = (Math.atan2(Math.sin(activeBoat.yaw), -Math.cos(activeBoat.yaw)) * 180 / Math.PI + 360) % 360;
      updateWpDock(activeBoat.gx, activeBoat.gz, boatHdgDeg);
      const navWarns = [];
      if (activeBoat.sinking || activeBoat.sunk) navWarns.push("🆘 SINKING — [SPACE] ABANDON");
      else {
        if ((activeBoat.fireLevel || 0) > 0.05) navWarns.push(`🔥 FIRE ${Math.round(activeBoat.fireLevel * 100)}% [T]`);
        if (floodPct >= 15) navWarns.push(`🌊 FLOOD ${floodPct}% [B/T]`);
        if (hpPct <= 35) navWarns.push(`⚠ HULL ${hpPct}% [T]`);
        if (!activeBoat.deckLocked && maxT > 0 && (activeBoat.waterDepth || 0) > 5.0) navWarns.push("⚠ RAMP OPEN [U]");
      }
      setTxt("hud-warnings", navWarns.slice(0, 2).join(" • "));
      this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, activeBoat.gx, activeBoat.gz);
      this.drawCompassAndRadar(game);
      this.drawShilkaRadar(game);
      return;
    } else {
      const navSightEl = getEl("naval-sight-overlay");
      if (navSightEl && !navSightEl.classList.contains("hidden")) navSightEl.classList.add("hidden");
    }

    const isHaywire = (game.empGlitchTimer || 0) > 0;
    const isRad = (game.empKind === "radiation");
    if (isHaywire) {
      // ELECTRONICS HAYWIRE — Speedometer, RPM, Gear, Boost, Temp, Fuel & Coords go completely scrambled!
      const glGear = ["E", "?", "9", "X", "R", "0", "#"][Math.floor(Math.random() * 7)];
      setTxt("hud-speed", Math.random() < 0.25 ? "ERR" : String(Math.floor(Math.random() * 999)));
      setTxt("hud-gear", glGear);
      setTxt("hud-rpm", Math.floor(Math.random() * 14999) + " RPM");
      setTxt("hud-boost", (Math.random() * 88 - 10).toFixed(1) + " PSI");
      setTxt("hud-drivemode", isRad ? "RAD-EMP" : "STATIC");
      setTxt("hud-temp", Math.floor(Math.random() * 499) + "°C");
      setTxt("hud-egt", Math.floor(Math.random() * 1999) + "°C");
      setTxt("hud-fuel", Math.floor(Math.random() * 199) + "%");
      setTxt("hud-engine-hp", Math.random() < 0.4 ? "ERR" : (Math.floor(Math.random() * 100) + "%"));
      setStyle("hud-rpm-bar", "width", Math.floor(Math.random() * 100) + "%");
      setStyle("hud-rpm-bar", "background", isRad ? "#00e5ff" : "#ff3b5c");
      setTxt("hud-coords", `???.??km, ???.??km | SIGNAL LOST`);
    } else {
      setTxt("hud-speed", Math.round(v.speedKmh));
      setTxt("hud-gear", v.gear === -1 ? "R" : (v.gear === 0 ? "N" : String(v.gear)));
      setTxt("hud-rpm", Math.round(v.rpm) + " RPM");
      setTxt("hud-boost", v.boostPsi.toFixed(1) + " PSI");
      setTxt("hud-drivemode", v.driveMode + (v.rearLock ? " +RLOCK" : "") + (v.frontLock ? " +FLOCK" : "") + (game.carCruiseOn ? ` • CC ${Math.round(game.carCruiseKmh)}` : ""));
      const rpmPct = Math.min(100, (v.rpm / eng.redlineRpm) * 100);
      setStyle("hud-rpm-bar", "width", rpmPct.toFixed(1) + "%");
      setStyle("hud-rpm-bar", "background", rpmPct > 86 ? "#ef476f" : "#00e5ff");
      // v16.7 CPM2 Analog RPM Needle (-135° -> +125°), Fuel Needle (-65° -> +65°), CEL & Odometer!
      const rpmNorm10 = Math.max(0, Math.min(1.0, (v.rpm || 0) / Math.max(7000, eng.redlineRpm * 1.15)));
      const deg = -135 + rpmNorm10 * 260;
      setAttr("hud-rpm-needle", "transform", `rotate(${deg.toFixed(1)} 110 108)`);
      const fFrac = Math.max(0, Math.min(1, (vs.fuel || 0) / Math.max(1, spec.fuelCapacity || 60)));
      setAttr("hud-fuel-needle", "transform", `rotate(${(-65 + fFrac * 130).toFixed(1)} 110 194)`);
      const celOn = (engOverall < 68 || v.coolantTemp > 110 || v.hydrolocked);
      setAttr("hud-cel-icon", "opacity", celOn ? "1.0" : "0.18");
      const odoKm = (((vs.odometerM || 0) / 1000) || (game.stats ? game.stats.distanceKm : 0)).toFixed(1).padStart(6, "0");
      setTxt("hud-odo", odoKm);

      // Special Sports Car 2D HUD Speedometer (NSX, GT-R, GR GT, ToroFerro V10/V12, Porsche, WRX, Evo)
      const vidNow = vs.vehicleId;
      const isSportsHud = (vidNow === "nsx_typer" || vidNow === "gtr_r35" || vidNow === "gr_gt" || vidNow === "adder_vx" || vidNow === "toroferro_v10" || vidNow === "toroferro_v12" || vidNow === "porsche_dakar" || vidNow === "wrx" || vidNow === "evo");
      setCls("hud-dash", "sport-cluster", isSportsHud);
      setCls("hud-sport-cluster", "hidden", !isSportsHud);
      setCls("hud-std-cluster", "hidden", isSportsHud);
      if (isSportsHud) {
        const spRpmNorm = Math.max(0, Math.min(1, (v.rpm || 0) / Math.max(6200, eng.redlineRpm || 8500)));
        const arcOff = Math.max(0, 302 * (1 - spRpmNorm));
        setAttr("sport-rpm-arc", "stroke-dashoffset", arcOff.toFixed(1));
        setTxt("sport-speed", Math.round(v.speedKmh));
        setTxt("sport-gear", v.gear === -1 ? "R" : (v.gear === 0 ? "N" : String(v.gear)));
        setTxt("sport-odo", odoKm);
        const tagTxt = vidNow === "nsx_typer" ? ((v.rpm || 0) > 5800 ? "⚡ VTEC ENGAGED" : "TYPE-R NA1")
          : (vidNow === "adder_vx" ? "VX-1 V10"
            : ((vidNow === "toroferro_v10" || vidNow === "toroferro_v12") ? "CORSA" : "SPORT GT"));
        setTxt("sport-tag", tagTxt);
        const boostPct = Math.max(0, Math.min(100, ((v.boostPsi || 0) / 24) * 100));
        setStyle("sport-boost-bar", "width", boostPct.toFixed(1) + "%");
        const ledWrap = getEl("sport-shift-leds");
        if (ledWrap && ledWrap.children) {
          const redFlash = spRpmNorm > 0.93 && (Math.floor(performance.now() / 85) % 2 === 0);
          for (let li = 0; li < ledWrap.children.length; li++) {
            const led = ledWrap.children[li];
            const on = redFlash || spRpmNorm >= (0.48 + li * 0.052);
            const c = !on ? "rgba(255,255,255,0.10)" : (li >= 7 ? "#ff1744" : (li >= 4 ? "#ffd166" : "#00f0ff"));
            if (led._lastBg !== c) {
              led._lastBg = c;
              led.style.background = c;
              led.style.boxShadow = on ? `0 0 8px ${c}` : "none";
            }
          }
        }
      }
      setTxt("hud-temp", Math.round(v.coolantTemp) + "°C");
      setStyle("hud-temp", "color", v.coolantTemp > 112 ? "#ff4d6d" : "#dce6f2");
      setTxt("hud-egt", Math.round(v.egtTemp) + "°C");
      setStyle("hud-egt", "color", v.egtTemp > 890 ? "#ff4d6d" : "#ffb703");
      setTxt("hud-fuel", `${Math.round((vs.fuel / spec.fuelCapacity) * 100)}%`);
      setTxt("hud-engine-hp", `${Math.round(engOverall)}%`);
      setTxt("hud-coords", `${(v.pos.x / 1000).toFixed(2)}km, ${(v.pos.z / 1000).toFixed(2)}km | Dirt ${Math.round(Math.max(vs.dirtLevel || 0, vs.snowLevel || 0) * 100)}%`);
    }
    setTxt("hud-cash", "$" + Math.floor(game.money).toLocaleString());
    setTxt("hud-time", game.weather.getTimeString());
    setTxt("hud-weather", game.weather.weather.toUpperCase());
    setTxt("hud-biome", game.world.getBiomeName(v.pos.x, v.pos.z));
    setTxt("hud-account-pill", "👤 " + ((game.network && game.network.callsign) || localStorage.getItem("kk_callsign") || "DRIVER"));

    const totalCargo = v.cargoCount + (game.trailer ? game.trailer.cargoCount : 0);
    if (totalCargo > 0 || game.activeContract || game.trailer) {
      setCls("hud-cargo-box", "hidden", false);
      const ac = game.activeContract;
      const needPickup = !!(ac && !ac.pickedUp);
      const targetTown = ac ? (needPickup ? (KK.TOWNS[ac.fromTown] || KK.TOWNS[0]) : (ac.toBar ? { name: "Captain Slow's Pub", x: KK.CAPTAIN_SLOW_BAR.dockX, z: KK.CAPTAIN_SLOW_BAR.dockZ } : KK.TOWNS[ac.toTown])) : null;
      const distTxt = targetTown ? `${(Math.hypot(targetTown.x - v.pos.x, targetTown.z - v.pos.z) / 1000).toFixed(2)} km` : (game.trailer ? `Trailer: ${game.trailer.hitched ? "HITCHED [1]" : "UNHITCHED [1]"}` : "--");
      const trTag = game.trailer ? ` + Tr:${game.trailer.cargoCount}` : "";
      setTxt("hud-cargo-info", needPickup ? `Awaiting Pickup at Origin Dock [F]` : `Load: ${v.cargoCount}${trTag} | ${v.cargoStrapped ? "STRAPPED" : "UNSTRAPPED!"} | Intact: ${v.cargoIntegrity.toFixed(0)}%`);
      setTxt("hud-cargo-dest", targetTown ? `${needPickup ? "PICKUP" : "To"} ${targetTown.name} (${distTxt})` : "Free Cargo Haul");
      const gp = Math.min(100, (v.peakGForce / 4.0) * 100);
      setStyle("hud-gforce-bar", "width", gp.toFixed(1) + "%");
      setStyle("hud-gforce-bar", "background", gp > 55 ? "#ff3b5c" : "#ffd166");
    } else {
      setCls("hud-cargo-box", "hidden", true);
    }

    const focusGx = game.onFoot && game.playerFoot ? game.playerFoot.x : v.pos.x;
    const focusGz = game.onFoot && game.playerFoot ? game.playerFoot.z : v.pos.z;
    let groundHdgDeg = 0;
    if (game.onFoot && game.playerFoot) {
      groundHdgDeg = (Math.atan2(Math.sin(game.playerFoot.yaw), -Math.cos(game.playerFoot.yaw)) * 180 / Math.PI + 360) % 360;
    } else if (v && v.quat) {
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(v.quat);
      groundHdgDeg = (Math.atan2(fwd.x, -fwd.z) * 180 / Math.PI + 360) % 360;
    }
    updateWpDock(focusGx, focusGz, groundHdgDeg);
    this._updateSharedHudSystems(game, getEl, setTxt, setHtml, setCls, focusGx, focusGz);
    this.drawCompassAndRadar(game);

    setCls("cryptid-alert", "hidden", true);

    // Live Multi-Step Timed Repair / Tire-Swap Progress Bar!
    const tw = game.timedWork;
    if (tw) {
      const pct = Math.min(100, Math.round((tw.elapsed / tw.totalDur) * 100));
      const curStep = tw.steps[tw.stepIdx] || tw.steps[tw.steps.length - 1];
      setHtml("work-progress-box", `<div class="work-title">${tw.title} (${pct}%)</div>
        <div class="work-step">Step ${tw.stepIdx + 1}/${tw.steps.length}: ${curStep.label}</div>
        <div class="work-bar-bg"><div class="work-bar-fill" style="width:${pct}%"></div></div>
        <div class="small muted" style="margin-top:3px;">Press [ESC] to cancel</div>`);
      setCls("work-progress-box", "hidden", false);
    } else {
      setCls("work-progress-box", "hidden", true);
    }

    // 3D X-ray lives directly on the vehicle rig — keep 2D box hidden without short-circuiting below!
    setCls("xray-hud-panel", "hidden", true);

    // v14.0B: TOP RED STRIP (#hud-warnings) SHOWS STRICTLY BROKEN / CRITICAL CAR FAULTS ONLY (hidden when on foot!)
    this.drawShilkaRadar(game);
    const warns = [];
    if (!game.onFoot) {
      if (vs.blownTires && vs.blownTires.some(Boolean)) warns.push("FLAT TIRE");
      if (vs.burnedOut) warns.push("BURNED OUT");
      else if (v.hydrolocked) warns.push("HYDROLOCKED");
      else if (engOverall < 18) warns.push("ENGINE DEAD");
      else if (v.coolantTemp > 118) warns.push("OVERHEAT");
      if ((vs.fuel / spec.fuelCapacity) < 0.10) warns.push("LOW FUEL");
    }

    // DEDICATED BOTTOM-RIGHT MILITARY / TANK INTERFACE (inside #hud-dash) & STANDALONE ON-FOOT PANEL (#hud-foot-panel)
    const vid = vs.vehicleId;
    const isFootGun = !!(game.onFoot && !game.ridingWithPeerId);
    const isMil = !game.onFoot && (vid === "t72" || vid === "harimau" || vid === "spg_koalitsiya" || vid === "tos1a" || !!(game.vehicle && game.vehicle.spec && (game.vehicle.spec.isSchreckensfurst || game.vehicle.spec.isTonkMuseum || game.vehicle.spec.isAaVehicle)) || vid === "bm21" || vid === "shilka" || (vid === "btr80" && !!vs.upgrades.btrTurret));
    setCls("hud-military-panel", "hidden", !isMil);
    if (isFootGun && !game.photoMode) {
      const para = game.playerParachute;
      if (para && para.active) {
        const gH = Math.max(KK.SEA_LEVEL || -32, game.world.getTerrainInfo(game.playerFoot.x, game.playerFoot.z, false).height);
        const aglM = Math.max(0, Math.round(game.playerFoot.y - gH));
        const pct = Math.min(100, Math.round((aglM / 250) * 100));
        setCls("hud-foot-panel", "hidden", false);
        setHtml("hud-foot-panel", `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#ff9f1c;">🪂 ${para.deployed ? "PARACHUTE DESCENT" : "FREEFALL — CHUTE DEPLOYING"}</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${pct}%;background:#38bdf8;"></div><span>AGL ${aglM}m</span></div>
          </div>
          <div class="mil-sub">[WASD] Steer • [Space] ${para.deployed ? "Fast-Fall" : "Open Chute"}</div>`);
      } else {
        const wid = game.equippedWeaponId;
        const wDef = wid && KK.WEAPONS ? KK.WEAPONS[wid] : null;
        const wSt = wid && game.ownedWeapons ? game.ownedWeapons[wid] : null;
        const flChip = game.flashlightOn ? ` • <b style="color:#ffd166;">🔦 LIGHT ON [L]</b>` : "";
        if (wDef && wSt) {
          const rRem = game._gunReloadTimer || 0, rTot = game._gunReloadTotal || wDef.reloadTime || 2.0;
          const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : Math.round((wSt.mag / Math.max(1, wDef.magSize)) * 100);
          setCls("hud-foot-panel", "hidden", false);
          setHtml("hud-foot-panel", `
            <div class="mil-row-top">
              <span class="mil-title" style="color:${game.footAiming ? "#00f5ff" : "#ffd166"};">🔫 ${wDef.name.split(" ")[0].toUpperCase()}${game.footAiming ? " [AIMING]" : ""}</span>
              <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "RELOAD " + rRem.toFixed(1) + "s" : (wSt.mag + " / " + wSt.reserve)}</span></div>
            </div>
            <div class="mil-sub">[LMB] Fire • [RMB] Aim • [R] Reload • [E] Pack${flChip}</div>`);
        } else if (game.flashlightOn) {
          setCls("hud-foot-panel", "hidden", false);
          setHtml("hud-foot-panel", `
            <div class="mil-row-top">
              <span class="mil-title" style="color:#ffd166;">🔦 TACTICAL FLASHLIGHT</span>
              <span class="mil-chip active">ON</span>
            </div>
            <div class="mil-sub">[L] Toggle Beam • [E] Field Inventory</div>`);
        } else {
          setCls("hud-foot-panel", "hidden", true);
        }
      }
    } else {
      setCls("hud-foot-panel", "hidden", true);
    }
    if (isMil) {
      let htmlM = "";
      const thMode = game.thermalMode || 0;
      const slewErr = Math.round(game.turretSlewErrorDeg || 0);
      const lockPill = game.turretFrozen ? `<span class="mil-chip warn">🔒 LOCKED</span>` : (slewErr > 2 ? `<span class="mil-chip warn">↻ ${slewErr}°</span>` : `<span class="mil-chip active">⌖ ALIGNED</span>`);

      if (game.vehicle && game.vehicle.spec && game.vehicle.spec.isSchreckensfurst) {
        const isEisenHud = (vid === "pzkpfw_140_2");
        const isMausHud = (vid === "pzkpfw_maus_m");
        const curSh = vs.p140ShellType || "ap140";
        const shells = [
          [1, "ap140",    "APFSDS",   vs.p140ApAmmo || 0],
          [2, "hesh140",  "HESH",     vs.p140HeshAmmo || 0],
          [3, "therm140", "THERM",    vs.p140ThermAmmo || 0],
          [4, "rlg140",   "RLG-140K", vs.p140RlgAmmo || 0]
        ];
        if (isEisenHud) shells.push([5, "siege122", "122mm×6", vs.p140SiegeRockets || 0]);
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || (isEisenHud ? 4.4 : 4.8);
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const thLbl = ["DAY", "TRI-FLIR", "RED NVD"][thMode];
        const apsMax = game._getApsMaxCharges ? game._getApsMaxCharges(vid) : 16;
        const apsLeft = game._getApsCharges ? game._getApsCharges(vs) : (vs.apsCharges !== undefined ? vs.apsCharges : apsMax);
        const apsCol = (game.apsFlashTimer > 0) ? "#ffffff" : (apsLeft > Math.ceil(apsMax * 0.25) ? "#00f5ff" : (apsLeft > 0 ? "#ffb703" : "#ef4444"));
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#ff5c77;">${vid === "pzkpfw_tiger_m" ? "88mm KwK 36/M ETC" : (vid === "pzkpfw_kingtiger_m" ? "88mm KwK 43/M L/71" : (isMausHud ? "128mm KwK 44/M ETC" : (isEisenHud ? "TWIN Rh-140/56 ETC" : "Rh-140/56 ETC")))}</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "RAM " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([n, id, nm, cnt]) => `<span class="mil-chip clickable ${curSh === id ? "active" : ""}" onclick="window.__GAME__ && window.__GAME__.selectTankShellSlot(${n})">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">[R] Switch • ${(isMausHud || vid === "pzkpfw_tiger_m" || vid === "pzkpfw_kingtiger_m") ? "30mm RWS" : (isEisenHud ? "30mm CIWS" : "40mm")}: <b>${vs.p140AutoAmmo || 0}</b> • AUTO-APS [G]: <b style="color:${apsCol};">${apsLeft}/${apsMax}</b> • <b>${thLbl}</b></div>`;
      } else if (vid === "t72") {
        const curSh = vs.t72ShellType || "ap";
        const shells = [[1, "ap", "APFSDS", vs.t72ApAmmo || 0], [2, "he", "HE-FRAG", vs.t72HeAmmo || 0]];
        if (vs.upgrades.t72SeismicFcs) shells.push([3, "therm", "3BK-THERM", vs.t72ThermAmmo || 0]);
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || 6.5;
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        const snOn = !!(vs.upgrades.t72Snorkel && !(vs.stowedUpgrades && vs.stowedUpgrades.t72Snorkel));
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title">2A46M 125mm</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "LOAD " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([n, id, nm, cnt]) => `<span class="mil-chip clickable ${curSh === id ? "active" : ""}" onclick="window.__GAME__ && window.__GAME__.selectTankShellSlot(${n})">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">[R] Shell • 14.5mm: <b>${vs.t72CoaxAmmo || 0}</b> • Smoke [G]: <b>${vs.t72SmokeCharges || 0}</b> • ${thLbl}${vs.upgrades.t72Snorkel ? ` • Snorkel [6]: <b>${snOn ? "UP" : "STOWED"}</b>` : ""}</div>`;
      } else if (vid === "harimau") {
        const curSh = vs.t72ShellType || "ap";
        const shells = [[1, "ap", "APFSDS", vs.t72ApAmmo || 0], [2, "he", "HE-FRAG", vs.t72HeAmmo || 0]];
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || 5.0;
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#fbbf24;">CT-CV 105mm HP</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "LOAD " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([n, id, nm, cnt]) => `<span class="mil-chip clickable ${curSh === id ? "active" : ""}" onclick="window.__GAME__ && window.__GAME__.selectTankShellSlot(${n})">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">[R] Shell • Coax MG: <b>${vs.t72CoaxAmmo || 0}</b> • Smoke [G]: <b>${vs.t72SmokeCharges || 0}</b> • ${thLbl}</div>`;
      } else if (vid === "shilka" || (game.vehicle && game.vehicle.spec && game.vehicle.spec.isAaVehicle)) {
        const cAA = KK.getVehicleCaps ? KK.getVehicleCaps(vid) : null;
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        const chips = [];
        const samModeActive = !!(cAA && cAA.hasSamLauncher && (!cAA.hasAaCannon || game.aaWeaponMode === "sam"));
        if (cAA && cAA.hasAaCannon) {
          chips.push(`<span class="mil-chip ${!samModeActive ? "active" : ""}">${cAA.aaGunLabel || "AA"} <b>${vs.shilkaAmmo || 0}/${cAA.aaCannonAmmoMax || 800}</b></span>`);
        }
        if (cAA && cAA.hasSamLauncher) {
          const sMax = cAA.samAmmoMax || 4;
          const sCnt = (vs.shilkaSamAmmo !== undefined) ? vs.shilkaSamAmmo : sMax;
          chips.push(`<span class="mil-chip ${samModeActive ? "active" : ""}">🚀 ${cAA.samName || "SAM"} <b>${sCnt}/${sMax}</b></span>`);
        }
        if (cAA && cAA.hasAaRadar) {
          chips.push(`<span class="mil-chip ${game.shilkaRadarOn ? "active" : ""}">RADAR ${game.shilkaRadarOn ? "ON" : "OFF"}</span>`);
        }
        if (cAA && cAA.hasCiwsDefense) {
          chips.push(`<span class="mil-chip ${game.shilkaRadarOn ? "active" : ""}">🛡️ CIWS</span>`);
        }
        chips.push(`<span class="mil-chip">${thLbl}</span>`);
        const hints = [];
        if (cAA && cAA.hasAaCannon && cAA.hasSamLauncher) hints.push("[LMB] Fire • [R] Swap Gun/SAM");
        else if (cAA && cAA.hasSamLauncher) hints.push("[LMB] Launch SAM");
        else hints.push("[LMB] Fire AA");
        if (cAA && (cAA.hasAaRadar || cAA.hasOpticalLock)) hints.push("[Shift] Lock Air");
        if (cAA && cAA.hasAaRadar) hints.push("[G] Radar");
        htmlM = `
          <div class="mil-row-top"><span class="mil-title" style="color:#38bdf8;">${(cAA && cAA.aaLabel) || "ANTI-AIR SYSTEM"}</span>${lockPill}</div>
          <div class="mil-chips">${chips.join("")}</div>
          <div class="mil-sub">${hints.join(" • ")}</div>`;
      } else if (game.vehicle && game.vehicle.spec && game.vehicle.spec.isTonkMuseum) {
        const tmSp = game.vehicle.spec;
        if (vs.t72ApAmmo === undefined) { vs.t72ApAmmo = 28; vs.t72HeAmmo = 22; vs.t72CoaxAmmo = 450; vs.t72SmokeCharges = 6; }
        if (vs.t72SmokeCharges === undefined) vs.t72SmokeCharges = 6;
        const curSh = vs.t72ShellType || "ap";
        const shells = [
          [1, "ap", tmSp.ammoLabelAP || "AP", vs.t72ApAmmo || 0],
          [2, "he", tmSp.ammoLabelHE || "HE", vs.t72HeAmmo || 0]
        ];
        const rRem = game.t72ReloadTimer || 0, rTot = game.t72ReloadTotal || tmSp.reloadSec || 6.5;
        const rPct = rRem > 0 ? Math.max(0, Math.min(100, (1 - rRem / rTot) * 100)) : 100;
        const optLbl = !tmSp.nvdMode ? "WW2 OPTIC" : (tmSp.nvdMode === "green_ir" ? (thMode === 2 ? "IR-GREEN" : "DAY") : ["DAY", "THERMAL", "GREEN NVD"][thMode]);
        htmlM = `
          <div class="mil-row-top">
            <span class="mil-title" style="color:#d4b475;">${tmSp.gunName || "MAIN GUN"}</span>
            <div class="mil-bar-wrap"><div class="mil-bar-fill" style="width:${rPct.toFixed(0)}%;background:${rRem > 0 ? "#ffb703" : "#2de08b"};"></div><span>${rRem > 0 ? "LOAD " + rRem.toFixed(1) + "s" : "READY"}</span></div>
            ${lockPill}
          </div>
          <div class="mil-chips">${shells.map(([n, id, nm, cnt]) => `<span class="mil-chip clickable ${curSh === id ? "active" : ""}" onclick="window.__GAME__ && window.__GAME__.selectTankShellSlot(${n})">${nm} <b>${cnt}</b></span>`).join("")}</div>
          <div class="mil-sub">[R] Shell • Coax ${tmSp.coaxCaliberMm || 7.62}mm: <b>${vs.t72CoaxAmmo || 0}</b> • Smoke [G]: <b>${vs.t72SmokeCharges || 0}</b> • <b>${optLbl}</b></div>`;
      } else if (vid === "spg_koalitsiya") {
        const ind = game.indirectFire;
        const deployed = !!(ind && ind.spgDeployed);
        const sType = (ind && ind.spgShellType) ? ind.spgShellType.toUpperCase() : "HE-FRAG";
        const sCnt = (typeof vs.spgShells === "number") ? vs.spgShells : 32;
        htmlM = `
          <div class="mil-row-top"><span class="mil-title" style="color:#f59e0b;">2S35 KOALITSIYA-SV 152mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">152mm <b>${sCnt}/32</b></span><span class="mil-chip">${sType} [R]</span><span class="mil-chip ${deployed ? "active" : ""}">${deployed ? "SPADES LOCKED" : "MOBILE"} [V]</span></div>
          <div class="mil-sub">[V] Deploy Spades • [R] Shell Type • [LMB] Fire 152mm</div>`;
      } else if (vid === "tos1a") {
        const fm = vs.bm21FireMode === "salvo" ? "8-ROCKET SALVO" : "SINGLE SHOT";
        htmlM = `
          <div class="mil-row-top"><span class="mil-title" style="color:#ff6a1a;">TOS-1A SOLNTSEPYOK 220mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">THERMOBARIC <b>${vs.bm21Rockets || 0}/24</b></span><span class="mil-chip">${fm} [R]</span></div>
          <div class="mil-sub">[R] Toggle Salvo • [LMB] Launch 220mm Thermobaric</div>`;
      } else if (vid === "bm21") {
        const fm = vs.bm21FireMode === "salvo" ? "10-ROCKET SALVO" : "SINGLE SHOT";
        htmlM = `
          <div class="mil-row-top"><span class="mil-title">BM-21 GRAD 122mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">ROCKETS <b>${vs.bm21Rockets || 0}/40</b></span><span class="mil-chip">${fm}</span></div>`;
      } else {
        const thLbl = ["DAY", "FLIR", "NVG"][thMode];
        htmlM = `
          <div class="mil-row-top"><span class="mil-title">BTR-80 KPVT 14.5mm</span>${lockPill}</div>
          <div class="mil-chips"><span class="mil-chip active">14.5mm <b>${vs.btrAmmo || 0}/120</b></span><span class="mil-chip">${thLbl}</span></div>`;
      }
      setHtml("hud-military-panel", htmlM);
    }
    if (game.aiFortress && game.aiFortress.getVaultPrompt) {
      const gxP = game.onFoot ? game.playerFoot.x : game.vehicle.pos.x;
      const gyP = game.onFoot ? game.playerFoot.y : game.vehicle.pos.y;
      const gzP = game.onFoot ? game.playerFoot.z : game.vehicle.pos.z;
      const vpG = game.aiFortress.getVaultPrompt(gxP, gyP, gzP);
      if (vpG) warns.unshift(vpG.label);
    }
    if (game.vostokFob && game.vostokFob.getInteractPrompt) {
      const gxV = game.onFoot ? game.playerFoot.x : game.vehicle.pos.x;
      const gyV = game.onFoot ? game.playerFoot.y : game.vehicle.pos.y;
      const gzV = game.onFoot ? game.playerFoot.z : game.vehicle.pos.z;
      const vfP = game.vostokFob.getInteractPrompt(gxV, gyV, gzV);
      if (vfP) warns.unshift(vfP.label);
    }
    setTxt("hud-warnings", warns.join("  •  "));

    // v19.8 OBLAST PURSUIT WANTED STARS & RADIO HUD!
    const wStars = game.wantedStars || 0;
    setCls("hud-wanted", "hidden", wStars <= 0 || !!game.photoMode);
    if (wStars > 0) {
      const blink = Math.floor(performance.now() / 320) % 2 === 0;
      const col = blink ? "#ff3b5c" : "#38bdf8";
      const cooling = (game.wantedDecayTimer || 0) > 0 && (game.wantedDecayTimer || 0) < 28;
      let starsHtml = "";
      for (let i = 1; i <= 5; i++) {
        starsHtml += `<span style="font-size:15px;color:${i <= wStars ? col : "rgba(255,255,255,0.18)"};text-shadow:${i <= wStars ? "0 0 8px " + col : "none"};">★</span>`;
      }
      const bustedPct = Math.round(((game.bustedTimer || 0) / 3.5) * 100);
      const statusTxt = bustedPct > 5
        ? `<span style="color:#ff3b5c;font-weight:800;">ARREST ${bustedPct}%</span>`
        : (cooling ? `<span style="color:#ffd166;">${Math.ceil(game.wantedDecayTimer)}s</span>` : ``);
      setHtml("hud-wanted", `<div style="letter-spacing:2px;">${starsHtml}</div><div class="small">${statusTxt}</div>`);
    }
    const pHp = Math.max(0, Math.min(100, Math.round(game.playerHp !== undefined ? game.playerHp : 100)));
    const pApMax = Math.max(100, Math.round(game.playerArmorMax || 100));
    const pAp = Math.max(0, Math.min(pApMax, Math.round(game.playerArmor || 0)));
    const pApPct = Math.round((pAp / pApMax) * 100);
    const armDef = (game.playerArmorTier && KK.BODY_ARMORS && KK.BODY_ARMORS[game.playerArmorTier]) ? KK.BODY_ARMORS[game.playerArmorTier] : null;
    const armCol = (armDef && pAp > 0) ? armDef.color : "#38bdf8";
    const armLbl = (armDef && pAp > 0) ? armDef.short : "AP";
    const showVitals = !game.photoMode && (game.onFoot || pHp < 100 || pAp > 0 || wStars > 0 || (game.activeHeist && game.activeHeist.active));
    setCls("hud-vitals", "hidden", !showVitals);
    if (showVitals) {
      const heistBadge = (game.activeHeist && game.activeHeist.active)
        ? `<span style="color:#ffd166;font-weight:800;">💰 HOLDUP ${Math.ceil(game.activeHeist.timer)}s</span>`
        : "";
      setHtml("hud-vitals", `
        <span style="color:#2de08b;">HP <b>${pHp}</b></span>
        <div style="width:58px;height:6px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;"><div style="width:${pHp}%;height:100%;background:${pHp < 30 ? "#ff3b5c" : "#2de08b"};"></div></div>
        <span style="color:${armCol};">${armLbl} <b>${pAp}</b></span>
        <div style="width:52px;height:6px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;"><div style="width:${pApPct}%;height:100%;background:${armCol};"></div></div>
        ${heistBadge}`);
    }
    const rIdx = game.radioStation || 0;
    const rNames = ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];
    setCls("hud-radio", "hidden", rIdx <= 0 || !!game.photoMode);
    if (rIdx > 0) {
      const symSub = (rIdx === 4 && game.audio && game.audio.currentSymphonyTrack) ? ` — <span style="color:#a5f3fc;">${game.audio.currentSymphonyTrack}</span>` : "";
      setHtml("hud-radio", `<span style="cursor:pointer;" onclick="window.__GAME__.cycleRadioStation()">${rNames[rIdx] || "RADIO"}${symSub} <b style="color:#ffd166;">[.]</b></span>`);
    }
  },

  // LIVE 360° ZSU-23-4 "SHILKA" 1RL33 MOVING-TARGET CRYPTID & TORNADO RADAR SCOPE (1,200m range!)
  drawShilkaRadar(game) {
    const wrap = this._getEl("shilka-radar-wrap");
    const cv = this._getEl("shilka-radar-canvas");
    if (!wrap || !cv) return;

    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const isWarplane = !!(ap && ap.spec && ap.spec.military && !game.photoMode);
    const isWarship = !!(!game.photoMode && !game.onFoot && !ap && ab && ab.spec && ab.spec.armed);
    const isShilka = (!game.photoMode && !game.onFoot && !game.ridingWithPeerId && !ap && !ab &&
                      game.vehicle && game.vehicle.vState.vehicleId === "shilka" && !!game.shilkaRadarOn);
    const show = isWarplane || isWarship || isShilka;

    if (this._hudLastVal["shilka-radar-wrap:c:hidden"] !== !show) {
      this._hudLastVal["shilka-radar-wrap:c:hidden"] = !show;
      wrap.classList.toggle("hidden", !show);
    }
    if (!show) return;
    const wantBottom = isWarplane ? "292px" : (isWarship ? "310px" : "320px");
    if (this._hudLastVal["shilka-radar-wrap:b"] !== wantBottom) {
      this._hudLastVal["shilka-radar-wrap:b"] = wantBottom;
      wrap.style.bottom = wantBottom;
    }

    this._ppiTick = ((this._ppiTick || 0) + 1) & 1;
    if (this._ppiTick !== 0) return;
    const ctx = this._shilkaCtx || (this._shilkaCtx = cv.getContext("2d"));
    const W = cv.width, H = cv.height, cx = W * 0.5, cy = H * 0.5, R = W * 0.44;
    const rangeM = isWarplane ? (ap.spec.radarRange || 4800)
      : (isWarship ? ((game.boats && game.boats.getNavalRadarRange) ? game.boats.getNavalRadarRange(ab) : 4500) : 1200);
    const blindspots = isWarplane ? (ap.spec.radarBlindspots || []) : [];
    const radarLabel = isWarplane ? (ap.spec.radarName || "AESA")
      : (isWarship ? (ab.id === "sovetsky_soyuz" ? "REDUT-K" : (ab.id === "marat" ? "KDP-6" : (ab.id === "liberty" ? "SG RADAR" : "MR-123 CIWS"))) : "1RL33 RPK-2");

    // Dark phosphor CRT background
    ctx.fillStyle = "#04130a";
    ctx.fillRect(0, 0, W, H);

    // v21.1 BROWN RADAR BLINDSPOT SECTORS (0° = straight up / aircraft nose, clockwise!)
    if (blindspots.length > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(128, 72, 28, 0.52)";
      ctx.strokeStyle = "rgba(184, 108, 44, 0.85)";
      ctx.lineWidth = 1.2;
      for (let bi = 0; bi < blindspots.length; bi++) {
        const aDeg = blindspots[bi][0], bDeg = blindspots[bi][1];
        const aRad = (aDeg - 90) * Math.PI / 180;
        const bRad = (bDeg - 90) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, aRad, bRad, false);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Concentric range rings & crosshairs
    ctx.strokeStyle = "rgba(45, 224, 139, 0.28)";
    ctx.lineWidth = 1;
    for (const frac of [0.33, 0.66, 1.0]) {
      ctx.beginPath(); ctx.arc(cx, cy, R * frac, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy);
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R);
    ctx.stroke();

    // Rotating phosphor radar sweep cone
    const sweepAng = (performance.now() * (isWarplane ? 0.0046 : 0.0038)) % (Math.PI * 2);
    ctx.fillStyle = "rgba(45, 224, 139, 0.18)";
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, sweepAng - 0.52, sweepAng);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#45ff9a"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAng) * R, cy + Math.sin(sweepAng) * R); ctx.stroke();

    // Own-ship triangle in center pointing UP
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5); ctx.lineTo(cx - 3.5, cy + 4); ctx.lineTo(cx + 3.5, cy + 4);
    ctx.closePath(); ctx.fill();

    const px = isWarplane ? ap.gx : (isWarship ? ab.gx : game.vehicle.pos.x);
    const pz = isWarplane ? ap.gz : (isWarship ? ab.gz : game.vehicle.pos.z);
    let headAng = 0;
    if (isWarship) {
      headAng = ab.yaw || 0;
    } else {
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(isWarplane ? ap.quat : game.vehicle.quat);
      headAng = Math.atan2(fwd.x, fwd.z);
    }
    let hits = 0;

    const plotBlip = (tx, tz, lbl, col, shape = "dot", isLocked = false) => {
      const dx = tx - px, dz = tz - pz;
      const dist = Math.hypot(dx, dz);
      if (dist > rangeM) return;
      const worldAng = Math.atan2(dx, dz);
      const cwRad = headAng - worldAng;
      const relDeg = ((cwRad * 180 / Math.PI) % 360 + 360) % 360;
      if (isWarplane && game.planes && game.planes.isBearingInBlindspot(relDeg, blindspots)) return;

      hits++;
      const rr = (dist / rangeM) * R;
      const bx = cx + Math.sin(cwRad) * rr;
      const by = cy - Math.cos(cwRad) * rr;

      ctx.fillStyle = col;
      if (shape === "air") {
        ctx.beginPath();
        ctx.moveTo(bx, by - 4.8); ctx.lineTo(bx - 4.2, by + 3.8); ctx.lineTo(bx + 4.2, by + 3.8);
        ctx.closePath(); ctx.fill();
      } else if (shape === "gnd") {
        ctx.fillRect(bx - 3.3, by - 3.3, 6.6, 6.6);
      } else if (shape === "kaiju") {
        ctx.beginPath();
        ctx.moveTo(bx, by - 5.5); ctx.lineTo(bx + 5.0, by); ctx.lineTo(bx, by + 5.5); ctx.lineTo(bx - 5.0, by);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(bx, by, 3.8, 0, Math.PI * 2); ctx.fill();
      }
      if (isLocked) {
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx - 6.5, by - 6.5, 13, 13);
      }
      ctx.font = "bold 8.5px monospace";
      const dTxt = dist >= 1000 ? `${(dist / 1000).toFixed(1)}k` : `${Math.round(dist)}m`;
      ctx.fillText(`${lbl} ${dTxt}`, bx + 6, by + 3);
    };

    if (isWarplane && game.planes && Array.isArray(game.planes.radarTargets)) {
      const lockId = game.planes.lockedTargetId;
      for (let i = 0; i < game.planes.radarTargets.length; i++) {
        const t = game.planes.radarTargets[i];
        const shp = t.kind === "AIR" ? "air" : (t.kind === "KAIJU" ? "kaiju" : "gnd");
        const col = t.kind === "AIR" ? "#38bdf8" : (t.kind === "KAIJU" ? "#ff3b5c" : "#ffd166");
        const shortLbl = (t.name || t.kind).split(" ")[0].slice(0, 7);
        plotBlip(t.gx, t.gz, shortLbl, col, shp, lockId === t.id);
      }
    } else if (isWarship && game.boats && game.boats.collectNavalRadarTargets) {
      const navTgts = game.boats.collectNavalRadarTargets(ab, game);
      const lockId = game.boats.lockedNavalTargetId;
      for (let i = 0; i < navTgts.length; i++) {
        const t = navTgts[i];
        const shp = t.kind === "AIR" ? "air" : (t.kind === "KAIJU" ? "kaiju" : "gnd");
        const col = t.kind === "AIR" ? "#38bdf8" : (t.kind === "KAIJU" ? "#ff3b5c" : (t.kind === "SURF" ? "#ff9f1c" : "#ffd166"));
        const shortLbl = (t.name || t.kind).split(" ")[0].slice(0, 7);
        plotBlip(t.gx, t.gz, shortLbl, col, shp, lockId === t.id);
      }
    } else {
      if (game.cryptids && game.cryptids.allList) {
        for (const c of game.cryptids.allList) {
          if (c.state === "dormant") continue;
          const lbl = c.kind === "sirenhead" ? "KLAXON" : (c.kind === "godzilla" ? "KAIJU" : (c.kind === "sandworm" ? "WYRM" : c.kind.toUpperCase()));
          plotBlip(c.gx, c.gz, lbl, c.kind === "godzilla" ? "#00f5ff" : "#ff3b5c", c.kind === "godzilla" ? "kaiju" : "dot", false);
        }
      }
      if (game.hazards && game.hazards.tornado) {
        plotBlip(game.hazards.tornado.gx, game.hazards.tornado.gz, `EF${game.hazards.tornado.ef || 3}`, "#ffd166", "dot", false);
      }
    }

    // Cardinal nose marker ("FWD") cleanly inside top of circle
    ctx.fillStyle = "rgba(99, 255, 159, 0.85)";
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.fillText("FWD", cx, 13);
    ctx.textAlign = "left";

    // Crisp unclipped header & footer pills above/below the circular radar scope!
    const hdrEl = this._getEl("shilka-radar-hdr");
    const ftrEl = this._getEl("shilka-radar-ftr");
    const hdrTxt = `${radarLabel} • ${(rangeM / 1000).toFixed(1)}KM${(isWarplane && blindspots.length > 0) ? " • 🟫BLIND" : ""}`;
    const navLock = isWarship && game.boats && game.boats.lockedNavalTarget;
    const ftrTxt = isWarship
      ? (navLock ? `🔒 ${navLock.name.slice(0, 12)} • [SHIFT]` : `${hits} TGT • [SHIFT] LOCK`)
      : (isWarplane ? `${hits} TGT • ▲AIR ■SURF ◆KAIJU` : `${hits} CONTACTS • 360°`);
    if (hdrEl && this._hudLastVal["shilka-radar-hdr:t"] !== hdrTxt) {
      this._hudLastVal["shilka-radar-hdr:t"] = hdrTxt;
      hdrEl.textContent = hdrTxt;
    }
    if (ftrEl && this._hudLastVal["shilka-radar-ftr:t"] !== ftrTxt) {
      this._hudLastVal["shilka-radar-ftr:t"] = ftrTxt;
      ftrEl.textContent = ftrTxt;
    }
  }
});
