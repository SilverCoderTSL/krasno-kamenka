// ============================================================================
// js/vehicles/boats/models/sovetsky_soyuz.js — Project 23 Super-Battleship "Sovetsky Soyuz"
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_sovetsky_soyuz(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // MUSEUM-GRADE SOVIET BATTLESHIPS (v32.10.2 HYPER-DETAILED REMODEL):
    // 1) "MARAT" (Gangut/Sevastopol-Class Dreadnought, 1931 Refit — 184m × 27m, 4×3 305mm)
    // 2) "SOVETSKY SOYUZ" (Project 23 Scrapped 1938 Super-Battleship — 269m × 38.9m, 3×3 406mm)
    // ======================================================================
    const isSoyuz = true;
    const matHullGrey  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xc0ccd6 : 0xd2dce4, roughness: 0.58, metalness: 0.44 });
    const matSuperGrey = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_steel"), color: isSoyuz ? 0xd4dfe8 : 0xe0e8ee, roughness: 0.62, metalness: 0.36 });
    const matBeltSteel = new THREE.MeshStandardMaterial({ color: 0x37414b, roughness: 0.46, metalness: 0.68 });
    const matBootBlk   = new THREE.MeshStandardMaterial({ color: 0x14181d, roughness: 0.85, metalness: 0.25 });
    const matTeakDeck  = new THREE.MeshStandardMaterial({ map: this._getNavalTex("bb_teak"), roughness: 0.84, metalness: 0.06 });
    const matGunSteel  = new THREE.MeshStandardMaterial({ color: 0x2b323a, roughness: 0.34, metalness: 0.84 });
    const matBlastBag  = new THREE.MeshStandardMaterial({ color: 0xddd9ce, roughness: 0.92, metalness: 0.04 });
    const matFunnelCap = new THREE.MeshStandardMaterial({ color: 0x161a1f, roughness: 0.78, metalness: 0.35 });
    const matBrass     = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.35, metalness: 0.85 });
    const matPorthole  = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffa62b, emissiveIntensity: 0.65, roughness: 0.3, metalness: 0.2 });
    const matWhiteTrim = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.10 });
    const matBoatWood  = new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.76, metalness: 0.08 });
    const matRedStar   = new THREE.MeshStandardMaterial({ color: 0xc92a2a, emissive: 0x450a0a, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.2 });
    const matEnsignWht = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.75, side: THREE.DoubleSide });
    const matEnsignBlu = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.75, side: THREE.DoubleSide });
    const matRailDark  = new THREE.MeshStandardMaterial({ color: 0x222830, roughness: 0.6, metalness: 0.6 });

    const makeWarshipPlanform = (halfB, bowZ, sternZ, shFwdZ, shAftZ) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, -bowZ);
      sh.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), halfB, -shFwdZ);
      sh.lineTo(halfB, -shAftZ);
      sh.quadraticCurveTo(halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), halfB * 0.36, -sternZ);
      sh.quadraticCurveTo(0, -(sternZ - 2.2), -halfB * 0.36, -sternZ);
      sh.quadraticCurveTo(-halfB * 0.90, -(sternZ + (shAftZ - sternZ) * 0.35), -halfB, -shAftZ);
      sh.lineTo(-halfB, -shFwdZ);
      sh.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwdZ) * 0.45), 0, -bowZ);
      return sh;
    };
    const addTier = (shape, h, yBot, mat) => {
      const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 10 });
      geo.rotateX(-Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat);
      m.position.y = yBot;
      grp.add(m);
      return m;
    };

    const halfB  = isSoyuz ? 19.45 : 13.5;
    const bowZ   = isSoyuz ? 134.5 : 92.0;
    const sternZ = isSoyuz ? -134.5 : -92.0;
    const shFwd  = isSoyuz ? 62.0 : 44.0;
    const shAft  = isSoyuz ? -78.0 : -56.0;
    const deckY  = isSoyuz ? 7.4 : 5.8;

    // 1. Multi-tier Armored Warship Hull (Anti-Fouling -> Boot-Top -> Flared Freeboard -> Planked Teak Deck)
    addTier(makeWarshipPlanform(halfB * 0.90, bowZ - 5.5, sternZ + 4.5, shFwd - 2, shAft + 2), 4.2, -3.6, matRedOxide);
    addTier(makeWarshipPlanform(halfB * 0.945, bowZ - 3.2, sternZ + 2.5, shFwd - 1, shAft + 1), 1.25, 0.6, matBootBlk);
    addTier(makeWarshipPlanform(halfB * 0.985, bowZ - 1.2, sternZ + 1.0, shFwd, shAft), deckY - 1.85, 1.85, matHullGrey);
    addTier(makeWarshipPlanform(halfB * 0.962, bowZ - 1.5, sternZ + 1.4, shFwd, shAft), 0.22, deckY - 0.12, matTeakDeck);

    // Sloped Main Armored Citadel Belt Strake + Anti-Torpedo Bulges + Warm-Lit Brass Porthole Rows
    const beltLen = isSoyuz ? 156 : 112;
    for (const sx of [-1, 1]) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(1.15, isSoyuz ? 3.4 : 2.6, beltLen), matBeltSteel);
      belt.position.set(sx * (halfB * 0.985), 3.1, -3); grp.add(belt);
      // Anti-torpedo underwater bulge
      const bulge = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, beltLen * 0.85), matBootBlk);
      bulge.position.set(sx * (halfB * 0.96), 0.7, -3); grp.add(bulge);
      // Illuminated brass cabin porthole row along upper freeboard
      const pStep = isSoyuz ? 9.5 : 7.8;
      for (let pz = shAft + 8; pz <= shFwd - 6; pz += pStep) {
        const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.18, 8), matPorthole);
        ph.rotation.z = Math.PI * 0.5;
        ph.position.set(sx * (halfB * 0.992), deckY - 1.25, pz);
        grp.add(ph);
      }
      // Perimeter Deck Stanchion Railings (Port & Starboard)
      const railLen = shFwd - shAft;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, railLen), matRailDark);
      topRail.position.set(sx * (halfB * 0.955), deckY + 1.15, (shFwd + shAft) * 0.5); grp.add(topRail);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, railLen), matRailDark);
      midRail.position.set(sx * (halfB * 0.955), deckY + 0.60, (shFwd + shAft) * 0.5); grp.add(midRail);
      // Twin Mooring Bollards along deck edge
      for (let bz = shAft + 10; bz <= shFwd - 10; bz += 26) {
        const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.75, 8), matBootBlk);
        bol.position.set(sx * (halfB * 0.90), deckY + 0.42, bz); grp.add(bol);
      }
    }

    // Raised Forecastle Sheer at Bow + V-Shaped Armored Wave Breakwater + Twin Brass Capstans + Recessed Hall Anchors
    const focsleZ0 = isSoyuz ? 66.0 : 48.0;
    const focsleH  = isSoyuz ? 2.1 : 1.4;
    const focsleShape = new THREE.Shape();
    focsleShape.moveTo(0, -bowZ);
    focsleShape.quadraticCurveTo(halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), halfB * 0.97, -focsleZ0);
    focsleShape.lineTo(-halfB * 0.97, -focsleZ0);
    focsleShape.quadraticCurveTo(-halfB * 0.56, -(bowZ - (bowZ - shFwd) * 0.45), 0, -bowZ);
    addTier(focsleShape, focsleH, deckY, matHullGrey);
    addTier(focsleShape, 0.18, deckY + focsleH - 0.02, matTeakDeck);

    const fcTopY = deckY + focsleH + 0.16;
    // V-shaped steel bow wave breakwater
    for (const sx of [-1, 1]) {
      const bw = new THREE.Mesh(new THREE.BoxGeometry(isSoyuz ? 10.5 : 7.2, 1.15, 0.45), matBeltSteel);
      bw.position.set(sx * (isSoyuz ? 4.4 : 3.0), fcTopY + 0.55, bowZ - (isSoyuz ? 32 : 21));
      bw.rotation.y = sx * -0.42;
      grp.add(bw);
      // Heavy stud-link anchor chain + brass anchor capstan + recessed Hall anchor on hull side
      const chain = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.24, isSoyuz ? 26 : 17), matBootBlk);
      chain.position.set(sx * (isSoyuz ? 3.8 : 2.7), fcTopY + 0.12, bowZ - (isSoyuz ? 21 : 15));
      chain.rotation.y = sx * -0.18; grp.add(chain);
      const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.05, 1.35, 12), matBrass);
      capstan.position.set(sx * (isSoyuz ? 4.8 : 3.4), fcTopY + 0.65, bowZ - (isSoyuz ? 36 : 24)); grp.add(capstan);
      const hawse = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.28, 6, 12), matBeltSteel);
      hawse.rotation.y = Math.PI * 0.5;
      hawse.position.set(sx * (halfB * 0.55), deckY + 0.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(hawse);
      const anchorFluke = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.8, 1.8), matBootBlk);
      anchorFluke.position.set(sx * (halfB * 0.56), deckY - 1.2, bowZ - (isSoyuz ? 18 : 13)); grp.add(anchorFluke);
    }
    // Bow Soviet Crest & Jackstaff
    const bowStar = new THREE.Mesh(new THREE.CylinderGeometry(isSoyuz ? 1.75 : 1.2, isSoyuz ? 1.75 : 1.2, 0.38, 5), matRedStar);
    bowStar.rotation.x = Math.PI * 0.5;
    bowStar.position.set(0, deckY + (isSoyuz ? 0.9 : 0.45), bowZ - 1.3); grp.add(bowStar);
    const jackStaff = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 7.5, 6), matSuperGrey);
    jackStaff.position.set(0, fcTopY + 3.7, bowZ - 3.2); grp.add(jackStaff);

    // Helper: Detailed Admiral's Motor Launch / Ship's Boat in Steel Davit Cradles
    const addShipsBoat = (bx, by, bz, scale = 1.0) => {
      const bg = new THREE.Group();
      bg.position.set(bx, by, bz);
      const bh = new THREE.Mesh(new THREE.BoxGeometry(2.1 * scale, 1.05 * scale, 7.6 * scale), matWhiteTrim);
      bg.add(bh);
      const bd = new THREE.Mesh(new THREE.BoxGeometry(1.85 * scale, 0.22 * scale, 6.8 * scale), matBoatWood);
      bd.position.y = 0.55 * scale; bg.add(bd);
      const bc = new THREE.Mesh(new THREE.BoxGeometry(1.5 * scale, 0.85 * scale, 2.4 * scale), matWhiteTrim);
      bc.position.set(0, 0.95 * scale, 0.4 * scale); bg.add(bc);
      const bgl = new THREE.Mesh(new THREE.BoxGeometry(1.54 * scale, 0.35 * scale, 1.6 * scale), matGlass);
      bgl.position.set(0, 1.05 * scale, 0.6 * scale); bg.add(bgl);
      for (const dz of [-2.4 * scale, 2.4 * scale]) {
        const cr = new THREE.Mesh(new THREE.BoxGeometry(2.4 * scale, 0.7 * scale, 0.32 * scale), matBeltSteel);
        cr.position.set(0, -0.55 * scale, dz); bg.add(cr);
      }
      grp.add(bg);
    };

    // Helper: Museum-Grade Quad 37mm 46-K / Twin 37mm 70-K Flak AA Gun Tub (Armored Parapet, Ready-Ammo Lockers, Gun Shield, Hoppers & Conical Flash Hiders — ZERO toothpicks!)
    const addAaGunTub = (ax, ay, az, isQuad = true) => {
      const tubG = new THREE.Group();
      tubG.position.set(ax, ay, az);
      // Thick armored splinter-shield parapet wall + deck floor
      const tubWall = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.45, 1.35, 16, 1, true), matSuperGrey);
      tubWall.position.y = 0.68; tubG.add(tubWall);
      const tubRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.12, 6, 16), matBeltSteel);
      tubRim.rotation.x = Math.PI * 0.5; tubRim.position.y = 1.35; tubG.add(tubRim);
      const tubFloor = new THREE.Mesh(new THREE.CylinderGeometry(2.32, 2.32, 0.16, 14), matBeltSteel);
      tubFloor.position.y = 0.08; tubG.add(tubFloor);
      // Ready-use ammunition lockers around inner parapet
      for (const lx of [-1.45, 1.45]) {
        const lkr = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 1.15), matBeltSteel);
        lkr.position.set(lx, 0.45, -0.8); tubG.add(lkr);
      }
      // Rotating heavy pedestal, trunnion cradle & sloped armored gun shield
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.95, 1.15, 10), matBeltSteel);
      ped.position.y = 0.62; tubG.add(ped);
      const shield = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 2.15 : 1.55, 1.35, 0.24), matHullGrey);
      shield.position.set(0, 1.45, 0.42); shield.rotation.x = -0.22; tubG.add(shield);
      const breechBox = new THREE.Mesh(new THREE.BoxGeometry(isQuad ? 1.85 : 1.15, 0.68, 1.25), matGunSteel);
      breechBox.position.set(0, 1.42, -0.15); tubG.add(breechBox);
      // Chunky water-cooled/jacketed 37mm barrels with ammo feed hoppers & conical flash hiders!
      const bCnt = isQuad ? 4 : 2;
      for (let bi = 0; bi < bCnt; bi++) {
        const off = (bi - (bCnt - 1) * 0.5) * 0.42;
        const bGrp = new THREE.Group();
        bGrp.position.set(off, 1.55, 0.25);
        bGrp.rotation.x = -0.58; // Elevated ready for air attack!
        const jacket = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 1.35, 8), matGunSteel);
        jacket.rotation.x = Math.PI * 0.5; jacket.position.z = 0.65; bGrp.add(jacket);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.125, 1.75, 8), matGunSteel);
        tube.rotation.x = Math.PI * 0.5; tube.position.z = 2.05; bGrp.add(tube);
        const flash = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.09, 0.36, 8), matBrass);
        flash.rotation.x = Math.PI * 0.5; flash.position.z = 3.02; bGrp.add(flash);
        const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.55, 0.32), matBrass);
        hopper.position.set(0, 0.35, 0.15); bGrp.add(hopper);
        tubG.add(bGrp);
      }
      grp.add(tubG);
    };

    // Helper: Museum-Grade Sculpted Polygonal Triple-Barrel Battleship Main Turret (305mm or 406mm!)
    const bbDeckGuns = [];
    const addTripleTurret = (zPos, yBase, defaultYaw, calMm, barbetteH = 2.4, hasTopAa = false) => {
      const is406 = calMm >= 380;
      const barbR = is406 ? 7.0 : 5.0;
      const tW = is406 ? 13.4 : 9.6;
      const tH = is406 ? 4.8 : 3.6;
      const tL = is406 ? 17.6 : 12.4;
      const bLen = is406 ? 22.8 : 16.8;
      const bRad = is406 ? 0.54 : 0.38;
      const bSpread = is406 ? 3.35 : 2.42;

      // Heavy Riveted Cylindrical Armored Barbette + Stepped Glacis Collar + Turret Ring
      const barb = new THREE.Mesh(new THREE.CylinderGeometry(barbR, barbR * 1.07, barbetteH, 20), matBeltSteel);
      barb.position.set(0, yBase + barbetteH * 0.5, zPos); grp.add(barb);
      const barbCollar = new THREE.Mesh(new THREE.CylinderGeometry(barbR * 1.04, barbR * 1.10, 0.65, 20), matHullGrey);
      barbCollar.position.set(0, yBase + 0.32, zPos); grp.add(barbCollar);
      const barbRing = new THREE.Mesh(new THREE.TorusGeometry(barbR * 1.03, 0.30, 6, 20), matGunSteel);
      barbRing.rotation.x = Math.PI * 0.5;
      barbRing.position.set(0, yBase + barbetteH - 0.15, zPos); grp.add(barbRing);

      const yawPiv = new THREE.Group();
      yawPiv.position.set(0, yBase + barbetteH, zPos);
      yawPiv.rotation.y = defaultYaw;

      // Sculpted Polygonal Stalin-Era Armored Turret House (chamfered front cheeks + tapered rear counterweight!)
      const tShape = new THREE.Shape();
      tShape.moveTo(-tW * 0.38, -tL * 0.46);
      tShape.lineTo( tW * 0.38, -tL * 0.46);
      tShape.lineTo( tW * 0.50, -tL * 0.22);
      tShape.lineTo( tW * 0.50,  tL * 0.24);
      tShape.lineTo( tW * 0.40,  tL * 0.52);
      tShape.lineTo(-tW * 0.40,  tL * 0.52);
      tShape.lineTo(-tW * 0.50,  tL * 0.24);
      tShape.lineTo(-tW * 0.50, -tL * 0.22);
      tShape.closePath();
      const tGeo = new THREE.ExtrudeGeometry(tShape, { depth: tH, bevelEnabled: true, bevelThickness: 0.38, bevelSize: 0.35, bevelSegments: 2 });
      tGeo.rotateX(-Math.PI * 0.5);
      const house = new THREE.Mesh(tGeo, matSuperGrey);
      house.position.y = 0.1; yawPiv.add(house);

      // Heavily Sloped 495mm Armored Front Glacis Faceplate + Recessed Gun-Port Hoods
      const face = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.80, tH * 0.90, tL * 0.22), matHullGrey);
      face.position.set(0, tH * 0.48, tL * 0.40);
      face.rotation.x = 0.32; yawPiv.add(face);
      // Armored Roof Plate + Ventilation Grilles + White Air-Recognition Band + Twin Periscope Sight Hoods
      const roof = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.82, 0.46, tL * 0.68), matBeltSteel);
      roof.position.set(0, tH + 0.32, -tL * 0.04); yawPiv.add(roof);
      const airBand = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.78, 0.10, 1.55), matWhiteTrim);
      airBand.position.set(0, tH + 0.58, -tL * 0.18); yawPiv.add(airBand);
      for (const px of [-tW * 0.27, 0, tW * 0.27]) {
        const hood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.95, 1.65), matGunSteel);
        hood.position.set(px, tH + 0.85, tL * 0.16); yawPiv.add(hood);
      }
      // Rear Bustle Ventilation Louvers & Armored Access Hatch
      const vent = new THREE.Mesh(new THREE.BoxGeometry(tW * 0.52, tH * 0.42, 0.55), matBootBlk);
      vent.position.set(0, tH * 0.55, -tL * 0.54); yawPiv.add(vent);

      // Armored Side Optical Rangefinder Sponsons + Optical Glass Lenses
      const rfBar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, tW + 5.2, 12), matBeltSteel);
      rfBar.rotation.z = Math.PI * 0.5;
      rfBar.position.set(0, tH * 0.80, -tL * 0.24); yawPiv.add(rfBar);
      for (const sx of [-1, 1]) {
        const rfCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.35), matHullGrey);
        rfCap.position.set(sx * (tW * 0.5 + 2.3), tH * 0.80, -tL * 0.24); yawPiv.add(rfCap);
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.85), matGlass);
        lens.position.set(sx * (tW * 0.5 + 2.65), tH * 0.80, -tL * 0.24); yawPiv.add(lens);
      }

      if (hasTopAa) {
        const topTub = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 1.0, 12, 1, true), matSuperGrey);
        topTub.position.set(0, tH + 1.0, -tL * 0.26); yawPiv.add(topTub);
        const tSh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.2), matHullGrey);
        tSh.position.set(0, tH + 1.35, -tL * 0.26 + 0.4); yawPiv.add(tSh);
        for (const abx of [-0.42, 0, 0.42]) {
          const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 3.2, 8), matGunSteel);
          ab.rotation.x = Math.PI * 0.34;
          ab.position.set(abx, tH + 1.65, -tL * 0.26 + 0.9); yawPiv.add(ab);
        }
      }

      // Pitch Pivot + Recoiling 3-Barrel Assembly: Blast Bags, Recoil Cradles, 4-Stage Tapered Rifles & Hollow Bore Muzzles!
      const pitchPiv = new THREE.Group();
      pitchPiv.position.set(0, tH * 0.56, tL * 0.44);
      const barrelGrp = new THREE.Group();
      for (const bx of [-bSpread, 0, bSpread]) {
        // Pleated Armored Blast-Bag Mantlet
        const bag = new THREE.Mesh(new THREE.SphereGeometry(bRad * 2.25, 10, 8), matBlastBag);
        bag.scale.set(1.05, 0.88, 1.65);
        bag.position.set(bx, 0, 0.85); barrelGrp.add(bag);
        // Hydraulic Recoil-Cylinder Cradle beneath breech
        const recCyl = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.45, bRad * 0.45, bLen * 0.28, 8), matBeltSteel);
        recCyl.rotation.x = Math.PI * 0.5;
        recCyl.position.set(bx, -bRad * 1.15, bLen * 0.16); barrelGrp.add(recCyl);
        // 4-Stage Stepped Naval Rifle Barrel
        const s1 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.38, bRad * 1.62, bLen * 0.28, 14), matGunSteel);
        s1.rotation.x = Math.PI * 0.5; s1.position.set(bx, 0, bLen * 0.15); barrelGrp.add(s1);
        const s2 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 1.15, bRad * 1.34, bLen * 0.26, 14), matGunSteel);
        s2.rotation.x = Math.PI * 0.5; s2.position.set(bx, 0, bLen * 0.41); barrelGrp.add(s2);
        const s3 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.94, bRad * 1.12, bLen * 0.26, 14), matGunSteel);
        s3.rotation.x = Math.PI * 0.5; s3.position.set(bx, 0, bLen * 0.66); barrelGrp.add(s3);
        const s4 = new THREE.Mesh(new THREE.CylinderGeometry(bRad * 0.78, bRad * 0.92, bLen * 0.22, 14), matGunSteel);
        s4.rotation.x = Math.PI * 0.5; s4.position.set(bx, 0, bLen * 0.89); barrelGrp.add(s4);
        // Machined Brass Muzzle Ring & Dark Hollow Bore Cavity
        const mRing = new THREE.Mesh(new THREE.TorusGeometry(bRad * 0.80, bRad * 0.20, 6, 14), matBrass);
        mRing.position.set(bx, 0, bLen * 0.995); barrelGrp.add(mRing);
        const bore = new THREE.Mesh(new THREE.CircleGeometry(bRad * 0.62, 10), matBootBlk);
        bore.position.set(bx, 0, bLen * 1.005); barrelGrp.add(bore);
      }
      pitchPiv.add(barrelGrp);
      yawPiv.add(pitchPiv);
      grp.add(yawPiv);

      bbDeckGuns.push({
        yawPiv, pitchPiv, barrelGrp,
        localPos: { x: 0, y: yBase + barbetteH + tH * 0.55, z: zPos },
        group: "main", isMain: true, cal: calMm, barrels: 3, barrelSpread: bSpread, barrelLen: bLen,
        traverseRate: is406 ? 0.08 : 0.105, elevRate: is406 ? 0.10 : 0.12, rpm: is406 ? 12 : 11, recoil: 0
      });
    };

    // Helper: Build Working First-Person Bridge Helm Console (Animated 8-Spoke Wheel, Brass Engine Telegraph & Glowing Binnacle Compass!)
    const addBridgeHelmConsole = (hx, hy, hz) => {
      const coam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.05, 0.35), matBeltSteel);
      coam.position.set(hx, hy - 0.65, hz + 1.45); grp.add(coam);
      const stand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.15, 0.55), matBeltSteel);
      stand.position.set(hx, hy - 0.85, hz + 0.95); grp.add(stand);
      // Animated 8-Spoke Wooden & Brass Ship's Wheel
      const wGrp = new THREE.Group();
      wGrp.position.set(hx, hy - 0.32, hz + 0.66);
      const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 16), matBoatWood);
      wGrp.add(wRim);
      const wHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 8), matBrass);
      wHub.rotation.x = Math.PI * 0.5; wGrp.add(wHub);
      for (let si = 0; si < 8; si++) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.02, 5), matBrass);
        sp.rotation.z = (si / 8) * Math.PI;
        wGrp.add(sp);
      }
      grp.add(wGrp);
      helmWheel = wGrp;
      // Glowing Binnacle Compass Dome ahead of wheel
      const binn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.95, 10), matBrass);
      binn.position.set(hx, hy - 0.72, hz + 1.15); grp.add(binn);
      const compGlow = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), matPorthole);
      compGlow.position.set(hx, hy - 0.22, hz + 1.15); grp.add(compGlow);
      // Animated Brass Engine-Order Telegraph Lever to starboard of wheel
      const telBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.92, 8), matBrass);
      telBase.position.set(hx + 0.75, hy - 0.72, hz + 0.95); grp.add(telBase);
      const telDial = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 12), matWhiteTrim);
      telDial.rotation.z = Math.PI * 0.5; telDial.position.set(hx + 0.75, hy - 0.24, hz + 0.95); grp.add(telDial);
      const lGrp = new THREE.Group();
      lGrp.position.set(hx + 0.75, hy - 0.24, hz + 0.95);
      const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), matBrass);
      lArm.position.y = 0.20; lGrp.add(lArm);
      const lKnob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), matRedStar);
      lKnob.position.y = 0.42; lGrp.add(lKnob);
      grp.add(lGrp);
      helmLever = lGrp;
    };

    // Helper: Wire-rope Rigging Cable between two local points
    const addRigCable = (x1, y1, z1, x2, y2, z2) => {
      const len = Math.hypot(x2 - x1, y2 - y1, z2 - z1);
      const cMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 4), matRailDark);
      cMesh.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
      cMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1).normalize());
      grp.add(cMesh);
    };

    if (!isSoyuz) {
      // === SOVIET BATTLESHIP "MARAT" (GANGUT-CLASS DREADNOUGHT, 1931 REFIT) ===
      // 4× Triple 305mm Obukhovskii Main Turrets (12× 305mm guns!)
      addTripleTurret( 55.0, deckY + focsleH, 0,       305, 2.0, false);
      addTripleTurret( 11.0, deckY,           Math.PI, 305, 2.2, true);
      addTripleTurret(-26.0, deckY,           Math.PI, 305, 2.2, true);
      addTripleTurret(-64.0, deckY,           Math.PI, 305, 2.0, false);

      // Forward Armored Conning Tower & Multi-Tier Bridge Superstructure (z = +32)
      const fwdCit = new THREE.Mesh(new THREE.BoxGeometry(12.2, 7.2, 17.5), matSuperGrey);
      fwdCit.position.set(0, deckY + 3.6, 32.0); grp.add(fwdCit);
      const conTower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 11.8, 14), matBeltSteel);
      conTower.position.set(0, deckY + 9.2, 34.2); grp.add(conTower);
      const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(4.28, 4.28, 0.55, 14), matBootBlk);
      conSlit.position.set(0, deckY + 13.4, 34.2); grp.add(conSlit);
      const bridgeTier1 = new THREE.Mesh(new THREE.BoxGeometry(16.0, 2.8, 8.0), matSuperGrey);
      bridgeTier1.position.set(0, deckY + 11.8, 32.5); grp.add(bridgeTier1);
      const bridgeTier2 = new THREE.Mesh(new THREE.BoxGeometry(11.8, 2.6, 6.4), matSuperGrey);
      bridgeTier2.position.set(0, deckY + 14.5, 31.8); grp.add(bridgeTier2);
      const brGlass = new THREE.Mesh(new THREE.BoxGeometry(11.0, 1.15, 0.35), matGlass);
      brGlass.position.set(0, deckY + 14.8, 35.0); grp.add(brGlass);
      // Working First-Person Bridge Helm Platform right at eye position (y=20.9, z=35.6)!
      addBridgeHelmConsole(0, 20.9, 35.6);
      for (const sx of [-1, 1]) {
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.95, 10), matBrass);
        sl.rotation.x = Math.PI * 0.5;
        sl.position.set(sx * 7.4, deckY + 13.7, 34.0); grp.add(sl);
        const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.55, 10), matPorthole);
        slLens.position.set(sx * 7.4, deckY + 13.7, 34.5); grp.add(slLens);
      }

      // Iconic Marat Tripod Foremast + Armored Fighting Top + Rotating KDP-6 Director + Yardarms
      const mastC = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.4, 24.0, 10), matSuperGrey);
      mastC.position.set(0, deckY + 21.8, 29.0); grp.add(mastC);
      for (const sx of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 21.5, 8), matSuperGrey);
        leg.position.set(sx * 3.2, deckY + 19.6, 27.0);
        leg.rotation.z = sx * 0.24; leg.rotation.x = -0.10; grp.add(leg);
      }
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(7.6, 2.8, 5.8), matBeltSteel);
      fTop.position.set(0, deckY + 28.2, 29.0); grp.add(fTop);
      const dirBar = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.0, 1.4), matGunSteel);
      dirBar.position.set(0, deckY + 30.6, 29.0); grp.add(dirBar);
      radars.push(dirBar);
      const fwdYard = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.35, 0.35), matSuperGrey);
      fwdYard.position.set(0, deckY + 25.0, 29.0); grp.add(fwdYard);

      // ICONIC 1931 MARAT CURVED-BACKWARD FORWARD FUNNEL + AFT FUNNEL + STEAM PIPES + SEARCHLIGHT GALLERY
      const fwdFunBase = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.05, 9.5, 14), matHullGrey);
      fwdFunBase.position.set(0, deckY + 10.5, 23.5); grp.add(fwdFunBase);
      const fwdFunBend = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 7.2, 14), matHullGrey);
      fwdFunBend.position.set(0, deckY + 16.5, 20.8);
      fwdFunBend.rotation.x = -0.78; grp.add(fwdFunBend);
      const fwdFunCap = new THREE.Mesh(new THREE.CylinderGeometry(2.58, 2.58, 1.5, 14), matFunnelCap);
      fwdFunCap.position.set(0, deckY + 18.8, 18.4);
      fwdFunCap.rotation.x = -0.78; grp.add(fwdFunCap);

      const aftSuper = new THREE.Mesh(new THREE.BoxGeometry(11.4, 6.2, 15.0), matSuperGrey);
      aftSuper.position.set(0, deckY + 3.1, -7.5); grp.add(aftSuper);
      const aftFun = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.95, 14.8, 14), matHullGrey);
      aftFun.position.set(0, deckY + 11.4, -7.5); grp.add(aftFun);
      const aftCap = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 1.9, 14), matFunnelCap);
      aftCap.position.set(0, deckY + 18.8, -7.5); grp.add(aftCap);
      const sirenPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 12.5, 6), matBrass);
      sirenPipe.position.set(0, deckY + 11.5, -4.4); grp.add(sirenPipe);
      const funGal = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.55, 14), matBeltSteel);
      funGal.position.set(0, deckY + 11.8, -7.5); grp.add(funGal);

      // Aft Mainmast, Yardarm, Lattice Boat Derrick Crane & Rigging Cables
      const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 21.5, 8), matSuperGrey);
      aftMast.position.set(0, deckY + 15.5, -45.0); grp.add(aftMast);
      const aftYard = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.35, 0.35), matSuperGrey);
      aftYard.position.set(0, deckY + 21.5, -45.0); grp.add(aftYard);
      const craneBoom = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 15.5), matBeltSteel);
      craneBoom.position.set(3.8, deckY + 11.5, -14.0);
      craneBoom.rotation.x = -0.45; craneBoom.rotation.y = 0.25; grp.add(craneBoom);
      addRigCable(0, deckY + 28.0, 29.0, 0, deckY + 23.0, -45.0);
      addRigCable(-7.2, deckY + 25.0, 29.0, -halfB * 0.88, deckY + 1.2, 28.0);
      addRigCable( 7.2, deckY + 25.0, 29.0,  halfB * 0.88, deckY + 1.2, 28.0);

      // 4× Admiral's Launches in Davits + 4× Functional AA Gun Tubs (switchable via [N]!)
      for (const sx of [-1, 1]) {
        addShipsBoat(sx * 9.8, deckY + 2.2, 22.0, 0.92);
        addShipsBoat(sx * 9.4, deckY + 2.2, -14.0, 0.92);
        for (const az of [32.0, -6.5]) {
          addAaGunTub(sx * 8.0, deckY + 6.5, az, false);
          bbDeckGuns.push({
            yawPiv: null, pitchPiv: null, barrelGrp: null,
            localPos: { x: sx * 8.0, y: deckY + 8.0, z: az },
            group: "aa", isMain: false, cal: 76, barrels: 1, barrelSpread: 0, barrelLen: 3.2,
            traverseRate: 0.82, elevRate: 0.85, rpm: 140, recoil: 0
          });
        }
      }

      // 16× Casemate 120mm Secondary Guns in Armored Hull Embrasures (8 port, 8 starboard — switchable via [N]!)
      for (const sx of [-1, 1]) {
        for (const cz of [40, 32, 24, 16, -2, -10, -18, -38]) {
          const embr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 2.2), matBeltSteel);
          embr.position.set(sx * (halfB * 0.97), deckY - 1.35, cz); grp.add(embr);
          const cas = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 5.2, 8), matGunSteel);
          cas.rotation.z = Math.PI * 0.5;
          cas.position.set(sx * (halfB + 1.6), deckY - 1.35, cz); grp.add(cas);
        }
        bbDeckGuns.push({
          yawPiv: null, pitchPiv: null, barrelGrp: null,
          localPos: { x: sx * (halfB + 1.6), y: deckY - 1.2, z: 10.0 },
          group: "secondary", isMain: false, cal: 120, barrels: 2, barrelSpread: 4.5, barrelLen: 5.0,
          traverseRate: 0.30, elevRate: 0.32, rpm: 42, recoil: 0
        });
      }
    } else {
      // === PROJECT 23 "SOVETSKY SOYUZ" (SCRAPPED 1938 SOVIET SUPER-BATTLESHIP — MUSEUM MASTERWORK) ===
      // 3× Sculpted Polygonal Triple 406mm B-37 Superfiring Main Turrets (9× 406mm 16-inch guns!)
      addTripleTurret( 80.0, deckY + focsleH, 0,       406, 2.6, false); // Turret A (Bow)
      addTripleTurret( 55.0, deckY + focsleH, 0,       406, 6.6, true);  // Turret B (Superfiring!)
      addTripleTurret(-74.0, deckY,           Math.PI, 406, 3.4, true);  // Turret X (Aft)

      // Towering Stalin-Era Stepped Armored Citadel + Wrap-Around Catwalk Galleries + Armored Deck Hatches
      const citBase = new THREE.Mesh(new THREE.BoxGeometry(22.0, 9.6, 72.0), matSuperGrey);
      citBase.position.set(0, deckY + 4.8, -2.0); grp.add(citBase);
      const citTrim = new THREE.Mesh(new THREE.BoxGeometry(22.8, 0.65, 72.8), matBeltSteel);
      citTrim.position.set(0, deckY + 9.6, -2.0); grp.add(citTrim);
      // Illuminated Citadel Side Portholes & Armored Blast Doors
      for (const sx of [-1, 1]) {
        for (let cz = -32; cz <= 28; cz += 10) {
          const cph = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 8), matPorthole);
          cph.rotation.z = Math.PI * 0.5;
          cph.position.set(sx * 11.05, deckY + 7.2, cz); grp.add(cph);
        }
        // Upper citadel deck catwalk stanchion rail
        const cRail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 72.0), matRailDark);
        cRail.position.set(sx * 11.2, deckY + 10.7, -2.0); grp.add(cRail);
      }

      // Iconic Conical-Tiered Armored Command Tower (425mm Conning Tower + Mushroom Roof Cap + Bridge Wings!)
      const fwdTower1 = new THREE.Mesh(new THREE.BoxGeometry(17.2, 10.6, 20.5), matSuperGrey);
      fwdTower1.position.set(0, deckY + 13.6, 25.0); grp.add(fwdTower1);
      const conCyl = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 6.2, 14.8, 18), matBeltSteel);
      conCyl.position.set(0, deckY + 16.2, 30.2); grp.add(conCyl);
      const conCap = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.7, 1.8, 18), matBeltSteel);
      conCap.position.set(0, deckY + 24.4, 30.2); grp.add(conCap);
      const conSlit = new THREE.Mesh(new THREE.CylinderGeometry(5.62, 5.62, 0.72, 18), matBootBlk);
      conSlit.position.set(0, deckY + 21.0, 30.2); grp.add(conSlit);
      const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(29.0, 3.2, 8.6), matSuperGrey);
      bridgeWings.position.set(0, deckY + 19.6, 28.5); grp.add(bridgeWings);
      const brWingTrim = new THREE.Mesh(new THREE.BoxGeometry(29.6, 0.45, 9.2), matBeltSteel);
      brWingTrim.position.set(0, deckY + 21.3, 28.5); grp.add(brWingTrim);
      const fwdTower2 = new THREE.Mesh(new THREE.BoxGeometry(13.2, 7.8, 13.6), matSuperGrey);
      fwdTower2.position.set(0, deckY + 23.4, 25.5); grp.add(fwdTower2);
      const brGlass = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.55, 0.45), matGlass);
      brGlass.position.set(0, deckY + 22.0, 32.3); grp.add(brGlass);
      // Working First-Person Bridge Helm Platform right at eye position (y=29.8, z=33.4)!
      addBridgeHelmConsole(0, 29.8, 33.4);
      // Twin Glowing 1.5m Bridge Searchlights + Rangefinder Pelorus Sponsons
      for (const sx of [-1, 1]) {
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 1.3, 12), matBrass);
        sl.rotation.x = Math.PI * 0.5;
        sl.position.set(sx * 13.2, deckY + 22.1, 31.0); grp.add(sl);
        const slLens = new THREE.Mesh(new THREE.CircleGeometry(0.74, 12), matPorthole);
        slLens.position.set(sx * 13.2, deckY + 22.1, 31.7); grp.add(slLens);
      }

      // Armored Fire-Control Mast + Rotating KDP-8 Optical Director + Redut-K Lattice Mattress Radar Array!
      const topMast = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.55, 17.5, 14), matBeltSteel);
      topMast.position.set(0, deckY + 33.0, 25.0); grp.add(topMast);
      const kdpDome = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.2, 3.0, 14), matSuperGrey);
      kdpDome.position.set(0, deckY + 37.5, 25.0); grp.add(kdpDome);
      // Rotating KDP-8 Director + Redut-K Mattress Radar Lattice Frame
      const kdpFwd = new THREE.Group();
      kdpFwd.position.set(0, deckY + 39.2, 25.0);
      const kdpArms = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.6, 2.2), matGunSteel);
      kdpFwd.add(kdpArms);
      const radFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 0.35), matBeltSteel);
      radFrame.position.set(0, 3.2, 0); kdpFwd.add(radFrame);
      for (let rx = -2.8; rx <= 2.8; rx += 0.95) {
        const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.45), matBrass);
        rBar.position.set(rx, 3.2, 0); kdpFwd.add(rBar);
      }
      grp.add(kdpFwd);
      radars.push(kdpFwd);
      const yardArm1 = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.48, 0.48), matSuperGrey);
      yardArm1.position.set(0, deckY + 34.5, 25.0); grp.add(yardArm1);
      const yardArm2 = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.36, 0.36), matSuperGrey);
      yardArm2.position.set(0, deckY + 31.0, 25.0); grp.add(yardArm2);

      // Twin Massive Raked Armored Funnels + Black Hollow Flue Tops + Searchlight Galleries + Brass Steam Pipes
      for (const fz of [8.0, -22.0]) {
        const fun = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 5.2, 19.2, 18), matHullGrey);
        fun.scale.set(0.78, 1.0, 1.42);
        fun.position.set(0, deckY + 15.8, fz);
        fun.rotation.x = -0.14; grp.add(fun);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(4.48, 4.48, 2.7, 18), matFunnelCap);
        cap.scale.set(0.78, 1.0, 1.42);
        cap.position.set(0, deckY + 24.8, fz - 1.28);
        cap.rotation.x = -0.14; grp.add(cap);
        const flue = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.3, 14), matBootBlk);
        flue.scale.set(0.78, 1.0, 1.42);
        flue.position.set(0, deckY + 26.2, fz - 1.45);
        flue.rotation.x = -0.14; grp.add(flue);
        const fBand = new THREE.Mesh(new THREE.CylinderGeometry(4.78, 4.78, 0.80, 18), matBeltSteel);
        fBand.scale.set(0.78, 1.0, 1.42);
        fBand.position.set(0, deckY + 19.2, fz - 0.5);
        fBand.rotation.x = -0.14; grp.add(fBand);
        // Wrap-around Searchlight Sponson Gallery on each funnel
        const fGal = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 0.65, 16), matBeltSteel);
        fGal.scale.set(0.84, 1.0, 1.32);
        fGal.position.set(0, deckY + 13.8, fz + 0.2); grp.add(fGal);
        const sPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 16.5, 8), matBrass);
        sPipe.position.set(0, deckY + 16.0, fz + 6.0);
        sPipe.rotation.x = -0.14; grp.add(sPipe);
      }

      // Aft Armored Command Superstructure + Aft KDP-8 Director, Mainmast, Lattice Cranes & Rigging
      const aftTower = new THREE.Mesh(new THREE.BoxGeometry(14.2, 9.0, 17.5), matSuperGrey);
      aftTower.position.set(0, deckY + 13.2, -42.0); grp.add(aftTower);
      const aftMast = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.32, 24.5, 10), matSuperGrey);
      aftMast.position.set(0, deckY + 24.8, -45.0); grp.add(aftMast);
      const aftYard = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.42, 0.42), matSuperGrey);
      aftYard.position.set(0, deckY + 30.5, -45.0); grp.add(aftYard);
      const kdpAft = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.5, 2.2), matGunSteel);
      kdpAft.position.set(0, deckY + 19.2, -42.0); grp.add(kdpAft);
      radars.push(kdpAft);
      addRigCable(0, deckY + 37.5, 25.0, 0, deckY + 34.5, -45.0);
      addRigCable(-9.5, deckY + 34.5, 25.0, -halfB * 0.90, deckY + 1.5, 25.0);
      addRigCable( 9.5, deckY + 34.5, 25.0,  halfB * 0.90, deckY + 1.5, 25.0);

      // 6× Sculpted Armored Twin 152mm B-38 Secondary Turrets + 6× Sculpted Enclosed Twin 100mm B-54 Heavy AA Turrets!
      for (const sx of [-1, 1]) {
        for (const sz of [22.0, -4.0, -34.0]) {
          const sBarb = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 2.2, 14), matBeltSteel);
          sBarb.position.set(sx * 14.8, deckY + 4.1, sz); grp.add(sBarb);
          const st = new THREE.Group();
          st.position.set(sx * 14.8, deckY + 4.8, sz);
          st.rotation.y = sx * Math.PI * 0.5;
          const sh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.7, 6.2), matSuperGrey);
          sh.position.y = 1.35; st.add(sh);
          const sFace = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.4, 1.4), matHullGrey);
          sFace.position.set(0, 1.25, 2.9); sFace.rotation.x = 0.25; st.add(sFace);
          const sRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.38, 5.6), matBeltSteel);
          sRoof.position.y = 2.75; st.add(sRoof);
          const sRf = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 6.2, 8), matBeltSteel);
          sRf.rotation.z = Math.PI * 0.5; sRf.position.set(0, 2.2, -1.2); st.add(sRf);
          const spPiv = new THREE.Group();
          spPiv.position.set(0, 1.4, 3.0);
          const sbGrp = new THREE.Group();
          for (const bx of [-0.88, 0.88]) {
            const sBag = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), matBlastBag);
            sBag.position.set(bx, 0, 0.2); sbGrp.add(sBag);
            const sb1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.6, 10), matGunSteel);
            sb1.rotation.x = Math.PI * 0.5; sb1.position.set(bx, 0, 1.9); sbGrp.add(sb1);
            const sb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.27, 5.8, 10), matGunSteel);
            sb2.rotation.x = Math.PI * 0.5; sb2.position.set(bx, 0, 6.4); sbGrp.add(sb2);
            const sRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.05, 6, 10), matBrass);
            sRing.position.set(bx, 0, 9.25); sbGrp.add(sRing);
          }
          spPiv.add(sbGrp); st.add(spPiv);
          grp.add(st);
          bbDeckGuns.push({
            yawPiv: st, pitchPiv: spPiv, barrelGrp: sbGrp,
            localPos: { x: sx * 14.8, y: deckY + 6.3, z: sz },
            group: "secondary", isMain: false, cal: 152, barrels: 2, barrelSpread: 1.76, barrelLen: 9.4,
            traverseRate: 0.24, elevRate: 0.28, rpm: 36, recoil: 0
          });
        }
        // 6× Sculpted Enclosed Twin 100mm B-54 Heavy Dual-Purpose AA Turrets (chunky stepped barrels + recoil sleeves — ZERO toothpicks!)
        for (const az of [11.0, -16.0, -44.0]) {
          const aaBarb = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.0, 1.1, 12), matBeltSteel);
          aaBarb.position.set(sx * 12.2, deckY + 9.4, az); grp.add(aaBarb);
          const aaT = new THREE.Group();
          aaT.position.set(sx * 12.2, deckY + 9.8, az);
          aaT.rotation.y = sx * Math.PI * 0.5;
          const ah = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.4, 4.6), matSuperGrey);
          ah.position.y = 1.2; aaT.add(ah);
          const aFace = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.2, 1.1), matHullGrey);
          aFace.position.set(0, 1.15, 2.1); aFace.rotation.x = 0.28; aaT.add(aFace);
          const aRoof = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.32, 4.2), matBeltSteel);
          aRoof.position.y = 2.45; aaT.add(aRoof);
          const apPiv = new THREE.Group();
          apPiv.position.set(0, 1.5, 2.1);
          const abGrp = new THREE.Group();
          for (const bx of [-0.68, 0.68]) {
            const aBag = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), matBlastBag);
            aBag.position.set(bx, 0, 0.15); abGrp.add(aBag);
            const ab1 = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.6, 10), matGunSteel);
            ab1.rotation.x = Math.PI * 0.5; ab1.position.set(bx, 0, 1.4); abGrp.add(ab1);
            const ab2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.21, 4.2, 10), matGunSteel);
            ab2.rotation.x = Math.PI * 0.5; ab2.position.set(bx, 0, 4.6); abGrp.add(ab2);
            const aFlash = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.42, 8), matBrass);
            aFlash.rotation.x = Math.PI * 0.5; aFlash.position.set(bx, 0, 6.8); abGrp.add(aFlash);
          }
          apPiv.add(abGrp); aaT.add(apPiv);
          grp.add(aaT);
          bbDeckGuns.push({
            yawPiv: aaT, pitchPiv: apPiv, barrelGrp: abGrp,
            localPos: { x: sx * 12.2, y: deckY + 11.4, z: az },
            group: "aa", isMain: false, cal: 100, barrels: 2, barrelSpread: 1.36, barrelLen: 6.8,
            traverseRate: 0.78, elevRate: 0.85, rpm: 160, recoil: 0
          });
        }
        addAaGunTub(sx * 14.5, deckY + 0.2, 38.0, true);
        addAaGunTub(sx * 14.5, deckY + 0.2, -52.0, true);
        addAaGunTub(sx * 9.5,  deckY + 13.8, 16.0, true);
        addAaGunTub(sx * 9.5,  deckY + 13.8, -32.0, true);
        addShipsBoat(sx * 13.2, deckY + 10.6, -5.0, 1.15);
        addShipsBoat(sx * 13.2, deckY + 10.6, -24.0, 1.15);
        const cr = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 22.0), matBeltSteel);
        cr.position.set(sx * 11.8, deckY + 14.5, -56.0);
        cr.rotation.x = -0.38; cr.rotation.y = sx * 0.22; grp.add(cr);
      }

      // Quarterdeck Armored Seaplane Hangar Deckhouse + Stern Catapult + Hyper-Detailed Kor-2 Seaplane!
      const hangarBox = new THREE.Mesh(new THREE.BoxGeometry(10.5, 4.2, 11.0), matSuperGrey);
      hangarBox.position.set(0, deckY + 2.1, -93.0); grp.add(hangarBox);
      const hangarDoor = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.35), matBeltSteel);
      hangarDoor.position.set(0, deckY + 1.8, -98.6); grp.add(hangarDoor);
      const catRail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 21.0), matBeltSteel);
      catRail.position.set(0, deckY + 1.2, -109.5); grp.add(catRail);
      const seaplane = new THREE.Group();
      seaplane.position.set(0, deckY + 3.6, -109.5);
      const spFus = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.82, 10.2, 10), matSuperGrey);
      spFus.rotation.x = Math.PI * 0.5; seaplane.add(spFus);
      const spCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.2, 10), matGunSteel);
      spCowl.rotation.x = Math.PI * 0.5; spCowl.position.set(0, 0, 5.2); seaplane.add(spCowl);
      const spProp = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.22, 0.08), matBootBlk);
      spProp.position.set(0, 0, 5.9); seaplane.add(spProp);
      const spCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.8), matGlass);
      spCanopy.position.set(0, 0.72, 1.2); seaplane.add(spCanopy);
      const spWing = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.28, 2.5), matSuperGrey);
      spWing.position.set(0, 0.52, 0.6); seaplane.add(spWing);
      for (const wx of [-4.6, 4.6]) {
        const wStar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.08, 5), matRedStar);
        wStar.position.set(wx, 0.68, 0.6); seaplane.add(wStar);
        const wFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.2, 8), matHullGrey);
        wFloat.rotation.x = Math.PI * 0.5; wFloat.position.set(wx, -0.75, 0.8); seaplane.add(wFloat);
      }
      const spTail = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.4), matSuperGrey);
      spTail.position.set(0, 0.55, -4.4); seaplane.add(spTail);
      const spFin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.0, 1.8), matSuperGrey);
      spFin.position.set(0, 1.2, -4.4); seaplane.add(spFin);
      const spFloat = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.62, 7.6, 8), matHullGrey);
      spFloat.rotation.x = Math.PI * 0.5; spFloat.position.set(0, -1.35, 0.8); seaplane.add(spFloat);
      grp.add(seaplane);
    }

    // Stern Flagstaff & Iconic Soviet Navy Ensign (White Field + Blue Bottom Stripe + Red Star)
    const staffZ = sternZ + 4.5;
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 12.5, 6), matSuperGrey);
    staff.position.set(0, deckY + 6.2, staffZ); grp.add(staff);
    const ensWht = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.6), matEnsignWht);
    ensWht.rotation.y = Math.PI * 0.5;
    ensWht.position.set(0, deckY + 10.0, staffZ - 3.8); grp.add(ensWht);
    const ensBlu = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.0), matEnsignBlu);
    ensBlu.rotation.y = Math.PI * 0.5;
    ensBlu.position.set(0.03, deckY + 8.7, staffZ - 3.8); grp.add(ensBlu);
    const ensStar = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), matRedStar);
    ensStar.rotation.y = Math.PI * 0.5;
    ensStar.position.set(0.05, deckY + 10.2, staffZ - 2.2); grp.add(ensStar);

    grp.userData._deckGuns = bbDeckGuns;
    addNavLight(-halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavRed, 0.45);
    addNavLight( halfB * 0.92, deckY + 14.0, isSoyuz ? 29.0 : 32.5, matNavGrn, 0.45);
    addNavLight( 0.0, deckY + (isSoyuz ? 40.5 : 32.0), isSoyuz ? 25.0 : 29.0, matNavWht, 0.48);
    attachSearchlightHousing(0, deckY + (isSoyuz ? 25.0 : 16.8), isSoyuz ? 32.2 : 34.8);

    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("sovetsky_soyuz", build_sovetsky_soyuz);
})();
