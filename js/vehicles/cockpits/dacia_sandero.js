// ============================================================================
// js/vehicles/cockpits/dacia_sandero.js
// Dacia Sandero Retro Economy Radio & Green LCD Dash Unit
// ============================================================================
(function() {
  KK.CockpitBuilder.registerCustomCockpit(["dacia_sandero", "sandero"], {
    buildDashDetails(cCtx) {
      const { cockpitGrp, dashY, dashZ } = cCtx;
      const radio = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.12, 0.04), new THREE.MeshLambertMaterial({ color: 0x202428 }));
      radio.position.set(0, dashY + 0.03, dashZ - 0.215); cockpitGrp.add(radio);
      const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.045), new THREE.MeshBasicMaterial({ color: 0x8cb369 }));
      lcd.rotation.y = Math.PI; lcd.position.set(0, dashY + 0.05, dashZ - 0.238); cockpitGrp.add(lcd);
    }
  });
})();
