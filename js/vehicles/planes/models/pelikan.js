// ============================================================================
// js/vehicles/planes/models/pelikan.js — Pelikan Amphibious Floatplane
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("pelikan", function build_pelikan(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    exteriorGroup.add(this._makeLoftedFuselage([
      [ 4.78, 0.84, 0.66, 0.66, 0.66, 0.0 ],
      [ 3.55, 0.86, 0.80, 0.82, 0.78, 0.0 ],
      [ 2.40, 0.92, 0.82, 0.94, 0.84, 0.08],
      [ 0.60, 0.92, 0.82, 0.94, 0.84, 0.08],
      [-1.35, 0.92, 0.72, 0.84, 0.74, 0.04],
      [-3.65, 0.96, 0.46, 0.56, 0.46, 0.0 ],
      [-5.95, 1.04, 0.18, 0.34, 0.22, 0.0 ]
    ], 20, matBody, { zF: 2.65, zR: 0.45, yFloor: 0.72, halfW: 0.72 }));
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.80, 1.32, 18), matAcc);
    cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.85, 4.15); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
    const cowlLip = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.085, 8, 16), matChrome);
    cowlLip.position.set(0, 0.85, 4.80); cowlLip.userData.thermalHot = true; exteriorGroup.add(cowlLip);
    exteriorGroup.add(this._makeSculptedCanopy(2.85, 0.15, 1.48, 0.76, 0.66, matGlass, matAcc, 2));
    addDetailedCockpit(1.65, 1.12, false, "single");
    for (const s of [-1, 1]) {
      const w = this._makeExtrudedWing(2.15, 1.72, 7.25, 0.18, 0.22, matBody);
      w.scale.x = s; w.position.set(0, 1.82, 1.25); exteriorGroup.add(w);
      const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.86, 10, 8), matAcc);
      wTip.scale.set(0.45, 0.14, 1.0); wTip.position.set(s * 7.20, 1.92, 1.08); exteriorGroup.add(wTip);
      const ail = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.54, 0.92, 0.42, 0.11, matAcc);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(0, 1.93, 1.25, s, 2.15, 1.72, 7.25, 0.18, 0.14, 0.52, 0.44, 0.11, matBodyAlt);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.35, 8), matDark);
      strut.position.set(s * 2.15, 1.05, 1.20); strut.rotation.z = s * 0.95; exteriorGroup.add(strut);
    }
    const vFin = this._makeExtrudedTailFin(1.95, 0.85, 2.55, 0.62, 0.18, matAcc);
    vFin.position.set(0, 1.05, -5.2); exteriorGroup.add(vFin);
    const rud = addFinTrailingRudder(0, 1.05, -5.2, 1.95, 0.85, 2.55, 0.62, 0.58, 0.13, matBody);
    rudders.push(rud);
    for (const s of [-1, 1]) {
      const hSt = this._makeExtrudedWing(1.25, 0.82, 2.45, 0.18, 0.12, matBody);
      hSt.scale.x = s; hSt.position.set(0, 1.25, -5.3); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 1.31, -5.3, s, 1.25, 0.82, 2.45, 0.18, 0.10, 0.95, 0.38, 0.09, matAcc);
      elevators.push({ mesh: elev, isCanard: false });
    }
    for (const fx of [-1.58, 1.58]) {
      const flt = this._makeLoftedFuselage([
        [ 5.25, -1.18, 0.05, 0.08, 0.06, 0.4 ],
        [ 3.85, -1.24, 0.44, 0.32, 0.38, 0.35],
        [ 0.85, -1.26, 0.46, 0.34, 0.42, 0.35],
        [-2.35, -1.24, 0.38, 0.28, 0.32, 0.35],
        [-3.75, -1.20, 0.06, 0.10, 0.08, 0.35]
      ], 14, matBody);
      flt.position.x = fx; exteriorGroup.add(flt);
      const deck = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 6.2), matAcc);
      deck.position.set(fx, -0.92, 0.75); exteriorGroup.add(deck);
      const wRud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.38), matDark);
      wRud.position.set(fx, -1.42, -3.72); exteriorGroup.add(wRud);
      for (const fz of [-0.85, 2.15]) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.95, 8), matDark);
        st.position.set(fx * 0.78, -0.28, fz); st.rotation.z = fx > 0 ? 0.26 : -0.26; exteriorGroup.add(st);
      }
      addOleoGear(fx, -1.48,  1.25, 0.60, 0.28, false, fx > 0 ? "left" : "right");
      addOleoGear(fx, -1.48, -1.55, 0.60, 0.22, false, "nose");
    }
    for (const fz of [-0.85, 2.15]) {
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.16, 6), matTi);
      cross.rotation.z = Math.PI * 0.5; cross.position.set(0, -0.95, fz); exteriorGroup.add(cross);
    }
    addPropeller(0, 0.85, 4.90, 1.56, 3);
    addNavLights(7.35, 1.92, 1.08, -6.38, 3.55, 4.78, 0.4);
    addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.56, engLen: 1.35, engY: 0.85, engZ: 4.02, fuelW: 1.02, fuelH: 0.38, fuelL: 2.0, fuelY: 0.46, fuelZ: 0.55, wingFuelSpan: 2.8, wing: { x0: 0.35, y: 1.92, z: 1.25, rootChord: 2.15, tipChord: 1.72, span: 7.25, sweep: 0.18 }, tailFin: { twin: false, x: 0, y: 1.05, z: -5.2, h: 2.55, sweep: 0.62 }, sensorType: "none", radarZ: 2.9, radarY: 0.85, noseZ: 4.1, tailZ: -5.6, bulkW: 0.68, bulkH: 0.72, bulkY: 0.90 });

  // 3. ZOLOTOY "SOKOL-700" EXECUTIVE BIZJET (FIXED NOSE BELOW FRONT WINDOWS!)
  });
})();
