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
    const matPier   = new THREE.MeshStandardMaterial({ color: 0x6b727a, roughness: 0.88, metalness: 0.08 });
    const matModern = new THREE.MeshStandardMaterial({ color: 0xbcc4cc, roughness: 0.56, metalness: 0.24 });
    const matAsph   = new THREE.MeshStandardMaterial({ color: 0x383e45, roughness: 0.92, metalness: 0.04 });
    const matGlass  = new THREE.MeshStandardMaterial({ color: 0x266c94, emissive: 0x13425e, emissiveIntensity: 0.72, roughness: 0.18, metalness: 0.68 });
    const matRamp   = new THREE.MeshStandardMaterial({ color: 0x485058, roughness: 0.90 });
    const matPad    = new THREE.MeshStandardMaterial({ color: 0x00d8ff, emissive: 0x008fb3, emissiveIntensity: 0.88, roughness: 0.35 });
    const matWh     = new THREE.MeshStandardMaterial({ color: 0x2b4d6e, roughness: 0.70, metalness: 0.18 });
    const matCrane  = new THREE.MeshStandardMaterial({ color: 0xe6a817, roughness: 0.48, metalness: 0.42 });
    const matRedC   = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.50, metalness: 0.35 });
    const matBlueC  = new THREE.MeshStandardMaterial({ color: 0x1d6396, roughness: 0.54, metalness: 0.25 });
    const matGrnC   = new THREE.MeshStandardMaterial({ color: 0x2a7a4b, roughness: 0.58, metalness: 0.22 });
    const matWood   = new THREE.MeshStandardMaterial({ color: 0x765335, roughness: 0.92 });
    const matWoodDk = new THREE.MeshStandardMaterial({ color: 0x47301b, roughness: 0.95 });
    const matRust   = new THREE.MeshStandardMaterial({ color: 0x5d3927, roughness: 0.92, metalness: 0.36 });
    const matIceC   = new THREE.MeshStandardMaterial({ color: 0x90a8ba, roughness: 0.68, metalness: 0.12 });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x1a1d21, roughness: 0.95 });
    const matYellow = new THREE.MeshStandardMaterial({ color: 0xf4b41a, roughness: 0.55 });
    const matGlowW  = new THREE.MeshBasicMaterial({ color: 0xffe8a3 });
    const matGlowC  = new THREE.MeshBasicMaterial({ color: 0x00f5ff });
    const matGlowR  = new THREE.MeshBasicMaterial({ color: 0xff3b3b });
    const matGlowG  = new THREE.MeshBasicMaterial({ color: 0x22ff88 });
    const matGlowRad = new THREE.MeshBasicMaterial({ color: 0x9eff2a });

    for (const pt of KK.PORTS) {
      const grp = new THREE.Group();
      const py = seaL + 2.2;
      grp.position.set(pt.x, py, pt.z);
      grp.rotation.y = pt.yaw || 0;
      const iid = pt.islandId;
      const isTropPier = (iid === 1 || iid === 4 || iid === 6 || iid === 7 || iid === 8 || iid === 9);
      const isSmallCay = (iid === 4 || iid === 9);
      const isArc = (iid === 3);
      const c = Math.cos(pt.yaw || 0), s = Math.sin(pt.yaw || 0);

      // EXACT ORIENTED COLLIDER HELPER (matches pt.yaw — ZERO invisible walls sticking into driving lanes!)
      const addCol = (lx, lz, hw, hd, hMax) => {
        const wx = pt.x + (lx * c + lz * s), wz = pt.z + (-lx * s + lz * c);
        if (this._addOrientedBoxCollider) {
          this._addOrientedBoxCollider(wx, wz, py - 2, py + hMax, hw * 2, hd * 2, pt.yaw || 0, pt.name);
        } else {
          this.buildingColliders.push({ minX: wx - hw, maxX: wx + hw, minZ: wz - hd, maxZ: wz + hd, yMin: py - 2, yMax: py + hMax, label: pt.name });
        }
      };

      // Shared dimensions matching world_core.js terrain/pier height query 1:1 (ZERO invisible ramps!)
      const halfW = (iid === 2) ? 22.0 : (isSmallCay ? 7.2 : ((iid === 1 || iid === 5 || iid === 6 || iid === 7 || iid === 8) ? 10.0 : 12.2));
      const minZ  = (iid === 2) ? -16.0 : (isTropPier ? -10.0 : -12.0);
      const maxZ  = (iid === 2) ? 53.0 : (isSmallCay ? 29.0 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 34.0 : ((iid === 5) ? 31.0 : 37.0)));
      const pierLen = maxZ - minZ;
      const pierCtrZ = (minZ + maxZ) * 0.5;
      const deckTopY = isTropPier ? 0.625 : 0.75;

      // 1. Main Pier Deck + Asphalt/Timber Driving Surface + Visible Shore Approach Causeway (minZ-16..minZ)
      const matBase = (iid === 2) ? matModern : (isTropPier ? matWood : (isArc ? matIceC : matPier));
      const matSurf = isTropPier ? matWood : matAsph;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2, 1.5, pierLen), matBase);
      deck.position.set(0, deckTopY - 0.75, pierCtrZ); deck.receiveShadow = true; grp.add(deck);
      const roadTop = new THREE.Mesh(new THREE.BoxGeometry(halfW * 2 - 1.4, 0.08, pierLen - 1.0), matSurf);
      roadTop.position.set(0, deckTopY + 0.02, pierCtrZ); roadTop.receiveShadow = true; grp.add(roadTop);

      // Visible sloped shore approach causeway matching world_core.js (minZ - 16 .. minZ)
      const causeway = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.85, 1.4, 17.0), matBase);
      causeway.position.set(0, deckTopY - 1.65, minZ - 8.0);
      causeway.rotation.x = -0.10;
      grp.add(causeway);

      // Structural pilings + rubber tire fenders + mooring bollards + safety edge curbing along both pier edges!
      const pileMat = isTropPier ? matWoodDk : (iid === 5 ? matRust : matRamp);
      for (let pz = minZ + 3; pz <= maxZ - 2; pz += 11) {
        for (const sx of [-1, 1]) {
          const px = sx * (halfW - 1.2);
          const pile = new THREE.Mesh(new THREE.CylinderGeometry(isTropPier ? 0.42 : 0.72, isTropPier ? 0.48 : 0.85, 11, 8), pileMat);
          pile.position.set(px, -4.8, pz); grp.add(pile);
          // Mooring bollard + rubber fender
          const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.75, 8), matRubber);
          bol.position.set(sx * (halfW - 0.65), deckTopY + 0.38, pz); grp.add(bol);
          const fnd = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.15, 2.2), matRubber);
          fnd.position.set(sx * (halfW + 0.12), deckTopY - 0.45, pz); grp.add(fnd);
        }
      }
      // Yellow/black harbor safety curbs & red/green port entrance channel beacons at pier lip!
      for (const sx of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, pierLen - 1.2), (iid === 2) ? matGlowC : matYellow);
        curb.position.set(sx * (halfW - 0.28), deckTopY + 0.11, pierCtrZ); grp.add(curb);
        const navPost = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 3.2, 6), matRamp);
        navPost.position.set(sx * (halfW - 0.65), deckTopY + 1.6, maxZ - 0.8); grp.add(navPost);
        const navBulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), sx < 0 ? matGlowR : matGlowG);
        navBulb.position.set(sx * (halfW - 0.65), deckTopY + 3.35, maxZ - 0.8); grp.add(navBulb);
      }

      // 2. Visible Side Boat Launch Slipway aligned 1:1 with world_core.js (rX, rZ0..rZ1)
      const rX = (iid === 2) ? 27.0 : (isSmallCay ? 11.5 : ((iid === 1 || iid === 6 || iid === 7 || iid === 8) ? 14.5 : ((iid === 5) ? 13.5 : 16.5)));
      const rW = (iid === 2) ? 14.4 : 10.4;
      const rZ0 = (iid === 2) ? 12.0 : 5.0;
      const rZ1 = (iid === 2) ? 36.0 : 28.0;
      const rLen = rZ1 - rZ0;
      const rSlope = Math.atan2((deckTopY + 2.2) - (-0.6), rLen);
      const slipway = new THREE.Mesh(new THREE.BoxGeometry(rW, 0.55, rLen + 1.2), isTropPier ? matWoodDk : matRamp);
      slipway.position.set(rX, (deckTopY + (-2.8)) * 0.5, (rZ0 + rZ1) * 0.5);
      slipway.rotation.x = rSlope;
      grp.add(slipway);

      // 3. Harbor Floodlight Masts (illuminate the entire dock day & night)
      const fzList = (iid === 2) ? [-6, 18, 42] : [minZ + 6, maxZ - 8];
      for (const fz of fzList) {
        const fx = -(halfW - 1.1);
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 11.5, 6), isTropPier ? matWoodDk : matModern);
        mast.position.set(fx, deckTopY + 5.75, fz); grp.add(mast);
        const lampHead = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.75), matGlowW);
        lampHead.position.set(fx + 0.55, deckTopY + 11.5, fz); grp.add(lampHead);
      }

      // 4. Upgraded Glowing Cyan Vessel Summon Pad with Corner Guide Pylons
      const padZ = (iid === 5) ? 24.0 : Math.min(maxZ - 7.5, 26.0);
      const padSz = (iid === 2) ? 13.0 : (isSmallCay ? 8.5 : 10.5);
      const bPad = new THREE.Mesh(new THREE.BoxGeometry(padSz, 0.16, padSz), matPad);
      bPad.position.set(0, deckTopY + 0.08, padZ); grp.add(bPad);
      for (const cx of [-padSz * 0.52, padSz * 0.52]) {
        for (const cz of [-padSz * 0.52, padSz * 0.52]) {
          const pyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.4, 6), matYellow);
          pyl.position.set(cx, deckTopY + 0.7, padZ + cz); grp.add(pyl);
          const pTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 6), iid === 5 ? matGlowRad : matGlowC);
          pTop.position.set(cx, deckTopY + 1.48, padZ + cz); grp.add(pTop);
        }
      }
      const bcn = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, iid === 2 ? 46 : 34, 8),
        new THREE.MeshBasicMaterial({ color: iid === 5 ? 0x9eff2a : 0x00f5ff, transparent: true, opacity: 0.34 })
      );
      bcn.position.set(0, deckTopY + (iid === 2 ? 23 : 17), padZ); grp.add(bcn);

      // 5. Region-Specific Detailed Harbor Buildings, Control Towers, Cranes & Containers (all kept cleanly on flanks!)
      if (iid === 2) {
        // ZOLOTOY SAVANNA: MODERN CONTAINER TERMINAL + HARBOR MASTER TOWER + TWIN GANTRY CRANES
        const term = new THREE.Mesh(new THREE.BoxGeometry(14, 10.5, 22), matModern);
        term.position.set(-13.5, deckTopY + 5.25, -2); term.castShadow = true; grp.add(term);
        const glassBand = new THREE.Mesh(new THREE.BoxGeometry(14.3, 4.2, 18), matGlass);
        glassBand.position.set(-13.5, deckTopY + 6.4, -2); grp.add(glassBand);
        // Harbor Master Observation Tower atop terminal
        const obs = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.5, 7.2), matModern);
        obs.position.set(-13.5, deckTopY + 12.6, 3.5); grp.add(obs);
        const obsWin = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.0, 7.4), matGlass);
        obsWin.position.set(-13.5, deckTopY + 13.0, 3.5); grp.add(obsWin);
        const roofSign = new THREE.Mesh(new THREE.BoxGeometry(10, 1.3, 0.5), matGlowC);
        roofSign.position.set(-13.5, deckTopY + 11.4, 9.2); grp.add(roofSign);
        addCol(-13.5, -2, 7.2, 11.2, 15);

        // Twin Massive Red/White Ship-to-Shore Container Gantry Cranes (on starboard flank x = +16)
        for (const gz of [16, 36]) {
          for (const dz of [-4, 4]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(1.8, 22, 1.8), matRedC);
            leg.position.set(16.5, deckTopY + 11.0, gz + dz); grp.add(leg);
          }
          const cross = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.4, 9.5), matRedC);
          cross.position.set(16.5, deckTopY + 12.0, gz); grp.add(cross);
          const boom = new THREE.Mesh(new THREE.BoxGeometry(24, 2.0, 2.4), matRedC);
          boom.position.set(20.5, deckTopY + 21.8, gz); grp.add(boom);
          const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.4), matGlass);
          cab.position.set(16.5, deckTopY + 18.5, gz); grp.add(cab);
          const navL = new THREE.Mesh(new THREE.SphereGeometry(0.45, 6, 6), matGlowW);
          navL.position.set(32.0, deckTopY + 23.2, gz); grp.add(navL);
        }
        // Stacked multi-tier colorful shipping containers on port flank
        const contCols = [matRedC, matBlueC, matCrane, matGrnC];
        for (let ci = 0; ci < 3; ci++) {
          const cont = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.9, 9.2), contCols[ci]);
          cont.position.set(-16.5 + ci * 3.1, deckTopY + 1.45, 21); grp.add(cont);
        }
        const topCont = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.9, 9.2), matGrnC);
        topCont.position.set(-15.0, deckTopY + 4.35, 21); grp.add(topCont);
        addCol(-13.4, 21, 4.9, 4.8, 6.5);

      } else if (isTropPier) {
        // TROPIKA & CORAL CAYS: TIMBER HARBOR MASTER HOUSE, FUEL TANKS & BOATMAN SHED
        const sxOff = isSmallCay ? -3.4 : -5.6;
        const shack = new THREE.Mesh(new THREE.BoxGeometry(isSmallCay ? 5.2 : 6.8, 4.2, 9.5), matWood);
        shack.position.set(sxOff, deckTopY + 2.1, -1.0); shack.castShadow = true; grp.add(shack);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(isSmallCay ? 5.2 : 6.5, 2.5, 4), matRedC);
        roof.rotation.y = Math.PI * 0.25; roof.position.set(sxOff, deckTopY + 5.4, -1.0); grp.add(roof);
        const shackWin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.4, 4.2), matGlowW);
        shackWin.position.set(sxOff + (isSmallCay ? 2.65 : 3.45), deckTopY + 2.4, -1.0); grp.add(shackWin);
        addCol(sxOff, -1.0, (isSmallCay ? 2.8 : 3.6), 5.0, 7);
        // Fuel drum rack on opposite edge
        const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.6, 10), matBlueC);
        tank.rotation.x = Math.PI * 0.5;
        tank.position.set(halfW - 2.0, deckTopY + 1.25, -2.5); grp.add(tank);

      } else if (iid === 5) {
        // OSTROV PEPEL-140: FORTIFIED QUARANTINE CONCRETE PIER + RUSTED CRANE + RAD TOWER
        const bnk = new THREE.Mesh(new THREE.BoxGeometry(7.2, 5.8, 12.5), matRust);
        bnk.position.set(-5.8, deckTopY + 2.9, -1.5); bnk.castShadow = true; grp.add(bnk);
        const bnkRoof = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 13.2), matRamp);
        bnkRoof.position.set(-5.8, deckTopY + 6.0, -1.5); grp.add(bnkRoof);
        const slit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 6.2), matGlowRad);
        slit.position.set(-2.15, deckTopY + 3.6, -1.5); grp.add(slit);
        addCol(-5.8, -1.5, 3.8, 6.5, 7.0);
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 13.5, 2.8), matRust);
        craneBase.position.set(7.4, deckTopY + 6.75, 10); grp.add(craneBase);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 18), matCrane);
        craneArm.position.set(7.4, deckTopY + 13.8, 17); grp.add(craneArm);
        const warnL = new THREE.Mesh(new THREE.SphereGeometry(0.50, 8, 8), matGlowRad);
        warnL.position.set(7.4, deckTopY + 15.0, 10); grp.add(warnL);
        addCol(7.4, 10, 1.6, 1.6, 14.0);

      } else {
        // MAINLAND (Soviet Industrial) & ARCTIC (Polar Icebreaker Dock): WAREHOUSE + HARBOR TOWER + HEAVY CRANE
        const wh = new THREE.Mesh(new THREE.BoxGeometry(8.2, 7.2, 16.5), isArc ? matIceC : matWh);
        wh.position.set(-7.6, deckTopY + 3.6, -1.5); wh.castShadow = true; grp.add(wh);
        const whRoof = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.65, 17.2), matRamp);
        whRoof.position.set(-7.6, deckTopY + 7.5, -1.5); grp.add(whRoof);
        const whWin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 10.5), matGlass);
        whWin.position.set(-3.45, deckTopY + 4.8, -1.5); grp.add(whWin);
        // Compact Harbor Master Tower atop warehouse
        const hTow = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.8, 4.6), isArc ? matRedC : matModern);
        hTow.position.set(-7.6, deckTopY + 9.6, 3.5); grp.add(hTow);
        const hWin = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.5, 4.8), matGlass);
        hWin.position.set(-7.6, deckTopY + 9.9, 3.5); grp.add(hWin);
        addCol(-7.6, -1.5, 4.3, 8.5, 12.0);

        // Articulated Dockside Cargo Crane on starboard edge (x = +9.4, clear of center driving lane!)
        const craneBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 14.0, 3.2), isArc ? matRedC : matCrane);
        craneBase.position.set(9.4, deckTopY + 7.0, 11); grp.add(craneBase);
        const craneCab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 3.4), matGlass);
        craneCab.position.set(9.4, deckTopY + 12.4, 12.2); grp.add(craneCab);
        const craneArm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 20), isArc ? matRedC : matCrane);
        craneArm.position.set(9.4, deckTopY + 14.8, 18); craneArm.rotation.x = -0.14; grp.add(craneArm);
        addCol(9.4, 11, 1.8, 1.8, 15.0);

        // Dockside shipping containers & marine diesel tanks
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 8.5), matRedC);
        c1.position.set(-9.4, deckTopY + 1.4, 15.0); grp.add(c1);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 8.5), matBlueC);
        c2.position.set(-9.4, deckTopY + 4.2, 15.0); grp.add(c2);
        addCol(-9.4, 15.0, 1.6, 4.4, 5.8);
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
