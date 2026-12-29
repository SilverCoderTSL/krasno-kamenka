// ============================================================================
// KRASNO-KAMENKA — NAVAL FIRE-CONTROL RADAR & 3D TARGETING HUD
// Modular BoatManager prototype extension (split from legacy boats.js)
// ============================================================================
Object.assign(KK.BoatManager.prototype, {
  getNavalRadarRange(boat) {
    if (!boat) return 2500;
    return boat.id === "sovetsky_soyuz" ? 8500 : ((boat.id === "lun_ekranoplan" || boat.id === "cruiser_atlant") ? 7500 : (boat.id === "marat" ? 6000 : (boat.id === "liberty" ? 3800 : 2800)));
  },

  collectNavalRadarTargets(boat, game) {
    const out = [];
    if (!boat || !game) return out;
    const rangeM = this.getNavalRadarRange(boat);
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const px = boat.gx, pz = boat.gz;
    const addTgt = (id, name, kind, gx, gy, gz, vx = 0, vy = 0, vz = 0, hp = 100, maxHp = 100) => {
      const dist = Math.hypot(gx - px, gz - pz);
      if (dist > rangeM) return;
      out.push({ id, name, kind, gx, gy, gz, vx, vy, vz, dist, hp, maxHp });
    };

    if (this.enemyBoats) {
      for (let i = 0; i < this.enemyBoats.length; i++) {
        const eb = this.enemyBoats[i];
        if (!eb || eb.sinking) continue;
        addTgt(`eb_${i}_${eb.name}`, eb.name, "SURF", eb.gx, eb.gy + 3.0, eb.gz, Math.sin(eb.yaw) * eb.spd, 0, Math.cos(eb.yaw) * eb.spd, eb.hp, eb.maxHp);
      }
    }
    if (this.spawnedBoats) {
      for (let i = 0; i < this.spawnedBoats.length; i++) {
        const sb = this.spawnedBoats[i];
        if (!sb || sb === boat || sb.sunk) continue;
        const sSp = sb.spec || {};
        addTgt(`sb_${sb.id}_${i}`, (sSp.name || sb.id).toUpperCase(), "SURF", sb.gx, (sb.gy || seaL) + (sSp.deckY || 4) * 0.75, sb.gz, sb.vx || 0, 0, sb.vz || 0, sb.hp !== undefined ? sb.hp : (sSp.maxHp || 1000), sb.maxHp || sSp.maxHp || 1000);
      }
    }
    if (this.remoteBoats && this.remoteBoats.size > 0) {
      for (const [pid, rb] of this.remoteBoats.entries()) {
        if (!rb || rb.sunk) continue;
        const rSp = rb.spec || {};
        const rp = game.network && game.network.remotePlayers && game.network.remotePlayers.get(pid);
        const pilot = (rp && rp.callsign) ? `${rp.callsign} • ` : "";
        addTgt(`rb_${pid}`, `${pilot}${(rSp.name || rb.id).toUpperCase()}`, "SURF", rb.gx, (rb.gy || seaL) + (rSp.deckY || 4) * 0.75, rb.gz, rb.vx || 0, 0, rb.vz || 0, rb.hp !== undefined ? rb.hp : (rSp.maxHp || 1000), rb.maxHp || rSp.maxHp || 1000);
      }
    }
    if (game.oceanCryptids) {
      const oc = game.oceanCryptids;
      if (oc.yamato && oc.yamato.state !== "dormant") {
        const ymSpd = oc.yamato.state === "drifting" ? 7.4 : (oc.yamato.state === "retaliating" ? 4.5 : 0);
        const ymVx = Math.sin(oc.yamato.yaw || 0) * ymSpd;
        const ymVz = Math.cos(oc.yamato.yaw || 0) * ymSpd;
        addTgt("yamato", "IJN YAMATO", "KAIJU", oc.yamato.gx, (oc.yamato.gy || seaL) + 12.0, oc.yamato.gz, ymVx, 0, ymVz, 100, 100);
      }
      if (oc.kraken && oc.kraken.state !== "dormant") {
        addTgt("kraken", "ABYSSAL KRAKEN", "KAIJU", oc.kraken.gx, (oc.kraken.gy || seaL) + 14.0, oc.kraken.gz, 0, 0, 0, oc.kraken.hp || 100, oc.kraken.maxHp || 100);
      }
      if (oc.megalodon && oc.megalodon.state !== "dormant") {
        addTgt("megalodon", "MEGALODON", "KAIJU", oc.megalodon.gx, (oc.megalodon.gy || seaL) + 2.0, oc.megalodon.gz, 0, 0, 0, oc.megalodon.hp || 100, 110);
      }
    }
    // Bastion-140 AI Fortress Island: Coastal 203mm Guns, SAMs, AA Batteries, Pillboxes & UCAV Drones!
    if (game.aiFortress) {
      const fort = game.aiFortress;
      if (fort.installations) {
        for (let i = 0; i < fort.installations.length; i++) {
          const ins = fort.installations[i];
          if (!ins || ins.dead) continue;
          addTgt(`fort_ins_${ins.id || i}`, ins.label || "FORTRESS GUN", "GND", ins.gx, ins.gy, ins.gz, 0, 0, 0, ins.hp, ins.maxHp);
        }
      }
      if (fort.pillboxes) {
        for (let i = 0; i < fort.pillboxes.length; i++) {
          const pb = fort.pillboxes[i];
          if (!pb || pb.dead) continue;
          addTgt(`fort_pb_${pb.id || i}`, pb.label || "PILLBOX", "GND", pb.gx, pb.gy, pb.gz, 0, 0, 0, pb.hp, pb.maxHp);
        }
      }
      if (fort.drones) {
        for (let i = 0; i < fort.drones.length; i++) {
          const dr = fort.drones[i];
          if (!dr || dr.dead || dr._standby) continue;
          addTgt(`fort_dr_${dr.id || i}`, dr.label || "UCAV DRONE", "AIR", dr.gx, dr.gy, dr.gz, dr.vx || 0, dr.vy || 0, dr.vz || 0, dr.hp || 100, dr.maxHp || 100);
        }
      }
      if (fort.interceptors) {
        for (let i = 0; i < fort.interceptors.length; i++) {
          const jt = fort.interceptors[i];
          if (!jt || jt.dead) continue;
          addTgt(`fort_jt_${jt.id || i}`, jt.label || "INTERCEPTOR", "AIR", jt.gx, jt.gy, jt.gz, jt.vx || 0, jt.vy || 0, jt.vz || 0, jt.hp || 340, jt.maxHp || 340);
        }
      }
    }
    if (game.militaryCamp && game.militaryCamp.enemies) {
      for (let i = 0; i < game.militaryCamp.enemies.length; i++) {
        const en = game.militaryCamp.enemies[i];
        if (!en || en.dead) continue;
        addTgt(`armor_${i}`, en.name || "HOSTILE ARMOR", "GND", en.gx, (en.gy || 0) + 1.8, en.gz, 0, 0, 0, en.hp || 100, en.maxHp || 100);
      }
    }
    if (game.cryptids && game.cryptids.allList) {
      for (let i = 0; i < game.cryptids.allList.length; i++) {
        const c = game.cryptids.allList[i];
        if (!c || c.state === "dormant") continue;
        addTgt(`cryp_${i}_${c.kind}`, c.kind === "godzilla" ? "KAIJU" : c.kind.toUpperCase(), "KAIJU", c.gx, (c.gy || 0) + 8.0, c.gz, 0, 0, 0, 100, 100);
      }
    }
    if (game.world && game.world.reconJets) {
      for (let i = 0; i < game.world.reconJets.length; i++) {
        const j = game.world.reconJets[i];
        if (!j || j.dead || !j.mesh || !j.mesh.visible) continue;
        addTgt(`jet_${i}`, "BANDIT JET", "AIR", j.gx, j.gy, j.gz, j.vx || 0, j.vy || 0, j.vz || 0, 100, 100);
      }
    }
    out.sort((a, b) => a.dist - b.dist);
    return out;
  },

  cycleNavalRadarTarget(game) {
    const boat = this.activeBoat;
    if (!boat || !boat.spec || !boat.spec.armed) return null;
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    if (!tgts.length) {
      this.lockedNavalTargetId = null;
      this.lockedNavalTarget = null;
      const km = (this.getNavalRadarRange(boat) / 1000).toFixed(1);
      if (game && game.ui) game.ui.toast(`📡 NAVAL RADAR: No targets within ${km}km — Manual Aim`, true);
      return null;
    }
    const curIdx = tgts.findIndex((t) => t.id === this.lockedNavalTargetId);
    if (curIdx >= tgts.length - 1) {
      this.lockedNavalTargetId = null;
      this.lockedNavalTarget = null;
      if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game && game.ui) game.ui.toast("📡 NAVAL RADAR UNLOCKED — Manual Turret Aim");
      return null;
    }
    let next = tgts[curIdx + 1];
    // On fresh lock (no current target), prefer whichever target is closest to the player's camera crosshair (within ~18°)
    if (curIdx < 0 && game && game.camera && this.world) {
      const camFwd = this._tmpNavCamFwd || (this._tmpNavCamFwd = new THREE.Vector3());
      const vLoc = this._tmpNavProj || (this._tmpNavProj = new THREE.Vector3());
      const vDir = this._tmpNavToTgt || (this._tmpNavToTgt = new THREE.Vector3());
      game.camera.getWorldDirection(camFwd);
      let bestDot = 0.95; // ~18 deg cone
      for (let i = 0; i < tgts.length; i++) {
        this.world.toLocal(tgts[i].gx, tgts[i].gy, tgts[i].gz, vLoc);
        const dot = vDir.copy(vLoc).sub(game.camera.position).normalize().dot(camFwd);
        if (dot > bestDot) {
          bestDot = dot;
          next = tgts[i];
        }
      }
    }
    this.lockedNavalTargetId = next.id;
    this.lockedNavalTarget = next;
    // Never auto-switch weaponGroup to AA on lock — keep the player's chosen gun group!
    if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game && game.ui) {
      game.ui.toast(`📡 RADAR LOCK [SHIFT]: ${next.name} • ${Math.round(next.dist)}m — FCS AUTO-TRACKING!`);
    }
    return next;
  },

  getLockedNavalTarget(boat, game) {
    if (!this.lockedNavalTargetId || !boat || !game) {
      this.lockedNavalTarget = null;
      return null;
    }
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    const found = tgts.find((t) => t.id === this.lockedNavalTargetId) || null;
    if (!found) this.lockedNavalTargetId = null;
    this.lockedNavalTarget = found;
    return found;
  },

  // Exact iterative parabolic gravity-compensated + target-velocity lead Fire-Control Solution!
  computeNavalFcsSolution(boat, tgt, cal = 305, isAAFire = null, originPos = null, muzzleOffset = 0) {
    if (!boat || !tgt) return null;
    const isAA = (isAAFire !== null && isAAFire !== undefined) ? !!isAAFire : (cal <= 105);
    const v0 = isAA ? 720 : (cal >= 380 ? 560 : (cal >= 200 ? 480 : 420));
    const g = 12.5;
    const baseOx = originPos ? originPos.x : boat.gx;
    const baseOy = originPos ? originPos.y : ((boat.gy || -32) + (boat.spec.deckY || 5) + 4.0);
    const baseOz = originPos ? originPos.z : boat.gz;
    const maxElev = isAA ? 1.48 : 0.78;
    const v2 = v0 * v0;

    let tof = Math.hypot(tgt.gx - baseOx, tgt.gy - baseOy, tgt.gz - baseOz) / Math.max(120, v0);
    let dx = tgt.gx - baseOx, dy = tgt.gy - baseOy, dz = tgt.gz - baseOz;
    let dH = Math.hypot(dx, dz) || 1;
    let worldYaw = Math.atan2(dx, dz);
    let elevPitch = 0;
    let inRange = true;

    for (let iter = 0; iter < 5; iter++) {
      const cosP = Math.cos(elevPitch);
      const ox = baseOx + (muzzleOffset ? Math.sin(worldYaw) * cosP * muzzleOffset : 0);
      const oy = baseOy + (muzzleOffset ? Math.sin(elevPitch) * muzzleOffset : 0);
      const oz = baseOz + (muzzleOffset ? Math.cos(worldYaw) * cosP * muzzleOffset : 0);
      const lx = tgt.gx + (tgt.vx || 0) * tof - (boat.vx || 0) * tof;
      const ly = tgt.gy + (tgt.vy || 0) * tof;
      const lz = tgt.gz + (tgt.vz || 0) * tof - (boat.vz || 0) * tof;
      dx = lx - ox; dy = ly - oy; dz = lz - oz;
      dH = Math.hypot(dx, dz) || 0.5;
      worldYaw = Math.atan2(dx, dz);
      const disc = v2 * v2 - g * (g * dH * dH + 2 * dy * v2);
      if (disc >= 0) {
        inRange = true;
        const tanTheta = (v2 - Math.sqrt(disc)) / Math.max(0.001, g * dH);
        elevPitch = Math.max(-0.22, Math.min(maxElev, Math.atan(tanTheta)));
      } else {
        inRange = false;
        elevPitch = Math.min(maxElev, Math.PI * 0.25);
      }
      const horizSpd = Math.max(40, v0 * Math.cos(elevPitch));
      tof = dH / horizSpd;
    }

    return { worldYaw, elevPitch, dist: dH, tof, inRange };
  },

  // v32.12.2 3D-TO-2D ON-SCREEN WARSHIP RADAR SQUARES, CONTACT DIAMONDS & LOCK BRACKET!
  updateNavalRadarHUD(camera, game, planes) {
    if (!planes || !planes._ensureRadarDom || !planes._ensureRadarDom() || !camera) return;
    const boat = this.activeBoat;
    if (!boat || !boat.spec || !boat.spec.armed) {
      if (planes._radarOverlayEl) planes._radarOverlayEl.classList.add("hidden");
      return;
    }
    planes._radarOverlayEl.classList.remove("hidden");
    const tgts = this.collectNavalRadarTargets(boat, game);
    this.navalRadarTargets = tgts;
    const locked = this.lockedNavalTargetId ? (tgts.find((t) => t.id === this.lockedNavalTargetId) || null) : null;
    this.lockedNavalTarget = locked;
    if (!locked && this.lockedNavalTargetId) this.lockedNavalTargetId = null;

    const W = window.innerWidth, H = window.innerHeight;
    const vProj = this._tmpNavProj || (this._tmpNavProj = new THREE.Vector3());
    const vCamFwd = this._tmpNavCamFwd || (this._tmpNavCamFwd = new THREE.Vector3());
    const vToTgt = this._tmpNavToTgt || (this._tmpNavToTgt = new THREE.Vector3());
    camera.getWorldDirection(vCamFwd);
    if (planes._radarLeadEl) planes._radarLeadEl.classList.add("hidden");
    const leadLine = document.getElementById("wt-lead-line");
    if (leadLine) leadLine.setAttribute("opacity", "0");

    // 1. Project up to 12 on-screen 3D contact diamonds for all nearby targets (Bastion-140 guns, ships, Yamato, aircraft!)
    const els = planes._radarContactEls || [];
    let ci = 0;
    for (let i = 0; i < tgts.length && ci < els.length; i++) {
      const t = tgts[i];
      if (locked && t.id === locked.id) continue;
      this.world.toLocal(t.gx, t.gy, t.gz, vProj);
      const inFrontC = vToTgt.copy(vProj).sub(camera.position).dot(vCamFwd) > 0.5;
      vProj.project(camera);
      if (inFrontC && Math.abs(vProj.x) <= 0.96 && Math.abs(vProj.y) <= 0.96) {
        const sx = (vProj.x * 0.5 + 0.5) * W;
        const sy = (-vProj.y * 0.5 + 0.5) * H;
        const el = els[ci++];
        el.classList.remove("hidden");
        el.classList.toggle("air-tgt", t.kind === "AIR");
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      }
    }
    for (; ci < els.length; ci++) els[ci].classList.add("hidden");

    // 2. Project the main 3D Lock-On Square (#radar-lock-box) over the [SHIFT]-locked target!
    if (locked && planes._radarBoxEl) {
      this.world.toLocal(locked.gx, locked.gy, locked.gz, vProj);
      const inFront = vToTgt.copy(vProj).sub(camera.position).dot(vCamFwd) > 0.5;
      vProj.project(camera);
      const onScreen = inFront && Math.abs(vProj.x) <= 0.96 && Math.abs(vProj.y) <= 0.96;
      if (onScreen) {
        const sx = (vProj.x * 0.5 + 0.5) * W;
        const sy = (-vProj.y * 0.5 + 0.5) * H;
        const slErr = boat.turretAlignErrDeg || 0;
        const onTgt = slErr <= 5;
        planes._radarBoxEl.classList.remove("hidden");
        planes._radarBoxEl.classList.toggle("locked", onTgt);
        planes._radarBoxEl.classList.toggle("air-tgt", locked.kind === "AIR");
        planes._radarBoxEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
        const hpPct = Math.max(0, Math.round(((locked.hp || 100) / Math.max(1, locked.maxHp || 100)) * 100));
        const distTxt = locked.dist >= 1000 ? `${(locked.dist / 1000).toFixed(2)} km` : `${Math.round(locked.dist)} m`;
        const stTxt = onTgt ? "● FCS ON TARGET" : `SLEWING ${slErr}°`;
        const sig = `nav|${locked.id}|${distTxt}|${hpPct}|${stTxt}`;
        if (this._lastNavLockSig !== sig) {
          this._lastNavLockSig = sig;
          planes._radarBoxEl.innerHTML = `
            <div class="rlb-top">[${locked.kind}] ${locked.name}</div>
            <div class="rlb-bot">${distTxt} • ${stTxt}</div>
            <div class="rlb-hp"><i style="width:${hpPct}%"></i></div>`;
        }
        if (planes._radarOffEl) planes._radarOffEl.classList.add("hidden");
      } else {
        planes._radarBoxEl.classList.add("hidden");
        if (planes._radarOffEl) {
          let nx = vProj.x, ny = -vProj.y;
          if (!inFront) { nx = -nx; ny = -ny; }
          const ang = Math.atan2(ny, nx);
          const rx = W * 0.5 + Math.cos(ang) * (W * 0.42);
          const ry = H * 0.5 + Math.sin(ang) * (H * 0.40);
          planes._radarOffEl.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0) rotate(${(ang * 180 / Math.PI + 90).toFixed(1)}deg)`;
          planes._radarOffEl.classList.remove("hidden");
        }
      }
    } else {
      if (planes._radarBoxEl) planes._radarBoxEl.classList.add("hidden");
      if (planes._radarOffEl) planes._radarOffEl.classList.add("hidden");
    }
  }

});
