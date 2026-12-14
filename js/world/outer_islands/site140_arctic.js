// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildSite140SmugglerDock() {
    const cfg = KK.LORE_SITES && KK.LORE_SITES.site140SmugglerDock;
    if (!cfg) return;
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const isl5 = KK.ISLANDS && KK.ISLANDS[5];
    if (!isl5) return;

    // Snap cleanly with fine 16m steps right to Site-140's outer SW waterline so the jetty NEVER buries under cliffs!
    const ang = cfg.dirAng || 3.55;
    const ux = Math.cos(ang), uz = Math.sin(ang);
    let sx = cfg.x, sz = cfg.z;
    for (let r = 2200; r < 5400; r += 16) {
      const tx = isl5.cx + ux * r, tz = isl5.cz + uz * r;
      const h = this._computeNaturalGroundHeight(tx, tz);
      if (h > seaL + 0.4) { sx = tx; sz = tz; }
      else break;
    }
    // Step slightly seaward onto the exact waterline + flatten the coastal approach apron to seaL + 2.0!
    sx += ux * 10; sz += uz * 10;
    cfg.x = sx; cfg.z = sz;
    this.registerStructureFlattenZone(sx - ux * 18, sz - uz * 18, 34, 95, seaL + 2.0);
    this._rebuildFlattenGrid();

    const grp = new THREE.Group();
    grp.position.set(sx, seaL + 2.0, sz);
    grp.rotation.y = Math.atan2(ux, uz);

    const matRust  = new THREE.MeshStandardMaterial({ color: 0x4f3224, roughness: 0.94, metalness: 0.4 });
    const matWood  = new THREE.MeshStandardMaterial({ color: 0x4a3b2c, roughness: 0.96 });
    const matCrate = new THREE.MeshStandardMaterial({ color: 0x3b4d36, roughness: 0.85 });
    const matDrum  = new THREE.MeshStandardMaterial({ color: 0x9eff2a, emissive: 0x4d7c0f, emissiveIntensity: 0.75, roughness: 0.45 });
    const matRedL  = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.85, 32), matWood);
    deck.position.set(0, 0, 12); grp.add(deck);
    for (const px of [-5, 5]) {
      for (const pz of [-2, 10, 24]) {
        const pile = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 9, 6), matRust);
        pile.position.set(px, -4.5, pz); grp.add(pile);
      }
    }
    // Contraband Arctic alloy crates + glowing isotope barrels
    for (let c = 0; c < 4; c++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.8, 2.4), matCrate);
      cr.position.set(-3.2 + (c % 2) * 2.8, 1.35, 3 + Math.floor(c / 2) * 3.2); grp.add(cr);
    }
    for (let d = 0; d < 3; d++) {
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 8), matDrum);
      dr.position.set(3.4, 1.15, 6 + d * 1.6); grp.add(dr);
    }
    // Tall rusted pole with flickering crimson smuggler beacon!
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 11.5, 6), matRust);
    pole.position.set(4.5, 5.8, 24); grp.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), matRedL);
    lamp.position.set(4.5, 11.8, 24); grp.add(lamp);
    this.site140SmugglerLamp = lamp;

    const sign = this._makeLoreSignMesh(10.5, 4.8, "#180a0a", "#ff3b30",
      "FROZEN SYNDICATE SMUGGLER CORRIDOR",
      "SITE-140 DROP JETTY",
      "SEVERNYY ALLOYS -> CORAL CAY • GEIGER ON");
    sign.position.set(0, 4.8, -4); grp.add(sign);
    this.rootGroup.add(grp);
  },

  _buildIslandSetpieces() {
    if (KK.TROPIKA_VOLCANOES) {
      for (const v of KK.TROPIKA_VOLCANOES) {
        const vy = this._computeNaturalGroundHeight(v.x, v.z);
        if (v.active) {
          const lava = new THREE.Mesh(new THREE.CircleGeometry(340, 20), new THREE.MeshBasicMaterial({ color: 0xff4d00 }));
          lava.rotation.x = -Math.PI / 2; lava.position.set(v.x, vy + 18, v.z);
          this.rootGroup.add(lava);
          const matPlumeT = new THREE.MeshBasicMaterial({ color: 0x45414d, transparent: true, opacity: 0.36, depthWrite: false });
          for (let sp = 0; sp < 6; sp++) {
            const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(65 + sp * 38, 1), matPlumeT);
            puff.position.set(v.x + sp * 45, vy + 75 + sp * 95, v.z + sp * 22);
            puff.scale.set(1.3, 0.72, 1.2);
            this.rootGroup.add(puff);
          }
        } else {
          const lake = new THREE.Mesh(
            new THREE.CircleGeometry(v.lakeRad * 0.88, 24),
            new THREE.MeshStandardMaterial({ color: 0x18a4b8, emissive: 0x083842, roughness: 0.16, transparent: true, opacity: 0.86 })
          );
          lake.rotation.x = -Math.PI / 2; lake.position.set(v.x, vy + 24, v.z);
          this.rootGroup.add(lake);
        }
      }
    }

    const polX = -65200, polZ = -67200;
    const matHulk = new THREE.MeshStandardMaterial({ color: 0x5c4234, roughness: 0.92, metalness: 0.4 });
    const matWall = new THREE.MeshStandardMaterial({ color: 0x868c92, roughness: 0.9 });
    for (let k = 0; k < 6; k++) {
      const tx = polX + 180 + k * 55, tz = polZ - 140 + (k % 2) * 75;
      const ty = this.getBaseHeight(tx, tz);
      const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.5, 6.8), matHulk);
      hull.position.set(tx, ty + 0.8, tz); hull.rotation.y = k * 0.4; this.rootGroup.add(hull);
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.9, 10), matHulk);
      tur.position.set(tx, ty + 1.9, tz); this.rootGroup.add(tur);
      this.buildingColliders.push({ minX: tx - 2.6, maxX: tx + 2.6, minZ: tz - 3.6, maxZ: tz + 3.6, yMin: ty - 1, yMax: ty + 3.5, label: "Target Tank Hulk" });
    }
    const blastW = new THREE.Mesh(new THREE.BoxGeometry(36, 5.5, 2.8), matWall);
    const bwy = this.getBaseHeight(polX + 110, polZ - 60);
    blastW.position.set(polX + 110, bwy + 2.75, polZ - 60); this.rootGroup.add(blastW);
    this.buildingColliders.push({ minX: polX + 92, maxX: polX + 128, minZ: polZ - 62, maxZ: polZ - 58, yMin: bwy - 1, yMax: bwy + 6, label: "Blast Wall" });

    // Soft-feathered curved Aurora Borealis curtain over Severnyy (night-only, zero hard edges, fog-free!)
    const aurCv = document.createElement("canvas");
    aurCv.width = 512; aurCv.height = 128;
    const actx = aurCv.getContext("2d");
    actx.clearRect(0, 0, 512, 128);
    for (let i = 0; i < 42; i++) {
      const x = (i / 41) * 512;
      const edgeFade = Math.sin((i / 41) * Math.PI);
      const streakA = (0.12 + 0.28 * Math.abs(Math.sin(i * 1.7 + 0.5))) * edgeFade * edgeFade;
      const grad = actx.createLinearGradient(0, 128, 0, 0);
      grad.addColorStop(0.0, "rgba(45, 224, 139, 0)");
      grad.addColorStop(0.28, `rgba(45, 224, 139, ${streakA.toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(56, 189, 248, ${(streakA * 0.72).toFixed(3)})`);
      grad.addColorStop(0.86, `rgba(139, 92, 246, ${(streakA * 0.38).toFixed(3)})`);
      grad.addColorStop(1.0, "rgba(139, 92, 246, 0)");
      actx.fillStyle = grad;
      actx.fillRect(x - 10, 0, 20, 128);
    }
    const aurTex = new THREE.CanvasTexture(aurCv);
    const aurGeo = new THREE.PlaneGeometry(11000, 950, 24, 1);
    const aPos = aurGeo.attributes.position;
    for (let vi = 0; vi < aPos.count; vi++) {
      const vx = aPos.getX(vi);
      const u = vx / 5500; // -1..1
      aPos.setZ(vi, Math.sin(u * Math.PI * 1.6) * 850 + u * u * 1200);
    }
    aurGeo.computeVertexNormals();
    const aurMat = new THREE.MeshBasicMaterial({
      map: aurTex, transparent: true, opacity: 0.0,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    const aurora = new THREE.Mesh(aurGeo, aurMat);
    aurora.position.set(-65000, 980, -76500);
    aurora.rotation.y = 0.22;
    aurora.visible = false;
    this.rootGroup.add(aurora);
    this.arcticAurora = aurora;

    const rx = 68000, rz = -68000;
    const ry = this.getBaseHeight(rx, rz);
    const sGrp = new THREE.Group();
    sGrp.position.set(rx + 65, ry, rz - 48);
    const matSarc = new THREE.MeshStandardMaterial({ color: 0x4c524b, roughness: 0.94 });
    const matRadGlow = new THREE.MeshBasicMaterial({ color: 0x9eff2a, transparent: true, opacity: 0.78 });

    const vault = new THREE.Mesh(new THREE.BoxGeometry(46, 24, 38), matSarc);
    vault.position.set(0, 12, 0); vault.castShadow = true; sGrp.add(vault);
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 48, 12), matSarc);
    stack.position.set(10, 24, -6); sGrp.add(stack);
    const coreGlow = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 4), matRadGlow);
    coreGlow.position.set(0, 8, 19.2); sGrp.add(coreGlow);

    const heliPad = new THREE.Mesh(new THREE.CylinderGeometry(16, 16, 0.5, 18), matWall);
    heliPad.position.set(-42, 0.25, 16); sGrp.add(heliPad);
    this.rootGroup.add(sGrp);

    this.buildingColliders.push({
      minX: rx + 65 - 23.5, maxX: rx + 65 + 23.5,
      minZ: rz - 48 - 19.5, maxZ: rz - 48 + 19.5,
      yMin: ry - 2, yMax: ry + 26, label: "Site-140 Reactor Sarcophagus"
    });

    // 4. v15.1.1 OUTER-RING ISLAND LANDMARKS & COASTAL LIFE!
    const matTurbine = new THREE.MeshStandardMaterial({ color: 0xf0f4f8, roughness: 0.42 });
    const matShackW  = new THREE.MeshStandardMaterial({ color: 0x7d5838, roughness: 0.92 });
    const matShackR  = new THREE.MeshStandardMaterial({ color: 0xb53c28, roughness: 0.72 });
    const matPylon   = new THREE.MeshStandardMaterial({ color: 0xd9a016, roughness: 0.65 });

    // Zolotoy Savanna: 10 Modern Wind Turbines along the outer savanna mesas & highways!
    for (let w = 0; w < 10; w++) {
      const a = (w / 10) * Math.PI * 2 + 0.3;
      const wx = -68000 + Math.cos(a) * 11800, wz = 61000 + Math.sin(a) * 10200;
      const wy = this.getBaseHeight(wx, wz);
      if (wy < (KK.SEA_LEVEL || -32) + 3) continue;
      const tGrp = new THREE.Group(); tGrp.position.set(wx, wy, wz);
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 28, 8), matTurbine);
      tower.position.y = 14; tGrp.add(tower);
      const rotor = new THREE.Group(); rotor.position.set(0, 28, 1.1);
      for (let b = 0; b < 3; b++) {
        const bl = new THREE.Mesh(new THREE.BoxGeometry(0.55, 11.5, 0.16), matTurbine);
        bl.position.y = 5.5;
        const arm = new THREE.Group(); arm.rotation.z = (b / 3) * Math.PI * 2; arm.add(bl);
        rotor.add(arm);
      }
      tGrp.add(rotor);
      this.settlementAnims.push({ type: "turbine", mesh: rotor, speed: 1.4 + (w % 3) * 0.35 });
      this.rootGroup.add(tGrp);
    }

    // Ostrov Tropika: 10 Coastal Fishing Shacks & Highland Warungs scattered around outer ring!
    for (let f = 0; f < 10; f++) {
      const a = (f / 10) * Math.PI * 2 + 0.15;
      const fx = 69000 + Math.cos(a) * 10800, fz = 62000 + Math.sin(a) * 9400;
      const fy = this.getBaseHeight(fx, fz);
      if (fy < (KK.SEA_LEVEL || -32) + 2) continue;
      const sh = new THREE.Mesh(new THREE.BoxGeometry(6.5, 3.2, 5.2), matShackW);
      sh.position.set(fx, fy + 1.6, fz); sh.rotation.y = a; this.rootGroup.add(sh);
      const rf = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.0, 4), matShackR);
      rf.position.set(fx, fy + 4.1, fz); rf.rotation.y = a + Math.PI * 0.25; this.rootGroup.add(rf);
      this.buildingColliders.push({ minX: fx - 3.6, maxX: fx + 3.6, minZ: fz - 3.6, maxZ: fz + 3.6, yMin: fy - 1, yMax: fy + 5, label: "Coastal Warung" });
    }

    // Severnyy Arctic: 8 Polar Radar Watchtowers around the outer ice shelf!
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.4;
      const ax = -65000 + Math.cos(a) * 11200, az = -67000 + Math.sin(a) * 10100;
      const ay = this.getBaseHeight(ax, az);
      if (ay < (KK.SEA_LEVEL || -32) + 2) continue;
      const twr = new THREE.Mesh(new THREE.BoxGeometry(4.2, 11.5, 4.2), matWall);
      twr.position.set(ax, ay + 5.75, az); this.rootGroup.add(twr);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), matTurbine);
      cap.position.set(ax, ay + 12.6, az); this.rootGroup.add(cap);
      this.buildingColliders.push({ minX: ax - 2.3, maxX: ax + 2.3, minZ: az - 2.3, maxZ: az + 2.3, yMin: ay - 1, yMax: ay + 14, label: "Arctic Watchtower" });
    }

    // Site-140: 6 Yellow Radiation Warning Pylons ringing the exclusion coast!
    for (let p = 0; p < 6; p++) {
      const a = (p / 6) * Math.PI * 2;
      const px = 68000 + Math.cos(a) * 2600, pz = -68000 + Math.sin(a) * 2400;
      const py = this.getBaseHeight(px, pz);
      if (py < (KK.SEA_LEVEL || -32) + 1) continue;
      const pyl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.5, 1.4), matPylon);
      pyl.position.set(px, py + 3.75, pz); this.rootGroup.add(pyl);
    }
  }
});
