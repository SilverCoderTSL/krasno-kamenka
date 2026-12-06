// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _buildTropikaBridgeRuins() {
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    const islMain = KK.ISLANDS && KK.ISLANDS[0];
    const islTrop = KK.ISLANDS && KK.ISLANDS[1];
    if (!islMain || !islTrop) return;

    // Ray-march from Mainland center -> Tropika center to snap BOTH bridgeheads to exact dry shorelines!
    const dx = islTrop.cx - islMain.cx, dz = islTrop.cz - islMain.cz;
    const dist = Math.hypot(dx, dz) || 1;
    const ux = dx / dist, uz = dz / dist;

    let mainEnd = null, tropEnd = null;
    for (let d = 28000; d < 54000; d += 120) {
      const x = islMain.cx + ux * d, z = islMain.cz + uz * d;
      const h = this._computeNaturalGroundHeight(x, z);
      if (h > seaL + 2.0) mainEnd = { x, z, y: h };
      else if (mainEnd) break;
    }
    for (let d = dist - 6000; d > 48000; d -= 120) {
      const x = islMain.cx + ux * d, z = islMain.cz + uz * d;
      const h = this._computeNaturalGroundHeight(x, z);
      if (h > seaL + 2.0) tropEnd = { x, z, y: h };
      else if (tropEnd) break;
    }
    if (!mainEnd || !tropEnd) return;
    this.tropikaBridgeRuins = { mainEnd, tropEnd, midX: (mainEnd.x + tropEnd.x) * 0.5, midZ: (mainEnd.z + tropEnd.z) * 0.5 };
    if (KK.LORE_SITES && KK.LORE_SITES.tropikaBridgeRuins) {
      Object.assign(KK.LORE_SITES.tropikaBridgeRuins, {
        mainX: mainEnd.x, mainZ: mainEnd.z, tropX: tropEnd.x, tropZ: tropEnd.z
      });
    }

    const matConc  = new THREE.MeshStandardMaterial({ color: 0x7b8085, roughness: 0.92 });
    const matRust  = new THREE.MeshStandardMaterial({ color: 0x6e3b23, roughness: 0.90, metalness: 0.45 });
    const matCrane = new THREE.MeshStandardMaterial({ color: 0xc28a1d, roughness: 0.65, metalness: 0.30 });
    const matDeck  = new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.92 });

    const buildCausewayStub = (pt, dirX, dirZ, withCrane, sideLabel) => {
      const yaw = Math.atan2(dirX, dirZ);
      const grp = new THREE.Group();
      grp.position.set(pt.x, seaL + 11.5, pt.z);
      grp.rotation.y = yaw;

      // 8 Concrete piers marching 640m out into the turquoise sea!
      for (let i = 0; i < 8; i++) {
        const pz = i * 80;
        const pierH = 22.0;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(11.0, pierH, 4.2), matConc);
        pier.position.set(0, -pierH * 0.5, pz); grp.add(pier);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(16.5, 2.2, 5.2), matConc);
        cap.position.set(0, -0.8, pz); grp.add(cap);
        // Protruding rusty rebar spikes on unfinished outer piers!
        if (i >= 4) {
          for (const rx of [-5, -2, 2, 5]) {
            const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.5, 5), matRust);
            rb.position.set(rx, 2.2, pz); rb.rotation.z = (rx * 0.04); grp.add(rb);
          }
        }
      }
      // 3 Intact deck spans (0..240m) + 1 snapped tilted collapsing steel truss span (240..315m)!
      for (let s = 0; s < 3; s++) {
        const span = new THREE.Mesh(new THREE.BoxGeometry(16.0, 1.8, 79.5), matDeck);
        span.position.set(0, 0.9, 40 + s * 80); grp.add(span);
        for (const gx of [-7.6, 7.6]) {
          const truss = new THREE.Mesh(new THREE.BoxGeometry(0.8, 5.2, 79.0), matRust);
          truss.position.set(gx, 4.2, 40 + s * 80); grp.add(truss);
        }
      }
      // Snapped tilting deck slab plunging toward the sea!
      const broken = new THREE.Mesh(new THREE.BoxGeometry(15.6, 1.7, 68.0), matDeck);
      broken.position.set(0, -5.2, 272); broken.rotation.x = 0.24; grp.add(broken);
      for (const rx of [-6.2, -2.5, 2.5, 6.2]) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 14.0), matRust);
        bar.position.set(rx, -11.5, 308); bar.rotation.x = 0.35; grp.add(bar);
      }

      // Abandoned Construction Tower Crane + Fisherman / Coastal Sentry Shacks on "The Broken Spine"!
      if (withCrane) {
        const mast = new THREE.Mesh(new THREE.BoxGeometry(2.8, 42, 2.8), matCrane);
        mast.position.set(11.5, 16, 42); grp.add(mast);
        const boom = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 48), matCrane);
        boom.position.set(11.5, 36.5, 58); boom.rotation.y = -0.35; grp.add(boom);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 4.0), matRust);
        cab.position.set(11.5, 34.0, 42); grp.add(cab);

        // Local fishermen & coastal sentries built wooden shacks, floodlights & a lookout post right on the dead-end deck!
        const matShack = new THREE.MeshStandardMaterial({ color: 0x735234, roughness: 0.94 });
        const matTarp  = new THREE.MeshStandardMaterial({ color: 0x1e6091, roughness: 0.85 });
        const matGlow  = new THREE.MeshBasicMaterial({ color: 0xffe49c });
        const sh1 = new THREE.Mesh(new THREE.BoxGeometry(5.5, 3.2, 6.4), matShack);
        sh1.position.set(-4.2, 3.4, 212); grp.add(sh1);
        const rf1 = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 7.2), matTarp);
        rf1.position.set(-4.2, 5.2, 212); rf1.rotation.z = 0.08; grp.add(rf1);
        const sh2 = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 5.2), matShack);
        sh2.position.set(4.6, 3.2, 196); grp.add(sh2);
        // Sentry lookout tower + floodlight at the very edge of the snapped deck!
        const lkPost = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.5, 3.4), matShack);
        lkPost.position.set(3.8, 5.5, 226); grp.add(lkPost);
        const lkLamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.65, 0.65), matGlow);
        lkLamp.position.set(3.8, 9.6, 227.8); grp.add(lkLamp);
      }

      // Weathered Directive-140 Halted Construction Billboard on the shoreline approach!
      const groundRelY = (pt.y - (seaL + 11.5));
      for (const px of [-6.5, 6.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.5, 6), matRust);
        post.position.set(px, groundRelY + 3.75, -18); grp.add(post);
      }
      const sign = this._makeLoreSignMesh(16.0, 7.2, "#1c1814", "#f59e0b",
        "THE BROKEN SPINE — " + sideLabel,
        "PROJECT TIMUR SUSPENDED",
        "DIRECTIVE 140 // WHITE FLASH EMERGENCY HALT");
      sign.position.set(0, groundRelY + 6.4, -18);
      sign.rotation.y = Math.PI;
      grp.add(sign);

      this.rootGroup.add(grp);
    };

    buildCausewayStub(mainEnd, ux, uz, false, "MAINLAND SE");
    buildCausewayStub(tropEnd, -ux, -uz, true, "OSTROV TROPIKA NW");
  }
});
