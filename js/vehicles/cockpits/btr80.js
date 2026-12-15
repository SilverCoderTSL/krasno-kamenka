// ============================================================================
// js/vehicles/cockpits/btr80.js
// BTR-80 Armored Driver Visor Slit & Center Divider
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit(["btr80", "btr_visor"], {
    buildDashDetails(cCtx) {
      const { cockpitGrp, cfg, w, dashY, dashZ } = cCtx;
      const matArmorIn = new THREE.MeshLambertMaterial({ color: 0x262e24 });
      const topSlit = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, 0.14, 0.16), matArmorIn);
      topSlit.position.set(0, cfg.roofY - 0.06, dashZ + 0.14); cockpitGrp.add(topSlit);
      const midDiv = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.16), matArmorIn);
      midDiv.position.set(0, dashY + 0.30, dashZ + 0.14); cockpitGrp.add(midDiv);
    }
  });
})();
