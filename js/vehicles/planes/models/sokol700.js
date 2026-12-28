// ============================================================================
// js/vehicles/planes/models/sokol700.js — Sokol-700 Twin Turboprop Commuter
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("sokol700", function build_sokol700(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    exteriorGroup.add(this._makeLoftedFuselage([
      [ 12.10, 0.14, 0.05, 0.06, 0.06, 0.0],
      [ 10.75, 0.18, 0.56, 0.44, 0.46, 0.0],
      [  9.25, 0.26, 0.90, 0.60, 0.66, 0.0],
      [  7.90, 0.48, 1.12, 0.86, 0.90, 0.0],
      [  6.40, 0.52, 1.18, 1.14, 1.06, 0.0],
      [  0.50, 0.52, 1.18, 1.14, 1.06, 0.0],
      [ -5.80, 0.52, 1.14, 1.08, 1.00, 0.0],
      [ -8.60, 0.66, 0.72, 0.72, 0.60, 0.0],
      [-11.30, 0.82, 0.14, 0.22, 0.14, 0.0]
    ], 24, matBody, { zF: 9.05, zR: 6.35, yFloor: 0.36, halfW: 0.96 }));
    exteriorGroup.add(this._makeLoftedFuselage([
      [ 3.60, -0.30, 0.35, 0.22, 0.25, 0.1],
      [ 0.40, -0.34, 1.25, 0.38, 0.36, 0.1],
      [-3.20, -0.28, 0.42, 0.22, 0.25, 0.1]
    ], 14, matBodyAlt));
    exteriorGroup.add(this._makeSculptedCanopy(9.30, 6.25, 1.05, 1.04, 0.72, matGlass, matAcc, 2));
    addDetailedCockpit(7.25, 0.82, false, "side");
    for (const s of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 13.8), matAcc);
      stripe.position.set(s * 1.17, 0.44, -0.2); exteriorGroup.add(stripe);
      for (let wi = 0; wi < 6; wi++) {
        const win = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 12), matGlowWin);
        win.rotation.z = Math.PI * 0.5; win.scale.set(1.0, 1.0, 1.45);
        win.position.set(s * 1.17, 0.76, 4.8 - wi * 1.45); exteriorGroup.add(win);
      }
      const w = this._makeExtrudedWing(3.4, 1.25, 9.4, 2.95, 0.24, matBody);
      w.scale.x = s; w.position.set(s * 0.75, 0.02, 0.85); exteriorGroup.add(w);
      const wl = this._makeExtrudedTailFin(1.22, 0.52, 1.85, 0.65, 0.12, matAcc);
      wl.position.set(s * 10.1, 0.08, -2.05); wl.rotation.z = -s * 0.24; exteriorGroup.add(wl);
      const ail = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.62, 0.94, 0.42, 0.10, matBodyAlt);
      ailerons.push({ mesh: ail, side: s });
      const spoiler = addWingTrailingSurface(s * 0.75, 0.14, 0.85, s, 3.4, 1.25, 9.4, 2.95, 0.16, 0.58, 0.50, 0.10, matAcc);
      airbrakes.push({ mesh: spoiler, axis: "x", openAngle: -0.68 });
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.22, 1.8), matBodyAlt);
      pylon.position.set(s * 1.25, 0.92, -5.2); exteriorGroup.add(pylon);
      const pod = this._makeLoftedFuselage([
        [-3.45, 0.96, 0.54, 0.54, 0.54, 0.0],
        [-5.20, 0.96, 0.62, 0.62, 0.62, 0.0],
        [-7.25, 0.96, 0.46, 0.46, 0.46, 0.0]
      ], 16, matBodyAlt);
      pod.position.x = s * 1.88; pod.userData.thermalHot = true; exteriorGroup.add(pod);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.07, 8, 18), matChrome);
      lip.position.set(s * 1.88, 0.96, -3.48); exteriorGroup.add(lip);
      addJetNozzle(s * 1.88, 0.96, -7.25, 0.42, 2.2, 0xffa94d, 0xffffff);
    }
    const vFin = this._makeExtrudedTailFin(3.15, 1.55, 3.95, 1.85, 0.24, matAcc);
    vFin.position.set(0, 0.95, -8.35); exteriorGroup.add(vFin);
    const rud = addFinTrailingRudder(0, 0.95, -8.35, 3.15, 1.55, 3.95, 1.85, 0.62, 0.16, matBody);
    rudders.push(rud);
    for (const s of [-1, 1]) {
      const hSt = this._makeExtrudedWing(1.55, 0.85, 3.45, 0.95, 0.16, matBody);
      hSt.scale.x = s; hSt.position.set(0, 4.78, -10.15); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 4.86, -10.15, s, 1.55, 0.85, 3.45, 0.95, 0.10, 0.94, 0.40, 0.10, matAcc);
      elevators.push({ mesh: elev, isCanard: false });
    }
    addOleoGear( 0.0, -0.52,  7.4, 1.48, 0.32, true, "nose");
    addOleoGear( 2.5, -0.42, -0.5, 1.58, 0.42, true, "left");
    addOleoGear(-2.5, -0.42, -0.5, 1.58, 0.42, true, "right");
    addNavLights(10.15, 0.95, -2.1, -11.2, 4.95, 12.15, 0.14);
    addInternalXrayModules({ engType: "turbofan", twinEng: true, engX: 1.88, engR: 0.44, engLen: 3.2, engY: 0.96, engZ: -5.35, fuelW: 1.48, fuelH: 0.48, fuelL: 4.6, fuelY: 0.08, fuelZ: 0.3, wingFuelSpan: 4.8, wing: { x0: 0.75, y: 0.14, z: 0.85, rootChord: 3.4, tipChord: 1.25, span: 9.4, sweep: 2.95 }, tailFin: { twin: false, x: 0, y: 0.95, z: -8.35, h: 3.95, sweep: 1.85 }, sensorType: "weather", radarZ: 10.6, radarY: 0.22, noseZ: 10.5, tailZ: -10.4, bulkW: 1.02, bulkH: 0.94, bulkY: 0.52 });

  // 4. IRL SU-25SM "GRACH" (FROGFOOT) — ULTRA-DETAIL CAS UPGRADE
  });
})();
