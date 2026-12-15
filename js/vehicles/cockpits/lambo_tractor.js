// ============================================================================
// js/vehicles/cockpits/lambo_tractor.js
// Tractor Hydraulic Control Levers Console
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit(["lambo_tractor", "tractor"], {
    buildDashDetails(cCtx) {
      const { cockpitGrp, drvX, yF, zC, matSpoke, matAccent } = cCtx;
      for (let l = 0; l < 3; l++) {
        const lev = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.36, 6), matSpoke);
        lev.position.set(drvX - 0.48, yF + 0.44, zC + 0.12 + l * 0.10); cockpitGrp.add(lev);
        const tip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 6), matAccent);
        tip.position.set(drvX - 0.48, yF + 0.62, zC + 0.12 + l * 0.10); cockpitGrp.add(tip);
      }
    }
  });
})();
