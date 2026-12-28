// ============================================================================
// js/vehicles/boats/models/zubr.js — Project 12322 Zubr LCAC Hovercraft
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_zubr(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // PROJEKT 12322 "ZUBR" LCAC HOVERCRAFT — MUSEUM-GRADE 52.0m × 22.0m!
    // ======================================================================
    const matZubrSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("zubr_side"), roughness: 0.66, metalness: 0.30 });

    // 1. Segmented Pleated Rubber Air-Cushion Skirt Group (deflates smoothly on Anchor!)
    skirtMesh = new THREE.Group();
    const skirtCore = new THREE.Mesh(new THREE.BoxGeometry(20.6, 2.05, 49.4), matSkirt);
    skirtCore.position.set(0, 1.02, 0); skirtMesh.add(skirtCore);
    // Pleated rubber cushion fingers along both sides & bow!
    const fingerGeo = new THREE.CylinderGeometry(0.95, 1.05, 2.08, 7);
    for (let fz = -22.5; fz <= 22.5; fz += 2.5) {
      for (const sx of [-10.5, 10.5]) {
        const fg = new THREE.Mesh(fingerGeo, matSkirt);
        fg.position.set(sx, 1.04, fz); skirtMesh.add(fg);
      }
    }
    for (let fx = -9.0; fx <= 9.0; fx += 2.25) {
      const fg = new THREE.Mesh(fingerGeo, matSkirt);
      fg.position.set(fx, 1.04, 24.9); skirtMesh.add(fg);
    }
    grp.add(skirtMesh);

    // 2. Faceted Tapered Armored Hull Base + Ribbed Steel Well-Deck!
    const zHullV = [
      [-10.4, 2.02, -24.5], [ 10.4, 2.02, -24.5], [-10.4, 2.02, 16.5], [ 10.4, 2.02, 16.5],
      [-7.6,  2.02,  24.2], [  7.6, 2.02,  24.2],
      [-10.2, 3.10, -24.2], [ 10.2, 3.10, -24.2], [-10.2, 3.10, 16.5], [ 10.2, 3.10, 16.5],
      [-7.2,  3.10,  23.8], [  7.2, 3.10,  23.8]
    ];
    const zHullF = [
      [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
      [6,7,9,8], [8,9,11,10]
    ];
    grp.add(this._buildFacetedMesh(zHullV, zHullF, matNavalGry, 0.05));

    const deck = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.16, 36.2), matDeck);
    deck.position.set(0, 3.14, 2.0); deck.receiveShadow = true; grp.add(deck);
    for (const b of KK.BOATS.zubr.bays) addTieDownBayVisual(b.x, 3.20, b.z, 5.4, 9.2);

    // 3. Faceted Port & Starboard Armored Sponsons with "770" Hull Number, Intakes, Life-Rafts & Bollards!
    for (const sx of [-1, 1]) {
      const sp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.6, 41.5), matNavalGry);
      sp.position.set(sx * 8.4, 4.4, -1.2); grp.add(sp);
      const noseBevel = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 5.2), matNavalGry);
      noseBevel.position.set(sx * 7.8, 4.35, 20.6); noseBevel.rotation.y = -sx * 0.28; grp.add(noseBevel);
      // Hull number "770" plaque on forward flank
      const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 2.2), matZubrSide);
      sidePl.position.set(sx * 10.24, 4.45, 8.5); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
      // Walkable catwalk handrails + safety stanchions
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 40.8), matRail);
      rail.position.set(sx * 10.1, 6.55, -1.2); grp.add(rail);
      for (let rz = -20; rz <= 18; rz += 6.3) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 5), matRail);
        st.position.set(sx * 10.1, 6.1, rz); grp.add(st);
      }
      // Turbine air-intake louvers + twin white inflatable life-raft canisters + mooring bollards
      for (let lv = 0; lv < 5; lv++) {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.15, 2.4), matHullDark);
        intake.position.set(sx * 10.25, 4.45, -15 + lv * 4.4); grp.add(intake);
      }
      for (const lz of [-8.0, -5.8]) {
        const raft = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.45, 10), matWhite);
        raft.rotation.x = Math.PI / 2; raft.position.set(sx * 9.3, 6.05, lz); grp.add(raft);
      }
      for (const bz of [17.5, 2.0, -14.5]) {
        const boll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.65, 8), matHullDark);
        boll.position.set(sx * 7.0, 5.95, bz); grp.add(boll);
      }
    }

    // 4. Multi-Tier Starboard Armored Bridge + Sloped Glass + Spinning Radar + Exhaust Stacks + Twin AK-630 CIWS!
    const bridgeLower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 10.8), matNavalGry);
    bridgeLower.position.set(7.8, 6.9, 7.6); grp.add(bridgeLower);
    const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 7.6), matNavalLt);
    bridgeRoof.position.set(7.8, 10.65, 8.4); grp.add(bridgeRoof);
    const bridgeBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 2.3, 1.6), matNavalLt);
    bridgeBack.position.set(7.8, 9.45, 5.4); grp.add(bridgeBack);
    buildBridgeInterior(7.8, 8.32, 9.2, 3.6, 5.6, 1.05);
    // Exterior bridge wing walkway + whip radio antennas!
    const wingDeck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.18, 4.6), matDeck);
    wingDeck.position.set(10.5, 8.32, 8.8); grp.add(wingDeck);
    for (const az of [6.4, 7.6]) {
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 5.2, 5), matChrome);
      ant.position.set(9.7, 13.2, az); grp.add(ant);
    }
    const bVisor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 1.2), matHullDark);
    bVisor.position.set(7.8, 9.9, 12.2); bVisor.rotation.x = 0.22; grp.add(bVisor);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 6.8, 8), matHullDark);
    mast.position.set(7.8, 13.2, 6.4); grp.add(mast);
    const radBar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.34, 0.48), matWhite);
    radBar.position.set(7.8, 15.8, 6.4); grp.add(radBar);
    radars.push(radBar);

    // Twin angled gas-turbine exhaust stacks behind bridge
    for (const sx of [-7.6, 7.6]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.78, 2.8, 10), matHullDark);
      stack.position.set(sx, 6.9, -12.5); stack.rotation.x = -0.25; grp.add(stack);
      // Twin AK-630 30mm Rotary CIWS Turrets with barrels!
      const ciws = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.12, 1.65, 12), matNavalLt);
      ciws.position.set(sx, 6.45, 16.6); grp.add(ciws);
      const ciwsBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.2, 8), matHullDark);
      ciwsBar.rotation.x = Math.PI / 2 - 0.12; ciwsBar.position.set(sx, 6.65, 18.2); grp.add(ciwsBar);
    }

    // 5. Ribbed Hazard-Striped Articulating Hydraulic Bow Ramp!
    rampPivot = new THREE.Group();
    rampPivot.position.set(0, 3.08, 20.2);
    const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.40, 7.0), matRampTx);
    rampSlab.position.set(0, 0, 3.5); rampPivot.add(rampSlab);
    rampRestRotX = -1.18; rampOpenRotX = 0.26;
    rampPivot.rotation.x = rampRestRotX;
    grp.add(rampPivot);

    // 6. Three 5.2m Shrouded Propulsor Ducts + Rudder Vanes + 4-Blade Turbines!
    for (const fx of [-6.0, 0, 6.0]) {
      const duct = new THREE.Mesh(new THREE.CylinderGeometry(2.68, 2.68, 2.4, 16, 1, true), matHullDark);
      duct.rotation.x = Math.PI / 2; duct.position.set(fx, 6.25, -21.5); grp.add(duct);
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.70, 2.7, 2.0), matNavalGry);
      pylon.position.set(fx, 3.9, -21.5); grp.add(pylon);
      for (const vx of [-0.9, 0.9]) {
        const vane = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.4, 1.2), matNavalLt);
        vane.position.set(fx + vx, 6.25, -23.0); grp.add(vane);
      }
      const hub = new THREE.Group(); hub.position.set(fx, 6.25, -21.4);
      const noseCone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 8), matHullDark);
      noseCone.rotation.x = Math.PI / 2; hub.add(noseCone);
      for (let b = 0; b < 4; b++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.8, 0.12), matWhite);
        bl.rotation.z = (b / 4) * Math.PI; hub.add(bl);
      }
      grp.add(hub); fans.push(hub);
    }

    addNavLight(-10.2, 6.8,  16.5, matNavRed, 0.44);
    addNavLight( 10.2, 6.8,  16.5, matNavGrn, 0.44);
    addNavLight(  7.8, 16.6,  6.4, matNavWht, 0.46);
    addNavLight(  0.0, 6.9, -23.2, matNavWht, 0.40);
    attachSearchlightHousing(7.8, 10.2, 12.2);


    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("zubr", build_zubr);
})();
