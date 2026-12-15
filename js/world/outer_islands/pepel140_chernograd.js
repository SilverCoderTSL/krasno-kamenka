// ============================================================================
// js/world/outer_islands/pepel140_chernograd.js (v32.1.2 Overhaul)
// Ostrov Pepel-140:
//   - Chernograd-0 Mega-City Corpse (72+ collidable ruins, STRICT zero-road overlap!)
//   - Connecting Island Highways & 3 Bored Concrete Mountain Road Tunnels
//   - Colossal Chernobyl-Scale Vostochny Unit-4 Nuclear Complex (3x 95m Hyperbolic
//     Cooling Towers, 115m Red/White Vent Stack, Collapsed Confinement Arch,
//     & Enterable Glowing Cherenkov/Corium "Elephant's Foot" Reactor Core Chamber!)
//   - 2 Dead Ash-Choked Collective Farms (Barns, Silos, Rusted Harvesters, Furrows)
//   - CZD Derelict Dual-Runway Airfield + Operational Bunker Garage & Haggard Survivors
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildPepelWastelandCity() {
    if (!KK.PEPEL_CITY || !KK.PEPEL_AIRPORT) return;
    const pc = KK.PEPEL_CITY;
    const pa = KK.PEPEL_AIRPORT;
    const pr = KK.PEPEL_REACTOR || { cx: 68000, cz: -71450, halfX: 280, halfZ: 210 };
    const baseY = pc._baseH !== undefined ? pc._baseH : ((KK.SEA_LEVEL || -32) + 14.0);
    const airY = pa._baseH !== undefined ? pa._baseH : baseY;

    let seed = 14091409;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Shared wasteland materials (auto-collapsed via Vertex-Color Material Collapse!)
    const matAsphalt  = new THREE.MeshLambertMaterial({ color: 0x242628 });
    const matRoadCrack= new THREE.MeshLambertMaterial({ color: 0x3a3c39 });
    const matStripe   = new THREE.MeshLambertMaterial({ color: 0x918354 });
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x5f615d, roughness: 0.92, metalness: 0.06 });
    const matPanelka  = new THREE.MeshStandardMaterial({ color: 0x706e67, roughness: 0.93, metalness: 0.04 });
    const matCharred  = new THREE.MeshStandardMaterial({ color: 0x323432, roughness: 0.95, metalness: 0.08 });
    const matDarkCore = new THREE.MeshLambertMaterial({ color: 0x141618 });
    const matRebar    = new THREE.MeshStandardMaterial({ color: 0x4f3628, roughness: 0.85, metalness: 0.65 });
    const matRust     = new THREE.MeshStandardMaterial({ color: 0x5e3927, roughness: 0.90, metalness: 0.45 });
    const matWoodDead = new THREE.MeshLambertMaterial({ color: 0x3b3129 });
    const matAshSoil  = new THREE.MeshLambertMaterial({ color: 0x2c2b28 });
    const matRubble   = new THREE.MeshLambertMaterial({ color: 0x4a4943 });
    const matRedPaint = new THREE.MeshLambertMaterial({ color: 0x992626 });
    const matWhtPaint = new THREE.MeshLambertMaterial({ color: 0xc2c4be });
    const matRadGlow  = new THREE.MeshBasicMaterial({ color: 0x7cff3a });
    const matCherenkov= new THREE.MeshBasicMaterial({ color: 0x00d9ff });
    const matCorium   = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
    const matSodium   = new THREE.MeshBasicMaterial({ color: 0xffa63b });
    const matFire     = new THREE.MeshBasicMaterial({ color: 0xff6b1a });
    const matBeacon   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    const matHazard   = new THREE.MeshLambertMaterial({ color: 0xb58d26 });
    const matCoat     = new THREE.MeshLambertMaterial({ color: 0x3a3f37 });
    const matPale     = new THREE.MeshLambertMaterial({ color: 0x9fa399 });

    const addBoxCollider = (wx, wz, halfW, halfD, yMin, yMax, label) => {
      this.buildingColliders.push({
        minX: wx - halfW, maxX: wx + halfW,
        minZ: wz - halfD, maxZ: wz + halfD,
        yMin, yMax, label
      });
    };

    const addHaggardSurvivor = (parent, lx, ly, lz, rotY = 0, label = "SURVIVOR") => {
      const sGrp = new THREE.Group();
      sGrp.position.set(lx, ly, lz);
      sGrp.rotation.y = rotY;
      // Use the game's real Avatar Maker (KK.AvatarBuilder) for authentic haggard wasteland survivors!
      if (KK.AvatarBuilder && KK.AvatarBuilder.buildHumanAvatar) {
        const av = KK.AvatarBuilder.buildHumanAvatar(label, "#363c33", {
          skinTone: "#b5b8ae",
          hairColor: "#242624",
          hairStyle: "messy",
          pantsColor: "#202320",
          bootsColor: "#141414",
          hat: "beanie",
          hatColor: "#2b2f2a",
          beard: true
        }, { isNpc: true, noShadow: true });
        const avRoot = (av && av.root) ? av.root : av;
        if (avRoot && avRoot.isObject3D) {
          avRoot.scale.set(0.92, 0.96, 0.92); // Gaunt, weathered build
          avRoot.rotation.x = 0.08;           // Slight haggard stoop
          avRoot.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
          sGrp.add(avRoot);
        }
      }
      // Glowing orange burn-barrel next to the haggard mechanic
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.95, 8), matRust);
      barrel.position.set(1.15, 0.48, 0.4); sGrp.add(barrel);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), matFire);
      ember.position.set(1.15, 0.96, 0.4); sGrp.add(ember);
      parent.add(sGrp);
    };

    // Helper: STRICT zero-road-overlap check for Chernograd-0 local coordinates (lx, lz)
    const ringR = pc.ringRadius || 1240;
    const isClearOfCityRoads = (lx, lz, pad = 26) => {
      const r = Math.hypot(lx, lz);
      if (r < 175 + pad) return false;                                 // Ground-Zero Plaza
      if (Math.abs(lx) < 18 + pad || Math.abs(lz) < 18 + pad) return false; // N-S & E-W 22m spines
      const diag1 = Math.abs(lx - lz) * 0.7071;
      const diag2 = Math.abs(lx + lz) * 0.7071;
      if (diag1 < 14 + pad || diag2 < 14 + pad) return false;          // Both diagonal boulevards!
      if (Math.abs(r - ringR) < 18 + pad) return false;                // Outer Ring Expressway!
      if (Math.abs(r - 540) < 14 + pad) return false;                  // Dead Elevated Rail Viaduct!
      if (Math.hypot(lx - (-240), lz - (-180)) < 75 + pad) return false; // Bunker Garage apron!
      return true;
    };

    const cityGrp = new THREE.Group();
    cityGrp.name = "Chernograd0_Ruins";
    cityGrp.position.set(pc.cx, baseY, pc.cz);

    // ------------------------------------------------------------------------
    // 1. ROTTEN CRATERED ROADS + CONNECTING ISLAND HIGHWAYS (Zero Obstructions!)
    // ------------------------------------------------------------------------
    const addRoadStrip = (parent, lx, lz, w, l, rotY = 0, yOff = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.26, l), matAsphalt);
      m.position.set(lx, yOff + 0.13, lz);
      m.rotation.y = rotY;
      parent.add(m);
      const steps = Math.max(2, Math.floor(l / 44));
      for (let i = 0; i < steps; i++) {
        if ((i % 5) === 3) continue;
        const dz = -l * 0.5 + (i + 0.5) * (l / steps);
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 12), matStripe);
        dash.position.set(lx + Math.sin(rotY) * dz, yOff + 0.15, lz + Math.cos(rotY) * dz);
        dash.rotation.y = rotY;
        parent.add(dash);
      }
    };
    // Main E-W & N-S 22m spines extending right into the 3 Mountain Tunnels & Reactor Complex!
    addRoadStrip(cityGrp, 0, -100, 22, 3400, 0);              // N-S spine (North to Reactor Tunnel, South toward Dead Farms)
    addRoadStrip(cityGrp, 0, 0, 22, 3600, Math.PI / 2);       // E-W spine (West to Quarantine Tunnel, East to CZD Tunnel)
    addRoadStrip(cityGrp, 0, 0, 16, 2520, Math.PI / 4);       // NE-SW radial boulevard
    addRoadStrip(cityGrp, 0, 0, 16, 2520, -Math.PI / 4);      // NW-SE radial boulevard

    // Outer Ring Expressway (36 segments around r = 1240m)
    const ringSegs = 36;
    const segLen = (2 * Math.PI * ringR) / ringSegs + 6;
    for (let i = 0; i < ringSegs; i++) {
      const a = (i / ringSegs) * Math.PI * 2;
      const rx = Math.cos(a) * ringR;
      const rz = Math.sin(a) * ringR;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(20, 0.26, segLen), (i % 7 === 0) ? matRoadCrack : matAsphalt);
      seg.position.set(rx, 0.13, rz);
      seg.rotation.y = -a;
      cityGrp.add(seg);
    }

    // Ground-Zero Plaza Blast Crater & Glowing Fallout Pool (drive around the rim!)
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(124, 134, 0.34, 24), matCharred);
    plaza.position.set(0, 0.16, 0); cityGrp.add(plaza);
    const craterRim = new THREE.Mesh(new THREE.TorusGeometry(48, 4.2, 6, 20), matRubble);
    craterRim.rotation.x = Math.PI / 2; craterRim.position.set(0, 1.3, 0); cityGrp.add(craterRim);
    const radPool = new THREE.Mesh(new THREE.CircleGeometry(40, 18), matRadGlow);
    radPool.rotation.x = -Math.PI / 2; radPool.position.set(0, 0.36, 0); cityGrp.add(radPool);

    // ------------------------------------------------------------------------
    // 2. HALF-SHEARED LEANING MEGA-SPIRE ("BASTION SPIRE" — STRICTLY OFF ROADS!)
    // ------------------------------------------------------------------------
    const spX = 330, spZ = 140; // Cleanly inside SE-East wedge between E-W spine and SE diagonal!
    const spBase = new THREE.Mesh(new THREE.CylinderGeometry(36, 54, 155, 9), matCharred);
    spBase.position.set(spX, 77.5, spZ); cityGrp.add(spBase);
    const spMid = new THREE.Mesh(new THREE.CylinderGeometry(20, 36, 135, 9), matConcrete);
    spMid.position.set(spX, 222, spZ); spMid.rotation.z = 0.08; cityGrp.add(spMid);
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2;
      const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 24 + (r % 3) * 14, 5), matRebar);
      rb.position.set(spX + Math.cos(a) * 16, 294, spZ + Math.sin(a) * 16);
      rb.rotation.z = 0.18 + (r % 2) * 0.14; cityGrp.add(rb);
    }
    const fallenSpire = new THREE.Mesh(new THREE.CylinderGeometry(6, 21, 175, 8), matCharred);
    fallenSpire.position.set(spX + 95, 20, spZ + 45);
    fallenSpire.rotation.set(0.28, 0.40, 1.32); cityGrp.add(fallenSpire);
    addBoxCollider(pc.cx + spX, pc.cz + spZ, 52, 52, baseY - 2, baseY + 290, "Bastion Spire Ruin");

    // ------------------------------------------------------------------------
    // 3. 76 COLLAPSED SKYSCRAPERS, SOVIET PANELKAS & GUTTED MALL (100% CLEAR OF ROADS!)
    // ------------------------------------------------------------------------
    const addRuinedBuilding = (lx, lz, w, d, h, style) => {
      const pad = Math.max(w, d) * 0.5 + 10;
      if (!isClearOfCityRoads(lx, lz, pad)) return false;

      const bMat = (style === 0) ? matConcrete : ((style === 1) ? matCharred : matPanelka);
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 6, 3.8, d + 6), matRubble);
      skirt.position.set(lx, 1.9, lz); cityGrp.add(skirt);

      const shell = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      shell.position.set(lx, h * 0.5, lz);
      if (style === 3) shell.rotation.z = (lx > 0 ? -0.08 : 0.08);
      cityGrp.add(shell);

      const floors = Math.min(9, Math.max(2, Math.floor(h / 10)));
      for (let f = 1; f <= floors; f++) {
        const fy = f * (h / (floors + 1));
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 3.0, d + 0.6), matDarkCore);
        band.position.set(lx, fy, lz); cityGrp.add(band);
      }

      const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 2.2, d * 0.92), matCharred);
      roof.position.set(lx, h + 1.0, lz);
      roof.rotation.set((rnd() - 0.5) * 0.22, 0, (rnd() - 0.5) * 0.26);
      cityGrp.add(roof);

      for (let k = 0; k < 3; k++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8 + rnd() * 9, 0.65), matRebar);
        bar.position.set(lx + (rnd() - 0.5) * w * 0.7, h + 4, lz + (rnd() - 0.5) * d * 0.7);
        cityGrp.add(bar);
      }

      addBoxCollider(pc.cx + lx, pc.cz + lz, w * 0.52, d * 0.52, baseY - 2, baseY + h + 4, "Chernograd-0 Ruin");
      return true;
    };

    let placed = 0;
    for (let attempt = 0; attempt < 220 && placed < 76; attempt++) {
      const ring = placed < 22 ? (230 + rnd() * 250) : (placed < 54 ? (600 + rnd() * 540) : (1310 + rnd() * 190));
      const ang = (attempt * 2.39996) + rnd() * 0.18;
      const lx = Math.cos(ang) * ring;
      const lz = Math.sin(ang) * ring;
      const isPanelka = placed >= 40 && (placed % 2 === 0);
      const w = isPanelka ? (44 + rnd() * 24) : (22 + rnd() * 24);
      const d = isPanelka ? (16 + rnd() * 6)  : (22 + rnd() * 24);
      const h = (placed < 22) ? (60 + rnd() * 110) : ((placed < 54) ? (30 + rnd() * 55) : (18 + rnd() * 26));
      if (addRuinedBuilding(lx, lz, w, d, h, attempt % 4)) placed++;
    }

    // Dead Elevated Rail Viaduct (r = 540m) with Derailed Rusted Railcars & Collidable Piers
    const vRad = 540, vSegs = 24;
    for (let i = 0; i < vSegs; i++) {
      if (i === 5 || i === 14 || i === 20) continue;
      const a = (i / vSegs) * Math.PI * 2;
      const vx = Math.cos(a) * vRad, vz = Math.sin(a) * vRad;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14, 3.4), matConcrete);
      pier.position.set(vx, 7, vz); cityGrp.add(pier);
      addBoxCollider(pc.cx + vx, pc.cz + vz, 2.0, 2.0, baseY - 1, baseY + 14.5, "Viaduct Pier");
      const deck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.6, (2 * Math.PI * vRad) / vSegs + 2), matCharred);
      deck.position.set(vx, 14.5, vz); deck.rotation.y = -a; cityGrp.add(deck);
      if (i === 2 || i === 11 || i === 18) {
        const car = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 18), matRust);
        car.position.set(vx, 17.1, vz); car.rotation.set(0.08, -a + 0.14, 0.18); cityGrp.add(car);
      }
    }

    // Burnt-out rusted car & bus husks strictly on road shoulders (never blocking center lane!)
    for (let c = 0; c < 30; c++) {
      const side = (c % 2 === 0) ? 1 : -1;
      const along = -1150 + (c / 30) * 2300;
      if (Math.abs(along) < 190) continue;
      const onNS = c < 15;
      const hx = onNS ? (side * 12.5) : along;
      const hz = onNS ? along : (side * 12.5);
      const isBus = (c % 5 === 0);
      const husk = new THREE.Mesh(new THREE.BoxGeometry(isBus ? 2.6 : 2.1, isBus ? 2.6 : 1.35, isBus ? 9.5 : 4.4), matRust);
      husk.position.set(hx, isBus ? 1.3 : 0.68, hz);
      husk.rotation.y = (onNS ? 0 : Math.PI / 2) + (rnd() - 0.5) * 0.35;
      cityGrp.add(husk);
      addBoxCollider(pc.cx + hx, pc.cz + hz, 1.8, 2.5, baseY - 1, baseY + 2.8, "Burnt Vehicle Husk");
    }

    // ------------------------------------------------------------------------
    // 4. OPERATIONAL CONCRETE BUNKER GARAGE + LONE HAGGARD SURVIVOR
    // ------------------------------------------------------------------------
    const gX = -240, gZ = -180;
    const bunkRoof = new THREE.Mesh(new THREE.BoxGeometry(28, 1.6, 22), matConcrete);
    bunkRoof.position.set(gX, 7.2, gZ); cityGrp.add(bunkRoof);
    for (const sx of [-13.2, 13.2]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7.2, 22), matConcrete);
      wall.position.set(gX + sx, 3.6, gZ); cityGrp.add(wall);
      addBoxCollider(pc.cx + gX + sx, pc.cz + gZ, 1.0, 11.2, baseY - 1, baseY + 8, "Bunker Garage Wall");
    }
    const backW = new THREE.Mesh(new THREE.BoxGeometry(28, 7.2, 1.6), matConcrete);
    backW.position.set(gX, 3.6, gZ - 10.2); cityGrp.add(backW);
    addBoxCollider(pc.cx + gX, pc.cz + gZ - 10.2, 14.2, 1.0, baseY - 1, baseY + 8, "Bunker Garage Back");
    for (const lx of [-6, 6]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 0.6), matSodium);
      lamp.position.set(gX + lx, 6.2, gZ + 2); cityGrp.add(lamp);
    }
    const gen = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.4), matHazard);
    gen.position.set(gX + 10, 0.75, gZ + 8); cityGrp.add(gen);
    addHaggardSurvivor(cityGrp, gX - 9.5, 0, gZ + 7.5, 0.6);

    const gSign = this._makeLoreSignMesh(11.5, 3.4, "#151612", "#f59e0b",
      "CHERNOGRAD-0 BUNKER GARAGE [OPERATIONAL]",
      "GENERATOR ONLINE • DO NOT KILL ENGINE AFTER DUSK",
      "PLAKUCHIY STALKS THE RING ROAD AT NIGHT");
    gSign.position.set(gX, 9.5, gZ + 11.2); cityGrp.add(gSign);

    // ------------------------------------------------------------------------
    // 5. 3 BORED CONCRETE MOUNTAIN ROAD TUNNELS + CONNECTING HIGHWAYS
    // ------------------------------------------------------------------------
    const tunGrp = new THREE.Group();
    tunGrp.name = "Pepel140_Tunnels";
    if (KK.PEPEL_TUNNELS) {
      for (const tun of KK.PEPEL_TUNNELS) {
        const tg = new THREE.Group();
        tg.position.set(tun.cx, baseY, tun.cz);
        if (tun.axis === "x") tg.rotation.y = Math.PI / 2;

        const w = tun.halfW * 2, h = tun.h, l = tun.len;
        const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, l + 160), matAsphalt);
        floor.position.set(0, 0.18, 0); tg.add(floor);
        for (const sx of [-1, 1]) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, l), matConcrete);
          wall.position.set(sx * (tun.halfW + 1.3), h * 0.5, 0); tg.add(wall);
          for (const sz of [-l * 0.5, l * 0.5]) {
            const pCol = new THREE.Mesh(new THREE.BoxGeometry(4.5, h + 5.5, 4.5), matCharred);
            pCol.position.set(sx * (tun.halfW + 2.2), (h + 5.5) * 0.5, sz); tg.add(pCol);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 5.6, 3.2, l), matCharred);
        roof.position.set(0, h + 1.6, 0); tg.add(roof);
        // Sculpted 3D scorched basalt mountain overburden ridge arching seamlessly over the tunnel roof!
        const overbRad = tun.halfW + 14.0;
        const overb = new THREE.Mesh(
          new THREE.CylinderGeometry(overbRad, overbRad * 1.12, l - 8, 10, 1, false, 0, Math.PI),
          matCharred
        );
        overb.rotation.z = Math.PI * 0.5;
        overb.rotation.y = Math.PI * 0.5;
        overb.scale.set(1.0, 1.0, 0.85);
        overb.position.set(0, h + 2.2, 0);
        tg.add(overb);
        for (const sz of [-l * 0.5, l * 0.5]) {
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 6.4, 2.2, 3.8), matHazard);
          lintel.position.set(0, h + 1.4, sz); tg.add(lintel);
        }
        const nLights = Math.max(4, Math.floor(l / 48));
        for (let li = 0; li < nLights; li++) {
          if (li % 4 === 2) continue;
          const lz = -l * 0.45 + (li / Math.max(1, nLights - 1)) * (l * 0.90);
          const tube = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 1.4), matSodium);
          tube.position.set(0, h - 0.2, lz); tg.add(tube);
        }
        if (this.registerTunnel) {
          this.registerTunnel({
            id: tun.id,
            name: tun.name,
            x: tun.cx,
            z: tun.cz,
            yaw: tun.axis === "x" ? Math.PI * 0.5 : 0,
            length: l,
            width: w,
            height: h,
            floorY: baseY,
            lining: "concrete",
            litRatio: 0.75
          });
        } else if (tun.axis === "x") {
          for (const sz of [-1, 1]) addBoxCollider(tun.cx, tun.cz + sz * (tun.halfW + 1.4), l * 0.5, 1.5, baseY - 2, baseY + h + 2, tun.name);
        } else {
          for (const sx of [-1, 1]) addBoxCollider(tun.cx + sx * (tun.halfW + 1.4), tun.cz, 1.5, l * 0.5, baseY - 2, baseY + h + 2, tun.name);
        }
        tunGrp.add(tg);
      }
      if (this._buildTunnelSpatialGrid) this._buildTunnelSpatialGrid();
    }
    // Connector roads: East Tunnel -> CZD Airfield, North Tunnel -> Unit-4 Reactor, West Tunnel -> Western Quarantine Perimeter
    addRoadStrip(tunGrp, 71850, -68150, 18, 1750, Math.PI / 2, baseY);
    addRoadStrip(tunGrp, 68000, -70900, 18, 860, 0, baseY);
    addRoadStrip(tunGrp, 65050, -68000, 18, 920, Math.PI / 2, baseY);

    // ------------------------------------------------------------------------
    // 6. COLOSSAL VOSTOCHNY UNIT-4 NUCLEAR COMPLEX & "ELEPHANT'S FOOT" CORE!
    // ------------------------------------------------------------------------
    const reacGrp = new THREE.Group();
    reacGrp.name = "Vostochny_Unit4_Nuclear_Complex";
    reacGrp.position.set(pr.cx, baseY, pr.cz);

    // Concrete reactor plant apron slab
    const plantPad = new THREE.Mesh(new THREE.BoxGeometry(520, 0.4, 380), matCharred);
    plantPad.position.set(0, 0.2, 0); reacGrp.add(plantPad);

    // 3 TOWERING 95-METER HYPERBOLIC CONCRETE COOLING TOWERS (1 half-collapsed!)
    const ctPositions = [[-165, -75, false], [-55, -105, false], [155, -80, true]];
    for (const [cx, cz, collapsed] of ctPositions) {
      const h1 = collapsed ? 46 : 58;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(24, 38, h1, 16, 1, true), matConcrete);
      lower.position.set(cx, h1 * 0.5, cz); reacGrp.add(lower);
      if (!collapsed) {
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(29, 24, 38, 16, 1, true), matPanelka);
        upper.position.set(cx, 58 + 19, cz); reacGrp.add(upper);
      } else {
        // Jagged blasted top + rebar ribs on collapsed Tower #3
        for (let rb = 0; rb < 10; rb++) {
          const a = (rb / 10) * Math.PI * 2;
          const bar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 12 + (rb % 3) * 6, 0.9), matRebar);
          bar.position.set(cx + Math.cos(a) * 25, 48, cz + Math.sin(a) * 25);
          bar.rotation.z = 0.25 * Math.cos(a); reacGrp.add(bar);
        }
      }
      addBoxCollider(pr.cx + cx, pr.cz + cz, 34, 34, baseY - 2, baseY + 95, "Nuclear Cooling Tower");
    }

    // MASSIVE 130m x 68m x 40m BLOWN-OPEN UNIT-4 REACTOR HALL + CONFINEMENT ARCH!
    // Left & Right thick concrete walls leaving an ENTERABLE central breach corridor in front!
    for (const sx of [-42, 42]) {
      const hallSide = new THREE.Mesh(new THREE.BoxGeometry(46, 38, 68), matConcrete);
      hallSide.position.set(sx, 19, 20); reacGrp.add(hallSide);
      addBoxCollider(pr.cx + sx, pr.cz + 20, 23.5, 34.5, baseY - 2, baseY + 40, "Unit-4 Reactor Hall");
    }
    const hallBack = new THREE.Mesh(new THREE.BoxGeometry(130, 38, 18), matCharred);
    hallBack.position.set(0, 19, -12); reacGrp.add(hallBack);
    addBoxCollider(pr.cx, pr.cz - 12, 65, 9.5, baseY - 2, baseY + 40, "Unit-4 Reactor Core Wall");
    const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(134, 4.5, 44), matCharred);
    hallRoof.position.set(0, 40, 4); hallRoof.rotation.x = 0.14; reacGrp.add(hallRoof);

    // Partially Collapsed Steel New Safe Confinement Arch Ribs spanning over Unit-4!
    for (let ar = 0; ar < 5; ar++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(62, 2.6, 6, 18, Math.PI), matRust);
      rib.position.set(0, 6, -4 + ar * 16);
      rib.rotation.z = (ar === 4) ? 0.12 : 0;
      reacGrp.add(rib);
    }

    // ICONIC 115-METER RED-AND-WHITE STRIPED CHERNOBYL VENT STACK!
    for (let seg = 0; seg < 6; seg++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(4.2 - seg * 0.35, 4.6 - seg * 0.35, 19, 10), (seg % 2 === 0) ? matWhtPaint : matRedPaint);
      st.position.set(22, 10 + seg * 19, -4); reacGrp.add(st);
    }

    // ENTERABLE "ELEPHANT'S FOOT" MOLTEN CORIUM & CHERENKOV-BLUE BREACH CHAMBER!
    // Sits right inside the open central 38m breach between the two Reactor Hall wings!
    const coreFloor = new THREE.Mesh(new THREE.CylinderGeometry(16, 18, 0.6, 16), matCherenkov);
    coreFloor.position.set(0, 0.45, 22); reacGrp.add(coreFloor);
    // Multi-lobed melted corium "Elephant's Foot" mass (unmistakable glowing horror!)
    const efMain = new THREE.Mesh(new THREE.DodecahedronGeometry(6.8, 1), matCorium);
    efMain.scale.set(1.35, 0.72, 1.25); efMain.position.set(0, 3.6, 22); reacGrp.add(efMain);
    const efFlow1 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.6, 1), matRadGlow);
    efFlow1.scale.set(1.6, 0.45, 1.3); efFlow1.position.set(4.5, 1.6, 26); reacGrp.add(efFlow1);
    const efFlow2 = new THREE.Mesh(new THREE.DodecahedronGeometry(3.8, 1), matCherenkov);
    efFlow2.scale.set(1.4, 0.55, 1.1); efFlow2.position.set(-4.2, 2.0, 24); reacGrp.add(efFlow2);
    // Shattered overhead graphite control-rod cap ("Elena" biological shield lid tilted on edge!)
    const bioLid = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 2.8, 14), matRust);
    bioLid.position.set(0, 14.5, 15); bioLid.rotation.set(1.18, 0.25, 0.22); reacGrp.add(bioLid);
    for (let cr = 0; cr < 8; cr++) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 9.5, 6), matRebar);
      rod.position.set(-7 + cr * 2.0, 10.5, 18); rod.rotation.x = 0.45; reacGrp.add(rod);
    }
    addBoxCollider(pr.cx, pr.cz + 22, 6.5, 6.5, baseY, baseY + 6.5, "Elephant's Foot Corium Mass");

    const rSign = this._makeLoreSignMesh(14.0, 4.2, "#121712", "#84cc16",
      "VOSTOCHNY COMBINE — UNIT-4 NUCLEAR COMPLEX",
      "BIO-SHIELD BREACHED • ELEPHANT'S FOOT CORIUM EXPOSED",
      "FATAL GAMMA FLUX — ENTER BREACH AT OWN RISK");
    rSign.position.set(0, 8.0, 74); reacGrp.add(rSign);

    // ------------------------------------------------------------------------
    // 7. 2 DEAD ASH-CHOKED COLLECTIVE FARMS (Barns, Silos, Harvesters, Furrows!)
    // ------------------------------------------------------------------------
    const farmGrp = new THREE.Group();
    farmGrp.name = "Pepel140_Dead_Farms";
    if (KK.PEPEL_FARMS) {
      for (const fm of KK.PEPEL_FARMS) {
        const fy = this.getBaseHeight(fm.cx, fm.cz);
        const fg = new THREE.Group();
        fg.position.set(fm.cx, fy, fm.cz);

        // Blackened ash crop furrow field (160m x 120m)
        const field = new THREE.Mesh(new THREE.BoxGeometry(160, 0.22, 120), matAshSoil);
        field.position.set(0, 0.11, 0); fg.add(field);
        for (let r = -5; r <= 5; r++) {
          const fur = new THREE.Mesh(new THREE.BoxGeometry(150, 0.45, 2.2), matCharred);
          fur.position.set(0, 0.25, r * 10); fg.add(fur);
        }
        // Scorched timber barn skeleton (collidable!)
        const barn = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 16), matWoodDead);
        barn.position.set(-55, 5.5, -45); fg.add(barn);
        const bRoof = new THREE.Mesh(new THREE.ConeGeometry(18, 6.5, 4), matRust);
        bRoof.position.set(-55, 13.5, -45); bRoof.rotation.y = Math.PI / 4; fg.add(bRoof);
        addBoxCollider(fm.cx - 55, fm.cz - 45, 13.5, 8.5, fy - 2, fy + 16, "Dead Barn Skeleton");

        // 3 Corrugated Rusted Grain Silos (1 snapped/tilted, all collidable!)
        for (let s = 0; s < 3; s++) {
          const sx = 45 + s * 18, sz = -44;
          const sh = s === 2 ? 12 : 20;
          const silo = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, sh, 10), matRust);
          silo.position.set(sx, sh * 0.5, sz);
          if (s === 2) silo.rotation.z = 0.28;
          fg.add(silo);
          addBoxCollider(fm.cx + sx, fm.cz + sz, 6.6, 6.6, fy - 2, fy + sh + 2, "Rusted Grain Silo");
        }
        // Rusted abandoned combine harvester
        const harv = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 8.2), matRust);
        harv.position.set(12, 1.8, 34); harv.rotation.y = 0.4; fg.add(harv);
        addBoxCollider(fm.cx + 12, fm.cz + 34, 3.0, 4.5, fy - 1, fy + 4, "Rusted Harvester");

        farmGrp.add(fg);
      }
    }

    // ------------------------------------------------------------------------
    // 8. CHERNOGRAD-0 DEAD-ZONE AIRFIELD (CZD) — DUAL RUNWAYS + OPERATIONAL HANGAR
    // ------------------------------------------------------------------------
    const airGrp = new THREE.Group();
    airGrp.name = "Chernograd0_CZD_Airfield";
    airGrp.position.set(pa.cx, airY, pa.cz);

    const rwyW = new THREE.Mesh(new THREE.BoxGeometry(46, 0.26, 1460), matAsphalt);
    rwyW.position.set(pa.rwyWestX, 0.13, 0); airGrp.add(rwyW);
    for (let i = -14; i <= 14; i++) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.29, 22), matStripe);
      mk.position.set(pa.rwyWestX, 0.15, i * 48); airGrp.add(mk);
    }
    const rwyE = new THREE.Mesh(new THREE.BoxGeometry(44, 0.26, 1420), matRoadCrack);
    rwyE.position.set(pa.rwyEastX, 0.13, 0); airGrp.add(rwyE);
    const wreckFuse = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 46, 10), matRust);
    wreckFuse.rotation.set(0, 0.35, Math.PI / 2); wreckFuse.position.set(pa.rwyEastX, 3.1, 180); airGrp.add(wreckFuse);
    const wreckWing = new THREE.Mesh(new THREE.BoxGeometry(42, 0.8, 7.5), matCharred);
    wreckWing.position.set(pa.rwyEastX - 4, 2.2, 185); wreckWing.rotation.y = 0.35; airGrp.add(wreckWing);

    const term = new THREE.Mesh(new THREE.BoxGeometry(88, 16, 210), matCharred);
    term.position.set(0, 8, 0); airGrp.add(term);
    addBoxCollider(pa.cx, pa.cz, 44.5, 105.5, airY - 2, airY + 17, "CZD Collapsed Terminal");
    const atc = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 11, 58, 8), matConcrete);
    atc.position.set(0, 29, -155); atc.rotation.z = 0.08; airGrp.add(atc);
    addBoxCollider(pa.cx, pa.cz - 155, 11, 11, airY - 2, airY + 62, "CZD ATC Tower");
    const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 9, 8), matDarkCore);
    atcCab.position.set(-4.5, 59, -155); airGrp.add(atcCab);
    const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), matBeacon);
    atcBeacon.position.set(-4.5, 65.5, -155); airGrp.add(atcBeacon);

    const hngRoof = new THREE.Mesh(new THREE.BoxGeometry(52, 2.0, 56), matConcrete);
    hngRoof.position.set(-140, 16.5, 220); airGrp.add(hngRoof);
    for (const sx of [-25, 25]) {
      const hw = new THREE.Mesh(new THREE.BoxGeometry(2.0, 16.5, 56), matConcrete);
      hw.position.set(-140 + sx, 8.25, 220); airGrp.add(hw);
      addBoxCollider(pa.cx - 140 + sx, pa.cz + 220, 1.4, 28.5, airY - 2, airY + 17, "CZD Hangar Wall");
    }
    const hngLamp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 1.2), matSodium);
    hngLamp.position.set(-140, 15.2, 246); airGrp.add(hngLamp);
    addHaggardSurvivor(airGrp, -112, 0, 242, -0.8);

    // Add all groups & merge via Vertex-Color Material Collapse + distance culling!
    for (const [grp, dist] of [[cityGrp, 4000], [tunGrp, 4400], [reacGrp, 4500], [farmGrp, 4000], [airGrp, 4000]]) {
      this.rootGroup.add(grp);
      if (this.registerStaticCullGroup) this.registerStaticCullGroup(grp, dist);
      else if (KK.mergeStaticGroup) KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
    }
    this.pepelCityGroup = cityGrp;
    this.pepelTunnelGroup = tunGrp;
    this.pepelReactorGroup = reacGrp;
    this.pepelFarmGroup = farmGrp;
    this.pepelAirportGroup = airGrp;
  }
});
