// ============================================================================
// js/vehicles/cockpits/evo.js
// Mitsubishi Lancer Evo JDM Rally Triple Auxiliary Gauge Pod & Hydraulic Handbrake
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit("evo", {
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ, drvX, yF, tunnelH, zC, matCarbDash, matStitch, matAmbScr, matCyanScr, matSpoke, matRedBtn } = cCtx;
      const podBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.11), matCarbDash);
      podBase.position.set(0, dashY + 0.145, dashZ - 0.04); cockpitGrp.add(podBase);
      for (let gi = -1; gi <= 1; gi++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 12), matStitch);
        ring.position.set(gi * 0.095, dashY + 0.145, dashZ - 0.098); cockpitGrp.add(ring);
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.031, 10), gi === 0 ? matAmbScr : matCyanScr);
        face.rotation.y = Math.PI; face.position.set(gi * 0.095, dashY + 0.145, dashZ - 0.097); cockpitGrp.add(face);
      }
      const hbStick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 6), matSpoke);
      hbStick.position.set(drvX > 0 ? 0.11 : -0.11, yF + tunnelH + 0.16, zC + 0.16);
      hbStick.rotation.x = -0.18; cockpitGrp.add(hbStick);
      const hbGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.10, 8), matRedBtn);
      hbGrip.position.set(drvX > 0 ? 0.11 : -0.11, yF + tunnelH + 0.32, zC + 0.13);
      hbGrip.rotation.x = -0.18; cockpitGrp.add(hbGrip);
    }
  });
})();
