// ============================================================================
// js/zolotoy_airport.js — ZOLOTOY INTERNATIONAL MEGA-AIRPORT (ZIA v26.3)
// • Dual Huge Non-Intersecting Parallel Runways:
//   - RWY 36L/18R (West International: 1,520m x 48m)
//   - RWY 36R/18L (East Heavy/Military: 1,420m x 44m, 960m lateral separation!)
// • Enterable Midfield Terminal 1 (260m) + 10 Glass Jetbridges + Elevated Departures
//   Viaduct & Dark-Concrete 2-Level Parking Deck (full columns & ceiling beams!)
// • 92m Sculpted ATC Mega-Tower + Spinning Radar + North Cargo/Maintenance Hangars
//   + South Southern Defense Pact Military Wing
// • Real Built-In Plane Meshes (sokol700, an2, pelikan, f15e, su34, su25, falke140)
//   + Built-In Ground Crew (buildHumanAvatar) + Batched GSE + Ambient Takeoff/Landing Jet!
// ============================================================================
window.KK = window.KK || {};

KK.ZolotoyAirportBuilder = {
  build(world) {
    if (!KK.ZOLOTOY_AIRPORT) return;
    const za = KK.ZOLOTOY_AIRPORT;
    const baseY = za._baseH !== undefined ? za._baseH : world.getBaseHeight(za.cx, za.cz);
    const grp = new THREE.Group();
    grp.position.set(za.cx, baseY, za.cz);

    world.zolotoyAirportDynamic = [];
    world.zolotoyAirportStreamGroups = [];
    world._ziaCullTimer = 0;

    // Fast Lambert & Basic Materials (high FPS!)
    const matApron    = new THREE.MeshLambertMaterial({ color: 0x2b313a });
    const matTaxi     = new THREE.MeshLambertMaterial({ color: 0x242931 });
    const matConc     = new THREE.MeshLambertMaterial({ color: 0x8a939e });
    const matParkDeck = new THREE.MeshLambertMaterial({ color: 0x3a4048 });
    const matParkBeam = new THREE.MeshLambertMaterial({ color: 0x525a64 });
    const matHazard   = new THREE.MeshLambertMaterial({ color: 0xeab308 });
    const matSteel    = new THREE.MeshLambertMaterial({ color: 0x3b4654 });
    const matMilConc  = new THREE.MeshLambertMaterial({ color: 0x626b62 });
    const matRoof     = new THREE.MeshLambertMaterial({ color: 0xdbe4ee });
    const matGold     = new THREE.MeshLambertMaterial({ color: 0xd4a017 });
    const matGlass    = new THREE.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0c4a6e, emissiveIntensity: 0.65 });
    const matGlassTr  = new THREE.MeshLambertMaterial({ color: 0x8be2ff, transparent: true, opacity: 0.44 });
    const matDark     = new THREE.MeshLambertMaterial({ color: 0x1c222a });
    const matMarble   = new THREE.MeshLambertMaterial({ color: 0xeee6d8 });
    const matWood     = new THREE.MeshLambertMaterial({ color: 0x7c4d2b });
    const matRedBox   = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
    const matBlueBox  = new THREE.MeshLambertMaterial({ color: 0x2563eb });
    const matOrgBox   = new THREE.MeshLambertMaterial({ color: 0xea580c });
    const matWhite    = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const matYellow   = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const matAmber    = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    const matRed      = new THREE.MeshBasicMaterial({ color: 0xff2a3c });
    const matBlue     = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const matCyan     = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const matPad      = new THREE.MeshBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.36 });

    const geoBox  = new THREE.BoxGeometry(1, 1, 1);
    const geoCyl  = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    const geoOrb  = new THREE.SphereGeometry(0.45, 5, 5);
    const geoCone = new THREE.ConeGeometry(0.5, 1, 8);

    const _dm = new THREE.Object3D();
    const makeBatcher = () => {
      const map = new Map();
      return {
        push(key, geo, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, order = "XYZ") {
          let bk = map.get(key);
          if (!bk) { bk = { geo, mat, mats: [] }; map.set(key, bk); }
          _dm.position.set(px, py, pz);
          _dm.rotation.order = order;
          _dm.rotation.set(rx, ry, rz);
          _dm.scale.set(sx, sy, sz);
          _dm.updateMatrix();
          bk.mats.push(_dm.matrix.clone());
        },
        flush(target) {
          for (const bk of map.values()) {
            if (bk.mats.length === 0) continue;
            const im = new THREE.InstancedMesh(bk.geo, bk.mat, bk.mats.length);
            for (let i = 0; i < bk.mats.length; i++) im.setMatrixAt(i, bk.mats[i]);
            im.instanceMatrix.needsUpdate = true;
            im.frustumCulled = false;
            target.add(im);
          }
        }
      };
    };

    const makeStreamGroup = (name, gxOff, gzOff, rad) => {
      const sg = new THREE.Group();
      sg.visible = false;
      grp.add(sg);
      world.zolotoyAirportStreamGroups.push({ name, group: sg, gx: za.cx + gxOff, gz: za.cz + gzOff, rad });
      return sg;
    };

    const bMain = makeBatcher();
    const gTermInt      = makeStreamGroup("zia_terminal_interior", 0, 0, 175);
    const gPlanesGates  = makeStreamGroup("zia_planes_gates", 0, 0, 460);
    const gPlanesHangar = makeStreamGroup("zia_planes_hangars", -120, -475, 380);
    const gPlanesMil    = makeStreamGroup("zia_planes_mil", 175, 452, 380);
    const gCrew         = makeStreamGroup("zia_ground_crew", 0, 0, 185);
    const bTermInt  = makeBatcher();
    const bGSE      = makeBatcher();

    // ========================================================================
    // 1. DUAL HUGE NON-INTERSECTING RUNWAYS (36L/18R & 36R/18L) + TAXIWAYS
    // ========================================================================
    const rwyDefs = [
      { x: za.rwyWestX, len: 1520, w: 48, taxiX: -375, exitZs: [-650, -240, 240, 650] },
      { x: za.rwyEastX, len: 1420, w: 44, taxiX:  375, exitZs: [-610, -220, 220, 610] }
    ];
    for (const rw of rwyDefs) {
      const halfL = rw.len * 0.5, halfW = rw.w * 0.5;
      // Runway Edge Lights + PAPI Approach Bars + Threshold Piano Keys
      for (let rz = -halfL + 20; rz <= halfL - 20; rz += 56) {
        const lMat = Math.abs(rz) > halfL - 140 ? matAmber : matWhite;
        const lKey = Math.abs(rz) > halfL - 140 ? "rw_am" : "rw_wh";
        bMain.push(lKey, geoOrb, lMat, rw.x - halfW - 2.2, 0.55, rz, 0, 0, 0, 1, 1, 1);
        bMain.push(lKey, geoOrb, lMat, rw.x + halfW + 2.2, 0.55, rz, 0, 0, 0, 1, 1, 1);
      }
      for (const ez of [-halfL - 16, halfL + 16]) {
        for (let k = -2; k <= 2; k++) {
          bMain.push(k < 0 ? "rw_rd" : "rw_wh", geoOrb, k < 0 ? matRed : matWhite, rw.x + k * 5.2, 0.9, ez, 0, 0, 0, 1.3, 1.3, 1.3);
        }
        // Threshold piano-key stripes
        const tz = ez < 0 ? (-halfL + 22) : (halfL - 22);
        for (let pk = -3; pk <= 3; pk++) {
          if (pk === 0) continue;
          bMain.push("rw_pk", geoBox, matWhite, rw.x + pk * 5.4, 0.08, tz, 0, 0, 0, 2.2, 0.05, 24);
        }
      }
      // Parallel Taxiway (Alpha / Bravo) + Yellow Centerline + Blue Edge Lights + Rapid-Exit Links
      const twLen = rw.len - 120;
      bMain.push("tw_as", geoBox, matTaxi, rw.taxiX, 0.05, 0, 0, 0, 0, 24, 0.14, twLen);
      bMain.push("tw_yl", geoBox, matYellow, rw.taxiX, 0.13, 0, 0, 0, 0, 0.45, 0.04, twLen - 20);
      for (let tz = -twLen * 0.5 + 30; tz <= twLen * 0.5 - 30; tz += 64) {
        bMain.push("tw_bl", geoOrb, matBlue, rw.taxiX - 13, 0.45, tz, 0, 0, 0, 0.85, 0.85, 0.85);
        bMain.push("tw_bl", geoOrb, matBlue, rw.taxiX + 13, 0.45, tz, 0, 0, 0, 0.85, 0.85, 0.85);
      }
      const linkX = (rw.x + rw.taxiX) * 0.5, linkW = Math.abs(rw.x - rw.taxiX) - halfW + 10;
      for (const ez of rw.exitZs) {
        bMain.push("tw_as", geoBox, matTaxi, linkX, 0.05, ez, 0, 0, 0, linkW, 0.14, 22);
        bMain.push("tw_yl", geoBox, matYellow, linkX, 0.13, ez, 0, 0, 0, linkW - 6, 0.04, 0.45);
      }
    }

    // Massive Central Midfield Paved Apron (X: -362..+362, Z: -660..+660)
    bMain.push("ap_fl", geoBox, matApron, 0, 0.03, 0, 0, 0, 0, 724, 0.12, 1320);

    // 2 Glowing [F] Aircraft Hangar Summon Pads (West International Pad + East Military Pad!)
    for (const [px, pz] of [[-290, 0], [290, 390]]) {
      bMain.push("pd_cy", geoBox, matPad, px, 0.16, pz, 0, 0, 0, 18, 0.22, 18);
      bMain.push("pd_gd", geoBox, matAmber, px, 0.10, pz, 0, 0, 0, 19.4, 0.14, 19.4);
      bMain.push("pd_bm", geoCyl, matPad, px, 18, pz, 0, 0, 0, 0.6, 36, 0.6);
    }

    // ========================================================================
    // 2. ENTERABLE MIDFIELD TERMINAL 1 (260m x 56m) + 10 GLASS JETBRIDGES!
    // ========================================================================
    {
      const tW = 56, tL = 260, tH = 22;
      // Polished Marble Terminal Concourse Floor
      bMain.push("tm_fl", geoBox, matMarble, 0, 0.18, 0, 0, 0, 0, tW, 0.35, tL);
      // Sculpted Cantilevered Wing Roof (Visual-only — NEVER a SurfaceDeck so cars can't snap to roof!)
      bMain.push("tm_rf", geoBox, matSteel, 0, tH + 1.2, 0, 0, 0, 0, tW + 18, 2.4, tL + 16);
      bMain.push("tm_gd", geoBox, matGold,  0, tH + 2.8, 0, 0, 0, 0, tW + 20, 1.0, tL + 18);
      for (let az = -90; az <= 90; az += 45) {
        bMain.push("tm_gl", geoBox, matGlass, 0, tH + 4.4, az, 0, 0, 0, tW + 2, 3.2, 16);
      }

      // Outer Glass-and-Steel Terminal Walls with Wide 20m Open South & North Walk-In Portals!
      const addTermWall = (wx, wy, wz, sx, sy, sz, matKey = "tm_wl", mat = matRoof) => {
        bMain.push(matKey, geoBox, mat, wx, wy, wz, 0, 0, 0, sx, sy, sz);
        world.buildingColliders.push({
          minX: za.cx + wx - sx * 0.5, maxX: za.cx + wx + sx * 0.5,
          minZ: za.cz + wz - sz * 0.5, maxZ: za.cz + wz + sz * 0.5,
          yMin: baseY + wy - sy * 0.5, yMax: baseY + wy + sy * 0.5, label: "Zolotoy Airport Terminal 1"
        });
      };
      // East & West Panoramic Glass Walls
      addTermWall(-tW * 0.5 + 0.9, tH * 0.5, 0, 1.8, tH, tL, "tm_gl", matGlass);
      addTermWall( tW * 0.5 - 0.9, tH * 0.5, 0, 1.8, tH, tL, "tm_gl", matGlass);
      // South & North Walls split for wide 20m open grand entrance portals (x: -10..+10, y: 0..8)
      for (const sz of [-1, 1]) {
        const wz = sz * (tL * 0.5 - 0.9);
        addTermWall(-19, tH * 0.5, wz, 18, tH, 1.8);
        addTermWall( 19, tH * 0.5, wz, 18, tH, 1.8);
        addTermWall(  0, 15.0,     wz, 20, 14, 1.8, "tm_gl", matGlass);
        bMain.push("tm_am", geoBox, matAmber, 0, 8.2, wz + sz * 0.6, 0, 0, 0, 21, 0.7, 1.2);
      }

      // 10 ARTICULATED GLASS JETBRIDGES (5 West + 5 East!)
      for (const side of [-1, 1]) {
        for (let gb = 0; gb < 5; gb++) {
          const gz = -96 + gb * 48;
          bMain.push("jb_gl", geoBox, matGlassTr, side * 48, 7.2, gz, 0, 0, 0, 40, 4.4, 4.6);
          bMain.push("jb_rf", geoBox, matRoof,    side * 48, 9.5, gz, 0, 0, 0, 40, 0.4, 5.0);
          bMain.push("jb_rt", geoCyl, matConc,    side * 66, 4.5, gz, 0, 0, 0, 6.2, 9.0, 6.2);
          bMain.push("jb_am", geoBox, matAmber,   side * 68, 9.6, gz, 0, 0, 0, 1.8, 0.9, 6.0);
          // Yellow painted aircraft nose-in lead-in line at every gate!
          bMain.push("tw_yl", geoBox, matYellow,  side * 102, 0.12, gz, 0, 0, 0, 56, 0.04, 0.55);
        }
      }

      // Giant Readable Terminal 1 Banners (West, East & South Approaches!)
      const zSignS = world._makeLoreSignMesh(48, 8.5, "#071422", "#ffd166", "SOUTHERN DEFENSE PACT AVIATION HUB", "ZOLOTOY INTERNATIONAL AIRPORT", "TERMINAL 1 • DEPARTURES & ARRIVALS");
      zSignS.position.set(0, tH + 8.0, tL * 0.5 + 1.5); grp.add(zSignS);
      const zSignW = world._makeLoreSignMesh(64, 9.5, "#071422", "#00f0ff", "RWY 36L/18R • CONCOURSE A", "ZOLOTOY INTL AIRPORT (ZIA)", "PRESS [F] AT CYAN HANGAR PAD TO FLY");
      zSignW.position.set(-tW * 0.5 - 2, tH + 8.0, 0); zSignW.rotation.y = -Math.PI * 0.5; grp.add(zSignW);

      // ENTERABLE TERMINAL 1 INTERIOR (Streamed in gTermInt <210m!)
      // 1. Check-In Island Counters + Glowing Flight Status Screens
      for (let ci = 0; ci < 6; ci++) {
        const cz = -75 + ci * 30;
        bTermInt.push("ti_dk", geoBox, matDark, -12, 1.1, cz, 0, 0, 0, 4.5, 1.4, 14);
        bTermInt.push("ti_gd", geoBox, matGold, -12, 1.85, cz, 0, 0, 0, 4.7, 0.16, 14.2);
        bTermInt.push("ti_sc", geoBox, matCyan, -14, 3.6, cz, 0, 0, 0, 0.3, 1.5, 8.5);
      }
      // 2. Baggage Claim Carousels (East Concourse)
      for (const bz of [-45, 45]) {
        bTermInt.push("ti_bg", geoBox, matDark, 14, 0.75, bz, 0, 0, 0, 8.5, 0.9, 26);
        bTermInt.push("ti_gd", geoBox, matSteel, 14, 1.35, bz, 0, 0, 0, 4.2, 0.6, 20);
      }
      // 3. Departure Lounge Café Tables & Interior Support Columns
      for (let kz = -100; kz <= 100; kz += 40) {
        for (const kx of [-20, 20]) bTermInt.push("ti_cl", geoCyl, matRoof, kx, tH * 0.5, kz, 0, 0, 0, 1.6, tH, 1.6);
        bTermInt.push("ti_tb", geoCyl, matWood, 0, 0.95, kz, 0, 0, 0, 2.2, 0.14, 2.2);
        bTermInt.push("ti_lg", geoCyl, matDark, 0, 0.5,  kz, 0, 0, 0, 0.22, 0.9, 0.22);
      }
      const depBoard = world._makeLoreSignMesh(26, 5.2, "#06111e", "#00f0ff", "LIVE DEPARTURES — ZIA", "TROPIKA 14:20 • SEVERNYY 15:05 • KAMENKA 15:40", "ALL GATES BOARDING • CONCOURSE A & B");
      depBoard.position.set(0, 9.5, 92); gTermInt.add(depBoard);
      bTermInt.flush(gTermInt);
    }

    // ========================================================================
    // 3. ELEVATED DEPARTURES VIADUCT (+5.5m) & DARK-CONCRETE 2-LEVEL PARKING DECK
    // ========================================================================
    {
      // Clean straight/curved approach ramp from South Airport Expressway (z=+395 -> z=+290, 0m -> 5.5m)
      const rLen = 105, yTop = 5.5;
      const diag = Math.hypot(rLen, yTop) + 0.3, pitchZ = Math.atan2(yTop, rLen);
      bMain.push("vd_as", geoBox, matTaxi, 0, yTop * 0.5 - 0.35, 342.5, 0, Math.PI * 0.5, pitchZ, diag, 0.7, 18, "YXZ");
      world.registerSurfaceDeck({
        kind: "ramp", cx: za.cx, cz: za.cz + 342.5, halfLen: rLen * 0.5, halfW: 9.0,
        rotY: Math.PI * 0.5, yStart: baseY, yEnd: baseY + yTop, smoothStep: false, thickness: 0.7, surface: "race_tarmac"
      });
      // Elevated Departures Drop-Off Deck + 2-Level Short-Term Parking Slab (z = +148 .. +290, 110m wide!)
      bMain.push("vd_pk", geoBox, matParkDeck, 0, yTop - 0.35, 219, 0, 0, 0, 110, 0.7, 142);
      world.registerSurfaceDeck({
        kind: "flat", cx: za.cx, cz: za.cz + 219, halfX: 55, halfZ: 71, rotY: 0,
        y: baseY + yTop, thickness: 0.7, surface: "race_tarmac", noCeiling: true
      });
      // Full Reinforced Concrete Columns, Yellow Hazard Bumpers & Ceiling Support Girders!
      for (const cxP of [-46, -18, 18, 46]) {
        bMain.push("vd_bm", geoBox, matParkBeam, cxP, yTop - 0.9, 219, 0, 0, 0, 0.95, 0.75, 138);
        for (const czP of [160, 198, 236, 274]) {
          bMain.push("vd_bm", geoBox, matParkBeam, cxP, (yTop - 0.7) * 0.5, czP, 0, 0, 0, 1.55, yTop - 0.7, 1.55);
          bMain.push("vd_hz", geoBox, matHazard,   cxP, 0.65, czP, 0, 0, 0, 1.66, 0.95, 1.66);
          world.buildingColliders.push({
            minX: za.cx + cxP - 0.85, maxX: za.cx + cxP + 0.85, minZ: za.cz + czP - 0.85, maxZ: za.cz + czP + 0.85,
            yMin: baseY - 0.5, yMax: baseY + yTop, label: "Airport Parking Column"
          });
        }
      }
      // Return Down-Ramp on West side of Parking Deck (x = -76, z = 230)
      bMain.push("vd_as", geoBox, matTaxi, -74, yTop * 0.5 - 0.35, 230, 0, 0, Math.atan2(yTop, 42), Math.hypot(42, yTop) + 0.3, 0.65, 11, "YXZ");
      world.registerSurfaceDeck({
        kind: "ramp", cx: za.cx - 74, cz: za.cz + 230, halfLen: 21, halfW: 5.5,
        rotY: 0, yStart: baseY, yEnd: baseY + yTop, smoothStep: false, thickness: 0.65, surface: "race_tarmac"
      });
    }

    // ========================================================================
    // 4. 92m ICONIC SCULPTED ATC MEGA-TOWER + SPINNING RADAR + NORTH CARGO + SOUTH MILITARY WING
    // ========================================================================
    {
      const ax = 120, az = -225;
      bMain.push("at_cn", geoBox, matConc,  ax, 7,    az, 0, 0, 0, 26, 14, 26);
      bMain.push("at_st", geoCyl, matSteel, ax, 44,   az, 0, 0, 0, 13, 62, 13);
      bMain.push("at_gd", geoCyl, matGold,  ax, 77,   az, 0, 0, 0, 22, 5.0, 22);
      bMain.push("at_gl", geoCyl, matGlass, ax, 83.5, az, 0, 0, 0, 26, 8.0, 26);
      bMain.push("at_rf", geoCyl, matRoof,  ax, 88.8, az, 0, 0, 0, 28, 2.5, 28);
      const radarPivot = new THREE.Group();
      radarPivot.position.set(ax, 92.5, az);
      const rDish = new THREE.Mesh(geoBox, matRoof);
      rDish.scale.set(11.5, 2.2, 1.2); radarPivot.add(rDish);
      const rBeacon = new THREE.Mesh(geoOrb, matRed);
      rBeacon.position.set(0, 3.2, 0); rBeacon.scale.set(2.2, 2.2, 2.2); radarPivot.add(rBeacon);
      grp.add(radarPivot);
      world.zolotoyAirportDynamic.push(radarPivot);
      world.zolotoyAirportRadar = radarPivot;
      if (world.burjBeacons) world.burjBeacons.push(rBeacon);
      world.buildingColliders.push({
        minX: za.cx + ax - 13, maxX: za.cx + ax + 13, minZ: za.cz + az - 13, maxZ: za.cz + az + 13,
        yMin: baseY - 2, yMax: baseY + 95, label: "Zolotoy ATC Mega-Tower"
      });
    }

    // NORTH CARGO & MAINTENANCE WING (4 Colossal Open-Bay Steel Hangars + Fuel Farm + Freight Containers!)
    for (let h = 0; h < 4; h++) {
      const hx = -185 + h * 124, hz = -475;
      // Open-front hollow hangar (Back wall, Left/Right walls, Roof — planes can taxi straight inside!)
      bMain.push("hg_st", geoBox, matSteel, hx, 10, hz - 24, 0, 0, 0, 54, 20, 2.0);
      bMain.push("hg_st", geoBox, matSteel, hx - 26, 10, hz, 0, 0, 0, 2.0, 20, 48);
      bMain.push("hg_st", geoBox, matSteel, hx + 26, 10, hz, 0, 0, 0, 2.0, 20, 48);
      bMain.push("hg_rf", geoBox, matRoof,  hx, 20.8, hz,    0, 0, 0, 56, 1.8, 50);
      bMain.push("hg_gd", geoBox, matGold,  hx, 22.0, hz + 24.5, 0, 0, 0, 56, 1.4, 1.4);
      // Hangar interior details: workbenches, tool chests, spare jet turbine cradle, fuel barrels & overhead ceiling lights
      bMain.push("hg_bn", geoBox, matDark,    hx - 10, 0.7,  hz - 20.5, 0, 0, 0, 14, 1.1, 2.2);
      bMain.push("hg_tc", geoBox, matRedBox,  hx + 6,  1.0,  hz - 20.8, 0, 0, 0, 3.2, 1.8, 1.8);
      bMain.push("hg_cr", geoBox, matHazard,  hx + 16, 0.6,  hz - 14,   0, 0, 0, 3.6, 0.9, 2.2);
      bMain.push("hg_tb", geoCyl, matDark,    hx + 16, 1.75, hz - 14,   0, 0, Math.PI * 0.5, 1.5, 4.2, 1.5);
      bMain.push("hg_dr", geoCyl, matBlueBox, hx - 21, 0.85, hz - 8,    0, 0, 0, 1.1, 1.4, 1.1);
      bMain.push("hg_dr", geoCyl, matRedBox,  hx - 21, 0.85, hz - 5.5,  0, 0, 0, 1.1, 1.4, 1.1);
      for (const lz of [-12, 6]) {
        bMain.push("hg_lt", geoBox, matGold,  hx - 12, 19.6, hz + lz,   0, 0, 0, 8.0, 0.3, 1.1);
        bMain.push("hg_lt", geoBox, matGold,  hx + 12, 19.6, hz + lz,   0, 0, 0, 8.0, 0.3, 1.1);
      }
      world.buildingColliders.push(
        { minX: za.cx + hx - 27, maxX: za.cx + hx + 27, minZ: za.cz + hz - 25.5, maxZ: za.cz + hz - 22.5, yMin: baseY - 1, yMax: baseY + 22, label: "Maintenance Hangar" },
        { minX: za.cx + hx - 27.5, maxX: za.cx + hx - 24.5, minZ: za.cz + hz - 24, maxZ: za.cz + hz + 24, yMin: baseY - 1, yMax: baseY + 22, label: "Maintenance Hangar" },
        { minX: za.cx + hx + 24.5, maxX: za.cx + hx + 27.5, minZ: za.cz + hz - 24, maxZ: za.cz + hz + 24, yMin: baseY - 1, yMax: baseY + 22, label: "Maintenance Hangar" }
      );
    }
    // Aviation Fuel Tank Farm (NW Apron) & Stacked Cargo Containers
    for (let ft = 0; ft < 6; ft++) {
      const fx = -255 + (ft % 3) * 22, fz = -585 - Math.floor(ft / 3) * 22;
      bMain.push("fl_tk", geoCyl, matRoof, fx, 6.5, fz, 0, 0, 0, 15, 13, 15);
      bMain.push("fl_gd", geoCyl, matGold, fx, 9.5, fz, 0, 0, 0, 15.3, 1.6, 15.3);
    }
    const contMats = [matRedBox, matBlueBox, matOrgBox];
    for (let ci = 0; ci < 12; ci++) {
      const cx = 80 + (ci % 4) * 18, cz = -585 - Math.floor(ci / 4) * 12;
      bMain.push("cg_" + (ci % 3), geoBox, contMats[ci % 3], cx, 1.8, cz, 0, 0, 0, 12, 3.2, 3.2);
      if (ci % 2 === 0) bMain.push("cg_" + ((ci + 1) % 3), geoBox, contMats[(ci + 1) % 3], cx, 5.0, cz, 0, 0, 0, 12, 3.2, 3.2);
    }

    // SOUTH SOUTHERN DEFENSE PACT MILITARY WING (3 Hardened Blast-Revetment Hangars!)
    for (let mh = 0; mh < 3; mh++) {
      const mx = 165, mz = 380 + mh * 72;
      bMain.push("ml_cn", geoBox, matMilConc, mx - 24, 7.5, mz, 0, 0, 0, 2.6, 15, 42);
      bMain.push("ml_cn", geoBox, matMilConc, mx, 7.5, mz - 20, 0, 0, 0, 48, 15, 2.6);
      bMain.push("ml_cn", geoBox, matMilConc, mx, 7.5, mz + 20, 0, 0, 0, 48, 15, 2.6);
      bMain.push("ml_rf", geoBox, matParkBeam, mx, 15.8, mz, 0, 0, 0, 50, 2.2, 44);
      world.buildingColliders.push({
        minX: za.cx + mx - 25.5, maxX: za.cx + mx - 22.5, minZ: za.cz + mz - 21, maxZ: za.cz + mz + 21,
        yMin: baseY - 1, yMax: baseY + 17, label: "Military Blast Hangar"
      });
    }

    // ========================================================================
    // 5. GROUND SUPPORT EQUIPMENT (Batched Pushback Tugs & Fuel Bowsers!)
    // ========================================================================
    for (const [gx, gz, gyaw] of [
      [-126, -96, 0], [-126, 0, 0], [126, -48, Math.PI], [126, 48, Math.PI],
      [-145, -395, 0.4], [-35, -395, -0.3], [220, 452, 1.57]
    ]) {
      bGSE.push("gs_tg", geoBox, matHazard, gx, 0.9, gz, 0, gyaw, 0, 2.4, 1.4, 4.8);
      bGSE.push("gs_cb", geoBox, matDark,   gx, 1.6, gz, 0, gyaw, 0, 2.0, 0.8, 1.8);
      bGSE.push("gs_tk", geoCyl, matRoof,   gx + 6, 1.4, gz + 4, Math.PI * 0.5, gyaw, 0, 2.2, 5.5, 2.2);
    }
    bMain.flush(grp);
    bGSE.flush(grp);

    // ========================================================================
    // 6. REAL IN-GAME AIRCRAFT BUILDS ONLY (KK.PlaneManager.prototype._buildAircraftMesh)
    //    & REAL BUILT-IN GROUND CREW (KK.VehicleBuilder.buildHumanAvatar) — STREAMED!
    // ========================================================================
    const buildInGamePlane = (planeId) => {
      const PM = KK.PlaneManager || KK.PlanesManager;
      if (!PM || !PM.prototype || !PM.prototype._buildAircraftMesh) return null;
      try {
        const res = PM.prototype._buildAircraftMesh.call(PM.prototype, planeId);
        const root = (res && res.isObject3D) ? res : (res && res.root ? res.root : null);
        if (!root) return null;
        // Strip hidden X-Ray internal engine/fuel/radar sub-meshes on static airport props (cuts geos in HALF!)
        if (root.userData && root.userData.internalGroup) {
          root.remove(root.userData.internalGroup);
        }
        root.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        return root;
      } catch (e) {
        console.warn("[ZIA] Failed to build in-game plane:", planeId, e);
        return null;
      }
    };
    const spawnRealPlane = (target, planeId, lx, lz, yaw) => {
      const root = buildInGamePlane(planeId);
      if (!root) return;
      const sp = (KK.PLANES && KK.PLANES[planeId]) || {};
      root.position.set(lx, (sp.gearHeight || 2.2), lz);
      root.rotation.order = "YXZ";
      root.rotation.y = yaw;
      if (sp.isTaildragger && sp.groundPitchRad) root.rotation.x = sp.groundPitchRad;
      target.add(root);
    };
    // Terminal 1 Concourse A & B Glass Jetbridges (Real in-game Sokol-700 jets!)
    spawnRealPlane(gPlanesGates,  "sokol700", -86,  -96,  Math.PI * 0.5);
    spawnRealPlane(gPlanesGates,  "sokol700", -86,    0,  Math.PI * 0.5);
    spawnRealPlane(gPlanesGates,  "sokol700",  86,  -48, -Math.PI * 0.5);
    // North Maintenance Hangars (Real in-game An-2 & Pelikan!)
    spawnRealPlane(gPlanesHangar, "an2",      -185, -475, 0);
    spawnRealPlane(gPlanesHangar, "pelikan",  -61,  -475, 0);
    // South Southern Defense Pact Military Wing & Revetments (Real in-game fighters & VTOL!)
    spawnRealPlane(gPlanesMil,    "f15e",     175,  380,  Math.PI * 0.5);
    spawnRealPlane(gPlanesMil,    "su34",     175,  452,  Math.PI * 0.5);
    spawnRealPlane(gPlanesMil,    "falke140", 175,  524,  Math.PI * 0.5);

    // Real Built-In Ground Crew & Terminal Staff (Streamed <165m!)
    if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
      const crewSpecs = [
        ["Ramp Marshaller", 0xeab308, -110, 0.1, -96,  -Math.PI * 0.5],
        ["Ramp Marshaller", 0xeab308, -110, 0.1,   0,  -Math.PI * 0.5],
        ["Ramp Marshaller", 0xeab308,  110, 0.1, -48,   Math.PI * 0.5],
        ["Check-In Agent",  0x1d4ed8,   -8, 0.36, -15,  Math.PI * 0.5],
        ["Check-In Agent",  0x1d4ed8,   -8, 0.36,  15,  Math.PI * 0.5]
      ];
      for (const [nm, col, cx, cy, cz, yaw] of crewSpecs) {
        const av = KK.VehicleBuilder.buildHumanAvatar(nm, col, null, { hideTag: true, isNpc: true });
        av.position.set(cx, cy, cz); av.rotation.y = yaw;
        av.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        gCrew.add(av);
      }
    }

    // ========================================================================
    // 7. ANIMATED AMBIENT TAKEOFF & LANDING REAL IN-GAME SOKOL-700 JET!
    // ========================================================================
    const ambJet = buildInGamePlane("sokol700");
    if (ambJet) {
      grp.add(ambJet);
      world.zolotoyAirportDynamic.push(ambJet);
      world.zolotoyAmbientJet = { mesh: ambJet, t: 0 };
    }

    // Rebuild SurfaceDeck grid so Airport Viaduct & Parking Deck are immediately driveable!
    if (world._buildSurfaceDeckSpatialGrid) world._buildSurfaceDeckSpatialGrid();

    world.rootGroup.add(grp);
    world.zolotoyAirportGroup = grp;
  },

  step(world, dt, vehicle, nowS) {
    const za = KK.ZOLOTOY_AIRPORT;
    if (!za || !world.zolotoyAirportGroup) return;
    // Track the ACTIVE player position (Plane, Boat, On-Foot, or Car) so the airport NEVER disappears when flying in!
    const g = (typeof window !== "undefined") ? window.__GAME__ : null;
    const ap = (g && g.planes && g.planes.activePlane) ? g.planes.activePlane : null;
    const ab = (g && g.boats && g.boats.activeBoat) ? g.boats.activeBoat : null;
    const vx = ap ? ap.gx : (ab ? ab.gx : (g && g.onFoot && g.playerFoot ? g.playerFoot.x : (vehicle ? vehicle.pos.x : (world.originX || 0))));
    const vz = ap ? ap.gz : (ab ? ab.gz : (g && g.onFoot && g.playerFoot ? g.playerFoot.z : (vehicle ? vehicle.pos.z : (world.originZ || 0))));
    const dAir = Math.hypot(vx - za.cx, vz - za.cz);
    const showAirport = dAir < 5400;
    if (world.zolotoyAirportGroup.visible !== showAirport) world.zolotoyAirportGroup.visible = showAirport;
    if (!showAirport) return;

    // 1. Spinning ATC Primary Radar Dish
    if (world.zolotoyAirportRadar) {
      world.zolotoyAirportRadar.rotation.y += dt * 1.15;
    }

    // 2. Throttled Prop/Plane/Crew Proximity Streaming (4x/sec -> 0 FPS impact in Zolotoy City!)
    world._ziaCullTimer = (world._ziaCullTimer || 0) - dt;
    if (world._ziaCullTimer <= 0) {
      world._ziaCullTimer = 0.25;
      const list = world.zolotoyAirportStreamGroups || [];
      for (let i = 0; i < list.length; i++) {
        const sg = list[i];
        const show = Math.hypot(vx - sg.gx, vz - sg.gz) < sg.rad;
        if (sg.group.visible !== show) sg.group.visible = show;
      }
    }

    // 3. Ambient Takeoff & Landing Jet (34-second cycle: takeoff South->North on 36L, wide bank, land on 36R!)
    if (world.zolotoyAmbientJet && world.zolotoyAmbientJet.mesh) {
      const aj = world.zolotoyAmbientJet;
      aj.t = (aj.t + dt) % 44.0;
      const m = aj.mesh;
      const jetGroundY = (KK.PLANES && KK.PLANES.sokol700 && KK.PLANES.sokol700.gearHeight) || 2.2;
      let lx = za.rwyWestX, ly = jetGroundY, lz = 680, yaw = Math.PI, pitch = 0, roll = 0;
      if (aj.t < 12.0) {
        // Takeoff roll + climb on West Runway 36L (z: +680 -> -1100)
        const u = aj.t / 12.0;
        lz = 680 - u * u * 1780;
        if (u > 0.58) {
          const cu = (u - 0.58) / 0.42;
          ly = jetGroundY + cu * cu * 240;
          pitch = cu * 0.24;
        }
        yaw = Math.PI;
      } else if (aj.t < 26.0) {
        // Wide North holding turn from x = -480 -> +480 at altitude 244m
        const u = (aj.t - 12.0) / 14.0;
        const ang = Math.PI + u * Math.PI; // PI -> 2*PI
        lx = Math.cos(ang) * 480;
        lz = -1100 + Math.sin(ang) * 520;
        ly = 244 - u * 44;
        yaw = Math.atan2(-Math.sin(ang) * 480, Math.cos(ang) * 520);
        roll = -0.38;
      } else if (aj.t < 38.0) {
        // Final approach & touchdown on East Runway 36R (z: -1100 -> +620)
        const u = (aj.t - 26.0) / 12.0;
        lx = za.rwyEastX;
        lz = -1100 + u * 1720;
        if (u < 0.62) {
          const du = 1.0 - (u / 0.62);
          ly = jetGroundY + du * du * 196;
          pitch = -0.14 * du;
        } else {
          ly = jetGroundY;
        }
        yaw = 0;
      } else {
        // Smooth taxi/reset invisible far south before next takeoff
        m.visible = false;
        aj.active = false;
        return;
      }
      const prevGx = aj.gx, prevGy = aj.gy, prevGz = aj.gz;
      const newGx = za.cx + lx, newGy = (za.baseY || 0) + ly, newGz = za.cz + lz;
      const invDt = dt > 1e-4 ? (1 / dt) : 0;
      aj.vx = (prevGx !== undefined) ? (newGx - prevGx) * invDt : 0;
      aj.vy = (prevGy !== undefined) ? (newGy - prevGy) * invDt : 0;
      aj.vz = (prevGz !== undefined) ? (newGz - prevGz) * invDt : 0;
      aj.gx = newGx; aj.gy = newGy; aj.gz = newGz; aj.active = true;
      m.visible = true;
      m.position.set(lx, ly, lz);
      m.rotation.order = "YXZ";
      m.rotation.set(pitch, yaw, roll);
    }
  }
};
