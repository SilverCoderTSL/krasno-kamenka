// ============================================================================
// js/vehicles/planes/models/an2.js — Antonov An-2 "Kukuruznik" STOL Bush Biplane
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.PlaneModels = KK.PlaneModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.PlaneModels.register("an2", function build_an2(ctx) {
    const {
      sp, root, exteriorGroup, internalGroup, matBody, matBodyAlt, matAcc, matDark, matChrome, matTi, matGlass, matHud, matMfd, matMfdGrn, matTire, matRedL, matGrnL, matWhtL, matGlowWin, matMisWht, matMisGrey, matRoundel, matBeam, props, afterburners, vtolNozzles, vtolDoors, ailerons, elevators, rudders, airbrakes, gearLegs, fuelVisuals, xrayRotors, xrayLiftFans, xrayHotCores, xrayWingL, xrayWingR, xrayTail, moduleXrayMats, pilotBodyMeshes, cockpitTier, gearGroup, navLightsGroup, addOleoGear, addNavLights, addDetailedCockpit, gunMuzzles, cannonRecoilMeshes, cannonMuzzleFlashes, addInternalXrayModules, addPropeller, addJetNozzle, addWingTrailingSurface, addFinTrailingRudder, addUnderwingMissile, addDorsalAirbrake
    } = ctx;

    exteriorGroup.add(this._makeLoftedFuselage([
      [ 5.45, 0.52, 0.78, 0.78, 0.78, 0.0 ],
      [ 4.20, 0.52, 0.96, 0.96, 0.96, 0.0 ],
      [ 3.10, 0.58, 0.94, 1.05, 0.92, 0.05],
      [ 1.50, 0.62, 0.92, 1.12, 0.92, 0.08],
      [-0.80, 0.60, 0.88, 1.04, 0.86, 0.05],
      [-3.40, 0.58, 0.64, 0.76, 0.62, 0.0 ],
      [-6.40, 0.62, 0.36, 0.48, 0.36, 0.0 ],
      [-7.55, 0.66, 0.14, 0.26, 0.16, 0.0 ]
    ], 20, matBody, { zF: 3.55, zR: 1.55, yFloor: 0.78, halfW: 0.78 }));
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.96, 1.35, 18), matAcc);
    cowl.rotation.x = Math.PI * 0.5; cowl.position.set(0, 0.52, 4.78); cowl.userData.thermalHot = true; exteriorGroup.add(cowl);
    const cowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 8, 18), matChrome);
    cowlRim.position.set(0, 0.52, 5.46); cowlRim.userData.thermalHot = true; exteriorGroup.add(cowlRim);
    for (let c = 0; c < 9; c++) {
      const a = (c / 9) * Math.PI * 2;
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.52, 6), matDark);
      cyl.position.set(Math.cos(a) * 0.46, 0.52 + Math.sin(a) * 0.46, 5.26); cyl.rotation.z = a - Math.PI * 0.5; cyl.userData.thermalHot = true; exteriorGroup.add(cyl);
    }
    exteriorGroup.add(this._makeSculptedCanopy(3.85, 1.35, 1.48, 0.84, 0.68, matGlass, matAcc, 3));
    addDetailedCockpit(2.45, 1.18, false, "single");
    for (const side of [-1, 1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 5.6), matAcc);
      stripe.position.set(side * 0.92, 0.46, 0.8); exteriorGroup.add(stripe);
      for (let w = 0; w < 4; w++) {
        const ph = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12), matGlass);
        ph.rotation.z = Math.PI * 0.5; ph.position.set(side * 0.90, 0.86, 0.70 - w * 0.92); exteriorGroup.add(ph);
      }
    }
    for (const s of [-1, 1]) {
      const wUp = this._makeExtrudedWing(2.35, 1.95, 8.8, 0.35, 0.22, matBody);
      wUp.scale.x = s; wUp.position.set(0, 2.38, 1.75); exteriorGroup.add(wUp);
      const wTip = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), matAcc);
      wTip.scale.set(0.55, 0.13, 1.0); wTip.position.set(s * 8.75, 2.48, 1.40); exteriorGroup.add(wTip);
      const ail = addWingTrailingSurface(0, 2.48, 1.75, s, 2.35, 1.95, 8.8, 0.35, 0.52, 0.92, 0.48, 0.12, matAcc);
      ailerons.push({ mesh: ail, side: s });
      const flap = addWingTrailingSurface(0, -0.09, 1.28, s, 1.90, 1.65, 6.9, 0.25, 0.16, 0.62, 0.48, 0.12, matBodyAlt);
      airbrakes.push({ mesh: flap, axis: "x", openAngle: -0.72 });
      const wLo = this._makeExtrudedWing(1.90, 1.65, 6.9, 0.25, 0.18, matBodyAlt);
      wLo.scale.x = s; wLo.position.set(0, -0.18, 1.28); exteriorGroup.add(wLo);
      for (const sx of [2.4, 5.4]) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.58, 8), matDark);
        st.position.set(s * sx, 1.10, 1.52); exteriorGroup.add(st);
      }
      const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
      wire1.position.set(s * 3.9, 1.10, 1.52); wire1.rotation.z = s * 0.84; exteriorGroup.add(wire1);
      const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.85, 4), matChrome);
      wire2.position.set(s * 3.9, 1.10, 1.52); wire2.rotation.z = -s * 0.84; exteriorGroup.add(wire2);
    }
    const vFin = this._makeExtrudedTailFin(2.35, 1.15, 2.95, 0.72, 0.20, matAcc);
    vFin.position.set(0, 0.72, -6.35); exteriorGroup.add(vFin);
    const rud = addFinTrailingRudder(0, 0.72, -6.35, 2.35, 1.15, 2.95, 0.72, 0.66, 0.15, matBody);
    rudders.push(rud);
    for (const s of [-1, 1]) {
      const hSt = this._makeExtrudedWing(1.45, 0.95, 2.85, 0.22, 0.14, matBody);
      hSt.scale.x = s; hSt.position.set(0, 0.95, -6.5); exteriorGroup.add(hSt);
      const elev = addWingTrailingSurface(0, 1.02, -6.5, s, 1.45, 0.95, 2.85, 0.22, 0.10, 0.95, 0.44, 0.10, matAcc);
      elevators.push({ mesh: elev, isCanard: false });
    }
    addPropeller(0, 0.52, 5.60, 1.82, 4);
    addOleoGear( 1.78, -0.25,  2.15, 1.80, 0.48, false, "left");
    addOleoGear(-1.78, -0.25,  2.15, 1.80, 0.48, false, "right");
    addOleoGear( 0.0,   0.18, -6.70, 0.78, 0.24, false, "nose");
    addNavLights(8.85, 2.48, 1.45, -7.85, 3.65, 5.45, 0.1);
    addInternalXrayModules({ engType: "radial", twinEng: false, engX: 0, engR: 0.68, engLen: 1.45, engY: 0.52, engZ: 4.65, fuelW: 1.15, fuelH: 0.46, fuelL: 2.2, fuelY: 0.28, fuelZ: 0.8, wingFuelSpan: 3.4, wing: { x0: 0.4, y: 2.48, z: 1.75, rootChord: 2.35, tipChord: 1.95, span: 8.8, sweep: 0.35 }, tailFin: { twin: false, x: 0, y: 0.72, z: -6.35, h: 2.95, sweep: 0.72 }, sensorType: "none", radarZ: 3.35, radarY: 0.52, noseZ: 4.6, tailZ: -7.1, bulkW: 0.78, bulkH: 0.82, bulkY: 0.58 });

  // 2. DHC-2 "PELIKAN" AMPHIBIOUS FLOATPLANE
  });
})();
