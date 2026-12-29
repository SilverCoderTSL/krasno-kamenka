// ============================================================================
// js/vehicles/boats/models/cruiser_atlant.js — Project 1164 "Atlant-140" Guided-Missile Cruiser
//   • High-detail 148m Slava-class Guided-Missile Cruiser:
//       - Flared warship hull with red-oxide waterline, anchor hawsepipes & bow railings
//       - 16× ribbed P-1000 Vulkan / VLS cruise canisters w/ blast shields & catwalks
//       - WORKING rotating & elevating Twin AK-130 130mm bow turret (wired into grp.userData.deckGuns!)
//       - Multi-tier armored bridge w/ glazed windows, lifeboat davits & searchlights
//       - Twin lattice phased-array radar masts (Top Pair + Top Steer rotating in `radars`)
//       - 2× AK-630M rotary CIWS domes + 8× stern S-300F Fort-M VLS cells + helipad!
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_cruiser_atlant(ctx) {
    const {
      grp, radars, matHullDark, matNavalGry, matNavalLt, matDeck, matRedOxide,
      matWhite, matChrome, matGlass, matNavRed, matNavGrn, matNavWht, addNavLight, buildBridgeInterior
    } = ctx;

    const bbDeckGuns = [];

    // 1. Sleek 148m × 18.4m Flared Missile Cruiser Hull + Anchor Hawsepipes + Gunwale Railings
    const hVerts = [
      [-6.8, -1.8, -68], [ 6.8, -1.8, -68], [-8.4, -1.8, 12], [ 8.4, -1.8, 12], [0, -1.4, 72],
      [-7.8,  4.8, -70], [ 7.8,  4.8, -70], [-9.2,  5.2, 16], [ 9.2,  5.2, 16], [0,  7.0, 76]
    ];
    const hFaces = [
      [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
      [5,6,8,7], [7,8,9]
    ];
    grp.add(this._buildFacetedMesh(hVerts, hFaces, matNavalGry, 0.14));

    const boot = new THREE.Mesh(new THREE.BoxGeometry(16.6, 1.4, 124), matRedOxide);
    boot.position.set(0, -1.0, -4); grp.add(boot);

    const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.24, 128), matDeck);
    mainDeck.position.set(0, 5.05, -2); mainDeck.receiveShadow = true; grp.add(mainDeck);

    // Stern Helipad w/ Painted Yellow/White Landing Circle + Hangar Door
    const heliPad = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.28, 22), matHullDark);
    heliPad.position.set(0, 5.15, -55); grp.add(heliPad);
    const heliRing = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.75, 24), matWhite);
    heliRing.rotation.x = -Math.PI * 0.5; heliRing.position.set(0, 5.31, -55); grp.add(heliRing);
    const hangar = new THREE.Mesh(new THREE.BoxGeometry(8.6, 4.4, 11.5), matNavalGry);
    hangar.position.set(0, 7.3, -40); grp.add(hangar);

    // Deck Perimeter Railings + Bow Breakwater + Anchor Capstans
    for (const sx of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 112), matChrome);
      rail.position.set(sx * 8.1, 5.6, -4); grp.add(rail);
      const anchor = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.42, 8), matHullDark);
      anchor.rotation.z = Math.PI * 0.5; anchor.position.set(sx * 4.6, 4.4, 58); grp.add(anchor);
    }
    const breakwater = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.15, 0.45), matNavalLt);
    breakwater.position.set(0, 5.7, 56); grp.add(breakwater);

    // 2. Iconic 16× Ribbed P-1000 Vulkan / VLS Cruise Missile Canisters (8 port + 8 stbd!)
    for (const sx of [-1, 1]) {
      for (let pair = 0; pair < 4; pair++) {
        const zBase = 28 - pair * 9.6;
        // Blast deflector shield behind each twin launcher bank
        const blast = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.35), matHullDark);
        blast.position.set(sx * 6.4, 6.8, zBase - 4.8); grp.add(blast);
        for (const dy of [0, 1.58]) {
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.80, 9.6, 12), matNavalLt);
          tube.rotation.x = Math.PI * 0.5 - 0.34;
          tube.position.set(sx * (6.2 + dy * 0.34), 7.45 + dy * 0.86, zBase);
          grp.add(tube);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.45, 12), matHullDark);
          band.rotation.x = Math.PI * 0.5 - 0.34;
          band.position.set(sx * (6.2 + dy * 0.34), 7.85 + dy * 0.86, zBase + 1.2);
          grp.add(band);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.36, 12), matHullDark);
          cap.rotation.x = Math.PI * 0.5 - 0.34;
          cap.position.set(sx * (6.2 + dy * 0.34), 9.05 + dy * 0.86, zBase + 4.5);
          grp.add(cap);
        }
      }
    }

    // 3. Multi-Tier Armored Superstructure, Glazed Bridge, Lifeboats & Twin Funnels
    const superLow = new THREE.Mesh(new THREE.BoxGeometry(10.8, 5.4, 48), matNavalGry);
    superLow.position.set(0, 7.7, 3); grp.add(superLow);
    const bridgeTier1 = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.8, 17), matNavalLt);
    bridgeTier1.position.set(0, 12.2, 14); grp.add(bridgeTier1);
    const bridgeWin = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.05, 0.35), matGlass);
    bridgeWin.position.set(0, 13.1, 22.6); grp.add(bridgeWin);
    const bridgeWings = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.25, 3.6), matNavalLt);
    bridgeWings.position.set(0, 12.8, 18.5); grp.add(bridgeWings);
    buildBridgeInterior(0, 14.2, 16.5, 7.6, 6.4, 1.2);

    // Lifeboats on midships davits
    for (const sx of [-1, 1]) {
      const lboat = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 5.2, 10), matWhite);
      lboat.rotation.x = Math.PI * 0.5;
      lboat.position.set(sx * 6.2, 10.6, -15);
      grp.add(lboat);
    }

    // Twin Slanted Exhaust Funnels w/ Black Soot Caps & Intake Louvers
    for (const fz of [-4, -13.5]) {
      const fun = new THREE.Mesh(new THREE.BoxGeometry(4.4, 6.8, 5.8), matNavalGry);
      fun.position.set(0, 13.0, fz); fun.rotation.x = -0.14; grp.add(fun);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 6.0), matHullDark);
      cap.position.set(0, 16.4, fz - 0.48); grp.add(cap);
    }

    // Twin Pyramid Lattice Radar Masts (Top Pair & Top Steer rotating arrays!)
    for (const [mz, mh, w] of [[11, 23.5, 6.8], [-19, 20.8, 5.4]]) {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.65, mh - 10, 8), matNavalLt);
      mast.position.set(0, 10 + (mh - 10) * 0.5, mz); grp.add(mast);
      const yard = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 0.28), matChrome);
      yard.position.set(0, mh - 3.6, mz); grp.add(yard);
      const dish = new THREE.Group();
      dish.position.set(0, mh, mz);
      const arr = new THREE.Mesh(new THREE.BoxGeometry(w, 2.35, 0.45), matWhite);
      dish.add(arr);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w * 0.85, 1.5, 0.55), matHullDark);
      back.position.z = -0.35; dish.add(back);
      grp.add(dish);
      radars.push(dish);
    }

    // 4. WORKING Rotating & Elevating Twin AK-130 130mm Bow Turret (wired to deckGuns!)
    const yawPiv = new THREE.Group();
    yawPiv.position.set(0, 5.25, 48);
    const barbette = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 1.25, 14), matNavalGry);
    barbette.position.y = 0.62; yawPiv.add(barbette);
    const turBody = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.85, 5.8), matNavalLt);
    turBody.position.y = 2.45; yawPiv.add(turBody);
    const turRoof = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 4.6), matNavalGry);
    turRoof.position.set(0, 4.05, -0.2); yawPiv.add(turRoof);

    const pitchPiv = new THREE.Group();
    pitchPiv.position.set(0, 2.55, 2.65);
    const barrelGrp = new THREE.Group();
    for (const bx of [-0.65, 0.65]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 8.2, 10), matHullDark);
      bar.rotation.x = Math.PI * 0.5;
      bar.position.set(bx, 0, 4.1);
      barrelGrp.add(bar);
    }
    pitchPiv.add(barrelGrp);
    yawPiv.add(pitchPiv);
    grp.add(yawPiv);

    bbDeckGuns.push({
      yawPiv, pitchPiv, barrelGrp,
      localPos: { x: 0, y: 9.0, z: 60.5 },
      group: "main", isMain: true, cal: 130, barrels: 2, barrelSpread: 0.65, barrelLen: 8.2,
      traverseRate: 0.48, elevRate: 0.45, rpm: 35, recoil: 0
    });
    grp.userData._deckGuns = bbDeckGuns;

    // 5. 2× AK-630M Rotary CIWS Domes w/ 30mm Rotary Gun Barrels (Port & Starboard)
    for (const sx of [-6.0, 6.0]) {
      const cBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.40, 1.85, 12), matNavalLt);
      cBase.position.set(sx, 10.8, -6); grp.add(cBase);
      const cDome = new THREE.Mesh(new THREE.SphereGeometry(1.10, 12, 10), matWhite);
      cDome.position.set(sx, 12.1, -6); grp.add(cDome);
      const cGun = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 2.4, 8), matHullDark);
      cGun.rotation.x = Math.PI * 0.5; cGun.position.set(sx, 11.4, -4.6); grp.add(cGun);
    }

    // 6. 8× Stern S-300F Fort-M Naval SAM Vertical Launch Cells + Top Dome Radar
    const vlsPad = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.85, 10.8), matHullDark);
    vlsPad.position.set(0, 5.45, -30); grp.add(vlsPad);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.28, 12), matNavalLt);
        hatch.position.set(-2.3 + r * 4.6, 5.98, -33.4 + c * 2.25);
        grp.add(hatch);
      }
    }
    const topDome = new THREE.Mesh(new THREE.SphereGeometry(1.85, 14, 12), matWhite);
    topDome.position.set(0, 11.6, -34); grp.add(topDome);

    addNavLight(-8.4, 13.5, 16, matNavRed, 0.38);
    addNavLight( 8.4, 13.5, 16, matNavGrn, 0.38);
    addNavLight( 0.0, 24.2, 11, matNavWht, 0.42);

    // Rescale static hull & superstructure to exact 1:1 IRL Project 1164 Slava/Atlant (186.4m L × 20.8m B)
    // Keep rotating AK-130 turret & radar dishes as direct children of grp with UNIFORM 1.15× scale so they never shear when spinning 360°!
    const scaleRoot = new THREE.Group();
    scaleRoot.scale.set(1.13, 1.15, 1.26);
    const rotSkip = new Set(radars);
    rotSkip.add(yawPiv);
    const origChildren = grp.children.slice();
    for (let i = 0; i < origChildren.length; i++) {
      const ch = origChildren[i];
      if (rotSkip.has(ch)) {
        ch.position.set(ch.position.x * 1.13, ch.position.y * 1.15, ch.position.z * 1.26);
        ch.scale.setScalar(1.15);
      } else {
        scaleRoot.add(ch);
      }
    }
    grp.add(scaleRoot);

    return {
      helmWheel: ctx.helmWheel,
      helmLever: ctx.helmLever,
      skirtMesh: ctx.skirtMesh,
      rampPivot: ctx.rampPivot,
      rampRestRotX: ctx.rampRestRotX,
      rampOpenRotX: ctx.rampOpenRotX
    };
  }

  KK.BoatModels.register("cruiser_atlant", build_cruiser_atlant);
})();
