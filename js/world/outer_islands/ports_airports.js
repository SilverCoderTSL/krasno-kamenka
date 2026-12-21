// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _snapPortsToRealShorelines() {
    if (!KK.PORTS || !KK.ISLANDS) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;

    for (const pt of KK.PORTS) {
      const isl = KK.ISLANDS.find((x) => x.id === pt.islandId);
      if (!isl) continue;
      const ang = pt.dirAng !== undefined ? pt.dirAng : Math.atan2(pt.z - isl.cz, pt.x - isl.cx);
      const ux = Math.cos(ang), uz = Math.sin(ang);
      const maxR = Math.max(isl.rx, isl.rz) * 1.18;
      const startR = isl.id === 0 ? Math.min(isl.rx, isl.rz) * 0.72 : Math.min(isl.rx, isl.rz) * 0.35;

      // Coarse march outward from land into sea until height crosses SEA_LEVEL
      let shoreR = startR;
      let prevAbove = true;
      for (let r = startR; r <= maxR; r += 80) {
        const h = this._computeNaturalGroundHeight(isl.cx + ux * r, isl.cz + uz * r);
        if (prevAbove && h <= seaL + 0.5) {
          // Binary search to within 4m of the exact shoreline!
          let lo = Math.max(startR, r - 80), hi = r;
          for (let it = 0; it < 6; it++) {
            const mid = (lo + hi) * 0.5;
            if (this._computeNaturalGroundHeight(isl.cx + ux * mid, isl.cz + uz * mid) > seaL + 0.5) lo = mid;
            else hi = mid;
          }
          shoreR = lo;
          break;
        }
        prevAbove = (h > seaL + 0.5);
      }

      // Anchor port slightly landward of exact water's edge so pier deck & boat ramp jut straight into deep water!
      const pierR = Math.max(startR, shoreR - 14);
      pt.x = Math.round(isl.cx + ux * pierR);
      pt.z = Math.round(isl.cz + uz * pierR);
      pt.ux = ux; pt.uz = uz;
      // Three.js +Z rotated by yaw points along (sin(yaw), cos(yaw)) -> yaw = atan2(ux, uz) faces straight out to sea!
      pt.yaw = Math.atan2(ux, uz);
      pt.approachX = Math.round(pt.x - ux * 58);
      pt.approachZ = Math.round(pt.z - uz * 58);

      // Snap outer-island coastal port towns cleanly ~190m inland behind their real harbor!
      if (pt.portTownId !== null && pt.portTownId !== undefined && KK.TOWNS[pt.portTownId]) {
        const tw = KK.TOWNS[pt.portTownId];
        const inlandDist = (isl.rx < 7000) ? 165 : 220;
        tw.x = Math.round(pt.x - ux * inlandDist);
        tw.z = Math.round(pt.z - uz * inlandDist);
      }
    }
  },

  _buildAirportsAndAirstrips() {
    if (!KK.AIRSTRIPS) return;
    const matConc  = new THREE.MeshStandardMaterial({ color: 0x767f88, roughness: 0.84 });
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x3b4654, roughness: 0.52, metalness: 0.58 });
    const matRoof  = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.35, metalness: 0.45 });
    const matGold  = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.32, metalness: 0.65 });
    const matGlass = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.72, roughness: 0.16, metalness: 0.68 });
    const matDark  = new THREE.MeshStandardMaterial({ color: 0x1e252e, roughness: 0.78 });
    const matApron = new THREE.MeshStandardMaterial({ color: 0x30363e, roughness: 0.90 });
    const matPad   = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.38 });
    const matPadR  = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matWht   = new THREE.MeshBasicMaterial({ color: 0xfff8dc });
    const matAmb   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matRed   = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matBlu   = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const matSock  = new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.85 });

    for (let ai = 0; ai < KK.AIRSTRIPS.length; ai++) {
      const a = KK.AIRSTRIPS[ai];
      if (a.isInternational && KK.ZolotoyAirportBuilder && KK.ZolotoyAirportBuilder.build) {
        if (!a.isSecondaryRunway) KK.ZolotoyAirportBuilder.build(this);
        continue;
      }
      const by = this.getBaseHeight(a.x, a.z);
      const grp = new THREE.Group();
      grp.position.set(a.x, by, a.z);
      grp.rotation.y = a.yaw || 0;
      const halfL = a.len * 0.5;
      const halfW = a.width * 0.5;
      const sideOff = a.isInternational ? 58 : 34;

      // 1. Glowing Runway Edge Lights & Approach Strobes (visible day & night!)
      if (!a.isPepelAirport) {
        const edgeStep = a.isInternational ? 48 : 65;
        for (let rz = -halfL + 14; rz <= halfL - 14; rz += edgeStep) {
          const isEnd = Math.abs(rz) > halfL - 95;
          const lMat = isEnd ? matAmb : matWht;
          for (const sx of [-halfW - 1.8, halfW + 1.8]) {
            const lp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 5), lMat);
            lp.position.set(sx, 0.55, rz); grp.add(lp);
          }
        }
        // PAPI Red/White Approach Bar at both ends of runway!
        for (const ez of [-halfL - 12, halfL + 12]) {
          for (let k = -2; k <= 2; k++) {
            const al = new THREE.Mesh(new THREE.SphereGeometry(0.55, 6, 5), k < 0 ? matRed : matWht);
            al.position.set(k * 4.2, 0.8, ez); grp.add(al);
          }
        }
      }

      // 2. Glowing Aircraft Hangar Summon Pad (Drive or walk here & press [F]!)
      const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 16), matPad);
      pad.position.set(sideOff, 0.16, 0); grp.add(pad);
      const border = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.14, 17.2), matPadR);
      border.position.set(sideOff, 0.08, 0); grp.add(border);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 34, 8), new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.26 }));
      beacon.position.set(sideOff, 17, 0); grp.add(beacon);

      // Windsock mast beside runway
      const wPole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.5, 6), matRoof);
      wPole.position.set(-halfW - 12, 4.75, -halfL * 0.35); grp.add(wPole);
      const wCone = new THREE.Mesh(new THREE.ConeGeometry(0.65, 3.4, 8), matSock);
      wCone.rotation.z = Math.PI * 0.48; wCone.position.set(-halfW - 10.2, 9.1, -halfL * 0.35); grp.add(wCone);

      if (a.isInternational) {
        // ====================================================================
        // HUGE ZOLOTOY INTERNATIONAL AIRPORT (ZIA) — DUBAI-OF-THE-SAVANNA HUB!
        // ====================================================================
        // Massive paved apron & parallel taxiway tarmac!
        const apron = new THREE.Mesh(new THREE.BoxGeometry(175, 0.45, 560), matApron);
        apron.position.set(112, 0.05, 0); apron.receiveShadow = true; grp.add(apron);
        // Parallel Taxiway blue edge lights
        for (let tz = -240; tz <= 240; tz += 48) {
          const bl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 5, 5), matBlu);
          bl.position.set(36, 0.45, tz); grp.add(bl);
        }

        // COLOSSAL CURVED FUTURISTIC TERMINAL 1 CONCOURSE (168m Long × 46m Wide × 26m Tall!)
        const termX = 148;
        const termMain = new THREE.Mesh(new THREE.BoxGeometry(42, 22, 168), matRoof);
        termMain.position.set(termX, 11, 0); termMain.castShadow = true; grp.add(termMain);
        const termGlassF = new THREE.Mesh(new THREE.BoxGeometry(43.2, 14.5, 160), matGlass);
        termGlassF.position.set(termX, 11.5, 0); grp.add(termGlassF);
        // Sculpted cantilevered gold-and-titanium wing roof canopy!
        const termRoof = new THREE.Mesh(new THREE.BoxGeometry(58, 3.2, 182), matSteel);
        termRoof.position.set(termX - 4, 23.8, 0); grp.add(termRoof);
        const termGold = new THREE.Mesh(new THREE.BoxGeometry(60, 1.4, 184), matGold);
        termGold.position.set(termX - 4, 25.6, 0); grp.add(termGold);
        // Twin departure skylight arches
        for (const az of [-48, 0, 48]) {
          const arch = new THREE.Mesh(new THREE.BoxGeometry(46, 5.5, 16), matGlass);
          arch.position.set(termX, 27.2, az); grp.add(arch);
        }

        // 6 Articulated Glass Jetbridges extending toward aircraft gates!
        for (let gb = 0; gb < 6; gb++) {
          const gz = -66 + gb * 26.4;
          const pier = new THREE.Mesh(new THREE.BoxGeometry(26, 4.6, 4.8), matGlass);
          pier.position.set(termX - 32, 7.2, gz); grp.add(pier);
          const rotunda = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 8.8, 10), matConc);
          rotunda.position.set(termX - 44, 4.4, gz); grp.add(rotunda);
          const gateLight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 6.0), matAmb);
          gateLight.position.set(termX - 45.5, 9.2, gz); grp.add(gateLight);
        }

        // Giant readable Zolotoy International Airport Terminal Banner!
        const zSign = this._makeLoreSignMesh(62, 9.2, "#071422", "#ffd166",
          "SOUTHERN DEFENSE PACT AVIATION HUB",
          "ZOLOTOY INTERNATIONAL AIRPORT",
          "TERMINAL 1 • PRESS [F] AT HANGAR PAD TO FLY");
        zSign.position.set(termX - 28, 31.5, 0);
        zSign.rotation.y = -Math.PI * 0.5;
        grp.add(zSign);

        // 74-METER ICONIC SCULPTED AIR TRAFFIC CONTROL (ATC) TOWER!
        const atcX = 124, atcZ = -132;
        const atcBase = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 22), matConc);
        atcBase.position.set(atcX, 6, atcZ); grp.add(atcBase);
        const atcShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 7.6, 50, 10), matSteel);
        atcShaft.position.set(atcX, 37, atcZ); atcShaft.castShadow = true; grp.add(atcShaft);
        const atcCabBase = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 6.2, 4.5, 12), matGold);
        atcCabBase.position.set(atcX, 63.5, atcZ); grp.add(atcCabBase);
        const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 11.4, 6.5, 12), matGlass);
        atcCab.position.set(atcX, 68.8, atcZ); grp.add(atcCab);
        const atcRoof = new THREE.Mesh(new THREE.CylinderGeometry(14.5, 13.5, 2.2, 12), matRoof);
        atcRoof.position.set(atcX, 73.0, atcZ); grp.add(atcRoof);
        const atcRadar = new THREE.Mesh(new THREE.SphereGeometry(3.8, 10, 8), matRoof);
        atcRadar.position.set(atcX, 77.2, atcZ); grp.add(atcRadar);
        const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 6), matRed);
        atcBeacon.position.set(atcX, 82.0, atcZ); grp.add(atcBeacon);
        if (this.burjBeacons) this.burjBeacons.push(atcBeacon);

        // 3 GIANT OPEN-BAY STEEL MAINTENANCE HANGARS (Northern Apron!)
        for (let h = 0; h < 3; h++) {
          const hz = 128 + h * 54;
          const hx = 140;
          const hBack = new THREE.Mesh(new THREE.BoxGeometry(40, 17, 44), matSteel);
          hBack.position.set(hx, 8.5, hz); hBack.castShadow = true; grp.add(hBack);
          const hDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 13.5, 34), matDark);
          hDoor.position.set(hx - 20.1, 6.75, hz); grp.add(hDoor);
          const hTrim = new THREE.Mesh(new THREE.BoxGeometry(42, 1.8, 46), matGold);
          hTrim.position.set(hx, 17.8, hz); grp.add(hTrim);
        }

        // Airport Aviation Fuel Tank Farm (South Apron)
        for (let ft = 0; ft < 4; ft++) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.2, 11, 14), matRoof);
          tank.position.set(138 + (ft % 2) * 18, 5.5, -195 - Math.floor(ft / 2) * 18); grp.add(tank);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(7.35, 7.35, 1.5, 14), matGold);
          band.position.set(138 + (ft % 2) * 18, 8.5, -195 - Math.floor(ft / 2) * 18); grp.add(band);
        }

        // Register solid colliders for ZIA Terminal & ATC Tower
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        this._addOrientedBoxCollider(a.x + cY * termX, a.z - sY * termX, by - 4, by + 28, 44, 170, a.yaw || 0, "Zolotoy Airport Terminal 1");
        this._addOrientedBoxCollider(a.x + cY * atcX + sY * atcZ, a.z - sY * atcX + cY * atcZ, by - 4, by + 76, 22, 22, a.yaw || 0, "Zolotoy ATC Tower");
      } else {
        // ====================================================================
        // REGIONAL AIRSTRIP OPEN-BAY HANGAR (DETAILED INTERIOR!), TOWER & SIGN
        // ====================================================================
        const hX = sideOff + 26;
        // Subterranean concrete foundation plinths + clean hangar floor slab
        const hangPlinth = new THREE.Mesh(new THREE.BoxGeometry(30, 4.0, 34), matConc);
        hangPlinth.position.set(hX, -2.0, 0); grp.add(hangPlinth);
        const hangFloor = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.25, 32.4), matConc);
        hangFloor.position.set(hX, 0.12, 0); grp.add(hangFloor);

        // Open-front hollow hangar shell (Back wall +X, Side walls ±Z, Retracted sliding doors, Roof)
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12.5, 32), matSteel);
        backWall.position.set(hX + 13.3, 6.25, 0); backWall.castShadow = true; grp.add(backWall);
        const leftWall = new THREE.Mesh(new THREE.BoxGeometry(28, 12.5, 1.4), matSteel);
        leftWall.position.set(hX, 6.25, -15.3); leftWall.castShadow = true; grp.add(leftWall);
        const rightWall = new THREE.Mesh(new THREE.BoxGeometry(28, 12.5, 1.4), matSteel);
        rightWall.position.set(hX, 6.25, 15.3); rightWall.castShadow = true; grp.add(rightWall);
        const hRoof = new THREE.Mesh(new THREE.BoxGeometry(30, 1.2, 34), matRoof);
        hRoof.position.set(hX, 13.0, 0); grp.add(hRoof);
        // Retracted sliding hangar door panels flanking the wide open entrance (-X side)
        for (const ds of [-1, 1]) {
          const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 11.2, 5.2), matDark);
          doorPanel.position.set(hX - 13.8, 5.6, ds * 12.4); grp.add(doorPanel);
        }

        // Interior Workshop Detail: Steel Roof Trusses + Overhead Bay Lights + Yellow Safety Floor Markings
        const matBayGlow = new THREE.MeshBasicMaterial({ color: 0xfff0c2 });
        const matRedTool = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45, metalness: 0.35 });
        const matBlueDrum = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.52, metalness: 0.4 });
        const matYellowStripe = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
        for (let ti = -1; ti <= 1; ti++) {
          const truss = new THREE.Mesh(new THREE.BoxGeometry(26.5, 0.55, 0.55), matDark);
          truss.position.set(hX, 11.9, ti * 9.5); grp.add(truss);
          for (const lx of [-6, 4]) {
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 0.7), matBayGlow);
            lamp.position.set(hX + lx, 11.55, ti * 9.5); grp.add(lamp);
          }
        }
        for (const sz of [-1, 1]) {
          const bayLine = new THREE.Mesh(new THREE.BoxGeometry(22, 0.05, 0.35), matYellowStripe);
          bayLine.position.set(hX - 1.5, 0.27, sz * 9.8); grp.add(bayLine);
        }
        // Back-wall workbenches, red tool chests & spare parts shelving
        const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.05, 11.0), matDark);
        bench.position.set(hX + 11.2, 0.72, -6.5); grp.add(bench);
        const toolChest = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.55, 2.2), matRedTool);
        toolChest.position.set(hX + 11.4, 1.0, 1.2); grp.add(toolChest);
        const shelfRack = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.8, 5.5), matSteel);
        shelfRack.position.set(hX + 11.5, 2.1, 8.2); grp.add(shelfRack);
        // Spare jet turbine engine mounted on a yellow maintenance cradle
        const engStand = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.8, 1.8), matYellowStripe);
        engStand.position.set(hX + 5.5, 0.65, -11.2); grp.add(engStand);
        const spareTurb = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 3.4, 12), matDark);
        spareTurb.rotation.z = Math.PI * 0.5;
        spareTurb.position.set(hX + 5.5, 1.65, -11.2); grp.add(spareTurb);
        // Aviation fuel drums along the right wall
        for (let di = 0; di < 4; di++) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.25, 10), di % 2 === 0 ? matBlueDrum : matRedTool);
          drum.position.set(hX + 3.5 + di * 1.4, 0.86, 12.6); grp.add(drum);
        }
        // Rolling aircraft boarding stairs inside left bay
        const stairBase = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.35, 1.6), matYellowStripe);
        stairBase.position.set(hX - 5.5, 0.4, 11.8); grp.add(stairBase);
        const stairSlope = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 1.4), matSteel);
        stairSlope.rotation.z = 0.58; stairSlope.position.set(hX - 5.3, 1.65, 11.8); grp.add(stairSlope);

        // Regional Control Tower
        const twrPlinth = new THREE.Mesh(new THREE.BoxGeometry(8.0, 4.0, 8.0), matConc);
        twrPlinth.position.set(hX - 4, -2.0, -26); grp.add(twrPlinth);
        const twr = new THREE.Mesh(new THREE.BoxGeometry(6.5, 18, 6.5), matConc);
        twr.position.set(hX - 4, 9, -26); grp.add(twr);
        const tCab = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 8.4), matGlass);
        tCab.position.set(hX - 4, 19.5, -26); grp.add(tCab);

        const rSign = this._makeLoreSignMesh(24, 5.4, "#0d1b2a", "#00f0ff",
          "ARCHIPELAGO AIRFIELD HANGAR",
          a.name.toUpperCase(),
          "PRESS [F] ON CYAN PAD TO SUMMON PLANES");
        rSign.position.set(hX - 14.8, 15.2, 0);
        rSign.rotation.y = -Math.PI * 0.5;
        grp.add(rSign);

        // 3-wall colliders so players & planes can walk/taxi straight inside the detailed hangar bay!
        const cY = Math.cos(a.yaw || 0), sY = Math.sin(a.yaw || 0);
        const addHCol = (lx, lz, w, d) => this._addOrientedBoxCollider(a.x + cY * lx + sY * lz, a.z - sY * lx + cY * lz, by - 4, by + 14, w, d, a.yaw || 0, a.name + " Hangar");
        addHCol(hX + 13.3, 0, 2.0, 32.5);
        addHCol(hX, -15.3, 28.5, 2.0);
        addHCol(hX,  15.3, 28.5, 2.0);
      }

      this.rootGroup.add(grp);
    }
  },

  _buildOceanPorts() {
    if (!KK.PORTS) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matPier   = new THREE.MeshStandardMaterial({ color: 0x6f757a, roughness: 0.88 });
    const matModern = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.62, metalness: 0.22 });
    const matGlass  = new THREE.MeshStandardMaterial({ color: 0x2a6f97, emissive: 0x164a68, emissiveIntensity: 0.75, roughness: 0.2, metalness: 0.65 });
    const matRamp   = new THREE.MeshStandardMaterial({ color: 0x4b5258, roughness: 0.92 });
    const matPad    = new THREE.MeshStandardMaterial({ color: 0x00d4ff, emissive: 0x0088aa, emissiveIntensity: 0.85, roughness: 0.45 });
    const matWh     = new THREE.MeshStandardMaterial({ color: 0x2f5373, roughness: 0.72 });
    const matCrane  = new THREE.MeshStandardMaterial({ color: 0xe6a817, roughness: 0.55, metalness: 0.35 });
    const matRedC   = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.52, metalness: 0.35 });
    const matBlueC  = new THREE.MeshStandardMaterial({ color: 0x1d6396, roughness: 0.58 });
    const matWood   = new THREE.MeshStandardMaterial({ color: 0x735133, roughness: 0.94 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x4a331e, roughness: 0.96 });
    const matRust   = new THREE.MeshStandardMaterial({ color: 0x5c3828, roughness: 0.94, metalness: 0.35 });
    const matIceC   = new THREE.MeshStandardMaterial({ color: 0x8ea4b5, roughness: 0.72 });
    const matGlowW  = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
    const matGlowC  = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    const matGlowR  = new THREE.MeshBasicMaterial({ color: 0x9eff2a });

    for (const pt of KK.PORTS) {
      const grp = new THREE.Group();
      const py = seaL + 2.2;
      grp.position.set(pt.x, py, pt.z);
      grp.rotation.y = pt.yaw || 0;
      const iid = pt.islandId;
      const c = Math.cos(pt.yaw || 0), s = Math.sin(pt.yaw || 0);
      const addCol = (lx, lz, hw, hd, hMax) => {
        const wx = pt.x + (lx * c + lz * s), wz = pt.z + (-lx * s + lz * c);
        this.buildingColliders.push({ minX: wx - hw, maxX: wx + hw, minZ: wz - hd, maxZ: wz + hd, yMin: py - 2, yMax: py + hMax, label: pt.name });
      };

      if (iid === 2) {
        // ====================================================================
        // ZOLOTOY SAVANNA: MASSIVE MODERNIZED NIGHT-GLOWING CONTAINER TERMINAL!
        // ====================================================================
        const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 1.6, 68), matModern);
        deck.position.set(0, 0, 18); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-19, 0, 19]) {
          for (const pz of [-10, 10, 30, 48]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 11, 8), matRamp);
            pile.position.set(px, -5.5, pz); grp.add(pile);
          }
        }
        // Wide illuminated dual concrete boat launch ramp
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.55, 24), matModern);
        ramp.position.set(27, -1.5, 24); ramp.rotation.x = 0.20; grp.add(ramp);

        // Glowing neon pier edge guide strips (glow brilliantly at night!)
        for (const ex of [-21.6, 21.6]) {
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.22, 66), matGlowC);
          strip.position.set(ex, 0.92, 18); grp.add(strip);
        }
        // Tall glowing harbor floodlight masts along both sides
        for (const fx of [-19, 19]) {
          for (const fz of [-4, 18, 40]) {
            const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 13, 6), matModern);
            mast.position.set(fx, 7.0, fz); grp.add(mast);
            const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.8), matGlowW);
            lamp.position.set(fx, 13.6, fz); grp.add(lamp);
          }
        }
        // Modern Illuminated Glass Port Authority Terminal Building
        const term = new THREE.Mesh(new THREE.BoxGeometry(18, 10.5, 24), matModern);
        term.position.set(-10, 5.8, -2); term.castShadow = true; grp.add(term);
        const glassBand = new THREE.Mesh(new THREE.BoxGeometry(18.4, 4.5, 20), matGlass);
        glassBand.position.set(-10, 6.8, -2); grp.add(glassBand);
        const roofSign = new THREE.Mesh(new THREE.BoxGeometry(12, 1.6, 0.6), matGlowC);
        roofSign.position.set(-10, 12.2, 10); grp.add(roofSign);
        addCol(-10, -2, 9.5, 12.5, 12);

        // Twin Massive Red/White Container Gantry Cranes!
        for (const gz of [16, 36]) {
          const leg1 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 22, 2.2), matRedC);
          leg1.position.set(14, 11.5, gz - 4); grp.add(leg1);
          const leg2 = new THREE.Mesh(new THREE.BoxGeometry(2.2, 22, 2.2), matRedC);
          leg2.position.set(14, 11.5, gz + 4); grp.add(leg2);
          const boom = new THREE.Mesh(new THREE.BoxGeometry(26, 2.2, 2.6), matRedC);
          boom.position.set(19, 22.0, gz); grp.add(boom);
          const navL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matGlowW);
          navL.position.set(31.5, 23.4, gz); grp.add(navL);
        }
        // Stacked colorful shipping containers
        const contCols = [matRedC, matBlueC, matCrane];
        for (let ci = 0; ci < 3; ci++) {
          const cont = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.0, 9.5), contCols[ci]);
          cont.position.set(-13 + ci * 3.8, 2.3, 22); grp.add(cont);
        }
        addCol(-9.2, 22, 6.2, 5.2, 4.5);

        // Large glowing cyan Boat Summon Pad + Beacon
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(13, 0.20, 13), matPad);
        bPad.position.set(0, 0.90, 26); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 46, 8), new THREE.MeshBasicMaterial({ color: 0x00f5ff, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 23, 26); grp.add(bcn);

      } else if (iid === 1 || iid === 4 || (iid >= 6 && iid <= 9)) {
        // ====================================================================
        // OSTROV TROPIKA, 4 OUTER TROPIKAN ISLES & CORAL CAY: WOODEN STILT JETTY!
        // ====================================================================
        const isSmallCay = (iid === 4 || iid === 9);
        const pw = isSmallCay ? 14 : 20, pl = isSmallCay ? 34 : 44;
        const deck = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.85, pl), matWood);
        deck.position.set(0, 0.2, 12); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-pw * 0.42, pw * 0.42]) {
          for (const pz of [-4, 8, 20, isSmallCay ? 27 : 31]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 10, 6), matWoodDk);
            pile.position.set(px, -4.8, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.45, 20), matWoodDk);
        ramp.position.set(pw * 0.5 + 4.5, -1.6, 16); ramp.rotation.x = 0.22; grp.add(ramp);
        // Rustic corrugated-roof wooden harbor warung / fuel shack
        const shack = new THREE.Mesh(new THREE.BoxGeometry(9.5, 4.2, 11), matWood);
        shack.position.set(-2.5, 2.7, -1); shack.castShadow = true; grp.add(shack);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 2.6, 4), matRedC);
        roof.rotation.y = Math.PI * 0.25; roof.position.set(-2.5, 6.0, -1); grp.add(roof);
        addCol(-2.5, -1, 5.2, 6.0, 7);
        // Warm wooden lantern post
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.0, 6), matWoodDk);
        post.position.set(pw * 0.36, 3.4, 24); grp.add(post);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.34, 6, 6), matGlowW);
        lantern.position.set(pw * 0.36, 6.5, 24); grp.add(lantern);

        const bPad = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.16, 9.5), matPad);
        bPad.position.set(0, 0.72, 26); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 30, 8), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.38 }));
        bcn.position.set(0, 15, 26); grp.add(bcn);

      } else if (iid === 5) {
        // ====================================================================
        // SITE-140 BLACK ROCK: DILAPIDATED CRUMBLING QUARANTINE PIER!
        // ====================================================================
        const deck = new THREE.Mesh(new THREE.BoxGeometry(20, 1.4, 46), matPier);
        deck.position.set(0, 0.2, 14); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-8.5, 8.5]) {
          for (const pz of [-4, 10, 24, 34]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 11, 6), matRust);
            pile.position.set(px, -5.0, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.5, 22), matRamp);
        ramp.position.set(14.5, -1.5, 18); ramp.rotation.x = 0.22; grp.add(ramp);
        // Rusted quarantine bunker shed + towering rusted port crane + floodlight mast + rad beacon
        const bnk = new THREE.Mesh(new THREE.BoxGeometry(12, 6.2, 14), matRust);
        bnk.position.set(-3.5, 3.8, 0); bnk.castShadow = true; grp.add(bnk);
        const bnkRoof = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.5, 14.8), matRamp);
        bnkRoof.position.set(-3.5, 7.1, 0); grp.add(bnkRoof);
        addCol(-3.5, 0, 6.4, 7.4, 7.5);
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14, 3.2), matRust);
        craneBase.position.set(7.2, 7.5, 12); grp.add(craneBase);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 20), matCrane);
        craneArm.position.set(7.2, 14.5, 19); grp.add(craneArm);
        const warnL = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), matGlowR);
        warnL.position.set(7.2, 15.6, 12); grp.add(warnL);

        const bPad = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.18, 10.0), matPad);
        bPad.position.set(0, 0.96, 30); grp.add(bPad);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 36, 8), new THREE.MeshBasicMaterial({ color: 0x9eff2a, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 18, 30); grp.add(bcn);

      } else {
        // ====================================================================
        // MAINLAND (Soviet Industrial) & SEVERNYY ARCTIC (Frozen Polar Icebreaker Dock)
        // ====================================================================
        const isArc = (iid === 3);
        const deck = new THREE.Mesh(new THREE.BoxGeometry(24, 1.4, 48), isArc ? matIceC : matPier);
        deck.position.set(0, 0, 12); deck.receiveShadow = true; grp.add(deck);
        for (const px of [-10, 10]) {
          for (const pz of [-8, 8, 24, 34]) {
            const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 10, 8), matRamp);
            pile.position.set(px, -5.2, pz); grp.add(pile);
          }
        }
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(10, 0.5, 22), matRamp);
        ramp.position.set(16.5, -1.6, 16); ramp.rotation.x = 0.22; grp.add(ramp);
        const bPad = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 10), matPad);
        bPad.position.set(0, 0.78, 26); grp.add(bPad);
        const wh = new THREE.Mesh(new THREE.BoxGeometry(14, 7.5, 18), isArc ? matIceC : matWh);
        wh.position.set(-4, 4.4, -2); wh.castShadow = true; grp.add(wh);
        addCol(-4, -2, 8.5, 9.5, 9);
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(4.5, 14, 4.5), isArc ? matRedC : matCrane);
        craneBase.position.set(7.5, 7.6, 10); grp.add(craneBase);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 22), isArc ? matRedC : matCrane);
        craneArm.position.set(7.5, 14.8, 17); grp.add(craneArm);
        const bcn = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 36, 8), new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.45 }));
        bcn.position.set(0, 18, 26); grp.add(bcn);
      }

      this.rootGroup.add(grp);
    }
  },

  _buildLighthouses() {
    this.lighthouses = [];
    if (!KK.LIGHTHOUSES) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const matRock  = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 0.94 });
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.55 });
    const matRed   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.55 });
    const matIron  = new THREE.MeshStandardMaterial({ color: 0x1e242b, roughness: 0.65, metalness: 0.55 });
    const matGlass = new THREE.MeshBasicMaterial({ color: 0xfff3b0 });
    const matBeam  = new THREE.MeshBasicMaterial({ color: 0xfff6c2, transparent: true, opacity: 0.16, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < KK.LIGHTHOUSES.length; i++) {
      const lh = KK.LIGHTHOUSES[i], h = lh.height || 48;
      const grp = new THREE.Group();
      grp.position.set(lh.x, seaL, lh.z);
      const rock = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 19.5, 9.5, 10), matRock); rock.position.y = 2.0; grp.add(rock);
      const basePad = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 2.2, 12), matIron); basePad.position.y = 7.4; grp.add(basePad);
      const bandH = (h - 10) / 5;
      for (let b = 0; b < 5; b++) {
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(4.6 - (b + 1) * 0.42, 4.6 - b * 0.42, bandH + 0.08, 12), b % 2 === 0 ? matWhite : matRed);
        seg.position.y = 8.5 + b * bandH + bandH * 0.5; grp.add(seg);
      }
      const lanY = 8.5 + (h - 10);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.2, 0.9, 12), matIron); deck.position.y = lanY; grp.add(deck);
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 4.2, 10), matGlass); lantern.position.y = lanY + 2.5; grp.add(lantern);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.4, 10), matRed); dome.position.y = lanY + 6.2; grp.add(dome);
      const beamPivot = new THREE.Group(); beamPivot.position.y = lanY + 2.5;
      for (const dir of [-1, 1]) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(16, 175, 12, 1, true), matBeam);
        cone.rotation.z = dir * Math.PI * 0.5; cone.position.x = dir * 88; beamPivot.add(cone);
      }
      beamPivot.visible = false; grp.add(beamPivot);
      this.rootGroup.add(grp);
      this.lighthouses.push({ data: lh, grp, beamPivot, lantern, phase: i * 1.3 });
    }
  }
});
