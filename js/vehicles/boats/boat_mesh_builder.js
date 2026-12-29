// ============================================================================
// KRASNO-KAMENKA — NAVAL MESH BUILDER & 3D CUTAWAY X-RAY
// Modular BoatManager prototype extension (split from legacy boats.js)
// ============================================================================
Object.assign(KK.BoatManager.prototype, {
  _buildBoatMesh(boatId) {
    if (boatId === "lun_ekranoplan" && this._buildLunEkranoplanMesh) {
      return this._buildLunEkranoplanMesh();
    }
    const grp = new THREE.Group();
    const fans = [];
    const radars = [];
    let helmWheel = null;
    let helmLever = null;
    let skirtMesh = null;
    let rampPivot = null;
    let rampRestRotX = 0.0;
    let rampOpenRotX = 1.25;
    const navLightsGroup = new THREE.Group();
    let spotCone = null;
    let spotMountLocal = { x: 0, y: 4.0, z: 6.0 };
    const bayChains = [];

    const matHullDark = new THREE.MeshStandardMaterial({ color: 0x2f3840, roughness: 0.72, metalness: 0.38 });
    const matNavalGry = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0xdbe3ea, roughness: 0.68, metalness: 0.30 });
    const matNavalLt  = new THREE.MeshStandardMaterial({ color: 0x7a8a96, roughness: 0.58, metalness: 0.28 });
    const matDeck     = new THREE.MeshStandardMaterial({ map: this._getNavalTex("steel_deck"), roughness: 0.86, metalness: 0.24 });
    const matRampTx   = new THREE.MeshStandardMaterial({ map: this._getNavalTex("hazard_ramp"), roughness: 0.76, metalness: 0.32 });
    const matRedOxide = new THREE.MeshStandardMaterial({ color: 0x7c2520, roughness: 0.78, metalness: 0.20 });
    const matSkirt    = new THREE.MeshStandardMaterial({ color: 0x171a1e, roughness: 0.94 });
    const matRed      = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.42, metalness: 0.25 });
    const matWhite    = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.34, metalness: 0.16 });
    const matChrome   = new THREE.MeshStandardMaterial({ color: 0xd8e2ec, roughness: 0.22, metalness: 0.88 });
    const matOrange   = new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.48 });
    const matGlass    = new THREE.MeshStandardMaterial({ color: 0x10293a, emissive: 0x0b3850, emissiveIntensity: 0.65, roughness: 0.14, metalness: 0.72 });
    const matRail     = new THREE.MeshStandardMaterial({ color: 0x9aa6b2, roughness: 0.48, metalness: 0.68 });
    const matStripeY  = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matNavRed   = new THREE.MeshBasicMaterial({ color: 0xff2a38 });
    const matNavGrn   = new THREE.MeshBasicMaterial({ color: 0x1cff68 });
    const matNavWht   = new THREE.MeshBasicMaterial({ color: 0xf4fcff });
    const matChainY   = new THREE.MeshStandardMaterial({ color: 0xffb703, emissive: 0x6b4400, roughness: 0.4, metalness: 0.65 });

    const addNavLight = (x, y, z, mat, rad = 0.28) => {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), mat);
      orb.position.set(x, y, z);
      navLightsGroup.add(orb);
    };

    const addTieDownBayVisual = (bx, by, bz, bw, bl) => {
      const lineL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineL.position.set(bx - bw * 0.46, by + 0.03, bz); grp.add(lineL);
      const lineR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, bl), matStripeY);
      lineR.position.set(bx + bw * 0.46, by + 0.03, bz); grp.add(lineR);

      const chGrp = new THREE.Group();
      chGrp.position.set(bx, by + 0.06, bz);
      for (const cx of [-bw * 0.36, bw * 0.36]) {
        for (const cz of [-bl * 0.32, bl * 0.32]) {
          const chock = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, 0.38), matChainY);
          chock.position.set(cx, 0.12, cz); chGrp.add(chock);
        }
      }
      for (const cz of [-bl * 0.30, bl * 0.30]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.72, 0.09, 0.09), matChainY);
        bar.position.set(0, 0.22, cz); chGrp.add(bar);
      }
      chGrp.visible = false;
      grp.add(chGrp);
      bayChains.push(chGrp);
    };

    const attachSearchlightHousing = (sx, sy, sz) => {
      spotMountLocal = { x: sx, y: sy, z: sz };
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.52, 10), matWhite);
      lamp.rotation.x = Math.PI / 2; lamp.position.set(sx, sy, sz); grp.add(lamp);
      spotCone = new THREE.Mesh(
        new THREE.ConeGeometry(7.5, 44, 12, 1, true),
        new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.12, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      spotCone.rotation.x = -Math.PI / 2 + 0.08;
      spotCone.position.set(sx, sy - 1.5, sz + 22.5);
      spotCone.visible = false;
      grp.add(spotCone);
    };

    const matConsole = new THREE.MeshStandardMaterial({ color: 0x1a222a, roughness: 0.72, metalness: 0.35 });
    const matRadarSc = new THREE.MeshBasicMaterial({ color: 0x19ff6e });
    const matPlotSc  = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd9a016, roughness: 0.35, metalness: 0.8 });
    const matBridgeGlass = new THREE.MeshStandardMaterial({ color: 0x1a445c, emissive: 0x0a2636, emissiveIntensity: 0.45, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.32 });

    const buildBridgeInterior = (bx, by, bz, bw, bl, scale = 1.0) => {
      const bGrp = new THREE.Group();
      bGrp.position.set(bx, by, bz);
      // Sloped Helm Console Dashboard
      const cons = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.86, 0.95 * scale, 0.95 * scale), matConsole);
      cons.position.set(0, 0.48 * scale, bl * 0.30); bGrp.add(cons);
      const topPanel = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.84, 0.14 * scale, 0.72 * scale), matHullDark);
      topPanel.position.set(0, 1.00 * scale, bl * 0.28); topPanel.rotation.x = 0.28; bGrp.add(topPanel);
      // Glowing Green Radar PPI Scope & Cyan Sonar/GPS Chart Plotter!
      const radSc = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.24 * scale, 0.05 * scale, 12), matRadarSc);
      radSc.rotation.x = Math.PI / 2 + 0.28; radSc.position.set(-bw * 0.24, 1.06 * scale, bl * 0.25); bGrp.add(radSc);
      const gpsSc = new THREE.Mesh(new THREE.BoxGeometry(0.55 * scale, 0.34 * scale, 0.05 * scale), matPlotSc);
      gpsSc.rotation.x = -0.25; gpsSc.position.set(bw * 0.24, 1.12 * scale, bl * 0.27); bGrp.add(gpsSc);
      // Brass Compass Binnacle on Centerline
      const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.20 * scale, 0.42 * scale, 10), matBrass);
      binn.position.set(0, 1.16 * scale, bl * 0.32); bGrp.add(binn);
      // Animated Ship's Helm Wheel!
      helmWheel = new THREE.Group();
      helmWheel.position.set(0, 1.06 * scale, bl * 0.10);
      const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.32 * scale, 0.04 * scale, 8, 16), matBrass);
      helmWheel.add(wRim);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.78 * scale, 6), matBrass);
        spoke.rotation.z = (sp / 4) * Math.PI; helmWheel.add(spoke);
      }
      bGrp.add(helmWheel);
      // Animated Engine Telegraph Throttle Lever!
      helmLever = new THREE.Group();
      helmLever.position.set(bw * 0.16, 1.02 * scale, bl * 0.16);
      const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.025 * scale, 0.025 * scale, 0.42 * scale, 6), matChrome);
      stalk.position.y = 0.20 * scale; helmLever.add(stalk);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07 * scale, 8, 6), matRed);
      knob.position.y = 0.42 * scale; helmLever.add(knob);
      bGrp.add(helmLever);
      // Captain's Swivel Helm Chair
      const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, 0.65 * scale, 8), matHullDark);
      chairBase.position.set(0, 0.32 * scale, -bl * 0.16); bGrp.add(chairBase);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62 * scale, 0.14 * scale, 0.58 * scale), matSkirt);
      seat.position.set(0, 0.68 * scale, -bl * 0.16); bGrp.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.60 * scale, 0.72 * scale, 0.12 * scale), matSkirt);
      back.position.set(0, 1.05 * scale, -bl * 0.26); bGrp.add(back);
      // Overhead VHF Radio & Instrument Box
      const ovh = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.70, 0.28 * scale, 0.48 * scale), matConsole);
      ovh.position.set(0, 2.05 * scale, bl * 0.22); bGrp.add(ovh);
      // Corner Structural Window Mullions + Translucent Bridge Glass!
      for (const mx of [-bw * 0.46, -bw * 0.16, bw * 0.16, bw * 0.46]) {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.14 * scale, 1.45 * scale, 0.14 * scale), matNavalLt);
        pil.position.set(mx, 1.55 * scale, bl * 0.44); bGrp.add(pil);
      }
      const fwdGlass = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.90, 1.25 * scale, 0.06 * scale), matBridgeGlass);
      fwdGlass.position.set(0, 1.55 * scale, bl * 0.46); bGrp.add(fwdGlass);
      grp.add(bGrp);
    };

    // ========================================================================
    // MODULAR VESSEL MODEL DISPATCH (js/vehicles/boats/models/<boatId>.js)
    // ========================================================================
    const boatBuilderFn = KK.BoatModels && KK.BoatModels.get ? KK.BoatModels.get(boatId) : null;
    if (boatBuilderFn) {
      const res = boatBuilderFn.call(this, {
        boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior, helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX
      });
      if (res) {
        if (res.helmWheel !== undefined) helmWheel = res.helmWheel;
        if (res.helmLever !== undefined) helmLever = res.helmLever;
        if (res.skirtMesh !== undefined) skirtMesh = res.skirtMesh;
        if (res.rampPivot !== undefined) rampPivot = res.rampPivot;
        if (res.rampRestRotX !== undefined) rampRestRotX = res.rampRestRotX;
        if (res.rampOpenRotX !== undefined) rampOpenRotX = res.rampOpenRotX;
      }
    }

    // Separate exterior meshes into exteriorGroup so Naval X-Ray [X] cleanly turns the hull translucent cyan!
    const exteriorGroup = new THREE.Group();
    const moveList = grp.children.slice();
    for (let ci = 0; ci < moveList.length; ci++) {
      const ch = moveList[ci];
      if (ch === navLightsGroup || ch === spotCone) continue;
      grp.remove(ch);
      exteriorGroup.add(ch);
    }
    grp.add(exteriorGroup);

    // Build full animated Naval X-Ray internals (hidden when X-Ray is off -> 0 draw call overhead!)
    const internalGroup = new THREE.Group();
    internalGroup.visible = false;
    const xrayData = this._buildNavalXrayInternals(boatId, internalGroup);
    grp.add(internalGroup);
    grp.add(navLightsGroup);

    const deckGuns = grp.userData._deckGuns || (boatId === "zubr" ? [
      { yawPiv: null, localPos: { x: -5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 },
      { yawPiv: null, localPos: { x:  5.4, y: 5.5, z: 16.5 }, isMain: false, barrelLen: 2.2 }
    ] : []);

    // v32.11.2 HIGH-FPS DRAW-CALL BATCHING: Collapse 600+ battleship/Liberty static meshes into ~13 draw calls
    // and each moving turret's 30+ sub-meshes into ~4 draw calls — 100% identical visuals at locked 60+ FPS!
    if (boatId === "sovetsky_soyuz" || boatId === "marat" || boatId === "cruiser_atlant" || boatId === "liberty") {
      const extSkip = new Set();
      for (const r of radars) if (r) extSkip.add(r);
      if (helmWheel) extSkip.add(helmWheel);
      if (helmLever) extSkip.add(helmLever);
      if (spotCone) extSkip.add(spotCone);
      for (const dg of deckGuns) {
        if (dg.yawPiv) extSkip.add(dg.yawPiv);
        if (dg.pitchPiv) extSkip.add(dg.pitchPiv);
        if (dg.barrelGrp) extSkip.add(dg.barrelGrp);
      }
      this._mergeStaticGroupByMaterial(exteriorGroup, extSkip);
      for (const dg of deckGuns) {
        if (dg.yawPiv) this._mergeStaticGroupByMaterial(dg.yawPiv, dg.pitchPiv ? new Set([dg.pitchPiv]) : null);
        if (dg.barrelGrp) this._mergeStaticGroupByMaterial(dg.barrelGrp, null);
      }
      if (xrayData) {
        const xSkip = new Set();
        for (const s of (xrayData.xrayShafts || [])) xSkip.add(s);
        for (const p of (xrayData.xrayPistons || [])) xSkip.add(p);
        for (const f of (xrayData.xrayFloodMeshes || [])) xSkip.add(f);
        if (xrayData.xrayRudder) xSkip.add(xrayData.xrayRudder);
        this._mergeStaticGroupByMaterial(internalGroup, xSkip);
      }
    }

    grp.userData.exteriorGroup = exteriorGroup;
    grp.userData.internalGroup = internalGroup;
    grp.userData.xrayData = xrayData;
    grp.userData.deckGuns = deckGuns;

    return {
      grp, exteriorGroup, internalGroup, xrayData, deckGuns,
      fans, radars, helmWheel, helmLever, skirtMesh,
      rampPivot, rampRestRotX, rampOpenRotX,
      navLightsGroup, spotCone, spotMountLocal, bayChains
    };
  },

  _buildNavalXrayInternals(boatId, internalGroup) {
    const sp = KK.BOATS[boatId] || { len: 15, width: 5, compartments: 3, deckY: 1.5 };
    const moduleXrayMats = {};
    const regMat = (key, hex, emHex = 0x0a1c14, op = 0.92) => {
      const m = new THREE.MeshStandardMaterial({
        color: hex, emissive: emHex, emissiveIntensity: 0.45,
        roughness: 0.4, metalness: 0.55, transparent: op < 0.99, opacity: op
      });
      if (!moduleXrayMats[key]) moduleXrayMats[key] = [];
      moduleXrayMats[key].push(m);
      return m;
    };

    const mEng    = regMat("engine", 0x22c55e, 0x0b4a24);
    const mBoiler = regMat("boiler", 0xf97316, 0x9a3412);
    const mShaft  = regMat("engine", 0x94a3b8, 0x1e293b);
    const mRudder = regMat("rudder", 0x38bdf8, 0x0c4a6e);
    const mFuel   = regMat("fuel",   0xf59e0b, 0x78350f, 0.84);
    const mBilge  = regMat("bilge",  0x06b6d4, 0x0e7490);
    const mBulk   = regMat("hull",   0x64748b, 0x1e293b, 0.52);
    const mAmmo   = regMat("ammo",   0xef4444, 0x7f1d1d);

    const xrayShafts = [];
    const xrayPistons = [];
    const xrayBoilerGlows = [];
    const xrayFloodMeshes = [];
    let xrayRudder = null;

    const L = sp.len || 15;
    const W = sp.width || 5;
    const nComp = sp.compartments || 3;
    const compLen = (L * 0.78) / nComp;
    const startZ = (L * 0.39);
    const isBB = (boatId === "marat" || boatId === "sovetsky_soyuz" || boatId === "cruiser_atlant");
    const baseY = isBB ? -0.8 : (boatId === "liberty" ? 0.2 : (boatId === "zubr" ? 0.5 : -0.4));
    const compH = boatId === "sovetsky_soyuz" ? 7.2 : ((boatId === "marat" || boatId === "cruiser_atlant") ? 5.6 : (boatId === "liberty" ? 4.2 : (boatId === "zubr" ? 2.2 : 1.4)));

    // 1. Transverse Watertight Bulkheads & Dynamic Rising Compartment Floodwater Volumes!
    for (let ci = 0; ci < nComp; ci++) {
      const cz = startZ - (ci + 0.5) * compLen;
      if (ci > 0) {
        const bhd = new THREE.Mesh(new THREE.BoxGeometry(W * 0.84, compH, 0.22), mBulk);
        bhd.position.set(0, baseY + compH * 0.5, startZ - ci * compLen);
        internalGroup.add(bhd);
      }
      const fMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.48, depthWrite: false });
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(W * 0.78, compH * 0.88, compLen * 0.90), fMat);
      fMesh.position.set(0, baseY + 0.05, cz);
      fMesh.scale.y = 0.01;
      fMesh.visible = false;
      fMesh.userData._baseY = baseY;
      fMesh.userData._maxH = compH * 0.88;
      internalGroup.add(fMesh);
      xrayFloodMeshes.push(fMesh);
    }

    if (boatId === "marat" || boatId === "sovetsky_soyuz" || boatId === "cruiser_atlant") {
      // MUSEUM-GRADE SOVIET CAPITAL WARSHIP CUTAWAY X-RAY (v32.10.2):
      // Multi-Deck Barbettes, Shell/VLS Missile Magazines, Animated Hoists,
      // Boiler/Gas-Turbine Rooms + Uptakes, Geared Turbines, Reduction Gearboxes & CIC Plotting Room!
      const isSoyuz = (boatId === "sovetsky_soyuz");
      const isAtlant = (boatId === "cruiser_atlant");
      const mBrassShell = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0x92400e, emissiveIntensity: 0.45, roughness: 0.3, metalness: 0.8 });
      const mCopperPipe = new THREE.MeshStandardMaterial({ color: 0xe07a5f, emissive: 0x7c2d12, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.7 });
      const mPlotCyan   = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
      const turretZs = isSoyuz ? [80.0, 55.0, -74.0] : (isAtlant ? [60.0, -37.0] : [55.0, 11.0, -26.0, -64.0]);
      const magR = isSoyuz ? 6.2 : (isAtlant ? 3.8 : 4.4);

      // 1. Armored Turret Barbettes, Stacked Brass AP Shell Handling Rooms, Silk Powder Magazines & Animated Shell Hoists!
      for (let ti = 0; ti < turretZs.length; ti++) {
        const tz = turretZs[ti];
        const barbH = (isSoyuz && ti === 1) ? (compH + 6.0) : (compH + 2.4);
        // Translucent armored barbette trunk rising to turret ring
        const barb = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.96, magR * 0.96, barbH, 16, 1, true), mBulk);
        barb.position.set(0, baseY + barbH * 0.5, tz);
        internalGroup.add(barb);
        // Lower Propellant Powder Magazine (crimson glow)
        const powMag = new THREE.Mesh(new THREE.CylinderGeometry(magR * 0.84, magR * 0.84, compH * 0.34, 14), mAmmo);
        powMag.position.set(0, baseY + compH * 0.19, tz);
        internalGroup.add(powMag);
        // Upper Shell-Handling Room: Concentric ring of 10 gleaming brass 305mm/406mm AP shells!
        const shellRingR = magR * 0.62;
        const shRad = isSoyuz ? 0.34 : 0.25;
        const shH   = isSoyuz ? 1.85 : 1.45;
        for (let si = 0; si < 10; si++) {
          const ang = (si / 10) * Math.PI * 2;
          const shellMesh = new THREE.Mesh(new THREE.ConeGeometry(shRad, shH, 7), mBrassShell);
          shellMesh.position.set(Math.cos(ang) * shellRingR, baseY + compH * 0.54, tz + Math.sin(ang) * shellRingR);
          internalGroup.add(shellMesh);
        }
        // Central Animated Vertical Ammunition Hoist Column (oscillates smoothly like pistons!)
        const hoist = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, compH * 0.65, 8), mBrassShell);
        hoist.position.set(0, baseY + compH * 0.52, tz);
        hoist.userData._baseY = baseY + compH * 0.52;
        hoist.userData._phase = ti * 1.57;
        internalGroup.add(hoist);
        xrayPistons.push(hoist);
      }

      // 2. Forward Fire-Control Plotting Room & Vertical Armored Conning Communications Tube
      const conZ = isSoyuz ? 30.2 : 34.2;
      const plotRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 9.0 : 6.4, 2.6, 6.2), mRudder);
      plotRoom.position.set(0, baseY + compH * 0.55, conZ);
      internalGroup.add(plotRoom);
      const plotTable = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.2 : 3.6, 0.45, 3.6), mPlotCyan);
      plotTable.position.set(0, baseY + compH * 0.55 + 0.6, conZ);
      internalGroup.add(plotTable);
      const conTubeH = isSoyuz ? 24.0 : 16.5;
      const conTube = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, conTubeH, 10), mRudder);
      conTube.position.set(0, baseY + compH * 0.6 + conTubeH * 0.5, conZ);
      internalGroup.add(conTube);

      // 3. High-Pressure Water-Tube Boilers, Glowing Fireboxes, Funnel Smoke Uptakes & Copper Steam Headers!
      const boilerZs = isSoyuz ? [12.0, -8.0, -28.0] : [20.0, -6.0];
      const funnelZs = isSoyuz ? [8.0, -22.0] : [22.5, -7.5];
      for (let bi = 0; bi < boilerZs.length; bi++) {
        const bz = boilerZs[bi];
        const targetFz = funnelZs[Math.min(funnelZs.length - 1, bi)];
        for (const sx of [-1, 1]) {
          const bx = sx * (isSoyuz ? 6.8 : 4.6);
          const bBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 7.2 : 5.0, compH * 0.60, 11.2), mBoiler);
          bBox.position.set(bx, baseY + compH * 0.36, bz);
          internalGroup.add(bBox);
          // Boiler steam drum cylinder on top
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 10.6, 10), mCopperPipe);
          drum.rotation.x = Math.PI * 0.5;
          drum.position.set(bx, baseY + compH * 0.72, bz);
          internalGroup.add(drum);
          // Glowing orange furnace firebox
          const gMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.80 });
          const fBox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 5.6 : 3.8, 1.8, 9.2), gMat);
          fBox.position.set(bx, baseY + 1.4, bz);
          internalGroup.add(fBox);
          xrayBoilerGlows.push(gMat);
          // Angled Smoke-Uptake Duct climbing from boiler into the ship's funnel!
          const upH = isSoyuz ? 19.5 : 14.5;
          const uptake = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.55, upH, 8), mBoiler);
          uptake.position.set(bx * 0.45, baseY + compH * 0.65 + upH * 0.45, (bz + targetFz) * 0.5);
          uptake.rotation.z = sx * 0.24;
          internalGroup.add(uptake);
        }
      }
      // Twin Longitudinal Copper High-Pressure Steam-Header Pipes connecting Boilers -> Turbine Engine Rooms!
      const headerLen = isSoyuz ? 62.0 : 58.0;
      const headerZ   = isSoyuz ? -18.0 : -10.0;
      for (const sx of [-1, 1]) {
        const hdr = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, headerLen, 8), mCopperPipe);
        hdr.rotation.x = Math.PI * 0.5;
        hdr.position.set(sx * (isSoyuz ? 3.4 : 2.4), baseY + compH * 0.76, headerZ);
        internalGroup.add(hdr);
      }

      // 4. Multi-Shaft Geared Steam Turbines, Reduction Gearboxes, Thrust Bearings, Spinning Shafts & Bronze Screws!
      const shaftXs = isSoyuz ? [-7.4, 0, 7.4] : [-6.0, -2.2, 2.2, 6.0];
      const turbZ = isSoyuz ? -44.0 : -36.0;
      const sternPropZ = isSoyuz ? -124.0 : -85.0;
      for (const sx of shaftXs) {
        // High-Pressure & Low-Pressure Steam Turbine Cylinders
        const turbHP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.8 : 1.3, isSoyuz ? 2.1 : 1.5, 8.5, 10), mEng);
        turbHP.rotation.x = Math.PI * 0.5;
        turbHP.position.set(sx, baseY + 2.3, turbZ + 5.0);
        internalGroup.add(turbHP);
        const turbLP = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 2.4 : 1.7, isSoyuz ? 2.7 : 1.9, 9.5, 10), mEng);
        turbLP.rotation.x = Math.PI * 0.5;
        turbLP.position.set(sx, baseY + 2.3, turbZ - 4.5);
        internalGroup.add(turbLP);
        // Boxy Armored Reduction Gearbox casing
        const gbox = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 4.2 : 2.9, isSoyuz ? 3.8 : 2.8, 5.2), mShaft);
        gbox.position.set(sx, baseY + 2.0, turbZ - 11.2);
        internalGroup.add(gbox);
        // Full-Length Spinning Steel Propeller Shaft + Thrust Bearing Collars
        const shStart = turbZ - 13.5;
        const shLen = Math.abs(sternPropZ - shStart);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, shLen, 8), mShaft);
        shaft.rotation.x = Math.PI * 0.5;
        shaft.position.set(sx, baseY + 1.2, (sternPropZ + shStart) * 0.5);
        internalGroup.add(shaft);
        xrayShafts.push(shaft);
        for (let ci = 1; ci <= 3; ci++) {
          const collar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.4, 1.2), mBulk);
          collar.position.set(sx, baseY + 1.2, shStart - shLen * (ci / 4));
          internalGroup.add(collar);
        }
        // 4-Blade Bronze Propeller Screw
        const screw = new THREE.Group();
        screw.position.set(sx, baseY + 1.2, sternPropZ);
        for (let bi = 0; bi < 4; bi++) {
          const bl = new THREE.Mesh(new THREE.BoxGeometry(0.48, isSoyuz ? 4.0 : 2.9, 0.20), mBrassShell);
          bl.rotation.z = (bi / 4) * Math.PI * 2;
          bl.position.set(Math.sin(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), Math.cos(bl.rotation.z) * (isSoyuz ? 1.9 : 1.35), 0);
          screw.add(bl);
        }
        internalGroup.add(screw);
        xrayShafts.push(screw);
      }

      // 5. Armored Steering-Gear Engine Room, Quadrant & Live Rudder Blade
      const rudZ = sternPropZ - 5.5;
      const steerRoom = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 6.8 : 4.8, 3.0, 5.6), mRudder);
      steerRoom.position.set(0, baseY + 3.4, rudZ + 1.5);
      internalGroup.add(steerRoom);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 1.8, rudZ);
      const rBlade = new THREE.Mesh(new THREE.BoxGeometry(0.68, isSoyuz ? 7.0 : 5.4, isSoyuz ? 4.6 : 3.5), mRudder);
      rBlade.position.set(0, -1.5, -1.6);
      xrayRudder.add(rBlade);
      internalGroup.add(xrayRudder);

      // 6. Side Torpedo-Defense Fuel Oil Bunkers & Central Bilge Pump Manifold
      for (const sx of [-1, 1]) {
        const fuelB = new THREE.Mesh(new THREE.BoxGeometry(3.0, compH * 0.56, isSoyuz ? 96.0 : 64.0), mFuel);
        fuelB.position.set(sx * (W * 0.39), baseY + compH * 0.30, -8.0);
        internalGroup.add(fuelB);
      }
      const bilgeBB = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.0, 10), mBilge);
      bilgeBB.position.set(0, baseY + 2.2, 0);
      internalGroup.add(bilgeBB);
    } else if (boatId === "liberty") {
      // MUSEUM-GRADE LIBERTY SHIP MACHINERY SPACE:
      // 3-Cylinder Vertical Triple-Expansion Steam Engine (HP / IP / LP cylinders + moving pistons & spinning crankshaft!)
      const crank = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 7.6, 10), mShaft);
      crank.rotation.x = Math.PI * 0.5;
      crank.position.set(0, 0.85, -3.0);
      internalGroup.add(crank);
      xrayShafts.push(crank);

      const cylRadii = [0.72, 0.95, 1.22]; // Authentic HP, IP, LP expanding bore diameters!
      for (let pi = 0; pi < 3; pi++) {
        const pz = -0.6 - pi * 2.4;
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(cylRadii[pi], cylRadii[pi], 2.4, 12), mEng);
        cyl.position.set(0, 3.0, pz);
        internalGroup.add(cyl);
        const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.2, 8), mShaft);
        piston.position.set(0, 1.85, pz);
        piston.userData._baseY = 1.85;
        piston.userData._phase = pi * 2.094; // 120° crank throw spacing!
        internalGroup.add(piston);
        xrayPistons.push(piston);
      }

      // Twin Babcock & Wilcox Oil-Fired Water-Tube Boilers + Glowing Fireboxes + Steam Uptake to Funnel
      for (const sx of [-3.6, 3.6]) {
        const boiler = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.2, 5.2), mBoiler);
        boiler.position.set(sx, 2.1, -6.5);
        internalGroup.add(boiler);
        const glowMat = new THREE.MeshBasicMaterial({ color: 0xff6b00, transparent: true, opacity: 0.72 });
        const firebox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 4.4), glowMat);
        firebox.position.set(sx, 1.1, -6.5);
        internalGroup.add(firebox);
        xrayBoilerGlows.push(glowMat);
        const uptake = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 11.0, 8), mBoiler);
        uptake.position.set(sx * 0.42, 8.2, -5.8);
        uptake.rotation.z = sx > 0 ? 0.24 : -0.24;
        internalGroup.add(uptake);
      }

      // Full-Length Propeller Shaft Tunnel + 4-Blade Bronze Screw!
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 46.0, 8), mShaft);
      shaft.rotation.x = Math.PI * 0.5;
      shaft.position.set(0, 0.4, -29.5);
      internalGroup.add(shaft);
      xrayShafts.push(shaft);
      const screw = new THREE.Group();
      screw.position.set(0, 0.4, -52.8);
      for (let bi = 0; bi < 4; bi++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.14), mFuel);
        bl.rotation.z = (bi / 4) * Math.PI * 2;
        bl.position.set(Math.sin(bl.rotation.z) * 1.1, Math.cos(bl.rotation.z) * 1.1, 0);
        screw.add(bl);
      }
      internalGroup.add(screw);
      xrayShafts.push(screw);

      // Steering Gear Quadrant & Live Pivoting Rudder Blade
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, 1.2, -54.2);
      const rudBlade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.2, 2.4), mRudder);
      rudBlade.position.set(0, -1.1, -1.1);
      xrayRudder.add(rudBlade);
      const quad = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.25, 10, 1, false, 0, Math.PI), mRudder);
      quad.position.set(0, 1.8, 0);
      xrayRudder.add(quad);
      internalGroup.add(xrayRudder);

      // Bunker Fuel Oil Tanks, Bilge Manifold & Bow/Stern Gun Ammunition Magazines!
      for (const sx of [-5.8, 5.8]) {
        const fuelT = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.6, 14.0), mFuel);
        fuelT.position.set(sx, 1.0, 4.0);
        internalGroup.add(fuelT);
      }
      const bilgePump = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 2.4, 10), mBilge);
      bilgePump.position.set(3.2, 1.2, 1.2);
      internalGroup.add(bilgePump);
      for (const [mz, mSz] of [[46.5, 3.2], [-47.8, 4.2]]) {
        const mag = new THREE.Mesh(new THREE.BoxGeometry(mSz, 2.1, mSz), mAmmo);
        mag.position.set(0, 3.2, mz);
        internalGroup.add(mag);
      }
    } else {
      // Standardized high-detail Naval X-Ray for Patrol, Strela, Serna & Zubr!
      const engScale = boatId === "zubr" ? 2.4 : (boatId === "serna" ? 1.5 : 0.85);
      const engOffX = boatId === "strela" ? 0.5 : (W * 0.24);
      const engZ = boatId === "zubr" ? -12.0 : (boatId === "serna" ? -7.0 : -L * 0.22);
      for (const sx of [-1, 1]) {
        const eng = new THREE.Mesh(new THREE.BoxGeometry(1.1 * engScale, 0.9 * engScale, 2.6 * engScale), mEng);
        eng.position.set(sx * engOffX, baseY + 0.65 * engScale, engZ);
        internalGroup.add(eng);
        const shLen = L * 0.24;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * engScale, 0.11 * engScale, shLen, 8), mShaft);
        sh.rotation.x = Math.PI * 0.5;
        sh.position.set(sx * engOffX, baseY + 0.35 * engScale, engZ - shLen * 0.55);
        internalGroup.add(sh);
        xrayShafts.push(sh);
      }
      const fuel = new THREE.Mesh(new THREE.BoxGeometry(W * 0.42, compH * 0.45, L * 0.18), mFuel);
      fuel.position.set(0, baseY + compH * 0.32, 0);
      internalGroup.add(fuel);
      const bilge = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * engScale, 0.32 * engScale, 0.85 * engScale, 8), mBilge);
      bilge.position.set(0, baseY + 0.45 * engScale, engZ + 2.4 * engScale);
      internalGroup.add(bilge);
      xrayRudder = new THREE.Group();
      xrayRudder.position.set(0, baseY + 0.4, -L * 0.44);
      const rb = new THREE.Mesh(new THREE.BoxGeometry(0.22 * engScale, 1.1 * engScale, 1.2 * engScale), mRudder);
      rb.position.set(0, -0.25, -0.5 * engScale);
      xrayRudder.add(rb);
      internalGroup.add(xrayRudder);
      if (boatId === "zubr") {
        for (const sx of [-5.4, 5.4]) {
          const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.4, 10), mAmmo);
          drum.position.set(sx, 3.6, 16.5);
          internalGroup.add(drum);
        }
      }
    }

    return { moduleXrayMats, xrayShafts, xrayPistons, xrayBoilerGlows, xrayFloodMeshes, xrayRudder };
  }

});
