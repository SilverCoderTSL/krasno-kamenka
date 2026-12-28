// ============================================================================
// js/fat_ape_farm.js (v30.7) — Fat Ape's Farm ("Diddly Squat Oblast")
// Total Cryptid Sanctuary, Free Repairs by Fat Ape, Grazing Sheep & Chickens,
// Collidable Expanded Farmstead, Spinning Windmill, Detailed Lambo Tractor,
// Articulated Fat Ape Avatar & UNHINGED SUPER-STRENGTH YEET RAGE!
// ============================================================================
window.KK = window.KK || {};

KK.FatApeFarm = class FatApeFarm {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cfg = KK.FAT_APE_FARM;
    this.sheep = [];
    this.chickens = [];
    this.colliders = [];
    this._hitCooldown = 0;
    this.windmillRotor = null;
    this.buntingFlags = [];

    this.bleatTimer = 4.0;
    this.rageMode = false;
    this.rageTimer = 0;
    this.rageTargetPeerId = null;
    this.yeetCooldown = 0;

    this.fatApe = {
      homeX: this.cfg.shopX,
      homeZ: this.cfg.shopZ,
      gx: this.cfg.shopX,
      gy: 10,
      gz: this.cfg.shopZ,
      yaw: 0.4,
      phase: 0,
      mesh: null,
      parts: null,
      rig: null
    };

    this.quips = [
      "Right, I've fixed your car with a hammer. Sometimes my genius... it's almost frightening.",
      "Speed and power didn't save your suspension, did it? All patched up — on the house!",
      "Look at that, brand new headlights and fresh tires. I AM a farmer AND a mechanic!",
      "How hard can it be? Fixed your engine, hammered your tie-rod straight. Now stay off my crops!",
      "Oh no... anyway, I fixed your rig to 100%. Mind the sheep on your way out!"
    ];

    this._buildFarmStructures();
    this._buildFatApeMesh();
    this._spawnSheep();
    this._spawnChickens();
  }

  isInsideSanctuary(gx, gz, extraPad = 0) {
    return Math.hypot(gx - this.cfg.x, gz - this.cfg.z) < (this.cfg.radius + extraPad);
  }

  _addCollider(gx, gz, halfW, halfD, height, label = "farm") {
    const col = {
      minX: gx - halfW,
      maxX: gx + halfW,
      minZ: gz - halfD,
      maxZ: gz + halfD,
      height,
      label,
      active: true
    };
    this.colliders.push(col);
    return col;
  }

  _createFarmSignTexture() {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 140;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = "#e6c36e";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 128);
    ctx.fillStyle = "#f4e6c2";
    ctx.font = "bold 36px serif";
    ctx.textAlign = "center";
    ctx.fillText("DIDDLY SQUAT FARM SHOP", 256, 52);
    ctx.fillStyle = "#88d498";
    ctx.font = "bold 20px monospace";
    ctx.fillText("FAT APE'S SANCTUARY • FREE REPAIRS", 256, 92);
    ctx.fillStyle = "#ff6b6b";
    ctx.font = "bold 17px monospace";
    ctx.fillText("DO NOT RUN OVER THE SHEEP!", 256, 122);
    return new THREE.CanvasTexture(cv);
  }

  _createGateArchSignTexture() {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 96;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#231a12";
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#d4a838";
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 86);
    ctx.fillStyle = "#f4e6c2";
    ctx.font = "bold 32px serif";
    ctx.textAlign = "center";
    ctx.fillText("DIDDLY SQUAT OBLAST", 256, 44);
    ctx.fillStyle = "#a3d977";
    ctx.font = "bold 16px monospace";
    ctx.fillText("CRYPTID-FREE SANCTUARY • MIND THE LAMBORGHINI", 256, 76);
    return new THREE.CanvasTexture(cv);
  }

  _createFatApeJacketTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    // Open rugged denim jacket base
    ctx.fillStyle = "#2d4e78";
    ctx.fillRect(0, 0, 256, 256);
    // Subtle denim seam lines
    ctx.strokeStyle = "#3f6799";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 22, 220, 212);
    // Light-blue button-up shirt exposed down the front center (u = 0.5 -> +Z when rotated PI)
    ctx.fillStyle = "#9fb8d4";
    ctx.fillRect(96, 0, 64, 256);
    // Shirt placket & buttons
    ctx.fillStyle = "#85a2c2";
    ctx.fillRect(123, 0, 10, 256);
    ctx.fillStyle = "#eef4fa";
    for (let y = 32; y < 230; y += 34) {
      ctx.beginPath();
      ctx.arc(128, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Denim jacket lapels & chest pockets
    ctx.fillStyle = "#223c5e";
    ctx.fillRect(88, 0, 10, 256);
    ctx.fillRect(158, 0, 10, 256);
    ctx.fillStyle = "#264368";
    ctx.fillRect(54, 72, 28, 34);
    ctx.fillRect(174, 72, 28, 34);
    ctx.strokeStyle = "#c99b49";
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 72, 28, 34);
    ctx.strokeRect(174, 72, 28, 34);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  _createFatApeFaceTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    // Rosy British farmer skin tone
    ctx.fillStyle = "#e6b894";
    ctx.fillRect(0, 0, 256, 256);
    // Warm rosy cheeks
    ctx.fillStyle = "rgba(218, 118, 102, 0.28)";
    ctx.beginPath();
    ctx.arc(68, 154, 28, 0, Math.PI * 2);
    ctx.arc(188, 154, 28, 0, Math.PI * 2);
    ctx.fill();
    // Expressive thick eyebrows
    ctx.strokeStyle = "#6e6a66";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(48, 92); ctx.quadraticCurveTo(80, 78, 108, 94);
    ctx.moveTo(148, 94); ctx.quadraticCurveTo(176, 78, 208, 92);
    ctx.stroke();
    // Eyes
    ctx.fillStyle = "#f7f7f7";
    ctx.beginPath();
    ctx.ellipse(82, 118, 17, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(174, 118, 17, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#364d5e";
    ctx.beginPath();
    ctx.arc(82, 118, 7.5, 0, Math.PI * 2);
    ctx.arc(174, 118, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14181d";
    ctx.beginPath();
    ctx.arc(82, 118, 4, 0, Math.PI * 2);
    ctx.arc(174, 118, 4, 0, Math.PI * 2);
    ctx.fill();
    // Prominent nose
    ctx.strokeStyle = "#b57e5e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 110); ctx.lineTo(121, 152); ctx.lineTo(138, 154);
    ctx.stroke();
    // Classic smug "Sometimes my genius..." grin
    ctx.strokeStyle = "#6e3e2e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(86, 184);
    ctx.quadraticCurveTo(128, 206, 172, 180);
    ctx.stroke();
    ctx.fillStyle = "#f5f0e1";
    ctx.beginPath();
    ctx.moveTo(100, 189);
    ctx.quadraticCurveTo(128, 198, 158, 186);
    ctx.quadraticCurveTo(128, 192, 100, 189);
    ctx.fill();
    return new THREE.CanvasTexture(cv);
  }

  _buildFarmStructures() {
    const baseH = this.cfg._baseH !== undefined ? this.cfg._baseH : this.world.getBaseHeight(this.cfg.x, this.cfg.z);
    this.cfg._baseH = baseH;
    this.colliders.length = 0;
    this.buntingFlags.length = 0;

    const grp = new THREE.Group();
    grp.position.set(this.cfg.x, baseH, this.cfg.z);

    // Shared GPU-light Materials
    const matBarnWood  = new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.92 });
    const matDarkWood  = new THREE.MeshStandardMaterial({ color: 0x3f2918, roughness: 0.94 });
    const matOak       = new THREE.MeshStandardMaterial({ color: 0x8a5e3b, roughness: 0.88 });
    const matRoofSlate = new THREE.MeshStandardMaterial({ color: 0x343b42, roughness: 0.80 });
    const matTinRoof   = new THREE.MeshStandardMaterial({ color: 0x6b747d, roughness: 0.58, metalness: 0.45 });
    const matSiloMetal = new THREE.MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.42, metalness: 0.65 });
    const matStone     = new THREE.MeshStandardMaterial({ color: 0xb8a686, roughness: 0.90 }); // Honey Cotswold stone
    const matStoneDark = new THREE.MeshStandardMaterial({ color: 0x706a5e, roughness: 0.94 });
    const matBrick     = new THREE.MeshStandardMaterial({ color: 0x864232, roughness: 0.90 });
    const matPot       = new THREE.MeshStandardMaterial({ color: 0xa45036, roughness: 0.84 });
    const matWheat     = new THREE.MeshStandardMaterial({ color: 0xd8ac38, roughness: 0.94 });
    const matWheatTop  = new THREE.MeshStandardMaterial({ color: 0xe7c454, roughness: 0.95 });
    const matPlowed    = new THREE.MeshStandardMaterial({ color: 0x563922, roughness: 0.96 });
    const matCabbage   = new THREE.MeshStandardMaterial({ color: 0x4c8a3c, roughness: 0.88 });
    const matHay       = new THREE.MeshStandardMaterial({ color: 0xd9b84e, roughness: 0.95 });
    const matFence     = new THREE.MeshStandardMaterial({ color: 0x7a5738, roughness: 0.94 });
    const matGravel    = new THREE.MeshStandardMaterial({ color: 0x8c8578, roughness: 0.95 });
    const matLamboWht  = new THREE.MeshStandardMaterial({ color: 0xeef3f7, roughness: 0.30, metalness: 0.25 });
    const matSilver    = new THREE.MeshStandardMaterial({ color: 0xc2cbd4, roughness: 0.35, metalness: 0.72 });
    const matBlack     = new THREE.MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.88 });
    const matGlass     = new THREE.MeshStandardMaterial({ color: 0x223344, roughness: 0.15, metalness: 0.65 });
    const matAmber     = new THREE.MeshStandardMaterial({ color: 0xffa800, emissive: 0xff7b00, emissiveIntensity: 0.7 });
    const matWin       = new THREE.MeshStandardMaterial({ color: 0xffe099, emissive: 0xffb84d, emissiveIntensity: 0.85 });
    const matWater     = new THREE.MeshStandardMaterial({ color: 0x3b8ea5, roughness: 0.18, metalness: 0.25 });
    const matRed       = new THREE.MeshStandardMaterial({ color: 0xb83227, roughness: 0.82 });
    const matGreen     = new THREE.MeshStandardMaterial({ color: 0x3c7a3e, roughness: 0.86 });

    const shopX = this.cfg.shopX - this.cfg.x;
    const shopZ = this.cfg.shopZ - this.cfg.z;

    // 1. EXPANDED GRAVEL FARMYARD & DRIVEWAY APRON
    const yard = new THREE.Mesh(new THREE.BoxGeometry(58, 0.12, 42), matGravel);
    yard.position.set(shopX + 6, 0.04, shopZ - 2);
    yard.receiveShadow = true;
    grp.add(yard);

    const driveway = new THREE.Mesh(new THREE.BoxGeometry(72, 0.10, 12), matGravel);
    driveway.position.set(shopX + 54, 0.03, 0);
    driveway.receiveShadow = true;
    grp.add(driveway);

    // 2. EXPANDED ARABLE CROP FIELDS (Wheat Rows + Raised Stalks + Vegetable Patch + Scarecrow)
    for (let i = 0; i < 8; i++) {
      const fz = -74 + i * 16;
      const isWheat = i % 2 === 0;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(82, 0.22, 13.5), isWheat ? matWheat : matPlowed);
      strip.position.set(-64, 0.08, fz);
      strip.receiveShadow = true;
      grp.add(strip);
      if (isWheat) {
        for (let r = -4.2; r <= 4.3; r += 4.2) {
          const ridge = new THREE.Mesh(new THREE.BoxGeometry(80, 0.55, 2.2), matWheatTop);
          ridge.position.set(-64, 0.42, fz + r);
          grp.add(ridge);
        }
      } else {
        for (let r = -4.0; r <= 4.1; r += 4.0) {
          const furrow = new THREE.Mesh(new THREE.BoxGeometry(80, 0.16, 1.4), matDarkWood);
          furrow.position.set(-64, 0.22, fz + r);
          grp.add(furrow);
        }
      }
    }

    // Scarecrow standing watch in the golden wheat
    const sc = new THREE.Group();
    sc.position.set(-48, 0, -42);
    const scPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.8, 6), matDarkWood);
    scPost.position.y = 1.4; sc.add(scPost);
    const scArms = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.1, 6), matDarkWood);
    scArms.rotation.z = Math.PI * 0.5; scArms.position.y = 2.05; sc.add(scArms);
    const scCoat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.35), matRed);
    scCoat.position.y = 1.85; sc.add(scCoat);
    const scHead = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), matHay);
    scHead.position.y = 2.55; sc.add(scHead);
    const scHat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.46, 0.22, 8), matDarkWood);
    scHat.position.y = 2.80; sc.add(scHat);
    grp.add(sc);

    // Kitchen Vegetable / Cabbage Patch near the Farmhouse
    const vegBed = new THREE.Mesh(new THREE.BoxGeometry(16, 0.22, 12), matPlowed);
    vegBed.position.set(52, 0.09, -26);
    grp.add(vegBed);
    const cabGeo = new THREE.SphereGeometry(0.38, 7, 5);
    for (let cx = -6; cx <= 6; cx += 2.4) {
      for (let cz = -4; cz <= 4; cz += 2.6) {
        const cab = new THREE.Mesh(cabGeo, matCabbage);
        cab.scale.set(1.1, 0.72, 1.1);
        cab.position.set(52 + cx, 0.34, -26 + cz);
        grp.add(cab);
      }
    }

    // 3. UPGRADED "DIDDLY SQUAT FARM SHOP" BARN + VERANDA + PRODUCE STALLS
    const barnZ = shopZ - 8.5;
    // Stone foundation plinth (-1.4m deep so it never floats on slopes)
    const barnPlinth = new THREE.Mesh(new THREE.BoxGeometry(20.6, 2.0, 12.6), matStoneDark);
    barnPlinth.position.set(shopX, -0.4, barnZ);
    barnPlinth.receiveShadow = true;
    grp.add(barnPlinth);

    const barn = new THREE.Mesh(new THREE.BoxGeometry(20, 6.0, 12), matBarnWood);
    barn.position.set(shopX, 3.0, barnZ);
    barn.castShadow = true;
    barn.receiveShadow = true;
    grp.add(barn);

    // Exterior timber framing ribs on all 4 sides
    for (let bx = -9.8; bx <= 9.81; bx += 3.26) {
      for (const sz of [-6.06, 6.06]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 6.0, 0.16), matDarkWood);
        rib.position.set(shopX + bx, 3.0, barnZ + sz);
        grp.add(rib);
      }
    }
    for (let bz = -5.8; bz <= 5.81; bz += 3.86) {
      for (const sx of [-10.06, 10.06]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.0, 0.28), matDarkWood);
        rib.position.set(shopX + sx, 3.0, barnZ + bz);
        grp.add(rib);
      }
    }

    // Pitched slate barn roof + ridge cap
    const roof = new THREE.Mesh(new THREE.ConeGeometry(15.2, 4.6, 4), matRoofSlate);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.16, 1, 0.74);
    roof.position.set(shopX, 8.2, barnZ);
    roof.castShadow = true;
    grp.add(roof);

    // Covered Front Veranda Awning + Posts + Warm Lanterns
    const verandaDeck = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.24, 3.2), matOak);
    verandaDeck.position.set(shopX, 0.12, barnZ + 7.5);
    verandaDeck.receiveShadow = true;
    grp.add(verandaDeck);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.22, 3.6), matTinRoof);
    awning.position.set(shopX, 3.85, barnZ + 7.5);
    awning.rotation.x = 0.18;
    awning.castShadow = true;
    grp.add(awning);
    for (const vx of [-9.2, -3.4, 3.4, 9.2]) {
      const vp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.24), matDarkWood);
      vp.position.set(shopX + vx, 1.9, barnZ + 8.85);
      vp.castShadow = true;
      grp.add(vp);
    }
    // Emissive Porch Lanterns (no PointLights!)
    for (const lx of [-3.4, 3.4]) {
      const lf = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.36, 0.26), matBlack);
      lf.position.set(shopX + lx, 3.1, barnZ + 9.05);
      grp.add(lf);
      const lg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), matWin);
      lg.position.set(shopX + lx, 3.1, barnZ + 9.05);
      grp.add(lg);
    }

    // Barn Double Doors + Glowing Shop Windows
    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.5, 0.22), matDarkWood);
    doorFrame.position.set(shopX, 1.85, barnZ + 6.02);
    grp.add(doorFrame);
    const doorInner = new THREE.Mesh(new THREE.BoxGeometry(3.3, 3.2, 0.26), matOak);
    doorInner.position.set(shopX, 1.75, barnZ + 6.05);
    grp.add(doorInner);
    for (const wx of [-6.4, 6.4]) {
      const wf = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 0.18), matDarkWood);
      wf.position.set(shopX + wx, 2.3, barnZ + 6.04);
      grp.add(wf);
      const wg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.65, 0.22), matWin);
      wg.position.set(shopX + wx, 2.3, barnZ + 6.04);
      grp.add(wg);
    }

    // Outdoor Farm Shop Produce Tables & Crates under the Veranda
    for (const sx of [-6.4, 6.4]) {
      const stall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.9, 1.2), matOak);
      stall.position.set(shopX + sx, 0.55, barnZ + 7.6);
      grp.add(stall);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.75), matRed);
      c1.position.set(shopX + sx - 0.8, 1.25, barnZ + 7.6);
      grp.add(c1);
      const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.55, 0.75), matGreen);
      c2.position.set(shopX + sx + 0.1, 1.25, barnZ + 7.6);
      grp.add(c2);
      const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.70), matWheat);
      c3.position.set(shopX + sx + 0.95, 1.22, barnZ + 7.6);
      grp.add(c3);
    }

    // Fluttering Farm Shop Pennant Bunting across the Veranda
    const flagColors = [matRed, matWheat, matGreen, matLamboWht];
    const flagGeo = new THREE.ConeGeometry(0.24, 0.44, 3);
    for (let f = 0; f < 10; f++) {
      const fx = shopX - 8.2 + f * 1.82;
      const fl = new THREE.Mesh(flagGeo, flagColors[f % flagColors.length]);
      fl.rotation.x = Math.PI;
      fl.position.set(fx, 3.45, barnZ + 9.05);
      grp.add(fl);
      this.buntingFlags.push({ mesh: fl, phase: f * 0.7 });
    }

    // Big Farm Shop Signboard!
    const signMat = new THREE.MeshBasicMaterial({ map: this._createFarmSignTexture() });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(11.6, 2.8, 0.26), [
      matBarnWood, matBarnWood, matBarnWood, matBarnWood, signMat, signMat
    ]);
    sign.position.set(shopX, 5.55, barnZ + 6.35);
    grp.add(sign);

    this._addCollider(this.cfg.shopX, this.cfg.shopZ - 8.5, 10.4, 6.4, 10.5, "farm_shop_barn");
    this._addCollider(this.cfg.shopX - 6.4, this.cfg.shopZ - 0.9, 1.9, 0.85, 1.6, "produce_stall_l");
    this._addCollider(this.cfg.shopX + 6.4, this.cfg.shopZ - 0.9, 1.9, 0.85, 1.6, "produce_stall_r");

    // 4. TWIN GALVANIZED GRAIN SILOS + AUGER CHUTE (Next to Barn)
    const siloBaseX = shopX - 18.5;
    const siloBaseZ = barnZ - 1.5;
    for (let s = 0; s < 2; s++) {
      const sx = siloBaseX - s * 7.2;
      const padS = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 1.6, 14), matStoneDark);
      padS.position.set(sx, -0.2, siloBaseZ);
      grp.add(padS);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 12.0, 14), matSiloMetal);
      cyl.position.set(sx, 6.2, siloBaseZ);
      cyl.castShadow = true;
      cyl.receiveShadow = true;
      grp.add(cyl);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(3.35, 3.0, 14), matRoofSlate);
      cap.position.set(sx, 13.7, siloBaseZ);
      cap.castShadow = true;
      grp.add(cap);
      // Corrugation bands
      for (const by of [3.0, 6.2, 9.4]) {
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(3.18, 3.18, 0.16, 14), matBlack);
        ring.position.set(sx, by, siloBaseZ);
        grp.add(ring);
      }
      this._addCollider(this.cfg.x + sx, this.cfg.z + siloBaseZ, 3.3, 3.3, 15.0, "grain_silo");
    }
    const auger = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 10.5, 8), matSiloMetal);
    auger.position.set(siloBaseX - 3.6, 10.8, siloBaseZ);
    auger.rotation.z = Math.PI * 0.5;
    grp.add(auger);

    // 5. UPGRADED COTSWOLD STONE FARMHOUSE MANOR (+52, -46)
    const hx = 52, hz = -46;
    const hPlinth = new THREE.Mesh(new THREE.BoxGeometry(22.8, 2.0, 14.8), matStoneDark);
    hPlinth.position.set(hx, -0.4, hz);
    grp.add(hPlinth);
    const house = new THREE.Mesh(new THREE.BoxGeometry(22, 8.6, 14), matStone);
    house.position.set(hx, 4.3, hz);
    house.castShadow = true;
    house.receiveShadow = true;
    grp.add(house);
    const hRoof = new THREE.Mesh(new THREE.ConeGeometry(16.6, 5.2, 4), matRoofSlate);
    hRoof.rotation.y = Math.PI / 4;
    hRoof.scale.set(1.16, 1, 0.78);
    hRoof.position.set(hx, 11.2, hz);
    hRoof.castShadow = true;
    grp.add(hRoof);
    // Dual Stone/Brick Chimneys with Terracotta Pots
    for (const cx of [-6.8, 6.8]) {
      const chim = new THREE.Mesh(new THREE.BoxGeometry(1.7, 5.4, 1.7), matBrick);
      chim.position.set(hx + cx, 11.8, hz - 2.0);
      grp.add(chim);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.75, 8), matPot);
      pot.position.set(hx + cx, 14.8, hz - 2.0);
      grp.add(pot);
    }
    // Front Porch + Oak Door
    const hPorch = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 2.2), matDarkWood);
    hPorch.position.set(hx, 1.8, hz + 7.6);
    grp.add(hPorch);
    const hDoor = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.22), matOak);
    hDoor.position.set(hx, 1.5, hz + 8.66);
    grp.add(hDoor);
    // Mullioned Warm Windows (2 stories, front & sides)
    const addHouseWin = (wx, wy, wz, rotY = 0) => {
      const wg = new THREE.Group();
      wg.position.set(wx, wy, wz);
      wg.rotation.y = rotY;
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 0.16), matDarkWood));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.9, 0.20), matWin));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.9, 0.23), matDarkWood));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.10, 0.23), matDarkWood));
      grp.add(wg);
    };
    for (const wx of [-7.2, -3.2, 3.2, 7.2]) {
      addHouseWin(hx + wx, 6.2, hz + 7.04, 0);
      if (Math.abs(wx) > 4) addHouseWin(hx + wx, 2.6, hz + 7.04, 0);
    }
    addHouseWin(hx, 6.2, hz + 7.04, 0);
    for (const sx of [-1, 1]) {
      addHouseWin(hx + sx * 11.04, 2.6, hz - 2.5, sx * Math.PI * 0.5);
      addHouseWin(hx + sx * 11.04, 2.6, hz + 2.5, sx * Math.PI * 0.5);
      addHouseWin(hx + sx * 11.04, 6.2, hz, sx * Math.PI * 0.5);
    }
    this._addCollider(this.cfg.x + hx, this.cfg.z + hz, 11.4, 7.6, 13.5, "cotswold_farmhouse");

    // 6. OPEN-SIDED HAY & MACHINERY DUTCH BARN (-26, -34)
    const mbX = -26, mbZ = -34;
    const mbFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 10), matStoneDark);
    mbFloor.position.set(mbX, 0.10, mbZ);
    grp.add(mbFloor);
    const mbRoof = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.32, 11.2), matTinRoof);
    mbRoof.position.set(mbX, 5.4, mbZ);
    mbRoof.rotation.x = 0.08;
    mbRoof.castShadow = true;
    grp.add(mbRoof);
    for (const px of [-7.5, 0, 7.5]) {
      for (const pz of [-4.6, 4.6]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.36, 5.4, 0.36), matDarkWood);
        post.position.set(mbX + px, 2.7, mbZ + pz);
        post.castShadow = true;
        grp.add(post);
      }
    }
    // Stacked hay bales inside the machinery shed
    const baleGeo = new THREE.CylinderGeometry(1.15, 1.15, 1.65, 12);
    baleGeo.rotateZ(Math.PI / 2);
    for (const [bx, by, bz] of [[-4.5, 1.25, -1.8], [-2.5, 1.25, -1.8], [-3.5, 3.25, -1.8], [-4.5, 1.25, 1.4], [-2.5, 1.25, 1.4]]) {
      const b = new THREE.Mesh(baleGeo, matHay);
      b.position.set(mbX + bx, by, mbZ + bz);
      b.castShadow = true;
      grp.add(b);
    }
    this._addCollider(this.cfg.x + mbX, this.cfg.z + mbZ, 8.2, 5.2, 6.0, "machinery_shed");

    // 7. ANIMATED SPINNING FARM WINDPUMP / WINDMILL (+24, -44)
    const wmX = 24, wmZ = -44;
    const wmGrp = new THREE.Group();
    wmGrp.position.set(wmX, 0, wmZ);
    for (const [lx, lz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 14.5, 6), matSiloMetal);
      leg.position.set(lx * 0.55, 7.1, lz * 0.55);
      leg.rotation.z = lx * 0.065;
      leg.rotation.x = -lz * 0.065;
      wmGrp.add(leg);
    }
    for (const cy of [3.5, 7.2, 10.8]) {
      const s = 2.0 - cy * 0.10;
      const brace = new THREE.Mesh(new THREE.BoxGeometry(s, 0.12, s), matBlack);
      brace.position.y = cy;
      wmGrp.add(brace);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 8), matBlack);
    hub.rotation.x = Math.PI * 0.5;
    hub.position.set(0, 14.2, 0.2);
    wmGrp.add(hub);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 2.2), matRed);
    tail.position.set(0, 14.2, -1.6);
    wmGrp.add(tail);

    const rotor = new THREE.Group();
    rotor.position.set(0, 14.2, 0.85);
    const bladeGeo = new THREE.BoxGeometry(0.32, 2.65, 0.05);
    for (let b = 0; b < 10; b++) {
      const ang = (b / 10) * Math.PI * 2;
      const piv = new THREE.Group();
      piv.rotation.z = ang;
      const blade = new THREE.Mesh(bladeGeo, matSiloMetal);
      blade.position.y = 1.45;
      blade.rotation.y = 0.28;
      piv.add(blade);
      rotor.add(piv);
    }
    wmGrp.add(rotor);
    this.windmillRotor = rotor;
    grp.add(wmGrp);
    this._addCollider(this.cfg.x + wmX, this.cfg.z + wmZ, 1.4, 1.4, 15.0, "windmill");

    // 8. WOODEN CHICKEN COOP & SHEEP WATER TROUGH
    const coopX = shopX - 13.5, coopZ = shopZ + 9.5;
    const coop = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.0, 2.6), matOak);
    coop.position.set(coopX, 1.2, coopZ);
    coop.castShadow = true;
    grp.add(coop);
    const coopRoof = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 3.0), matRed);
    coopRoof.position.set(coopX, 2.35, coopZ);
    coopRoof.rotation.x = 0.16;
    grp.add(coopRoof);
    const coopRamp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.10, 1.6), matDarkWood);
    coopRamp.position.set(coopX, 0.45, coopZ + 1.8);
    coopRamp.rotation.x = 0.45;
    grp.add(coopRamp);
    this._addCollider(this.cfg.x + coopX, this.cfg.z + coopZ, 2.0, 1.5, 2.5, "chicken_coop");

    // Galvanized Water Trough for the Sheep
    const trough = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.85, 1.15), matSiloMetal);
    trough.position.set(-10, 0.42, 22);
    grp.add(trough);
    const tWater = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.12, 0.92), matWater);
    tWater.position.set(-10, 0.80, 22);
    grp.add(tWater);
    this._addCollider(this.cfg.x - 10, this.cfg.z + 22, 2.0, 0.7, 1.0, "water_trough");

    // 9. DETAILED "LAMBORGHINI" GIANT WHITE FARM TRACTOR PROP
    const tr = new THREE.Group();
    tr.position.set(shopX + 17, 0, shopZ - 2);
    tr.rotation.y = -0.5;

    const tChassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 4.8), matBlack);
    tChassis.position.set(0, 1.25, 0.3);
    tr.add(tChassis);
    const tHood = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.75, 3.4), matLamboWht);
    tHood.position.set(0, 2.15, 1.25);
    tHood.castShadow = true;
    tr.add(tHood);
    const tGrille = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.25, 0.16), matBlack);
    tGrille.position.set(0, 2.05, 2.96);
    tr.add(tGrille);
    for (const hxL of [-0.68, 0.68]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.12), matWin);
      hl.position.set(hxL, 1.85, 3.0);
      tr.add(hl);
    }
    // Front suitcase weights
    const fWeights = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.55), matStoneDark);
    fWeights.position.set(0, 1.25, 3.15);
    tr.add(fWeights);
    // Tall chrome exhaust stack
    const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.5, 8), matSilver);
    exh.position.set(1.15, 3.3, 0.35);
    tr.add(exh);
    // Panoramic Cab + White Roof + Amber Flashing Beacon
    const tCab = new THREE.Mesh(new THREE.BoxGeometry(2.35, 2.15, 2.2), matGlass);
    tCab.position.set(0, 3.25, -1.15);
    tCab.castShadow = true;
    tr.add(tCab);
    const tRoof = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.28, 2.55), matLamboWht);
    tRoof.position.set(0, 4.42, -1.15);
    tr.add(tRoof);
    const tBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 8), matAmber);
    tBeacon.position.set(0.85, 4.70, -0.35);
    tr.add(tBeacon);

    const bigWheelGeo = new THREE.CylinderGeometry(1.62, 1.62, 0.90, 14);
    bigWheelGeo.rotateZ(Math.PI / 2);
    const bigRimGeo = new THREE.CylinderGeometry(0.82, 0.82, 0.94, 10);
    bigRimGeo.rotateZ(Math.PI / 2);
    const smWheelGeo = new THREE.CylinderGeometry(1.08, 1.08, 0.68, 12);
    smWheelGeo.rotateZ(Math.PI / 2);
    const smRimGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.72, 10);
    smRimGeo.rotateZ(Math.PI / 2);

    for (const sx of [-1.52, 1.52]) {
      const rw = new THREE.Mesh(bigWheelGeo, matBlack);
      rw.position.set(sx, 1.62, -1.35);
      rw.castShadow = true;
      tr.add(rw);
      const rr = new THREE.Mesh(bigRimGeo, matSilver);
      rr.position.set(sx, 1.62, -1.35);
      tr.add(rr);
      const fw = new THREE.Mesh(smWheelGeo, matBlack);
      fw.position.set(sx, 1.08, 2.15);
      fw.castShadow = true;
      tr.add(fw);
      const fr = new THREE.Mesh(smRimGeo, matSilver);
      fr.position.set(sx, 1.08, 2.15);
      tr.add(fr);
    }
    grp.add(tr);
    this.parkedTractorMesh = tr;
    this.tractorWorldX = this.cfg.x + shopX + 17;
    this.tractorWorldZ = this.cfg.z + shopZ - 2;
    this.tractorTaken = false;
    this.tractorCollider = this._addCollider(this.tractorWorldX, this.tractorWorldZ, 2.4, 3.2, 4.8, "lambo_tractor");

    // 10. GOLDEN ROUND HAY BALE STACKS SCATTERED ACROSS THE PASTURES
    const baleCoords = [
      [-22, 34], [-18, 38], [-25, 42], [-21, 38],
      [44, 24], [49, 28], [46, 26],
      [62, 12], [-58, 22], [18, 48], [22, 51], [-42, 48]
    ];
    for (let bi = 0; bi < baleCoords.length; bi++) {
      const [bx, bz] = baleCoords[bi];
      const stacked = (bi === 3 || bi === 6);
      const bale = new THREE.Mesh(baleGeo, matHay);
      bale.position.set(bx, stacked ? 3.15 : 1.15, bz);
      bale.rotation.y = bx * 0.2;
      bale.castShadow = true;
      grp.add(bale);
      if (!stacked) {
        this._addCollider(this.cfg.x + bx, this.cfg.z + bz, 1.25, 1.25, 2.3, "hay_bale");
      }
    }

    // 11. SANCTUARY PERIMETER WOODEN PADDOCK FENCE + GRAND EAST ENTRANCE ARCHWAY
    const segs = 40;
    const rF = this.cfg.radius - 10;
    const postGeo = new THREE.BoxGeometry(0.28, 1.75, 0.28);
    const railGeo = new THREE.BoxGeometry(25.5, 0.18, 0.14);
    for (let i = 0; i < segs; i++) {
      const ang = (i / segs) * Math.PI * 2;
      if (Math.abs(ang) < 0.24 || Math.abs(ang - Math.PI * 2) < 0.24 || Math.abs(ang - Math.PI * 1.5) < 0.24) continue;
      const fx = Math.cos(ang) * rF;
      const fz = Math.sin(ang) * rF;
      const fSec = new THREE.Group();
      fSec.position.set(fx, 0, fz);
      fSec.rotation.y = -ang + Math.PI * 0.5;
      const post = new THREE.Mesh(postGeo, matFence); post.position.y = 0.85; fSec.add(post);
      const r1 = new THREE.Mesh(railGeo, matFence); r1.position.y = 1.32; fSec.add(r1);
      const r2 = new THREE.Mesh(railGeo, matFence); r2.position.y = 0.76; fSec.add(r2);
      grp.add(fSec);
    }

    // Timber Entrance Archway on East Driveway
    const gateX = rF - 1.5;
    const archGrp = new THREE.Group();
    archGrp.position.set(gateX, 0, 0);
    archGrp.rotation.y = Math.PI * 0.5;
    for (const gx of [-6.4, 6.4]) {
      const gPier = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 1.1), matStone);
      gPier.position.set(gx, 1.1, 0);
      archGrp.add(gPier);
      const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.42, 6.2, 0.42), matDarkWood);
      gPost.position.set(gx, 3.1, 0);
      gPost.castShadow = true;
      archGrp.add(gPost);
      const gLamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.32), matWin);
      gLamp.position.set(gx, 2.45, 0);
      archGrp.add(gLamp);
      this._addCollider(this.cfg.x + gateX, this.cfg.z + gx, 0.75, 0.75, 6.2, "gate_post");
    }
    const gBeam = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.55, 0.55), matDarkWood);
    gBeam.position.set(0, 6.0, 0);
    archGrp.add(gBeam);
    const gateSignMat = new THREE.MeshBasicMaterial({ map: this._createGateArchSignTexture() });
    const gSign = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.85, 0.24), [
      matDarkWood, matDarkWood, matDarkWood, matDarkWood, gateSignMat, gateSignMat
    ]);
    gSign.position.set(0, 5.1, 0);
    archGrp.add(gSign);
    grp.add(archGrp);

    // 12. GREEN SANCTUARY SAFE-ZONE REPAIR PAD NEXT TO FAT APE
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.16, 10.5),
      new THREE.MeshStandardMaterial({ color: 0x38b000, emissive: 0x144500, roughness: 0.7 })
    );
    pad.position.set(shopX, 0.09, shopZ + 7.5);
    grp.add(pad);

    // 13. EXPANDED 1000-ACRE ESTATE DETAILS (#10): TWIN GRAIN SILOS, GREENHOUSE, DUTCH BARN, MACHINERY SHED, HAY PYRAMIDS, DUCK POND & ORCHARD!
    {
    const matSilo = new THREE.MeshStandardMaterial({ color: 0x8b959e, roughness: 0.42, metalness: 0.72 });
    const matGlassGH = new THREE.MeshStandardMaterial({ color: 0xbde0fe, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.52 });
    const matHayBale = new THREE.MeshStandardMaterial({ color: 0xd4a843, roughness: 0.94 });
    const matPond = new THREE.MeshStandardMaterial({ color: 0x266178, roughness: 0.18, metalness: 0.25 });
    const matLeaf = new THREE.MeshStandardMaterial({ color: 0x3d7a36, roughness: 0.88 });
    const matRedRoof = new THREE.MeshStandardMaterial({ color: 0x7c2d22, roughness: 0.78 });

    // Twin Tall Corrugated Grain Silos + Overhead Catwalk (NW Courtyard)
    for (let si = 0; si < 2; si++) {
      const sx = -46 - si * 12, sz = -34;
      const silo = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 15.5, 16), matSilo);
      silo.position.set(sx, 7.75, sz); silo.castShadow = true; grp.add(silo);
      const sCap = new THREE.Mesh(new THREE.ConeGeometry(4.9, 3.4, 16), matSilo);
      sCap.position.set(sx, 17.2, sz); grp.add(sCap);
      this._addCollider(this.cfg.x + sx, this.cfg.z + sz, 4.8, 4.8, 17.5, "grain_silo");
    }
    const catwalk = new THREE.Mesh(new THREE.BoxGeometry(12.5, 0.45, 1.4), matSilo);
    catwalk.position.set(-52, 15.6, -34); grp.add(catwalk);

    // Glass & Timber Greenhouse (South of Farm Shop)
    const ghX = 48, ghZ = 42;
    const ghWall = new THREE.Mesh(new THREE.BoxGeometry(16, 3.6, 9), matGlassGH);
    ghWall.position.set(ghX, 2.2, ghZ); grp.add(ghWall);
    const ghBase = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.9, 9.4), matStone);
    ghBase.position.set(ghX, 0.45, ghZ); grp.add(ghBase);
    const ghRoof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.6, 4), matGlassGH);
    ghRoof.rotation.y = Math.PI * 0.25; ghRoof.scale.set(1.75, 1, 0.95);
    ghRoof.position.set(ghX, 5.2, ghZ); grp.add(ghRoof);
    this._addCollider(this.cfg.x + ghX, this.cfg.z + ghZ, 8.3, 4.8, 6.2, "greenhouse");

    // Second Big Dutch Hay Barn + Machinery Shed (West & North Pastures)
    const barns = [
      { x: -82, z: 38, w: 24, d: 14, h: 9.2, lbl: "dutch_hay_barn" },
      { x: 18,  z: -78, w: 20, d: 11, h: 6.4, lbl: "machinery_shed" }
    ];
    for (const bn of barns) {
      const bBody = new THREE.Mesh(new THREE.BoxGeometry(bn.w, bn.h * 0.68, bn.d), matDarkWood);
      bBody.position.set(bn.x, bn.h * 0.34, bn.z); bBody.castShadow = true; grp.add(bBody);
      const bRoof = new THREE.Mesh(new THREE.BoxGeometry(bn.w + 1.4, 0.65, bn.d + 1.4), matRedRoof);
      bRoof.position.set(bn.x, bn.h * 0.72, bn.z); grp.add(bRoof);
      this._addCollider(this.cfg.x + bn.x, this.cfg.z + bn.z, bn.w * 0.5 + 0.4, bn.d * 0.5 + 0.4, bn.h, bn.lbl);
    }

    // Stacked Round Hay Bale Pyramids scattered across the fields (collidable!)
    const haySpots = [[-64, 58], [-95, 18], [62, -54], [92, 28], [-32, -92], [115, -24]];
    const baleGeo = new THREE.CylinderGeometry(1.15, 1.15, 1.8, 12);
    baleGeo.rotateZ(Math.PI * 0.5);
    for (const [hx, hz] of haySpots) {
      for (let b = 0; b < 3; b++) {
        const b1 = new THREE.Mesh(baleGeo, matHayBale);
        b1.position.set(hx + (b - 1) * 2.1, 1.15, hz); b1.castShadow = true; grp.add(b1);
      }
      const bTop = new THREE.Mesh(baleGeo, matHayBale);
      bTop.position.set(hx, 3.05, hz); grp.add(bTop);
      this._addCollider(this.cfg.x + hx, this.cfg.z + hz, 3.3, 1.3, 4.1, "hay_pyramid");
    }

    // Cotswold Dry-Stone Paddock Walls (collidable!)
    const wallRuns = [
      { x: -18, z: 62, w: 46, d: 1.1 },
      { x: 68,  z: -16, w: 1.1, d: 44 },
      { x: -108, z: -20, w: 1.1, d: 52 }
    ];
    for (const wr of wallRuns) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(wr.w, 1.35, wr.d), matStone);
      wall.position.set(wr.x, 0.68, wr.z); wall.castShadow = true; grp.add(wall);
      this._addCollider(this.cfg.x + wr.x, this.cfg.z + wr.z, wr.w * 0.5, wr.d * 0.5, 1.4, "stone_wall");
    }

    // Farm Duck Pond + Wooden Jetty (SE Meadow)
    const pond = new THREE.Mesh(new THREE.CircleGeometry(18, 22), matPond);
    pond.rotation.x = -Math.PI * 0.5; pond.position.set(78, 0.08, 72); grp.add(pond);
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 9.0), matFence);
    jetty.position.set(78, 0.42, 57); grp.add(jetty);

    // Cotswold Apple Orchard (NE Fields)
    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.38, 3.2, 7);
    const crownGeo = new THREE.DodecahedronGeometry(2.4, 1);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const tx = 84 + col * 14, tz = -68 - row * 14;
        const tr = new THREE.Mesh(trunkGeo, matDarkWood);
        tr.position.set(tx, 1.6, tz); grp.add(tr);
        const cr = new THREE.Mesh(crownGeo, matLeaf);
        cr.position.set(tx, 4.2, tz); grp.add(cr);
        this._addCollider(this.cfg.x + tx, this.cfg.z + tz, 0.55, 0.55, 4.5, "orchard_tree");
      }
    }
    }

    this.world.rootGroup.add(grp);
    this.farmGroup = grp;
    if (this.world.registerStaticCullGroup) {
      const farmSkip = new Set();
      if (this.windmillRotor) farmSkip.add(this.windmillRotor);
      if (this.buntingFlags) for (const bf of this.buntingFlags) if (bf) farmSkip.add(bf.mesh || bf);
      this.world.registerStaticCullGroup(grp, this.cfg.x, this.cfg.z, 1900, farmSkip);
    }
  }

  _buildFatApeMesh() {
    const root = new THREE.Group();
    const bodyGrp = new THREE.Group();
    root.add(bodyGrp);

    const matSkin      = new THREE.MeshStandardMaterial({ color: 0xe6b894, roughness: 0.76 });
    const matFace      = new THREE.MeshStandardMaterial({ map: this._createFatApeFaceTexture(), roughness: 0.74, metalness: 0.02 });
    const matHair      = new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.90 });
    const matTorso     = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._createFatApeJacketTexture(), roughness: 0.85 });
    const matDenim     = new THREE.MeshStandardMaterial({ color: 0x2d4e78, roughness: 0.86 });
    const matJeans     = new THREE.MeshStandardMaterial({ color: 0x223654, roughness: 0.92 });
    const matBoots     = new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.90 });
    const matBelt      = new THREE.MeshStandardMaterial({ color: 0x241a14, roughness: 0.78 });
    const matBuckle    = new THREE.MeshStandardMaterial({ color: 0xc8a951, roughness: 0.32, metalness: 0.78 });
    const matEyeNormal = new THREE.MeshBasicMaterial({ color: 0x1a1e24 });

    // Articulated Pelvis -> Torso (Matches avatar_builder.js hierarchy, slightly portlier Clarkson build!)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.78, 0);
    bodyGrp.add(pelvis);

    const torsoPiv = new THREE.Group();
    torsoPiv.position.set(0, 0.04, 0);
    pelvis.add(torsoPiv);

    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.20, 0.30), matJeans);
    hips.position.y = 0.02;
    hips.castShadow = true;
    pelvis.add(hips);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.64, 8), matTorso);
    torso.scale.set(1.12, 1, 0.82);
    torso.position.y = 0.35;
    torso.rotation.y = Math.PI; // Faces +Z with exposed light-blue shirt & denim lapels
    torso.castShadow = true;
    torsoPiv.add(torso);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.07, 10), matDenim);
    collar.position.set(0, 0.66, 0);
    torsoPiv.add(collar);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.068, 0.34), matBelt);
    belt.position.set(0, 0.03, 0);
    torsoPiv.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.032), matBuckle);
    buckle.position.set(0, 0.03, 0.175);
    torsoPiv.add(buckle);

    // Neck + Head + Lit Clarkson Face + Curly Silver-Grey Hair + Glowing Rage Eyes Overlay
    const headPiv = new THREE.Group();
    headPiv.position.set(0, 0.70, 0);
    torsoPiv.add(headPiv);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.088, 0.10, 8), matSkin);
    neck.position.y = 0.02;
    headPiv.add(neck);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.31, 0.32, 0.31),
      [matSkin, matSkin, matSkin, matSkin, matFace, matSkin]
    );
    head.position.y = 0.19;
    head.castShadow = true;
    headPiv.add(head);

    // Curly voluminous silver-grey hair crown + side curls
    const hairMain = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), matHair);
    hairMain.scale.set(1.08, 0.62, 1.08);
    hairMain.position.set(0, 0.36, -0.02);
    headPiv.add(hairMain);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.20, 0.11), matHair);
    hairBack.position.set(0, 0.24, -0.14);
    headPiv.add(hairBack);
    for (const sx of [-0.155, 0.155]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 6), matHair);
      puff.position.set(sx, 0.30, -0.02);
      headPiv.add(puff);
    }

    // Separate rage-eye overlay meshes (hidden when calm, blazing red when raging!)
    const rageEyes = new THREE.Group();
    const eyeGeo = new THREE.BoxGeometry(0.062, 0.044, 0.03);
    const eyeL = new THREE.Mesh(eyeGeo, matEyeNormal);
    eyeL.position.set(0.072, 0.21, 0.155);
    const eyeR = new THREE.Mesh(eyeGeo, matEyeNormal);
    eyeR.position.set(-0.072, 0.21, 0.155);
    rageEyes.add(eyeL, eyeR);
    rageEyes.visible = false;
    headPiv.add(rageEyes);

    // Rounded Shoulder Caps + Articulated Arms (+X = Left, -X = Right per avatar_builder.js!)
    const shoulderX = 0.38;
    const shGeo = new THREE.SphereGeometry(0.105, 8, 6);
    for (const sx of [-shoulderX + 0.01, shoulderX - 0.01]) {
      const shCap = new THREE.Mesh(shGeo, matDenim);
      shCap.position.set(sx, 0.57, 0);
      shCap.castShadow = true;
      torsoPiv.add(shCap);
    }

    const makeArm = (sx) => {
      const arm = new THREE.Group();
      arm.position.set(sx, 0.57, 0);
      arm.rotation.order = "YXZ";
      torsoPiv.add(arm);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.29, 0.17), matDenim);
      upper.position.y = -0.145;
      upper.castShadow = true;
      arm.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.29;
      arm.add(elbow);
      const fore = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.29, 0.16), matDenim);
      fore.position.y = -0.145;
      fore.castShadow = true;
      elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.14), matSkin);
      hand.position.y = -0.31;
      hand.castShadow = true;
      elbow.add(hand);
      return { arm, elbow };
    };
    const _armL = makeArm( shoulderX);
    const _armR = makeArm(-shoulderX);

    // Articulated Legs with Knees & Sturdy Farm Boots
    const makeLeg = (lx) => {
      const hip = new THREE.Group();
      hip.position.set(lx, -0.02, 0);
      pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.37, 0.21), matJeans);
      thigh.position.y = -0.185;
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.37;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.37, 0.19), matJeans);
      shin.position.y = -0.185;
      shin.castShadow = true;
      knee.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.29), matBoots);
      boot.position.set(0, -0.35, 0.045);
      boot.castShadow = true;
      knee.add(boot);
      return { hip, knee };
    };
    const _legL = makeLeg( 0.155);
    const _legR = makeLeg(-0.155);

    // Trusty Fat Ape Mechanic Hammer mounted in Right Hand (elbowR)!
    const hammerGrp = new THREE.Group();
    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.032, 0.56, 7),
      new THREE.MeshStandardMaterial({ color: 0x7c5330, roughness: 0.85 })
    );
    handle.rotation.x = Math.PI * 0.5;
    handle.position.set(0, 0, 0.18);
    hammerGrp.add(handle);
    const hHead = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.12, 0.13),
      new THREE.MeshStandardMaterial({ color: 0x555c63, metalness: 0.72, roughness: 0.35 })
    );
    hHead.position.set(0, 0, 0.44);
    hammerGrp.add(hHead);
    hammerGrp.position.set(0, -0.30, 0.04);
    _armR.elbow.add(hammerGrp);

    // Jeremy Clarkson is tall (~1.96m) & broad -> 1.04x width, 1.03x height over 1:1 base!
    bodyGrp.scale.set(1.04, 1.03, 1.04);

    const tag = KK.VehicleBuilder.createNameSprite("FAT APE", "#88ff99");
    tag.position.set(0, 2.45, 0);
    root.add(tag);

    this.scene.add(root);
    this.fatApe.mesh = root;
    this.fatApe.parts = {
      armL: _armL.arm,
      armR: _armR.arm,
      legL: _legL.hip,
      legR: _legR.hip,
      matEyeNormal,
      rageEyes,
      tag
    };
    this.fatApe.rig = {
      pelvis,
      torsoPiv,
      headPiv,
      armL: _armL.arm,
      elbowL: _armL.elbow,
      armR: _armR.arm,
      elbowR: _armR.elbow,
      legL: _legL.hip,
      kneeL: _legL.knee,
      legR: _legR.hip,
      kneeR: _legR.knee,
      rageEyes
    };
  }

  _spawnSheep() {
    const matWool = new THREE.MeshStandardMaterial({ color: 0xf4f2eb, roughness: 0.96 });
    const matFace = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.92 });
    const bodyGeo = new THREE.BoxGeometry(0.76, 0.64, 1.15);
    const puffGeo = new THREE.SphereGeometry(0.46, 8, 8);
    const headGeo = new THREE.BoxGeometry(0.36, 0.34, 0.46);
    const earGeo  = new THREE.BoxGeometry(0.18, 0.08, 0.12);
    const legGeo  = new THREE.BoxGeometry(0.11, 0.52, 0.11);

    for (let i = 0; i < this.cfg.sheepCount; i++) {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, matWool);
      body.position.y = 0.78;
      body.castShadow = true;
      grp.add(body);
      const puff = new THREE.Mesh(puffGeo, matWool);
      puff.scale.set(1.0, 0.85, 1.35);
      puff.position.y = 0.82;
      grp.add(puff);

      const headPiv = new THREE.Group();
      headPiv.position.set(0, 0.94, 0.54);
      const head = new THREE.Mesh(headGeo, matFace);
      head.position.set(0, 0.02, 0.16);
      headPiv.add(head);
      for (const ex of [-0.20, 0.20]) {
        const ear = new THREE.Mesh(earGeo, matFace);
        ear.position.set(ex, 0.10, 0.10);
        ear.rotation.z = ex > 0 ? -0.35 : 0.35;
        headPiv.add(ear);
      }
      grp.add(headPiv);

      const legs = [];
      for (const [lx, lz] of [[-0.24, 0.36], [0.24, 0.36], [-0.24, -0.36], [0.24, -0.36]]) {
        const legPiv = new THREE.Group();
        legPiv.position.set(lx, 0.52, lz);
        const leg = new THREE.Mesh(legGeo, matFace);
        leg.position.y = -0.26;
        legPiv.add(leg);
        grp.add(legPiv);
        legs.push(legPiv);
      }

      const ang = (i / this.cfg.sheepCount) * Math.PI * 2 + 0.3;
      const rad = 32 + (i % 4) * 26;
      const gx = this.cfg.x + Math.cos(ang) * rad;
      const gz = this.cfg.z + Math.sin(ang) * rad;
      const gy = this.world.getTerrainInfo(gx, gz, false).height;
      this.scene.add(grp);
      this.sheep.push({
        idx: i, baseGx: gx, baseGz: gz, gx, gy, gz,
        knockX: 0, knockZ: 0, yaw: ang,
        hitCd: 0, mesh: grp, headPiv, legs
      });
    }
  }

  _spawnChickens() {
    const matWhite = new THREE.MeshStandardMaterial({ color: 0xf5f2e9, roughness: 0.92 });
    const matBrown = new THREE.MeshStandardMaterial({ color: 0x9c5a2d, roughness: 0.92 });
    const matComb  = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.75 });
    const matBeak  = new THREE.MeshStandardMaterial({ color: 0xf4a261, roughness: 0.80 });
    const bodyGeo  = new THREE.BoxGeometry(0.24, 0.22, 0.34);
    const headGeo  = new THREE.BoxGeometry(0.14, 0.16, 0.16);
    const combGeo  = new THREE.BoxGeometry(0.04, 0.08, 0.12);
    const beakGeo  = new THREE.ConeGeometry(0.035, 0.09, 4);
    beakGeo.rotateX(Math.PI * 0.5);

    const coopWorldX = this.cfg.shopX - 13.5;
    const coopWorldZ = this.cfg.shopZ + 12.5;
    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const mat = (i % 3 === 0) ? matBrown : matWhite;
      const body = new THREE.Mesh(bodyGeo, mat);
      body.position.y = 0.22;
      grp.add(body);
      const head = new THREE.Mesh(headGeo, mat);
      head.position.set(0, 0.36, 0.16);
      grp.add(head);
      const comb = new THREE.Mesh(combGeo, matComb);
      comb.position.set(0, 0.46, 0.16);
      grp.add(comb);
      const beak = new THREE.Mesh(beakGeo, matBeak);
      beak.position.set(0, 0.35, 0.27);
      grp.add(beak);

      const ang = (i / 8) * Math.PI * 2;
      const rad = 2.5 + (i % 3) * 2.2;
      const gx = coopWorldX + Math.cos(ang) * rad;
      const gz = coopWorldZ + Math.sin(ang) * rad;
      this.scene.add(grp);
      this.chickens.push({ idx: i, baseGx: gx, baseGz: gz, mesh: grp });
    }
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
      if (!c.active) continue;
      if (vy > baseH + c.height + 1.2) continue;

      const closestX = Math.max(c.minX, Math.min(vx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(vz, c.maxZ));
      const dx = vx - closestX;
      const dz = vz - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq >= rad * rad) continue;

      let nx = 0, nz = 0, pen = 0;
      if (distSq > 0.0001) {
        const dist = Math.sqrt(distSq);
        nx = dx / dist;
        nz = dz / dist;
        pen = rad - dist;
      } else {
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
              if (game.audio && game.audio.playImpact) game.audio.playImpact(Math.min(1, impactSpd / 20));
              if (game.particles && game.particles.emitCrashBurst) {
                game.particles.emitCrashBurst(closestX, vy + 0.9, closestZ, 0.8, "gravel", game.weather ? game.weather.weather : "clear");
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
      if (!c.active) continue;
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

  triggerRage(ui, audio, targetPeerId = null, broadcastGame = null, sheepIdx = -1, knockX = 0, knockZ = 0) {
    this.rageMode = true;
    this.rageTimer = 22.0;
    this.rageTargetPeerId = targetPeerId;
    this.fatApe.parts.matEyeNormal.color.setHex(0xff1111);
    if (this.fatApe.parts.rageEyes) this.fatApe.parts.rageEyes.visible = true;
    if (audio) audio.playFatApeRage();
    if (ui && !targetPeerId) ui.toast('FAT APE: "YOU ABSOLUTE MUPPET!! YOU RAN OVER MY SHEEP!!"', true);
    if (broadcastGame && broadcastGame.network) {
      broadcastGame.network.send({
        type: "fat_ape_event", action: "rage",
        targetPeerId: broadcastGame.network.peerId,
        callsign: broadcastGame.network.callsign,
        sheepIdx, knockX: +knockX.toFixed(1), knockZ: +knockZ.toFixed(1)
      });
    }
  }

  applyRemoteEvent(msg, game) {
    if (!msg || !msg.action) return;
    if (msg.action === "rage") {
      if (typeof msg.sheepIdx === "number" && this.sheep[msg.sheepIdx]) {
        this.sheep[msg.sheepIdx].knockX = msg.knockX || 4;
        this.sheep[msg.sheepIdx].knockZ = msg.knockZ || 4;
      }
      const d = game && game.vehicle ? Math.hypot(game.vehicle.pos.x - this.cfg.x, game.vehicle.pos.z - this.cfg.z) : 9999;
      this.triggerRage(null, d < 420 && game ? game.audio : null, msg.peerId || msg.targetPeerId, null);
      if (d < 420 && game && game.ui) {
        game.ui.toast(`FAT APE: "${msg.callsign || "YOU MUPPET"} RAN OVER MY SHEEP!!" (3.2x RAGE MODE!)`, true);
      }
    } else if (msg.action === "yeet") {
      this.rageMode = false;
      this.rageTimer = 0;
      this.rageTargetPeerId = null;
      this.fatApe.parts.matEyeNormal.color.setHex(0x1a1e24);
      if (this.fatApe.parts.rageEyes) this.fatApe.parts.rageEyes.visible = false;
      const d = game && game.vehicle ? Math.hypot(game.vehicle.pos.x - (msg.x || this.cfg.x), game.vehicle.pos.z - (msg.z || this.cfg.z)) : 9999;
      if (d < 480 && game) {
        if (game.audio) { game.audio.playFatApeRage(); game.audio.playImpact(1.0); }
        if (game.particles) game.particles.emitCrashBurst(msg.x || this.cfg.x, msg.y || 10, msg.z || this.cfg.z, 1.6, "gravel", "clear");
        game.ui.toast(`FAT APE YEETED ${msg.callsign || "A COMRADE"} 400m OFF HIS FARM!!`, true);
      }
    } else if (msg.action === "tractor") {
      this.tractorTaken = true;
      if (this.parkedTractorMesh) this.parkedTractorMesh.visible = false;
      if (this.tractorCollider) this.tractorCollider.active = false;
    }
  }

  repairPlayerVehicle(game) {
    if (this.rageMode) {
      game.ui.toast('FAT APE: "FIX YOUR CAR?! AFTER WHAT YOU DID TO MY SHEEP?!"', true);
      return;
    }
    const vs = game.vehicle.vState, spec = game.vehicle.spec;
    for (const pid of Object.keys(KK.PARTS_CATALOG)) vs.parts[pid].hp = 100;
    vs.health.mudClog = 0; vs.health.tieRodBias = 0; vs.health.tires = 100; vs.burnedOut = false; vs.health.body = 100;
    vs.health.headlightL = 100; vs.health.headlightR = 100;
    for (let i = 0; i < vs.blownTires.length; i++) { vs.blownTires[i] = false; vs.tiresHP[i] = 100; }
    vs.spareTires = spec.wheels.length >= 6 ? 3 : 2;
    vs.fuel = spec.fuelCapacity;
    vs.dirtLevel = 0;
    game.flareCount = 6;
    game.vehicle.hydrolocked = false;
    game.vehicle.engineRunning = game.vehicle.ignitionOn;
    game.vehicle.coolantTemp = 82;
    game.audio.playWrench();
    game._saveProgress(true);
    const quip = this.quips[Math.floor(Math.random() * this.quips.length)];
    game.ui.toast(`FAT APE (FREE REPAIR): "${quip}"`);
  }

  isNearFatApe(gx, gz) {
    if (this.rageMode) return false;
    return Math.hypot(gx - this.fatApe.gx, gz - this.fatApe.gz) < 13.5;
  }

  isNearLamboTractor(gx, gz) {
    if (this.tractorTaken) return false;
    return Math.hypot(gx - this.tractorWorldX, gz - this.tractorWorldZ) < 9.5;
  }

  borrowLamboTractor(game) {
    if (this.tractorTaken) return;
    this.tractorTaken = true;
    if (this.parkedTractorMesh) this.parkedTractorMesh.visible = false;
    if (this.tractorCollider) this.tractorCollider.active = false;
    if (!game.ownedVehicles.lambo_tractor) {
      game.ownedVehicles.lambo_tractor = KK.createDefaultVehicleState("lambo_tractor");
    }
    game.switchVehicle("lambo_tractor", false);
    const ty = this.world.getTerrainInfo(this.tractorWorldX, this.tractorWorldZ, true).height;
    game.vehicle.pos.set(this.tractorWorldX, ty + 1.4, this.tractorWorldZ);
    game.vehicle.vel.set(0, 0, 0);
    game.onFoot = false;
    game.localAvatar.visible = false;
    game._saveProgress(true);
    if (game.network) game.network.send({ type: "fat_ape_event", action: "tractor", callsign: game.network.callsign });
    game.ui.toast('FAT APE: "Careful with my Lamborghini!! It\'s a bit wide for the barn door!"');
  }

  update(dt, vehicle, particles, audio, ui, game, focusGx, focusGz) {
    if (this._hitCooldown > 0) this._hitCooldown = Math.max(0, this._hitCooldown - dt);

    const px = (typeof focusGx === "number") ? focusGx : vehicle.pos.x;
    const py = vehicle.pos.y;
    const pz = (typeof focusGz === "number") ? focusGz : vehicle.pos.z;
    const distToFarm = Math.hypot(px - this.cfg.x, pz - this.cfg.z);
    if (this.yeetCooldown > 0) this.yeetCooldown -= dt;

    // Register farmstead colliders in world.buildingColliders once (#2, #15)
    if (!this._worldCollidersRegistered && this.world && Array.isArray(this.world.buildingColliders) && Array.isArray(this.colliders)) {
      this._worldCollidersRegistered = true;
      for (const c of this.colliders) {
        this.world.buildingColliders.push({
          minX: c.minX, maxX: c.maxX, minZ: c.minZ, maxZ: c.maxZ,
          yMin: (c.yMin !== undefined ? c.yMin : -10), yMax: (c.yMax !== undefined ? c.yMax : 26),
          label: "Fat Ape's Farm"
        });
      }
    }
    // 0. Resolve Farmstead Collisions when inside or near the sanctuary
    if (distToFarm < this.cfg.radius + 35) {
      this.resolveVehicleCollision(vehicle, game);
      if (game && game.onFoot && game.playerFoot) {
        this.resolveFootCollision(game.playerFoot, 0.55);
      }
    }

    const nowS = performance.now() * 0.001;

    // Animate Spinning Windmill & Fluttering Barn Bunting when within sight
    if (distToFarm < 420) {
      if (this.windmillRotor) this.windmillRotor.rotation.z -= dt * 1.65;
      for (let i = 0; i < this.buntingFlags.length; i++) {
        const bf = this.buntingFlags[i];
        bf.mesh.rotation.x = Math.PI + Math.sin(nowS * 3.8 + bf.phase) * 0.24;
      }
    }

    // 1. Update Grazing Sheep & Pecking Chickens (only active within 360m for performance!)
    if (distToFarm < 360) {
      this.bleatTimer -= dt;
      if (this.bleatTimer <= 0 && distToFarm < 190) {
        this.bleatTimer = 5.5 + Math.random() * 8.0;
        if (audio) audio.playSheepBleat();
      }
      const epochS = Date.now() * 0.001;
      for (const sh of this.sheep) {
        if (sh.hitCd > 0) sh.hitCd -= dt;
        const f1 = 0.09 + (sh.idx % 4) * 0.023;
        const f2 = 0.07 + (sh.idx % 3) * 0.029;
        const ph = sh.idx * 1.93;
        const ox = Math.sin(epochS * f1 + ph) * 11.5;
        const oz = Math.cos(epochS * f2 + ph * 1.3) * 11.5;
        const vxS = Math.cos(epochS * f1 + ph) * 11.5 * f1;
        const vzS = -Math.sin(epochS * f2 + ph * 1.3) * 11.5 * f2;
        sh.knockX *= Math.exp(-dt * 0.45);
        sh.knockZ *= Math.exp(-dt * 0.45);
        sh.gx = sh.baseGx + ox + sh.knockX;
        sh.gz = sh.baseGz + oz + sh.knockZ;
        sh.yaw = Math.atan2(vxS, vzS);

        sh.gy = this.world.getTerrainInfo(sh.gx, sh.gz, false).height;
        this.world.toLocal(sh.gx, sh.gy, sh.gz, sh.mesh.position);
        sh.mesh.rotation.y = sh.yaw;
        sh.mesh.visible = true;

        // Lively sheep leg walk & grazing head bob
        const walkSw = Math.sin(nowS * 5.2 + sh.idx * 1.7) * 0.34;
        if (sh.legs && sh.legs.length === 4) {
          sh.legs[0].rotation.x =  walkSw;
          sh.legs[1].rotation.x = -walkSw;
          sh.legs[2].rotation.x = -walkSw;
          sh.legs[3].rotation.x =  walkSw;
        }
        if (sh.headPiv) {
          const graze = Math.max(0, Math.sin(nowS * 0.7 + sh.idx * 2.1));
          sh.headPiv.rotation.x = graze * 0.55;
        }

        // CHECK IF PLAYER RAN OVER A SHEEP!
        const dHit = Math.hypot(sh.gx - vehicle.pos.x, sh.gz - vehicle.pos.z);
        if (dHit < (vehicle.spec.bodyWidth * 0.65 + 0.65) && vehicle.speedKmh > 9 && sh.hitCd <= 0 && Math.abs(sh.gy - py) < 2.5) {
          sh.hitCd = 6.0;
          if (audio) { audio.playSheepBleat(); audio.playImpact(0.55); }
          const kx = (Math.random() - 0.5) * 9, kz = (Math.random() - 0.5) * 9;
          sh.knockX += kx; sh.knockZ += kz;
          this.triggerRage(ui, audio, null, game, sh.idx, sh.knockX, sh.knockZ);
        }
      }

      // Lively Farmyard Chickens strutting & pecking near the coop
      for (const ch of this.chickens) {
        const cPh = ch.idx * 2.15;
        const cx = ch.baseGx + Math.sin(epochS * 0.38 + cPh) * 3.2;
        const cz = ch.baseGz + Math.cos(epochS * 0.31 + cPh * 1.2) * 3.2;
        const cvx = Math.cos(epochS * 0.38 + cPh) * 3.2 * 0.38;
        const cvz = -Math.sin(epochS * 0.31 + cPh * 1.2) * 3.2 * 0.31;
        const cy = this.world.getTerrainInfo(cx, cz, false).height;
        this.world.toLocal(cx, cy, cz, ch.mesh.position);
        ch.mesh.rotation.y = Math.atan2(cvx, cvz);
        ch.mesh.rotation.x = Math.max(0, Math.sin(nowS * 6.5 + cPh)) * 0.48; // Pecking!
        ch.mesh.visible = true;
      }
    } else {
      for (const sh of this.sheep) sh.mesh.visible = false;
      for (const ch of this.chickens) ch.mesh.visible = false;
    }

    // 2. Update Articulated Fat Ape NPC (Friendly Mechanic OR Super-Strength Colossal Rage!)
    const j = this.fatApe;
    const rig = j.rig;
    const jp = j.parts;
    const targetScale = this.rageMode ? 3.2 : 1.0;
    const curS = j.mesh.scale.x + (targetScale - j.mesh.scale.x) * Math.min(1, dt * 6);
    j.mesh.scale.set(curS, curS, curS);

    if (this.rageMode) {
      this.rageTimer -= dt;
      if (rig.rageEyes) rig.rageEyes.visible = true;
      let tx = px, tz = pz, chasingRemote = false;
      if (this.rageTargetPeerId && game && game.network && game.network.remotePlayers) {
        const rpT = game.network.remotePlayers.get(this.rageTargetPeerId);
        if (rpT) { tx = rpT.gx; tz = rpT.gz; chasingRemote = true; }
      }
      const dTarget = Math.hypot(tx - j.gx, tz - j.gz);
      const dLocal  = Math.hypot(px - j.gx, pz - j.gz);
      const ang = Math.atan2(tx - j.gx, tz - j.gz);
      j.yaw = ang;
      if (dTarget > 2.5) {
        j.gx += Math.sin(ang) * 48.0 * dt;
        j.gz += Math.cos(ang) * 48.0 * dt;
      }
      j.phase += dt * 18;

      const sw = Math.sin(j.phase) * 0.98;
      rig.pelvis.position.y = 0.78 + Math.abs(Math.cos(j.phase)) * 0.08;
      rig.torsoPiv.rotation.set(0.22, -sw * 0.16, 0);
      rig.headPiv.rotation.set(-0.14, 0, 0);
      rig.legL.rotation.x = sw;
      rig.legR.rotation.x = -sw;
      rig.kneeL.rotation.x = Math.max(0, Math.sin(j.phase - 0.6)) * 1.1;
      rig.kneeR.rotation.x = Math.max(0, Math.sin(j.phase + Math.PI - 0.6)) * 1.1;
      rig.armL.rotation.set(-2.35 + sw * 0.45, 0, -0.22);
      rig.elbowL.rotation.x = -0.35;
      rig.armR.rotation.set(-2.35 - sw * 0.45, 0, 0.22);
      rig.elbowR.rotation.x = -0.35;

      if (dLocal < 120 && game) game.cameraShake = Math.max(game.cameraShake || 0, (1 - dLocal / 120) * 0.65);

      const pGroundY = this.world.getTerrainInfo(px, pz, true).height;
      if (!chasingRemote && dLocal < 8.5 && (py - pGroundY) < 6.0 && this.yeetCooldown <= 0) {
        this.yeetCooldown = 10.0;
        if (audio) { audio.playFatApeRage(); audio.playImpact(1.0); }
        const yeetAng = Math.atan2(px - this.cfg.x, pz - this.cfg.z) + (Math.random() - 0.5) * 0.6;
        vehicle.applyExternalImpulse(Math.sin(yeetAng) * 62, 54.0, Math.cos(yeetAng) * 62, (Math.random() - 0.5) * 12.0);
        if (particles) particles.emitCrashBurst(px, py, pz, 1.5, "gravel", "clear");
        if (ui) ui.toast('FAT APE: "POWEEERRRR!! GET OFF MY FARM!!" (YEETED 400m!)', true);
        if (game && game.network) {
          game.network.send({
            type: "fat_ape_event", action: "yeet",
            callsign: game.network.callsign,
            x: +px.toFixed(1), y: +py.toFixed(1), z: +pz.toFixed(1)
          });
        }
        this.rageMode = false;
        this.rageTimer = 0;
        this.rageTargetPeerId = null;
        jp.matEyeNormal.color.setHex(0x1a1e24);
        if (rig.rageEyes) rig.rageEyes.visible = false;
      }
      if (this.rageTimer <= 0) {
        this.rageMode = false;
        this.rageTargetPeerId = null;
        jp.matEyeNormal.color.setHex(0x1a1e24);
        if (rig.rageEyes) rig.rageEyes.visible = false;
      }
    } else {
      if (rig.rageEyes) rig.rageEyes.visible = false;
      const dHome = Math.hypot(j.homeX - j.gx, j.homeZ - j.gz);
      if (dHome > 1.5) {
        const hAng = Math.atan2(j.homeX - j.gx, j.homeZ - j.gz);
        j.yaw = hAng;
        j.gx += Math.sin(hAng) * 12.0 * dt;
        j.gz += Math.cos(hAng) * 12.0 * dt;
        j.phase += dt * 8;
        const sw = Math.sin(j.phase) * 0.58;
        rig.pelvis.position.y = 0.78 + Math.abs(Math.cos(j.phase)) * 0.04;
        rig.torsoPiv.rotation.set(0.06, -sw * 0.12, 0);
        rig.headPiv.rotation.set(0, 0, 0);
        rig.legL.rotation.x = sw;
        rig.legR.rotation.x = -sw;
        rig.kneeL.rotation.x = Math.max(0, Math.sin(j.phase - 0.6)) * 0.65;
        rig.kneeR.rotation.x = Math.max(0, Math.sin(j.phase + Math.PI - 0.6)) * 0.65;
        rig.armL.rotation.set(-sw * 0.55, 0, -0.08);
        rig.elbowL.rotation.x = -0.25;
        rig.armR.rotation.set(sw * 0.55, 0, 0.08);
        rig.elbowR.rotation.x = -0.25;
      } else {
        const breath = Math.sin(nowS * 2.2);
        j.yaw = Math.atan2(px - j.gx, pz - j.gz);
        rig.pelvis.position.y = 0.78 + breath * 0.008;
        rig.torsoPiv.rotation.set(0.015 + breath * 0.012, Math.sin(nowS * 0.8) * 0.03, 0);
        rig.headPiv.rotation.set(breath * 0.01, Math.sin(nowS * 0.55) * 0.04, 0);
        rig.legL.rotation.x = 0; rig.legR.rotation.x = 0;
        rig.kneeL.rotation.x = 0; rig.kneeR.rotation.x = 0;
        rig.armL.rotation.set(breath * 0.03, 0, -0.08);
        rig.elbowL.rotation.x = -0.16;
        // Friendly hammer wave!
        rig.armR.rotation.set(-1.35 + Math.sin(nowS * 4.5) * 0.28, 0.14, 0.18);
        rig.elbowR.rotation.x = -0.55 + Math.cos(nowS * 4.5) * 0.22;
      }
    }

    j.gy = this.world.getTerrainInfo(j.gx, j.gz, false).height;
    this.world.toLocal(j.gx, j.gy, j.gz, j.mesh.position);
    j.mesh.rotation.y = j.yaw;
    j.mesh.visible = Math.hypot(j.gx - px, j.gz - pz) < 420;
  }
};
