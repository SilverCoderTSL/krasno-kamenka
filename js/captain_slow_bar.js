// ============================================================================
// js/captain_slow_bar.js (v30.7) — Captain Slow's Pub ("The Slow & Steady Arms")
// Deliver Beer Kegs to Captain Slow & Steal His Beloved GD Niws Sandera!
// Enhanced: Detailed Tudor Pub + AABB Collisions + Articulated James May Avatar
// ============================================================================
window.KK = window.KK || {};

KK.CaptainSlowBar = class CaptainSlowBar {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cfg = KK.CAPTAIN_SLOW_BAR;
    this.sanderoStolen = false;
    this.jamesAngryTimer = 0;
    this.molotovCd = 0;
    this.molotovs = [];
    this.firePools = [];
    this.fuelFireFuse = 0;
    this.colliders = [];
    this._hitCooldown = 0;

    this.captainSlow = {
      gx: this.cfg.pubX + 2.5,
      gy: 10,
      gz: this.cfg.pubZ + 9.2,
      yaw: 0.2,
      mesh: null,
      rig: null
    };

    this.beerQuips = [
      "Oh, splendid! Proper ale at last. Have a drink — well, actually, you're driving, so take the cash instead.",
      "Good news! The beer delivery has arrived! Wait... did you see my GD Niws Sandera outside?",
      "Marvellous logistics, comrade. Smooth, methodical, and at a sensible speed. Here's your pub tab payout!",
      "Hello. Thank you for the kegs. Fat Ape tried to bring me cider in his Lamborghini and flattened my hedge."
    ];

    this._buildPubStructures();
    this._buildJamesMesh();
    this._buildParkedSandero();
  }

  _createPubSignTexture() {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 140;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#1c2b22";
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = "#d4a838";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 128);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 34px serif";
    ctx.textAlign = "center";
    ctx.fillText("THE SLOW & STEADY ARMS", 256, 50);
    ctx.fillStyle = "#e8f0f5";
    ctx.font = "bold 20px monospace";
    ctx.fillText("CAPTAIN SLOW'S PUB • BEER DELIVERIES", 256, 90);
    ctx.fillStyle = "#8ecae6";
    ctx.font = "bold 17px monospace";
    ctx.fillText("PARKING RESERVED FOR GD NIWS SANDERA", 256, 120);
    return new THREE.CanvasTexture(cv);
  }

  _createJamesStripedShirtTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#6b2c6b";
    ctx.fillRect(0, 0, 256, 256);
    // Iconic horizontal purple & dusty-pink rugby stripes
    ctx.fillStyle = "#d98aa0";
    for (let y = 18; y < 256; y += 44) {
      ctx.fillRect(0, y, 256, 18);
    }
    // Subtle dark knit seam accents
    ctx.fillStyle = "rgba(25, 10, 25, 0.22)";
    for (let y = 16; y < 256; y += 44) {
      ctx.fillRect(0, y, 256, 2);
      ctx.fillRect(0, y + 20, 256, 2);
    }
    // Front collar placket at u = 0.5 (faces +Z when cylinder rotated PI)
    ctx.fillStyle = "#4d1d4d";
    ctx.fillRect(118, 0, 20, 58);
    ctx.fillStyle = "#e5dcc5";
    ctx.beginPath();
    ctx.arc(128, 22, 3.5, 0, Math.PI * 2);
    ctx.arc(128, 42, 3.5, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  _createJamesFaceTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    // Warm skin base
    ctx.fillStyle = "#e6bc9a";
    ctx.fillRect(0, 0, 256, 256);
    // Subtle cheek warmth
    ctx.fillStyle = "rgba(212, 128, 112, 0.20)";
    ctx.beginPath();
    ctx.arc(72, 152, 24, 0, Math.PI * 2);
    ctx.arc(184, 152, 24, 0, Math.PI * 2);
    ctx.fill();
    // Expressive grey-brown eyebrows
    ctx.strokeStyle = "#6c6763";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(56, 92); ctx.quadraticCurveTo(82, 84, 106, 94);
    ctx.moveTo(150, 94); ctx.quadraticCurveTo(174, 84, 200, 92);
    ctx.stroke();
    // Eyes
    ctx.fillStyle = "#f7f7f7";
    ctx.beginPath();
    ctx.ellipse(82, 118, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(174, 118, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3c5468";
    ctx.beginPath();
    ctx.arc(82, 118, 7.5, 0, Math.PI * 2);
    ctx.arc(174, 118, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14181d";
    ctx.beginPath();
    ctx.arc(82, 118, 4, 0, Math.PI * 2);
    ctx.arc(174, 118, 4, 0, Math.PI * 2);
    ctx.fill();
    // Nose bridge & shadow
    ctx.strokeStyle = "#b98967";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 112); ctx.lineTo(124, 150); ctx.lineTo(135, 152);
    ctx.stroke();
    // Classic deadpan "Hello." smirk
    ctx.strokeStyle = "#7c4b3a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(96, 186);
    ctx.quadraticCurveTo(128, 198, 162, 183);
    ctx.stroke();
    return new THREE.CanvasTexture(cv);
  }

  _addCollider(gx, gz, halfW, halfD, height, label = "pub") {
    this.colliders.push({
      minX: gx - halfW,
      maxX: gx + halfW,
      minZ: gz - halfD,
      maxZ: gz + halfD,
      height,
      label
    });
  }

  _buildPubStructures() {
    const baseH = this.cfg._baseH !== undefined ? this.cfg._baseH : this.world.getBaseHeight(this.cfg.x, this.cfg.z);
    this.cfg._baseH = baseH;
    this.colliders.length = 0;

    const grp = new THREE.Group();
    grp.position.set(this.cfg.x, baseH, this.cfg.z);

    const matStone   = new THREE.MeshStandardMaterial({ color: 0x565a5e, roughness: 0.95 });
    const matBrick   = new THREE.MeshStandardMaterial({ color: 0x7a3d2e, roughness: 0.90 });
    const matTimber  = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.92 });
    const matOak     = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.86 });
    const matPlaster = new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.92 });
    const matRoof    = new THREE.MeshStandardMaterial({ color: 0x2a3138, roughness: 0.82 });
    const matPot     = new THREE.MeshStandardMaterial({ color: 0x9e4b31, roughness: 0.85 });
    const matIron    = new THREE.MeshStandardMaterial({ color: 0x1e2226, roughness: 0.55, metalness: 0.65 });
    const matBrass   = new THREE.MeshStandardMaterial({ color: 0xd4a838, roughness: 0.32, metalness: 0.80 });
    const matWin     = new THREE.MeshStandardMaterial({ color: 0xffd27d, emissive: 0xffa62b, emissiveIntensity: 0.95 });
    const matKeg     = new THREE.MeshStandardMaterial({ color: 0xb87e28, roughness: 0.72, metalness: 0.18 });
    const matPad     = new THREE.MeshStandardMaterial({ color: 0x4b5158, roughness: 0.88 });
    const matStripe  = new THREE.MeshStandardMaterial({ color: 0xd49b24, emissive: 0x4a3406, roughness: 0.65 });

    const px = this.cfg.pubX - this.cfg.x;
    const pz = this.cfg.pubZ - this.cfg.z;

    // 1. Stone Foundation Plinth (extends -1.2m below baseH to prevent slope floating)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(18.6, 1.8, 12.6), matStone);
    plinth.position.set(px, -0.3, pz);
    plinth.receiveShadow = true;
    grp.add(plinth);

    // 2. Ground Floor (Brick) & Overhanging Tudor Upper Floor (Plaster)
    const lower = new THREE.Mesh(new THREE.BoxGeometry(18, 4.2, 12), matBrick);
    lower.position.set(px, 2.1, pz);
    lower.castShadow = true;
    lower.receiveShadow = true;
    grp.add(lower);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(18.8, 3.6, 12.8), matPlaster);
    upper.position.set(px, 6.0, pz);
    upper.castShadow = true;
    upper.receiveShadow = true;
    grp.add(upper);

    // Horizontal Tudor wall-plate & jetty beams around all 4 sides
    for (const by of [4.25, 7.72]) {
      const hFrontBack = new THREE.BoxGeometry(19.05, 0.28, 0.24);
      for (const sz of [-6.42, 6.42]) {
        const b = new THREE.Mesh(hFrontBack, matTimber);
        b.position.set(px, by, pz + sz);
        grp.add(b);
      }
      const hSide = new THREE.BoxGeometry(0.24, 0.28, 13.05);
      for (const sx of [-9.42, 9.42]) {
        const b = new THREE.Mesh(hSide, matTimber);
        b.position.set(px + sx, by, pz);
        grp.add(b);
      }
    }

    // Vertical Tudor timber studs on Front & Back
    const vPostGeo = new THREE.BoxGeometry(0.30, 3.6, 0.22);
    for (let bx = -9.2; bx <= 9.21; bx += 3.06) {
      for (const sz of [-6.42, 6.42]) {
        const bm = new THREE.Mesh(vPostGeo, matTimber);
        bm.position.set(px + bx, 6.0, pz + sz);
        grp.add(bm);
      }
    }
    // Vertical Tudor timber studs on Left & Right sides
    const vSideGeo = new THREE.BoxGeometry(0.22, 3.6, 0.30);
    for (let bz = -6.2; bz <= 6.21; bz += 3.1) {
      for (const sx of [-9.42, 9.42]) {
        const bm = new THREE.Mesh(vSideGeo, matTimber);
        bm.position.set(px + sx, 6.0, pz + bz);
        grp.add(bm);
      }
    }
    // Diagonal Tudor corner braces on front facade
    const braceGeo = new THREE.BoxGeometry(0.22, 2.4, 0.20);
    for (const [bx, rot] of [[-7.7, -0.68], [7.7, 0.68]]) {
      const br = new THREE.Mesh(braceGeo, matTimber);
      br.position.set(px + bx, 6.1, pz + 6.43);
      br.rotation.z = rot;
      grp.add(br);
    }

    // 3. Pitched Slate Roof + Ridge Beam + Brick Chimney Stack
    const roof = new THREE.Mesh(new THREE.ConeGeometry(14.5, 4.6, 4), matRoof);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.16, 1, 0.80);
    roof.position.set(px, 10.05, pz);
    roof.castShadow = true;
    grp.add(roof);

    const ridge = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.34, 0.40), matTimber);
    ridge.position.set(px, 12.22, pz);
    grp.add(ridge);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(1.6, 5.0, 1.6), matBrick);
    chimney.position.set(px - 5.6, 10.6, pz - 2.6);
    chimney.castShadow = true;
    grp.add(chimney);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 1.9), matStone);
    chimCap.position.set(px - 5.6, 13.15, pz - 2.6);
    grp.add(chimCap);
    for (const cx of [-0.36, 0.36]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.68, 8), matPot);
      pot.position.set(px - 5.6 + cx, 13.55, pz - 2.6);
      grp.add(pot);
    }

    // 4. Mullioned Windows Helper (Front & Side walls)
    const addWindow = (wx, wy, wz, w, h, rotY = 0) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, h + 0.24, 0.16), matTimber);
      wg.add(frame);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.20), matWin);
      wg.add(glass);
      const mullV = new THREE.Mesh(new THREE.BoxGeometry(0.10, h, 0.23), matTimber);
      wg.add(mullV);
      const mullH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.10, 0.23), matTimber);
      wg.add(mullH);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(w + 0.38, 0.14, 0.34), matStone);
      sill.position.set(0, -h * 0.5 - 0.12, 0.08);
      wg.add(sill);
      grp.add(wg);
    };

    for (const wx of [-5.6, 5.6]) {
      addWindow(px + wx, 2.35, pz + 6.04, 2.4, 1.75, 0);
      addWindow(px + wx, 6.00, pz + 6.42, 2.1, 1.55, 0);
    }
    for (const sx of [-1, 1]) {
      addWindow(px + sx * 9.04, 2.35, pz - 2.2, 2.0, 1.6, sx * Math.PI * 0.5);
      addWindow(px + sx * 9.04, 2.35, pz + 2.4, 2.0, 1.6, sx * Math.PI * 0.5);
      addWindow(px + sx * 9.42, 6.00, pz, 2.0, 1.5, sx * Math.PI * 0.5);
    }

    // 5. Recessed Front Porch, Panelled Oak Door & Emissive Lanterns (No PointLights!)
    const porchStep = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 2.2), matStone);
    porchStep.position.set(px, 0.14, pz + 7.0);
    porchStep.receiveShadow = true;
    grp.add(porchStep);

    for (const sx of [-1.55, 1.55]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 0.24), matTimber);
      post.position.set(px + sx, 1.85, pz + 7.75);
      post.castShadow = true;
      grp.add(post);
      // Warm emissive coach lantern on each porch post
      const lFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 0.26), matIron);
      lFrame.position.set(px + sx, 2.85, pz + 7.98);
      grp.add(lFrame);
      const lGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.26, 0.18), matWin);
      lGlow.position.set(px + sx, 2.85, pz + 7.98);
      grp.add(lGlow);
    }
    const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 2.5), matRoof);
    porchRoof.position.set(px, 3.65, pz + 7.0);
    porchRoof.rotation.x = 0.20;
    porchRoof.castShadow = true;
    grp.add(porchRoof);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.35, 0.22), matTimber);
    doorFrame.position.set(px, 1.68, pz + 6.02);
    grp.add(doorFrame);
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.1, 0.26), matOak);
    door.position.set(px, 1.60, pz + 6.05);
    grp.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.10), matBrass);
    handle.position.set(px + 0.72, 1.50, pz + 6.22);
    grp.add(handle);

    // 6. Main Pub Sign + Wrought-Iron Brackets
    const signMat = new THREE.MeshBasicMaterial({ map: this._createPubSignTexture() });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 2.5, 0.24),
      [matTimber, matTimber, matTimber, matTimber, signMat, signMat]
    );
    sign.position.set(px, 4.75, pz + 6.56);
    grp.add(sign);

    // v25.5 PERF: Removed permanent PointLight from static pub (saves 1 PointLight loop in every scene shader!)
    this.porchLight = null;

    // 7. Detailed Outdoor Picnic Tables (Top + Twin Benches + A-Frame Legs)
    const buildPicnicTable = (tx, tz) => {
      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.15), matOak);
      top.position.y = 0.86;
      top.castShadow = true;
      top.receiveShadow = true;
      tg.add(top);
      for (const bz of [-0.95, 0.95]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.10, 0.42), matOak);
        bench.position.set(0, 0.46, bz);
        bench.castShadow = true;
        tg.add(bench);
      }
      for (const lx of [-1.15, 1.15]) {
        for (const sgn of [-1, 1]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.96, 0.14), matTimber);
          leg.position.set(lx, 0.44, sgn * 0.45);
          leg.rotation.x = sgn * 0.42;
          tg.add(leg);
        }
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 2.0), matTimber);
        bar.position.set(lx, 0.40, 0);
        tg.add(bar);
      }
      grp.add(tg);
    };

    for (const tx of [-12, 12]) {
      buildPicnicTable(px + tx, pz + 11.0);
      this._addCollider(this.cfg.pubX + tx, this.cfg.pubZ + 11.0, 1.75, 1.25, 1.0, "picnic_table");
    }

    // 8. Beer Delivery Dock, Pallet & Iron-Hooped Kegs
    const dx = this.cfg.dockX - this.cfg.x;
    const dz = this.cfg.dockZ - this.cfg.z;
    const dockPad = new THREE.Mesh(new THREE.BoxGeometry(11, 0.16, 10), matPad);
    dockPad.position.set(dx, 0.08, dz);
    dockPad.receiveShadow = true;
    grp.add(dockPad);
    for (const ez of [-4.85, 4.85]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(11.04, 0.18, 0.30), matStripe);
      strip.position.set(dx, 0.09, dz + ez);
      grp.add(strip);
    }

    const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 5.8), matTimber);
    pallet.position.set(dx + 5.8, 0.07, dz - 0.4);
    grp.add(pallet);

    const kegGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.92, 10);
    const hoopGeo = new THREE.CylinderGeometry(0.435, 0.435, 0.06, 10);
    for (let k = 0; k < 4; k++) {
      const kz = dz - 2.5 + k * 1.4;
      const keg = new THREE.Mesh(kegGeo, matKeg);
      keg.position.set(dx + 5.8, 0.60, kz);
      keg.castShadow = true;
      grp.add(keg);
      for (const hy of [0.34, 0.86]) {
        const hoop = new THREE.Mesh(hoopGeo, matIron);
        hoop.position.set(dx + 5.8, hy, kz);
        grp.add(hoop);
      }
    }
    this._addCollider(this.cfg.dockX + 5.8, this.cfg.dockZ - 0.4, 0.85, 2.95, 1.1, "keg_stack");

    const bcn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.20, 0.20, 26, 8),
      new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.36 })
    );
    bcn.position.set(dx, 13, dz);
    grp.add(bcn);

    // Register Main Pub & Porch AABB Colliders (world space)
    this._addCollider(this.cfg.pubX, this.cfg.pubZ, 9.4, 6.4, 12.5, "pub_main");
    this._addCollider(this.cfg.pubX, this.cfg.pubZ + 7.1, 2.0, 1.1, 3.8, "pub_porch");

    this.world.rootGroup.add(grp);
    if (this.world.registerStaticCullGroup) {
      this.world.registerStaticCullGroup(grp, this.cfg.x, this.cfg.z, 1400);
    }
    this.pubGroup = grp;
  }

  _buildJamesMesh() {
    const root = new THREE.Group();
    const bodyGrp = new THREE.Group();
    root.add(bodyGrp);

    const matSkin  = new THREE.MeshStandardMaterial({ color: 0xe6bc9a, roughness: 0.76 });
    const matFace  = new THREE.MeshStandardMaterial({ map: this._createJamesFaceTexture(), roughness: 0.74, metalness: 0.02 });
    const matHair  = new THREE.MeshStandardMaterial({ color: 0xc8ccd1, roughness: 0.88 });
    const matShirt = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._createJamesStripedShirtTexture(), roughness: 0.84 });
    const matJeans = new THREE.MeshStandardMaterial({ color: 0x2c4260, roughness: 0.90 });
    const matBoot  = new THREE.MeshStandardMaterial({ color: 0x2a1e16, roughness: 0.88 });
    const matBelt  = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.78 });
    const matBuckle = new THREE.MeshStandardMaterial({ color: 0xc8a951, roughness: 0.32, metalness: 0.78 });
    const matPint  = new THREE.MeshStandardMaterial({ color: 0xe6a817, transparent: true, opacity: 0.86, roughness: 0.22 });
    const matFoam  = new THREE.MeshStandardMaterial({ color: 0xf7f3e3, roughness: 0.90 });

    // Hierarchical Pelvis -> Torso (Matches avatar_builder.js male trapezoid silhouette)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.78, 0);
    bodyGrp.add(pelvis);

    const torsoPiv = new THREE.Group();
    torsoPiv.position.set(0, 0.04, 0);
    pelvis.add(torsoPiv);

    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.24), matJeans);
    hips.position.y = 0.02;
    hips.castShadow = true;
    pelvis.add(hips);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.21, 0.62, 8), matShirt);
    torso.scale.set(1.06, 1, 0.68);
    torso.position.y = 0.34;
    torso.rotation.y = Math.PI; // Aligns front placket to +Z
    torso.castShadow = true;
    torsoPiv.add(torso);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.065, 10), matShirt);
    collar.position.set(0, 0.64, 0);
    torsoPiv.add(collar);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.065, 0.27), matBelt);
    belt.position.set(0, 0.03, 0);
    torsoPiv.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.072, 0.03), matBuckle);
    buckle.position.set(0, 0.03, 0.14);
    torsoPiv.add(buckle);

    // Neck + Head + Lit Face + James May's Shoulder-Length Silver-Grey Hair
    const headPiv = new THREE.Group();
    headPiv.position.set(0, 0.68, 0);
    torsoPiv.add(headPiv);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.10, 8), matSkin);
    neck.position.y = 0.02;
    headPiv.add(neck);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.29, 0.30, 0.29),
      [matSkin, matSkin, matSkin, matSkin, matFace, matSkin]
    );
    head.position.y = 0.19;
    head.castShadow = true;
    headPiv.add(head);

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.34), matHair);
    hairTop.position.set(0, 0.34, -0.01);
    headPiv.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.42, 0.13), matHair);
    hairBack.position.set(0, 0.15, -0.14);
    headPiv.add(hairBack);
    for (const sx of [-0.16, 0.16]) {
      const sideLock = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.34, 0.16), matHair);
      sideLock.position.set(sx, 0.16, -0.02);
      headPiv.add(sideLock);
    }

    // Rounded Shoulder Caps + Articulated Arms (avatar_builder.js convention: +X = Left, -X = Right)
    const shoulderX = 0.33;
    const shGeo = new THREE.SphereGeometry(0.095, 8, 6);
    for (const sx of [-shoulderX + 0.01, shoulderX - 0.01]) {
      const shCap = new THREE.Mesh(shGeo, matShirt);
      shCap.position.set(sx, 0.56, 0);
      shCap.castShadow = true;
      torsoPiv.add(shCap);
    }

    const makeArm = (sx) => {
      const arm = new THREE.Group();
      arm.position.set(sx, 0.56, 0);
      arm.rotation.order = "YXZ";
      torsoPiv.add(arm);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.16), matShirt);
      upper.position.y = -0.14;
      upper.castShadow = true;
      arm.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.28;
      arm.add(elbow);
      const fore = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.15), matShirt);
      fore.position.y = -0.14;
      fore.castShadow = true;
      elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.11, 0.135), matSkin);
      hand.position.y = -0.30;
      hand.castShadow = true;
      elbow.add(hand);
      return { arm, elbow };
    };
    const _armL = makeArm( shoulderX);
    const _armR = makeArm(-shoulderX);

    // Articulated Legs with Knees & Boots
    const makeLeg = (lx) => {
      const hip = new THREE.Group();
      hip.position.set(lx, -0.02, 0);
      pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.20), matJeans);
      thigh.position.y = -0.18;
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.36;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.36, 0.18), matJeans);
      shin.position.y = -0.18;
      shin.castShadow = true;
      knee.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.27), matBoot);
      boot.position.set(0, -0.34, 0.04);
      boot.castShadow = true;
      knee.add(boot);
      return { hip, knee };
    };
    makeLeg( 0.14);
    makeLeg(-0.14);

    // Frothy Pint Glass mounted in Right Hand (elbowR)
    const pintGrp = new THREE.Group();
    const pintGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.050, 0.17, 10), matPint);
    pintGrp.add(pintGlass);
    const pintFoam = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.062, 0.038, 10), matFoam);
    pintFoam.position.y = 0.095;
    pintGrp.add(pintFoam);
    pintGrp.position.set(0, -0.30, 0.11);
    pintGrp.rotation.x = Math.PI * 0.5;
    _armR.elbow.add(pintGrp);

    // Match 1:1 metric scale from avatar_builder.js (1.03 height for James May's ~1.82m build)
    bodyGrp.scale.set(0.96, 0.95, 0.96);

    const tag = KK.VehicleBuilder.createNameSprite("CAPTAIN SLOW (PUB)", "#ffd166");
    tag.position.set(0, 2.22, 0);
    root.add(tag);

    this.scene.add(root);
    this.captainSlow.mesh = root;
    this.captainSlow.armR = _armR.arm;
    this.captainSlow.rig = {
      pelvis,
      torsoPiv,
      headPiv,
      armL: _armL.arm,
      elbowL: _armL.elbow,
      armR: _armR.arm,
      elbowR: _armR.elbow,
      pintGrp
    };
  }

  _buildParkedSandero() {
    if (!KK.VehicleBuilder) return;
    const st = KK.createDefaultVehicleState("dacia_sandero");
    const rig = KK.VehicleBuilder.buildVehicle("dacia_sandero", st, false, true);
    const sy = this.world.getTerrainInfo(this.cfg.sanderoX, this.cfg.sanderoZ, false).height + 0.52;
    rig.root.position.set(this.cfg.sanderoX, sy, this.cfg.sanderoZ);
    rig.root.rotation.y = 0.55;
    const tag = KK.VehicleBuilder.createNameSprite("CAPTAIN SLOW'S GD NIWS SANDERA", "#8ecae6");
    tag.position.set(0, 2.45, 0);
    rig.root.add(tag);
    this.world.rootGroup.add(rig.root);
    this.parkedSanderoRig = rig;
  }

  resolveVehicleCollision(vehicle, game = null) {
    if (!vehicle || !vehicle.pos || this.colliders.length === 0) return;
    const vx = vehicle.pos.x;
    const vz = vehicle.pos.z;
    const vy = vehicle.pos.y;
    const baseH = this.cfg._baseH || 0;
    const rad = (vehicle.spec && vehicle.spec.isTracked) ? 2.15 : 1.75;

    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (vy > baseH + c.height + 1.2) continue;
      const closestX = Math.max(c.minX, Math.min(vx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(vz, c.maxZ));
      let dx = vx - closestX;
      let dz = vz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq >= rad * rad) continue;

      let nx = 0, nz = 0, pen = 0;
      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        nz = dz / dist;
        pen = rad - dist;
      } else {
        // Center is inside AABB: push out along nearest face
        const dLeft = vx - c.minX, dRight = c.maxX - vx;
        const dBack = vz - c.minZ, dFront = c.maxZ - vz;
        const m = Math.min(dLeft, dRight, dBack, dFront);
        if (m === dLeft)       { nx = -1; pen = dLeft + rad; }
        else if (m === dRight) { nx =  1; pen = dRight + rad; }
        else if (m === dBack)  { nz = -1; pen = dBack + rad; }
        else                   { nz =  1; pen = dFront + rad; }
      }

      vehicle.pos.x += nx * pen;
      vehicle.pos.z += nz * pen;

      if (vehicle.vel) {
        const vn = vehicle.vel.x * nx + vehicle.vel.z * nz;
        if (vn < 0) {
          const impactSpd = -vn;
          vehicle.vel.x -= nx * vn * 1.28;
          vehicle.vel.z -= nz * vn * 1.28;
          vehicle.vel.x *= 0.82;
          vehicle.vel.z *= 0.82;

          if (impactSpd > 6.5 && this._hitCooldown <= 0) {
            this._hitCooldown = 0.45;
            if (vehicle.vState && vehicle.vState.health) {
              const dmg = Math.min(18, (impactSpd - 5.5) * 0.9);
              vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - dmg);
            }
            if (game) {
              game.cameraShake = Math.max(game.cameraShake || 0, Math.min(0.65, impactSpd * 0.035));
              if (game.audio && game.audio.playCrash) game.audio.playCrash(Math.min(1, impactSpd / 20));
              if (game.particles && game.particles.emitCrashBurst) {
                game.particles.emitCrashBurst(closestX, vy + 0.9, closestZ, 0.8, "rock", game.weather ? game.weather.weather : "clear");
              }
            }
          }
        }
      }
    }
  }

  resolveFootCollision(pos, radius = 0.55) {
    if (!pos || this.colliders.length === 0) return;
    const baseH = this.cfg._baseH || 0;
    for (let i = 0; i < this.colliders.length; i++) {
      const c = this.colliders[i];
      if (pos.y > baseH + c.height + 0.5) continue;
      const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq >= radius * radius) continue;
      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        const pen = radius - dist;
        pos.x += (dx / dist) * pen;
        pos.z += (dz / dist) * pen;
      } else {
        pos.z = c.maxZ + radius;
      }
    }
  }

  isNearPubDock(gx, gz) {
    return Math.hypot(gx - this.cfg.dockX, gz - this.cfg.dockZ) < 13.5 || Math.hypot(gx - this.captainSlow.gx, gz - this.captainSlow.gz) < 11.5;
  }

  isNearParkedSandero(gx, gz) {
    if (this.sanderoStolen) return false;
    return Math.hypot(gx - this.cfg.sanderoX, gz - this.cfg.sanderoZ) < 7.5;
  }

  stealDaciaSandero(game) {
    if (this.sanderoStolen) return;
    this.sanderoStolen = true;
    if (this.parkedSanderoRig) this.parkedSanderoRig.root.visible = false;
    if (!game.ownedVehicles.dacia_sandero) game.ownedVehicles.dacia_sandero = KK.createDefaultVehicleState("dacia_sandero");
    game.switchVehicle("dacia_sandero", false);
    const sy = this.world.getTerrainInfo(this.cfg.sanderoX, this.cfg.sanderoZ, true).height;
    game.vehicle.pos.set(this.cfg.sanderoX, sy + 1.1, this.cfg.sanderoZ);
    game.vehicle.vel.set(0, 0, 0);
    game.onFoot = false;
    game.localAvatar.visible = false;
    game._saveProgress(true);
    this.jamesAngryTimer = 42.0;
    this.molotovCd = 1.1; // Gives you ~1s before the first burning bottle flies!
    if (game && game.network) {
      game.network.send({ type: "captain_slow_event", action: "steal", callsign: game.network.callsign });
    }
    game.ui.toast('CAPTAIN SLOW: "OI!! THAT\'S MY GD NIWS SANDERA! YOU PILLOCK — EAT THIS MOLOTOV!!"', true);
  }

  interactWithCaptainSlow(game) {
    const totalCargo = game.vehicle.cargoCount + (game.trailer && game.trailer.hitched ? game.trailer.cargoCount : 0);
    if (game.activeContract && game.activeContract.toBar === true && totalCargo > 0) {
      game.completeDelivery();
      const q = this.beerQuips[Math.floor(Math.random() * this.beerQuips.length)];
      setTimeout(() => game.ui.toast(`CAPTAIN SLOW: "${q}"`), 450);
      return;
    }
    if (game.vehicle.cargoType === "beer" && totalCargo > 0) {
      const pay = totalCargo * 2400;
      game.money += pay;
      game.vehicle.cargoCount = 0;
      game.vehicleRig.setCargoVisual(0, "standard", true);
      if (game.trailer && game.trailerRig) {
        game.trailer.cargoCount = 0;
        game.trailerRig.setCargoVisual(0, "logs", true);
      }
      game.audio.playCash();
      game._saveProgress(true);
      const q = this.beerQuips[Math.floor(Math.random() * this.beerQuips.length)];
      game.ui.toast(`Delivered ${totalCargo} Beer Kegs to Captain Slow (+$${pay.toLocaleString()})! "${q}"`);
      return;
    }
    game.ui.toast('CAPTAIN SLOW: "Hello. I\'m out of ale! Grab a Beer Delivery contract [J] from Kamenka HQ and bring me some kegs!"');
  }

  _throwMolotovAt(vehicle, audio, network = null) {
    const grp = new THREE.Group();
    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x3b6e30, roughness: 0.25, transparent: true, opacity: 0.85 })
    );
    grp.add(bottle);
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.38, 7),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.95 })
    );
    flame.position.y = 0.26;
    grp.add(flame);
    this.scene.add(grp);

    const sx = this.captainSlow.gx, sy = this.captainSlow.gy + 1.9, sz = this.captainSlow.gz;
    const flightT = Math.max(0.65, Math.min(1.65, Math.hypot(vehicle.pos.x - sx, vehicle.pos.z - sz) / 28.0));
    const tx = vehicle.pos.x + vehicle.vel.x * flightT * 0.55;
    const tz = vehicle.pos.z + vehicle.vel.z * flightT * 0.55;
    const ty = vehicle.pos.y + 0.9;
    const g = 18.5;
    const vx = (tx - sx) / flightT;
    const vz = (tz - sz) / flightT;
    const vy = (ty - sy + 0.5 * g * flightT * flightT) / flightT;

    this.molotovs.push({ gx: sx, gy: sy, gz: sz, vx, vy, vz, life: 4.5, mesh: grp, flame });
    if (network) {
      network.send({
        type: "captain_slow_event", action: "molotov",
        sx: +sx.toFixed(2), sy: +sy.toFixed(2), sz: +sz.toFixed(2),
        vx: +vx.toFixed(2), vy: +vy.toFixed(2), vz: +vz.toFixed(2)
      });
    }
    if (audio && audio.playWrench) audio.playWrench();
  }

  _spawnFirePool(gx, gy, gz) {
    const grp = new THREE.Group();
    const matF1 = new THREE.MeshBasicMaterial({ color: 0xff4d00, transparent: true, opacity: 0.86, blending: THREE.AdditiveBlending, depthWrite: false });
    const matF2 = new THREE.MeshBasicMaterial({ color: 0xffbe0b, transparent: true, opacity: 0.70, blending: THREE.AdditiveBlending, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(3.2, 14), new THREE.MeshBasicMaterial({ color: 0x161210, transparent: true, opacity: 0.72 }));
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.08;
    grp.add(disc);
    const flames = [];
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2;
      const r = k === 0 ? 0 : 1.3;
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.85, 2.3 + (k % 2) * 0.6, 7), k % 2 === 0 ? matF1 : matF2);
      f.position.set(Math.cos(ang) * r, 1.15, Math.sin(ang) * r);
      grp.add(f);
      flames.push(f);
    }
    this.scene.add(grp);
    this.firePools.push({ gx, gy, gz, life: 12.0, mesh: grp, flames });
  }

  _detonateFuelExplosion(vehicle, game) {
    const vs = vehicle.vState;
    vs.burnedOut = true;
    vs.fuel = 0;
    vs.health.body = 4;
    if (vs.parts) {
      for (const id of ["pistons", "crankshaft", "headGasket", "fuelInjectors", "fuelRails", "radiator", "intercooler", "sparkPlugs"]) {
        if (vs.parts[id]) vs.parts[id].hp = 0;
      }
    }
    vehicle.engineRunning = false;
    vehicle.ignitionOn = false;
    const ang = Math.random() * Math.PI * 2;
    vehicle.applyExternalImpulse(Math.sin(ang) * 24, 21.5, Math.cos(ang) * 24, (Math.random() > 0.5 ? 1 : -1) * 9.5);
    if (game) {
      if (game.audio && game.audio.playGasStationExplosion) game.audio.playGasStationExplosion();
      if (game.particles) {
        game.particles.emitCrashBurst(vehicle.pos.x, vehicle.pos.y + 1.2, vehicle.pos.z, 3.4, "rock", game.weather.weather);
        game.particles.emitCrashBurst(vehicle.pos.x, vehicle.pos.y + 2.8, vehicle.pos.z, 2.6, "sand", game.weather.weather);
      }
      game.cameraShake = Math.max(game.cameraShake, 1.25);
      game.ui.toast('BOOM!! FUEL TANK IGNITED & EXPLODED!! Car burned out — tow to a Garage [O]!', true);
      if (game.network) {
        game.network.send({
          type: "captain_slow_event", action: "boom", callsign: game.network.callsign,
          x: +vehicle.pos.x.toFixed(1), y: +vehicle.pos.y.toFixed(1), z: +vehicle.pos.z.toFixed(1)
        });
      }
      game._saveProgress(true);
    }
  }

  applyRemoteEvent(msg, game) {
    if (!msg || !msg.action) return;
    if (msg.action === "steal") {
      this.sanderoStolen = true;
      if (this.parkedSanderoRig) this.parkedSanderoRig.root.visible = false;
      this.jamesAngryTimer = Math.max(this.jamesAngryTimer, 42.0);
      if (game && game.vehicle && Math.hypot(game.vehicle.pos.x - this.captainSlow.gx, game.vehicle.pos.z - this.captainSlow.gz) < 380) {
        game.ui.toast(`CAPTAIN SLOW: "OI!! ${msg.callsign || "SOME PILLOCK"} STOLE MY GD NIWS SANDERA!! MOLOTOV TIME!!"`, true);
      }
    } else if (msg.action === "molotov") {
      const grp = new THREE.Group();
      const bottle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b6e30, roughness: 0.25, transparent: true, opacity: 0.85 })
      );
      grp.add(bottle);
      const flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.38, 7),
        new THREE.MeshBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 0.95 })
      );
      flame.position.y = 0.26;
      grp.add(flame);
      this.scene.add(grp);
      this.molotovs.push({
        gx: msg.sx, gy: msg.sy, gz: msg.sz,
        vx: msg.vx, vy: msg.vy, vz: msg.vz,
        life: 4.5, mesh: grp, flame, isRemote: true
      });
      this.jamesAngryTimer = Math.max(this.jamesAngryTimer, 12.0);
    } else if (msg.action === "boom" && game) {
      const bx = msg.x || 0, by = msg.y || 10, bz = msg.z || 0;
      const d = game.vehicle ? Math.hypot(game.vehicle.pos.x - bx, game.vehicle.pos.z - bz) : 9999;
      if (game.particles) {
        game.particles.emitCrashBurst(bx, by + 1.2, bz, 3.4, "rock", game.weather.weather);
        game.particles.emitCrashBurst(bx, by + 2.8, bz, 2.6, "sand", game.weather.weather);
      }
      if (d < 450) {
        if (game.audio && game.audio.playGasStationExplosion) game.audio.playGasStationExplosion();
        game.cameraShake = Math.max(game.cameraShake || 0, Math.max(0, 1 - d / 450) * 1.1);
        game.ui.toast(`BOOM!! Captain Slow's Molotov ignited ${msg.callsign || "a comrade"}'s fuel tank!!`, true);
      }
    }
  }

  update(dt, vehicle, game = null, focusGx, focusGz) {
    if (this._hitCooldown > 0) this._hitCooldown = Math.max(0, this._hitCooldown - dt);

    const px = (typeof focusGx === "number") ? focusGx : vehicle.pos.x;
    const py = vehicle.pos.y;
    const pz = (typeof focusGz === "number") ? focusGz : vehicle.pos.z;
    const d = Math.hypot(this.captainSlow.gx - px, this.captainSlow.gz - pz);

    // Register pub colliders in world.buildingColliders once for ballistics & AI (#1, #15)
    if (!this._worldCollidersRegistered && this.world && Array.isArray(this.world.buildingColliders) && Array.isArray(this.colliders)) {
      this._worldCollidersRegistered = true;
      for (const c of this.colliders) {
        this.world.buildingColliders.push({
          minX: c.minX, maxX: c.maxX, minZ: c.minZ, maxZ: c.maxZ,
          yMin: (c.yMin !== undefined ? c.yMin : -10), yMax: (c.yMax !== undefined ? c.yMax : 22),
          label: "Captain Slow's Pub"
        });
      }
    }
    // Resolve Pub & Prop Collisions when nearby
    if (d < 55) {
      this.resolveVehicleCollision(vehicle, game);
      if (game && game.onFoot && game.playerFoot) {
        this.resolveFootCollision(game.playerFoot, 0.55);
      }
    }

    if (this.porchLight) this.porchLight.intensity = (d < 120) ? 2.2 : 0;
    if (d >= 380 && this.molotovs.length === 0 && this.firePools.length === 0) {
      if (this.captainSlow.mesh.visible) this.captainSlow.mesh.visible = false;
      return;
    }

    this.captainSlow.gy = this.world.getTerrainInfo(this.captainSlow.gx, this.captainSlow.gz, false).height;
    this.world.toLocal(this.captainSlow.gx, this.captainSlow.gy, this.captainSlow.gz, this.captainSlow.mesh.position);
    this.captainSlow.mesh.visible = d < 380;

    if (this.captainSlow.mesh.visible && this.captainSlow.rig) {
      const now = performance.now() * 0.001;
      const rig = this.captainSlow.rig;
      this.captainSlow.mesh.rotation.y = Math.atan2(px - this.captainSlow.gx, pz - this.captainSlow.gz);

      const breath = Math.sin(now * 2.2);
      rig.pelvis.position.y = 0.78 + breath * 0.008;
      rig.torsoPiv.rotation.set(0.015 + breath * 0.012, Math.sin(now * 0.75) * 0.025, 0);
      rig.headPiv.rotation.set(breath * 0.01, Math.sin(now * 0.5) * 0.04, 0);

      if (this.jamesAngryTimer > 0) {
        // Furious Molotov-hurling pose
        rig.pintGrp.visible = false;
        rig.torsoPiv.rotation.x = 0.10;
        rig.armR.rotation.set(-2.1 + Math.sin(now * 16) * 0.75, 0.15, 0.12);
        rig.elbowR.rotation.set(-0.45 - Math.cos(now * 16) * 0.35, 0, 0);
        rig.armL.rotation.set(-0.55 + Math.sin(now * 12) * 0.25, -0.20, -0.18);
        rig.elbowL.rotation.set(-0.45, 0, 0);
      } else {
        // Calm pub-owner pose: holding & occasionally raising his pint of ale
        rig.pintGrp.visible = true;
        const sip = Math.max(0, Math.sin(now * 0.65 - 0.6)) * 0.38;
        rig.armR.rotation.set(-0.42 - sip * 0.45, 0.18, 0.08);
        rig.elbowR.rotation.set(-0.98 - sip * 0.75, 0, 0);
        rig.armL.rotation.set(breath * 0.03, 0, -0.08);
        rig.elbowL.rotation.set(-0.14, 0, 0);
      }
    }

    // Angry Captain Slow hurling Molotov cocktails while you're within 68m!
    if (this.jamesAngryTimer > 0) {
      this.jamesAngryTimer = Math.max(0, this.jamesAngryTimer - dt);
      if (this.molotovCd > 0) this.molotovCd -= dt;
      if (this.molotovCd <= 0 && d < 68 && !vehicle.vState.burnedOut) {
        this.molotovCd = 3.6;
        this._throwMolotovAt(vehicle, game ? game.audio : null, game ? game.network : null);
      }
    }

    // Step flying Molotov cocktails
    for (let i = this.molotovs.length - 1; i >= 0; i--) {
      const m = this.molotovs[i];
      m.life -= dt;
      m.vy -= 18.5 * dt;
      m.gx += m.vx * dt;
      m.gy += m.vy * dt;
      m.gz += m.vz * dt;
      this.world.toLocal(m.gx, m.gy, m.gz, m.mesh.position);
      m.mesh.rotation.x += dt * 11;
      m.mesh.rotation.z += dt * 7;
      if (game && game.particles && Math.random() < 0.85) {
        game.particles.emitBarrelSmoke(m.gx, m.gy, m.gz, 0, 1.8, 0, 0.7);
      }

      const gh = this.world.getTerrainInfo(m.gx, m.gz, false).height;
      const dCar = Math.hypot(m.gx - px, m.gz - pz);
      const directHit = (dCar < 3.6 && Math.abs(m.gy - (py + 0.9)) < 2.6);

      if (directHit || m.gy <= gh + 0.2 || m.life <= 0) {
        const hitY = Math.max(gh, m.gy);
        this._spawnFirePool(m.gx, gh, m.gz);
        if (game && game.audio && game.audio.playMolotovIgnite) game.audio.playMolotovIgnite();
        if (game && game.particles) game.particles.emitCrashBurst(m.gx, hitY + 0.6, m.gz, 1.5, "sand", game.weather.weather);

        if (dCar < 5.2 && !vehicle.vState.burnedOut) {
          vehicle.coolantTemp = Math.min(130, vehicle.coolantTemp + 24);
          vehicle.vState.health.body = Math.max(5, vehicle.vState.health.body - 18);
          const fuelFrac = vehicle.vState.fuel / Math.max(1, vehicle.spec.fuelCapacity);
          const igniteChance = vehicle.spec.isTracked ? 0.12 : (directHit ? (0.48 + fuelFrac * 0.34) : 0.32);
          if (this.fuelFireFuse <= 0 && Math.random() < igniteChance) {
            this.fuelFireFuse = 1.65;
            if (game && game.ui) game.ui.toast('MOLOTOV DIRECT HIT!! PETROL CAUGHT FIRE — BAIL OUT [F]!!', true);
          }
        }
        this.scene.remove(m.mesh);
        this.molotovs.splice(i, 1);
      }
    }

    // Active Fuel Fire Fuse countdown -> Catastrophic Fuel Explosion!
    if (this.fuelFireFuse > 0) {
      this.fuelFireFuse -= dt;
      if (game && game.particles) {
        game.particles.emitBarrelSmoke(px, py + 1.2, pz, 0, 2.6, 0, 1.4);
      }
      if (this.fuelFireFuse <= 0) {
        this._detonateFuelExplosion(vehicle, game);
      }
    }

    // Step lingering burning Molotov fire pools on ground
    for (let i = this.firePools.length - 1; i >= 0; i--) {
      const fp = this.firePools[i];
      fp.life -= dt;
      this.world.toLocal(fp.gx, fp.gy, fp.gz, fp.mesh.position);
      const fl = 0.78 + Math.sin(performance.now() * 0.028 + i) * 0.25;
      for (const f of fp.flames) f.scale.set(fl, fl * (0.85 + Math.min(1, fp.life / 3) * 0.35), fl);
      if (fp.life <= 0) {
        this.scene.remove(fp.mesh);
        this.firePools.splice(i, 1);
      }
    }
  }
};
