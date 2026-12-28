// ============================================================================
// js/vehicles/boats/models/serna.js — Project 11770 Serna Landing Craft
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_serna(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // PROJEKT 11770 "SERNA" TANK LANDING BARGE — MUSEUM-GRADE 28.0m × 9.2m!
    // ======================================================================
    const matSernaSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("serna_side"), roughness: 0.68, metalness: 0.30 });

    // Chined Faceted Steel Hull + Red-Oxide Anti-Fouling Waterline!
    const sVerts = [
      [-4.0, -0.30, -13.6], [ 4.0, -0.30, -13.6], [-4.1, -0.30, 10.8], [ 4.1, -0.30, 10.8], [-3.4, -0.10, 13.6], [ 3.4, -0.10, 13.6],
      [-4.6,  1.92, -13.8], [ 4.6,  1.92, -13.8], [-4.6,  1.92, 11.2], [ 4.6,  1.92, 11.2], [-3.6,  2.10, 14.0], [ 3.6,  2.10, 14.0]
    ];
    const sFaces = [
      [0,1,7,6], [0,6,8,2], [1,3,9,7], [2,8,10,4], [3,5,11,9], [4,10,11,5],
      [6,7,9,8], [8,9,11,10]
    ];
    grp.add(this._buildFacetedMesh(sVerts, sFaces, matNavalGry, 0.08));
    const waterline = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 26.8), matRedOxide);
    waterline.position.set(0, 0.05, 0.0); grp.add(waterline);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.16, 20.0), matDeck);
    deck.position.set(0, 1.96, 2.2); deck.receiveShadow = true; grp.add(deck);
    for (const b of KK.BOATS.serna.bays) addTieDownBayVisual(b.x, 2.02, b.z, 5.2, 8.2);

    // Thick Bulwarks, Rubber Dock Fenders, "D-144" Hull Numbers, Catwalks & Ramp Winch Drums!
    for (const sx of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.55, 22.8), matNavalGry);
      wall.position.set(sx * 3.95, 2.66, 0.8); grp.add(wall);
      const sidePl = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 1.45), matSernaSide);
      sidePl.position.set(sx * 4.58, 2.68, 3.0); sidePl.rotation.y = sx * Math.PI * 0.5; grp.add(sidePl);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 22.0), matRail);
      rail.position.set(sx * 4.5, 4.18, 0.8); grp.add(rail);
      for (let fz = -9; fz <= 9; fz += 4.5) {
        const fender = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.15, 8), matSkirt);
        fender.position.set(sx * 4.68, 1.25, fz); grp.add(fender);
      }
      // Bow ramp winch drum & lift cable stanchion
      const winch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 8), matHullDark);
      winch.rotation.z = Math.PI / 2; winch.position.set(sx * 3.85, 3.65, 11.4); grp.add(winch);
    }

    // Detailed Aft Wheelhouse, Brow Visor, Life Buoys, Exhaust Pipes & Spinning Radar!
    const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(7.8, 1.6, 5.4), matNavalLt);
    cabinBase.position.set(0, 2.75, -10.8); grp.add(cabinBase);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.28, 5.8), matNavalLt);
    cabinRoof.position.set(0, 5.38, -10.8); grp.add(cabinRoof);
    const cabinBack = new THREE.Mesh(new THREE.BoxGeometry(7.6, 1.85, 1.4), matNavalLt);
    cabinBack.position.set(0, 4.42, -12.8); grp.add(cabinBack);
    buildBridgeInterior(0, 3.55, -10.2, 5.6, 4.2, 0.90);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.14, 0.85), matHullDark);
    visor.position.set(0, 4.82, -7.85); visor.rotation.x = 0.22; grp.add(visor);
    for (const sx of [-3.95, 3.95]) {
      const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 8, 14), matOrange);
      buoy.rotation.y = Math.PI / 2; buoy.position.set(sx, 3.6, -10.6); grp.add(buoy);
      const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 8), matHullDark);
      exh.position.set(sx * 0.65, 5.8, -12.6); grp.add(exh);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.5, 8), matHullDark);
    mast.position.set(0, 7.2, -11.0); grp.add(mast);
    const radBar = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.36), matWhite);
    radBar.position.set(0, 9.2, -11.0); grp.add(radBar);
    radars.push(radBar);

    rampPivot = new THREE.Group();
    rampPivot.position.set(0, 1.94, 12.2);
    const rampSlab = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.32, 4.8), matRampTx);
    rampSlab.position.set(0, 0, 2.4); rampPivot.add(rampSlab);
    rampRestRotX = -1.20; rampOpenRotX = 0.24;
    rampPivot.rotation.x = rampRestRotX;
    grp.add(rampPivot);

    addNavLight(-4.5, 4.2,  10.5, matNavRed, 0.30);
    addNavLight( 4.5, 4.2,  10.5, matNavGrn, 0.30);
    addNavLight( 0.0, 9.6, -11.0, matNavWht, 0.34);
    addNavLight( 0.0, 4.8, -13.6, matNavWht, 0.28);
    attachSearchlightHousing(0, 5.4, -8.1);


    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("serna", build_serna);
})();
