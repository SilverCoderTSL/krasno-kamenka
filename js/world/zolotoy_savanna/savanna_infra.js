// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildMegaBridgeCheckpoints() {
    if (!this.megaBridge) return;
    const mb = this.megaBridge;
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x767d84, roughness: 0.86 });
    const matArmor = new THREE.MeshStandardMaterial({ color: 0x3b444c, roughness: 0.58, metalness: 0.45 });
    const matGlass = new THREE.MeshStandardMaterial({ color: 0x227c9d, emissive: 0x0c4a6e, emissiveIntensity: 0.65, roughness: 0.22 });
    const matSand  = new THREE.MeshStandardMaterial({ color: 0xa6936c, roughness: 0.94 });
    const matOlive = new THREE.MeshStandardMaterial({ color: 0x4b573b, roughness: 0.85 });
    const matCrate = new THREE.MeshStandardMaterial({ color: 0x5c6642, roughness: 0.88 });
    const matAmber = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const matGrn   = new THREE.MeshBasicMaterial({ color: 0x22ff66 });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });
    const matLight = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    const matBeam  = new THREE.MeshBasicMaterial({ color: 0xfff2ba, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    this.megaBridgeStrobes = [];
    this.gateSearchlights = [];

    const buildGate = (cx, cz, yaw, titleTop, titleSub, isSavannaSide) => {
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const toWorld = (lx, lz) => ({ x: cx + lx * cY + lz * sY, z: cz - lx * sY + lz * cY });
      const groundAt = (lx, lz) => {
        const w = toWorld(lx, lz);
        return this.getTerrainInfo(w.x, w.z, false).height;
      };
      const centerY = groundAt(0, 0);

      const g = new THREE.Group();
      g.position.set(cx, 0, cz); // World-Y absolute placement inside g via relY = groundAt(lx, lz)!
      g.rotation.y = yaw;

      // Helper: place any mesh/group flush on the exact local terrain at (lx, lz)!
      const placeAtGround = (obj, lx, lz, yOff = 0) => {
        const gy = groundAt(lx, lz);
        obj.position.set(lx, gy + yOff, lz);
        g.add(obj);
        return gy;
      };
      // Helper: register a REAL SOLID ROTATED COLLIDER at gate-local (lx, lz)!
      const addGateCol = (lx, lz, wX, wZ, hTop, localRotY = 0, label = "Quarantine Fortification") => {
        const w = toWorld(lx, lz);
        const gy = this.getTerrainInfo(w.x, w.z, false).height;
        this._addOrientedBoxCollider(w.x, w.z, gy - 2.5, gy + hTop, wX, wZ, yaw + localRotY, label);
      };

      // Helper: spawn a REAL static military vehicle grounded flush on ALL wheels/tracks with exact slope pitch & roll,
      // ZERO red jacks, AND a solid vehicle collider!
      const spawnGroundedMilVehicle = (vid, paintHex, lx, lz, localYaw) => {
        if (!KK.VehicleBuilder || !KK.createDefaultVehicleState || !KK.VEHICLES || !KK.VEHICLES[vid]) return;
        try {
          const spec = KK.VEHICLES[vid];
          const vst = KK.createDefaultVehicleState(vid);
          vst.paintColor = paintHex;
          const rig = KK.VehicleBuilder.buildVehicle(vid, vst, false, true);
          if (!rig || !rig.root) return;
          rig.root.traverse((o) => { if (o.isMesh) o.castShadow = false; });

          if (rig.wheelAssemblies) {
            for (const wa of rig.wheelAssemblies) {
              if (wa.strutMesh) { wa.strutMesh.visible = false; if (wa.strutMesh.parent) wa.strutMesh.parent.remove(wa.strutMesh); }
              if (wa.armMesh)   { wa.armMesh.visible = false;   if (wa.armMesh.parent) wa.armMesh.parent.remove(wa.armMesh); }
            }
          }
          if (rig.chassis) rig.chassis.position.y = -0.34;
          if (rig.updateVisuals) {
            try { rig.updateVisuals(0.016, { rideHeight: 0, speedKmh: 0, steerAngle: 0, engineRunning: false, headlightsOn: false, dirtLevel: 0.12 }); } catch (_) {}
          }
          if (rig.wheelAssemblies) {
            for (const wa of rig.wheelAssemblies) {
              if (wa.strutMesh) wa.strutMesh.visible = false;
              if (wa.armMesh) wa.armMesh.visible = false;
            }
          }

          let minWheelBottom = -0.5;
          if (spec.wheels && spec.wheels.length > 0) {
            let minY = Infinity;
            for (const w of spec.wheels) if (w.y < minY) minY = w.y;
            minWheelBottom = minY - (spec.wheelRadius || 0.45);
          }

          const halfL = (spec.bodyLen || 4.8) * 0.40;
          const halfW = (spec.bodyWidth || 2.1) * 0.42;
          const cV = Math.cos(localYaw), sV = Math.sin(localYaw);
          const hF = groundAt(lx + sV * halfL, lz + cV * halfL);
          const hB = groundAt(lx - sV * halfL, lz - cV * halfL);
          const hR = groundAt(lx + cV * halfW, lz - sV * halfW);
          const hL = groundAt(lx - cV * halfW, lz + sV * halfW);
          const hAvg = (hF + hB + hR + hL) * 0.25;
          const pitch = -Math.atan2(hF - hB, halfL * 2.0);
          const roll  =  Math.atan2(hL - hR, halfW * 2.0);

          rig.root.rotation.order = "YXZ";
          rig.root.rotation.set(pitch, localYaw, roll);
          rig.root.position.set(lx, hAvg - minWheelBottom - 0.06, lz);
          g.add(rig.root);

          // SOLID COLLIDER on every parked military vehicle!
          addGateCol(lx, lz, (spec.bodyWidth || 2.3) + 0.3, (spec.bodyLen || 5.0) + 0.3, 3.2, localYaw, spec.name || "Garrison Armor");
        } catch (_) {}
      };

      const spawnGroundedGuard = (callsign, shirtHex, lx, lz, rotY, withWand = false) => {
        let guard = null;
        if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
          try { guard = KK.VehicleBuilder.buildHumanAvatar(callsign, shirtHex, null, { isNpc: true }); } catch (_) {}
        }
        if (!guard) {
          guard = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.34), matOlive);
          body.position.y = 1.15; guard.add(body);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 8), matSand);
          head.position.y = 1.72; guard.add(head);
        }
        const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), matArmor);
        helmet.position.set(0, 1.78, 0); guard.add(helmet);
        if (withWand) {
          const wand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.58, 6), matAmber);
          wand.position.set(0.36, 1.48, 0.24); wand.rotation.x = 0.55; guard.add(wand);
        } else {
          const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.95), matArmor);
          rifle.position.set(0.24, 1.18, 0.25); rifle.rotation.x = 0.15; guard.add(rifle);
        }
        guard.rotation.y = rotY;
        placeAtGround(guard, lx, lz, 0.02);
      };

      // Overhead Armored Quarantine Gantry spanning ALL 6 LANES (36m clear width, 12m above road!)
      const roadMaxY = Math.max(centerY, groundAt(-18, 0), groundAt(18, 0));
      const gantryTopY = roadMaxY + 12.2;

      for (const sx of [-19.8, 19.8]) {
        const sideSign = sx > 0 ? 1 : -1;
        const pGroundY = groundAt(sx, 0);
        const pylonH = Math.max(13.0, (gantryTopY - pGroundY) + 4.5);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(3.8, pylonH, 5.2), matArmor);
        pylon.position.set(sx, pGroundY + pylonH * 0.5 - 3.5, 0); pylon.castShadow = true; g.add(pylon);
        addGateCol(sx, 0, 4.0, 5.4, pylonH, 0, "Quarantine Gantry Pylon");

        // Elevated Armored Guardhouse Pillbox with deep concrete foundation skirt (zero floating on slopes!)
        const bx = sx + sideSign * 6.0;
        const bGroundY = groundAt(bx, 0);
        const booth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 9.6, 10.6), matConc);
        booth.position.set(bx, bGroundY + 1.2, 0); g.add(booth);
        addGateCol(bx, 0, 7.4, 10.8, 7.5, 0, "Quarantine Guardhouse Pillbox");
        const bWin = new THREE.Mesh(new THREE.BoxGeometry(7.4, 1.8, 6.8), matGlass);
        bWin.position.set(bx, bGroundY + 4.0, 0); g.add(bWin);

        // Sweeping Searchlight Turret atop Pillbox Roof!
        const slPivot = new THREE.Group();
        slPivot.position.set(bx, bGroundY + 6.4, 0);
        const slHead = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.6), matArmor);
        slPivot.add(slHead);
        const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 8), matLight);
        slLens.position.set(0, 0, 0.85); slPivot.add(slLens);
        const slCone = new THREE.Mesh(new THREE.ConeGeometry(4.5, 28, 10, 1, true), matBeam);
        slCone.rotation.x = -Math.PI * 0.5 + 0.18;
        slCone.position.set(0, -2.5, 14.2); slPivot.add(slCone);
        g.add(slPivot);
        this.gateSearchlights.push(slPivot);

        // Searchlight Watchtower grounded individually at its exact (wx, wz)
        const tx = sx + sideSign * 7.2, tz = -9.5;
        const tGy = groundAt(tx, tz);
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.72, 19.5, 6), matArmor);
        tower.position.set(tx, tGy + 7.5, tz); g.add(tower);
        addGateCol(tx, tz, 1.8, 1.8, 18.0, 0, "Checkpoint Watchtower");
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 1.0), matLight);
        lamp.position.set(tx, tGy + 17.4, tz); g.add(lamp);

        // Alternating strobe beacons atop gantry pylons
        const strobe = new THREE.Mesh(new THREE.SphereGeometry(0.70, 6, 6), sideSign > 0 ? matAmber : matRed);
        strobe.position.set(sx, gantryTopY + 2.8, 0); g.add(strobe);
        this.megaBridgeStrobes.push(strobe);

        // Raised Red/White Striped Checkpoint Barrier Arm grounded on shoulder
        const bpX = sx - sideSign * 1.6, bpZ = 5.2;
        const bpGy = groundAt(bpX, bpZ);
        const barPost = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.2, 0.58), matAmber);
        barPost.position.set(bpX, bpGy + 0.5, bpZ); g.add(barPost);
        const barArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 6.2, 0.18), sideSign > 0 ? matRed : matWht);
        barArm.position.set(bpX, bpGy + 4.0, bpZ); barArm.rotation.z = sideSign * 0.22; g.add(barArm);

        // Individually Ground-Snapped & Collidable Sandbag Wall + Ammo Crates!
        for (let sb = 0; sb < 5; sb++) {
          const sbx = sx + sideSign * (1.8 + sb * 1.55);
          const bag = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.95), matSand);
          placeAtGround(bag, sbx, 7.6, 0.35);
          const bag2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.70, 0.85), matSand);
          placeAtGround(bag2, sbx + sideSign * 0.25, 7.6, 1.15);
        }
        addGateCol(sx + sideSign * 4.9, 7.6, 8.0, 1.3, 1.8, 0, "Sandbag Emplacement");
        for (let cr = 0; cr < 3; cr++) {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 1.1), matCrate);
          placeAtGround(crate, sx + sideSign * (10.5 + (cr % 2) * 1.6), 4.8, 0.45 + Math.floor(cr / 2) * 1.0);
        }
        addGateCol(sx + sideSign * 11.3, 4.8, 3.2, 1.4, 2.1, 0, "Military Ammo Crates");

        // Individually Ground-Snapped & SOLID COLLIDABLE Concrete Dragon's Teeth Tank Traps!
        for (let dtIdx = 0; dtIdx < 8; dtIdx++) {
          const dtx = sx + sideSign * (4.2 + dtIdx * 3.1);
          const dtz = (dtIdx % 2 === 0 ? 12.2 : -12.2);
          const tooth = new THREE.Mesh(new THREE.ConeGeometry(1.42, 2.8, 4), matConc);
          tooth.rotation.y = Math.PI * 0.25;
          placeAtGround(tooth, dtx, dtz, 0.95);
          addGateCol(dtx, dtz, 1.9, 1.9, 2.4, 0, "Dragon's Teeth Tank Trap");
        }
      }

      // Main Overhead Steel Gantry Beam + 6 Individual Red/Green Lane-Control Signals!
      const beam = new THREE.Mesh(new THREE.BoxGeometry(43.5, 4.8, 3.8), matArmor);
      beam.position.set(0, gantryTopY, 0); g.add(beam);
      for (const laneX of [-13.0, -7.8, -2.6, 2.6, 7.8, 13.0]) {
        const sigBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 4.2), matArmor);
        sigBox.position.set(laneX, gantryTopY - 3.1, 0); g.add(sigBox);
        const isOpen = (Math.abs(laneX) < 11.0);
        const sigLed = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 4.35), isOpen ? matGrn : matRed);
        sigLed.position.set(laneX, gantryTopY - 3.1, 0); g.add(sigLed);
      }

      // TRUE WIDE READABLE DOUBLE-SIDED QUARANTINE GANTRY BANNER!
      const sign = this._makeLoreSignMesh(36.0, 5.2, "#0d1624", "#ffd166",
        titleTop, "SOUTHERN DEFENSE PACT — QUARANTINE CHECKPOINT", titleSub);
      sign.position.set(0, gantryTopY + 0.2, 0);
      g.add(sign);

      // CONCRETE HULL-DOWN ARMORED REVETMENTS (Facing the Mainland Bridge Approach!)
      const buildRevetment = (rx, rz, rotY) => {
        const rGy = groundAt(rx, rz);
        const rv = new THREE.Group();
        rv.position.set(rx, rGy, rz);
        rv.rotation.y = rotY;
        // 3-sided U-shaped concrete revetment wall with deep skirt & solid colliders!
        const frontW = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.0, 1.3), matConc);
        frontW.position.set(0, 0.2, 4.8); rv.add(frontW);
        const cR = Math.cos(rotY), sR = Math.sin(rotY);
        addGateCol(rx + sR * 4.8, rz + cR * 4.8, 7.4, 1.5, 2.4, rotY, "Concrete Armor Revetment");
        for (const side of [-3.6, 3.6]) {
          const sideW = new THREE.Mesh(new THREE.BoxGeometry(1.2, 4.0, 9.6), matConc);
          sideW.position.set(side, 0.2, 0.4); rv.add(sideW);
          addGateCol(rx + side * cR + 0.4 * sR, rz - side * sR + 0.4 * cR, 1.4, 9.8, 2.4, rotY, "Concrete Armor Revetment");
        }
        g.add(rv);
      };
      buildRevetment(-29.0, 16.5, 0.25);
      buildRevetment( 29.0, 16.5, -0.25);

      // GROUNDED & SLOPE-TILTED GARRISON ARMOR (Static 140A4 Hull-Down + Humvees + Komodo — ZERO Red Jacks!)
      const humPaint = isSavannaSide ? "#c9b382" : "#4a5d3f";
      const komPaint = isSavannaSide ? "#3a4f5c" : "#43543a";
      spawnGroundedMilVehicle(isSavannaSide ? "pzkpfw_140a4" : "humvee", isSavannaSide ? "#4a5661" : humPaint, -29.0, 16.5, 0.25);
      spawnGroundedMilVehicle("komodo_turret", komPaint, 29.0, 16.5, -0.25);
      spawnGroundedMilVehicle("humvee", humPaint, 27.5, -15.5, Math.PI - 0.28);

      // STATIONED GROUND-SNAPPED MILITARY CHECKPOINT PERSONNEL (6 Armed Guards & Traffic Directors!)
      const uniCol = isSavannaSide ? 0x2b506e : 0x4b5c3e;
      spawnGroundedGuard("SDP GUARD",   uniCol, -18.2,  6.2,  0.45, true);
      spawnGroundedGuard("SDP GUARD",   uniCol,  18.2,  6.2, -0.45, true);
      spawnGroundedGuard("SGT. VOLKOV", uniCol, -23.0,  5.6,  0.15, false);
      spawnGroundedGuard("CPL. REZA",   uniCol,  23.0,  5.6, -0.15, false);
      spawnGroundedGuard("PATROL",      uniCol, -24.0, -7.8,  2.85, false);
      spawnGroundedGuard("SENTRY",      uniCol,  24.0, -7.8, -2.85, false);

      this.rootGroup.add(g);
    };

    const mX = mb.startX - mb.dirX * 145, mZ = mb.startZ - mb.dirZ * 145;
    const sX = mb.endX   + mb.dirX * 145, sZ = mb.endZ   + mb.dirZ * 145;
    buildGate(mX, mZ, mb.yaw, "MAINLAND BRIDGEHEAD GATE", "BIOSCAN ACTIVE • PROTOCOL NULL ARMED", false);
    buildGate(sX, sZ, mb.yaw + Math.PI, "ZOLOTOY SAVANNA BORDER GATE", "SILVER DIRECTIVE • AUTHORIZED CONVOY CORRIDOR", true);
  },

  _buildSavannaIronRing() {
    const islSav = KK.ISLANDS && KK.ISLANDS[2];
    if (!islSav) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    const matSteel = new THREE.MeshStandardMaterial({ color: 0x48525c, roughness: 0.55, metalness: 0.62 });
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x7a8086, roughness: 0.88 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x262c32, roughness: 0.72, metalness: 0.55 });
    const matYel   = new THREE.MeshStandardMaterial({ color: 0xd9a01c, roughness: 0.52, metalness: 0.32 });
    const matTi    = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.38, metalness: 0.65 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const matAmb   = new THREE.MeshBasicMaterial({ color: 0xffc83d });
    const matCyan  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matTrail = new THREE.MeshBasicMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });

    this.ironRingBeacons = [];
    this.ironRingRadars = [];
    this.reconJets = [];

    // 1. 14 OFFSHORE SONAR & HYDROPHONE PYLONS (2.4–3.2 km off Zolotoy Savanna's coastline!)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const sx = islSav.cx + Math.cos(a) * (islSav.rx * 1.15);
      const sz = islSav.cz + Math.sin(a) * (islSav.rz * 1.15);
      const pGrp = new THREE.Group();
      pGrp.position.set(sx, seaL, sz);
      for (let leg = 0; leg < 3; leg++) {
        const la = (leg / 3) * Math.PI * 2;
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 28, 6), matSteel);
        strut.position.set(Math.cos(la) * 3.2, 6, Math.sin(la) * 3.2);
        strut.rotation.z = Math.cos(la) * 0.14; strut.rotation.x = -Math.sin(la) * 0.14;
        pGrp.add(strut);
      }
      const plat = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 2.2, 8), matDark);
      plat.position.y = 18.5; pGrp.add(plat);
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 16, 6), matTi);
      mast.position.y = 27.5; pGrp.add(mast);
      const sonarRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.25, 6, 16), matCyan);
      sonarRing.rotation.x = Math.PI * 0.5; sonarRing.position.y = 24.0; pGrp.add(sonarRing);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.95, 8, 6), i % 2 === 0 ? matRed : matAmb);
      beacon.position.y = 36.0; pGrp.add(beacon);
      this.ironRingBeacons.push(beacon);
      this.rootGroup.add(pGrp);
    }

    // 2. 6 BRUTALIST COASTAL ARTILLERY CASEMATES & FLAK TOWERS (Built into Savanna Coastal Cliffs!)
    const casemateAngles = [0.22, 1.15, 2.08, 3.05, 4.10, 5.20];
    this.coastalCasemates = [];
    for (let ci = 0; ci < casemateAngles.length; ci++) {
      const ang = casemateAngles[ci];
      const ux = Math.cos(ang), uz = Math.sin(ang);
      // March outward from island center until right on the elevated coastal bluff overlooking the sea!
      let bx = islSav.cx + ux * 11000, bz = islSav.cz + uz * 9500, by = seaL + 12;
      for (let t = 0.72; t <= 0.94; t += 0.02) {
        const tx = islSav.cx + ux * (islSav.rx * t), tz = islSav.cz + uz * (islSav.rz * t);
        const h = this._computeNaturalGroundHeight(tx, tz);
        if (h > seaL + 5.0) { bx = tx; bz = tz; by = h; }
        else break;
      }
      this.coastalCasemates.push({ name: `Coastal Artillery Casemate #0${ci + 1}`, x: bx, z: bz });
      const cg = new THREE.Group();
      cg.position.set(bx, by, bz);
      cg.rotation.y = Math.atan2(ux, uz); // Point dual naval guns straight out to sea!

      // Deep brutalist foundation skirt + sloped bunker casemate
      const base = new THREE.Mesh(new THREE.BoxGeometry(24, 14, 20), matConc);
      base.position.set(0, 1.5, 0); base.castShadow = true; cg.add(base);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(26, 2.8, 22), matConc);
      cap.position.set(0, 9.6, 1.2); cg.add(cap);
      const slit = new THREE.Mesh(new THREE.BoxGeometry(15, 3.2, 2.2), matDark);
      slit.position.set(0, 6.2, 9.8); cg.add(slit);
      // Twin massive 18m Coastal Naval Artillery Barrels jutting seaward!
      for (const gx of [-3.2, 3.2]) {
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 18.5, 8), matDark);
        barrel.rotation.x = Math.PI * 0.5 - 0.12;
        barrel.position.set(gx, 6.8, 17.5); cg.add(barrel);
      }
      // Rotating Coastal Defense Radar Dish atop Casemate Roof!
      const radPivot = new THREE.Group();
      radPivot.position.set(0, 13.5, -2.5);
      const radMast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.8, 4.5, 8), matSteel);
      radPivot.add(radMast);
      const radDish = new THREE.Mesh(new THREE.BoxGeometry(9.5, 2.4, 0.7), matTi);
      radDish.position.y = 2.6; radPivot.add(radDish);
      cg.add(radPivot);
      this.ironRingRadars.push(radPivot);
      this.rootGroup.add(cg);
      this.buildingColliders.push({
        minX: bx - 13, maxX: bx + 13, minZ: bz - 11, maxZ: bz + 11,
        yMin: by - 6, yMax: by + 16, label: "Coastal Artillery Casemate"
      });
    }

    // 3. PROJECT EINHEIT TITAN GANTRY DRYDOCK (BAY 03 — 85 METERS TALL!)
    const dx = -60800, dz = 68200;
    const dy = this.getBaseHeight(dx, dz);
    this.einheitDrydock = { name: "Project EINHEIT Titan Drydock (Bay 03)", x: dx, z: dz };
    const dg = new THREE.Group();
    dg.position.set(dx, dy, dz);
    dg.rotation.y = 0.65;

    // Concrete Apron & Blast-Door Hillside Hangar Bulkhead (70m tall — big enough for 68m EINHEIT-03!)
    const apron = new THREE.Mesh(new THREE.BoxGeometry(72, 3.0, 86), matConc);
    apron.position.set(0, -1.0, 0); apron.receiveShadow = true; dg.add(apron);
    const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(68, 76, 22), matConc);
    bulkhead.position.set(0, 36, -34); dg.add(bulkhead);
    for (const side of [-1, 1]) {
      // Giant Recessed Armored Blast Door Leaves!
      const door = new THREE.Mesh(new THREE.BoxGeometry(19, 64, 2.6), matDark);
      door.position.set(side * 10.5, 32, -22.2); dg.add(door);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(18, 2.2, 2.8), matYel);
      stripe.position.set(side * 10.5, 6.0, -22.2); dg.add(stripe);
      // Towering 85-Meter Open-Air Steel Maintenance Gantry Towers flanking the Titan Bay!
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(8.5, 86, 12.0), matSteel);
      gTower.position.set(side * 28, 43, 8); dg.add(gTower);
      // 3-Tier Elevated Maintenance Catwalk Arms & Floodlights!
      for (const cy of [22, 44, 66]) {
        const cat = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 34), matYel);
        cat.position.set(side * 22, cy, 4); dg.add(cat);
      }
      const fl = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.8, 1.8), matCyan);
      fl.position.set(side * 24, 83, 14); dg.add(fl);
    }
    // Colossal Overhead 85m Yellow/Steel Titan Bridge Crane spanning 64 meters!
    const bridgeCrane = new THREE.Mesh(new THREE.BoxGeometry(66, 6.2, 10.5), matYel);
    bridgeCrane.position.set(0, 85, 8); dg.add(bridgeCrane);
    const hoist = new THREE.Mesh(new THREE.BoxGeometry(9.0, 5.5, 9.0), matDark);
    hoist.position.set(0, 80, 8); dg.add(hoist);
    const dockSign = this._makeLoreSignMesh(42.0, 7.2, "#0c141f", "#ffd166",
      "SOUTHERN DEFENSE PACT — TITAN LOGISTICS",
      "PROJECT EINHEIT — DRYDOCK BAY 03",
      "68M MECHA REARMING & HYDRAULIC CORE GANTRY");
    dockSign.position.set(0, 72, -21.5); dg.add(dockSign);
    this.rootGroup.add(dg);
    this.buildingColliders.push({
      minX: dx - 36, maxX: dx + 36, minZ: dz - 44, maxZ: dz + 44,
      yMin: dy - 4, yMax: dy + 88, label: "EINHEIT Titan Drydock"
    });

    // 4. OBLAST INTERCEPTOR & TARGET PATROL AIRCRAFT (Savanna + Mainland + Tropika — Full Advanced Non-Dev Aircraft!)
    const patrolDefs = [
      { id: "patrol_sav_1", callsign: "IRON-RING 01 (F-15E)",      planeId: "f15e",     cx: islSav.cx, cz: islSav.cz, rx: 6200, rz: 5400, alt: 320, angle: 0.2, angSpeed: 0.026, maxHp: 120 },
      { id: "patrol_sav_2", callsign: "IRON-RING 02 (FALKE-140)",  planeId: "falke140", cx: islSav.cx, cz: islSav.cz, rx: 9800, rz: 8200, alt: 430, angle: 3.3, angSpeed: -0.020, maxHp: 135 },
      { id: "patrol_main_1", callsign: "OBLAST PATROL-01 (Su-34)", planeId: "su34",     cx: 1200,      cz: 400,       rx: 2800, rz: 2400, alt: 195, angle: 0.7, angSpeed: 0.036, maxHp: 95 },
      { id: "patrol_main_2", callsign: "NORTH-PATROL 04 (Su-25)",  planeId: "su25",     cx: -1600,     cz: -1200,     rx: 4200, rz: 3600, alt: 265, angle: 2.4, angSpeed: -0.028, maxHp: 130 },
      { id: "patrol_trop_1", callsign: "GARUDA-01 (F-15E)",        planeId: "f15e",     cx: 68000,     cz: 68000,     rx: 5200, rz: 4600, alt: 270, angle: 1.1, angSpeed: 0.025, maxHp: 120 }
    ];
    const PM = KK.PlaneManager;
    for (let ji = 0; ji < patrolDefs.length; ji++) {
      const pd = patrolDefs[ji];
      let jet = null;
      if (PM && PM.prototype && typeof PM.prototype._buildAircraftMesh === "function") {
        try {
          const built = PM.prototype._buildAircraftMesh.call(PM.prototype, pd.planeId || "su25");
          // _buildAircraftMesh returns the THREE.Group directly!
          const rootObj = (built && built.isObject3D) ? built : ((built && built.root) ? built.root : null);
          if (rootObj) {
            jet = rootObj;
            const ud = jet.userData || {};
            // Retract landing gear in flight
            if (ud.gearGroup) ud.gearGroup.visible = false;
            if (Array.isArray(ud.gearLegs)) {
              for (const gl of ud.gearLegs) {
                if (gl && gl.lowerGrp) gl.lowerGrp.visible = false;
                if (gl && gl.mesh) gl.mesh.visible = false;
              }
            }
            // Light up afterburners in cruise
            if (Array.isArray(ud.afterburners)) {
              for (const ab of ud.afterburners) {
                if (ab) ab.visible = true;
              }
            } else if (ud.afterburner) {
              ud.afterburner.visible = true;
            }
            for (const s of [-1, 1]) {
              const trail = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 220), matTrail);
              trail.rotation.x = Math.PI * 0.5; trail.position.set(s * 1.4, 0, -125); jet.add(trail);
            }
          }
        } catch (err) {
          console.warn("[PatrolJet] Failed to build advanced mesh for", pd.planeId, err);
          jet = null;
        }
      }
      if (!jet) {
        jet = new THREE.Group();
        const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.05, 15.5, 10), matTi);
        fuse.rotation.x = Math.PI * 0.5; jet.add(fuse);
      }
      this.rootGroup.add(jet);
      this.reconJets.push({
        id: pd.id,
        planeId: pd.planeId || "su25",
        engineType: "afterburner",
        callsign: pd.callsign,
        mesh: jet,
        cx: pd.cx, cz: pd.cz,
        rx: pd.rx, rz: pd.rz,
        alt: pd.alt,
        angle: pd.angle,
        angSpeed: pd.angSpeed,
        gx: pd.cx + Math.cos(pd.angle) * pd.rx,
        gy: pd.alt,
        gz: pd.cz + Math.sin(pd.angle) * pd.rz,
        vx: 0, vy: 0, vz: 0,
        hp: pd.maxHp,
        maxHp: pd.maxHp,
        dead: false,
        respawnTimer: 0
      });
    }
  },

  _buildSavannaHighwayInfrastructure() {
    const zc = KK.ZOLOTOY_CITY;
    if (!zc || !this.roadSegments) return;

    const matPole  = new THREE.MeshStandardMaterial({ color: 0x454e58, roughness: 0.42, metalness: 0.68 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x6c7884, roughness: 0.48, metalness: 0.65 });
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x9aa2aa, roughness: 0.82 });
    const matOlive = new THREE.MeshStandardMaterial({ color: 0x4d5940, roughness: 0.88 });
    const matLamp  = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
    const matCyan  = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });

    const instMap = new Map();
    const _dm = new THREE.Object3D();
    const pushInst = (key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      let bk = instMap.get(key);
      if (!bk) { bk = { geo, mat, mats: [] }; instMap.set(key, bk); }
      _dm.position.set(px, py, pz);
      _dm.rotation.set(rx, ry, rz);
      _dm.scale.set(sx, sy, sz);
      _dm.updateMatrix();
      bk.mats.push(_dm.matrix.clone());
    };

    const geoPole  = new THREE.CylinderGeometry(0.18, 0.28, 9.2, 6);
    const geoArm   = new THREE.BoxGeometry(2.6, 0.18, 0.18);
    const geoLamp  = new THREE.BoxGeometry(1.1, 0.24, 0.45);
    const geoPylon = new THREE.BoxGeometry(1.4, 28, 1.4);
    const geoCross = new THREE.BoxGeometry(14, 0.9, 0.9);
    const geoMark  = new THREE.BoxGeometry(1.1, 0.08, 18.0);

    // 1. CONTINUOUS DUAL-SHOULDER HIGHWAY STREETLIGHTS + POWER PYLONS ALONG ALL SAVANNA HIGHWAYS!
    const placedLights = [];
    for (let si = 0; si < this.roadSegments.length; si++) {
      const seg = this.roadSegments[si];
      if (!seg.isModernHwy || seg.isCityGrid) continue;
      const mx = (seg.x0 + seg.x1) * 0.5, mz = (seg.z0 + seg.z1) * 0.5;
      // Strictly Zolotoy Savanna inter-city highway network outside city core
      if (mx > -48000 || mz < 42000) continue;
      if (Math.hypot(mx - zc.cx, mz - zc.cz) < (zc.halfSpan + 130)) continue;

      const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0;
      const len = Math.hypot(dx, dz);
      if (len < 20) continue;
      const ux = dx / len, uz = dz / len;
      const nx = -uz, nz = ux;
      const yaw = Math.atan2(ux, uz);
      const step = 95.0;
      const nSteps = Math.max(1, Math.floor(len / step));
      const off = (seg.width || 11.0) * 0.5 + 2.4;

      for (let k = 0; k < nSteps; k++) {
        const t = (k + 0.5) / nSteps;
        const px = seg.x0 + dx * t, pz = seg.z0 + dz * t;
        // Skip dense duplicates at junctions
        let tooClose = false;
        for (let pi = placedLights.length - 1; pi >= Math.max(0, placedLights.length - 28); pi--) {
          if (Math.hypot(px - placedLights[pi][0], pz - placedLights[pi][1]) < 62) { tooClose = true; break; }
        }
        if (tooClose) continue;
        placedLights.push([px, pz]);

        for (const side of [-1, 1]) {
          const lx = px + nx * side * off, lz = pz + nz * side * off;
          const ly = this.getTerrainInfo(lx, lz, false).height;
          if (ly < (KK.SEA_LEVEL || -32) + 2) continue;
          pushInst("sh_pole", geoPole, matPole, lx, ly + 4.4, lz, 0, yaw, 0);
          pushInst("sh_arm",  geoArm,  matPole, lx - nx * side * 1.1, ly + 8.9, lz - nz * side * 1.1, 0, yaw + Math.PI * 0.5, 0);
          pushInst("sh_lamp", geoLamp, matLamp, lx - nx * side * 2.0, ly + 8.75, lz - nz * side * 2.0, 0, yaw, 0);
        }
        // High-Voltage Savanna Power Transmission Pylon every ~380m off the shoulder!
        if (placedLights.length % 4 === 0) {
          const ptx = px + nx * 28.0, ptz = pz + nz * 28.0;
          const pty = this.getTerrainInfo(ptx, ptz, false).height;
          if (pty > (KK.SEA_LEVEL || -32) + 3) {
            pushInst("sh_pyl", geoPylon, matSteel, ptx, pty + 13.5, ptz, 0, yaw, 0);
            pushInst("sh_crs", geoCross, matSteel, ptx, pty + 24.5, ptz, 0, yaw, 0);
            pushInst("sh_crs", geoCross, matSteel, ptx, pty + 19.5, ptz, 0, yaw, 0, 0.78, 1, 1);
          }
        }
      }
    }

    // 2. GIANT ILLUMINATED OVERHEAD SAVANNA HIGHWAY EXIT GANTRIES & DIRECTION SIGNS!
    const gantryDefs = [
      { a: 11, b: 17, t: 0.28, top: "SAVANNA EXPRESSWAY M-01", main: "EXIT 01 — SOLNECHNY HEIGHTS / MEGA-BRIDGE", sub: "DISPERSAL STRIP 09 AHEAD • YIELD TO JETS" },
      { a: 11, b: 17, t: 0.72, top: "APPROACHING ZOLOTOY METRO", main: "ZOLOTOY CITY • 828M BURJ MAHIBA", sub: "MAHIBA MALL • OUTSKIRTS GARAGE & FUEL" },
      { a: 11, b: 18, t: 0.35, top: "SILVER DIRECTIVE FREIGHT CORRIDOR", main: "EXIT 02 — STEPPE HYPER-LOGISTICS", sub: "PROJECT EINHEIT ROBOTICS & CRYO SILOS" },
      { a: 11, b: 19, t: 0.42, top: "COASTAL DEFENSE EXPRESSWAY", main: "EXIT 03 — SAVANNA MARINA & TITAN DRYDOCK", sub: "CIVILIAN RESERVE FLEET PORT • BAY 03" },
      { a: 17, b: 19, t: 0.45, top: "EASTERN SAVANNA BELTWAY", main: "ZOLOTOY GP CIRCUIT • EAST REFINERY", sub: "DUAL-USE MILITARY DISPERSAL HIGHWAY" },
      { a: 18, b: 19, t: 0.50, top: "SOUTH SAVANNA INDUSTRIAL RING", main: "SOUTH CRUDE TERMINAL • MARINA PORT", sub: "HEAVY CONVOY LANES • 250 KM/H RATED" }
    ];
    for (const gd of gantryDefs) {
      const tA = KK.TOWNS[gd.a], tB = KK.TOWNS[gd.b];
      if (!tA || !tB) continue;
      const gx = tA.x + (tB.x - tA.x) * gd.t;
      const gz = tA.z + (tB.z - tA.z) * gd.t;
      const yaw = Math.atan2(tB.x - tA.x, tB.z - tA.z);
      const gy = this.getTerrainInfo(gx, gz, false).height;
      if (gy < (KK.SEA_LEVEL || -32) + 2) continue;

      const gg = new THREE.Group();
      gg.position.set(gx, gy, gz);
      gg.rotation.y = yaw;
      for (const sx of [-11.5, 11.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(1.1, 11.5, 1.4), matSteel);
        post.position.set(sx, 4.5, 0); gg.add(post);
      }
      const truss = new THREE.Mesh(new THREE.BoxGeometry(24.5, 1.2, 1.4), matSteel);
      truss.position.set(0, 10.2, 0); gg.add(truss);
      const neon = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.25, 1.6), matCyan);
      neon.position.set(0, 9.4, 0); gg.add(neon);
      const sign = this._makeLoreSignMesh(21.0, 3.8, "#0b241c", "#ffd166", gd.top, gd.main, gd.sub);
      sign.position.set(0, 11.4, 0); gg.add(sign);
      this.rootGroup.add(gg);

      // 3. DUAL-USE HIGHWAY DISPERSAL RUNWAY MARKINGS & CAMOUFLAGED HILLSIDE JET HANGAR!
      if (gd.a === 11 && gd.b === 17 && gd.t < 0.5) {
        const ux = Math.sin(yaw), uz = Math.cos(yaw), nx = Math.cos(yaw), nz = -Math.sin(yaw);
        for (let m = -3; m <= 3; m++) {
          const rx = gx + ux * (m * 42), rz = gz + uz * (m * 42);
          const ry = this.getTerrainInfo(rx, rz, false).height;
          pushInst("sh_rwy", geoMark, matWht, rx, ry + 0.14, rz, 0, yaw, 0);
        }
        // Camouflaged Hardened Concrete Hillside Interceptor Hangar right off the dispersal highway!
        const hx = gx + nx * 42, hz = gz + nz * 42;
        const hy = this.getTerrainInfo(hx, hz, false).height;
        const hGrp = new THREE.Group();
        hGrp.position.set(hx, hy, hz);
        hGrp.rotation.y = yaw - Math.PI * 0.5;
        const arch = new THREE.Mesh(new THREE.CylinderGeometry(12, 13, 32, 12, 1, false, 0, Math.PI), matOlive);
        arch.rotation.z = Math.PI * 0.5; arch.rotation.y = Math.PI * 0.5;
        arch.position.set(0, 0, 0); hGrp.add(arch);
        const hSign = this._makeLoreSignMesh(14, 3.0, "#171f16", "#ffd166",
          "SILVER DIRECTIVE AIR DEFENSE", "DISPERSAL HANGAR 09", "INTERCEPTOR SCRAMBLE PAD");
        hSign.position.set(0, 11.5, 16.5); hGrp.add(hSign);
        this.rootGroup.add(hGrp);
      }
    }

    // #14 Removed standalone unattached Savanna interchange overpasses so zero bridges lead to/from nowhere!

    // Finalize all batched InstancedMeshes for Savanna Highway Infrastructure!
    for (const bk of instMap.values()) {
      const cnt = bk.mats.length;
      if (cnt === 0) continue;
      const im = new THREE.InstancedMesh(bk.geo, bk.mat, cnt);
      for (let i = 0; i < cnt; i++) im.setMatrixAt(i, bk.mats[i]);
      im.instanceMatrix.needsUpdate = true;
      im.frustumCulled = false;
      this.rootGroup.add(im);
    }
  },

  _buildSavannaRefineries() {
    this.refineryAnims = [];
    if (!KK.SAVANNA_REFINERIES || !KK.SAVANNA_REFINERIES.length) return;

    const matSteelLt = new THREE.MeshStandardMaterial({ color: 0xb5bec6, roughness: 0.42, metalness: 0.65 });
    const matSteelDk = new THREE.MeshStandardMaterial({ color: 0x3b434c, roughness: 0.58, metalness: 0.62 });
    const matTankWht = new THREE.MeshStandardMaterial({ color: 0xe6eaee, roughness: 0.55, metalness: 0.25 });
    const matPipeYel = new THREE.MeshStandardMaterial({ color: 0xe9b436, roughness: 0.48, metalness: 0.42 });
    const matPad     = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.92 });
    const matRedWarn = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matFlare   = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 });
    const matFlareIn = new THREE.MeshBasicMaterial({ color: 0xffe478, transparent: true, opacity: 0.96 });
    const matSmoke   = new THREE.MeshBasicMaterial({ color: 0x26282c, transparent: true, opacity: 0.42, depthWrite: false });

    for (const rf of KK.SAVANNA_REFINERIES) {
      const baseY = rf._baseH !== undefined ? rf._baseH : this.getBaseHeight(rf.x, rf.z);
      const grp = new THREE.Group();
      grp.position.set(rf.x, baseY, rf.z);
      grp.rotation.y = rf.yaw || 0;
      const cR = Math.cos(rf.yaw || 0), sR = Math.sin(rf.yaw || 0);
      const addRefCollider = (lx, lz, sx, sz, hC, lbl) => {
        const wx = rf.x + lx * cR + lz * sR;
        const wz = rf.z - lx * sR + lz * cR;
        this._addOrientedBoxCollider(wx, wz, baseY - 2, baseY + hC, sx, sz, rf.yaw || 0, lbl);
      };

      const pad = new THREE.Mesh(new THREE.BoxGeometry(148, 0.4, 118), matPad);
      pad.position.set(0, 0.12, 0); pad.receiveShadow = true; grp.add(pad);

      for (let ti = 0; ti < 4; ti++) {
        const tx = -42 + ti * 16, tz = -22 + (ti % 2) * 14;
        const th = 34 + (ti % 2) * 14;
        const tr = 3.2 + (ti === 1 ? 0.9 : 0);
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(tr * 0.85, tr, th, 14), ti % 2 === 0 ? matSteelLt : matSteelDk);
        tower.position.set(tx, th * 0.5, tz); tower.castShadow = true; grp.add(tower);
        for (let rY = 10; rY < th - 4; rY += 10) {
          const ring = new THREE.Mesh(new THREE.CylinderGeometry(tr + 1.2, tr + 1.2, 0.45, 14), matSteelDk);
          ring.position.set(tx, rY, tz); grp.add(ring);
        }
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), matRedWarn);
        beacon.position.set(tx, th + 0.8, tz); grp.add(beacon);
        this.refineryAnims.push({ type: "beacon", mesh: beacon, phase: ti * 1.4 });
        addRefCollider(tx, tz, tr * 2.1, tr * 2.1, th, "Refinery Distillation Tower");
      }

      const pipeRack = new THREE.Mesh(new THREE.BoxGeometry(92, 1.4, 4.6), matPipeYel);
      pipeRack.position.set(0, 9.2, 4); grp.add(pipeRack);
      for (let px = -42; px <= 42; px += 21) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(1.1, 9.2, 4.8), matSteelDk);
        st.position.set(px, 4.6, 4); grp.add(st);
        addRefCollider(px, 4, 1.5, 5.0, 9.5, "Refinery Pipe Support");
      }

      for (let ci = 0; ci < 4; ci++) {
        const cx = 24 + (ci % 2) * 24, cz = -28 + Math.floor(ci / 2) * 24;
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(8.8, 8.8, 12.5, 18), matTankWht);
        tank.position.set(cx, 6.25, cz); tank.castShadow = true; grp.add(tank);
        const stripe = new THREE.Mesh(new THREE.CylinderGeometry(8.95, 8.95, 1.4, 18), matPipeYel);
        stripe.position.set(cx, 9.6, cz); grp.add(stripe);
        addRefCollider(cx, cz, 17.6, 17.6, 13.0, "Crude Storage Tank");
      }
      for (let si = 0; si < 3; si++) {
        const sx = 18 + si * 18, sz = 32;
        const sph = new THREE.Mesh(new THREE.SphereGeometry(6.8, 14, 12), matTankWht);
        sph.position.set(sx, 8.4, sz); sph.castShadow = true; grp.add(sph);
        for (let leg = 0; leg < 4; leg++) {
          const la = (leg / 4) * Math.PI * 2 + 0.4;
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.2, 6), matSteelDk);
          post.position.set(sx + Math.cos(la) * 5.2, 3.6, sz + Math.sin(la) * 5.2); grp.add(post);
        }
        addRefCollider(sx, sz, 13.4, 13.4, 15.2, "LPG Pressure Sphere");
      }

      const ctrlH = new THREE.Mesh(new THREE.BoxGeometry(24, 9.5, 16), matSteelDk);
      ctrlH.position.set(-44, 4.75, 28); ctrlH.castShadow = true; grp.add(ctrlH);
      addRefCollider(-44, 28, 24.4, 16.4, 10.0, "Refinery Control Building");

      // v18.5 FORTRESS REFINERY DEFENSES: Perimeter Concrete Blast Walls, 4 Corner Watchtowers & Roof CIWS Dome!
      const matWallB = new THREE.MeshStandardMaterial({ color: 0x7b8288, roughness: 0.90 });
      const matCiws  = new THREE.MeshStandardMaterial({ color: 0xd8e0e8, roughness: 0.42, metalness: 0.55 });
      const ciwsGrp = new THREE.Group();
      ciwsGrp.position.set(-44, 9.8, 28);
      const ciwsDome = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 3.0, 10), matCiws);
      ciwsDome.position.y = 1.5; ciwsGrp.add(ciwsDome);
      const ciwsCap = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), matCiws);
      ciwsCap.position.y = 3.0; ciwsGrp.add(ciwsCap);
      const ciwsGun = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.8, 6), matSteelDk);
      ciwsGun.rotation.x = Math.PI * 0.5 - 0.35; ciwsGun.position.set(0, 1.8, 2.2); ciwsGrp.add(ciwsGun);
      grp.add(ciwsGrp);
      if (this.ironRingRadars) this.ironRingRadars.push(ciwsGrp);

      // Perimeter Concrete Blast Walls (with wide 28m open drive-in gate on the +Z side!)
      const wallSpecs = [
        [  0, -59, 148, 5.2, 1.8], // North wall
        [-74,   0, 1.8, 5.2, 118], // West wall
        [ 74,   0, 1.8, 5.2, 118], // East wall
        [-44,  59,  60, 5.2, 1.8], // South-West wall
        [ 44,  59,  60, 5.2, 1.8]  // South-East wall
      ];
      for (const [wx, wz, ww, wh, wd] of wallSpecs) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), matWallB);
        wall.position.set(wx, wh * 0.5, wz); grp.add(wall);
      }
      // 4 Corner Armored Watchtowers w/ Beacon Lamps!
      for (const [tx, tz] of [[-72, -57], [72, -57], [-72, 57], [72, 57]]) {
        const wt = new THREE.Mesh(new THREE.BoxGeometry(5.5, 13.5, 5.5), matWallB);
        wt.position.set(tx, 6.75, tz); grp.add(wt);
        const wCab = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.8, 7.2), matSteelDk);
        wCab.position.set(tx, 14.5, tz); grp.add(wCab);
        const wLamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 6, 6), matRedWarn);
        wLamp.position.set(tx, 17.2, tz); grp.add(wLamp);
      }

      const flX = -58, flZ = -38;
      const flStack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.45, 52, 10), matSteelDk);
      flStack.position.set(flX, 26, flZ); grp.add(flStack);
      const flareOut = new THREE.Mesh(new THREE.ConeGeometry(3.4, 11.5, 8), matFlare);
      flareOut.position.set(flX, 57.2, flZ); grp.add(flareOut);
      const flareIn = new THREE.Mesh(new THREE.ConeGeometry(1.7, 6.8, 8), matFlareIn);
      flareIn.position.set(flX, 55.6, flZ); grp.add(flareIn);
      const smPuffs = [];
      for (let sp = 0; sp < 4; sp++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2.6 + sp * 1.1, 8, 6), matSmoke);
        puff.position.set(flX, 62 + sp * 6, flZ); grp.add(puff);
        smPuffs.push(puff);
      }
      this.refineryAnims.push({ type: "flare", flareOut, flareIn, smPuffs, baseX: flX, baseZ: flZ, phase: Math.random() * 6.28 });
      addRefCollider(flX, flZ, 3.4, 3.4, 52.0, "Refinery Flare Stack");

      for (let pi = 0; pi < 3; pi++) {
        const px = -26 + pi * 20, pz = 46;
        const pjGrp = new THREE.Group();
        pjGrp.position.set(px, 0, pz);
        const samson = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.4, 2.2), matSteelDk);
        samson.position.set(0, 3.2, 0); pjGrp.add(samson);
        const beamPivot = new THREE.Group();
        beamPivot.position.set(0, 6.4, 0);
        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 9.6), matPipeYel);
        beamPivot.add(beam);
        const horseHead = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.8, 1.9), matSteelDk);
        horseHead.position.set(0, -0.4, 4.9); beamPivot.add(horseHead);
        const counterWt = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 2.2), matSteelDk);
        counterWt.position.set(0, -0.2, -4.6); beamPivot.add(counterWt);
        pjGrp.add(beamPivot);
        grp.add(pjGrp);
        this.refineryAnims.push({ type: "pumpjack", beamPivot, phase: pi * 2.1, speed: 1.55 + pi * 0.15 });
        addRefCollider(px, pz, 3.6, 10.2, 7.5, "Oil Pumpjack");
      }

      this.rootGroup.add(grp);
    }
  }
});
