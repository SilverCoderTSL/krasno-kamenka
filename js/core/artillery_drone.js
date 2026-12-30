// ============================================================================
// js/core/artillery_drone.js — v32.70.0 ARTILLERY RECON SPOTTER DRONE
//   • Available on: 2S35 Koalitsiya-SV, TOS-1A Solntsepyok, BM-21 Grad, P.1000 Ratte
//   • [G] Launches / toggles Recon Drone view (exiting keeps drone hovering & mark active)
//   • Helicopter Flight Controls:
//       - [W] / [S]       : Collective Thrust / Altitude (Climb / Descend)
//       - [A] / [D]       : Turn Left / Right Horizontally (Yaw)
//       - [↑] / [↓]       : Pitch Forward / Backward (Fly)
//       - [←] / [→]       : Yaw Left / Right (Helicopter Tail Rotor)
//       - [Mouse]         : Gimbal Optic Look (Pitch & Fine Yaw)
//       - [Scroll]        : Optic Zoom (1× / 2.5× / 5× / 10×)
//   • [RMB] in Drone View : Raycast & drop glowing 3D Laser Target Mark on ground,
//                           automatically slewing the parked artillery turret onto it!
//   • [LMB] in Drone View : Remotely fire the parked artillery's main gun onto the mark!
// ============================================================================
window.KK = window.KK || {};

