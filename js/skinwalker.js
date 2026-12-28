// ============================================================================
// js/skinwalker.js (v14.2) — The Skinwalker (Deer-Ramming Karma Horror!)
// Zero HUD warning text — experienced drivers must read its uncanny tells:
//   • Unnaturally tall, emaciated & hunched with exposed ribcage, jagged spine,
//     elongated clawed forelimbs, inverted rear hocks, asymmetrical broken antlers,
//     unhinged needle-toothed jaw & forward-facing pale glowing predator eyes.
//   • Never flees—turns ONLY its head at a broken angle to stare, then glides
//     straight toward your headlights!
//   • Ambush (< 7.5m): Snaps upright, unhinges jaw, latches onto driver-side
//     window for 3.0s with deafening shriek & horror vignette, then flings rig!
// ============================================================================
window.KK = window.KK || {};

KK.SkinwalkerManager = class SkinwalkerManager {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.deerKills = 0;
    this.state = "dormant"; // dormant | disguised | stalk | grab | flee
    this.gx = 2500; this.gy = 20; this.gz = 400;
    this.yaw = 0;
    this.grabTimer = 0;
    this.fleeTimer = 0;
    this.spawnCooldown = 0;
    this.phase = 0;
    this.isGrabbing = false;
    this._isFlir = false;
    this._netSyncCd = 0;
    this._lastNetState = "dormant";
    this._tmpFwd = new THREE.Vector3();
    this._tmpSideOff = new THREE.Vector3();
    this.remoteSkinwalkers = new Map(); // peerId -> { rig, state, gx, gy, gz, yaw, tx, ty, tz, tyaw, phase, lastSeen }

    this._initSharedAssets();
    this._buildMesh();
  }

  _initSharedAssets() {
    // Shared materials & geometries across local + remote rigs (zero GPU leaks!)
    this.matFur   = new THREE.MeshStandardMaterial({ color: 0x3b2c22, roughness: 0.96 });
    this.matHide  = new THREE.MeshStandardMaterial({ color: 0x6b5c50, roughness: 0.92 });
    this.matPale  = new THREE.MeshStandardMaterial({ color: 0xb8ad9e, roughness: 0.86 });
    this.matSkull = new THREE.MeshStandardMaterial({ color: 0xded6c8, roughness: 0.78 });
    this.matDark  = new THREE.MeshStandardMaterial({ color: 0x0d0909, roughness: 0.98 });
    this.matGore  = new THREE.MeshStandardMaterial({ color: 0x380d0d, roughness: 0.72 });
    this.matWire  = new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: 0.85, metalness: 0.45 });
    this.matEye   = new THREE.MeshBasicMaterial({ color: 0xf4fcff });

    this._geo = {
      chest:     new THREE.BoxGeometry(0.46, 0.48, 0.88),
      waist:     new THREE.BoxGeometry(0.24, 0.24, 0.72),
      pelvis:    new THREE.BoxGeometry(0.38, 0.34, 0.42),
      rib:       new THREE.BoxGeometry(0.52, 0.055, 0.055),
      spine:     new THREE.ConeGeometry(0.042, 0.16, 4),
      neckLow:   new THREE.BoxGeometry(0.18, 0.56, 0.20),
      neckHigh:  new THREE.BoxGeometry(0.15, 0.44, 0.16),
      cranium:   new THREE.BoxGeometry(0.27, 0.24, 0.34),
      snoutTop:  new THREE.BoxGeometry(0.19, 0.14, 0.38),
      nasal:     new THREE.BoxGeometry(0.08, 0.08, 0.10),
      jaw:       new THREE.BoxGeometry(0.17, 0.08, 0.34),
      tooth:     new THREE.ConeGeometry(0.014, 0.075, 4),
      socket:    new THREE.BoxGeometry(0.085, 0.085, 0.06),
      eye:       new THREE.SphereGeometry(0.030, 6, 6),
      ear:       new THREE.ConeGeometry(0.055, 0.24, 4),
      antMain:   new THREE.CylinderGeometry(0.016, 0.034, 0.95, 5),
      antTine:   new THREE.CylinderGeometry(0.010, 0.020, 0.46, 5),
      antFork:   new THREE.CylinderGeometry(0.008, 0.014, 0.30, 5),
      wireRing:  new THREE.TorusGeometry(0.09, 0.008, 4, 8),
      armUp:     new THREE.BoxGeometry(0.11, 0.74, 0.11),
      armLow:    new THREE.BoxGeometry(0.085, 0.84, 0.085),
      claw:      new THREE.ConeGeometry(0.016, 0.24, 4),
      legUp:     new THREE.BoxGeometry(0.13, 0.72, 0.14),
      legMid:    new THREE.BoxGeometry(0.095, 0.76, 0.095),
      hoof:      new THREE.BoxGeometry(0.10, 0.10, 0.14)
    };
  }

  _createSkinwalkerRig() {
    const grp = new THREE.Group();
    const g = this._geo;

    const bodyPivot = new THREE.Group();
    bodyPivot.position.y = 1.46;
    grp.add(bodyPivot);

    // Emaciated, hunched predator torso: broad bony chest + starved pinched waist + pelvis
    const chest = new THREE.Mesh(g.chest, this.matFur);
    chest.position.set(0, 0.06, 0.38);
    chest.rotation.x = 0.14;
    chest.castShadow = true;
    bodyPivot.add(chest);

    const waist = new THREE.Mesh(g.waist, this.matHide);
    waist.position.set(0, 0.02, -0.26);
    waist.rotation.x = -0.10;
    bodyPivot.add(waist);

    const pelvis = new THREE.Mesh(g.pelvis, this.matFur);
    pelvis.position.set(0, -0.02, -0.66);
    pelvis.castShadow = true;
    bodyPivot.add(pelvis);

    // Exposed calcified ribs jutting through sloughing hide
    for (let i = 0; i < 6; i++) {
      const rz = 0.62 - i * 0.16;
      const rib = new THREE.Mesh(g.rib, this.matPale);
      rib.position.set(0, -0.02 - i * 0.012, rz);
      rib.scale.set(1.0 - i * 0.05, 1.0, 1.0);
      bodyPivot.add(rib);
    }

    // Jagged protruding dorsal spine ridges
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Mesh(g.spine, this.matSkull);
      sp.position.set(0, 0.30 - i * 0.015, 0.66 - i * 0.19);
      sp.rotation.x = -0.35;
      bodyPivot.add(sp);
    }

    // Elongated, twisted two-segment neck
    const neckPivot = new THREE.Group();
    neckPivot.position.set(0, 0.22, 0.78);
    bodyPivot.add(neckPivot);

    const neckLow = new THREE.Mesh(g.neckLow, this.matFur);
    neckLow.position.set(0, 0.24, 0.10);
    neckLow.rotation.x = 0.34;
    neckPivot.add(neckLow);

    const neckHigh = new THREE.Mesh(g.neckHigh, this.matHide);
    neckHigh.position.set(0, 0.62, 0.22);
    neckHigh.rotation.x = 0.12;
    neckPivot.add(neckHigh);

    // Gaunt bleached elk/deer skull + unhinged predatory jaw
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.84, 0.28);
    neckPivot.add(headPivot);

    const cranium = new THREE.Mesh(g.cranium, this.matSkull);
    cranium.position.set(0, 0.05, 0.10);
    headPivot.add(cranium);

    const snoutTop = new THREE.Mesh(g.snoutTop, this.matSkull);
    snoutTop.position.set(0, 0.01, 0.38);
    headPivot.add(snoutTop);

    const nasal = new THREE.Mesh(g.nasal, this.matDark);
    nasal.position.set(0, 0.04, 0.55);
    headPivot.add(nasal);

    const throat = new THREE.Mesh(g.nasal, this.matGore);
    throat.position.set(0, -0.08, 0.26);
    throat.scale.set(1.8, 1.4, 2.2);
    headPivot.add(throat);

    // Upper needle-like teeth
    for (let t = 0; t < 5; t++) {
      const tz = 0.28 + t * 0.065;
      for (const tx of [-0.072, 0.072]) {
        const tooth = new THREE.Mesh(g.tooth, this.matSkull);
        tooth.position.set(tx, -0.075, tz);
        tooth.rotation.x = Math.PI;
        headPivot.add(tooth);
      }
    }

    // Articulated lower jaw (unhinges wide during stalk & grab!)
    const jawPivot = new THREE.Group();
    jawPivot.position.set(0, -0.06, 0.18);
    headPivot.add(jawPivot);

    const jawBone = new THREE.Mesh(g.jaw, this.matSkull);
    jawBone.position.set(0, -0.04, 0.18);
    jawPivot.add(jawBone);

    for (let t = 0; t < 4; t++) {
      const tz = 0.10 + t * 0.065;
      for (const tx of [-0.062, 0.062]) {
        const tooth = new THREE.Mesh(g.tooth, this.matSkull);
        tooth.position.set(tx, 0.015, tz);
        jawPivot.add(tooth);
      }
    }

    // Sunken black sockets + dead-on forward-facing glowing predator eyes
    for (const ex of [-0.088, 0.088]) {
      const sock = new THREE.Mesh(g.socket, this.matDark);
      sock.position.set(ex, 0.08, 0.26);
      headPivot.add(sock);
      const eye = new THREE.Mesh(g.eye, this.matEye);
      eye.position.set(ex, 0.08, 0.295);
      headPivot.add(eye);
    }

    // Tattered drooping ears
    for (const ax of [-1, 1]) {
      const ear = new THREE.Mesh(g.ear, this.matFur);
      ear.position.set(ax * 0.17, 0.14, 0.02);
      ear.rotation.z = -ax * 1.15;
      ear.rotation.x = -0.25;
      headPivot.add(ear);
    }

    // Asymmetrical shattered antlers with tangled dark barbed wire
    for (const ax of [-1, 1]) {
      const isLeft = (ax < 0);
      const ant = new THREE.Mesh(g.antMain, this.matSkull);
      ant.position.set(ax * 0.17, 0.48, 0.02);
      ant.rotation.z = -ax * (isLeft ? 0.48 : 0.36);
      ant.rotation.x = isLeft ? -0.14 : -0.26;
      ant.scale.y = isLeft ? 1.12 : 0.86;
      headPivot.add(ant);

      const tine = new THREE.Mesh(g.antTine, this.matSkull);
      tine.position.set(ax * 0.32, 0.62, 0.16);
      tine.rotation.x = 0.58;
      tine.rotation.z = -ax * 0.24;
      headPivot.add(tine);

      const fork = new THREE.Mesh(g.antFork, this.matSkull);
      fork.position.set(ax * 0.38, 0.82, -0.06);
      fork.rotation.x = -0.45;
      fork.rotation.z = -ax * 0.55;
      headPivot.add(fork);

      const wire = new THREE.Mesh(g.wireRing, this.matWire);
      wire.position.set(ax * 0.24, 0.52, 0.08);
      wire.rotation.set(0.6, ax * 0.4, 0.3);
      headPivot.add(wire);
    }

    // Elongated, multi-jointed clawed forelimbs (human-like gnarled hands)
    const makeForelimb = (lx) => {
      const piv = new THREE.Group();
      piv.position.set(lx, -0.12, 0.62);
      const upper = new THREE.Mesh(g.armUp, this.matHide);
      upper.position.set(0, -0.34, 0.04);
      upper.rotation.x = 0.16;
      upper.castShadow = true;
      piv.add(upper);

      const lower = new THREE.Mesh(g.armLow, this.matDark);
      lower.position.set(0, -0.98, 0.14);
      lower.rotation.x = -0.12;
      piv.add(lower);

      // Splayed 4-clawed hand
      for (let c = 0; c < 4; c++) {
        const cl = new THREE.Mesh(g.claw, this.matSkull);
        cl.position.set((c - 1.5) * 0.032, -1.42, 0.16 + (c === 1 || c === 2 ? 0.03 : 0));
        cl.rotation.x = Math.PI + 0.28;
        cl.rotation.z = (c - 1.5) * 0.14;
        piv.add(cl);
      }
      bodyPivot.add(piv);
      return piv;
    };

    // Inverted, backward-jointed rear hocks with cloven hooves
    const makeRearLeg = (lx) => {
      const piv = new THREE.Group();
      piv.position.set(lx, -0.16, -0.64);
      const upper = new THREE.Mesh(g.legUp, this.matFur);
      upper.position.set(0, -0.32, 0.12);
      upper.rotation.x = -0.36;
      upper.castShadow = true;
      piv.add(upper);

      const lower = new THREE.Mesh(g.legMid, this.matDark);
      lower.position.set(0, -0.94, -0.06);
      lower.rotation.x = 0.34;
      piv.add(lower);

      const hoof = new THREE.Mesh(g.hoof, this.matDark);
      hoof.position.set(0, -1.32, 0.08);
      piv.add(hoof);

      bodyPivot.add(piv);
      return piv;
    };

    const legFL = makeForelimb(-0.26);
    const legFR = makeForelimb( 0.26);
    const legRL = makeRearLeg(-0.22);
    const legRR = makeRearLeg( 0.22);

    grp.visible = false;
    this.scene.add(grp);
    return { mesh: grp, bodyPivot, neckPivot, headPivot, jawPivot, legFL, legFR, legRL, legRR, matEye: this.matEye };
  }

  _buildMesh() {
    const rig = this._createSkinwalkerRig();
    this.mesh = rig.mesh;
    this.bodyPivot = rig.bodyPivot;
    this.neckPivot = rig.neckPivot;
    this.headPivot = rig.headPivot;
    this.headGroup = rig.headPivot; // Alias for cinematic trailer compatibility
    this.jawPivot = rig.jawPivot;
    this.legFL = rig.legFL;
    this.legFR = rig.legFR;
    this.legRL = rig.legRL;
    this.legRR = rig.legRR;
  }

  recordDeerKill(gx, gz, vehicle = null) {
    this.deerKills++;
    // Completely silent — ZERO warning text! After 3+ deer kills it quietly manifests ahead of your headlights!
    if (this.deerKills >= 3 && this.state === "dormant" && this.spawnCooldown <= 0) {
      this.spawnNear(gx, gz, vehicle);
    }
  }

  spawnNear(px, pz, vehicle = null) {
    let sx, sz;
    if (vehicle && vehicle.quat) {
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(vehicle.quat);
      const ahead = 52 + Math.random() * 24;
      const side = (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 14);
      sx = vehicle.pos.x + fwd.x * ahead - fwd.z * side;
      sz = vehicle.pos.z + fwd.z * ahead + fwd.x * side;
    } else {
      const ang = Math.random() * Math.PI * 2;
      const dist = 52 + Math.random() * 28;
      sx = px + Math.cos(ang) * dist;
      sz = pz + Math.sin(ang) * dist;
    }
    if (this.world.isDryInland && !this.world.isDryInland(sx, sz, 7.0, 6.0)) return false;
    this.gx = sx;
    this.gz = sz;
    this.gy = this.world.getTerrainInfo(this.gx, this.gz, false).height;
    this.state = "disguised";
    this.isGrabbing = false;
    this.mesh.visible = true;
    return true;
  }

  applyHit(gx, gy, gz, audio, network = null) {
    if (this.state !== "dormant" && this.state !== "flee") {
      const rad = this.state === "grab" ? 12.0 : 4.5;
      if (Math.hypot(this.gx - gx, this.gz - gz) < rad && Math.abs(this.gy - gy) < 8.0) {
        this.repel(audio);
        return { hit: true };
      }
    }
    // Check remote comrades' Skinwalkers so you can shoot them off your friend's window!
    for (const [pid, rsw] of this.remoteSkinwalkers.entries()) {
      if (rsw.state === "dormant" || rsw.state === "flee") continue;
      const rad = rsw.state === "grab" ? 12.0 : 5.0;
      if (Math.hypot(rsw.gx - gx, rsw.gz - gz) < rad && Math.abs(rsw.gy - gy) < 8.5) {
        rsw.state = "flee";
        if (audio) audio.playCryptidSound("skinwalker_shriek");
        if (network) network.send({ type: "skinwalker_repel", ownerPeerId: pid });
        return { hit: true, savedPeerId: pid };
      }
    }
    return { hit: false };
  }

  syncRemote(peerId, msg, audio, localVehicle) {
    if (!peerId || !msg) return;
    if (msg.state === "dormant") {
      this.removeRemote(peerId);
      return;
    }
    let rsw = this.remoteSkinwalkers.get(peerId);
    if (!rsw) {
      rsw = {
        rig: this._createSkinwalkerRig(),
        state: msg.state, gx: msg.gx || 0, gy: msg.gy || 0, gz: msg.gz || 0, yaw: msg.yaw || 0,
        tx: msg.gx || 0, ty: msg.gy || 0, tz: msg.gz || 0, tyaw: msg.yaw || 0,
        phase: 0, lastSeen: performance.now()
      };
      this.remoteSkinwalkers.set(peerId, rsw);
    }
    const prevState = rsw.state;
    rsw.state = msg.state;
    rsw.tx = msg.gx; rsw.ty = msg.gy; rsw.tz = msg.gz; rsw.tyaw = msg.yaw || 0;
    rsw.lastSeen = performance.now();
    if ((rsw.state === "grab" || rsw.state === "flee") && prevState !== rsw.state && audio && localVehicle) {
      if (Math.hypot(localVehicle.pos.x - rsw.tx, localVehicle.pos.z - rsw.tz) < 260) {
        audio.playCryptidSound("skinwalker_shriek");
      }
    }
  }

  removeRemote(peerId) {
    const rsw = this.remoteSkinwalkers.get(peerId);
    if (rsw) {
      this.scene.remove(rsw.rig.mesh);
      this.remoteSkinwalkers.delete(peerId);
    }
  }

  repel(audio) {
    if (this.state === "dormant" || this.state === "flee") return;
    this.state = "flee";
    this.isGrabbing = false;
    this.fleeTimer = 28.0;
    this.grabTimer = 0;
    this.spawnCooldown = 120.0;
    if (audio) audio.playCryptidSound("skinwalker_shriek");
  }

  setThermalMode(isFlir) {
    // Uncanny FLIR tell: Normal deer glow warm white; Skinwalker stays eerily cold with cyan eyes!
    this._isFlir = !!isFlir;
    if (this.matEye) this.matEye.color.setHex(this._isFlir ? 0x00f5ff : 0xf4fcff);
  }

  _findNearestBoulderOrCliff(px, pz) {
    let best = null, bestD = 160;
    if (this.world.activeColliders) {
      for (const c of this.world.activeColliders) {
        if (c.broken) continue;
        if (c.type === "boulder" || c.type === "rock" || c.r > 1.2) {
          const d = Math.hypot(c.x - px, c.z - pz);
          if (d > 6 && d < bestD) { bestD = d; best = { x: c.x, z: c.z }; }
        }
      }
    }
    return best;
  }

  update(dt, vehicle, particles, audio, hazards, game) {
    const ov = document.getElementById("skinwalker-overlay");
    if (this.spawnCooldown > 0) this.spawnCooldown = Math.max(0, this.spawnCooldown - dt);

    const px = vehicle.pos.x, py = vehicle.pos.y, pz = vehicle.pos.z;
    this._updateRemoteAndBroadcast(dt, px, pz, hazards, audio, game);
    const bw = this.world.getBiomeWeights(px, pz);
    const inWoods = (bw.taiga > 0.30 || bw.rust > 0.35);
    const inSanctuary = (game.fatApeFarm && game.fatApeFarm.isInsideSanctuary(px, pz, 30)) ||
                        (game.buttonsMesa && game.buttonsMesa.isInsideSanctuary(px, pz, 30)) ||
                        !!(game.housingDistrict && game.housingDistrict.isInsideSanctuary && game.housingDistrict.isInsideSanctuary(px, pz));

    if ((this.state === "disguised" || this.state === "stalk" || this.state === "grab") && hazards && hazards.flares) {
      for (const fl of hazards.flares) {
        if (Math.hypot(fl.gx - this.gx, fl.gz - this.gz) < 28) {
          this.repel(audio);
          break;
        }
      }
    }

    if (this.state === "dormant") {
      this.isGrabbing = false;
      this.mesh.visible = false;
      if (ov) ov.classList.remove("active");
      if (game && !game.tutorialComplete) return;
      if (this.deerKills >= 3 && this.spawnCooldown <= 0 && inWoods && !inSanctuary && Math.random() < dt * 0.14) {
        const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(vehicle.quat);
        const side = (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 14);
        const sxW = px + fwd.x * 58 - fwd.z * side, szW = pz + fwd.z * 58 + fwd.x * side;
        if (this.world.isDryInland && !this.world.isDryInland(sxW, szW, 7.0, 6.0)) return;
        this.gx = sxW;
        this.gz = szW;
        this.gy = this.world.getTerrainInfo(this.gx, this.gz, false).height;
        this.state = "disguised";
        this.mesh.visible = true;
      }
      return;
    }

    if (this.state === "flee") {
      this.isGrabbing = false;
      if (ov) ov.classList.remove("active");
      this.fleeTimer -= dt;
      const fAng = Math.atan2(this.gx - px, this.gz - pz);
      this.yaw = fAng;
      const fnx = this.gx + Math.sin(fAng) * 22 * dt, fnz = this.gz + Math.cos(fAng) * 22 * dt;
      if (!this.world.isDryInland || this.world.isDryInland(fnx, fnz, 6.0, 6.0)) { this.gx = fnx; this.gz = fnz; } else { this.state = "dormant"; this.mesh.visible = false; return; }
      if (this.world.resolveBuildingCollision) {
        const bSw = this.world.resolveBuildingCollision(this.gx, this.gz, this.gy, 1.1, 2.4);
        if (bSw.hit) { this.gx = bSw.x; this.gz = bSw.z; }
      }
      this.gy = this.world.getTerrainInfo(this.gx, this.gz, false).height;
      this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
      this.mesh.rotation.set(0, this.yaw, 0);
      this.bodyPivot.rotation.x = 0; this.bodyPivot.position.y = 1.46;
      this.neckPivot.rotation.set(0, 0, 0);
      this.jawPivot.rotation.x = 0.25;
      this.phase += dt * 15;
      const sw = Math.sin(this.phase) * 0.85;
      this.legFL.rotation.x = sw; this.legRR.rotation.x = sw;
      this.legFR.rotation.x = -sw; this.legRL.rotation.x = -sw;
      if (this.fleeTimer <= 0) { this.state = "dormant"; this.mesh.visible = false; }
      return;
    }

    if (this.state === "grab") {
      this.isGrabbing = true;
      this.grabTimer -= dt;
      if (ov) ov.classList.add("active");

      const now = performance.now();
      const sideOff = this._tmpSideOff.set(-vehicle.spec.bodyWidth * 0.54 - 0.12, 0.34, 0.25).applyQuaternion(vehicle.quat);
      this.gx = px + sideOff.x; this.gy = py + sideOff.y; this.gz = pz + sideOff.z;
      this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
      const fwd = this._tmpFwd.set(0, 0, 1).applyQuaternion(vehicle.quat);
      const vehYaw = Math.atan2(fwd.x, fwd.z);
      this.mesh.rotation.set(0, vehYaw + Math.PI * 0.5, 0);
      this.bodyPivot.rotation.x = -1.24 + Math.sin(now * 0.038) * 0.16;
      this.bodyPivot.position.y = 1.82;
      this.neckPivot.rotation.set(0.18, 0, Math.sin(now * 0.042) * 0.24);
      this.headPivot.rotation.set(0.92 + Math.sin(now * 0.05) * 0.18, Math.sin(now * 0.04) * 0.25, 0);
      this.jawPivot.rotation.x = 0.72 + Math.sin(now * 0.07) * 0.16; // Wide screaming unhinged jaw!
      this.legFL.rotation.x = -1.05 + Math.sin(now * 0.045) * 0.45;
      this.legFR.rotation.x = -1.05 - Math.sin(now * 0.045) * 0.45;

      if (game) game.cameraShake = Math.max(game.cameraShake, 0.68);
      vehicle.vel.multiplyScalar(Math.max(0.5, 1.0 - dt * 1.8));

      if (this.grabTimer <= 0) {
        this.isGrabbing = false;
        if (ov) ov.classList.remove("active");
        const boulder = this._findNearestBoulderOrCliff(px, pz);
        const flingAng = boulder ? Math.atan2(boulder.x - px, boulder.z - pz) : (vehYaw + (Math.random() > 0.5 ? 1.4 : -1.4));
        const is140 = !!vehicle.spec.isSchreckensfurst;
        const isTank = !!vehicle.spec.isTracked;
        const hasK5 = (vehicle.spec.id === "t72" && !!vehicle.vState.upgrades.t72Kontakt5);
        const k5Scale = is140 ? 0.24 : (isTank || hasK5 ? 0.36 : 1.0);

        vehicle.applyExternalImpulse(
          Math.sin(flingAng) * 34 * k5Scale,
          16.5 * k5Scale,
          Math.cos(flingAng) * 34 * k5Scale,
          (Math.random() - 0.5) * 7.5 * k5Scale
        );
        vehicle.vState.health.body = Math.max(8, vehicle.vState.health.body - Math.round(28 * k5Scale));
        if (audio) audio.playImpact(1.0);
        if (particles) particles.emitCrashBurst(px, py + 1.0, pz, 1.6, "rock", "clear");

        this.state = "flee";
        this.fleeTimer = 24.0;
        this.spawnCooldown = 145.0;
      }
      return;
    }

    if (ov) ov.classList.remove("active");
    const dist = Math.hypot(this.gx - px, this.gz - pz);
    if (dist > 260 || inSanctuary) {
      this.state = "dormant"; this.mesh.visible = false; return;
    }

    const now = performance.now();
    const toPlayerAng = Math.atan2(px - this.gx, pz - this.gz);
    if (this.state === "disguised") {
      let headDelta = toPlayerAng - this.yaw;
      while (headDelta > Math.PI) headDelta -= Math.PI * 2;
      while (headDelta < -Math.PI) headDelta += Math.PI * 2;
      // Uncanny tell: body stays frozen, only head & neck twist to stare with a subtle broken tilt
      this.neckPivot.rotation.set(0, 0, Math.sin(now * 0.002) * 0.08 + (headDelta > 0 ? 0.14 : -0.14));
      this.headPivot.rotation.set(0, Math.max(-1.45, Math.min(1.45, headDelta)), 0);
      this.jawPivot.rotation.x = 0.06 + Math.max(0, Math.sin(now * 0.003)) * 0.12;
      this.bodyPivot.rotation.x = 0; this.bodyPivot.position.y = 1.46;
      this.legFL.rotation.x = 0; this.legFR.rotation.x = 0; this.legRL.rotation.x = 0; this.legRR.rotation.x = 0;
      if (dist < 42) this.state = "stalk";
    } else if (this.state === "stalk") {
      this.yaw = toPlayerAng;
      const twitch = Math.sin(now * 0.011) * 0.22;
      this.neckPivot.rotation.set(0.12, 0, twitch);
      this.headPivot.rotation.set(0.08, 0, -twitch * 0.5);
      this.jawPivot.rotation.x = dist < 20 ? (0.58 + Math.sin(now * 0.03) * 0.12) : 0.32;
      const stalkSpd = dist < 18 ? 14.5 : 6.2;
      const snx = this.gx + Math.sin(this.yaw) * stalkSpd * dt, snz = this.gz + Math.cos(this.yaw) * stalkSpd * dt;
      if (!this.world.isDryInland || this.world.isDryInland(snx, snz, 6.0, 6.0)) { this.gx = snx; this.gz = snz; } else { this.state = "flee"; this.fleeTimer = 8.0; }
      if (this.world.resolveBuildingCollision) {
        const bSw2 = this.world.resolveBuildingCollision(this.gx, this.gz, this.gy, 1.1, 2.4);
        if (bSw2.hit) { this.gx = bSw2.x; this.gz = bSw2.z; }
      }
      this.phase += dt * (dist < 18 ? 14.0 : 5.5);
      const sw = Math.sin(this.phase) * 0.46;
      this.legFL.rotation.x = sw; this.legRR.rotation.x = sw;
      this.legFR.rotation.x = -sw; this.legRL.rotation.x = -sw;

      if (dist < 7.5 && Math.abs(this.gy - py) < 4.5 && !game.onFoot) {
        this.state = "grab";
        this.grabTimer = 3.0;
        if (audio) audio.playCryptidSound("skinwalker_shriek");
        return;
      }
    }

    this.gy = this.world.getTerrainInfo(this.gx, this.gz, false).height;
    this.world.toLocal(this.gx, this.gy, this.gz, this.mesh.position);
    this.mesh.rotation.set(0, this.yaw, 0);
    this.mesh.visible = true;
  }

  _updateRemoteAndBroadcast(dt, px, pz, hazards, audio, game) {
    // 1. Broadcast local Skinwalker state while active (or once on returning dormant)
    if (game && game.network && game.network.mode !== "offline" && !(game.network.mode === "wss_host" && game.network.hostPeers && game.network.hostPeers.size === 0)) {
      this._netSyncCd = Math.max(0, this._netSyncCd - dt);
      const changed = (this.state !== this._lastNetState);
      if ((this.state !== "dormant" && this._netSyncCd <= 0) || changed) {
        this._netSyncCd = 0.22;
        this._lastNetState = this.state;
        game.network.send({
          type: "skinwalker_sync",
          state: this.state,
          gx: +this.gx.toFixed(2), gy: +this.gy.toFixed(2), gz: +this.gz.toFixed(2),
          yaw: +this.yaw.toFixed(2)
        });
      }
    }

    // 2. Interpolate & animate remote comrades' Skinwalkers (and let local flares repel them!)
    const now = performance.now();
    const lf = Math.min(1, dt * 10);
    for (const [pid, rsw] of this.remoteSkinwalkers.entries()) {
      if (now - rsw.lastSeen > 6000) { this.removeRemote(pid); continue; }
      rsw.gx += (rsw.tx - rsw.gx) * lf;
      rsw.gy += (rsw.ty - rsw.gy) * lf;
      rsw.gz += (rsw.tz - rsw.gz) * lf;
      let dYaw = rsw.tyaw - rsw.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      rsw.yaw += dYaw * lf;

      if ((rsw.state === "disguised" || rsw.state === "stalk" || rsw.state === "grab") && hazards && hazards.flares) {
        for (const fl of hazards.flares) {
          if (Math.hypot(fl.gx - rsw.gx, fl.gz - rsw.gz) < 28) {
            rsw.state = "flee";
            if (audio) audio.playCryptidSound("skinwalker_shriek");
            if (game && game.network) game.network.send({ type: "skinwalker_repel", ownerPeerId: pid });
            break;
          }
        }
      }

      const rig = rsw.rig;
      this.world.toLocal(rsw.gx, rsw.gy, rsw.gz, rig.mesh.position);
      rig.mesh.rotation.set(0, rsw.yaw, 0);
      rig.mesh.visible = Math.hypot(rsw.gx - px, rsw.gz - pz) < 320;
      if (rsw.state === "grab") {
        rig.bodyPivot.rotation.x = -1.24 + Math.sin(now * 0.038) * 0.16;
        rig.bodyPivot.position.y = 1.82;
        rig.neckPivot.rotation.set(0.18, 0, Math.sin(now * 0.042) * 0.24);
        rig.headPivot.rotation.set(0.92, Math.sin(now * 0.04) * 0.25, 0);
        rig.jawPivot.rotation.x = 0.72 + Math.sin(now * 0.07) * 0.16;
        rig.legFL.rotation.x = -1.05 + Math.sin(now * 0.045) * 0.45;
        rig.legFR.rotation.x = -1.05 - Math.sin(now * 0.045) * 0.45;
      } else {
        rig.bodyPivot.rotation.x = 0; rig.bodyPivot.position.y = 1.46;
        rig.neckPivot.rotation.set(0, 0, rsw.state === "stalk" ? Math.sin(now * 0.011) * 0.20 : 0);
        rig.headPivot.rotation.set(0.05, 0, 0);
        rig.jawPivot.rotation.x = rsw.state === "stalk" ? 0.48 : 0.10;
        rsw.phase += dt * (rsw.state === "flee" ? 15 : (rsw.state === "stalk" ? 9 : 0));
        const swA = rsw.state === "disguised" ? 0 : Math.sin(rsw.phase) * 0.65;
        rig.legFL.rotation.x = swA; rig.legRR.rotation.x = swA;
        rig.legFR.rotation.x = -swA; rig.legRL.rotation.x = -swA;
      }
    }
  }
};
