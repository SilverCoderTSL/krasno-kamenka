// ============================================================================
// js/vehicles/boats/models/patrol.js — Border Guard Patrol Cutter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_patrol(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // KRASNAYA UTILITY PATROL BOAT — DEEP-V FACETED 14.8m × 5.0m!
    // ======================================================================
    const matPatSide = new THREE.MeshStandardMaterial({ map: this._getNavalTex("patrol_side"), roughness: 0.44, metalness: 0.22 });
    const pVerts = [
      [-2.0, -0.10, -6.6], [ 2.0, -0.10, -6.6], [-2.1, -0.10, 3.6], [ 2.1, -0.10, 3.6], [0, 0.05, 8.2],
      [-2.5,  1.42, -6.7], [ 2.5,  1.42, -6.7], [-2.5,  1.52, 4.0], [ 2.5,  1.52, 4.0], [0, 1.85, 8.8]
    ];
    const pFaces = [
      [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
      [5,6,8,7], [7,8,9]
    ];
    grp.add(this._buildFacetedMesh(pVerts, pFaces, matPatSide, 0.14));

    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.14, 7.4), matDeck);
    deck.position.set(0, 1.44, -2.6); deck.receiveShadow = true; grp.add(deck);
    addTieDownBayVisual(0, 1.50, -2.6, 3.2, 5.6);

    // Black rubber rub-rail along gunwales + chrome bow rails
    for (const sx of [-1, 1]) {
      const rub = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 10.8), matSkirt);
      rub.position.set(sx * 2.52, 1.42, -1.4); grp.add(rub);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 7.0), matChrome);
      rail.position.set(sx * 2.35, 2.18, -2.6); grp.add(rail);
    }

    // Detailed Wheelhouse with Brow Visor, Radar Dome & Life Buoy
    const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.88, 4.0), matWhite);
    cabinBase.position.set(0, 1.86, 2.8); grp.add(cabinBase);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.20, 4.2), matWhite);
    cabinRoof.position.set(0, 3.58, 2.8); grp.add(cabinRoof);
    buildBridgeInterior(0, 2.26, 2.9, 2.9, 3.4, 0.65);
    // Articulating Stern Car Loading Ramp!
    rampPivot = new THREE.Group();
    rampPivot.position.set(0, 1.44, -6.5);
    const pRamp = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 4.0), matRampTx);
    pRamp.position.set(0, 0, -2.0); rampPivot.add(pRamp);
    rampRestRotX =  1.25; // Folded up against transom in transit
    rampOpenRotX = -0.22; // Lowered back onto pier when UNLOCKED!
    rampPivot.rotation.x = rampRestRotX;
    grp.add(rampPivot);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.12, 0.72), matHullDark);
    visor.position.set(0, 3.44, 4.78); visor.rotation.x = 0.24; grp.add(visor);
    const radome = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.36, 12), matWhite);
    radome.position.set(0, 3.72, 2.6); grp.add(radome);

    // Twin High-Output Marine Outboards with Lower Units & Chrome Props!
    for (const ox of [-1.05, 1.05]) {
      const cowl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.92), matSkirt);
      cowl.position.set(ox, 1.55, -7.1); grp.add(cowl);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.42), matHullDark);
      leg.position.set(ox, 0.65, -7.15); grp.add(leg);
      const prop = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 6), matChrome);
      prop.rotation.x = Math.PI / 2; prop.position.set(ox, 0.25, -7.42); grp.add(prop);
    }
    addNavLight(-2.4, 2.7, 4.3, matNavRed, 0.22);
    addNavLight( 2.4, 2.7, 4.3, matNavGrn, 0.22);
    addNavLight( 0.0, 4.2, 2.6, matNavWht, 0.24);
    attachSearchlightHousing(0, 3.65, 4.7);


    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("patrol", build_patrol);
})();
