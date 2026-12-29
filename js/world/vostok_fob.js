// ============================================================================
// js/world/vostok_fob.js — v32.65.0 OUTPOST VOSTOK REPAIRABLE ALLIED FOB
//   • Turns Outpost Vostok (-3400, -65700) into a defensible, destructible,
//     and repairable Forward Operating Base for solo & MP Bastion-140 raids:
//       - 2× AK-630M Allied Point-Defense CIWS (intercepts incoming Bastion
//         artillery shells & Geran-140 kamikaze drones within 1,150 m)
//       - 1× Allied Early-Warning Radar Tower (12s strike warning + local ECCM)
//       - 1× Allied Short-Range SAM Pad (engages Bastion UCAVs/Interceptors)
//       - 1× Hardened Command & Repair Terminal ([F] repairs FOB & vehicle,
//         and dispatches Friendly AI A-140M AWACS Orbit at 2,400m for 8 min!)
//   • Static geometry batched via KK.mergeStaticGroup & distance-culled >4.5 km.
// ============================================================================
window.KK = window.KK || {};

KK.VostokFobSystem = class VostokFobSystem {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cx = -3400;
    this.cz = -65700;
    this.root = new THREE.Group();
    this.root.visible = false;
    this.scene.add(this.root);

    this.facilities = []; // { id, kind, label, gx, gy, gz, hp, maxHp, dead, turret, barrelPiv, radarDish, statusLed, fireCd, yaw, pitch }
    this.terminal = null;
    this._tracers = [];
    this._smokeAccum = 0;
    this._ewWarnedAt = -999;
    this._tmpV1 = new THREE.Vector3();

    // Friendly AI AWACS Orbit support (dispatched from Vostok Command Terminal!)
    this.aiAwacs = {
      active: false,
      timer: 0,
      maxTime: 480.0,
      angle: 0,
      gx: -700,
      gy: 2400,
      gz: -66600,
      mesh: null,
      dish: null
    };

    this._buildFob();
  }

  _groundY(gx, gz) {
    return (this.world && this.world.getTerrainInfo)
      ? Math.max(-28, this.world.getTerrainInfo(gx, gz, false).height)
      : 6.0;
  }

  _getMats() {
    if (this._mats) return this._mats;
    this._mats = {
      conc:   new THREE.MeshStandardMaterial({ color: 0x6b747d, roughness: 0.90 }),
      olive:  new THREE.MeshStandardMaterial({ color: 0x3b4d38, roughness: 0.78, metalness: 0.25 }),
      steel:  new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.50, metalness: 0.65 }),
      white:  new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.45, metalness: 0.30 }),
      char:   new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.96, metalness: 0.08 }),
      green:  new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      cyan:   new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      amber:  new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
      tracer: new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    return this._mats;
  }

  _buildFob() {
    const m = this._getMats();
    const addFac = (cfg) => {
      const gx = this.cx + cfg.dx;
      const gz = this.cz + cfg.dz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(gx - this.cx, gy, gz - this.cz);
      const skip = new Set();

      // Reinforced concrete revetment pad
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 2.2, 10), m.conc);
      pad.position.y = 0.6;
      grp.add(pad);

      const turret = new THREE.Group();
      turret.position.y = 1.8;
      grp.add(turret);
      skip.add(turret);

      let barrelPiv = null;
      let radarDish = null;

      if (cfg.kind === "ciws") {
        // AK-630M / Phalanx Allied Point-Defense CIWS
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 2.4, 10), m.olive);
        base.position.y = 1.2; turret.add(base);
        const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 2.6, 10), m.white);
        dome.position.set(0, 3.4, -0.2); turret.add(dome);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), m.white);
        cap.position.set(0, 4.7, -0.2); turret.add(cap);

        barrelPiv = new THREE.Group();
        barrelPiv.position.set(0, 2.6, 0.9);
        turret.add(barrelPiv);
        const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.2, 8), m.steel);
        gun.rotation.x = Math.PI * 0.5;
        gun.position.z = 2.1;
        barrelPiv.add(gun);
      } else if (cfg.kind === "ew_radar") {
        // Allied Early-Warning Phased-Array Radar Tower
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 12.5, 8), m.steel);
        mast.position.y = 6.2; grp.add(mast);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.8, 4.4), m.olive);
        cab.position.set(0, 1.8, -1.5); grp.add(cab);

        radarDish = new THREE.Group();
        radarDish.position.y = 13.0;
        grp.add(radarDish);
        skip.add(radarDish);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.0, 0.55), m.white);
        radarDish.add(panel);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.35, 0.62), m.cyan);
        radarDish.add(strip);
      } else if (cfg.kind === "sam") {
        // Allied Tor/Pantsir Short-Range SAM Pad
        const hull = new THREE.Mesh(new THREE.BoxGeometry(5.8, 2.6, 6.8), m.olive);
        hull.position.y = 1.4; turret.add(hull);
        barrelPiv = new THREE.Group();
        barrelPiv.position.set(0, 3.1, 0);
        turret.add(barrelPiv);
        for (const sx of [-2.4, 2.4]) {
          const pod = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.5, 4.4), m.steel);
          pod.position.set(sx, 0.4, 0.2);
          barrelPiv.add(pod);
        }
        radarDish = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.1, 0.35), m.white);
        radarDish.position.set(0, 4.4, -1.2);
        turret.add(radarDish);
      }

      const led = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), m.green);
      led.position.set(0, cfg.kind === "ew_radar" ? 15.2 : 5.8, 0);
      grp.add(led);
      skip.add(led);

      turret.traverse((o) => skip.add(o));
      if (radarDish) radarDish.traverse((o) => skip.add(o));
      if (KK.mergeStaticGroup) KK.mergeStaticGroup(grp, skip, { castShadow: false, receiveShadow: true });
      this.root.add(grp);

      if (this.world && Array.isArray(this.world.buildingColliders)) {
        this.world.buildingColliders.push({
          minX: gx - 6.5, maxX: gx + 6.5,
          minZ: gz - 6.5, maxZ: gz + 6.5,
          yMin: gy - 1.5, yMax: gy + 6.0,
          label: cfg.label
        });
      }

      this.facilities.push({
        id: cfg.id,
        kind: cfg.kind,
        label: cfg.label,
        gx, gy, gz,
        hp: cfg.hp,
        maxHp: cfg.hp,
        dead: false,
        group: grp,
        turret,
        barrelPiv,
        radarDish,
        statusLed: led,
        range: cfg.range,
        fireCd: 0,
        yaw: 0,
        pitch: 0
      });
    };

    // 2× Allied Point-Defense CIWS on East flank facing Bastion-140
    addFac({ id: "vostok_ciws_1", kind: "ciws", label: "VOSTOK AK-630M CIWS NORTH", dx: 155, dz: -85, hp: 350, range: 1180 });
    addFac({ id: "vostok_ciws_2", kind: "ciws", label: "VOSTOK AK-630M CIWS SOUTH", dx: 155, dz: 85, hp: 350, range: 1180 });
    // 1× Allied Early-Warning Radar Tower
    addFac({ id: "vostok_radar", kind: "ew_radar", label: "VOSTOK EARLY-WARNING RADAR", dx: 80, dz: -115, hp: 300, range: 6500 });
    // 1× Allied Short-Range SAM Pad
    addFac({ id: "vostok_sam", kind: "sam", label: "VOSTOK TOR-M2 SAM PAD", dx: 95, dz: 115, hp: 360, range: 2450 });

    // 5. Hardened Command, Rearm & Repair Terminal Bunker (invulnerable)
    const tx = this.cx + 42, tz = this.cz - 12;
    const ty = this._groundY(tx, tz);
    const tGrp = new THREE.Group();
    tGrp.position.set(tx - this.cx, ty, tz - this.cz);
    const bunker = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.4, 8.2), m.conc);
    bunker.position.y = 2.0; tGrp.add(bunker);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.8, 9.0), m.steel);
    roof.position.y = 4.4; tGrp.add(roof);
    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.8, 0.7), m.cyan);
    consoleBox.position.set(0, 1.6, 4.25); tGrp.add(consoleBox);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 8.5, 6), m.steel);
    beacon.position.set(3.8, 8.2, -2.5); tGrp.add(beacon);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), m.cyan);
    tip.position.set(3.8, 12.6, -2.5); tGrp.add(tip);
    if (KK.mergeStaticGroup) KK.mergeStaticGroup(tGrp, null, { castShadow: false, receiveShadow: true });
    this.root.add(tGrp);

    this.terminal = { gx: tx, gy: ty, gz: tz, label: "VOSTOK FOB COMMAND & REPAIR TERMINAL" };
  }

  _buildAiAwacsMesh() {
    const m = this._getMats();
    const g = new THREE.Group();
    const fuse = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 34, 10), m.white);
    fuse.rotation.x = Math.PI * 0.5; g.add(fuse);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6.2, 10), m.white);
    nose.rotation.x = Math.PI * 0.5; nose.position.z = 20.0; g.add(nose);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(38, 0.65, 6.2), m.white);
    wing.position.set(0, 0.8, -1.0); g.add(wing);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8.8, 5.2), m.white);
    tail.position.set(0, 4.6, -14.5); g.add(tail);
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.45, 3.2), m.white);
    hStab.position.set(0, 8.6, -15.2); g.add(hStab);
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.2, 3.4, 2.2), m.steel);
    pylon.position.set(0, 3.0, -3.2); g.add(pylon);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.75, 16), m.steel);
    dish.position.set(0, 5.0, -3.2); g.add(dish);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 0.9), m.cyan);
    dish.add(rim);
    this.aiAwacs.mesh = g;
    this.aiAwacs.dish = dish;
    this.scene.add(g);
  }

  getAliveCount(kind = null) {
    let n = 0;
    for (let i = 0; i < this.facilities.length; i++) {
      const f = this.facilities[i];
      if (!f.dead && (!kind || f.kind === kind)) n++;
    }
    return n;
  }

  getDamagedCount() {
    let n = 0;
    for (let i = 0; i < this.facilities.length; i++) {
      if (this.facilities[i].dead || this.facilities[i].hp < this.facilities[i].maxHp) n++;
    }
    return n;
  }

  // Called when a Bastion artillery shell or kamikaze drone explodes near Outpost Vostok
  applyBastionImpact(gx, gy, gz, dmg, game) {
    if (Math.hypot(gx - this.cx, gz - this.cz) > 420) return false;
    const m = this._getMats();
    let hitAny = false;
    for (let i = 0; i < this.facilities.length; i++) {
      const f = this.facilities[i];
      if (f.dead) continue;
      const d = Math.hypot(f.gx - gx, f.gz - gz);
      if (d <= 38) {
        const eff = dmg * Math.max(0.35, 1.0 - d / 42);
        f.hp = Math.max(0, f.hp - eff);
        hitAny = true;
        if (f.hp <= 0) {
          f.dead = true;
          if (f.statusLed) f.statusLed.visible = false;
          if (f.turret) {
            f.turret.rotation.z = 0.32;
            f.turret.traverse((o) => {
              if (o.isMesh) {
                if (!o.userData._origMat) o.userData._origMat = o.material;
                o.material = m.char;
              }
            });
          }
          if (game && game.ui) {
            game.ui.toast(`💥 ${f.label} DESTROYED BY BASTION STRIKE! Repair at Vostok FOB Terminal [F]!`, true);
          }
        }
      }
    }
    return hitAny;
  }

  _restoreFacility(f) {
    f.dead = false;
    f.hp = f.maxHp;
    if (f.statusLed) f.statusLed.visible = true;
    if (f.turret) {
      f.turret.rotation.set(0, f.yaw || 0, 0);
      f.turret.traverse((o) => {
        if (o.isMesh && o.userData._origMat) o.material = o.userData._origMat;
      });
    }
  }

  launchAiAwacsOrbit(game) {
    if (!this.aiAwacs.mesh) this._buildAiAwacsMesh();
    this.aiAwacs.active = true;
    this.aiAwacs.timer = this.aiAwacs.maxTime;
    this.aiAwacs.mesh.visible = true;
    if (game) game._awacsEccmActive = true;
    if (game && game.ui) {
      game.ui.toast("📡 ALLIED A-140M AI AWACS ON STATION (2,400m • 8:00) — BASTION EW GHOSTS STRIPPED & ECCM ACTIVE!", false);
    }
  }

  getInteractPrompt(px, py, pz) {
    // 1. Check Command & Repair Terminal
    if (this.terminal && Math.hypot(px - this.terminal.gx, pz - this.terminal.gz) <= 34) {
      const dmgCnt = this.getDamagedCount();
      if (dmgCnt > 0) {
        return { kind: "terminal_repair", label: `🔧 [F] REPAIR VOSTOK FOB (${dmgCnt} DAMAGED) & REARM VEHICLE ($15,000 / FREE IF LOW FUNDS)` };
      }
      if (!this.aiAwacs.active) {
        return { kind: "terminal_awacs", label: `📡 [F] DISPATCH ALLIED AI AWACS ORBIT (8 MIN ECCM ANTI-JAMMING SUPPORT)` };
      }
      const mins = Math.ceil(this.aiAwacs.timer / 60);
      return { kind: "terminal_ready", label: `✅ VOSTOK FOB ONLINE • AI AWACS ORBITING (${mins}m LEFT) • [F] TOP UP VEHICLE` };
    }
    // 2. Check On-Foot Field Repair next to any damaged/destroyed Vostok facility
    for (let i = 0; i < this.facilities.length; i++) {
      const f = this.facilities[i];
      if ((f.dead || f.hp < f.maxHp) && Math.hypot(px - f.gx, pz - f.gz) <= 20) {
        return { kind: "field_repair", fac: f, label: `🔧 [F] FIELD-REPAIR ${f.label} (${Math.round(f.hp)}/${f.maxHp} HP — FREE)` };
      }
    }
    return null;
  }

  tryInteract(game) {
    if (!game) return false;
    const ap = game.planes && game.planes.activePlane;
    const ab = game.boats && game.boats.activeBoat;
    const px = ap ? ap.gx : (ab ? ab.gx : (game.onFoot && game.playerFoot ? game.playerFoot.x : (game.vehicle ? game.vehicle.pos.x : 0)));
    const py = ap ? ap.gy : (ab ? ab.gy : (game.onFoot && game.playerFoot ? game.playerFoot.y : (game.vehicle ? game.vehicle.pos.y : 0)));
    const pz = ap ? ap.gz : (ab ? ab.gz : (game.onFoot && game.playerFoot ? game.playerFoot.z : (game.vehicle ? game.vehicle.pos.z : 0)));
    const prompt = this.getInteractPrompt(px, py, pz);
    if (!prompt) return false;

    if (prompt.kind === "field_repair" && prompt.fac) {
      this._restoreFacility(prompt.fac);
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast(`🔧 ${prompt.fac.label} FIELD-REPAIRED & BACK ONLINE!`);
      return true;
    }

    if (prompt.kind === "terminal_repair") {
      const fee = (game.money || 0) >= 15000 ? 15000 : 0;
      if (fee > 0) game.money -= fee;
      for (let i = 0; i < this.facilities.length; i++) this._restoreFacility(this.facilities[i]);
      if (game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
        for (const k of Object.keys(game.vehicle.vState.health)) game.vehicle.vState.health[k] = 100;
      }
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast(`🔧 VOSTOK FOB FULLY REPAIRED & REARMED!${fee > 0 ? " (-$15,000)" : " (EMERGENCY GRANT)"}`);
      return true;
    }

    if (prompt.kind === "terminal_awacs") {
      this.launchAiAwacsOrbit(game);
      return true;
    }

    if (prompt.kind === "terminal_ready") {
      if (game.vehicle && game.vehicle.vState) {
        const vs = game.vehicle.vState;
        if (vs.health) {
          for (const k of Object.keys(vs.health)) vs.health[k] = 100;
        }
        if (typeof vs.fuel === "number") vs.fuel = 100;
        if (vs.vehicleId === "spg_koalitsiya" || typeof vs.spgShells === "number") vs.spgShells = 32;
        if (vs.vehicleId === "tos1a") vs.bm21Rockets = 24;
        else if (vs.vehicleId === "bm21" || typeof vs.bm21Rockets === "number") vs.bm21Rockets = Math.max(vs.bm21Rockets || 0, 40);
        if (typeof vs.tankShells === "number") vs.tankShells = Math.max(vs.tankShells, 40);
        if (typeof vs.apsRounds === "number") vs.apsRounds = Math.max(vs.apsRounds, 16);
      }
      if (game.boats && game.boats.activeBoat && !game.boats.activeBoat.sunk) {
        const ab = game.boats.activeBoat;
        if (ab.maxHp) ab.hp = ab.maxHp;
        if (ab.spec && ab.spec.hasVlsCruise) ab.vlsAmmo = ab.spec.vlsAmmoMax || 16;
        ab.fireActive = false;
        ab.floodRate = 0;
      }
      if (game.planes && game.planes.activePlane) {
        const ap = game.planes.activePlane;
        if (ap.maxHp) ap.hp = ap.maxHp;
        if (ap.fuelCapacity) ap.fuel = ap.fuelCapacity;
        ap.gearShorn = false;
        ap.gearStress = 0;
        if (ap.spec) {
          if (ap.spec.flaresMax) ap.flares = ap.spec.flaresMax;
          if (ap.spec.ammoCannon) ap.ammoCannon = ap.spec.ammoCannon;
          if (ap.spec.ammoAAM) ap.ammoAAM = ap.spec.ammoAAM;
          if (ap.spec.ammoAGM) ap.ammoAGM = ap.spec.ammoAGM;
          if (ap.spec.ammoBombs) ap.ammoBombs = ap.spec.ammoBombs;
          if (ap.spec.ammoSEAD) ap.ammoSEAD = ap.spec.ammoSEAD;
        }
        if (ap.modules) {
          for (const k of Object.keys(ap.modules)) {
            if (ap.modules[k]) ap.modules[k].hp = ap.modules[k].max || 100;
          }
        }
      }
      if (game.ui) game.ui.toast("🔧 VEHICLE REARMED, REFUELED & REPAIRED AT VOSTOK FOB!");
      return true;
    }
    return false;
  }

  _spawnCiwsTracer(ax, ay, az, bx, by, bz) {
    const m = this._getMats();
    let tr = this._tracers.find((t) => t.life <= 0);
    if (!tr) {
      if (this._tracers.length >= 12) return;
      const geo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 5);
      geo.rotateX(Math.PI * 0.5);
      const mesh = new THREE.Mesh(geo, m.tracer);
      mesh.frustumCulled = false;
      this.scene.add(mesh);
      tr = { mesh, life: 0 };
      this._tracers.push(tr);
    }
    const dist = Math.hypot(bx - ax, by - ay, bz - az) || 1;
    this.world.toLocal((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5, tr.mesh.position);
    this.world.toLocal(bx, by, bz, this._tmpV1);
    tr.mesh.scale.set(1, 1, dist);
    tr.mesh.lookAt(this._tmpV1);
    tr.mesh.visible = true;
    tr.life = 0.09;
  }

  update(dt, focusGx, focusGz, game) {
    const stepDt = Math.min(0.05, Math.max(0.001, dt || 0.016));
    const distVostok = Math.hypot(focusGx - this.cx, focusGz - this.cz);
    const showFob = distVostok < 4500;
    this.root.visible = showFob;
    if (showFob && this.world) {
      this.world.toLocal(this.cx, 0, this.cz, this.root.position);
    }

    // 1. Tick Friendly AI AWACS Orbit (active anywhere in Bastion/Vostok theater!)
    if (this.aiAwacs.active) {
      this.aiAwacs.timer -= stepDt;
      if (this.aiAwacs.timer <= 0) {
        this.aiAwacs.active = false;
        if (this.aiAwacs.mesh) this.aiAwacs.mesh.visible = false;
        if (game && game.ui) game.ui.toast("📡 ALLIED AI AWACS RTB (FUEL LOW) — Re-dispatch at Outpost Vostok Terminal [F]!", true);
      } else {
        this.aiAwacs.angle += stepDt * 0.065;
        const orbCx = -700, orbCz = -66600, orbR = 1650;
        const nx = orbCx + Math.cos(this.aiAwacs.angle) * orbR;
        const nz = orbCz + Math.sin(this.aiAwacs.angle) * orbR;
        const yaw = Math.atan2(nx - this.aiAwacs.gx, nz - this.aiAwacs.gz);
        this.aiAwacs.gx = nx;
        this.aiAwacs.gy = 2400;
        this.aiAwacs.gz = nz;
        if (this.aiAwacs.mesh) {
          this.aiAwacs.mesh.visible = distVostok < 14000;
          if (this.aiAwacs.mesh.visible && this.world) {
            this.world.toLocal(nx, 2400, nz, this.aiAwacs.mesh.position);
            this.aiAwacs.mesh.rotation.set(0, yaw, 0.22);
          }
        }
        if (this.aiAwacs.dish) this.aiAwacs.dish.rotation.y += stepDt * 2.4;
      }
    }

    // Update global ECCM flag (Phase 3 player AWACS can also set game._playerAwacsEccm)
    const radarAlive = this.getAliveCount("ew_radar") > 0;
    if (game) {
      game._vostokEccmActive = radarAlive && distVostok < 4500;
      game._awacsEccmActive = !!(this.aiAwacs.active || game._playerAwacsEccm || game._vostokEccmActive);
    }

    // Fade pooled CIWS tracers
    for (let i = 0; i < this._tracers.length; i++) {
      const tr = this._tracers[i];
      if (tr.life > 0) {
        tr.life -= stepDt;
        if (tr.life <= 0) tr.mesh.visible = false;
      }
    }

    if (!showFob) return;

    const fort = game && game.aiFortress;
    const now = (typeof performance !== "undefined" ? performance.now() : Date.now()) * 0.001;

    // 2. Early-Warning Radar Tower: spin dish & warn of incoming Bastion strikes!
    for (let i = 0; i < this.facilities.length; i++) {
      const f = this.facilities[i];
      if (f.dead) continue;
      if (f.radarDish) f.radarDish.rotation.y += stepDt * (f.kind === "ew_radar" ? 2.2 : 3.4);

      if (f.kind === "ew_radar" && fort && fort.brain) {
        const incomingBarrage = (fort.brain._vostokBarrageLeft || 0) > 0;
        let incomingKamikaze = false;
        const kms = fort.brain.kamikazes;
        if (Array.isArray(kms)) {
          for (let ki = 0; ki < kms.length; ki++) {
            const km = kms[ki];
            if (!km.dead && Math.hypot(km.gx - this.cx, km.gz - this.cz) < 2800) { incomingKamikaze = true; break; }
          }
        }
        if ((incomingBarrage || incomingKamikaze) && (now - this._ewWarnedAt) > 16.0) {
          this._ewWarnedAt = now;
          if (game.ui) {
            game.ui.toast("📡 VOSTOK EARLY-WARNING RADAR: INCOMING BASTION STRIKE TRACKED — AK-630M CIWS ENGAGING!", true);
          }
        }
      }

      // 3. Allied AK-630M CIWS: shoot down incoming Bastion shells & Geran-140 kamikaze drones!
      if (f.kind === "ciws" && fort) {
        f.fireCd -= stepDt;
        if (f.fireCd <= 0) {
          let target = null, tgtKind = null, bestD = f.range;
          // Priority 1: Geran-140 kamikaze drones heading for Vostok
          if (fort.brain && Array.isArray(fort.brain.kamikazes)) {
            for (let k = 0; k < fort.brain.kamikazes.length; k++) {
              const km = fort.brain.kamikazes[k];
              if (km.dead) continue;
              const d = Math.hypot(km.gx - f.gx, km.gy - f.gy, km.gz - f.gz);
              if (d < bestD) { bestD = d; target = km; tgtKind = "kamikaze"; }
            }
          }
          // Priority 2: Incoming Bastion artillery shells
          if (!target && Array.isArray(fort.activeShells)) {
            for (let s = 0; s < fort.activeShells.length; s++) {
              const sh = fort.activeShells[s];
              if (!sh || sh.kind !== "coast") continue;
              const d = Math.hypot(sh.gx - f.gx, sh.gy - f.gy, sh.gz - f.gz);
              if (d < bestD) { bestD = d; target = sh; tgtKind = "shell"; }
            }
          }
          if (target) {
            f._burstCount = (f._burstCount || 0) + 1;
            if (f._burstCount >= 10) {
              f._burstCount = 0;
              f.fireCd = 2.4; // Realistic AK-630M barrel cooling / belt cycle pause (can be saturated by Overmind salvos!)
            } else {
              f.fireCd = 0.24;
            }
            const dx = target.gx - f.gx, dy = target.gy - (f.gy + 4.4), dz = target.gz - f.gz;
            f.yaw = Math.atan2(dx, dz);
            if (f.turret) f.turret.rotation.y = f.yaw;
            if (f.barrelPiv) f.barrelPiv.rotation.x = Math.max(-1.35, Math.min(0.25, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
            this._spawnCiwsTracer(f.gx, f.gy + 4.4, f.gz, target.gx, target.gy, target.gz);
            if (game.audio && game.audio.playKPVTShot) game.audio.playKPVTShot(30, bestD);

            if (tgtKind === "kamikaze") {
              target.hp -= 22;
              if (target.hp <= 0) {
                target.dead = true;
                if (game.particles) game.particles.emitCrashBurst(target.gx, target.gy, target.gz, 2.2, "rock", "clear");
                if (game.ui) game.ui.toast("🛡️ VOSTOK CIWS SHOT DOWN INCOMING GERAN-140 KAMIKAZE!");
                if (fort.brain && fort.brain.recordVostokIntercept) fort.brain.recordVostokIntercept("ciws", game);
              }
            } else if (tgtKind === "shell" && Math.random() < 0.38) {
              // Mid-air shell intercept! Return mesh to Bastion shell pool
              const idx = fort.activeShells.indexOf(target);
              if (idx !== -1) {
                if (target.mesh) {
                  target.mesh.visible = false;
                  if (fort._shellPool && fort._shellPool[target.kind] && fort._shellPool[target.kind].length < 48) {
                    fort._shellPool[target.kind].push(target.mesh);
                  }
                }
                fort.activeShells.splice(idx, 1);
                if (game.particles) game.particles.emitCrashBurst(target.gx, target.gy, target.gz, 1.8, "rock", "clear");
                if (fort.brain && fort.brain.recordVostokIntercept) fort.brain.recordVostokIntercept("ciws_shell", game);
              }
            }
          }
        }
      }

      // 4. Allied Tor-M2 Short-Range SAM Pad: engage Bastion Interceptors & UCAVs chasing players back to Vostok!
      if (f.kind === "sam" && fort) {
        f.fireCd -= stepDt;
        if (f.fireCd <= 0) {
          let airTgt = null, tgtSource = "fortress_drone", bestD = f.range;
          if (fort.brain && Array.isArray(fort.brain.kamikazes)) {
            for (let k = 0; k < fort.brain.kamikazes.length; k++) {
              const km = fort.brain.kamikazes[k];
              if (km.dead) continue;
              const d = Math.hypot(km.gx - f.gx, km.gy - f.gy, km.gz - f.gz);
              if (d < bestD) { bestD = d; airTgt = km; tgtSource = "fortress_kamikaze"; }
            }
          }
          if (!airTgt && Array.isArray(fort.interceptors)) {
            for (let j = 0; j < fort.interceptors.length; j++) {
              const jet = fort.interceptors[j];
              if (jet.dead) continue;
              const d = Math.hypot(jet.gx - f.gx, jet.gy - f.gy, jet.gz - f.gz);
              if (d < bestD) { bestD = d; airTgt = jet; tgtSource = "fortress_interceptor"; }
            }
          }
          if (!airTgt && Array.isArray(fort.drones)) {
            for (let dr = 0; dr < fort.drones.length; dr++) {
              const dObj = fort.drones[dr];
              if (dObj.dead || dObj._standby) continue;
              const d = Math.hypot(dObj.gx - f.gx, dObj.gy - f.gy, dObj.gz - f.gz);
              if (d < bestD) { bestD = d; airTgt = dObj; tgtSource = "fortress_drone"; }
            }
          }
          if (airTgt) {
            f.fireCd = 5.8;
            const dx = airTgt.gx - f.gx, dy = airTgt.gy - (f.gy + 4.8), dz = airTgt.gz - f.gz;
            f.yaw = Math.atan2(dx, dz);
            if (f.turret) f.turret.rotation.y = f.yaw;
            if (game.planes && game.planes._spawnGuidedMissile) {
              const l = Math.hypot(dx, dy, dz) || 1;
              const tgtObj = { id: "fort:" + (airTgt.id || "air"), source: tgtSource, ref: airTgt };
              game.planes._spawnGuidedMissile(f.gx, f.gy + 5.2, f.gz, (dx / l) * 260, Math.max(45, (dy / l) * 260), (dz / l) * 260, "AAM", tgtObj, true, game);
              if (game.audio && game.audio.playMissileLaunch) game.audio.playMissileLaunch(true);
              if (game.ui) game.ui.toast(`🛡️ VOSTOK TOR-M2 SAM ENGAGING ${airTgt.label || (tgtSource === "fortress_kamikaze" ? "GERAN-140 KAMIKAZE" : "HOSTILE AIRCRAFT")}!`);
              if (fort.brain && fort.brain.recordVostokIntercept) fort.brain.recordVostokIntercept("sam", game);
            }
          }
        }
      }
    }

    // 5. Smoke from destroyed Vostok facilities
    this._smokeAccum += stepDt;
    if (this._smokeAccum >= 0.35 && game && game.particles && (!game.perfOpts || game.perfOpts.fxTrails !== false)) {
      this._smokeAccum = 0;
      for (let i = 0; i < this.facilities.length; i++) {
        const f = this.facilities[i];
        if (!f.dead) continue;
        game.particles.emitRGB(f.gx, f.gy + 3.5, f.gz, 0.5, 4.5, 0.3, 0.16, 0.16, 0.18, 3.6, 0.5, 2.6);
      }
    }
  }
};
