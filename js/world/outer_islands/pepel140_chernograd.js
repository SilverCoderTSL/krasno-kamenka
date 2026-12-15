// ============================================================================
// js/world/outer_islands/pepel140_chernograd.js
// Ostrov Pepel-140: Chernograd-0 (Nuclear Wasteland Loose Twin of Zolotoy),
// 3 Bored Concrete Mountain Road Tunnels, CZD Derelict Airport,
// Operational Concrete Bunker Garages & Sparse Haggard Survivors!
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildPepelWastelandCity() {
    if (!KK.PEPEL_CITY || !KK.PEPEL_AIRPORT) return;
    const pc = KK.PEPEL_CITY;
    const pa = KK.PEPEL_AIRPORT;
    const baseY = pc._baseH !== undefined ? pc._baseH : ((KK.SEA_LEVEL || -32) + 14.0);
    const airY = pa._baseH !== undefined ? pa._baseH : baseY;

    // Deterministic PRNG so ruins are identical for all multiplayer peers
    let seed = 14091409;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    // Shared low-cost wasteland materials (auto-collapsed via Vertex-Color Material Collapse!)
    const matAsphalt  = new THREE.MeshLambertMaterial({ color: 0x26282a });
    const matRoadCrack= new THREE.MeshLambertMaterial({ color: 0x3b3d3a });
    const matStripe   = new THREE.MeshLambertMaterial({ color: 0x8a7d52 });
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x5c5e5a, roughness: 0.92, metalness: 0.06 });
    const matCharred  = new THREE.MeshStandardMaterial({ color: 0x343634, roughness: 0.95, metalness: 0.08 });
    const matDarkCore = new THREE.MeshLambertMaterial({ color: 0x161819 });
    const matRebar    = new THREE.MeshStandardMaterial({ color: 0x4c3529, roughness: 0.85, metalness: 0.65 });
    const matRust     = new THREE.MeshStandardMaterial({ color: 0x5a3827, roughness: 0.90, metalness: 0.45 });
    const matRubble   = new THREE.MeshLambertMaterial({ color: 0x4b4a44 });
    const matRadGlow  = new THREE.MeshBasicMaterial({ color: 0x7cff3a });
    const matSodium   = new THREE.MeshBasicMaterial({ color: 0xffa63b });
    const matFire     = new THREE.MeshBasicMaterial({ color: 0xff6b1a });
    const matBeacon   = new THREE.MeshBasicMaterial({ color: 0xff2233 });
    const matHazard   = new THREE.MeshLambertMaterial({ color: 0xb58d26 });
    const matCoat     = new THREE.MeshLambertMaterial({ color: 0x3a3f37 });
    const matPale     = new THREE.MeshLambertMaterial({ color: 0x9fa399 });

    const cityGrp = new THREE.Group();
    cityGrp.name = "Chernograd0_Ruins";
    cityGrp.position.set(pc.cx, baseY, pc.cz);

    // ------------------------------------------------------------------------
    // 1. ROTTEN CRATERED ROADS (Radial Boulevards + Outer Ring Expressway)
    // ------------------------------------------------------------------------
    const addRoadStrip = (lx, lz, w, l, rotY = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, l), matAsphalt);
      m.position.set(lx, 0.12, lz);
      m.rotation.y = rotY;
      cityGrp.add(m);
      // Faded broken yellow centerline dashes
      const steps = Math.max(2, Math.floor(l / 46));
      for (let i = 0; i < steps; i++) {
        if ((i % 5) === 3) continue; // Rotten missing asphalt patches
        const dz = -l * 0.5 + (i + 0.5) * (l / steps);
        const dash = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 12), matStripe);
        dash.position.set(lx + Math.sin(rotY) * dz, 0.14, lz + Math.cos(rotY) * dz);
        dash.rotation.y = rotY;
        cityGrp.add(dash);
      }
    };
    // Main E-W & N-S ruined spines reaching straight toward the 3 mountain tunnel portals!
    addRoadStrip(0, 0, 22, 3100, 0);
    addRoadStrip(0, 0, 22, 3100, Math.PI / 2);
    // Diagonal radial boulevards (distinct loose-twin layout vs Zolotoy's grid!)
    addRoadStrip(0, 0, 16, 2450, Math.PI / 4);
    addRoadStrip(0, 0, 16, 2450, -Math.PI / 4);

    // Outer Ring Expressway (36 segments around r = 1240m)
    const ringSegs = 36;
    const ringR = pc.ringRadius || 1240;
    const segLen = (2 * Math.PI * ringR) / ringSegs + 6;
    for (let i = 0; i < ringSegs; i++) {
      const a = (i / ringSegs) * Math.PI * 2;
      const rx = Math.cos(a) * ringR;
      const rz = Math.sin(a) * ringR;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(20, 0.24, segLen), (i % 7 === 0) ? matRoadCrack : matAsphalt);
      seg.position.set(rx, 0.12, rz);
      seg.rotation.y = -a;
      cityGrp.add(seg);
    }

    // Ground-Zero Plaza Blast Crater & Glowing Fallout Pool
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(118, 126, 0.35, 24), matCharred);
    plaza.position.set(0, 0.16, 0);
    cityGrp.add(plaza);
    const craterRim = new THREE.Mesh(new THREE.TorusGeometry(46, 4.5, 6, 20), matRubble);
    craterRim.rotation.x = Math.PI / 2;
    craterRim.position.set(0, 1.4, 0);
    cityGrp.add(craterRim);
    const radPool = new THREE.Mesh(new THREE.CircleGeometry(38, 18), matRadGlow);
    radPool.rotation.x = -Math.PI / 2;
    radPool.position.set(0, 0.36, 0);
    cityGrp.add(radPool);

    // ------------------------------------------------------------------------
    // 2. HALF-SHEARED LEANING MEGA-SPIRE ("BASTION SPIRE" — RUINED BURJ TWIN!)
    // ------------------------------------------------------------------------
    const spX = 240, spZ = 220;
    const spBase = new THREE.Mesh(new THREE.CylinderGeometry(36, 54, 155, 9), matCharred);
    spBase.position.set(spX, 77.5, spZ);
    cityGrp.add(spBase);
    const spMid = new THREE.Mesh(new THREE.CylinderGeometry(20, 36, 135, 9), matConcrete);
    spMid.position.set(spX, 222, spZ);
    spMid.rotation.z = 0.08;
    cityGrp.add(spMid);
    // Jagged exposed steel rebar crown sticking out of sheared tower top
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2;
      const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 24 + (r % 3) * 14, 5), matRebar);
      rb.position.set(spX + Math.cos(a) * 16, 294, spZ + Math.sin(a) * 16);
      rb.rotation.z = 0.18 + (r % 2) * 0.14;
      cityGrp.add(rb);
    }
    // Snapped upper spire section lying tilted across the southern rubble mound!
    const fallenSpire = new THREE.Mesh(new THREE.CylinderGeometry(6, 21, 190, 8), matCharred);
    fallenSpire.position.set(spX + 115, 22, spZ + 80);
    fallenSpire.rotation.set(0.32, 0.45, 1.32);
    cityGrp.add(fallenSpire);
    this.buildingColliders.push({
      minX: pc.cx + spX - 52, maxX: pc.cx + spX + 52,
      minZ: pc.cz + spZ - 52, maxZ: pc.cz + spZ + 52,
      yMin: baseY - 2, yMax: baseY + 290, label: "Bastion Spire Ruin"
    });

    // ------------------------------------------------------------------------
    // 3. COLLAPSED SKYSCRAPER SHELLS & SHEARED TOWERS (48 Ruin Blocks)
    // ------------------------------------------------------------------------
    const addRuinedBuilding = (lx, lz, w, d, h, style) => {
      // Avoid clipping main roads, plaza, or bunker garage
      if (Math.hypot(lx, lz) < 165) return;
      if (Math.abs(lx) < 34 || Math.abs(lz) < 34) return;
      if (Math.hypot(lx - (-210), lz - (-160)) < 90) return; // Bunker Garage apron

      const bMat = (style === 0) ? matConcrete : matCharred;
      // Rubble skirt at base
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(w + 7, 4.2, d + 7), matRubble);
      skirt.position.set(lx, 2.1, lz);
      cityGrp.add(skirt);

      // Main hollowed concrete shell
      const shell = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMat);
      shell.position.set(lx, h * 0.5, lz);
      if (style === 2) shell.rotation.z = (lx > 0 ? -0.09 : 0.09); // Blast-tilted ruin!
      cityGrp.add(shell);

      // Blown-out dark interior window strips (horizontal recessed bands)
      const floors = Math.min(8, Math.max(2, Math.floor(h / 11)));
      for (let f = 1; f <= floors; f++) {
        const fy = f * (h / (floors + 1));
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 3.2, d + 0.6), matDarkCore);
        band.position.set(lx, fy, lz);
        cityGrp.add(band);
      }

      // Sheared rebar spikes + tilted roof slab on top
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 2.2, d * 0.92), matCharred);
      roof.position.set(lx, h + 1.0, lz);
      roof.rotation.set((rnd() - 0.5) * 0.25, 0, (rnd() - 0.5) * 0.30);
      cityGrp.add(roof);
      for (let k = 0; k < 3; k++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8 + rnd() * 9, 0.65), matRebar);
        bar.position.set(lx + (rnd() - 0.5) * w * 0.7, h + 4, lz + (rnd() - 0.5) * d * 0.7);
        cityGrp.add(bar);
      }

      this.buildingColliders.push({
        minX: pc.cx + lx - w * 0.52, maxX: pc.cx + lx + w * 0.52,
        minZ: pc.cz + lz - d * 0.52, maxZ: pc.cz + lz + d * 0.52,
        yMin: baseY - 2, yMax: baseY + h + 4, label: "Chernograd-0 Ruin"
      });
    };

    // Place 48 ruined skyscrapers/mid-rises in concentric blast-rings (denser & taller near center)
    for (let i = 0; i < 48; i++) {
      const ring = i < 16 ? (240 + rnd() * 340) : (i < 34 ? (600 + rnd() * 380) : (980 + rnd() * 200));
      const ang = (i * 2.39996) + rnd() * 0.25; // Golden-angle spiral distribution (zero overlap!)
      const lx = Math.cos(ang) * ring;
      const lz = Math.sin(ang) * ring;
      const w = 24 + rnd() * 26;
      const d = 24 + rnd() * 26;
      const h = (i < 16) ? (55 + rnd() * 105) : ((i < 34) ? (32 + rnd() * 58) : (18 + rnd() * 34));
      addRuinedBuilding(lx, lz, w, d, h, i % 3);
    }

    // ------------------------------------------------------------------------
    // 4. DEAD ELEVATED RAIL VIADUCT + DERAILED RUSTED RAILCARS
    // ------------------------------------------------------------------------
    const vRad = 540;
    const vSegs = 24;
    for (let i = 0; i < vSegs; i++) {
      if (i === 5 || i === 14 || i === 20) continue; // Collapsed missing bridge spans!
      const a = (i / vSegs) * Math.PI * 2;
      const vx = Math.cos(a) * vRad;
      const vz = Math.sin(a) * vRad;
      const pier = new THREE.Mesh(new THREE.BoxGeometry(3.4, 14, 3.4), matConcrete);
      pier.position.set(vx, 7, vz);
      cityGrp.add(pier);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 1.6, (2 * Math.PI * vRad) / vSegs + 2), matCharred);
      deck.position.set(vx, 14.5, vz);
      deck.rotation.y = -a;
      cityGrp.add(deck);
      if (i === 2 || i === 11 || i === 18) {
        const car = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.6, 18), matRust);
        car.position.set(vx, 17.1, vz);
        car.rotation.set(0.08, -a + 0.14, 0.18);
        cityGrp.add(car);
      }
    }

    // Abandoned burnt-out rusted car husks along the rotten boulevards
    for (let c = 0; c < 26; c++) {
      const a = (c / 26) * Math.PI * 2;
      const r = 190 + (c % 5) * 210;
      const hx = Math.cos(a) * r + (rnd() - 0.5) * 14;
      const hz = Math.sin(a) * r + (rnd() - 0.5) * 14;
      const husk = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 4.4), matRust);
      husk.position.set(hx, 0.68, hz);
      husk.rotation.y = rnd() * Math.PI;
      cityGrp.add(husk);
    }

    // ------------------------------------------------------------------------
    // 5. OPERATIONAL CONCRETE BUNKER GARAGE + LONE HAGGARD SURVIVOR
    // ------------------------------------------------------------------------
    const addHaggardSurvivor = (parent, lx, ly, lz, rotY = 0) => {
      const sGrp = new THREE.Group();
      sGrp.position.set(lx, ly, lz);
      sGrp.rotation.y = rotY;
      // Gaunt, slightly hunched silhouette in ragged coat & respirator beside a burn-barrel
      const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.85, 6), matDarkCore);
      legs.position.y = 0.42; sGrp.add(legs);
      const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.28, 0.88, 7), matCoat);
      coat.position.set(0, 1.10, 0.04); coat.rotation.x = 0.16; sGrp.add(coat);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), matPale);
      head.position.set(0, 1.62, 0.12); sGrp.add(head);
      const mask = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.14), matDarkCore);
      mask.position.set(0, 1.56, 0.24); sGrp.add(mask);
      // Glowing orange burn-barrel next to the survivor
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.40, 0.95, 8), matRust);
      barrel.position.set(1.15, 0.48, 0.4); sGrp.add(barrel);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 5), matFire);
      ember.position.set(1.15, 0.96, 0.4); sGrp.add(ember);
      parent.add(sGrp);
    };

    const gX = -210, gZ = -160;
    const bunkRoof = new THREE.Mesh(new THREE.BoxGeometry(28, 1.6, 22), matConcrete);
    bunkRoof.position.set(gX, 7.2, gZ); cityGrp.add(bunkRoof);
    for (const sx of [-13.2, 13.2]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7.2, 22), matConcrete);
      wall.position.set(gX + sx, 3.6, gZ); cityGrp.add(wall);
    }
    const backW = new THREE.Mesh(new THREE.BoxGeometry(28, 7.2, 1.6), matConcrete);
    backW.position.set(gX, 3.6, gZ - 10.2); cityGrp.add(backW);
    // Warm amber sodium work-lamp strips inside the operational service bay!
    for (const lx of [-6, 6]) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.25, 0.6), matSodium);
      lamp.position.set(gX + lx, 6.2, gZ + 2); cityGrp.add(lamp);
    }
    // Portable diesel generator
    const gen = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.4), matHazard);
    gen.position.set(gX + 10, 0.75, gZ + 8); cityGrp.add(gen);
    addHaggardSurvivor(cityGrp, gX - 9.5, 0, gZ + 7.5, 0.6);

    const gSign = this._makeLoreSignMesh(11.5, 3.4, "#151612", "#f59e0b",
      "CHERNOGRAD-0 BUNKER GARAGE [OPERATIONAL]",
      "GENERATOR ONLINE • DO NOT KILL ENGINE AFTER DUSK",
      "PLAKUCHIY STALKS THE RING ROAD AT NIGHT");
    gSign.position.set(gX, 9.5, gZ + 11.2);
    cityGrp.add(gSign);

    // ------------------------------------------------------------------------
    // 6. 3 BORED CONCRETE MOUNTAIN ROAD TUNNELS (KK.PEPEL_TUNNELS)
    // ------------------------------------------------------------------------
    const tunGrp = new THREE.Group();
    tunGrp.name = "Pepel140_Tunnels";
    if (KK.PEPEL_TUNNELS) {
      for (const tun of KK.PEPEL_TUNNELS) {
        const tg = new THREE.Group();
        tg.position.set(tun.cx, baseY, tun.cz);
        if (tun.axis === "x") tg.rotation.y = Math.PI / 2;

        const w = tun.halfW * 2;
        const h = tun.h;
        const l = tun.len;
        // Asphalt floor
        const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, l + 40), matAsphalt);
        floor.position.set(0, 0.18, 0); tg.add(floor);
        // Thick reinforced concrete left/right tunnel walls + arched roof slab
        for (const sx of [-1, 1]) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, h, l), matConcrete);
          wall.position.set(sx * (tun.halfW + 1.3), h * 0.5, 0); tg.add(wall);
          // Concrete collar portal wings at both entrances
          for (const sz of [-l * 0.5, l * 0.5]) {
            const pCol = new THREE.Mesh(new THREE.BoxGeometry(4.5, h + 5.5, 4.5), matCharred);
            pCol.position.set(sx * (tun.halfW + 2.2), (h + 5.5) * 0.5, sz); tg.add(pCol);
          }
        }
        const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 5.6, 3.2, l), matCharred);
        roof.position.set(0, h + 1.6, 0); tg.add(roof);
        // Hazard yellow lintel beams at both tunnel mouths
        for (const sz of [-l * 0.5, l * 0.5]) {
          const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 6.4, 2.2, 3.8), matHazard);
          lintel.position.set(0, h + 1.4, sz); tg.add(lintel);
        }
        // Flickering warm-amber sodium tunnel ceiling lights every 48m
        const nLights = Math.max(4, Math.floor(l / 48));
        for (let li = 0; li < nLights; li++) {
          if (li % 4 === 2) continue; // Dead burnt-out tube for wasteland realism
          const lz = -l * 0.45 + (li / Math.max(1, nLights - 1)) * (l * 0.90);
          const tube = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.25, 1.4), matSodium);
          tube.position.set(0, h - 0.2, lz); tg.add(tube);
        }
        // Solid wall colliders along tunnel sides
        if (tun.axis === "x") {
          for (const sz of [-1, 1]) {
            this.buildingColliders.push({
              minX: tun.cx - l * 0.5, maxX: tun.cx + l * 0.5,
              minZ: tun.cz + sz * (tun.halfW + 1.4) - 1.5, maxZ: tun.cz + sz * (tun.halfW + 1.4) + 1.5,
              yMin: baseY - 2, yMax: baseY + h + 2, label: tun.name
            });
          }
        } else {
          for (const sx of [-1, 1]) {
            this.buildingColliders.push({
              minX: tun.cx + sx * (tun.halfW + 1.4) - 1.5, maxX: tun.cx + sx * (tun.halfW + 1.4) + 1.5,
              minZ: tun.cz - l * 0.5, maxZ: tun.cz + l * 0.5,
              yMin: baseY - 2, yMax: baseY + h + 2, label: tun.name
            });
          }
        }
        tunGrp.add(tg);
      }
    }

    // ------------------------------------------------------------------------
    // 7. CHERNOGRAD-0 DEAD-ZONE AIRFIELD (CZD) — DUAL RUNWAYS + RUINED TERMINAL
    // ------------------------------------------------------------------------
    const airGrp = new THREE.Group();
    airGrp.name = "Chernograd0_CZD_Airfield";
    airGrp.position.set(pa.cx, airY, pa.cz);

    // West Runway (36L/18R — cracked but CLEAR for heavy aircraft landings!)
    const rwyW = new THREE.Mesh(new THREE.BoxGeometry(46, 0.26, 1460), matAsphalt);
    rwyW.position.set(pa.rwyWestX, 0.13, 0); airGrp.add(rwyW);
    for (let i = -14; i <= 14; i++) {
      const mk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.29, 22), matStripe);
      mk.position.set(pa.rwyWestX, 0.15, i * 48); airGrp.add(mk);
    }
    // East Runway (36R/18L — cratered with snapped rusted airliner wreck!)
    const rwyE = new THREE.Mesh(new THREE.BoxGeometry(44, 0.26, 1420), matRoadCrack);
    rwyE.position.set(pa.rwyEastX, 0.13, 0); airGrp.add(rwyE);
    const wreckFuse = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 46, 10), matRust);
    wreckFuse.rotation.set(0, 0.35, Math.PI / 2);
    wreckFuse.position.set(pa.rwyEastX, 3.1, 180); airGrp.add(wreckFuse);
    const wreckWing = new THREE.Mesh(new THREE.BoxGeometry(42, 0.8, 7.5), matCharred);
    wreckWing.position.set(pa.rwyEastX - 4, 2.2, 185); wreckWing.rotation.y = 0.35; airGrp.add(wreckWing);

    // Collapsed Midfield Terminal Skeleton + Tilted ATC Tower with Crimson Beacon
    const term = new THREE.Mesh(new THREE.BoxGeometry(88, 16, 210), matCharred);
    term.position.set(0, 8, 0); airGrp.add(term);
    const atc = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 11, 58, 8), matConcrete);
    atc.position.set(0, 29, -155); atc.rotation.z = 0.08; airGrp.add(atc);
    const atcCab = new THREE.Mesh(new THREE.CylinderGeometry(12, 9, 9, 8), matDarkCore);
    atcCab.position.set(-4.5, 59, -155); airGrp.add(atcCab);
    const atcBeacon = new THREE.Mesh(new THREE.SphereGeometry(1.3, 8, 6), matBeacon);
    atcBeacon.position.set(-4.5, 65.5, -155); airGrp.add(atcBeacon);

    // Operational CZD Hangar & Fuel Apron with Lone Haggard Mechanic
    const hngRoof = new THREE.Mesh(new THREE.BoxGeometry(52, 2.0, 56), matConcrete);
    hngRoof.position.set(-140, 16.5, 220); airGrp.add(hngRoof);
    for (const sx of [-25, 25]) {
      const hw = new THREE.Mesh(new THREE.BoxGeometry(2.0, 16.5, 56), matConcrete);
      hw.position.set(-140 + sx, 8.25, 220); airGrp.add(hw);
    }
    const hngLamp = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 1.2), matSodium);
    hngLamp.position.set(-140, 15.2, 246); airGrp.add(hngLamp);
    addHaggardSurvivor(airGrp, -112, 0, 242, -0.8);

    // Merge all static meshes via Vertex-Color Material Collapse & register distance culling!
    this.rootGroup.add(cityGrp);
    this.rootGroup.add(tunGrp);
    this.rootGroup.add(airGrp);
    this.pepelCityGroup = cityGrp;
    this.pepelTunnelGroup = tunGrp;
    this.pepelAirportGroup = airGrp;

    if (this.registerStaticCullGroup) {
      this.registerStaticCullGroup(cityGrp, 3800);
      this.registerStaticCullGroup(tunGrp, 4200);
      this.registerStaticCullGroup(airGrp, 3800);
    } else if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(cityGrp, null, { castShadow: false, receiveShadow: true });
      KK.mergeStaticGroup(tunGrp, null, { castShadow: false, receiveShadow: true });
      KK.mergeStaticGroup(airGrp, null, { castShadow: false, receiveShadow: true });
    }
  }
});
