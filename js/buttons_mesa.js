// ============================================================================
// js/buttons_mesa.js (v30.7) — Buttons' Rocky Desert Mesa
// Sandwyrm-Safe Stone Plateau, Detailed Oliver (1963 Opel Kadett),
// Upside-Down Smoking Supercar Wreck, Collidable Fortified Desert Workshop,
// Spinning Seismic Radar, Articulated Buttons Avatar & Contraband Rearmament!
// ============================================================================
window.KK = window.KK || {};

KK.ButtonsMesa = class ButtonsMesa {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cfg = KK.BUTTONS_MESA;
    this.buttons = {
      gx: this.cfg.campX + 6.0,
      gy: 35,
      gz: this.cfg.campZ + 5.0,
      yaw: 0.4,
      mesh: null,
      armR: null,
      rig: null
    };
    this.smokeTimer = 0;
    this.wallColliders = [];
    this.colliders = [];
    this._hitCooldown = 0;
    this.radarDish = null;
    this.windsock = null;
    this.craneHoistHook = null;
    this.wreckSpinWheel = null;
    this.strobeMeshes = [];

    this._buildMesaCamp();
    this._buildButtonsNPC();
  }

  isInsideSanctuary(gx, gz, pad = 0) {
    return Math.hypot(gx - this.cfg.x, gz - this.cfg.z) < (this.cfg.radius + pad);
  }

  _addCollider(gx, gz, halfW, halfD, height, label = "mesa") {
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

  _createSignTex() {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 140;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#2b1c12";
    ctx.fillRect(0, 0, 512, 140);
    ctx.strokeStyle = "#f4a261";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 128);
    ctx.fillStyle = "#ffd166";
    ctx.font = "bold 32px serif";
    ctx.textAlign = "center";
    ctx.fillText("BUTTONS' DESERT GARAGE", 256, 48);
    ctx.fillStyle = "#90e0ef";
    ctx.font = "bold 19px monospace";
    ctx.fillText("SOLID ROCK MESA • SANDWYRM-SAFE", 256, 86);
    ctx.fillStyle = "#ff6b6b";
    ctx.font = "bold 18px monospace";
    ctx.fillText("BTR-80 KPVT 14.5mm REARMING & AMMO", 256, 120);
    return new THREE.CanvasTexture(cv);
  }

  _createSafetySignTex() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 160;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#f4c430";
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = "#1a1d20";
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, 244, 148);
    ctx.fillStyle = "#1a1d20";
    ctx.font = "bold 20px monospace";
    ctx.textAlign = "center";
    ctx.fillText("DAYS SINCE LAST", 128, 38);
    ctx.fillText("SUPERCAR ROLLOVER:", 128, 64);
    ctx.fillStyle = "#c92a2a";
    ctx.font = "bold 74px monospace";
    ctx.fillText("0", 128, 138);
    return new THREE.CanvasTexture(cv);
  }

  _createButtonsJacketTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    // Rugged distressed brown leather biker jacket
    ctx.fillStyle = "#4d2f1b";
    ctx.fillRect(0, 0, 256, 256);
    // Subtle leather panel stitching
    ctx.strokeStyle = "#694227";
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 20, 224, 216);
    // Charcoal-white henley tee exposed down center (u=0.5 faces +Z when cylinder rotated PI)
    ctx.fillStyle = "#d8d4cb";
    ctx.fillRect(102, 0, 52, 256);
    ctx.fillStyle = "#8a857b";
    ctx.fillRect(125, 0, 6, 68);
    ctx.fillStyle = "#2b2b2b";
    for (let y = 18; y <= 54; y += 18) {
      ctx.beginPath();
      ctx.arc(128, y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Zippers & leather collar lapels
    ctx.fillStyle = "#331e10";
    ctx.fillRect(92, 0, 12, 256);
    ctx.fillRect(152, 0, 12, 256);
    ctx.fillStyle = "#c4ccd4";
    ctx.fillRect(100, 12, 3, 232);
    ctx.fillRect(153, 12, 3, 232);
    // Angled chest pockets
    ctx.strokeStyle = "#c4ccd4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(52, 82); ctx.lineTo(84, 92);
    ctx.moveTo(204, 82); ctx.lineTo(172, 92);
    ctx.stroke();
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  _createButtonsFaceTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 256;
    const ctx = cv.getContext("2d");
    // Sun-tanned desert skin tone
    ctx.fillStyle = "#e6b692";
    ctx.fillRect(0, 0, 256, 256);
    // Light cheek warmth
    ctx.fillStyle = "rgba(206, 120, 98, 0.20)";
    ctx.beginPath();
    ctx.arc(70, 152, 22, 0, Math.PI * 2);
    ctx.arc(186, 152, 22, 0, Math.PI * 2);
    ctx.fill();
    // Signature neat goatee & light chin stubble
    ctx.fillStyle = "rgba(62, 44, 30, 0.42)";
    ctx.beginPath();
    ctx.ellipse(128, 212, 38, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dark brown eyebrows
    ctx.strokeStyle = "#3b2a1c";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(54, 92); ctx.quadraticCurveTo(82, 82, 108, 92);
    ctx.moveTo(148, 92); ctx.quadraticCurveTo(174, 82, 202, 92);
    ctx.stroke();
    // Bright cheerful eyes
    ctx.fillStyle = "#f9f9f9";
    ctx.beginPath();
    ctx.ellipse(82, 118, 16, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(174, 118, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4b382a";
    ctx.beginPath();
    ctx.arc(82, 118, 7.5, 0, Math.PI * 2);
    ctx.arc(174, 118, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#14161a";
    ctx.beginPath();
    ctx.arc(82, 118, 4, 0, Math.PI * 2);
    ctx.arc(174, 118, 4, 0, Math.PI * 2);
    ctx.fill();
    // Nose
    ctx.strokeStyle = "#b58462";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 112); ctx.lineTo(124, 148); ctx.lineTo(135, 150);
    ctx.stroke();
    // Enthusiastic Hammond-style grin
    ctx.strokeStyle = "#6e3e2e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(92, 180);
    ctx.quadraticCurveTo(128, 204, 164, 180);
    ctx.stroke();
    ctx.fillStyle = "#faf8f2";
    ctx.beginPath();
    ctx.moveTo(100, 184);
    ctx.quadraticCurveTo(128, 198, 156, 184);
    ctx.quadraticCurveTo(128, 189, 100, 184);
    ctx.fill();
    return new THREE.CanvasTexture(cv);
  }

  _buildMesaCamp() {
    const baseH = this.cfg._baseH !== undefined ? this.cfg._baseH : this.world.getBaseHeight(this.cfg.x, this.cfg.z);
    this.cfg._baseH = baseH;
    this.wallColliders.length = 0;
    this.colliders.length = 0;
    this.strobeMeshes.length = 0;

    const grp = new THREE.Group();
    grp.position.set(this.cfg.x, baseH, this.cfg.z);

    // Shared GPU-light Materials (Zero PointLights!)
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0x6f685c, roughness: 0.94 });
    const matTin      = new THREE.MeshStandardMaterial({ color: 0x82705d, roughness: 0.74, metalness: 0.38 });
    const matTinRib   = new THREE.MeshStandardMaterial({ color: 0x635547, roughness: 0.78, metalness: 0.42 });
    const matRoof     = new THREE.MeshStandardMaterial({ color: 0x45392e, roughness: 0.84, metalness: 0.25 });
    const matWood     = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.92 });
    const matOliver   = new THREE.MeshStandardMaterial({ color: 0xd8c39e, roughness: 0.42, metalness: 0.16 });
    const matChrome   = new THREE.MeshStandardMaterial({ color: 0xd0d8e0, roughness: 0.24, metalness: 0.85 });
    const matDark     = new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.88 });
    const matGlass    = new THREE.MeshStandardMaterial({ color: 0x9cd2f0, transparent: true, opacity: 0.38, roughness: 0.15 });
    const matSuperWrk = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.30, metalness: 0.48 });
    const matScorch   = new THREE.MeshBasicMaterial({ color: 0x141210, transparent: true, opacity: 0.72 });
    const matPad      = new THREE.MeshStandardMaterial({ color: 0x454a50, roughness: 0.88 });
    const matPadGlow  = new THREE.MeshStandardMaterial({ color: 0xe76f51, emissive: 0x6e200d, roughness: 0.60 });
    const matAmmo     = new THREE.MeshStandardMaterial({ color: 0x4a5d3b, roughness: 0.85 });
    const matBrass    = new THREE.MeshStandardMaterial({ color: 0xd4a838, roughness: 0.35, metalness: 0.75 });
    const matRed      = new THREE.MeshStandardMaterial({ color: 0xb83227, roughness: 0.72 });
    const matWinWarm  = new THREE.MeshStandardMaterial({ color: 0xffe099, emissive: 0xffae33, emissiveIntensity: 0.92 });
    const matWall     = new THREE.MeshStandardMaterial({ color: 0x766c5f, roughness: 0.92 });
    const matSteel    = new THREE.MeshStandardMaterial({ color: 0x3a4046, roughness: 0.56, metalness: 0.65 });
    const matSandbg   = new THREE.MeshStandardMaterial({ color: 0xa68e68, roughness: 0.96 });
    const matCanopy   = new THREE.MeshStandardMaterial({ color: 0xb88642, roughness: 0.90 });
    const matCrane    = new THREE.MeshStandardMaterial({ color: 0xe9a925, roughness: 0.52, metalness: 0.48 });
    const matSolar    = new THREE.MeshStandardMaterial({ color: 0x18304c, roughness: 0.22, metalness: 0.60 });
    const matFlood    = new THREE.MeshBasicMaterial({ color: 0xfff5d6 });
    const matStrobe   = new THREE.MeshBasicMaterial({ color: 0xff6b1a });
    const matSockA    = new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: 0.80 });
    const matSockB    = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.82 });

    // 1. CONCRETE COMPOUND APRON + EXPANDED FORTIFIED DESERT GARAGE WORKSHOP
    const apron = new THREE.Mesh(new THREE.BoxGeometry(44, 0.14, 34), matConcrete);
    apron.position.set(0, 0.04, 2);
    apron.receiveShadow = true;
    grp.add(apron);

    // Garage Foundation Plinth (-1.4m deep so it never floats on uneven plateau edges)
    const shopPlinth = new THREE.Mesh(new THREE.BoxGeometry(19.0, 2.0, 12.0), matConcrete);
    shopPlinth.position.set(0, -0.4, -9.0);
    shopPlinth.receiveShadow = true;
    grp.add(shopPlinth);

    const shop = new THREE.Mesh(new THREE.BoxGeometry(18.0, 5.8, 11.2), matTin);
    shop.position.set(0, 2.9, -9.0);
    shop.castShadow = true;
    shop.receiveShadow = true;
    grp.add(shop);

    // Corrugated steel wall ribs around all 4 sides
    for (let rx = -8.6; rx <= 8.61; rx += 2.15) {
      for (const sz of [-5.66, 5.66]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.8, 0.14), matTinRib);
        rib.position.set(rx, 2.9, -9.0 + sz);
        grp.add(rib);
      }
    }
    for (let rz = -5.2; rz <= 5.21; rz += 2.6) {
      for (const sx of [-9.06, 9.06]) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.8, 0.18), matTinRib);
        rib.position.set(sx, 2.9, -9.0 + rz);
        grp.add(rib);
      }
    }

    // Sloped corrugated roof + overhang + Desert Solar Panels!
    const roof = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.45, 13.0), matRoof);
    roof.position.set(0, 6.0, -9.0);
    roof.rotation.x = 0.06;
    roof.castShadow = true;
    grp.add(roof);

    for (const spx of [-5.2, -1.4, 2.4]) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.10, 2.2), matSolar);
      panel.position.set(spx, 6.55, -10.5);
      panel.rotation.x = 0.28;
      grp.add(panel);
    }

    // Spinning Anti-Sandwyrm Seismic / Radar Dish mounted on Workshop Roof!
    const radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.6, 8), matSteel);
    radarMast.position.set(6.8, 7.4, -10.2);
    grp.add(radarMast);
    const radarPivot = new THREE.Group();
    radarPivot.position.set(6.8, 8.85, -10.2);
    const dishBowl = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.35, 0.55, 12), matChrome);
    dishBowl.rotation.x = Math.PI * 0.36;
    radarPivot.add(dishBowl);
    const dishFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 6), matDark);
    dishFeed.rotation.x = Math.PI * 0.36;
    dishFeed.position.set(0, 0.28, 0.55);
    radarPivot.add(dishFeed);
    const dishTip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 6), matStrobe);
    dishTip.position.set(0, 0.52, 0.98);
    radarPivot.add(dishTip);
    this.strobeMeshes.push(dishTip);
    grp.add(radarPivot);
    this.radarDish = radarPivot;

    // Open-looking Garage Roll-Up Bay Door + Warm Interior Glow + Side Office Windows
    const bayFrame = new THREE.Mesh(new THREE.BoxGeometry(6.8, 4.1, 0.26), matSteel);
    bayFrame.position.set(-2.2, 2.05, -3.38);
    grp.add(bayFrame);
    const bayDark = new THREE.Mesh(new THREE.BoxGeometry(6.1, 3.6, 0.28), matDark);
    bayDark.position.set(-2.2, 1.85, -3.35);
    grp.add(bayDark);
    const bayShutter = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.95, 0.32), matTinRib);
    bayShutter.position.set(-2.2, 3.45, -3.32);
    grp.add(bayShutter);
    // Warm shop interior light bar above the bay
    const bayLight = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.22, 0.20), matWinWarm);
    bayLight.position.set(-2.2, 4.18, -3.22);
    grp.add(bayLight);

    // Side workshop door & illuminated windows
    const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 0.22), matSteel);
    sideDoor.position.set(4.8, 1.4, -3.38);
    grp.add(sideDoor);
    const officeWin = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 0.22), matWinWarm);
    officeWin.position.set(4.8, 3.4, -3.38);
    grp.add(officeWin);
    for (const sx of [-9.05, 9.05]) {
      const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 3.2), matWinWarm);
      sWin.position.set(sx, 3.3, -9.0);
      grp.add(sWin);
    }

    // Main Garage Signboard + "DAYS SINCE LAST ROLLOVER: 0" Board
    const signMat = new THREE.MeshBasicMaterial({ map: this._createSignTex() });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(11.2, 2.7, 0.26), [
      matWood, matWood, matWood, matWood, signMat, signMat
    ]);
    sign.position.set(0, 5.4, -3.05);
    grp.add(sign);

    const safetySignMat = new THREE.MeshBasicMaterial({ map: this._createSafetySignTex() });
    const safetyBoard = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.65, 0.16), [
      matDark, matDark, matDark, matDark, safetySignMat, safetySignMat
    ]);
    safetyBoard.position.set(7.2, 2.35, -3.28);
    grp.add(safetyBoard);

    // Lean-to Workbench & Tool Rack along East side of Garage
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 5.2), matWood);
    bench.position.set(9.8, 0.5, -10.0);
    bench.castShadow = true;
    grp.add(bench);
    const toolCab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.5), matRed);
    toolCab.position.set(9.8, 0.7, -6.4);
    toolCab.castShadow = true;
    grp.add(toolCab);

    this._addCollider(this.cfg.x, this.cfg.z - 9.0, 9.6, 5.9, 6.4, "desert_garage");

    // 2. MILITARY 14.5mm AMMO CRATES, FUEL TANK & SANDBAG BUNKER
    for (let i = 0; i < 6; i++) {
      const cr = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.82, 0.95), matAmmo);
      cr.position.set(11.4 + (i % 2) * 1.75, 0.41 + Math.floor(i / 2) * 0.84, -4.8);
      cr.castShadow = true;
      grp.add(cr);
      const clasp = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.10, 0.16), matBrass);
      clasp.position.set(11.4 + (i % 2) * 1.75, 0.62 + Math.floor(i / 2) * 0.84, -4.32);
      grp.add(clasp);
    }
    this._addCollider(this.cfg.x + 12.25, this.cfg.z - 4.8, 2.0, 0.8, 2.6, "ammo_crates");

    // Elevated Desert Diesel Fuel Cistern Tank on Steel Legs (West of Garage)
    const fTankX = -15.5, fTankZ = -10.5;
    const fTank = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 5.4, 14), matRed);
    fTank.rotation.z = Math.PI * 0.5;
    fTank.position.set(fTankX, 3.0, fTankZ);
    fTank.castShadow = true;
    grp.add(fTank);
    for (const lx of [-1.8, 1.8]) {
      for (const lz of [-0.95, 0.95]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.4, 0.22), matSteel);
        leg.position.set(fTankX + lx, 1.2, fTankZ + lz);
        grp.add(leg);
      }
    }
    // Oil drums next to cistern
    const drumGeo = new THREE.CylinderGeometry(0.42, 0.42, 1.08, 10);
    for (const [dx, dz, dm] of [[-12.2, -11.5, matAmmo], [-11.2, -11.2, matRed], [-11.8, -10.3, matSteel]]) {
      const dr = new THREE.Mesh(drumGeo, dm);
      dr.position.set(dx, 0.54, dz);
      dr.castShadow = true;
      grp.add(dr);
    }
    this._addCollider(this.cfg.x + fTankX, this.cfg.z + fTankZ, 3.0, 1.8, 4.6, "fuel_cistern");

    // 3. GLOWING REARMAMENT PAD & TRUSS GANTRY CRANE WITH SWAYING HOOK
    const pad = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 11.6), matPad);
    pad.position.set(0, 0.08, 10);
    pad.receiveShadow = true;
    grp.add(pad);
    const padInner = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.19, 10.2), matPadGlow);
    padInner.position.set(0, 0.095, 10);
    grp.add(padInner);

    for (const gx of [-6.8, 6.8]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.70, 8.4, 1.25), matCrane);
      leg.position.set(gx, 4.2, 10);
      leg.castShadow = true;
      grp.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 2.2), matSteel);
      foot.position.set(gx, 0.22, 10);
      grp.add(foot);
      // Angled gusset strut
      const gus = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 0.32), matSteel);
      gus.position.set(gx + (gx < 0 ? 0.9 : -0.9), 7.3, 10);
      gus.rotation.z = gx < 0 ? -0.72 : 0.72;
      grp.add(gus);
      this._addCollider(this.cfg.x + gx, this.cfg.z + 10, 0.85, 1.2, 8.6, "crane_leg");
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.0, 1.3), matCrane);
    bridge.position.set(0, 8.5, 10);
    bridge.castShadow = true;
    grp.add(bridge);
    const hoist = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 1.5), matSteel);
    hoist.position.set(0, 7.65, 10);
    grp.add(hoist);
    // Swaying crane chain & hook assembly
    const hookPiv = new THREE.Group();
    hookPiv.position.set(0, 7.2, 10);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), matSteel);
    chain.position.y = -0.9;
    hookPiv.add(chain);
    const hookBlk = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.32), matCrane);
    hookBlk.position.y = -1.85;
    hookPiv.add(hookBlk);
    grp.add(hookPiv);
    this.craneHoistHook = hookPiv;

    // 4. DETAILED OLIVER! (1963 Opel Kadett — Beloved Desert-Beige Classic under Canopy)
    const oliver = new THREE.Group();
    oliver.position.set(-14.0, 0, 2.5);
    oliver.rotation.y = 0.65;

    const oBody = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.54, 3.72), matOliver);
    oBody.position.y = 0.56;
    oBody.castShadow = true;
    oliver.add(oBody);
    const oCab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.56, 1.72), matOliver);
    oCab.position.set(0, 1.10, -0.18);
    oCab.castShadow = true;
    oliver.add(oCab);
    const oGlass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.54), matGlass);
    oGlass.position.set(0, 1.11, -0.18);
    oliver.add(oGlass);
    // Chrome bumpers & grille
    for (const bz of [1.90, -1.90]) {
      const bmp = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 0.16), matChrome);
      bmp.position.set(0, 0.40, bz);
      oliver.add(bmp);
    }
    const oGrille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.24, 0.08), matChrome);
    oGrille.position.set(0, 0.62, 1.87);
    oliver.add(oGrille);
    // Iconic round headlights & small red taillights
    const hlGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.10, 10);
    hlGeo.rotateX(Math.PI * 0.5);
    for (const hx of [-0.56, 0.56]) {
      const hl = new THREE.Mesh(hlGeo, matWinWarm);
      hl.position.set(hx, 0.64, 1.86);
      oliver.add(hl);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.08), matRed);
      tl.position.set(hx, 0.66, -1.87);
      oliver.add(tl);
    }
    // Classic safari roof rack with spare wheel
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 1.25), matSteel);
    rack.position.set(0, 1.44, -0.22);
    oliver.add(rack);
    const wGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.19, 12);
    wGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.21, 10);
    hubGeo.rotateZ(Math.PI / 2);
    for (const [wx, wz] of [[-0.76, 1.16], [0.76, 1.16], [-0.76, -1.16], [0.76, -1.16]]) {
      const wh = new THREE.Mesh(wGeo, matDark);
      wh.position.set(wx, 0.28, wz);
      oliver.add(wh);
      const hub = new THREE.Mesh(hubGeo, matChrome);
      hub.position.set(wx, 0.28, wz);
      oliver.add(hub);
    }
    const oTag = KK.VehicleBuilder.createNameSprite("OLIVER (1963 KADETT)", "#ffd166");
    oTag.position.set(0, 2.25, 0);
    oliver.add(oTag);
    grp.add(oliver);

    // Shade canopy over Oliver
    const oCanopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 6.4), matCanopy);
    oCanopy.position.set(-14.0, 3.2, 2.5);
    oCanopy.castShadow = true;
    grp.add(oCanopy);
    for (const [px, pz] of [[-2.6, -2.9], [2.6, -2.9], [-2.6, 2.9], [2.6, 2.9]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 6), matSteel);
      p.position.set(-14.0 + px, 1.6, 2.5 + pz);
      grp.add(p);
    }
    this._addCollider(this.cfg.x - 14.0, this.cfg.z + 2.5, 2.3, 2.5, 2.4, "oliver_kadett");

    // 5. BUTTONS' SIGNATURE UPSIDE-DOWN SMOKING RED SUPERCAR WRECK!
    const scorch = new THREE.Mesh(new THREE.CircleGeometry(3.8, 14), matScorch);
    scorch.rotation.x = -Math.PI * 0.5;
    scorch.position.set(22, 0.06, 16);
    grp.add(scorch);

    const wreck = new THREE.Group();
    wreck.position.set(22, 0.56, 16);
    wreck.rotation.set(0.18, -0.8, Math.PI - 0.14);
    const wBody = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.58, 4.45), matSuperWrk);
    wBody.castShadow = true;
    wreck.add(wBody);
    const wCab = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 1.95), matDark);
    wCab.position.set(0, 0.46, -0.15);
    wreck.add(wCab);
    const wWing = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 0.36), matDark);
    wWing.position.set(0, 0.52, -2.05);
    wreck.add(wWing);
    const wDiff = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.30), matSteel);
    wDiff.position.set(0, -0.22, -2.18);
    wreck.add(wDiff);

    const sWGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.26, 12);
    sWGeo.rotateZ(Math.PI / 2);
    const sRGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 8);
    sRGeo.rotateZ(Math.PI / 2);
    const wPositions = [[-1.0, 1.38], [1.0, 1.38], [-1.0, -1.38], [1.0, -1.38]];
    for (let wi = 0; wi < wPositions.length; wi++) {
      const [wx, wz] = wPositions[wi];
      const wGrp = new THREE.Group();
      wGrp.position.set(wx, -0.24, wz);
      wGrp.add(new THREE.Mesh(sWGeo, matDark));
      wGrp.add(new THREE.Mesh(sRGeo, matChrome));
      wreck.add(wGrp);
      if (wi === 1) this.wreckSpinWheel = wGrp; // Slowly spinning bent front wheel!
    }
    grp.add(wreck);
    this._addCollider(this.cfg.x + 22, this.cfg.z + 16, 2.3, 2.4, 1.5, "supercar_wreck");

    // 6. ANIMATED DESERT WINDSOCK MAST + TALL LANDMARK BEACON SPIRE
    const wsMast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 7.5, 6), matSteel);
    wsMast.position.set(16.5, 3.75, -2.5);
    grp.add(wsMast);
    const sockPiv = new THREE.Group();
    sockPiv.position.set(16.5, 7.2, -2.5);
    for (let si = 0; si < 4; si++) {
      const r1 = 0.28 - si * 0.045;
      const r2 = 0.24 - si * 0.045;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, 0.55, 8, 1, true), si % 2 === 0 ? matSockA : matSockB);
      seg.rotation.z = -Math.PI * 0.5;
      seg.position.x = 0.35 + si * 0.54;
      sockPiv.add(seg);
    }
    grp.add(sockPiv);
    this.windsock = sockPiv;

    const bcn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 34, 8),
      new THREE.MeshBasicMaterial({ color: 0xf4a261, transparent: true, opacity: 0.35 })
    );
    bcn.position.set(0, 17, 10);
    grp.add(bcn);

    // 7. FORTIFIED ANTI-SANDWYRM DESERT STRONGHOLD PERIMETER WALLS & WATCHTOWERS
    const wallR = 62.0;
    const segs = 28;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const aMid = (a0 + a1) * 0.5;
      const mx = Math.sin(aMid) * wallR, mz = Math.cos(aMid) * wallR;
      if (mz < -45 && Math.abs(mx) < 15.5) continue;

      const x0 = Math.sin(a0) * wallR, z0 = Math.cos(a0) * wallR;
      const x1 = Math.sin(a1) * wallR, z1 = Math.cos(a1) * wallR;
      const segLen = Math.hypot(x1 - x0, z1 - z0) + 0.6;
      const yaw = Math.atan2(x1 - x0, z1 - z0);

      const wall = new THREE.Mesh(new THREE.BoxGeometry(1.65, 4.2, segLen), matWall);
      wall.position.set(mx, 2.1, mz);
      wall.rotation.y = yaw;
      wall.castShadow = true;
      wall.receiveShadow = true;
      grp.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, segLen), matSteel);
      cap.position.set(mx, 4.3, mz);
      cap.rotation.y = yaw;
      grp.add(cap);

      for (const f of [-0.33, 0, 0.33]) {
        const cx = this.cfg.x + mx + Math.sin(yaw) * (segLen * f);
        const cz = this.cfg.z + mz + Math.cos(yaw) * (segLen * f);
        this.wallColliders.push({ x: cx, y: baseH, z: cz, r: 2.35, h: 4.5, type: "wall" });
      }
    }

    for (const gx of [-14.2, 14.2]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 7.6, 3.2), matWall);
      pillar.position.set(gx, 3.8, -60.2);
      pillar.castShadow = true;
      grp.add(pillar);
      const sb = new THREE.Mesh(new THREE.BoxGeometry(4.5, 1.35, 2.4), matSandbg);
      sb.position.set(gx + (gx < 0 ? -3.4 : 3.4), 0.68, -56.0);
      grp.add(sb);
      const gStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), matStrobe);
      gStrobe.position.set(gx, 7.9, -60.2);
      grp.add(gStrobe);
      this.strobeMeshes.push(gStrobe);
      this.wallColliders.push({ x: this.cfg.x + gx, y: baseH, z: this.cfg.z - 60.2, r: 2.4, h: 7.8, type: "wall" });
    }
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(31.5, 1.35, 2.4), matSteel);
    gateBeam.position.set(0, 7.6, -60.2);
    gateBeam.castShadow = true;
    grp.add(gateBeam);

    for (const ang of [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75]) {
      const tx = Math.sin(ang) * (wallR - 4.5), tz = Math.cos(ang) * (wallR - 4.5);
      const tw = new THREE.Group();
      tw.position.set(tx, 0, tz);
      for (const [lx, lz] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 9.5, 6), matSteel);
        leg.position.set(lx, 4.75, lz);
        tw.add(leg);
      }
      const box = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.6, 4.2), matWall);
      box.position.y = 10.6;
      box.castShadow = true;
      tw.add(box);
      const tRoof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.35, 4.8), matSteel);
      tRoof.position.y = 12.1;
      tw.add(tRoof);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.25), matFlood);
      lamp.position.set(0, 11.4, 2.2);
      tw.add(lamp);
      grp.add(tw);
      this.wallColliders.push({ x: this.cfg.x + tx, y: baseH, z: this.cfg.z + tz, r: 2.8, h: 12.0, type: "wall" });
    }

    this.world.rootGroup.add(grp);
    this.mesaGroup = grp;
    if (this.world.registerStaticCullGroup) {
      this.world.registerStaticCullGroup(grp, this.cfg.x, this.cfg.z, 1600);
    }
    if (!this.world.staticColliders) this.world.staticColliders = [];
    for (const wc of this.wallColliders) this.world.staticColliders.push(wc);
    this.wreckWorldX = this.cfg.x + 22;
    this.wreckWorldZ = this.cfg.z + 16;
  }

  _buildButtonsNPC() {
    const root = new THREE.Group();
    const bodyGrp = new THREE.Group();
    root.add(bodyGrp);

    const matSkin   = new THREE.MeshStandardMaterial({ color: 0xe6b692, roughness: 0.76 });
    const matFace   = new THREE.MeshStandardMaterial({ map: this._createButtonsFaceTexture(), roughness: 0.74, metalness: 0.02 });
    const matHair   = new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.88 });
    const matTorso  = new THREE.MeshStandardMaterial({ color: 0xffffff, map: this._createButtonsJacketTexture(), roughness: 0.80 });
    const matJkt    = new THREE.MeshStandardMaterial({ color: 0x4d2f1b, roughness: 0.82 });
    const matJean   = new THREE.MeshStandardMaterial({ color: 0x26384d, roughness: 0.92 });
    const matBoot   = new THREE.MeshStandardMaterial({ color: 0x5c3c20, roughness: 0.88 }); // Desert boots!
    const matBelt   = new THREE.MeshStandardMaterial({ color: 0x24170f, roughness: 0.78 });
    const matBuckle = new THREE.MeshStandardMaterial({ color: 0xc8a951, roughness: 0.32, metalness: 0.78 });
    const matWrench = new THREE.MeshStandardMaterial({ color: 0xc2cbd4, roughness: 0.28, metalness: 0.84 });

    // Articulated Pelvis -> Torso (Matches avatar_builder.js hierarchy!)
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.78, 0);
    bodyGrp.add(pelvis);

    const torsoPiv = new THREE.Group();
    torsoPiv.position.set(0, 0.04, 0);
    pelvis.add(torsoPiv);

    const hips = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.18, 0.24), matJean);
    hips.position.y = 0.02;
    hips.castShadow = true;
    pelvis.add(hips);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.20, 0.62, 8), matTorso);
    torso.scale.set(1.04, 1, 0.68);
    torso.position.y = 0.34;
    torso.rotation.y = Math.PI; // Faces +Z with exposed henley & leather jacket zippers
    torso.castShadow = true;
    torsoPiv.add(torso);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.135, 0.068, 10), matJkt);
    collar.position.set(0, 0.64, 0);
    torsoPiv.add(collar);

    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.064, 0.27), matBelt);
    belt.position.set(0, 0.03, 0);
    torsoPiv.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.072, 0.03), matBuckle);
    buckle.position.set(0, 0.03, 0.14);
    torsoPiv.add(buckle);

    // Neck + Head + Lit Face + Tousled Dark-Brown Hair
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

    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.13, 0.34), matHair);
    hairTop.position.set(0, 0.34, -0.01);
    headPiv.add(hairTop);
    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.25, 0.11), matHair);
    hairBack.position.set(0, 0.21, -0.14);
    headPiv.add(hairBack);
    for (const sx of [-0.15, 0.15]) {
      const sideHair = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.14), matHair);
      sideHair.position.set(sx, 0.25, -0.02);
      headPiv.add(sideHair);
    }

    // Rounded Shoulder Caps + Articulated Arms (+X = Left, -X = Right per avatar_builder.js!)
    const shoulderX = 0.32;
    const shGeo = new THREE.SphereGeometry(0.092, 8, 6);
    for (const sx of [-shoulderX + 0.01, shoulderX - 0.01]) {
      const shCap = new THREE.Mesh(shGeo, matJkt);
      shCap.position.set(sx, 0.56, 0);
      shCap.castShadow = true;
      torsoPiv.add(shCap);
    }

    const makeArm = (sx) => {
      const arm = new THREE.Group();
      arm.position.set(sx, 0.56, 0);
      arm.rotation.order = "YXZ";
      torsoPiv.add(arm);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.28, 0.155), matJkt);
      upper.position.y = -0.14;
      upper.castShadow = true;
      arm.add(upper);
      const elbow = new THREE.Group();
      elbow.position.y = -0.28;
      arm.add(elbow);
      const fore = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.28, 0.145), matJkt);
      fore.position.y = -0.14;
      fore.castShadow = true;
      elbow.add(fore);
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.11, 0.13), matSkin);
      hand.position.y = -0.30;
      hand.castShadow = true;
      elbow.add(hand);
      return { arm, elbow };
    };
    const _armL = makeArm( shoulderX);
    const _armR = makeArm(-shoulderX);

    // Articulated Legs with Knees & Desert Boots
    const makeLeg = (lx) => {
      const hip = new THREE.Group();
      hip.position.set(lx, -0.02, 0);
      pelvis.add(hip);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.175, 0.36, 0.195), matJean);
      thigh.position.y = -0.18;
      thigh.castShadow = true;
      hip.add(thigh);
      const knee = new THREE.Group();
      knee.position.y = -0.36;
      hip.add(knee);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.175), matJean);
      shin.position.y = -0.18;
      shin.castShadow = true;
      knee.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.14, 0.265), matBoot);
      boot.position.set(0, -0.34, 0.04);
      boot.castShadow = true;
      knee.add(boot);
      return { hip, knee };
    };
    makeLeg( 0.135);
    makeLeg(-0.135);

    // Heavy Chrome Spanner Wrench in Right Hand (elbowR)!
    const wrenchGrp = new THREE.Group();
    const wShaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, 0.44), matWrench);
    wShaft.position.set(0, 0, 0.16);
    wrenchGrp.add(wShaft);
    const wJawA = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.10), matWrench);
    wJawA.position.set(0, 0, 0.38);
    wrenchGrp.add(wJawA);
    wrenchGrp.position.set(0, -0.29, 0.04);
    _armR.elbow.add(wrenchGrp);

    // Classic slightly shorter & leaner Buttons silhouette (~1.70m -> 0.86x height, 0.88x width)
    bodyGrp.scale.set(0.88, 0.86, 0.88);

    const tag = KK.VehicleBuilder.createNameSprite("BUTTONS", "#f4a261");
    tag.position.set(0, 2.06, 0);
    root.add(tag);

    this.scene.add(root);
    this.buttons.mesh = root;
    this.buttons.armR = _armR.arm;
    this.buttons.rig = {
      pelvis,
      torsoPiv,
      headPiv,
      armL: _armL.arm,
      elbowL: _armL.elbow,
      armR: _armR.arm,
      elbowR: _armR.elbow
    };
  }

  resolveVehicleCollision(vehicle, particles = null) {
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
            if (particles && particles.emitCrashBurst) {
              particles.emitCrashBurst(closestX, vy + 0.9, closestZ, 0.75, "rock", "clear");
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

  isNearButtons(gx, gz) {
    return Math.hypot(gx - this.buttons.gx, gz - this.buttons.gz) < 16.0 ||
           Math.hypot(gx - this.cfg.x, gz - (this.cfg.z + 10)) < 12.0;
  }

  interactWithButtons(game) {
    const vs = game.vehicle.vState;

    // PRIORITY 1: Player hauled the broken T-72 Relic from the secret northern border camp!
    const hasRelicOnTrailer = !!(game.trailer && game.trailer.hitched && game.trailer.carriedCar && game.trailer.carriedCar.isT72Relic);
    if (hasRelicOnTrailer) {
      if (game.ownedVehicles.t72) {
        game.ui.toast('BUTTONS: "You already have your restored T-72B in your garage! Unload that hull or sell the scrap!"');
        return;
      }
      const restoreCost = 75000;
      if (game.money < restoreCost) {
        game.ui.toast(`BUTTONS: "BLIMEY!! A genuine T-72B?! It's wrecked — I need $${restoreCost.toLocaleString()} for a V-84 V12 rebuild, tracks & 125mm autoloader! (You have $${Math.floor(game.money).toLocaleString()})"`, true);
        return;
      }
      game.startTimedWork("BUTTONS RESTORING T-72B MAIN BATTLE TANK", [
        { label: "Craning 41.5T T-72 hull off trailer & inspecting torsion bars...", dur: 3.0, sfx: "wrench" },
        { label: "Rebuilding 38.8L V-84MS V12 diesel & mounting fresh steel tracks...", dur: 3.5, sfx: "impact" },
        { label: "Calibrating 125mm 2A46M Carousel Autoloader, FLIR Thermal & 14.5mm MG...", dur: 3.5, sfx: "impact" }
      ], () => {
        if (game.money < restoreCost) return;
        game.money -= restoreCost;
        game.trailer.carriedCar = null;
        if (game.trailerRig) game.trailerRig.setCarriedCarVisual(null);
        if (game.milCamp) game.milCamp.setRelicVisible(false);

        game.ownedVehicles.t72 = KK.createDefaultVehicleState("t72");
        game.audio.playCash();
        game.audio.playTankAutoloader();
        game.switchVehicle("t72", false);
        const hy = this.world.getTerrainInfo(this.cfg.x, this.cfg.z + 12, true).height;
        game.vehicle.pos.set(this.cfg.x, hy + 1.5, this.cfg.z + 12);
        game.vehicle.vel.set(0, 0, 0);
        game._saveProgress(true);
        game.ui.toast('BUTTONS: "T-72B RESTORED!! LMB=125mm Cannon, RMB=Turret Optic, MMB=Freeze Turret, [Shift]=14.5mm MG, [R]=Ammo, [Z]=FLIR/NVG, [G]=Smoke!"');
      });
      return;
    }

    // PRIORITY 1B: Player hauled the broken BM-21 "Grad" Katyusha Relic to Buttons' Mesa!
    const carried = (game.trailer && game.trailer.hitched) ? game.trailer.carriedCar : null;
    if (carried && carried.isBm21Relic) {
      if (game.ownedVehicles.bm21) { game.ui.toast('BUTTONS: "You already own your restored BM-21 Grad!"'); return; }
      const cost = 65000;
      if (game.money < cost) { game.ui.toast(`BUTTONS: "A 40-tube Katyusha BM-21 Grad?! Need $${cost.toLocaleString()} to rebuild the Ural 6x6 & rocket pods! (Have $${Math.floor(game.money).toLocaleString()})"`, true); return; }
      game.startTimedWork('BUTTONS RESTORING BM-21 "GRAD" KATYUSHA', [
        { label: "Craning rusted Ural-4320 6x6 chassis off trailer...", dur: 2.8, sfx: "wrench" },
        { label: "Rebuilding YaMZ-238 V8 diesel & hydraulic 40-tube pod elevation...", dur: 3.2, sfx: "impact" },
        { label: "Loading 40x 122mm High-Explosive Crater Rockets...", dur: 3.0, sfx: "impact" }
      ], () => {
        if (game.money < cost) return;
        game.money -= cost;
        game.trailer.carriedCar = null;
        if (game.trailerRig) game.trailerRig.setCarriedCarVisual(null);
        if (game.bm21Camp) game.bm21Camp.setRelicVisible(false);
        game.ownedVehicles.bm21 = KK.createDefaultVehicleState("bm21");
        game.audio.playCash(); game.audio.playKatyushaRocket();
        game.switchVehicle("bm21", false);
        const hy = this.world.getTerrainInfo(this.cfg.x, this.cfg.z + 12, true).height;
        game.vehicle.pos.set(this.cfg.x, hy + 1.5, this.cfg.z + 12);
        game.vehicle.vel.set(0, 0, 0);
        game._saveProgress(true);
        game.ui.toast('BUTTONS: "BM-21 GRAD RESTORED!! LMB=Launch 122mm Rockets (Carves Permanent Craters!), RMB=Ballistic Sight, [R]=Single/Ripple Salvo!"');
      });
      return;
    }

    // PRIORITY 1C: Player hauled the broken ZSU-23-4 "Shilka" Relic to Buttons' Mesa!
    if (carried && carried.isShilkaRelic) {
      if (game.ownedVehicles.shilka) { game.ui.toast('BUTTONS: "You already own your restored ZSU-23-4 Shilka!"'); return; }
      const cost = 70000;
      if (game.money < cost) { game.ui.toast(`BUTTONS: "A ZSU-23-4 Shilka quad-23mm?! Need $${cost.toLocaleString()} to restore the RPK-2 Cryptid Radar & quad cannons! (Have $${Math.floor(game.money).toLocaleString()})"`, true); return; }
      game.startTimedWork('BUTTONS RESTORING ZSU-23-4 "SHILKA" SPAAG', [
        { label: "Rebuilding GM-575 tracked chassis & 12 torsion bars...", dur: 2.8, sfx: "wrench" },
        { label: "Calibrating 360° 1RL33 Moving-Target Cryptid Radar Dish...", dur: 3.2, sfx: "impact" },
        { label: "Synchronizing Quad 23mm AZP-23 water-cooled autocannons (800 rds)...", dur: 3.0, sfx: "impact" }
      ], () => {
        if (game.money < cost) return;
        game.money -= cost;
        game.trailer.carriedCar = null;
        if (game.trailerRig) game.trailerRig.setCarriedCarVisual(null);
        if (game.shilkaCamp) game.shilkaCamp.setRelicVisible(false);
        game.ownedVehicles.shilka = KK.createDefaultVehicleState("shilka");
        game.audio.playCash(); game.audio.playShilka23mm();
        game.switchVehicle("shilka", false);
        const hy = this.world.getTerrainInfo(this.cfg.x, this.cfg.z + 12, true).height;
        game.vehicle.pos.set(this.cfg.x, hy + 1.5, this.cfg.z + 12);
        game.vehicle.vel.set(0, 0, 0);
        game._saveProgress(true);
        game.ui.toast('BUTTONS: "SHILKA RESTORED!! Hold LMB=Quad-23mm Shredder, RMB=Optic, [Z]=FLIR Thermal, [G]=360° Cryptid Radar Scope!"');
      });
      return;
    }

    // PRIORITY 2: Resupply T-72B / BM-21 / Shilka ammo at Buttons' Mesa!
    if (vs.vehicleId === "t72" || vs.vehicleId === "bm21" || vs.vehicleId === "shilka") {
      game.resupplyTankAmmo();
      return;
    }
    if (vs.vehicleId !== "btr80") {
      game.ui.toast('BUTTONS: "Nice rig! Bring a BTR-80 up here to my mesa — I found a contraband 14.5mm KPVT turret that fits right on top ($28,000)!"');
      return;
    }
    if (!vs.upgrades.btrTurret) {
      const cost = 28000;
      if (game.money < cost) {
        game.ui.toast(`BUTTONS: "Need $${cost.toLocaleString()} to bolt this 14.5mm KPVT cannon onto your BTR-80! (You have $${Math.floor(game.money).toLocaleString()})"`, true);
        return;
      }
      game.startTimedWork("BUTTONS REARMING BTR-80 (KPVT 14.5mm)", [
        { label: "Unbolting demilitarized rescue sensor pod...", dur: 2.2, sfx: "wrench" },
        { label: "Mounting 14.5mm KPVT Heavy Autocannon & Coaxial PKT...", dur: 2.6, sfx: "impact" },
        { label: "Loading 120-round belt & calibrating turret traverse...", dur: 2.0, sfx: "impact" }
      ], () => {
        if (game.money < cost) return;
        game.money -= cost;
        vs.upgrades.btrTurret = true;
        vs.btrAmmo = 120;
        game.vehicleRig.applyUpgrades(vs);
        game.audio.playCash();
        game._saveProgress(true);
        game.ui.toast('BUTTONS: "BTR-80 REARMED!! Hold [Right-Click] for Gunner Sight Aim & [Left-Click] to fire 14.5mm bursts! (120 rds)"');
      });
      return;
    }
    if ((vs.btrAmmo || 0) >= 120) {
      game.ui.toast('BUTTONS: "Your KPVT ammo drum is already topped off at 120 rounds! Go give Klaxon Stalker a headache!"');
      return;
    }
    const ammoCost = 600;
    if (game.money < ammoCost) {
      game.ui.toast(`Need $${ammoCost} for 120 rounds of 14.5mm KPVT ammo!`, true);
      return;
    }
    game.money -= ammoCost;
    vs.btrAmmo = 120;
    game.audio.playCash();
    game._saveProgress(true);
    game.ui.toast('BUTTONS: "Reloaded 120 rounds of 14.5mm KPVT tracers (-$600)! Try not to flip it!"');
  }

  update(dt, vehicle, particles, focusGx, focusGz) {
    if (this._hitCooldown > 0) this._hitCooldown = Math.max(0, this._hitCooldown - dt);

    const px = (typeof focusGx === "number") ? focusGx : vehicle.pos.x;
    const pz = (typeof focusGz === "number") ? focusGz : vehicle.pos.z;
    const d = Math.hypot(this.buttons.gx - px, this.buttons.gz - pz);

    // Register mesa compound colliders in world.buildingColliders once (#3, #15)
    if (!this._worldCollidersRegistered && this.world && Array.isArray(this.world.buildingColliders) && Array.isArray(this.colliders)) {
      this._worldCollidersRegistered = true;
      for (const c of this.colliders) {
        this.world.buildingColliders.push({
          minX: c.minX, maxX: c.maxX, minZ: c.minZ, maxZ: c.maxZ,
          yMin: (c.yMin !== undefined ? c.yMin : -10), yMax: (c.yMax !== undefined ? c.yMax : 24),
          label: "Buttons' Mesa Compound"
        });
      }
    }
    // Resolve interior garage/prop AABB collisions when inside the mesa compound
    if (d < 95) {
      this.resolveVehicleCollision(vehicle, particles);
      const gRef = window.__GAME__;
      if (gRef && gRef.onFoot && gRef.playerFoot && this.resolveFootCollision) {
        this.resolveFootCollision(gRef.playerFoot, 0.55);
      }
    }

    this.buttons.gy = this.world.getTerrainInfo(this.buttons.gx, this.buttons.gz, false).height;
    this.world.toLocal(this.buttons.gx, this.buttons.gy, this.buttons.gz, this.buttons.mesh.position);
    this.buttons.mesh.visible = d < 420;

    if (this.buttons.mesh.visible) {
      const nowS = performance.now() * 0.001;

      // Animate Mesa Environmental Life (Radar Dish, Windsock, Crane Hook, Bent Wreck Wheel & Strobe)
      if (this.radarDish) this.radarDish.rotation.y += dt * 1.15;
      if (this.windsock) {
        this.windsock.rotation.y = 0.4 + Math.sin(nowS * 1.4) * 0.18;
        this.windsock.rotation.z = Math.sin(nowS * 4.5) * 0.12 - 0.14;
      }
      if (this.craneHoistHook) {
        this.craneHoistHook.rotation.z = Math.sin(nowS * 1.7) * 0.08;
        this.craneHoistHook.rotation.x = Math.cos(nowS * 1.3) * 0.05;
      }
      if (this.wreckSpinWheel) {
        this.wreckSpinWheel.rotation.x += dt * 1.2; // Still slowly spinning upside-down!
      }
      const strobeOn = Math.sin(nowS * 6.5) > 0.25;
      for (let i = 0; i < this.strobeMeshes.length; i++) {
        this.strobeMeshes[i].visible = strobeOn;
      }

      // Articulated Buttons NPC Idle & Enthusiastic Wrench Wave
      this.buttons.mesh.rotation.y = Math.atan2(px - this.buttons.gx, pz - this.buttons.gz);
      if (this.buttons.rig) {
        const rig = this.buttons.rig;
        const breath = Math.sin(nowS * 2.5);
        rig.pelvis.position.y = 0.78 + breath * 0.008;
        rig.torsoPiv.rotation.set(0.015 + breath * 0.012, Math.sin(nowS * 0.9) * 0.03, 0);
        rig.headPiv.rotation.set(breath * 0.012, Math.sin(nowS * 0.65) * 0.05, 0);
        rig.armL.rotation.set(breath * 0.035, 0, -0.09);
        rig.elbowL.rotation.x = -0.18;
        rig.armR.rotation.set(-1.28 + Math.sin(nowS * 4.2) * 0.26, 0.14, 0.14);
        rig.elbowR.rotation.x = -0.58 + Math.cos(nowS * 4.2) * 0.24;
      }

      // Smoke rising from Buttons' upside-down supercar wreck
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0 && particles && d < 240) {
        this.smokeTimer = 0.25;
        const wy = this.world.getTerrainInfo(this.wreckWorldX, this.wreckWorldZ, false).height;
        particles.emitCrashBurst(this.wreckWorldX, wy + 1.0, this.wreckWorldZ, 0.25, "rock", "clear");
      }
    }
  }
};
