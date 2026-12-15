// ============================================================================
// js/vehicles/cockpits/jeep_wrangler.js
// Jeep Wrangler Interior Rollbar Cage
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit(["jeep_wrangler", "rollbar"], {
    buildDashDetails(cCtx) {
      const { cockpitGrp, cfg, w, zC } = cCtx;
      const matBar = new THREE.MeshLambertMaterial({ color: 0x16181c });
      const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, w * 0.90, 8), matBar);
      crossBar.rotation.z = Math.PI / 2; crossBar.position.set(0, cfg.roofY - 0.14, zC - 0.25); cockpitGrp.add(crossBar);
      for (const sx of [-w * 0.42, w * 0.42]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.95, 8), matBar);
        post.position.set(sx, cfg.roofY - 0.60, zC - 0.25); cockpitGrp.add(post);
      }
    }
  });
})();
