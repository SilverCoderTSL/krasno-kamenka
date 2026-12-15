// ============================================================================
// js/vehicles/cockpits/porsche_dakar.js
// Porsche 911 Dakar Sport Chrono Stopwatch Pod & Rally Grab Bar
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit("porsche_dakar", {
    stitchColor: 0xffbe0b,
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ, pasX, matCarbDash, matAmbScr, matStitch, matCyanScr, matSpoke } = cCtx;
      const chronoPod = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.068, 14), matCarbDash);
      chronoPod.rotation.x = Math.PI / 2; chronoPod.position.set(0, dashY + 0.155, dashZ - 0.05); cockpitGrp.add(chronoPod);
      const chronoFace = new THREE.Mesh(new THREE.CircleGeometry(0.044, 14), matAmbScr);
      chronoFace.rotation.y = Math.PI; chronoFace.position.set(0, dashY + 0.155, dashZ - 0.088); cockpitGrp.add(chronoFace);
      const chronoRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.006, 6, 14), matStitch);
      chronoRing.position.set(0, dashY + 0.155, dashZ - 0.089); cockpitGrp.add(chronoRing);
      const mfd = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.04), matCarbDash);
      mfd.position.set(0, dashY + 0.02, dashZ - 0.155); cockpitGrp.add(mfd);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.10), matCyanScr);
      scr.rotation.y = Math.PI; scr.position.set(0, dashY + 0.02, dashZ - 0.178); cockpitGrp.add(scr);
      const rallyGrab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.032, 0.05), matSpoke);
      rallyGrab.position.set(pasX, dashY + 0.03, dashZ - 0.175); cockpitGrp.add(rallyGrab);
    }
  });
})();
