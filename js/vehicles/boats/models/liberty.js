// ============================================================================
// js/vehicles/boats/models/liberty.js — Liberty Class Armed Cargo Freighter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_liberty(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // MUSEUM-GRADE WW2 EC2-S-C1 LIBERTY-CLASS CARGO SHIP ("SS KRASNAYA LIBERTY")
    // 112m LOA × 16.8m Beam • Extruded Raked Flared Bow • Cruiser Stern
    // 5 Cargo Holds • 3 Kingpost Masts • 3-Tier Bridge • Funnel • Rotating Guns
    // ======================================================================
    const matLibGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("naval_steel"), color: 0x86929d, roughness: 0.72, metalness: 0.28 });
    const matLibDark  = new THREE.MeshStandardMaterial({ color: 0x434d57, roughness: 0.76, metalness: 0.34 });
    const matBootBlk  = new THREE.MeshStandardMaterial({ color: 0x161a1e, roughness: 0.85, metalness: 0.22 });
    const matTarp     = new THREE.MeshStandardMaterial({ color: 0x3a443b, roughness: 0.94, metalness: 0.05 });
    const matBuff     = new THREE.MeshStandardMaterial({ color: 0xd1a256, roughness: 0.64, metalness: 0.16 });
    const matGunSteel = new THREE.MeshStandardMaterial({ color: 0x353d46, roughness: 0.42, metalness: 0.74 });

    // Helper: mathematically exact 2D WW2 Liberty Ship hull planform (100% outward normals via ExtrudeGeometry!)
    // Shape coords (x = beam, y = -z so after rotateX(-PI/2) +z is Bow and -z is Stern!)
    const makeShipPlanform = (halfB, bowZ, sternZ, shoulderFwdZ, shoulderAftZ) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, -bowZ);
      sh.quadraticCurveTo(halfB * 0.68, -(bowZ - 5.5), halfB, -shoulderFwdZ);
      sh.lineTo(halfB, -shoulderAftZ);
      sh.quadraticCurveTo(halfB * 0.94, -(sternZ + 3.2), halfB * 0.42, -sternZ);
      sh.quadraticCurveTo(0, -(sternZ - 1.2), -halfB * 0.42, -sternZ);
      sh.quadraticCurveTo(-halfB * 0.94, -(sternZ + 3.2), -halfB, -shoulderAftZ);
      sh.lineTo(-halfB, -shoulderFwdZ);
      sh.quadraticCurveTo(-halfB * 0.68, -(bowZ - 5.5), 0, -bowZ);
      return sh;
    };
    const addExtrudedTier = (shape, height, yBottom, mat) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 14 });
      geo.rotateX(-Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat);
      m.position.y = yBottom;
      grp.add(m);
      return m;
    };

    // 1. Multi-tier raked hull: Red-oxide underwater hull -> Black boot-topping -> Haze-grey freeboard -> Steel weather deck
    addExtrudedTier(makeShipPlanform(7.85, 53.0, -53.2, 34.0, -37.0), 3.15, -2.80, matRedOxide);
    addExtrudedTier(makeShipPlanform(8.15, 54.4, -54.2, 35.0, -37.5), 0.90,  0.35, matBootBlk);
    addExtrudedTier(makeShipPlanform(8.40, 56.0, -55.0, 36.0, -38.0), 3.55,  1.25, matLibGrey);
    addExtrudedTier(makeShipPlanform(8.20, 55.6, -54.6, 35.8, -37.8), 0.14,  4.78, matDeck);

    // 2. Raised Forecastle Deck (bow z = +39..+56) with anchor windlass & twin hawsepipes
    const focsleShape = new THREE.Shape();
    focsleShape.moveTo(0, -56.0);
    focsleShape.quadraticCurveTo(8.4 * 0.68, -50.5, 8.2, -39.0);
    focsleShape.lineTo(-8.2, -39.0);
    focsleShape.quadraticCurveTo(-8.4 * 0.68, -50.5, 0, -56.0);
    addExtrudedTier(focsleShape, 1.45, 4.82, matLibGrey);
    const windlass = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.15, 2.2), matLibDark);
    windlass.position.set(0, 6.82, 43.0); grp.add(windlass);
    for (const sx of [-5.2, 5.2]) {
      const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.16, 6, 10), matBootBlk);
      hawse.position.set(sx, 4.6, 49.5); hawse.rotation.y = sx > 0 ? 0.55 : -0.55; grp.add(hawse);
    }

    // 3. Raised Aft Poop Deck (stern z = -43..-54.5, cleanly clear of the aft transom ramp!)
    const poopShape = new THREE.Shape();
    poopShape.moveTo(-8.1, 43.0);
    poopShape.lineTo(8.1, 43.0);
    poopShape.quadraticCurveTo(7.7, 50.8, 3.4, 54.4);
    poopShape.quadraticCurveTo(0, 55.2, -3.4, 54.4);
    poopShape.quadraticCurveTo(-7.7, 50.8, -8.1, 43.0);
    addExtrudedTier(poopShape, 1.40, 4.82, matLibGrey);

    // Side bulwarks along forward & aft well decks
    for (const sx of [-8.22, 8.22]) {
      const bwFwd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.5), matLibGrey);
      bwFwd.position.set(sx, 5.38, 23.2); grp.add(bwFwd);
      const bwAft = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.05, 31.0), matLibGrey);
      bwAft.position.set(sx, 5.38, -27.5); grp.add(bwAft);
    }

    // 4. 5 Cargo Holds (Coamings + Canvas Tarps; Holds 2 & 4 flush-plated for 4 vehicle tie-down bays!)
    const hatchZ = [34.5, 23.5, 13.0, -25.0, -36.5];
    for (let hi = 0; hi < hatchZ.length; hi++) {
      const hz = hatchZ[hi];
      const isVehHold = (hi === 1 || hi === 3);
      const coaming = new THREE.Mesh(new THREE.BoxGeometry(7.2, isVehHold ? 0.16 : 0.90, 7.4), matLibDark);
      coaming.position.set(0, 4.92 + (isVehHold ? 0.04 : 0.42), hz); grp.add(coaming);
      const tarp = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 7.0), matTarp);
      tarp.position.set(0, 4.96 + (isVehHold ? 0.10 : 0.88), hz); grp.add(tarp);
    }

    // 5. 3 Static Kingpost Mast Houses + Paired Rigged Cargo Derrick Booms
    const mastZ = [29.0, 18.2, -30.8];
    for (let mi = 0; mi < mastZ.length; mi++) {
      const mz = mastZ[mi];
      const mastHouse = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.1, 4.0), matLibGrey);
      mastHouse.position.set(0, 5.95, mz); grp.add(mastHouse);
      const mainMast = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.40, 21.0, 8), matLibDark);
      mainMast.position.set(0, 16.4, mz); grp.add(mainMast);
      const crossTree = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 0.42), matLibDark);
      crossTree.position.set(0, 20.6, mz); grp.add(crossTree);
      for (const sx of [-2.2, 2.2]) {
        for (const dz of [-1, 1]) {
          const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 12.8, 6), matBuff);
          boom.position.set(sx, 11.2, mz + dz * 4.2);
          boom.rotation.x = dz * 0.62;
          boom.rotation.z = sx > 0 ? -0.12 : 0.12;
          grp.add(boom);
        }
      }
    }

    // 6. Iconic 3-Tier Midship Bridge Superstructure (z = -12..+8) + Detailed Helm Interior
    const deckHouse1 = new THREE.Mesh(new THREE.BoxGeometry(13.8, 3.2, 19.0), matLibGrey);
    deckHouse1.position.set(0, 6.45, -2.0); grp.add(deckHouse1);
    const deckHouse2 = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 14.2), matWhite);
    deckHouse2.position.set(0, 9.45, -1.6); grp.add(deckHouse2);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.25, 3.4), matWhite);
    bridgeWings.position.set(0, 11.45, 2.2); grp.add(bridgeWings);
    const wheelhouseBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.7, 3.4), matWhite);
    wheelhouseBack.position.set(0, 12.2, 0.4); grp.add(wheelhouseBack);
    const wheelhouseRoof = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.35, 5.4), matWhite);
    wheelhouseRoof.position.set(0, 13.65, 1.4); grp.add(wheelhouseRoof);
    buildBridgeInterior(0, 10.95, 2.1, 7.4, 3.2, 1.05);

    // Tall Raked Buff-and-Black Steam Funnel (aft of wheelhouse)
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(1.70, 2.05, 8.8, 14), matBuff);
    funnel.position.set(0, 15.0, -5.0); funnel.rotation.x = -0.10; grp.add(funnel);
    const funnelTop = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.78, 2.2, 14), matBootBlk);
    funnelTop.position.set(0, 18.4, -5.35); funnelTop.rotation.x = -0.10; grp.add(funnelTop);

    // 4 Davit-Mounted Orange/White Lifeboats on Boat Deck
    for (const sx of [-6.4, 6.4]) {
      for (const lz of [-5.6, -0.2]) {
        const lboat = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.90, 4.4), matOrange);
        lboat.position.set(sx, 10.6, lz); grp.add(lboat);
        const lcap = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.24, 4.1), matWhite);
        lcap.position.set(sx, 11.10, lz); grp.add(lcap);
      }
    }

    // Clean Static Bridge Signal Mast (no mystery floating spinning bars!)
    const sigMast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, 6.5, 6), matLibDark);
    sigMast.position.set(0, 17.0, 1.2); grp.add(sigMast);
    const yardArm = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 0.16), matLibDark);
    yardArm.position.set(0, 18.8, 1.2); grp.add(yardArm);

    // 7. Clean Stern Transom Vehicle Ramp (hinged cleanly at aft edge z = -54.8, folds UPWARD!)
    rampPivot = new THREE.Group();
    rampPivot.position.set(0, 4.82, -54.8);
    const libRamp = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.32, 12.5), matRampTx);
    libRamp.position.set(0, 0, -6.25);
    rampPivot.add(libRamp);
    rampRestRotX =  1.28; // Folded cleanly upward against stern transom in transit
    rampOpenRotX = -0.20; // Lowered smoothly onto harbor pier when UNLOCKED [U]!
    rampPivot.rotation.x = rampRestRotX;
    grp.add(rampPivot);

    // Standard yellow vehicle tie-down bay markings & lock chocks for the 4 heavy bays
    const libBays = KK.BOATS.liberty ? KK.BOATS.liberty.bays : [];
    for (let bi = 0; bi < libBays.length; bi++) {
      addTieDownBayVisual(libBays[bi].x, 4.94, libBays[bi].z, 4.8, 9.6);
    }

    // 8. ARTICULATED WW2 NAVAL TURRETS: Bow 3"/50 (76mm) + Stern 5"/38 (127mm) Main Gun!
    // Smoothly slew in yaw & elevate in pitch toward live aim every frame, with visible barrel recoil!
    const buildDeckGun = (gx, gy, gz, calScale, isMain) => {
      const tub = new THREE.Mesh(new THREE.CylinderGeometry(2.55 * calScale, 2.75 * calScale, 1.25, 14), matLibDark);
      tub.position.set(gx, gy, gz); grp.add(tub);
      const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.35 * calScale, 2.35 * calScale, 0.16, 14), matDeck);
      tubFloor.position.set(gx, gy + 0.58, gz); grp.add(tubFloor);

      const yawPiv = new THREE.Group();
      yawPiv.position.set(gx, gy + 0.85, gz);
      // Pedestal + armored gun shield
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * calScale, 0.72 * calScale, 0.95 * calScale, 10), matGunSteel);
      ped.position.y = 0.45 * calScale; yawPiv.add(ped);
      const shieldFront = new THREE.Mesh(new THREE.BoxGeometry(2.1 * calScale, 1.55 * calScale, 0.24 * calScale), matGunSteel);
      shieldFront.position.set(0, 0.95 * calScale, 0.95 * calScale); shieldFront.rotation.x = -0.18; yawPiv.add(shieldFront);
      for (const sx of [-1, 1]) {
        const shieldSide = new THREE.Mesh(new THREE.BoxGeometry(0.20 * calScale, 1.45 * calScale, 1.9 * calScale), matGunSteel);
        shieldSide.position.set(sx * 1.05 * calScale, 0.92 * calScale, 0.05 * calScale); yawPiv.add(shieldSide);
      }
      const shieldRoof = new THREE.Mesh(new THREE.BoxGeometry(2.2 * calScale, 0.18 * calScale, 1.6 * calScale), matGunSteel);
      shieldRoof.position.set(0, 1.65 * calScale, 0.18 * calScale); yawPiv.add(shieldRoof);

      // Elevating trunnion + recoiling barrel group
      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, 1.02 * calScale, 0.35 * calScale);
      const barrelGrp = new THREE.Group();
      const breech = new THREE.Mesh(new THREE.BoxGeometry(0.52 * calScale, 0.50 * calScale, 1.35 * calScale), matLibDark);
      breech.position.z = -0.25 * calScale; barrelGrp.add(breech);
      const brlLen = isMain ? 6.4 : 4.4;
      const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.13 * calScale, 0.22 * calScale, brlLen, 10), matGunSteel);
      brl.rotation.x = Math.PI * 0.5;
      brl.position.z = brlLen * 0.5;
      barrelGrp.add(brl);
      pitchPiv.add(barrelGrp);
      yawPiv.add(pitchPiv);
      grp.add(yawPiv);
      return {
        yawPiv, pitchPiv, barrelGrp, recoil: 0,
        localPos: { x: gx, y: gy + 1.85, z: gz },
        group: isMain ? "main" : "secondary", isMain, cal: isMain ? 127 : 76,
        traverseRate: isMain ? 0.28 : 0.36, elevRate: 0.32, rpm: isMain ? 24 : 42,
        barrelLen: brlLen + 0.5
      };
    };
    grp.userData._deckGuns = [
      buildDeckGun(0, 6.90, 48.8, 0.92, false),  // Bow 3"/50 (76mm) DP Turret (Secondary)
      buildDeckGun(0, 6.85, -49.2, 1.25, true)   // Stern 5"/38 (127mm) Main Naval Turret (Main)
    ];
    // 4× 20mm Oerlikon AA Gun Tubs (bridge wings + aft corners — switchable via [N]!)
    for (const [ox, oy, oz] of [[-7.2, 12.5, 2.2], [7.2, 12.5, 2.2], [-5.4, 6.75, -44.2], [5.4, 6.75, -44.2]]) {
      const aaTub = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.92, 8), matLibDark);
      aaTub.position.set(ox, oy, oz); grp.add(aaTub);
      const aaBrl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.65, 6), matGunSteel);
      aaBrl.rotation.x = Math.PI * 0.35; aaBrl.position.set(ox, oy + 0.72, oz + 0.45); grp.add(aaBrl);
      grp.userData._deckGuns.push({
        yawPiv: null, pitchPiv: null, barrelGrp: null, recoil: 0,
        localPos: { x: ox, y: oy + 0.85, z: oz },
        group: "aa", isMain: false, cal: 20, barrels: 1, barrelLen: 1.8,
        traverseRate: 0.95, elevRate: 0.95, rpm: 420
      });
    }

    addNavLight(-8.3, 12.5, 2.6, matNavRed, 0.34);
    addNavLight( 8.3, 12.5, 2.6, matNavGrn, 0.34);
    addNavLight( 0.0, 20.4, 1.2, matNavWht, 0.36);
    attachSearchlightHousing(0, 14.0, 3.8);

    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("liberty", build_liberty);
})();
