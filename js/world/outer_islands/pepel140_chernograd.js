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

    const matMaskRubber = new THREE.MeshStandardMaterial({ color: 0x2a2f29, roughness: 0.85 });
    const matMaskLens   = new THREE.MeshStandardMaterial({ color: 0x090b0c, roughness: 0.18, metalness: 0.72 });
    const matGunSteel   = new THREE.MeshStandardMaterial({ color: 0x1c1e21, roughness: 0.48, metalness: 0.76 });

    const addHaggardSurvivor = (parent, lx, ly, lz, rotY = 0, label = "SURVIVOR", isGuard = false) => {
      const sGrp = new THREE.Group();
      sGrp.position.set(lx, ly, lz);
      sGrp.rotation.y = rotY;
      // Grim, tall gas-masked Exclusion Zone Survivor / Armed Bastion Militia (zero goofy green gremlins!)
      if (KK.AvatarBuilder && KK.AvatarBuilder.buildHumanAvatar) {
        const av = KK.AvatarBuilder.buildHumanAvatar(label, isGuard ? "#2c312b" : "#252629", {
          skinTone: "#9a9c94",
          hairColor: "#1a1b1c",
          hairStyle: "short",
          pantsColor: "#191b1d",
          bootsColor: "#111111",
          hat: isGuard ? "helmet" : "beanie",
          hatColor: isGuard ? "#283024" : "#222426",
          beard: false
        }, { isNpc: true, noShadow: true });
        const avRoot = (av && av.root) ? av.root : av;
        if (avRoot && avRoot.isObject3D) {
          avRoot.scale.set(1.0, 1.02, 1.0);
          avRoot.rotation.x = isGuard ? 0.02 : 0.10;
          avRoot.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
          sGrp.add(avRoot);
        }
      }
      // Soviet GP-5 Gas Mask (hood + twin smoked goggle lenses + front snout filter canister!)
      const maskHood = new THREE.Mesh(new THREE.SphereGeometry(0.155, 8, 7), matMaskRubber);
      maskHood.position.set(0, 1.62, 0.02); sGrp.add(maskHood);
      for (const sx of [-0.055, 0.055]) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 8), matMaskLens);
        lens.rotation.x = Math.PI * 0.5;
        lens.position.set(sx, 1.64, 0.145); sGrp.add(lens);
      }
      const filterCan = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.11, 8), matMaskRubber);
      filterCan.rotation.x = Math.PI * 0.35;
      filterCan.position.set(0, 1.54, 0.17); sGrp.add(filterCan);

      if (isGuard) {
        // AK-74 Assault Rifle silhouette held at ready!
        const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.10, 0.92), matGunSteel);
        rifle.position.set(0.20, 1.18, 0.34); sGrp.add(rifle);
      } else {
        // Glowing orange burn-barrel next to huddled civilian survivors
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.95, 8), matRust);
        barrel.position.set(1.15, 0.48, 0.4); sGrp.add(barrel);
        const ember = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), matFire);
        ember.position.set(1.15, 0.96, 0.4); sGrp.add(ember);
      }
      parent.add(sGrp);
      return sGrp;
    };

    // Helper: STRICT zero-road-overlap & zero-landmark-overlap check for Chernograd-0 local coordinates (lx, lz)
    const ringR = pc.ringRadius || 1120;
    const isClearOfCityRoads = (lx, lz, pad = 26) => {
      const r = Math.hypot(lx, lz);
      if (r < 175 + pad) return false;                                     // Ground-Zero Plaza
      if (Math.abs(lx) < 18 + pad || Math.abs(lz) < 18 + pad) return false; // N-S & E-W 22m spines
      const diag1 = Math.abs(lx - lz) * 0.7071;
      const diag2 = Math.abs(lx + lz) * 0.7071;
      if (diag1 < 14 + pad || diag2 < 14 + pad) return false;              // Both diagonal boulevards!
      if (Math.abs(r - ringR) < 18 + pad) return false;                    // Outer Ring Expressway!
      if (Math.abs(r - 540) < 14 + pad) return false;                      // Dead Elevated Rail Viaduct!
      if (Math.hypot(lx - 330, lz - 140) < 75 + pad) return false;         // Bastion Spire base!
      if (Math.hypot(lx - 425, lz - 185) < 95 + pad) return false;         // Fallen Spire section!
      if (Math.hypot(lx - 420, lz - 380) < 42 + pad) return false;         // Chernograd Ferris Wheel!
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
    // Main E-W & N-S 22m spines extending seamlessly into all 3 Mountain Tunnels (ZERO asphalt gaps!)
    addRoadStrip(cityGrp, 0, -280, 22, 3600, 0);              // N-S spine (reaches z=-70080 into North Tunnel & South toward Dead Farms)
    addRoadStrip(cityGrp, 0, 0, 22, 3960, Math.PI / 2);       // E-W spine (reaches x=66020..69980 seamlessly into West & East Tunnels)
    addRoadStrip(cityGrp, 0, 0, 16, 2520, Math.PI / 4);       // NE-SW radial boulevard
    addRoadStrip(cityGrp, 0, 0, 16, 2520, -Math.PI / 4);      // NW-SE radial boulevard

    // Outer Ring Expressway (36 segments around r = ringR)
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
    // Ring of 8 colliders around crater rim so vehicles can't clip through the rubble berm
    for (let ci = 0; ci < 8; ci++) {
      const ca = (ci / 8) * Math.PI * 2;
      addBoxCollider(pc.cx + Math.cos(ca) * 48, pc.cz + Math.sin(ca) * 48, 8.5, 8.5, baseY - 1, baseY + 4.8, "Blast Crater Rim");
    }
    const radPool = new THREE.Mesh(new THREE.CircleGeometry(40, 18), matAshSoil);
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
    if (this._addOrientedBoxCollider) {
      this._addOrientedBoxCollider(pc.cx + spX + 95, pc.cz + spZ + 45, baseY - 1, baseY + 34, 18, 165, 0.40, "Fallen Bastion Spire");
    } else {
      addBoxCollider(pc.cx + spX + 95, pc.cz + spZ + 45, 78, 36, baseY - 1, baseY + 34, "Fallen Bastion Spire");
    }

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
    for (let attempt = 0; attempt < 240 && placed < 76; attempt++) {
      // Keep outer ruin ring strictly inside flat basin (<= 1420m so zero ruins clip the mountain-ring slope!)
      const ring = placed < 22 ? (230 + rnd() * 250) : (placed < 54 ? (600 + rnd() * 480) : (1210 + rnd() * 190));
      const ang = (attempt * 2.39996) + rnd() * 0.18;
      const lx = Math.cos(ang) * ring;
      const lz = Math.sin(ang) * ring;
      const isPanelka = placed >= 40 && (placed % 2 === 0);
      const w = isPanelka ? (44 + rnd() * 24) : (22 + rnd() * 24);
      const d = isPanelka ? (16 + rnd() * 6)  : (22 + rnd() * 24);
      const h = (placed < 22) ? (60 + rnd() * 110) : ((placed < 54) ? (30 + rnd() * 55) : (18 + rnd() * 26));
      if (addRuinedBuilding(lx, lz, w, d, h, attempt % 4)) placed++;
    }

    // Dead Elevated Rail Viaduct (r = 540m) with Derailed Rusted Railcars & Collidable Piers + Deck!
    const vRad = 540, vSegs = 24;
    const vDeckLen = (2 * Math.PI * vRad) / vSegs + 2;
    for (let i = 0; i < vSegs; i++) {
      if (i === 5 || i === 14 || i === 20) continue;
      const a = (i / vSegs) * Math.PI * 2;
      const vx = Math.cos(a) * vRad, vz = Math.sin(a) * vRad;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14, 3.4), matConcrete);
      pier.position.set(vx, 7, vz); cityGrp.add(pier);
      addBoxCollider(pc.cx + vx, pc.cz + vz, 2.0, 2.0, baseY - 1, baseY + 14.5, "Viaduct Pier");
      const deck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.6, vDeckLen), matCharred);
      deck.position.set(vx, 14.5, vz); deck.rotation.y = -a; cityGrp.add(deck);
      if (this._addOrientedBoxCollider) {
        this._addOrientedBoxCollider(pc.cx + vx, pc.cz + vz, baseY + 13.6, baseY + 15.6, 9.8, vDeckLen, -a, "Viaduct Deck");
      }
      if (i === 2 || i === 11 || i === 18) {
        const car = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 18), matRust);
        car.position.set(vx, 17.1, vz); car.rotation.set(0.08, -a + 0.14, 0.18); cityGrp.add(car);
        if (this._addOrientedBoxCollider) {
          this._addOrientedBoxCollider(pc.cx + vx, pc.cz + vz, baseY + 15.2, baseY + 19.2, 4.0, 18.4, -a + 0.14, "Derailed Railcar");
        }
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
    // 4. COLLAPSED BUILDING RUBBLE ENCROACHING ON DEAD-CITY ROADS (ZERO SIGNS OF LIFE!)
    // ------------------------------------------------------------------------
    for (let rb = 0; rb < 14; rb++) {
      const side = (rb % 2 === 0) ? 1 : -1;
      const along = -980 + (rb / 14) * 1960;
      if (Math.abs(along) < 210) continue;
      const onNS = rb < 7;
      const rx = onNS ? (side * 8.5) : along;
      const rz = onNS ? along : (side * 8.5);
      const rw = 5.5 + (rb % 3) * 2.5, rh = 2.2 + (rb % 4) * 1.1, rd = 6.5 + (rb % 3) * 2.2;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), (rb % 2 === 0) ? matConcrete : matCharred);
      slab.position.set(rx, rh * 0.45, rz);
      slab.rotation.set((rb % 3 - 1) * 0.14, rb * 0.7, (rb % 2 === 0 ? 1 : -1) * 0.18);
      cityGrp.add(slab);
      addBoxCollider(pc.cx + rx, pc.cz + rz, rw * 0.46, rd * 0.46, baseY - 1, baseY + rh + 0.5, "Collapsed Road Rubble");
    }

    // ------------------------------------------------------------------------
    // 5. 3 BORED CONCRETE MOUNTAIN ROAD TUNNELS (Sodium-Lit Interiors + Open Graded Approaches!)
    // ------------------------------------------------------------------------
    const matTunWallLit = new THREE.MeshStandardMaterial({
      color: 0x62666b, emissive: 0x452b0e, emissiveIntensity: 0.48, roughness: 0.88
    });
    const matTunFloorLit = new THREE.MeshStandardMaterial({
      color: 0x2c3035, emissive: 0x1a140c, emissiveIntensity: 0.32, roughness: 0.90
    });
    const tunGrp = new THREE.Group();
    tunGrp.name = "Pepel140_Tunnels";
    if (KK.PEPEL_TUNNELS) {
      for (const tun of KK.PEPEL_TUNNELS) {
        const tg = new THREE.Group();
        tg.position.set(tun.cx, baseY, tun.cz);
        if (tun.axis === "x") tg.rotation.y = Math.PI / 2;

        const w = tun.halfW * 2, h = tun.h, l = tun.len;
        const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, l + 220), matTunFloorLit);
        floor.position.set(0, 0.18, 0); tg.add(floor);
        // Bright reflective center lane dashes so road alignment is crystal-clear inside the bore
        for (let dz = -l * 0.48; dz <= l * 0.48; dz += 22) {
          const dash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 8.0), matStripe);
          dash.position.set(0, 0.38, dz); tg.add(dash);
        }
        for (const sx of [-1, 1]) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, l), matTunWallLit);
          wall.position.set(sx * (tun.halfW + 1.3), h * 0.5, 0); tg.add(wall);
          // Reflective amber hazard safety strips along lower walls
          const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.45, l - 12), matHazard);
          strip.position.set(sx * (tun.halfW - 0.02), 1.35, 0); tg.add(strip);
          for (const sz of [-l * 0.5, l * 0.5]) {
            const pCol = new THREE.Mesh(new THREE.BoxGeometry(4.5, h + 5.5, 4.5), matCharred);
            pCol.position.set(sx * (tun.halfW + 2.2), (h + 5.5) * 0.5, sz); tg.add(pCol);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 5.6, 3.2, l), matTunWallLit);
        roof.position.set(0, h + 1.6, 0); tg.add(roof);
        // NATURAL CONTINUOUS TERRAIN-BLENDED MOUNTAIN ARCH OVER THE TUNNEL!
        // Samples real flanking terrain heights & drapes a displaced vertex-colored mountain ridge over the bore (zero cones!)
        const capW = 136, capL = l - 8, segX = 24, segZ = 32;
        const capGeo = new THREE.PlaneGeometry(capW, capL, segX, segZ);
        capGeo.rotateX(-Math.PI * 0.5);
        const posAttr = capGeo.attributes.position;
        const cols = new Float32Array(posAttr.count * 3);
        const isXAxis = (tun.axis === "x");
        const halfCapW = capW * 0.5, halfCapL = capL * 0.5;
        for (let vi = 0; vi < posAttr.count; vi++) {
          const lx = posAttr.getX(vi); // across tunnel width
          const lz = posAttr.getZ(vi); // along tunnel length
          const wx = isXAxis ? (tun.cx + lz) : (tun.cx + lx);
          const wz = isXAxis ? (tun.cz - lx) : (tun.cz + lz);
          const realH = this.getBaseHeight(wx, wz) - baseY;
          const uAcross = Math.min(1.0, Math.abs(lx) / halfCapW);
          const uAlong  = Math.min(1.0, Math.abs(lz) / halfCapL);
          // Smoothly blend outer flanks (uAcross -> 1) down to exact real terrain height,
          // and arch smoothly over the tunnel roof (h + 3.5m at portals -> +46m alpine crest at center!)
          const acrossEnv = Math.pow(Math.max(0, 1.0 - uAcross), 1.45);
          const alongArch = Math.sin((1.0 - uAlong) * Math.PI * 0.5);
          const crag = (this.fbm ? (this.fbm(wx * 0.0085, wz * 0.0085, 3) - 0.5) : 0) * 18.0 * acrossEnv * alongArch;
          const minRoofY = (Math.abs(lx) < tun.halfW + 6) ? (h + 3.2) : -999;
          const ridgeTarget = h + 3.4 + alongArch * 44.0 + crag;
          const blendW = acrossEnv * acrossEnv * (3 - 2 * acrossEnv);
          const vy = Math.max(minRoofY, realH * (1.0 - blendW) + ridgeTarget * blendW);
          posAttr.setY(vi, vy);

          // Natural radioactive basalt / ash-snow vertex coloring matching chunk_streamer.js!
          const snowF = Math.max(0, Math.min(1, (vy - 24) / 28));
          const nV = (Math.sin(wx * 0.07 + wz * 0.09) * 0.5 + 0.5) * 0.06;
          cols[vi * 3]     = (0.24 + nV) * (1 - snowF) + (0.64 + nV) * snowF;
          cols[vi * 3 + 1] = (0.27 + nV) * (1 - snowF) + (0.67 + nV) * snowF;
          cols[vi * 3 + 2] = (0.21 + nV) * (1 - snowF) + (0.63 + nV) * snowF;
        }
        capGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
        capGeo.computeVertexNormals();
        const matNaturalMtn = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0.02 });
        const mtnCap = new THREE.Mesh(capGeo, matNaturalMtn);
        tg.add(mtnCap);

        for (const sz of [-l * 0.5, l * 0.5]) {
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 6.4, 2.2, 3.8), matHazard);
          lintel.position.set(0, h + 1.4, sz); tg.add(lintel);
        }
        const nLights = Math.max(8, Math.floor(l / 36));
        for (let li = 0; li < nLights; li++) {
          if (li % 5 === 3) continue;
          const lz = -l * 0.46 + (li / Math.max(1, nLights - 1)) * (l * 0.92);
          const tube = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.30, 2.0), matSodium);
          tube.position.set(0, h - 0.18, lz); tg.add(tube);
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
            litRatio: 0.82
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
    // Clean North Tunnel connector road pointing straight to Severnyy Salvage Outpost's South Blast Gate (z=-71908)
    // (E-W highway is handled cleanly by real KK.ROAD_LINKS [14,38] pointing straight at Zastava-14 East Gate & CZD West Gate!)
    addRoadStrip(tunGrp, 68000, -71450, 18, 920, 0, baseY);

    // ------------------------------------------------------------------------
    // 6. COLOSSAL VOSTOCHNY UNIT-4 NUCLEAR COMPLEX & "ELEPHANT'S FOOT" REACTOR HALL
    //    (Modularized in js/world/structures/elephants_foot_reactor.js)
    // ------------------------------------------------------------------------
    const reacGrp = (KK.Structures && KK.Structures.buildUnit4ReactorComplex)
      ? KK.Structures.buildUnit4ReactorComplex(this, {
          pr, baseY, addBoxCollider,
          matCharred, matConcrete, matPanelka, matRebar,
          matHazard, matRust, matSodium, matWhtPaint, matRedPaint,
          matCherenkov, matCorium, matRadGlow
        })
      : new THREE.Group();

    // ------------------------------------------------------------------------
    // 7. 2 DEAD ASH-CHOKED COLLECTIVE FARMS (js/world/structures/pepel_dead_farms.js)
    // ------------------------------------------------------------------------
    const farmGrp = (KK.Structures && KK.Structures.buildPepelDeadFarms)
      ? KK.Structures.buildPepelDeadFarms(this, {
          addBoxCollider, matAshSoil, matCharred, matWoodDead, matRust
        })
      : new THREE.Group();

    // ------------------------------------------------------------------------
    // 8. CHERNOGRAD-0 DEAD-ZONE AIRFIELD (CZD) (js/world/structures/pepel_czd_airfield.js)
    // ------------------------------------------------------------------------
    const airGrp = (KK.Structures && KK.Structures.buildChernogradAirfield)
      ? KK.Structures.buildChernogradAirfield(this, {
          pa, airY, addBoxCollider, addHaggardSurvivor,
          matAsphalt, matStripe, matRoadCrack, matRust, matCharred,
          matConcrete, matDarkCore, matBeacon, matSodium
        })
      : new THREE.Group();

    // ------------------------------------------------------------------------
    // 9. ALL 3 FORTIFIED WALLED SURVIVOR BASTIONS (96x92m Non-Clipping Walls, Road-Facing Solid [N] Blast Gates & Live Animated Survivors!)
    // ------------------------------------------------------------------------
    this.pepelBastions = [];
    const bastionDefs = [
      { id: "bastion_zastava14", name: "Zastava-14 Quarantine Bastion", cx: 64200, cz: -68000, halfW: 96, halfD: 92, gateSide: "east",  nGuards: 4, nCivs: 5 },
      { id: "bastion_czd",       name: "CZD Airfield Refugee Bastion",  cx: 72250, cz: -68000, halfW: 96, halfD: 92, gateSide: "west",  nGuards: 4, nCivs: 5 },
      { id: "bastion_severnyy",  name: "Severnyy Salvage Outpost",      cx: 68000, cz: -72000, halfW: 96, halfD: 92, gateSide: "south", nGuards: 4, nCivs: 5 }
    ];
    const matGateSteel = new THREE.MeshStandardMaterial({ color: 0x3b4046, roughness: 0.65, metalness: 0.62 });
    const matSafeAmb   = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matTarpDirty = new THREE.MeshStandardMaterial({ color: 0x454e3c, roughness: 0.96, side: THREE.DoubleSide });
    const matScrapTin  = new THREE.MeshStandardMaterial({ color: 0x5c4a3a, roughness: 0.88, metalness: 0.35 });
    const bastGrp = new THREE.Group();
    bastGrp.name = "Pepel140_Walled_Bastions";

    for (const bd of bastionDefs) {
      const by = this.getBaseHeight(bd.cx, bd.cz);
      const bg = new THREE.Group();
      bg.position.set(bd.cx, by, bd.cz);
      const wallH = 12.0, wallT = 2.8, gateHalfW = 9.5;
      const isNSGate = (bd.gateSide === "south" || bd.gateSide === "north");
      const gateSign = (bd.gateSide === "east" || bd.gateSide === "south") ? 1 : -1;

      // Helper to add a solid perimeter wall segment
      const addWallSeg = (lx, lz, w, d, lbl) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), matConcrete);
        m.position.set(lx, wallH * 0.5, lz); bg.add(m);
        addBoxCollider(bd.cx + lx, bd.cz + lz, w * 0.5, d * 0.5, by - 2, by + wallH + 2, lbl);
      };

      // Build 3 solid walls + 1 road-facing Blast Gate wall (100% outside all town buildings!)
      if (bd.gateSide !== "north") addWallSeg(0, -bd.halfD, bd.halfW * 2, wallT, `${bd.name} North Wall`);
      if (bd.gateSide !== "south") addWallSeg(0,  bd.halfD, bd.halfW * 2, wallT, `${bd.name} South Wall`);
      if (bd.gateSide !== "west")  addWallSeg(-bd.halfW, 0, wallT, bd.halfD * 2, `${bd.name} West Wall`);
      if (bd.gateSide !== "east")  addWallSeg( bd.halfW, 0, wallT, bd.halfD * 2, `${bd.name} East Wall`);

      let gateX = bd.cx, gateZ = bd.cz, gateLeft, gateRight, gateCollider, gateLampMat;
      let gateLamp = null;
      gateLampMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
      if (isNSGate) {
        const gz = gateSign * bd.halfD;
        gateZ = bd.cz + gz;
        const wingLen = bd.halfW - gateHalfW;
        for (const sx of [-1, 1]) {
          addWallSeg(sx * (gateHalfW + wingLen * 0.5), gz, wingLen, wallT, `${bd.name} Gate Wall`);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(gateHalfW * 2 + 4, 2.8, 3.8), matHazard);
        lintel.position.set(0, wallH - 1.2, gz); bg.add(lintel);
        gateLamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.1, 4.1), gateLampMat);
        gateLamp.position.set(0, wallH - 1.2, gz); bg.add(gateLamp);
        gateLeft = new THREE.Mesh(new THREE.BoxGeometry(gateHalfW, wallH - 2.4, 1.6), matGateSteel);
        gateLeft.position.set(-gateHalfW * 0.5, (wallH - 2.4) * 0.5, gz);
        const barL = new THREE.Mesh(new THREE.BoxGeometry(gateHalfW - 0.6, 1.1, 1.85), matHazard);
        barL.position.set(0, -1.2, 0); gateLeft.add(barL); bg.add(gateLeft);
        gateRight = new THREE.Mesh(new THREE.BoxGeometry(gateHalfW, wallH - 2.4, 1.6), matGateSteel);
        gateRight.position.set(gateHalfW * 0.5, (wallH - 2.4) * 0.5, gz);
        const barR = new THREE.Mesh(new THREE.BoxGeometry(gateHalfW - 0.6, 1.1, 1.85), matHazard);
        barR.position.set(0, -1.2, 0); gateRight.add(barR); bg.add(gateRight);
        gateCollider = { minX: gateX - gateHalfW, maxX: gateX + gateHalfW, minZ: gateZ - 1.6, maxZ: gateZ + 1.6, yMin: by - 2, yMax: by + wallH, disabled: false, label: `${bd.name} Closed Blast Gate` };
        this.buildingColliders.push(gateCollider);
        const bSign = this._makeLoreSignMesh(14.0, 3.6, "#151816", "#ffb703", bd.name.toUpperCase(), "PRESS [N] TO OPEN / SEAL BLAST GATE", "KEEP GATE SEALED AT NIGHT");
        bSign.position.set(0, wallH + 2.2, gz + gateSign * 2.2);
        if (gateSign < 0) bSign.rotation.y = Math.PI;
        bg.add(bSign);
      } else {
        const gx = gateSign * bd.halfW;
        gateX = bd.cx + gx;
        const wingLen = bd.halfD - gateHalfW;
        for (const sz of [-1, 1]) {
          addWallSeg(gx, sz * (gateHalfW + wingLen * 0.5), wallT, wingLen, `${bd.name} Gate Wall`);
        }
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.8, gateHalfW * 2 + 4), matHazard);
        lintel.position.set(gx, wallH - 1.2, 0); bg.add(lintel);
        gateLamp = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.1, 4.2), gateLampMat);
        gateLamp.position.set(gx, wallH - 1.2, 0); bg.add(gateLamp);
        gateLeft = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH - 2.4, gateHalfW), matGateSteel);
        gateLeft.position.set(gx, (wallH - 2.4) * 0.5, -gateHalfW * 0.5);
        const barL = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.1, gateHalfW - 0.6), matHazard);
        barL.position.set(0, -1.2, 0); gateLeft.add(barL); bg.add(gateLeft);
        gateRight = new THREE.Mesh(new THREE.BoxGeometry(1.6, wallH - 2.4, gateHalfW), matGateSteel);
        gateRight.position.set(gx, (wallH - 2.4) * 0.5, gateHalfW * 0.5);
        const barR = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.1, gateHalfW - 0.6), matHazard);
        barR.position.set(0, -1.2, 0); gateRight.add(barR); bg.add(gateRight);
        gateCollider = { minX: gateX - 1.6, maxX: gateX + 1.6, minZ: gateZ - gateHalfW, maxZ: gateZ + gateHalfW, yMin: by - 2, yMax: by + wallH, disabled: false, label: `${bd.name} Closed Blast Gate` };
        this.buildingColliders.push(gateCollider);
        const bSign = this._makeLoreSignMesh(14.0, 3.6, "#151816", "#ffb703", bd.name.toUpperCase(), "PRESS [N] TO OPEN / SEAL BLAST GATE", "KEEP GATE SEALED AT NIGHT");
        bSign.position.set(gx + gateSign * 2.2, wallH + 2.2, 0);
        bSign.rotation.y = gateSign > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        bg.add(bSign);
      }

      // Decaying scrap-tin shanties strictly tucked into the 4 far outer corners (±76m — ZERO clipping with town buildings!)
      for (const [sx, sz, rot] of [[-78, -74, 0.12], [78, -74, -0.18], [-78, 74, 0.08], [78, 74, -0.14]]) {
        const shack = new THREE.Mesh(new THREE.BoxGeometry(9.5, 3.6, 6.5), matScrapTin);
        shack.position.set(sx, 1.8, sz); shack.rotation.y = rot; bg.add(shack);
        const tarpRoof = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.25, 7.6), matTarpDirty);
        tarpRoof.position.set(sx, 3.75, sz); tarpRoof.rotation.set(0.08, rot, 0.10); bg.add(tarpRoof);
        addBoxCollider(bd.cx + sx, bd.cz + sz, 4.9, 3.4, by - 1, by + 4.2, "Scrap Survivor Shanty");
      }

      // 4 Corner Guard Watchtowers with Searchlight Beacons + solid colliders
      const beacons = [];
      for (const [cx, cz] of [[-bd.halfW, -bd.halfD], [bd.halfW, -bd.halfD], [-bd.halfW, bd.halfD], [bd.halfW, bd.halfD]]) {
        const twr = new THREE.Mesh(new THREE.BoxGeometry(5.5, 17.0, 5.5), matCharred);
        twr.position.set(cx, 8.5, cz); bg.add(twr);
        addBoxCollider(bd.cx + cx, bd.cz + cz, 3.0, 3.0, by - 2, by + 17.5, `${bd.name} Watchtower`);
        const bc = new THREE.Mesh(new THREE.SphereGeometry(1.05, 7, 6), matSafeAmb.clone());
        bc.position.set(cx, 18.0, cz); bg.add(bc);
        beacons.push(bc);
      }

      // Spawn Live Animated Gas-Masked Survivors & Patrolling Armed Bastion Militia near the gate apron!
      const survivors = [];
      for (let gi = 0; gi < bd.nGuards; gi++) {
        const off = -18 + gi * 12;
        const lx = isNSGate ? off : (gateSign * (bd.halfW - 14));
        const lz = isNSGate ? (gateSign * (bd.halfD - 14)) : off;
        const mesh = addHaggardSurvivor(bg, lx, 0, lz, 0, "MILITIA", true);
        survivors.push({ mesh, armed: true, alive: true, fireCd: 0.4 + Math.random() * 0.6, baseLx: lx, baseLz: lz, lx, lz, phase: gi * 1.7, gx: bd.cx + lx, gy: by, gz: bd.cz + lz });
      }
      for (let ci = 0; ci < bd.nCivs; ci++) {
        const lx = -62 + (ci % 3) * 14;
        const lz = -62 + Math.floor(ci / 3) * 14;
        const mesh = addHaggardSurvivor(bg, lx, 0, lz, ci * 1.1, "SURVIVOR", false);
        survivors.push({ mesh, armed: false, alive: true, fireCd: 0, baseLx: lx, baseLz: lz, lx, lz, phase: ci * 2.1, gx: bd.cx + lx, gy: by, gz: bd.cz + lz });
      }

      bastGrp.add(bg);
      this.pepelBastions.push({
        id: bd.id, name: bd.name, cx: bd.cx, cz: bd.cz, by,
        halfW: bd.halfW, halfD: bd.halfD, gateSide: bd.gateSide, isNSGate,
        gateX, gateZ, gateHalfW, wallH,
        gateLeft, gateRight, gateLamp, gateCollider, gateLampMat, gateOpen: false, gateSlide: 0,
        beacons, survivors, aliveCount: survivors.length,
        underBreach: false, breachNotified: false
      });
    }
    this.rootGroup.add(bastGrp);

    // ------------------------------------------------------------------------
    // 10. TWO ADDITIONAL DEAD CITIES (Severo-Zavod & Krasny-Mir) + LANDMARKS!
    // ------------------------------------------------------------------------
    const poiGrp = new THREE.Group();
    poiGrp.name = "Pepel140_DeadCities_And_Landmarks";

    if (KK.PEPEL_DEAD_CITIES) {
      for (let dci = 0; dci < KK.PEPEL_DEAD_CITIES.length; dci++) {
        const dc = KK.PEPEL_DEAD_CITIES[dci];
        if (dc.id === "chernograd_0") continue;
        const dcY = (dc._baseH !== undefined) ? dc._baseH : this.getBaseHeight(dc.cx, dc.cz);
        const dcg = new THREE.Group();
        dcg.position.set(dc.cx, dcY, dc.cz);
        const isInd = dc.style === "industrial";
        let ds = 4200 + dci * 997;
        const dRnd = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };

        // Paved cracked central cross-avenues + central dead plaza!
        const avLen = dc.radius * 1.75;
        const avX = new THREE.Mesh(new THREE.BoxGeometry(avLen, 0.24, 18), matRoadCrack); avX.position.set(0, 0.12, 0); dcg.add(avX);
        const avZ = new THREE.Mesh(new THREE.BoxGeometry(18, 0.24, avLen), matRoadCrack); avZ.position.set(0, 0.12, 0); dcg.add(avZ);
        const plaza = new THREE.Mesh(new THREE.CylinderGeometry(58, 60, 0.28, 16), matAshSoil); plaza.position.set(0, 0.14, 0); dcg.add(plaza);

        // 56 High-Detail Ruined Soviet Buildings (window bands, blown-out dark cores, jagged parapets & rebar!)
        for (let bi = 0; bi < 56; bi++) {
          const ang = dRnd() * Math.PI * 2;
          const dist = 85 + dRnd() * (dc.radius - 140);
          const lx = Math.cos(ang) * dist;
          const lz = Math.sin(ang) * dist;
          if (Math.abs(lx) < 34 || Math.abs(lz) < 34) continue;
          const bw = isInd ? (32 + dRnd() * 28) : (26 + dRnd() * 22);
          const bd = isInd ? (20 + dRnd() * 20) : (14 + dRnd() * 12);
          const bh = isInd ? (16 + dRnd() * 26) : (22 + dRnd() * 46);
          const bg = new THREE.Group();
          bg.position.set(lx, 0, lz);
          bg.rotation.y = (bi % 4) * (Math.PI * 0.5);
          if (bi % 6 === 0) bg.rotation.z = (dRnd() - 0.5) * 0.10;

          const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), (bi % 3 === 0) ? matCharred : ((bi % 3 === 1) ? matPanelka : matConcrete));
          body.position.y = bh * 0.5; bg.add(body);

          // Hollowed-out dark charred window bands across every floor!
          const floors = Math.max(2, Math.min(8, Math.floor(bh / 5.5)));
          for (let fl = 1; fl < floors; fl++) {
            const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.35, 1.85, bd + 0.35), matDarkCore);
            band.position.y = fl * (bh / floors); bg.add(band);
          }
          // Jagged blown-open roof parapet & exposed steel rebar ribs!
          const parapet = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.65, 3.2, bd * 0.55), matCharred);
          parapet.position.set((dRnd() - 0.5) * bw * 0.25, bh + 1.4, (dRnd() - 0.5) * bd * 0.25);
          parapet.rotation.z = (dRnd() - 0.5) * 0.22; bg.add(parapet);
          for (let rb = 0; rb < 3; rb++) {
            const bar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.5 + rb * 1.8, 0.45), matRebar);
            bar.position.set((rb - 1) * bw * 0.26, bh + 2.4, (rb % 2 === 0 ? 1 : -1) * bd * 0.3);
            bar.rotation.z = (rb - 1) * 0.25; bg.add(bar);
          }
          if (isInd && bi % 5 === 0) {
            const stack = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.8, 62, 10), matCharred);
            stack.position.set(bw * 0.42, 31, 0); bg.add(stack);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.7, 5.5, 10), matRedPaint);
            band.position.set(bw * 0.42, 54, 0); bg.add(band);
          }
          dcg.add(bg);
          addBoxCollider(dc.cx + lx, dc.cz + lz, Math.max(bw, bd) * 0.48, Math.max(bw, bd) * 0.48, dcY - 2, dcY + bh + 1, `${dc.name} Ruin`);
        }

        // Collapsed rubble & burnt-out Soviet buses/trucks encroaching on satellite dead-city streets!
        for (let r = 0; r < 14; r++) {
          const along = -dc.radius * 0.72 + (r / 14) * (dc.radius * 1.44);
          if (Math.abs(along) < 70) continue;
          const onX = r < 7;
          const rx = onX ? along : ((r % 2 === 0 ? 1 : -1) * 9.5);
          const rz = onX ? ((r % 2 === 0 ? 1 : -1) * 9.5) : along;
          const isBus = (r % 3 === 0);
          const rubble = new THREE.Mesh(
            new THREE.BoxGeometry(isBus ? 2.6 : 6.2, isBus ? 2.5 : 2.4, isBus ? 9.6 : 5.0),
            (r % 2 === 0) ? matRust : matCharred
          );
          rubble.position.set(rx, isBus ? 1.25 : 1.2, rz);
          rubble.rotation.set(isBus ? 0.05 : 0.14, (onX ? Math.PI * 0.5 : 0) + (r % 3 - 1) * 0.22, isBus ? 0.12 : -0.14);
          dcg.add(rubble);
          addBoxCollider(dc.cx + rx, dc.cz + rz, 3.0, 3.0, dcY - 1, dcY + 3.0, isBus ? "Burnt Bus Wreck" : "Collapsed City Rubble");
        }
        poiGrp.add(dcg);
      }
    }

    // A. Pripyat-Style Frozen Ferris Wheel (Chernograd East Plaza: 68420, -67620)
    const fwGrp = new THREE.Group();
    fwGrp.position.set(68420, baseY, -67620);
    for (const sx of [-5.5, 5.5]) {
      const legA = new THREE.Mesh(new THREE.BoxGeometry(1.1, 24, 1.1), matRust);
      legA.position.set(sx, 11.5, -5.2); legA.rotation.x = 0.24; fwGrp.add(legA);
      const legB = new THREE.Mesh(new THREE.BoxGeometry(1.1, 24, 1.1), matRust);
      legB.position.set(sx, 11.5,  5.2); legB.rotation.x = -0.24; fwGrp.add(legB);
    }
    const fwWheel = new THREE.Group();
    fwWheel.position.set(0, 22, 0);
    const fwRim = new THREE.Mesh(new THREE.TorusGeometry(16.5, 0.55, 6, 20), matRust);
    fwRim.rotation.y = Math.PI * 0.5; fwWheel.add(fwRim);
    const matGondola = new THREE.MeshStandardMaterial({ color: 0xb59b32, roughness: 0.88 });
    for (let sp = 0; sp < 10; sp++) {
      const a = (sp / 10) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.35, 33, 0.35), matRust);
      spoke.rotation.x = a; fwWheel.add(spoke);
      const car = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 1.8), matGondola);
      car.position.set(0, Math.sin(a) * 16.5 - 1.2, Math.cos(a) * 16.5); fwWheel.add(car);
    }
    fwGrp.add(fwWheel);
    this._pepelFerrisWheel = fwWheel;
    addBoxCollider(68420, -67620, 7.0, 9.0, baseY - 2, baseY + 38, "Chernograd Frozen Ferris Wheel");
    this.rootGroup.add(fwGrp);

    // B. Colossal Duga-140 Over-the-Horizon Radar Array (61200, -73200 — Far NW, 100% clear of CZD Airport flight paths!)
    const dugaY = this.getBaseHeight(61200, -73200);
    const dugaGrp = new THREE.Group();
    dugaGrp.position.set(61200, dugaY, -73200);
    dugaGrp.rotation.y = 0.32;
    for (let col = -4; col <= 4; col++) {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(2.2, 105, 2.2), matRust);
      mast.position.set(col * 20, 52.5, 0); dugaGrp.add(mast);
    }
    for (let row = 1; row <= 6; row++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(168, 1.6, 1.8), matRust);
      beam.position.set(0, row * 16, 0); dugaGrp.add(beam);
    }
    const dSign = this._makeLoreSignMesh(14, 3.6, "#141618", "#ef4444", "OBJECT DUGA-140 // OTH RADAR", "RESTRICTED SOVIET WOODPECKER ARRAY", "HIGH RESIDUAL RF & GAMMA ZONE");
    dSign.position.set(0, 6.5, 16); dugaGrp.add(dSign);
    if (this._addOrientedBoxCollider) {
      this._addOrientedBoxCollider(61200, -73200, dugaY - 2, dugaY + 105, 168, 9.0, 0.32, "Duga-140 Radar Array");
    } else {
      addBoxCollider(61200, -73200, 82, 4.5, dugaY - 2, dugaY + 105, "Duga-140 Radar Array");
    }
    poiGrp.add(dugaGrp);

    // C. Buryakovka Irradiated Vehicle Graveyard (69450, -69250)
    const gyY = this.getBaseHeight(69450, -69250);
    const gyGrp = new THREE.Group();
    gyGrp.position.set(69450, gyY, -69250);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const hx = -32 + c * 16, hz = -18 + r * 18;
        const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 7.2), (r === 2) ? matCharred : matRust);
        hull.position.set(hx, 1.15, hz);
        hull.rotation.y = 0.15 * ((r + c) % 3 - 1);
        gyGrp.add(hull);
        addBoxCollider(69450 + hx, -69250 + hz, 2.2, 3.8, gyY - 1, gyY + 3.0, "Irradiated Vehicle Hulk");
      }
    }
    poiGrp.add(gyGrp);

    // Let _initWorldDistanceCulling merge each group ONCE and preserve full 4000-4800m landmark visibility via customCullDist!
    for (const [grp, dist] of [[cityGrp, 4000], [tunGrp, 4400], [reacGrp, 4500], [farmGrp, 4000], [airGrp, 4000], [poiGrp, 4800]]) {
      grp.userData = grp.userData || {};
      grp.userData.customCullDist = dist;
      this.rootGroup.add(grp);
    }
    this.pepelCityGroup = cityGrp;
    this.pepelTunnelGroup = tunGrp;
    this.pepelReactorGroup = reacGrp;
    this.pepelFarmGroup = farmGrp;
    this.pepelAirportGroup = airGrp;
  },

  tryTogglePepelBastionGate(px, pz, game, fromNetwork = false) {
    if (!this.pepelBastions || !this.pepelBastions.length) return false;
    for (let i = 0; i < this.pepelBastions.length; i++) {
      const b = this.pepelBastions[i];
      if (Math.hypot(px - b.gateX, pz - b.gateZ) < 38) {
        b.gateOpen = !b.gateOpen;
        if (game && game.audio && game.audio.playImpact) game.audio.playImpact(0.65);
        if (game && game.ui) {
          game.ui.toast(
            b.gateOpen
              ? `🔓 ${b.name.toUpperCase()} BLAST GATE OPENING! Press [N] to seal it behind you!`
              : `🔒 ${b.name.toUpperCase()} STEEL BLAST GATE SEALING! Solid monster-proof barrier locked!`
          );
        }
        if (!fromNetwork && game && game.network && game.network.connected && typeof game.network.sendBastionGateToggle === "function") {
          game.network.sendBastionGateToggle(b.id, b.gateOpen);
        }
        return true;
      }
    }
    return false;
  },

  isInsidePepelBastion(gx, gz) {
    if (!this.pepelBastions) return null;
    for (let i = 0; i < this.pepelBastions.length; i++) {
      const b = this.pepelBastions[i];
      if (Math.abs(gx - b.cx) < b.halfW - 1.5 && Math.abs(gz - b.cz) < b.halfD - 1.5) return b;
    }
    return null;
  },

  updatePepelBastions(dt, focusGx, focusGz, game) {
    const pc = KK.PEPEL_CITY || { cx: 68000, cz: -68000 };
    const dIsland = Math.hypot(focusGx - pc.cx, focusGz - pc.cz);
    if (dIsland > 16500) {
      if (game && game._pepelRadDose > 0) game._pepelRadDose = Math.max(0, game._pepelRadDose - dt * 12);
      if (game) game._pepelRadRate = 0;
      return;
    }

    if (this._pepelFerrisWheel) this._pepelFerrisWheel.rotation.x += dt * 0.045;

    // Readable, atmospheric Nuclear-Winter Fog & Snow in the 3 Dead Cities (never blinds you!)
    let cityFogBlend = 0, cityFogDens = 0.0016, cityFogHex = 0x4a504d, snowMult = 1.0;
    if (KK.PEPEL_DEAD_CITIES) {
      for (let i = 0; i < KK.PEPEL_DEAD_CITIES.length; i++) {
        const dc = KK.PEPEL_DEAD_CITIES[i];
        const dC = Math.hypot(focusGx - dc.cx, focusGz - dc.cz);
        const outerR = dc.radius + 420;
        if (dC < outerR) {
          const u = dC < dc.radius * 0.72 ? 1.0 : Math.max(0, 1.0 - (dC - dc.radius * 0.72) / (outerR - dc.radius * 0.72));
          const b = u * u * (3 - 2 * u);
          if (b > cityFogBlend) {
            cityFogBlend = b;
            cityFogDens = dc.fogDensity;
            cityFogHex = dc.fogHex;
            snowMult = 1.0 + (dc.snowRate || 1.0) * 2.0 * b;
          }
        }
      }
    }
    if (cityFogBlend > 0.01 && game && game.scene && game.scene.fog && !(game.thermalMode > 0)) {
      if (!this._tmpCityFogCol) this._tmpCityFogCol = new THREE.Color();
      this._tmpCityFogCol.setHex(cityFogHex);
      game.scene.fog.color.lerp(this._tmpCityFogCol, cityFogBlend * 0.65);
      game.scene.fog.density = Math.max(game.scene.fog.density, cityFogDens * cityFogBlend);
    }

    this._pepelAshCd = (this._pepelAshCd || 0) - dt;
    if (this._pepelAshCd <= 0 && game && game.particles) {
      this._pepelAshCd = 0.085;
      const py = (game.planes && game.planes.activePlane) ? game.planes.activePlane.gy : (game.onFoot ? game.playerFoot.y : (game.vehicle ? game.vehicle.pos.y : 0));
      const count = Math.min(8, Math.round(3 * snowMult));
      for (let k = 0; k < count; k++) {
        const isSnowFlake = (k % 2 === 0);
        game.particles.emitRGB(
          focusGx + (Math.random() - 0.5) * 68, py + 11 + Math.random() * 14, focusGz + (Math.random() - 0.5) * 68,
          (Math.random() - 0.5) * 3.5, -2.4 - Math.random() * 1.6, (Math.random() - 0.5) * 3.5,
          isSnowFlake ? 0.82 : 0.48, isSnowFlake ? 0.85 : 0.50, isSnowFlake ? 0.84 : 0.46,
          0.45 + Math.random() * 0.40, 0, 3.4
        );
      }
    }

    // ========================================================================
    // UNIFIED OSTROV PEPEL-140 RADIATION SYSTEM (Single Source of Truth!)
    // Tracks actual player position (on-foot / car / boat / plane), honors
    // Bastion safe-zone shelter & decontamination, tiered hotspots, NBC armor,
    // Geiger audio, Sievert dose accumulation, and radiation HUD glitch!
    // ========================================================================
    const inBastion = this.isInsidePepelBastion(focusGx, focusGz);
    const pr = KK.PEPEL_REACTOR || { cx: 68000, cz: -75800 };
    const inPlane = !!(game && game.planes && game.planes.activePlane && !game.onFoot);
    const focusGy = inPlane
      ? game.planes.activePlane.gy
      : (game && game.onFoot && game.playerFoot)
        ? game.playerFoot.y
        : (game && game.vehicle && game.vehicle.pos ? game.vehicle.pos.y : this.getBaseHeight(focusGx, focusGz));
    const groundAtFocus = this.getBaseHeight(focusGx, focusGz);
    const agl = Math.max(0, focusGy - groundAtFocus);

    const dCore = Math.hypot(focusGx - pr.cx, focusGz - (pr.cz + 22));
    const dAnomaly = Math.hypot(focusGx - 69650, focusGz - (-67200));
    const dDuga = Math.hypot(focusGx - 61200, focusGz - (-73200));

    let mSvHr = 0;
    if (!inBastion) {
      const altAtten = agl > 35 ? Math.max(0.05, 1.0 - (agl - 35) / 260) : 1.0;
      if (dCore < 36) mSvHr = 950;
      else if (dCore < 140) mSvHr = 240;
      else if (dCore < 360) mSvHr = 55;
      else if (dAnomaly < 65) mSvHr = 180;
      else if (dDuga < 140) mSvHr = 35;
      else if (cityFogBlend > 0.2) mSvHr = 12 * cityFogBlend;
      else mSvHr = 2.5;
      mSvHr *= altAtten;
    }

    const vehSpec = (game && game.vehicle && !game.onFoot && !inPlane) ? game.vehicle.spec : null;
    const vehUpgrades = (game && game.vehicle && game.vehicle.upgrades) ? game.vehicle.upgrades : null;
    const hasNbcShield = inPlane || !!(vehSpec && (
      vehSpec.isTracked || vehSpec.armor || vehSpec.isSchreckensfurst ||
      vehSpec.id === "kamaz" || (vehUpgrades && vehUpgrades.t72EmpShield)
    ));
    const effectiveRate = hasNbcShield ? (mSvHr * 0.08) : mSvHr;

    if (game) {
      game._pepelRadRate = effectiveRate;
      game._pepelRadDose = game._pepelRadDose || 0;
      if (inBastion) {
        game._pepelRadDose = Math.max(0, game._pepelRadDose - dt * 18);
      } else if (effectiveRate >= 25) {
        game._pepelRadDose = Math.min(100, game._pepelRadDose + dt * (effectiveRate / 38));
      } else {
        game._pepelRadDose = Math.max(0, game._pepelRadDose - dt * 3.5);
      }
    }

    const radIntensity = Math.min(1.0, mSvHr / 220);
    this._pepelGeigerCd = (this._pepelGeigerCd || 0) - dt;
    if (!inBastion && radIntensity > 0.01 && this._pepelGeigerCd <= 0 && game && game.audio && game.audio.playGeigerClick) {
      this._pepelGeigerCd = mSvHr >= 400
        ? (0.035 + Math.random() * 0.045)
        : (0.14 + Math.random() * Math.max(0.12, 1.15 - radIntensity));
      game.audio.playGeigerClick(Math.max(0.12, radIntensity));
    }

    if (game && !inBastion && effectiveRate >= 45) {
      if (mSvHr >= 150 && (game.empGlitchTimer || 0) < 0.35) {
        game.empGlitchTimer = Math.max(game.empGlitchTimer || 0, 0.55);
        game.empKind = "radiation";
      }
      this._pepelGammaCd = (this._pepelGammaCd || 0) - dt;
      if (this._pepelGammaCd <= 0) {
        this._pepelGammaCd = mSvHr >= 400 ? 0.85 : 1.4;
        const dmgScale = mSvHr >= 400 ? 1.0 : 0.45;
        if (game.onFoot && typeof game.damageLocalPlayer === "function") {
          game.damageLocalPlayer(Math.round(9 * dmgScale), dCore < 140 ? "UNIT-4 ELEPHANT'S FOOT GAMMA FLUX" : "PEPEL-140 RADIATION SICKNESS", null, true, null, false);
        } else if (!inPlane && game.vehicle && game.vehicle.vState && game.vehicle.vState.health) {
          game.vehicle.vState.health.engine = Math.max(5, (game.vehicle.vState.health.engine || 100) - 3.0 * dmgScale);
          if (game.vehicle.parts && game.vehicle.parts.sparkPlugs) {
            game.vehicle.parts.sparkPlugs.hp = Math.max(12, (game.vehicle.parts.sparkPlugs.hp || 100) - 2.2 * dmgScale);
          }
        }
        if (game.ui && (!this._gammaToastAt || performance.now() - this._gammaToastAt > 5000)) {
          this._gammaToastAt = performance.now();
          const zoneName = dCore < 45 ? "UNIT-4 ELEPHANT'S FOOT" : (dAnomaly < 65 ? "GRAVITY ANOMALY CRATER" : "UNIT-4 PERIMETER");
          game.ui.toast(`☢ ${Math.round(mSvHr)} mSv/h AT ${zoneName}! Seek Bastion shelter or use an NBC-armored rig!`, true);
        }
      }
    }

    if (!this.pepelBastions || !this.pepelBastions.length) return;
    const plk = KK._activePlakuchiy;
    const nowT = performance.now() * 0.001;

    for (let i = 0; i < this.pepelBastions.length; i++) {
      const b = this.pepelBastions[i];
      const tgtSlide = b.gateOpen ? 1.0 : 0.0;
      b.gateSlide += (tgtSlide - b.gateSlide) * Math.min(1, dt * 2.2);
      const slideOff = b.gateSlide * (b.gateHalfW + 1.5);
      if (b.isNSGate) {
        b.gateLeft.position.x = -b.gateHalfW * 0.5 - slideOff;
        b.gateRight.position.x = b.gateHalfW * 0.5 + slideOff;
      } else {
        b.gateLeft.position.z = -b.gateHalfW * 0.5 - slideOff;
        b.gateRight.position.z = b.gateHalfW * 0.5 + slideOff;
      }
      if (b.gateLampMat) {
        const moving = Math.abs(tgtSlide - b.gateSlide) > 0.04;
        if (moving) b.gateLampMat.color.setHex(Math.sin(nowT * 16) > 0 ? 0xffb703 : 0x553300);
        else b.gateLampMat.color.setHex(b.gateOpen ? 0x22ee66 : 0xff2a2a);
      }
      if (b.gateCollider) {
        const isOpenEnough = (b.gateSlide > 0.65);
        b.gateCollider.disabled = isOpenEnough;
        b.gateCollider.yMax = isOpenEnough ? (b.by - 20) : (b.by + b.wallH);
      }

      const isOverrun = (b.aliveCount <= 0);
      for (let bi = 0; bi < b.beacons.length; bi++) {
        const bc = b.beacons[bi];
        if (b.underBreach) bc.material.color.setHex(Math.sin(nowT * 14 + bi) > 0 ? 0xff1111 : 0x330000);
        else if (isOverrun) bc.material.color.setHex(0x661111);
        else bc.material.color.setHex(0xffb703);
      }

      if (b.underBreach && !b.breachNotified) {
        b.breachNotified = true;
        if (game && game.audio && game.audio.playAirRaidSiren) game.audio.playAirRaidSiren();
        if (game && game.ui) game.ui.toast(`🚨 BREACH AT ${b.name.toUpperCase()}! PLAKUCHIY IS INSIDE — MILITIA OPENING FIRE!`, true);
      } else if (!b.underBreach && b.breachNotified) {
        b.breachNotified = false;
      }

      // Live Survivor & Militia Patrol / Idle / Breach Animation (ZERO frozen statues!)
      const dBast = Math.hypot(focusGx - b.cx, focusGz - b.cz);
      if (dBast < 280) {
        for (let si = 0; si < b.survivors.length; si++) {
          const sv = b.survivors[si];
          if (!sv.alive || !sv.mesh) continue;
          if (b.underBreach && plk && plk.alive) {
            const dxP = plk.gx - sv.gx, dzP = plk.gz - sv.gz;
            const dPlk = Math.hypot(dxP, dzP);
            if (sv.armed) {
              sv.mesh.rotation.y = Math.atan2(dxP, dzP);
              sv.fireCd -= dt;
              if (sv.fireCd <= 0 && dPlk < 65 && dPlk > 0.5) {
                let hasLos = true;
                if (this.raycastBuildingColliders) {
                  const dyP = (plk.gy + 1.6) - (sv.gy + 1.45);
                  const d3 = Math.hypot(dxP, dyP, dzP) || 1;
                  const wallHit = this.raycastBuildingColliders(sv.gx, sv.gy + 1.45, sv.gz, dxP / d3, dyP / d3, dzP / d3, d3 - 1.2);
                  if (wallHit) hasLos = false;
                }
                if (hasLos) {
                  sv.fireCd = 0.42 + Math.random() * 0.35;
                  plk.damage(14, { x: plk.gx, y: plk.gy + 1.7, z: plk.gz }, game, true);
                  if (game && game.particles) {
                    game.particles.emitRGB(sv.gx, sv.gy + 1.35, sv.gz, (dxP / Math.max(1, dPlk)) * 28, 0.5, (dzP / Math.max(1, dPlk)) * 28, 1.0, 0.85, 0.25, 0.65, 0, 0.22);
                  }
                } else {
                  sv.fireCd = 0.25;
                }
              }
            } else if (dPlk < 45) {
              const fleeAng = Math.atan2(-dxP, -dzP);
              sv.mesh.rotation.y = fleeAng;
              sv.lx = Math.max(-b.halfW + 8, Math.min(b.halfW - 8, sv.lx + Math.sin(fleeAng) * 4.5 * dt));
              sv.lz = Math.max(-b.halfD + 8, Math.min(b.halfD - 8, sv.lz + Math.cos(fleeAng) * 4.5 * dt));
              sv.gx = b.cx + sv.lx; sv.gz = b.cz + sv.lz;
              sv.mesh.position.set(sv.lx, Math.abs(Math.sin(nowT * 10 + sv.phase)) * 0.12, sv.lz);
            }
          } else if (sv.armed) {
            const pace = Math.sin(nowT * 0.65 + sv.phase) * 5.0;
            const nlx = b.isNSGate ? (sv.baseLx + pace) : sv.baseLx;
            const nlz = b.isNSGate ? sv.baseLz : (sv.baseLz + pace);
            sv.lx = nlx; sv.lz = nlz;
            sv.gx = b.cx + nlx; sv.gz = b.cz + nlz;
            sv.mesh.position.set(nlx, Math.abs(Math.sin(nowT * 3.8 + sv.phase)) * 0.06, nlz);
            sv.mesh.rotation.y = Math.sin(nowT * 0.55 + sv.phase) * 0.9;
          } else {
            sv.mesh.rotation.y = sv.phase + Math.sin(nowT * 0.9 + sv.phase) * 0.45;
            sv.mesh.position.y = Math.sin(nowT * 2.2 + sv.phase) * 0.03;
          }
        }
      }
    }
  }
});