(function () {
  "use strict";

  const DRONE_VEHICLES = new Set(["spg_koalitsiya", "tos1a", "bm21", "p1000_ratte"]);
  const ZOOM_LEVELS = [
    { label: "1.0×", fov: 62 },
    { label: "2.5×", fov: 28 },
    { label: "5.0×", fov: 14 },
    { label: "10.0×", fov: 7.5 }
  ];

  KK.ArtilleryDroneSystem = class ArtilleryDroneSystem {
    constructor(scene, world) {
      this.scene = scene;
      this.world = world;

      this.deployed = false;   // Drone is physically airborne in the world
      this.active = false;     // Player camera & controls are currently inside drone view
      this.ownerVid = null;

      // Global world position & kinematics
      this.gx = 0;
      this.gy = 0;
      this.gz = 0;
      this.vx = 0;
      this.vy = 0;
      this.vz = 0;
      this.yaw = 0;
      this.pitchVis = 0;
      this.rollVis = 0;

      // Gimbal camera state (pitch negative = looking down at ground)
      this.gimbalPitch = -0.58;
      this.zoomIdx = 0;

      // Ground Laser Mark ({ gx, gy, gz, name })
      this.mark = null;
      this._remoteFireCd = 0;
      this._markPulseT = 0;

      // Reusable Three.js scratch vectors
      this._tmpVec = new THREE.Vector3();
      this._tmpDir = new THREE.Vector3();
      this._tmpInvQ = new THREE.Quaternion();
      this._tmpLocalAim = new THREE.Vector3();

      this._droneGroup = null;
      this._rotors = [];
      this._markGroup = null;
      this._markRing = null;
      this._markBeam = null;
      this._buildVisuals();
    }

    static isSupportedVehicle(vid) {
      return DRONE_VEHICLES.has(vid);
    }

    _buildVisuals() {
      if (!this.scene || typeof THREE === "undefined") return;

      // Lightweight stealth quadcopter recon UAV (~10 primitives)
      const g = new THREE.Group();
      const matBody = new THREE.MeshStandardMaterial({ color: 0x263038, roughness: 0.55, metalness: 0.45 });
      const matArm  = new THREE.MeshStandardMaterial({ color: 0x161b20, roughness: 0.65, metalness: 0.55 });
      const matRotor = new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
      const matOptic = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.8 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.54), matBody);
      g.add(body);

      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), matOptic);
      pod.position.set(0, -0.10, 0.16);
      g.add(pod);

      const armOffsets = [
        [-0.36, 0.03,  0.34],
        [ 0.36, 0.03,  0.34],
        [-0.36, 0.03, -0.34],
        [ 0.36, 0.03, -0.34]
      ];
      for (const [ax, ay, az] of armOffsets) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.52), matArm);
        arm.position.set(ax * 0.5, ay, az * 0.5);
        arm.rotation.y = Math.atan2(ax, az);
        g.add(arm);

        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 10), matRotor);
        disc.position.set(ax, ay + 0.04, az);
        g.add(disc);
        this._rotors.push(disc);
      }

      // Subtle nav LEDs (green port, red starboard)
      const ledL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      ledL.position.set(-0.36, 0.04, 0.34);
      const ledR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: 0xf87171 }));
      ledR.position.set(0.36, 0.04, 0.34);
      g.add(ledL, ledR);

      g.visible = false;
      this.scene.add(g);
      this._droneGroup = g;

      // Ground Laser Target Marker (pulsing ring + vertical designator beam)
      const mg = new THREE.Group();
      const ringGeo = new THREE.RingGeometry(4.2, 6.2, 24);
      ringGeo.rotateX(-Math.PI * 0.5);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.6;
      mg.add(ring);

      const innerGeo = new THREE.RingGeometry(0.8, 1.8, 16);
      innerGeo.rotateX(-Math.PI * 0.5);
      const inner = new THREE.Mesh(innerGeo, new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }));
      inner.position.y = 0.7;
      mg.add(inner);

      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.55, 85, 8, 1, true),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
      );
      beam.position.y = 43.0;
      mg.add(beam);

      mg.visible = false;
      this.scene.add(mg);
      this._markGroup = mg;
      this._markRing = ring;
      this._markBeam = beam;
    }

    // [G] Toggle launch / switch into or out of drone view
    toggle(game) {
      if (!game || game.onFoot || !game.vehicle || !game.vehicle.vState) return false;
      const vid = game.vehicle.vState.vehicleId;
      if (!DRONE_VEHICLES.has(vid)) return false;

      if (!this.deployed || this.ownerVid !== vid) {
        // Launch fresh drone 5m above vehicle roof
        const v = game.vehicle;
        const fwd = this._tmpDir.set(0, 0, 1).applyQuaternion(v.quat);
        this.yaw = Math.atan2(fwd.x, fwd.z);
        this.gx = v.pos.x;
        this.gy = v.pos.y + 6.5;
        this.gz = v.pos.z;
        this.vx = 0; this.vy = 0; this.vz = 0;
        this.pitchVis = 0; this.rollVis = 0;
        this.gimbalPitch = -0.52;
        this.zoomIdx = 0;
        this.deployed = true;
        this.active = true;
        this.ownerVid = vid;
        game.mouseAimHeld = false;
        if (this._droneGroup) this._droneGroup.visible = true;
        if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
        if (game.ui) {
          game.ui.toast("🛸 RECON SPOTTER DRONE LAUNCHED! [W/S] Alt • [A/D] Turn • [↑/↓/←/→] Fly/Strafe • [RMB] Mark Ground • [LMB] Fire Gun • [G] Exit View");
        }
        this._syncHud(game);
        return true;
      }

      // Toggle between drone optic view and vehicle view (drone stays hovering + mark persists!)
      this.active = !this.active;
      if (this.active) {
        game.mouseAimHeld = false;
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui) {
        game.ui.toast(this.active
          ? "🛸 SWITCHED TO RECON DRONE OPTICS ([RMB] Mark • [LMB] Fire • [G] Return)"
          : "🚜 RETURNED TO VEHICLE VIEW (Drone hovering — press [G] to re-enter, [Backspace] to recall)");
      }
      this._syncHud(game);
      return true;
    }

    recall(game, silent = false) {
      if (!this.deployed && !this.active) return;
      this.deployed = false;
      this.active = false;
      this.mark = null;
      this.ownerVid = null;
      if (this._droneGroup) this._droneGroup.visible = false;
      if (this._markGroup) this._markGroup.visible = false;
      if (!silent && game && game.ui) {
        game.ui.toast("🛸 Recon Spotter Drone recalled & stowed.");
      }
      this._syncHud(game);
    }

    // [Space] Self-destruct the drone cleanly, clear the laser mark, and return turret & camera to normal!
    selfDestruct(game) {
      if (!this.deployed && !this.active) return false;
      const dx = this.gx, dy = this.gy, dz = this.gz;
      if (game && game.particles && game.particles.emitCrashBurst) {
        game.particles.emitCrashBurst(dx, dy, dz, 2.2, "rock", game.weather ? game.weather.weather : "clear");
      }
      if (game && game.audio && game.audio.playImpact) {
        game.audio.playImpact(0.75);
      }
      this.deployed = false;
      this.active = false;
      this.mark = null;
      this.ownerVid = null;
      if (this._droneGroup) this._droneGroup.visible = false;
      if (this._markGroup) this._markGroup.visible = false;
      if (game) {
        game.turretFrozen = false;
        game.mouseAimHeld = false;
      }
      if (game && game.ui) {
        game.ui.toast("💥 RECON DRONE SELF-DESTRUCTED — Turret & optics returned to normal control!");
      }
      this._syncHud(game);
      return true;
    }

    handleMouseMove(dx, dy) {
      if (!this.active) return;
      const zScale = 1.0 / (1.0 + this.zoomIdx * 0.85);
      this.yaw -= dx * 0.0032 * zScale;
      this.gimbalPitch = Math.max(-1.46, Math.min(0.24, this.gimbalPitch - dy * 0.0030 * zScale));
    }

    cycleZoom(deltaY, game) {
      if (!this.active) return;
      this.zoomIdx = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, this.zoomIdx + (deltaY < 0 ? 1 : -1)));
      if (game && game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
    }

    // [RMB] in Drone View: Raycast crosshair onto terrain or Bastion-140 installation & mark target!
    markFromCrosshair(game) {
      if (!this.active || !game || !game.camera || !game.world) return false;
      const camPos = game.camera.position;
      const ox = camPos.x + game.world.originX;
      const oy = camPos.y;
      const oz = camPos.z + game.world.originZ;
      const dir = this._tmpDir;
      game.camera.getWorldDirection(dir);

      let hitX = null, hitY = null, hitZ = null;
      let hitName = "DRONE LASER MARK";

      // 1. Check snap-on to alive Bastion-140 installations along the optic ray (within 22m cone)
      if (game.aiFortress && Array.isArray(game.aiFortress.installations)) {
        let bestT = 6600;
        let bestInst = null;
        for (let i = 0; i < game.aiFortress.installations.length; i++) {
          const inst = game.aiFortress.installations[i];
          if (!inst || inst.dead) continue;
          const vx = inst.gx - ox, vy = (inst.gy + 2.5) - oy, vz = inst.gz - oz;
          const t = vx * dir.x + vy * dir.y + vz * dir.z;
          if (t < 15 || t > bestT) continue;
          const px = ox + dir.x * t - inst.gx;
          const py = oy + dir.y * t - (inst.gy + 2.5);
          const pz = oz + dir.z * t - inst.gz;
          if (Math.hypot(px, py, pz) <= 22) {
            bestT = t;
            bestInst = inst;
          }
        }
        if (bestInst) {
          hitX = bestInst.gx;
          hitY = bestInst.gy;
          hitZ = bestInst.gz;
          hitName = `${bestInst.label} [DRONE MARK]`;
        }
      }

      // 2. Terrain raymarch up to 6.5 km with binary refinement
      if (hitX === null) {
        const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
        let prevT = 0;
        for (let t = 12; t <= 6500; t += (t < 400 ? 12 : (t < 1800 ? 28 : 55))) {
          const rx = ox + dir.x * t;
          const ry = oy + dir.y * t;
          const rz = oz + dir.z * t;
          const gh = Math.max(seaL, game.world.getTerrainInfo(rx, rz, false).height);
          if (ry <= gh) {
            // Binary refine for crisp ground placement
            let lo = prevT, hi = t;
            for (let k = 0; k < 6; k++) {
              const mid = (lo + hi) * 0.5;
              const mx = ox + dir.x * mid, my = oy + dir.y * mid, mz = oz + dir.z * mid;
              const mh = Math.max(seaL, game.world.getTerrainInfo(mx, mz, false).height);
              if (my <= mh) hi = mid; else lo = mid;
            }
            hitX = ox + dir.x * hi;
            hitZ = oz + dir.z * hi;
            hitY = Math.max(seaL, game.world.getTerrainInfo(hitX, hitZ, false).height);
            break;
          }
          prevT = t;
        }
      }

      if (hitX === null) {
        if (game.ui) game.ui.toast("🎯 Aim the drone crosshair at the ground (within 6.5 km) to mark a target!", true);
        return false;
      }

      this.mark = { gx: hitX, gy: hitY, gz: hitZ, name: hitName };
      game.turretFrozen = false;
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui && game.vehicle) {
        const distM = Math.round(Math.hypot(hitX - game.vehicle.pos.x, hitZ - game.vehicle.pos.z));
        game.ui.toast(`🎯 LASER MARK SET: ${hitName} (${distM}m from artillery) — Turret auto-slewing! [LMB] to fire!`);
      }
      return true;
    }

    // Compute exact local turret yaw & ballistic pitch so the parked artillery automatically turns & elevates onto the mark!
    getTurretAimTarget(game) {
      if (!this.deployed || !this.mark || !game || !game.vehicle || !game.vehicle.vState) return null;
      const vid = game.vehicle.vState.vehicleId;
      if (!DRONE_VEHICLES.has(vid)) return null;

      const v = game.vehicle;
      const dx = this.mark.gx - v.pos.x;
      const dy = this.mark.gy - (v.pos.y + 3.0);
      const dz = this.mark.gz - v.pos.z;
      const horiz = Math.hypot(dx, dz);
      if (horiz < 25) return null;

      // Use exact 26.0 m/s^2 plunging ballistic solution so barrel elevation matches shell exit angle!
      let elevAngle = Math.atan2(dy + horiz * 0.25, horiz);
      if (game.indirectFire && game.indirectFire.solvePlungingBallistics) {
        const sol = game.indirectFire.solvePlungingBallistics(v.pos.x, v.pos.y + 3.2, v.pos.z, this.mark.gx, this.mark.gy, this.mark.gz, 26.0);
        if (sol) {
          const vHoriz = Math.hypot(sol.vx, sol.vz) || 1;
          elevAngle = Math.atan2(sol.vy, vHoriz);
        }
      }

      // Convert world horizontal aim vector into vehicle-local space
      const worldDir = this._tmpDir.set(dx / horiz, 0, dz / horiz).normalize();
      const invQ = this._tmpInvQ.copy(v.quat).invert();
      const loc = this._tmpLocalAim.copy(worldDir).applyQuaternion(invQ);
      const localYaw = Math.atan2(loc.x, loc.z);
      const maxEl = (vid === "spg_koalitsiya") ? 1.22 : (vid === "tos1a" ? 0.96 : (vid === "bm21" ? 0.78 : 0.65));
      const clampedPitch = Math.max(-0.08, Math.min(maxEl, elevAngle));
      return { yaw: localYaw, pitch: clampedPitch, dist: horiz };
    }

    // [LMB] in Drone View: Remotely fire the parked artillery's main gun from the barrel tip onto the marked ground target!
    fireArtilleryAtMark(game) {
      if (!this.active || !game || !game.vehicle || !game.vehicle.vState) return false;
      const v = game.vehicle;
      const vs = v.vState;
      const vid = vs.vehicleId;
      if (!DRONE_VEHICLES.has(vid)) return false;

      if (!this.mark) {
        if (game.ui) game.ui.toast("🎯 Right-Click [RMB] on the ground to mark a target before firing!", true);
        return false;
      }

      const mt = game._getActiveMuzzleTransform ? game._getActiveMuzzleTransform() : null;
      const ox = (mt && mt.tipWorld) ? mt.tipWorld.x : v.pos.x;
      const oy = (mt && mt.tipWorld) ? mt.tipWorld.y : (v.pos.y + 3.4);
      const oz = (mt && mt.tipWorld) ? mt.tipWorld.z : v.pos.z;
      const dist = Math.hypot(this.mark.gx - ox, this.mark.gz - oz);
      if (dist < 25 || dist > 6700) {
        if (game.ui) game.ui.toast(`🎯 Target out of artillery range (${Math.round(dist)}m — valid 25m..6500m)!`, true);
        return false;
      }

      // 1. 2S35 Koalitsiya-SV 152mm SPG -> routes cleanly through IndirectFireSystem
      if (vid === "spg_koalitsiya" && game.indirectFire) {
        return game.indirectFire.fireSpgIndirect(game, this.mark);
      }

      if (this._remoteFireCd > 0) return true;

      const sol = (game.indirectFire && game.indirectFire.solvePlungingBallistics)
        ? game.indirectFire.solvePlungingBallistics(ox, oy, oz, this.mark.gx, this.mark.gy, this.mark.gz, 26.0)
        : null;
      if (!sol) return false;

      // 2. TOS-1A Solntsepyok & BM-21 Grad -> plunging rocket directly from launcher pod muzzle onto drone mark
      if (vid === "tos1a" || vid === "bm21") {
        const isTos = (vid === "tos1a");
        const maxR = isTos ? 24 : 40;
        if (typeof vs.bm21Rockets !== "number") vs.bm21Rockets = maxR;
        if (vs.bm21Rockets <= 0) {
          if (game.ui) game.ui.toast(`🚀 ${isTos ? "TOS-1A" : "BM-21"} OUT OF ROCKETS! Rearm at Vostok FOB [F] or Garage!`, true);
          return true;
        }
        vs.bm21Rockets--;
        this._remoteFireCd = isTos ? 0.34 : 0.24;
        game.gradFlashTimer = 0.14;
        const spread = isTos ? 14.0 : 22.0;
        const tx = this.mark.gx + (Math.random() - 0.5) * spread * 2;
        const tz = this.mark.gz + (Math.random() - 0.5) * spread * 2;
        const sR = game.indirectFire.solvePlungingBallistics(ox, oy, oz, tx, this.mark.gy, tz, 26.0) || sol;
        if (game._spawnBallisticRocket) {
          game._spawnBallisticRocket(ox, oy, oz, sR.vx, sR.vy, sR.vz, true, null, false);
          const lastR = game.rockets && game.rockets[game.rockets.length - 1];
          if (lastR) {
            lastR.life = sR.tof + 2.5;
            if (isTos) lastR.isThermobaric = true;
          }
        }
        if (mt && mt.tipWorld && mt.dirWorld && game.particles && game.particles.emitMuzzleShockwave) {
          game.particles.emitMuzzleShockwave(mt.tipWorld, mt.dirWorld, game.world, game.weather ? game.weather.weather : "clear", 1.10, true);
        }
        if (game.audio && game.audio.playKatyushaRocket) game.audio.playKatyushaRocket();
        if (game.ui) {
          game.ui.toast(`🚀 ${isTos ? "TOS-1A THERMOBARIC" : "BM-21 GRAD"} FIRED -> ${this.mark.name} (${Math.round(sR.dist)}m • TOF ${sR.tof.toFixed(1)}s • ${vs.bm21Rockets}/${maxR} LEFT)`);
        }
        return true;
      }

      // 3. Landkreuzer P.1000 Ratte -> Twin 280mm SK C/34 Naval Plunging Salvo directly from barrel muzzles!
      if (vid === "p1000_ratte") {
        this._remoteFireCd = 4.2;
        game.t72BarrelRecoil = 1.0;
        game.t72MainFlash = 0.22;
        game.barrelSmokeTimer = 4.5;
        for (let b = 0; b < 2; b++) {
          const tx = this.mark.gx + (Math.random() - 0.5) * 18.0;
          const tz = this.mark.gz + (Math.random() - 0.5) * 18.0;
          const sB = game.indirectFire.solvePlungingBallistics(ox, oy, oz, tx, this.mark.gy, tz, 26.0) || sol;
          if (game._spawnBallisticRocket) {
            game._spawnBallisticRocket(ox, oy, oz, sB.vx, sB.vy, sB.vz, true, null, false);
            const lastR = game.rockets && game.rockets[game.rockets.length - 1];
            if (lastR) {
              lastR.life = sB.tof + 2.5;
              lastR.isSpg152 = true;
              lastR.shellType = "HE-FRAG";
              lastR.isRatte280 = true;
            }
          }
        }
        if (mt && mt.tipWorld && mt.dirWorld && game.particles && game.particles.emitMuzzleShockwave) {
          game.particles.emitMuzzleShockwave(mt.tipWorld, mt.dirWorld, game.world, game.weather ? game.weather.weather : "clear", 1.85, false);
        }
        if (game.audio && game.audio.playTankCannon) game.audio.playTankCannon();
        if (game.ui) {
          game.ui.toast(`💥 P.1000 RATTE TWIN 280mm SALVO -> ${this.mark.name} (${Math.round(sol.dist)}m • TOF ${sol.tof.toFixed(1)}s)`);
        }
        return true;
      }

      return false;
    }

    update(dt, game) {
      if (this._remoteFireCd > 0) this._remoteFireCd = Math.max(0, this._remoteFireCd - dt);

      if (!this.deployed) {
        this._syncHud(game);
        return;
      }

      // Auto-recall if player exits vehicle, dies, switches to unsupported vehicle, or enters plane/boat
      const vid = (game.vehicle && game.vehicle.vState) ? game.vehicle.vState.vehicleId : null;
      if (game.playerDead || game.onFoot || !DRONE_VEHICLES.has(vid) || vid !== this.ownerVid ||
          (game.planes && game.planes.activePlane) || (game.boats && game.boats.activeBoat)) {
        this.recall(game, true);
        return;
      }

      const modalOpen = !!(game.ui && game.ui.activeModal) || !!(game.startMenu && game.startMenu.isOpen);

      // Helicopter-style drone flight controls when in drone view!
      if (this.active && !modalOpen && game.keys) {
        const k = game.keys;
        // W / S = Collective Altitude / Power / Thrust (Climb / Descend)
        const thrustIn = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
        // A / D = Turn drone in place left / right (tail rotor rotation)
        const turnIn = (k.KeyA ? 1 : 0) - (k.KeyD ? 1 : 0);
        // ArrowUp / ArrowDown = Cyclic Pitch Forward / Backward
        const pitchMoveIn = (k.ArrowUp ? 1 : 0) - (k.ArrowDown ? 1 : 0);
        // ArrowLeft / ArrowRight = Cyclic Roll / Strafe Left / Right
        const strafeIn = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);

        const yawRate = 1.65; // rad/s
        this.yaw += turnIn * yawRate * dt;

        const maxHorizSpd = 68.0; // m/s (~245 km/h fast recon scout)
        const maxVertSpd = 38.0;  // m/s climb/descend
        const fwdX = Math.sin(this.yaw);
        const fwdZ = Math.cos(this.yaw);
        const rightX = -fwdZ;
        const rightZ = fwdX;

        const targetVx = (fwdX * pitchMoveIn + rightX * strafeIn) * maxHorizSpd;
        const targetVz = (fwdZ * pitchMoveIn + rightZ * strafeIn) * maxHorizSpd;
        const targetVy = thrustIn * maxVertSpd;

        const dampH = 1.0 - Math.exp(-4.2 * dt);
        const dampV = 1.0 - Math.exp(-5.0 * dt);
        this.vx += (targetVx - this.vx) * dampH;
        this.vz += (targetVz - this.vz) * dampH;
        this.vy += (targetVy - this.vy) * dampV;

        // Visual helicopter pitch/roll banking
        this.pitchVis += (pitchMoveIn * 0.28 - this.pitchVis) * Math.min(1, dt * 8);
        this.rollVis += (-strafeIn * 0.28 - this.rollVis) * Math.min(1, dt * 8);
      } else {
        // Hover smoothly in place when out of view or modal open
        const hoverDamp = Math.exp(-4.5 * dt);
        this.vx *= hoverDamp;
        this.vy *= hoverDamp;
        this.vz *= hoverDamp;
        this.pitchVis *= hoverDamp;
        this.rollVis *= hoverDamp;
      }

      // Integrate global drone position
      this.gx += this.vx * dt;
      this.gy += this.vy * dt;
      this.gz += this.vz * dt;

      // Keep within 6.5 km tactical datalink tether of the artillery vehicle
      const v = game.vehicle;
      const dxRig = this.gx - v.pos.x;
      const dzRig = this.gz - v.pos.z;
      const dRig = Math.hypot(dxRig, dzRig);
      if (dRig > 6500) {
        const s = 6500 / dRig;
        this.gx = v.pos.x + dxRig * s;
        this.gz = v.pos.z + dzRig * s;
      }

      // Enforce ground clearance & max ceiling
      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const groundH = (this.world && this.world.getTerrainInfo)
        ? Math.max(seaL, this.world.getTerrainInfo(this.gx, this.gz, false).height)
        : 0;
      const minY = groundH + 3.5;
      const maxY = groundH + 1200.0;
      if (this.gy < minY) { this.gy = minY; if (this.vy < 0) this.vy = 0; }
      if (this.gy > maxY) { this.gy = maxY; if (this.vy > 0) this.vy = 0; }

      // Update 3D drone mesh (hide slightly in 1st-person optic view so rotors don't block lens)
      if (this._droneGroup && this.world) {
        this._droneGroup.visible = !this.active;
        this.world.toLocal(this.gx, this.gy, this.gz, this._droneGroup.position);
        this._droneGroup.rotation.set(this.pitchVis, this.yaw, this.rollVis, "YXZ");
        for (let i = 0; i < this._rotors.length; i++) {
          this._rotors[i].rotation.y += dt * (i % 2 === 0 ? 38 : -38);
        }
      }

      // Update 3D ground laser mark visual
      if (this._markGroup && this.world) {
        if (this.mark) {
          this._markGroup.visible = true;
          this.world.toLocal(this.mark.gx, this.mark.gy, this.mark.gz, this._markGroup.position);
          this._markPulseT += dt;
          const sc = 1.0 + Math.sin(this._markPulseT * 5.0) * 0.14;
          if (this._markRing) {
            this._markRing.scale.set(sc, 1, sc);
            this._markRing.rotation.z = this._markPulseT * 0.9;
          }
        } else {
          this._markGroup.visible = false;
        }
      }

      this._syncHud(game);
    }

    // Apply drone optic camera when active
    updateCamera(dt, game) {
      if (!this.active || !game || !game.camera || !this.world) return false;
      const cam = game.camera;
      const zoomDef = ZOOM_LEVELS[this.zoomIdx] || ZOOM_LEVELS[0];
      if (Math.abs(cam.fov - zoomDef.fov) > 0.15) {
        cam.fov += (zoomDef.fov - cam.fov) * (1.0 - Math.exp(-12.0 * dt));
        cam.updateProjectionMatrix();
      }
      cam.up.set(0, 1, 0);
      this.world.toLocal(this.gx, this.gy - 0.18, this.gz, cam.position);

      const cp = Math.cos(this.gimbalPitch);
      const sp = Math.sin(this.gimbalPitch);
      const lx = cam.position.x + Math.sin(this.yaw) * cp * 100;
      const ly = cam.position.y + sp * 100;
      const lz = cam.position.z + Math.cos(this.yaw) * cp * 100;
      cam.lookAt(lx, ly, lz);
      return true;
    }

    _syncHud(game) {
      const el = document.getElementById("drone-hud-overlay");
      if (!el) return;
      if (!this.active) {
        if (!el.classList.contains("hidden")) el.classList.add("hidden");
        return;
      }
      if (el.classList.contains("hidden")) el.classList.remove("hidden");

      const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
      const gh = (this.world && this.world.getTerrainInfo)
        ? Math.max(seaL, this.world.getTerrainInfo(this.gx, this.gz, false).height)
        : 0;
      const agl = Math.max(0, Math.round(this.gy - gh));
      const v = game && game.vehicle;
      const dRig = v ? Math.round(Math.hypot(this.gx - v.pos.x, this.gz - v.pos.z)) : 0;
      const zoomLbl = (ZOOM_LEVELS[this.zoomIdx] || ZOOM_LEVELS[0]).label;

      let markInfo = "NO TARGET MARKED — [RMB] ON GROUND TO MARK";
      if (this.mark && v) {
        const md = Math.round(Math.hypot(this.mark.gx - v.pos.x, this.mark.gz - v.pos.z));
        const tof = Math.max(3.6, Math.min(14.5, 2.2 + md / 520));
        const slewErr = Math.round(game.turretSlewErrorDeg || 0);
        const aligned = slewErr <= 4 ? "GUN ALIGNED" : `SLEWING (${slewErr}°)`;
        markInfo = `MARK: ${this.mark.name} • ${md}m • TOF ${tof.toFixed(1)}s • ${aligned}`;
      }

      const altEl = document.getElementById("drone-hud-alt");
      const rigEl = document.getElementById("drone-hud-rig");
      const zoomEl = document.getElementById("drone-hud-zoom");
      const markEl = document.getElementById("drone-hud-mark");
      if (altEl) altEl.textContent = `ALT ${agl}m`;
      if (rigEl) rigEl.textContent = `LINK ${dRig}m / 6500m`;
      if (zoomEl) zoomEl.textContent = `OPTIC ${zoomLbl}`;
      if (markEl) markEl.textContent = markInfo;
    }
  };
})();
