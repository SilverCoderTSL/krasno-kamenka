// ============================================================================
// js/vehicles/boats/models/strela.js — Strela Fast Interceptor Speedboat
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.BoatModels = KK.BoatModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_strela(ctx) {
    const {
      boatId, grp, fans, radars, navLightsGroup, bayChains, matHullDark, matNavalGry, matNavalLt, matDeck, matRampTx, matRedOxide, matSkirt, matRed, matWhite, matChrome, matOrange, matGlass, matRail, matStripeY, matNavRed, matNavGrn, matNavWht, matChainY, addNavLight, addTieDownBayVisual, attachSearchlightHousing, matConsole, matRadarSc, matPlotSc, matBrass, matBridgeGlass, buildBridgeInterior
    } = ctx;
    let { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX } = ctx;

    // ======================================================================
    // STRELA-X1 OFFSHORE SPEEDBOAT — RAZOR-SHARP 9.4m × 2.5m RACING HYDROPLANE!
    // ======================================================================
    const matStrela = new THREE.MeshStandardMaterial({ map: this._getNavalTex("strela_livery"), roughness: 0.28, metalness: 0.32 });
    const stVerts = [
      [-1.05, 0.02, -4.1], [ 1.05, 0.02, -4.1], [-1.10, 0.04, 1.6], [ 1.10, 0.04, 1.6], [0, 0.28, 5.3],
      [-1.25, 0.78, -4.1], [ 1.25, 0.78, -4.1], [-1.28, 0.86, 1.8], [ 1.28, 0.86, 1.8], [0, 0.88, 5.4]
    ];
    const stFaces = [
      [0,1,6,5], [0,5,7,2], [1,3,8,6], [2,7,9,4], [3,4,9,8],
      [5,6,8,7], [7,8,9]
    ];
    grp.add(this._buildFacetedMesh(stVerts, stFaces, matStrela, 0.16));

    // Tinted Wrap-Around Fighter Canopy + Visible Bucket Seat & Steering Wheel!
    const cockpitWell = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.26, 2.1), matSkirt);
    cockpitWell.position.set(0, 0.82, -0.35); grp.add(cockpitWell);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.20), matRed);
    seat.position.set(0, 1.06, -0.95); seat.rotation.x = -0.22; grp.add(seat);
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 6, 12), matChrome);
    wheel.position.set(0, 1.08, 0.25); wheel.rotation.x = -0.35; grp.add(wheel);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.50, 2.45), matGlass);
    canopy.position.set(0, 1.08, -0.15); grp.add(canopy);
    const cowlScoop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.28, 1.85), matRed);
    cowlScoop.position.set(0, 0.96, -2.45); grp.add(cowlScoop);

    // Aggressive Rear Racing Aero Wing + Twin Chrome Exhaust Tips + Twin Racing Outboards!
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.10, 0.56), matRed);
    wing.position.set(0, 1.48, -3.75); grp.add(wing);
    for (const sx of [-0.95, 0.95]) {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.66, 0.34), matSkirt);
      strut.position.set(sx, 1.15, -3.75); grp.add(strut);
    }
    for (const ox of [-0.52, 0.52]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.45, 8), matChrome);
      tip.rotation.x = Math.PI / 2; tip.position.set(ox, 0.72, -4.25); grp.add(tip);
      const ob = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.95, 0.58), matSkirt);
      ob.position.set(ox, 0.55, -4.35); grp.add(ob);
    }
    addNavLight(-1.24, 0.88, 2.2, matNavRed, 0.16);
    addNavLight( 1.24, 0.88, 2.2, matNavGrn, 0.16);
    addNavLight( 0.0,  1.60, -3.75, matNavWht, 0.16);
    attachSearchlightHousing(0, 0.95, 2.4);

    return { helmWheel, helmLever, skirtMesh, rampPivot, rampRestRotX, rampOpenRotX };
  }

  KK.BoatModels.register("strela", build_strela);
})();
