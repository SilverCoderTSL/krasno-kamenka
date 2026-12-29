// ============================================================================
// js/core/datalink_and_sead.js — v32.66.0 AWACS TEAM DATALINK, ECCM & SEAD
//   • Detects local or remote MP A-140M "Shmel" AWACS within 12 km and activates
//     ECCM burn-through (strips Bastion Krasukha-4 phantom ghosts & cuts drift).
//   • [T] Target Painting: AWACS (or strike jets) paint a priority Bastion
//     complex with a 3D gold beacon + MP broadcast (`datalink_paint`), feeding
//     live GPS coordinates to bombers, guided-missile cruisers & SPGs!
//   • Home-on-Jam SEAD Emitter Finder for Kh-31P / AGM-88 HARM missiles.
// ============================================================================
window.KK = window.KK || {};

KK.DatalinkSystem = class DatalinkSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.paintedTarget = null; // { id, name, gx, gy, gz, painter, expiresAt }
    this._beaconMesh = null;
    this._broadcastCd = 0;
  }

  _ensureBeacon() {
    if (this._beaconMesh || !this.scene) return this._beaconMesh;
    const g = new THREE.Group();
    const matGold = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
    const matRing = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.90, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 2.2, 260, 8, 1, true), matGold);
    beam.position.y = 130;
    g.add(beam);
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(7.5, 0), matRing);
    diamond.position.y = 48;
    g.add(diamond);
    g.userData.diamond = diamond;
    g.visible = false;
    g.frustumCulled = false;
    this.scene.add(g);
    this._beaconMesh = g;
    return g;
  }

  // Home-on-Jam emitter selector for SEAD Anti-Radiation Missiles (Kh-31P / AGM-88 HARM)
  findBestSeadEmitter(ox, oy, oz, game) {
    const fort = game && game.aiFortress;
    if (!fort || !Array.isArray(fort.installations)) return null;
    const prio = { ew: 100, radar: 92, s400: 84, laser_ciws: 72, sam: 60 };
    let best = null, bestScore = -Infinity;
    for (let i = 0; i < fort.installations.length; i++) {
      const inst = fort.installations[i];
      if (!inst || inst.dead) continue;
      const baseP = prio[inst.kind];
      if (!baseP) continue;
      const d = Math.hypot(inst.gx - ox, inst.gy - oy, inst.gz - oz);
      if (d > 11500) continue;
      const score = baseP - d * 0.004;
      if (score > bestScore) {
        bestScore = score;
        best = inst;
      }
    }
    if (!best) return null;
    return {
      id: "fort:" + best.id,
      kind: "GND",
      source: "fortress_inst",
      name: `${best.label} [HOME-ON-JAM]`,
      gx: best.gx, gy: best.gy + 3.0, gz: best.gz,
      vx: 0, vy: 0, vz: 0,
      ref: best
    };
  }

  // [T] Paint priority target for all allied bombers, cruisers & SPGs (and broadcast over MP!)
  paintPriorityTarget(game) {
    if (!game) return false;
    const ap = game.planes && game.planes.activePlane;
    let pick = null;

    // 1. Prefer currently locked radar target if valid
    if (game.planes && game.planes.getLockedTarget) {
      const l = game.planes.getLockedTarget();
      if (l && !l.isGhost) {
        pick = { id: l.id, name: l.name || "TARGET", gx: l.gx, gy: l.gy, gz: l.gz };
      }
    }

    // 2. Otherwise auto-select highest-priority alive Bastion-140 complex!
    if (!pick && game.aiFortress && Array.isArray(game.aiFortress.installations)) {
      const order = ["ew", "radar", "repair_foundry", "laser_ciws", "railgun", "s400", "howitzer", "tel_silo", "drone_bay", "sam", "coast", "aa"];
      for (let oi = 0; oi < order.length && !pick; oi++) {
        const inst = game.aiFortress.installations.find((x) => !x.dead && x.kind === order[oi]);
        if (inst) {
          pick = { id: "fort:" + inst.id, name: inst.label, gx: inst.gx, gy: inst.gy, gz: inst.gz };
        }
      }
    }

    if (!pick) {
      if (game.ui) game.ui.toast("📡 DATALINK: No priority target in range to paint.", true);
      return false;
    }

    const now = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
    const painter = (game.network && game.network.callsign) || (ap && ap.spec ? ap.spec.name : "AWACS");
    this.paintedTarget = {
      id: pick.id,
      name: pick.name,
      gx: pick.gx,
      gy: pick.gy,
      gz: pick.gz,
      painter,
      expiresAt: now + 45.0
    };

    if (game.network && game.network.send && game.network.mode !== "offline") {
      game.network.send({
        type: "datalink_paint",
        id: pick.id,
        name: pick.name,
        gx: Math.round(pick.gx),
        gy: Math.round(pick.gy),
        gz: Math.round(pick.gz),
        painter
      });
    }
    if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    if (game.ui) {
      game.ui.toast(`📡 DATALINK PAINTED: ${pick.name} — Coordinates shared with all allied aircraft, ships & SPGs!`, false);
    }
    return true;
  }

  applyRemotePaint(msg, game) {
    if (!msg || typeof msg.gx !== "number" || typeof msg.gz !== "number") return;
    const now = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
    this.paintedTarget = {
      id: msg.id || "painted",
      name: msg.name || "PRIORITY TARGET",
      gx: msg.gx,
      gy: msg.gy || 22,
      gz: msg.gz,
      painter: msg.painter || "ALLY AWACS",
      expiresAt: now + 45.0
    };
    if (game && game.ui) {
      game.ui.toast(`📡 ${this.paintedTarget.painter} PAINTED TARGET: ${this.paintedTarget.name} (GOLD BEACON ACTIVE)!`, false);
    }
  }

  getPaintedTarget() {
    if (!this.paintedTarget) return null;
    const now = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;
    if (now > this.paintedTarget.expiresAt) {
      this.paintedTarget = null;
      return null;
    }
    return this.paintedTarget;
  }

  update(dt, focusGx, focusGz, game) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    if (!game) return;

    // 1. Check if local or any remote MP player within 12 km is flying A-140M AWACS
    let playerAwacsUp = false;
    const ap = game.planes && game.planes.activePlane;
    if (ap && ap.spec && ap.spec.isAwacs && !ap.brokenUp) {
      playerAwacsUp = true;
    } else if (game.network && game.network.remotePlayers) {
      game.network.remotePlayers.forEach((rp) => {
        if (rp && rp.planeId === "a140_awacs") {
          const d = Math.hypot((rp.gx || 0) - focusGx, (rp.gz || 0) - focusGz);
          if (d <= 12000) playerAwacsUp = true;
        }
      });
    }
    game._playerAwacsEccm = playerAwacsUp;
    const aiAwacsUp = !!(game.vostokFob && game.vostokFob.aiAwacs && game.vostokFob.aiAwacs.active);
    game._awacsEccmActive = !!(playerAwacsUp || aiAwacsUp || game._vostokEccmActive);

    // 2. Render 3D Gold Datalink Beacon on Painted Target
    const pt = this.getPaintedTarget();
    if (pt) {
      const bm = this._ensureBeacon();
      if (bm && this.world) {
        this.world.toLocal(pt.gx, pt.gy, pt.gz, bm.position);
        bm.visible = Math.hypot(pt.gx - focusGx, pt.gz - focusGz) < 16000;
        if (bm.userData.diamond) bm.userData.diamond.rotation.y += stepDt * 2.4;
      }
    } else if (this._beaconMesh) {
      this._beaconMesh.visible = false;
    }
  }
};
