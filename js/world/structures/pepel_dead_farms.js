// ============================================================================
// js/world/structures/pepel_dead_farms.js
// Modular Landmark Builder: Pepel-140 Dead Ash-Choked Collective Farms
// (Furrow fields, scorched barn skeletons, rusted grain silos, harvesters).
// Edit this file directly to expand or customize the collective farms!
// ============================================================================
window.KK = window.KK || {};
window.KK.Structures = window.KK.Structures || {};

KK.Structures.buildPepelDeadFarms = function buildPepelDeadFarms(world, ctx) {
  const { addBoxCollider, matAshSoil, matCharred, matWoodDead, matRust } = ctx;
  const farmGrp = new THREE.Group();
  farmGrp.name = "Pepel140_Dead_Farms";

  if (KK.PEPEL_FARMS) {
    for (const fm of KK.PEPEL_FARMS) {
      const fy = world.getBaseHeight(fm.cx, fm.cz);
      const fg = new THREE.Group();
      fg.position.set(fm.cx, fy, fm.cz);

      // Blackened ash crop furrow field (160m x 120m)
      const field = new THREE.Mesh(new THREE.BoxGeometry(160, 0.22, 120), matAshSoil);
      field.position.set(0, 0.11, 0); fg.add(field);
      for (let r = -5; r <= 5; r++) {
        const fur = new THREE.Mesh(new THREE.BoxGeometry(150, 0.45, 2.2), matCharred);
        fur.position.set(0, 0.25, r * 10); fg.add(fur);
      }
      // Scorched timber barn skeleton (collidable!)
      const barn = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 16), matWoodDead);
      barn.position.set(-55, 5.5, -45); fg.add(barn);
      const bRoof = new THREE.Mesh(new THREE.ConeGeometry(18, 6.5, 4), matRust);
      bRoof.position.set(-55, 13.5, -45); bRoof.rotation.y = Math.PI / 4; fg.add(bRoof);
      addBoxCollider(fm.cx - 55, fm.cz - 45, 13.5, 8.5, fy - 2, fy + 16, "Dead Barn Skeleton");

      // 3 Corrugated Rusted Grain Silos (1 snapped/tilted, all collidable!)
      for (let s = 0; s < 3; s++) {
        const sx = 45 + s * 18, sz = -44;
        const sh = s === 2 ? 12 : 20;
        const silo = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.4, sh, 10), matRust);
        silo.position.set(sx, sh * 0.5, sz);
        if (s === 2) silo.rotation.z = 0.28;
        fg.add(silo);
        addBoxCollider(fm.cx + sx, fm.cz + sz, 6.6, 6.6, fy - 2, fy + sh + 2, "Rusted Grain Silo");
      }
      // Rusted abandoned combine harvester
      const harv = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 8.2), matRust);
      harv.position.set(12, 1.8, 34); harv.rotation.y = 0.4; fg.add(harv);
      addBoxCollider(fm.cx + 12, fm.cz + 34, 3.0, 4.5, fy - 1, fy + 4, "Rusted Harvester");

      farmGrp.add(fg);
    }
  }
  return farmGrp;
};
