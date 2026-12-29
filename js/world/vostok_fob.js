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
      conc:    new THREE.MeshStandardMaterial({ color: 0x6b747d, roughness: 0.90 }),
      concDk:  new THREE.MeshStandardMaterial({ color: 0x47505a, roughness: 0.92 }),
      olive:   new THREE.MeshStandardMaterial({ color: 0x3b4d38, roughness: 0.76, metalness: 0.28 }),
      oliveDk: new THREE.MeshStandardMaterial({ color: 0x263324, roughness: 0.80, metalness: 0.32 }),
      steel:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.46, metalness: 0.72 }),
      gun:     new THREE.MeshStandardMaterial({ color: 0x1f252c, roughness: 0.36, metalness: 0.82 }),
      chrome:  new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.20, metalness: 0.92 }),
      white:   new THREE.MeshStandardMaterial({ color: 0xe2eaf2, roughness: 0.42, metalness: 0.24 }),
      sand:    new THREE.MeshStandardMaterial({ color: 0x8c7b5c, roughness: 0.94, metalness: 0.04 }),
      hazard:  new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.65, metalness: 0.15 }),
      optic:   new THREE.MeshStandardMaterial({ color: 0x0b241c, emissive: 0x0e4d3a, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.88 }),
      char:    new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.96, metalness: 0.08 }),
      green:   new THREE.MeshBasicMaterial({ color: 0x22c55e }),
      cyan:    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
      amber:   new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
      redL:    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
      tracer:  new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
    };
    return this._mats;
  }

  _buildFob() {
    const m = this._getMats();
    const addBox = (p, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      o.position.set(x, y, z);
      if (rx) o.rotation.x = rx;
      if (ry) o.rotation.y = ry;
      if (rz) o.rotation.z = rz;
      p.add(o);
      return o;
    };
    const addCyl = (p, rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      o.position.set(x, y, z);
      if (rx) o.rotation.x = rx;
      if (ry) o.rotation.y = ry;
      if (rz) o.rotation.z = rz;
      p.add(o);
      return o;
    };

    const addFac = (cfg) => {
      const gx = this.cx + cfg.dx;
      const gz = this.cz + cfg.dz;
      const gy = this._groundY(gx, gz);
      const grp = new THREE.Group();
      grp.position.set(gx - this.cx, gy, gz - this.cz);
      const skip = new Set();

      // Reinforced Octagonal Concrete Revetment Pad + Blast Walls + Sandbag Berm + Hazard Trim
      addCyl(grp, 7.6, 8.6, 1.8, 8, m.conc,   0, 0.5, 0);
      addCyl(grp, 7.2, 7.4, 0.25, 8, m.concDk, 0, 1.48, 0);
      addCyl(grp, 2.7, 3.0, 0.45, 12, m.steel, 0, 1.72, 0);
      // 6 perimeter concrete blast-wall segments (leaving entry gap at rear)
      for (let w = 0; w < 6; w++) {
        const a = (w - 2.5) * 0.88;
        const wx = Math.sin(a) * 7.1, wz = Math.cos(a) * 7.1;
        addBox(grp, 3.8, 1.65, 0.62, m.conc,   wx, 2.15, wz, 0, a, 0);
        addBox(grp, 3.85, 0.16, 0.70, m.hazard, wx, 3.02, wz, 0, a, 0);
        addBox(grp, 3.2, 0.75, 0.78, m.sand,   Math.sin(a) * 7.85, 1.72, Math.cos(a) * 7.85, 0, a, 0);
      }
      // Side ammo / power generator cabinet + corner floodlight posts
      addBox(grp, 1.6, 1.2, 1.1, m.oliveDk, -4.6, 2.1, -3.2);
      addBox(grp, 1.2, 0.85, 0.9, m.olive,   4.4, 1.9, -3.4);
      for (const sx of [-5.2, 5.2]) {
        addCyl(grp, 0.08, 0.10, 4.2, 6, m.steel, sx, 3.5, -4.2);
        addBox(grp, 0.55, 0.28, 0.32, m.white, sx, 5.6, -4.1, 0.35, 0, 0);
      }

      const turret = new THREE.Group();
      turret.position.y = 1.85;
      grp.add(turret);
      skip.add(turret);

      let barrelPiv = null;
      let radarDish = null;

      if (cfg.kind === "ciws") {
        // Detailed AK-630M / Centurion C-RAM Point-Defense CIWS:
        // Armored pedestal + cylindrical ammo feed drum + Ku-band tracking radome + EO/IR ball + 6-barrel 30mm gatling!
        addCyl(turret, 1.95, 2.35, 0.55, 14, m.steel,   0, 0.28, 0);
        addCyl(turret, 1.65, 1.85, 1.95, 14, m.olive,   0, 1.48, 0);
        // Side armored gun trunnion cheeks + heavy cylindrical 30mm ammo drum under-mount
        for (const sx of [-1.25, 1.25]) {
          addBox(turret, 0.42, 1.65, 1.55, m.oliveDk, sx, 2.05, 0.15);
        }
        addCyl(turret, 0.92, 0.92, 1.45, 12, m.oliveDk, 0, 1.45, -1.15, 0, 0, Math.PI * 0.5);
        addBox(turret, 0.65, 0.55, 0.95, m.steel,       0, 2.05, -0.55); // Ammo feed chute
        // Iconic White Tall Ku-Band Search/Track Radome (stepped collar + dome + dark nose cap)
        addCyl(turret, 1.28, 1.42, 0.42, 14, m.steel, 0, 2.58, -0.22);
        addCyl(turret, 1.12, 1.22, 2.35, 14, m.white, 0, 3.92, -0.22);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(1.12, 14, 10), m.white);
        cap.position.set(0, 5.10, -0.22); turret.add(cap);
        addCyl(turret, 1.18, 1.18, 0.14, 14, m.steel, 0, 4.95, -0.22);
        // Side FLIR / Optical Tracking Sensor Ball
        addBox(turret, 0.55, 0.24, 0.55, m.steel, 1.52, 2.85, 0.45);
        const eoBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), m.gun);
        eoBall.position.set(1.62, 3.22, 0.52); turret.add(eoBall);
        addBox(turret, 0.24, 0.20, 0.12, m.optic, 1.62, 3.22, 0.92);

        // Elevating 6-Barrel 30mm AO-18 Rotary Gatling Cluster + Binder Rings + Armored Cradle
        barrelPiv = new THREE.Group();
        barrelPiv.position.set(0, 2.55, 0.92);
        turret.add(barrelPiv);
        addBox(barrelPiv, 1.15, 0.96, 1.45, m.gun, 0, 0, 0.35);
        addCyl(barrelPiv, 0.44, 0.48, 0.55, 12, m.steel, 0, 0, 1.25, Math.PI * 0.5, 0, 0);
        // 6 individual rotary barrels arranged in a tight ring
        for (let b = 0; b < 6; b++) {
          const ba = (b / 6) * Math.PI * 2;
          addCyl(barrelPiv, 0.055, 0.062, 3.85, 6, m.gun, Math.cos(ba) * 0.19, Math.sin(ba) * 0.19, 3.15, Math.PI * 0.5, 0, 0);
        }
        // 3 barrel clamping binder rings + flared muzzle collar
        for (const bz of [2.15, 3.45, 4.65]) {
          addCyl(barrelPiv, 0.29, 0.29, 0.14, 12, m.steel, 0, 0, bz, Math.PI * 0.5, 0, 0);
        }
        addCyl(barrelPiv, 0.33, 0.29, 0.26, 12, m.gun, 0, 0, 4.98, Math.PI * 0.5, 0, 0);
      } else if (cfg.kind === "ew_radar") {
        // Detailed Allied Nebo-M / 55Zh6U Early-Warning Phased-Array Radar Complex:
        // Equipment shelter bunker + AC louvers + 4-legged steel lattice mast + rotating 3D AESA array!
        addBox(grp, 5.8, 2.8, 4.6, m.olive,   0, 2.85, -1.8);
        addBox(grp, 6.1, 0.28, 4.9, m.steel,  0, 4.35, -1.8);
        addBox(grp, 1.2, 2.0, 0.16, m.oliveDk, 0, 2.55, 0.52); // Armored shelter door
        for (const sx of [-2.95, 2.95]) {
          addBox(grp, 0.24, 1.15, 1.8, m.gun, sx, 3.1, -1.8); // Cooling louvers
        }
        // 4-legged tapered steel lattice radar tower (from Y=1.8 to Y=13.4)
        const baseW = 3.2, topW = 1.35, baseY = 1.8, topY = 13.4, mh = topY - baseY;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const dx = (topW - baseW) * 0.5 * sx;
            const dz = (topW - baseW) * 0.5 * sz;
            const legLen = Math.hypot(dx, mh, dz);
            const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, legLen, 6), m.steel);
            leg.position.set((baseW + topW) * 0.25 * sx, baseY + mh * 0.5, 1.2 + (baseW + topW) * 0.25 * sz);
            leg.rotation.z = Math.atan2(-dx, mh);
            leg.rotation.x = Math.atan2(dz, mh);
            grp.add(leg);
          }
        }
        for (let t = 0.26; t <= 0.98; t += 0.24) {
          const w = baseW + (topW - baseW) * t;
          addBox(grp, w + 0.35, 0.22, w + 0.35, m.oliveDk, 0, baseY + mh * t, 1.2);
        }

        // Rotating 3D AESA Early-Warning Radar Array + IFF Bar + Rear Transmitter Housing
        radarDish = new THREE.Group();
        radarDish.position.set(0, 14.3, 1.2);
        grp.add(radarDish);
        skip.add(radarDish);
        addCyl(radarDish, 0.55, 0.72, 1.4, 10, m.steel, 0, -0.65, 0);
        addBox(radarDish, 8.4, 3.4, 0.55, m.white,   0, 0.65, 0.25);
        addBox(radarDish, 7.6, 2.8, 0.75, m.oliveDk, 0, 0.65, -0.35); // Rear transceiver housing
        // Horizontal dipole ribs + glowing cyan phased-array emitter strips
        for (let r = -1; r <= 1; r++) {
          addBox(radarDish, 8.0, 0.24, 0.62, m.cyan, 0, 0.65 + r * 0.92, 0.30);
        }
        for (let c = -3; c <= 3; c++) {
          addBox(radarDish, 0.14, 3.2, 0.64, m.steel, c * 1.15, 0.65, 0.28);
        }
        // Top IFF interrogator bar
        addBox(radarDish, 5.2, 0.38, 0.38, m.steel, 0, 2.65, 0.25);
        addBox(radarDish, 4.8, 0.16, 0.44, m.amber, 0, 2.65, 0.28);
      } else if (cfg.kind === "sam") {
        // Detailed Allied Tor-M2 / Pantsir Hybrid Short-Range SAM Complex:
        // Sloped armored turret + twin 6-tube (12×) flanged SAM canisters + hydraulic lift rams + dual radars!
        addCyl(turret, 2.45, 2.75, 0.52, 16, m.steel, 0, 0.26, 0);
        addBox(turret, 5.2, 2.25, 6.2, m.olive,   0, 1.55, -0.15);
        addBox(turret, 4.6, 1.25, 1.35, m.olive,  0, 1.35,  3.15, 0.32, 0, 0); // Sloped front armor
        addBox(turret, 4.8, 0.45, 5.4, m.oliveDk, 0, 2.82, -0.15);
        // Side armored equipment lockers + EO/IR target acquisition ball
        for (const sx of [-2.72, 2.72]) {
          addBox(turret, 0.28, 1.45, 4.6, m.oliveDk, sx, 1.45, -0.25);
        }
        addBox(turret, 0.95, 0.85, 0.95, m.oliveDk, -1.65, 3.25, 1.95);
        addBox(turret, 0.62, 0.42, 0.16, m.optic,   -1.65, 3.28, 2.45);
        // Forward Engagement Phased-Array Dome
        const engDome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 12, 10), m.white);
        engDome.position.set(0, 3.35, 1.85); turret.add(engDome);
        addCyl(turret, 1.02, 1.12, 0.35, 12, m.steel, 0, 2.95, 1.85);

        // Elevating Twin 6-Tube (12×) Cylindrical SAM Launcher Pods + Missile Nosecones + Chrome Lift Rams
        barrelPiv = new THREE.Group();
        barrelPiv.position.set(0, 2.95, -0.15);
        turret.add(barrelPiv);
        for (const sx of [-3.35, 3.35]) {
          addBox(barrelPiv, 1.48, 1.68, 3.45, m.oliveDk, sx, 0.45, -0.15);
          addCyl(barrelPiv, 0.16, 0.18, 1.85, 8, m.chrome, sx * 0.72, -0.45, 1.15, -0.35, 0, 0);
          for (let r = 0; r < 3; r++) {
            for (let c = 0; c < 2; c++) {
              const tx = sx + (c - 0.5) * 0.56;
              const ty = -0.12 + r * 0.56;
              addCyl(barrelPiv, 0.22, 0.24, 4.95, 10, m.olive, tx, ty, 0.15, Math.PI * 0.5, 0, 0);
              addCyl(barrelPiv, 0.25, 0.25, 0.20, 10, m.steel, tx, ty, 2.52, Math.PI * 0.5, 0, 0);
              const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 8), m.white);
              cone.rotation.x = Math.PI * 0.5;
              cone.position.set(tx, ty, 2.74);
              barrelPiv.add(cone);
            }
          }
        }
        // Rotating Rear PESA Acquisition Radar Bar
        radarDish = new THREE.Group();
        radarDish.position.set(0, 4.45, -2.05);
        turret.add(radarDish);
        addCyl(radarDish, 0.28, 0.38, 1.45, 8, m.steel, 0, -0.72, 0);
        addBox(radarDish, 4.4, 1.35, 0.42, m.white, 0, 0.25, 0.12);
        addBox(radarDish, 4.0, 0.24, 0.48, m.cyan,  0, 0.25, 0.18);
        addBox(radarDish, 3.6, 0.95, 0.45, m.oliveDk, 0, 0.25, -0.22);
      }

      const led = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), m.green);
      led.position.set(0, cfg.kind === "ew_radar" ? 17.6 : (cfg.kind === "ciws" ? 7.8 : 7.4), cfg.kind === "ew_radar" ? 1.2 : 0);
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

    // 2× Minor Allied Point-Defense CIWS on East flank facing Bastion-140
    addFac({ id: "vostok_ciws_1", kind: "ciws", label: "VOSTOK AK-630M CIWS NORTH", dx: 155, dz: -85, hp: 220, range: 620 });
    addFac({ id: "vostok_ciws_2", kind: "ciws", label: "VOSTOK AK-630M CIWS SOUTH", dx: 155, dz: 85, hp: 220, range: 620 });
    // 1× Allied Early-Warning Radar Tower
    addFac({ id: "vostok_radar", kind: "ew_radar", label: "VOSTOK EARLY-WARNING RADAR", dx: 80, dz: -115, hp: 300, range: 6500 });
    // 1× Allied Short-Range SAM Pad
    addFac({ id: "vostok_sam", kind: "sam", label: "VOSTOK TOR-M2 SAM PAD", dx: 95, dz: 115, hp: 360, range: 2450 });

    // 5. Hardened Command, Rearm & Repair Terminal Bunker (invulnerable)
    const tx = this.cx + 42, tz = this.cz - 12;
    const ty = this._groundY(tx, tz);
    const tGrp = new THREE.Group();
    tGrp.position.set(tx - this.cx, ty, tz - this.cz);
    // Concrete foundation slab + fortified main bunker + steel overhang roof
    addBox(tGrp, 13.5, 0.8, 11.2, m.concDk, 0, 0.2, 0);
    addBox(tGrp, 11.2, 4.4, 8.6,  m.conc,   0, 2.5, 0);
    addBox(tGrp, 12.2, 0.85, 9.6, m.steel,  0, 4.95, 0);
    // Sandbagged roof parapet + reinforced wall buttresses
    for (const sx of [-5.2, 0, 5.2]) {
      addBox(tGrp, 0.75, 4.4, 0.95, m.concDk, sx, 2.5,  4.45);
      addBox(tGrp, 0.75, 4.4, 0.95, m.concDk, sx, 2.5, -4.45);
    }
    addBox(tGrp, 11.8, 0.65, 0.75, m.sand, 0, 5.65,  4.35);
    addBox(tGrp, 11.8, 0.65, 0.75, m.sand, 0, 5.65, -4.35);
    // Recessed steel blast door + illuminated cyan tactical terminal kiosk
    addBox(tGrp, 2.2, 3.0, 0.35, m.steel, -3.0, 2.0, 4.32);
    addBox(tGrp, 3.2, 2.4, 0.75, m.gun,    1.2, 1.85, 4.45);
    addBox(tGrp, 2.7, 1.5, 0.14, m.cyan,   1.2, 2.05, 4.82);
    addBox(tGrp, 2.7, 0.16, 0.20, m.amber, 1.2, 1.12, 4.82);
    // Rooftop Satellite Dish + Tall Lattice Comm Beacon Mast
    addCyl(tGrp, 0.25, 0.35, 1.6, 8, m.steel, -3.2, 6.1, -1.8);
    const satDish = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 0.35, 0.65, 14), m.white);
    satDish.position.set(-3.2, 7.1, -1.5); satDish.rotation.x = 0.65; tGrp.add(satDish);
    addCyl(tGrp, 0.16, 0.28, 9.5, 6, m.steel, 4.0, 9.6, -2.6);
    addBox(tGrp, 2.6, 0.14, 0.14, m.steel, 4.0, 12.2, -2.6);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), m.cyan);
    tip.position.set(4.0, 14.5, -2.6); tGrp.add(tip);
    // Exterior olive ammo/fuel supply pallets
    addBox(tGrp, 2.2, 1.05, 1.8, m.olive,  6.4, 1.05, 2.2);
    addBox(tGrp, 2.2, 0.95, 1.8, m.oliveDk, 6.4, 2.05, 2.2);
    for (const dx of [-0.5, 0.5]) {
      addCyl(tGrp, 0.38, 0.38, 1.15, 8, m.hazard, -6.5 + dx, 1.1, 2.4);
    }
    if (KK.mergeStaticGroup) KK.mergeStaticGroup(tGrp, null, { castShadow: false, receiveShadow: true });
    this.root.add(tGrp);

    this.terminal = { gx: tx, gy: ty, gz: tz, label: "VOSTOK FOB COMMAND & REPAIR TERMINAL" };
  }

  _buildAiAwacsMesh() {
    const m = this._getMats();
    const g = new THREE.Group();
    const addBox = (p, w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      o.position.set(x, y, z);
      if (rx) o.rotation.x = rx;
      if (ry) o.rotation.y = ry;
      if (rz) o.rotation.z = rz;
      p.add(o);
      return o;
    };
    const addCyl = (p, rt, rb, h, seg, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
      o.position.set(x, y, z);
      if (rx) o.rotation.x = rx;
      if (ry) o.rotation.y = ry;
      if (rz) o.rotation.z = rz;
      p.add(o);
      return o;
    };

    // Detailed A-50 / A-140M "Mainstay" Allied AI AWACS:
    // Tapered fuselage + glazed cockpit + nose radome + swept high wings + 4 turbofan pods + T-tail + rotating rotodome!
    addCyl(g, 1.85, 1.95, 32.0, 14, m.white, 0, 0, 0, Math.PI * 0.5, 0, 0);
    addCyl(g, 0.95, 1.85, 5.8,  14, m.white, 0, -0.15, 18.8, Math.PI * 0.5, 0, 0);
    const noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.96, 12, 10), m.steel);
    noseCap.scale.set(1, 1, 1.6); noseCap.position.set(0, -0.25, 21.8); g.add(noseCap);
    // Glazed dark cockpit windshield wrap
    addBox(g, 2.35, 0.85, 2.4, m.optic, 0, 0.72, 17.6, 0.24, 0, 0);
    // Tapered tail cone + dorsal avionics spine
    addCyl(g, 1.85, 0.45, 9.2, 12, m.white, 0, 0.45, -20.2, Math.PI * 0.5, 0, 0);
    addBox(g, 1.15, 0.75, 22.0, m.steel, 0, 2.05, -2.5);
    // Swept high-mounted main wings + 4 underwing turbofan pods + wingtip nav lights
    for (const sx of [-1, 1]) {
      addBox(g, 22.0, 0.62, 5.8, m.white, sx * 10.6, 1.25, -2.2, 0, sx * -0.24, sx * -0.04);
      addBox(g, 0.65, 0.45, 2.2, sx < 0 ? m.redL : m.green, sx * 21.6, 0.85, -5.0);
      for (const [ex, ez] of [[6.8, -0.4], [13.2, -2.2]]) {
        addBox(g, 0.52, 1.45, 2.8, m.steel, sx * ex, 0.45, ez); // Pylon
        addCyl(g, 0.95, 0.88, 4.8, 12, m.white, sx * ex, -0.45, ez + 0.5, Math.PI * 0.5, 0, 0);
        addCyl(g, 0.78, 0.78, 0.35, 10, m.gun,  sx * ex, -0.45, ez + 2.9, Math.PI * 0.5, 0, 0);
        addCyl(g, 0.68, 0.82, 0.95, 10, m.steel, sx * ex, -0.45, ez - 2.1, Math.PI * 0.5, 0, 0);
      }
    }
    // Swept T-Tail vertical fin + high horizontal stabilizer
    addBox(g, 0.72, 9.8, 6.2, m.white, 0, 5.2, -19.2, -0.24, 0, 0);
    addBox(g, 15.6, 0.48, 3.6, m.white, 0, 9.6, -21.2);
    // Twin angled rotodome support struts + rotating 10.8m Shmel-M AESA Saucer Radome
    for (const sx of [-1.45, 1.45]) {
      addBox(g, 0.48, 4.4, 2.6, m.steel, sx, 3.2, -5.2, 0, 0, sx * -0.18);
    }
    const dish = new THREE.Group();
    dish.position.set(0, 5.65, -5.2);
    addCyl(dish, 5.4, 5.4, 0.85, 20, m.white, 0, 0, 0);
    addCyl(dish, 4.6, 5.4, 0.42, 20, m.steel, 0, 0.55, 0);
    addBox(dish, 10.6, 0.48, 1.35, m.gun,  0, 0.05, 0);
    addBox(dish, 10.2, 0.24, 0.45, m.cyan, 0, 0.12, 0.62);
    g.add(dish);
    if (KK.mergeStaticGroup) KK.mergeStaticGroup(g, new Set([dish]), { castShadow: false, receiveShadow: false });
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
            if (f._burstCount >= 6) {
              f._burstCount = 0;
              f.fireCd = 3.8; // Minor point-defense CIWS overheats quickly under saturation!
            } else {
              f.fireCd = 0.42;
            }
            const dx = target.gx - f.gx, dy = target.gy - (f.gy + 4.4), dz = target.gz - f.gz;
            f.yaw = Math.atan2(dx, dz);
            if (f.turret) f.turret.rotation.y = f.yaw;
            if (f.barrelPiv) f.barrelPiv.rotation.x = Math.max(-1.35, Math.min(0.25, -Math.atan2(dy, Math.hypot(dx, dz) || 1)));
            this._spawnCiwsTracer(f.gx, f.gy + 4.4, f.gz, target.gx, target.gy, target.gz);
            if (game.audio && game.audio.playKPVTShot) game.audio.playKPVTShot(30, bestD);

            if (tgtKind === "kamikaze") {
              target.hp -= 14;
              if (target.hp <= 0) {
                target.dead = true;
                if (game.particles) game.particles.emitCrashBurst(target.gx, target.gy, target.gz, 2.2, "rock", "clear");
                if (game.ui) game.ui.toast("🛡️ VOSTOK CIWS SHOT DOWN INCOMING GERAN-140 KAMIKAZE!");
                if (fort.brain && fort.brain.recordVostokIntercept) fort.brain.recordVostokIntercept("ciws", game);
              }
            } else if (tgtKind === "shell" && Math.random() < 0.16) {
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
