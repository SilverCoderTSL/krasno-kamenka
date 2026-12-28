// ============================================================================
// js/housing_district.js — Kamenka Pines 10-Plot Residential Neighborhood
// 5 Walk-In MiSide/Roblox-RP House Variants (1-4 Bedrooms), Swinging Doors,
// Room Light Switches, Sitting, Sleeping, Swimmable Pools, Parties & Cooking!
// ============================================================================
window.KK = window.KK || {};

KK.HousingDistrict = class HousingDistrict {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.cfg = KK.HOUSING_DISTRICT || { x: -780, z: -860, radius: 175, streetHalfLen: 120, plotSpacingX: 48, rowOffsetZ: 34 };
    this.baseH = (this.cfg._baseH !== undefined)
      ? this.cfg._baseH
      : (world ? world.getTerrainInfo(this.cfg.x, this.cfg.z, false).height : 4.0);

    this.rootGroup = new THREE.Group();
    this.rootGroup.position.set(this.cfg.x, this.baseH, this.cfg.z);
    if (world && world.rootGroup) world.rootGroup.add(this.rootGroup);
    else scene.add(this.rootGroup);

    // 1 single shared interior warm bounce PointLight (ZERO per-house PointLights -> 60 FPS!)
    this.sharedRoomLight = new THREE.PointLight(0xffe4b5, 0, 16, 1.5);
    this.sharedRoomLight.visible = true;
    this.rootGroup.add(this.sharedRoomLight);

    this.plots = [];
    this._initSharedAssets();
    this._buildStreetGrid();
    this._initPlots();
  }

  _makeCanvasTex(drawFn, w = 128, h = 128, repX = 2, repY = 2) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repX, repY);
    return tex;
  }

  _initSharedAssets() {
    // Cozy warm wood-plank floor texture
    const woodTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#9c7048";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        const y = i * (h / 8);
        ctx.fillStyle = i % 2 === 0 ? "#a5784f" : "#8f6540";
        ctx.fillRect(0, y, w, h / 8 - 1);
        ctx.fillStyle = "#6c4829";
        ctx.fillRect(0, y + h / 8 - 1, w, 1);
      }
    }, 128, 128, 3, 3);

    // Warm cream/sage kitchen tile texture
    const tileTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#e6dfd3";
      ctx.fillRect(0, 0, w, h);
      const s = w / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#ebe4d8" : "#d6cdc0";
          ctx.fillRect(c * s + 1, r * s + 1, s - 2, s - 2);
        }
      }
    }, 128, 128, 3, 3);

    // Asphalt road texture
    const roadTex = this._makeCanvasTex((ctx, w, h) => {
      ctx.fillStyle = "#2d3238";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#e2b842";
      ctx.fillRect(w * 0.48, 8, w * 0.04, h * 0.42);
      ctx.fillRect(w * 0.48, h * 0.62, w * 0.04, h * 0.30);
    }, 128, 128, 1, 14);

    this.mats = {
      road: new THREE.MeshLambertMaterial({ map: roadTex }),
      asphaltPlain: new THREE.MeshLambertMaterial({ color: 0x333940 }),
      sidewalk: new THREE.MeshLambertMaterial({ color: 0x9aa2a8 }),
      grassPad: new THREE.MeshLambertMaterial({ color: 0x3d6b3c }),
      woodFloor: new THREE.MeshLambertMaterial({ map: woodTex }),
      tileFloor: new THREE.MeshLambertMaterial({ map: tileTex }),
      intWall: new THREE.MeshLambertMaterial({ color: 0xf4eee2 }),
      intTrim: new THREE.MeshLambertMaterial({ color: 0xdfd4c3 }),
      baseboard: new THREE.MeshLambertMaterial({ color: 0x6b4c34 }),
      glass: new THREE.MeshLambertMaterial({ color: 0xaad4eb, transparent: true, opacity: 0.42 }),
      windowFrame: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      curtain: new THREE.MeshLambertMaterial({ color: 0xe9d5c0 }),
      doorWood: new THREE.MeshLambertMaterial({ color: 0x6f472b }),
      brass: new THREE.MeshLambertMaterial({ color: 0xe6b84c }),
      darkMetal: new THREE.MeshLambertMaterial({ color: 0x262b30 }),
      chrome: new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }),
      counter: new THREE.MeshLambertMaterial({ color: 0xd8d2c7 }),
      cabinet: new THREE.MeshLambertMaterial({ color: 0x6c8070 }),
      sofaFabric: new THREE.MeshLambertMaterial({ color: 0x4b6b8a }),
      bedFrame: new THREE.MeshLambertMaterial({ color: 0x5c3d28 }),
      bedSheet: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
      bedBlanketA: new THREE.MeshLambertMaterial({ color: 0x3b6e8c }),
      bedBlanketB: new THREE.MeshLambertMaterial({ color: 0x9a4c56 }),
      bedBlanketC: new THREE.MeshLambertMaterial({ color: 0x4d7c5c }),
      bedBlanketD: new THREE.MeshLambertMaterial({ color: 0x8b6b3e }),
      rugWarm: new THREE.MeshLambertMaterial({ color: 0xa64b3c }),
      rugCool: new THREE.MeshLambertMaterial({ color: 0x3f657a }),
      poolTile: new THREE.MeshLambertMaterial({ color: 0x38bdf8, emissive: 0x0b4a6f }),
      poolWater: new THREE.MeshLambertMaterial({ color: 0x22d3ee, emissive: 0x0e7490, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
      lampOff: new THREE.MeshLambertMaterial({ color: 0xdbe4ec }),
      lampOn: new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
      tvOff: new THREE.MeshLambertMaterial({ color: 0x111827 }),
      tvOn: new THREE.MeshBasicMaterial({ color: 0x60a5fa }),
      fireGlow: new THREE.MeshBasicMaterial({ color: 0xff7b29 }),
      signPost: new THREE.MeshLambertMaterial({ color: 0x523823 }),
      signBoard: new THREE.MeshLambertMaterial({ color: 0xfef3c7 }),
      heliPad: new THREE.MeshLambertMaterial({ color: 0x334155 }),
      heliMark: new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    };
  }

  _buildStreetGrid() {
    const grp = new THREE.Group();
    const streetLen = 250;
    // Main East-West paved avenue ("Solnechnaya Street")
    const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(streetLen, 0.14, 11.5), this.mats.asphaltPlain);
    mainRoad.position.set(0, 0.05, 0);
    mainRoad.receiveShadow = true;
    grp.add(mainRoad);

    // Dashed yellow centerlines
    for (let x = -114; x <= 114; x += 10) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 0.22), this.mats.heliMark);
      dash.position.set(x, 0.055, 0);
      grp.add(dash);
    }

    // North & South Sidewalks + Curbs
    for (const sz of [-7.4, 7.4]) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(streetLen, 0.22, 3.2), this.mats.sidewalk);
      sw.position.set(0, 0.08, sz);
      sw.receiveShadow = true;
      grp.add(sw);
    }

    // East & West Cul-de-Sac Turnaround Pads
    for (const ex of [-128, 128]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 13.5, 0.14, 18), this.mats.asphaltPlain);
      pad.position.set(ex, 0.05, 0);
      grp.add(pad);
      const island = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.34, 14), this.mats.grassPad);
      island.position.set(ex, 0.14, 0);
      grp.add(island);
    }

    // South-East Connector Road leading out of the neighborhood toward Kamenka HQ
    const conn = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.14, 65), this.mats.asphaltPlain);
    conn.position.set(126, 0.05, 38);
    grp.add(conn);

    // Neighborhood Streetlamps along the sidewalk (emissive lanterns, 0 PointLights!)
    for (let x = -108; x <= 108; x += 36) {
      for (const sz of [-8.6, 8.6]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 5.4, 6), this.mats.darkMetal);
        pole.position.set(x, 2.7, sz);
        grp.add(pole);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.3), this.mats.darkMetal);
        arm.position.set(x, 5.3, sz > 0 ? sz - 0.55 : sz + 0.55);
        grp.add(arm);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.55), this.mats.lampOn);
        bulb.position.set(x, 5.18, sz > 0 ? sz - 1.05 : sz + 1.05);
        grp.add(bulb);
      }
    }

    // Neighborhood Welcome Sign at East Entrance
    const archL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), this.mats.signPost);
    archL.position.set(120, 2.3, 14);
    const archR = archL.clone();
    archR.position.set(132, 2.3, 14);
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(13.0, 1.1, 0.42), this.mats.signBoard);
    archTop.position.set(126, 4.4, 14);
    grp.add(archL, archR, archTop);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
    }
    this.rootGroup.add(grp);
    this.streetGroup = grp;
  }

  _initPlots() {
    const spX = this.cfg.plotSpacingX || 48;
    const rowZ = this.cfg.rowOffsetZ || 34;
    for (let i = 0; i < 10; i++) {
      const isNorth = i < 5;
      const col = i % 5;
      const lx = (col - 2) * spX;
      const lz = isNorth ? -rowZ : rowZ;
      const rotY = isNorth ? 0 : Math.PI; // Local +Z always faces the street!
      const plot = {
        id: i + 1,
        lx, lz, rotY,
        gx: this.cfg.x + lx,
        gz: this.cfg.z + lz,
        ownerName: null,
        ownerIsLocal: false,
        variantId: null,
        wallColor: null,
        accentColor: null,
        roofColor: null,
        locked: false,
        partyOn: false,
        lightsOn: { living: true, kitchen: true, bed1: true, bed2: true, bed3: true, bed4: true, exterior: true },
        tvOn: false,
        group: new THREE.Group(),
        houseGroup: null,
        interiorGroup: null,
        doors: [],
        lampMeshes: {},
        tvScreenMesh: null,
        partyLightsGrp: null,
        wallBoxes: [],
        floorZones: [],
        poolBox: null,
        interactables: []
      };
      plot.group.position.set(lx, 0, lz);
      plot.group.rotation.y = rotY;
      this.rootGroup.add(plot.group);

      this._buildPlotBase(plot);
      this.plots.push(plot);
    }
  }

  _plotLocalToWorld(plot, x, y, z) {
    const c = Math.cos(plot.rotY), s = Math.sin(plot.rotY);
    return {
      x: plot.gx + x * c + z * s,
      y: this.baseH + y,
      z: plot.gz - x * s + z * c
    };
  }

  _worldToPlotLocal(plot, gx, gz) {
    const dx = gx - plot.gx, dz = gz - plot.gz;
    const c = Math.cos(plot.rotY), s = Math.sin(plot.rotY);
    return {
      x: dx * c - dz * s,
      z: dx * s + dz * c
    };
  }

  _buildPlotBase(plot) {
    const baseGrp = new THREE.Group();
    // Clean manicured lot lawn (42m x 42m)
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(42, 0.10, 42), this.mats.grassPad);
    lawn.position.set(0, 0.04, 0);
    baseGrp.add(lawn);

    // Paved driveway apron connecting to Solnechnaya Street (local +Z = street side)
    const drive = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.14, 24), this.mats.asphaltPlain);
    drive.position.set(11.5, 0.06, 14.5);
    baseGrp.add(drive);

    // Front walkway from sidewalk to front porch
    const walk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 14), this.mats.sidewalk);
    walk.position.set(0, 0.07, 17.5);
    baseGrp.add(walk);

    // Plot Mailbox & "FOR SALE / PLOT #X" Sign right by the front curb
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.55, 0.18), this.mats.signPost);
    post.position.set(-4.2, 0.78, 21.8);
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.10), this.mats.signBoard);
    board.position.set(-4.2, 1.35, 21.8);
    const mbox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.52), this.mats.darkMetal);
    mbox.position.set(-2.6, 1.12, 21.8);
    const mpost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), this.mats.signPost);
    mpost.position.set(-2.6, 0.55, 21.8);
    baseGrp.add(post, board, mbox, mpost);

    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(baseGrp, null, { castShadow: false, receiveShadow: true });
    }
    plot.group.add(baseGrp);
    plot.baseGroup = baseGrp;

    // Register permanent plot sign interactable
    const signW = this._plotLocalToWorld(plot, -3.6, 1.0, 21.8);
    plot.signInteractable = {
      type: "plot_sign", plot, x: signW.x, y: signW.y, z: signW.z, radius: 4.0,
      getLabel: () => plot.variantId
        ? `🏡 [F] Manage Plot #${plot.id} (${KK.HOUSE_VARIANTS[plot.variantId].name} • ${plot.ownerName || "Owned"})`
        : `🏡 [F] Claim & Build on Plot #${plot.id} (5 House Variants!)`
    };
  }

  // ==========================================================================
  // ARCHITECTURAL MODULAR BUILDER HELPERS (Clean MiSide / Roblox-RP Craft!)
  // ==========================================================================
  _addBox(parent, w, h, d, mat, x, y, z, ry = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    parent.add(m);
    return m;
  }

  // Wall segment with a real cut-out framed glass window + curtains!
  _addWallWithWindow(extGrp, intGrp, wallMat, x0, z0, x1, z1, yBase, wallH, winW = 2.0, winH = 1.45, sillH = 0.85, addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const thick = 0.22;

    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;

    const sideLen = Math.max(0.2, (len - winW) * 0.5);
    const topH = Math.max(0.2, wallH - sillH - winH);

    // Left & right solid piers
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, -winW * 0.5 - sideLen * 0.5);
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, winW * 0.5 + sideLen * 0.5);
    // Sill & Header
    this._addBox(holder, thick, sillH, winW, wallMat, 0, sillH * 0.5, 0);
    this._addBox(holder, thick, topH, winW, wallMat, 0, sillH + winH + topH * 0.5, 0);

    // Window frame + muntin cross + translucent glass
    const wy = sillH + winH * 0.5;
    this._addBox(holder, thick + 0.06, 0.08, winW + 0.10, this.mats.windowFrame, 0, sillH + 0.02, 0);
    this._addBox(holder, thick + 0.06, 0.08, winW + 0.10, this.mats.windowFrame, 0, sillH + winH - 0.02, 0);
    this._addBox(holder, thick + 0.06, winH, 0.08, this.mats.windowFrame, 0, wy, -winW * 0.5);
    this._addBox(holder, thick + 0.06, winH, 0.08, this.mats.windowFrame, 0, wy, winW * 0.5);
    this._addBox(holder, 0.05, winH, 0.05, this.mats.windowFrame, 0, wy, 0);
    this._addBox(holder, 0.05, 0.05, winW, this.mats.windowFrame, 0, wy, 0);
    this._addBox(holder, 0.03, winH - 0.08, winW - 0.08, this.mats.glass, 0, wy, 0);

    // Baseboard trim along bottom
    this._addBox(holder, thick + 0.03, 0.14, len, this.mats.baseboard, 0, 0.07, 0);
    extGrp.add(holder);

    // Cozy interior curtains (in interiorGroup for 85m LOD!)
    if (intGrp) {
      const cH = new THREE.Group();
      cH.position.set(mx, yBase, mz);
      cH.rotation.y = ang;
      this._addBox(cH, 0.08, winH + 0.35, 0.34, this.mats.curtain, 0, wy - 0.05, -winW * 0.5 + 0.12);
      this._addBox(cH, 0.08, winH + 0.35, 0.34, this.mats.curtain, 0, wy - 0.05, winW * 0.5 - 0.12);
      intGrp.add(cH);
    }

    if (addCollider) addCollider(x0, z0, x1, z1, yBase, yBase + wallH);
  }

  // Wall segment with a real cut-out doorway + hinged swinging door!
  _addWallWithDoor(plot, extGrp, dynGrp, wallMat, x0, z0, x1, z1, yBase, wallH, doorW = 1.35, doorH = 2.25, label = "Front Door", addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const thick = 0.22;

    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;

    const sideLen = Math.max(0.2, (len - doorW) * 0.5);
    const topH = Math.max(0.2, wallH - doorH);

    // Left & right solid wall piers (leaving doorway open!)
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, -doorW * 0.5 - sideLen * 0.5);
    this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, doorW * 0.5 + sideLen * 0.5);
    // Door header
    this._addBox(holder, thick, topH, doorW, wallMat, 0, doorH + topH * 0.5, 0);
    // Clean wood door frame
    this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.windowFrame, 0, doorH * 0.5, -doorW * 0.5);
    this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.windowFrame, 0, doorH * 0.5, doorW * 0.5);
    this._addBox(holder, thick + 0.06, 0.09, doorW + 0.12, this.mats.windowFrame, 0, doorH, 0);
    extGrp.add(holder);

    // Hinged swinging door leaf (dynamic, NOT merged!)
    const pivot = new THREE.Group();
    const ux = dx / (len || 1), uz = dz / (len || 1);
    const hingeX = mx - ux * (doorW * 0.5);
    const hingeZ = mz - uz * (doorW * 0.5);
    pivot.position.set(hingeX, yBase, hingeZ);
    pivot.rotation.y = ang;

    const leaf = this._addBox(pivot, 0.08, doorH - 0.04, doorW - 0.06, this.mats.doorWood, 0, (doorH - 0.04) * 0.5, (doorW - 0.06) * 0.5);
    // Brass doorknob on both sides
    this._addBox(pivot, 0.16, 0.06, 0.12, this.mats.brass, 0, 1.05, doorW - 0.18);
    dynGrp.add(pivot);

    const doorObj = { pivot, baseRotY: ang, open: false, openFrac: 0, label };
    plot.doors.push(doorObj);

    const dW = this._plotLocalToWorld(plot, mx, yBase + 1.1, mz);
    plot.interactables.push({
      type: "door", plot, doorObj, x: dW.x, y: dW.y, z: dW.z, radius: 2.6,
      getLabel: () => `${doorObj.open ? "🚪 [F] Close" : "🚪 [F] Open"} ${label}`
    });

    // Add wall colliders ONLY for the solid left/right piers (doorway itself is walkable!)
    if (addCollider && sideLen > 0.25) {
      const p1x = mx - ux * (doorW * 0.5), p1z = mz - uz * (doorW * 0.5);
      const p2x = mx + ux * (doorW * 0.5), p2z = mz + uz * (doorW * 0.5);
      addCollider(x0, z0, p1x, p1z, yBase, yBase + wallH);
      addCollider(p2x, p2z, x1, z1, yBase, yBase + wallH);
    }
  }

  _addSolidWall(extGrp, wallMat, x0, z0, x1, z1, yBase, wallH, addCollider = null) {
    const dx = x1 - x0, dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const ang = Math.atan2(dx, dz);
    const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
    const holder = new THREE.Group();
    holder.position.set(mx, yBase, mz);
    holder.rotation.y = ang;
    this._addBox(holder, 0.22, wallH, len, wallMat, 0, wallH * 0.5, 0);
    this._addBox(holder, 0.25, 0.14, len, this.mats.baseboard, 0, 0.07, 0);
    extGrp.add(holder);
    if (addCollider) addCollider(x0, z0, x1, z1, yBase, yBase + wallH);
  }

  _addPitchedRoof(extGrp, roofMat, accentMat, cx, cz, w, d, yBase, peakH = 2.4) {
    const overhang = 0.65;
    const rw = w + overhang * 2, rd = d + overhang * 2;
    const slopeLen = Math.hypot(rd * 0.5, peakH);
    const slopeAng = Math.atan2(peakH, rd * 0.5);

    const s1 = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, slopeLen), roofMat);
    s1.position.set(cx, yBase + peakH * 0.5, cz - rd * 0.25);
    s1.rotation.x = -slopeAng;
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.18, slopeLen), roofMat);
    s2.position.set(cx, yBase + peakH * 0.5, cz + rd * 0.25);
    s2.rotation.x = slopeAng;
    extGrp.add(s1, s2);

    // Gable end triangles (clean stepped fascia)
    for (const gx of [cx - w * 0.5, cx + w * 0.5]) {
      for (let st = 0; st < 4; st++) {
        const frac = (st + 0.5) / 4;
        const barD = d * (1 - frac);
        if (barD > 0.3) {
          this._addBox(extGrp, 0.20, peakH / 4 + 0.05, barD, accentMat, gx, yBase + frac * peakH, cz);
        }
      }
    }
    // Chimney
    this._addBox(extGrp, 0.9, peakH + 1.1, 0.9, this.mats.darkMetal, cx - w * 0.32, yBase + peakH * 0.6, cz - d * 0.18);
  }

  // Interactive Furniture Builders
  _addRoomCeilingLamp(plot, dynGrp, roomKey, roomName, x, yCeil, z, swX, swZ, yFloor) {
    const on = plot.lightsOn[roomKey] !== false;
    const fix = this._addBox(dynGrp, 0.72, 0.10, 0.72, this.mats.darkMetal, x, yCeil - 0.06, z);
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.58), on ? this.mats.lampOn : this.mats.lampOff);
    bulb.position.set(x, yCeil - 0.12, z);
    dynGrp.add(bulb);
    if (!plot.lampMeshes[roomKey]) plot.lampMeshes[roomKey] = [];
    plot.lampMeshes[roomKey].push({ bulb, x, y: yCeil - 0.4, z, yFloor });

    // Wall light switch plate
    this._addBox(dynGrp, 0.10, 0.22, 0.14, this.mats.windowFrame, swX, yFloor + 1.25, swZ);
    const swW = this._plotLocalToWorld(plot, swX, yFloor + 1.25, swZ);
    plot.interactables.push({
      type: "light_switch", plot, roomKey, roomName, x: swW.x, y: swW.y, z: swW.z, radius: 2.3,
      getLabel: () => `💡 [F] ${plot.lightsOn[roomKey] !== false ? "Turn OFF" : "Turn ON"} ${roomName} Lights`
    });
  }

  _addBed(plot, intGrp, x, yFloor, z, ry, bedName, blanketMat) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    // Frame + headboard + mattress + blanket + 2 pillows + nightstand
    this._addBox(g, 1.85, 0.38, 2.25, this.mats.bedFrame, 0, 0.19, 0);
    this._addBox(g, 1.92, 1.05, 0.14, this.mats.bedFrame, 0, 0.52, -1.08);
    this._addBox(g, 1.72, 0.24, 2.10, this.mats.bedSheet, 0, 0.48, 0.02);
    this._addBox(g, 1.75, 0.26, 1.38, blanketMat || this.mats.bedBlanketA, 0, 0.49, 0.36);
    this._addBox(g, 0.68, 0.14, 0.42, this.mats.bedSheet, -0.44, 0.66, -0.74);
    this._addBox(g, 0.68, 0.14, 0.42, this.mats.bedSheet, 0.44, 0.66, -0.74);
    // Nightstand + table lamp
    this._addBox(g, 0.56, 0.56, 0.52, this.mats.bedFrame, 1.32, 0.28, -0.82);
    this._addBox(g, 0.26, 0.26, 0.26, this.mats.lampOn, 1.32, 0.72, -0.82);
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.65, z);
    plot.interactables.push({
      type: "bed", plot, bedName, x: wP.x, y: wP.y, z: wP.z, yaw: plot.rotY + ry, radius: 2.6,
      getLabel: () => `🛏️ [F] Sleep / Rest in ${bedName} (Full HP + Well-Rested Buff)`
    });
  }

  _addCouch(plot, intGrp, x, yFloor, z, ry, label = "Sofa") {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    this._addBox(g, 2.45, 0.42, 0.92, this.mats.sofaFabric, 0, 0.24, 0);
    this._addBox(g, 2.45, 0.62, 0.22, this.mats.sofaFabric, 0, 0.68, -0.36);
    this._addBox(g, 0.22, 0.52, 0.92, this.mats.sofaFabric, -1.14, 0.46, 0);
    this._addBox(g, 0.22, 0.52, 0.92, this.mats.sofaFabric, 1.14, 0.46, 0);
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.48, z);
    plot.interactables.push({
      type: "seat", plot, label, x: wP.x, y: wP.y, z: wP.z, yaw: plot.rotY + ry, radius: 2.4,
      getLabel: () => `🛋️ [F] Sit on ${label}`
    });
  }

  _addKitchenSet(plot, intGrp, x, yFloor, z, ry, label = "Kitchen Stove") {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    // Lower cabinets + countertop
    this._addBox(g, 3.4, 0.88, 0.76, this.mats.cabinet, 0, 0.44, 0);
    this._addBox(g, 3.48, 0.08, 0.82, this.mats.counter, 0, 0.90, 0);
    // Stove burners + cooking pot!
    this._addBox(g, 0.88, 0.06, 0.68, this.mats.darkMetal, -0.6, 0.96, 0);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.22, 10), this.mats.chrome);
    pot.position.set(-0.6, 1.09, 0);
    g.add(pot);
    // Sink basin + faucet
    this._addBox(g, 0.72, 0.05, 0.52, this.mats.chrome, 0.75, 0.95, 0);
    // Upper wall cabinets
    this._addBox(g, 2.8, 0.78, 0.42, this.mats.cabinet, 0.1, 2.15, -0.18);
    // Fridge beside counter
    this._addBox(g, 0.86, 2.05, 0.82, this.mats.windowFrame, -2.25, 1.02, 0);
    this._addBox(g, 0.06, 0.55, 0.06, this.mats.chrome, -1.92, 1.35, 0.44);
    intGrp.add(g);

    const wP = this._plotLocalToWorld(plot, x - 0.5, yFloor + 1.0, z);
    plot.interactables.push({
      type: "stove", plot, label, x: wP.x, y: wP.y, z: wP.z, radius: 2.8,
      getLabel: () => `🍳 [F] Cook Meals at ${label} (Store in [E] Inventory!)`
    });
  }

  _addTvStand(plot, intGrp, dynGrp, x, yFloor, z, ry) {
    const g = new THREE.Group();
    g.position.set(x, yFloor, z);
    g.rotation.y = ry;
    this._addBox(g, 1.85, 0.54, 0.52, this.mats.bedFrame, 0, 0.27, 0);
    this._addBox(g, 1.55, 0.92, 0.08, this.mats.darkMetal, 0, 1.04, 0);
    intGrp.add(g);

    const scr = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 0.04), plot.tvOn ? this.mats.tvOn : this.mats.tvOff);
    scr.position.set(x + Math.sin(ry) * 0.04, yFloor + 1.04, z + Math.cos(ry) * 0.04);
    scr.rotation.y = ry;
    dynGrp.add(scr);
    plot.tvScreenMesh = scr;

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.9, z);
    plot.interactables.push({
      type: "tv", plot, x: wP.x, y: wP.y, z: wP.z, radius: 2.5,
      getLabel: () => `📺 [F] ${plot.tvOn ? "Turn OFF" : "Turn ON"} Living Room TV`
    });
  }

  _addBackyardBbq(plot, extGrp, x, yFloor, z) {
    this._addBox(extGrp, 1.25, 0.92, 0.72, this.mats.darkMetal, x, yFloor + 0.46, z);
    this._addBox(extGrp, 1.05, 0.08, 0.56, this.mats.fireGlow, x, yFloor + 0.94, z);
    // Picnic table nearby
    this._addBox(extGrp, 2.2, 0.12, 1.1, this.mats.bedFrame, x + 2.6, yFloor + 0.76, z);
    this._addBox(extGrp, 2.2, 0.10, 0.36, this.mats.bedFrame, x + 2.6, yFloor + 0.42, z - 0.85);
    this._addBox(extGrp, 2.2, 0.10, 0.36, this.mats.bedFrame, x + 2.6, yFloor + 0.42, z + 0.85);

    const wP = this._plotLocalToWorld(plot, x, yFloor + 0.9, z);
    plot.interactables.push({
      type: "stove", plot, label: "Backyard BBQ Grill", x: wP.x, y: wP.y, z: wP.z, radius: 2.8,
      getLabel: () => `🔥 [F] Grill Shashlik & Meals at Backyard BBQ (Store in [E] Inventory!)`
    });
    const bP = this._plotLocalToWorld(plot, x + 2.6, yFloor + 0.48, z + 0.85);
    plot.interactables.push({
      type: "seat", plot, label: "Picnic Bench", x: bP.x, y: bP.y, z: bP.z, yaw: plot.rotY + Math.PI, radius: 2.3,
      getLabel: () => `🪑 [F] Sit at Backyard Picnic Bench`
    });
  }

  _addBackyardPool(plot, extGrp, x, z, w, d, withDivingBoard = false) {
    // Raised stone pool deck surround + glowing turquoise basin
    this._addBox(extGrp, w + 3.4, 0.24, d + 3.4, this.mats.sidewalk, x, 0.12, z);
    this._addBox(extGrp, w, 0.16, d, this.mats.poolTile, x, 0.08, z);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, d - 0.2), this.mats.poolWater);
    water.rotation.x = -Math.PI * 0.5;
    water.position.set(x, 0.26, z);
    extGrp.add(water);

    if (withDivingBoard) {
      this._addBox(extGrp, 0.65, 0.10, 2.1, this.mats.windowFrame, x, 0.58, z + d * 0.5 + 0.35);
      this._addBox(extGrp, 0.50, 0.42, 0.50, this.mats.chrome, x, 0.32, z + d * 0.5 + 1.0);
    }

    // 2 Poolside Loungers (sittable!)
    for (const sx of [-w * 0.35, w * 0.35]) {
      const lx = x + sx, lz = z - d * 0.5 - 1.15;
      this._addBox(extGrp, 0.82, 0.28, 1.95, this.mats.windowFrame, lx, 0.32, lz);
      this._addBox(extGrp, 0.78, 0.12, 1.85, this.mats.sofaFabric, lx, 0.48, lz);
      const lW = this._plotLocalToWorld(plot, lx, 0.55, lz);
      plot.interactables.push({
        type: "seat", plot, label: "Pool Lounger", x: lW.x, y: lW.y, z: lW.z, yaw: plot.rotY, radius: 2.2,
        getLabel: () => `🏖️ [F] Relax on Pool Lounger`
      });
    }

    plot.poolBox = { minX: x - w * 0.5, maxX: x + w * 0.5, minZ: z - d * 0.5, maxZ: z + d * 0.5, waterY: this.baseH + 0.26 };
  }

  _addStaircase(plot, extGrp, x, y0, y1, zStart, zEnd, stairW = 1.65) {
    const steps = 10;
    const dz = (zEnd - zStart) / steps;
    const dy = (y1 - y0) / steps;
    for (let s = 0; s < steps; s++) {
      this._addBox(extGrp, stairW, dy * (s + 1), Math.abs(dz) + 0.04, this.mats.bedFrame, x, y0 + dy * (s + 1) * 0.5, zStart + dz * (s + 0.5));
    }
    // Handrail
    this._addBox(extGrp, 0.08, 0.95, Math.abs(zEnd - zStart), this.mats.baseboard, x + stairW * 0.5, (y0 + y1) * 0.5 + 0.45, (zStart + zEnd) * 0.5);
    plot.floorZones.push({
      kind: "stair",
      minX: x - stairW * 0.55, maxX: x + stairW * 0.55,
      minZ: Math.min(zStart, zEnd) - 0.3, maxZ: Math.max(zStart, zEnd) + 0.3,
      zStart, zEnd, y0, y1
    });
  }

  // ==========================================================================
  // BUILD / REBUILD A HOUSE VARIANT ON A PLOT
  // ==========================================================================
  setPlotHouse(plotId, opts = {}) {
    const plot = this.plots.find((p) => p.id === plotId);
    if (!plot) return null;

    // Dispose previous house geometry cleanly (zero GPU leak!)
    if (plot.houseGroup) {
      plot.group.remove(plot.houseGroup);
      plot.houseGroup.traverse((ch) => {
        if (ch.isMesh && ch.geometry) ch.geometry.dispose();
      });
      plot.houseGroup = null;
      plot.interiorGroup = null;
    }
    plot.doors = [];
    plot.lampMeshes = {};
    plot.tvScreenMesh = null;
    plot.partyLightsGrp = null;
    plot.wallBoxes = [];
    plot.floorZones = [];
    plot.poolBox = null;
    plot.interactables = [plot.signInteractable];

    const vid = opts.variantId;
    if (!vid || !KK.HOUSE_VARIANTS[vid]) {
      plot.variantId = null;
      plot.ownerName = null;
      plot.ownerIsLocal = false;
      plot.partyOn = false;
      return plot;
    }

    const vDef = KK.HOUSE_VARIANTS[vid];
    plot.variantId = vid;
    plot.ownerName = opts.ownerName || plot.ownerName || "Player";
    plot.ownerIsLocal = opts.ownerIsLocal !== undefined ? !!opts.ownerIsLocal : plot.ownerIsLocal;
    plot.wallColor = opts.wallColor || vDef.wallColor;
    plot.accentColor = opts.accentColor || vDef.accentColor;
    plot.roofColor = opts.roofColor || vDef.roofColor;
    if (opts.locked !== undefined) plot.locked = !!opts.locked;
    if (opts.partyOn !== undefined) plot.partyOn = !!opts.partyOn;

    const wallMat = new THREE.MeshLambertMaterial({ color: plot.wallColor });
    const accentMat = new THREE.MeshLambertMaterial({ color: plot.accentColor });
    const roofMat = new THREE.MeshLambertMaterial({ color: plot.roofColor });

    const houseGrp = new THREE.Group();
    const extGrp = new THREE.Group();
    const intGrp = new THREE.Group();
    const dynGrp = new THREE.Group();
    houseGrp.add(extGrp, intGrp, dynGrp);

    const addCollider = (x0, z0, x1, z1, minY, maxY) => {
      plot.wallBoxes.push({
        minX: Math.min(x0, x1) - 0.24, maxX: Math.max(x0, x1) + 0.24,
        minZ: Math.min(z0, z1) - 0.24, maxZ: Math.max(z0, z1) + 0.24,
        minY, maxY
      });
    };

    const y1 = 0.28; // Raised foundation floor height
    const fH = 3.05; // Cozy 3.05m ceiling height (1:1 human scale!)

    if (vid === "dacha") {
      // ── VARIANT 1: COZY COUNTRY DACHA (10m x 8m, 1 Bedroom) ──
      const hw = 5.0, hd = 4.0;
      this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.sidewalk, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
      // Front timber porch
      this._addBox(extGrp, 6.2, 0.24, 2.6, this.mats.bedFrame, 0, 0.12, hd + 1.3);
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 2.6, y: y1 });

      // Exterior walls (front door + windows)
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.35, 2.25, "Dacha Front Door", addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 2.2, 1.4, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
      // Interior bedroom partition with doorway
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 0.8, -hd, 0.8, hd, y1, fH, 1.25, 2.2, "Bedroom Door", addCollider);
      this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0, hw * 2, hd * 2, y1 + fH, 2.2);

      // Living & Kitchenette (West side)
      this._addBox(intGrp, 3.2, 0.04, 2.4, this.mats.rugWarm, -2.4, y1 + 0.03, 0.8);
      this._addCouch(plot, intGrp, -2.4, y1, 1.8, Math.PI, "Dacha Sofa");
      this._addTvStand(plot, intGrp, dynGrp, -2.4, y1, -0.4, 0);
      this._addKitchenSet(plot, intGrp, -2.2, y1, -3.4, 0, "Woodstove Kitchen");
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Living Room", -2.2, y1 + fH, 0.2, -0.9, hd - 0.16, y1);

      // Bedroom 1 (East side)
      this._addBed(plot, intGrp, 3.0, y1, -1.6, 0, "Master Bed", this.mats.bedBlanketA);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Bedroom", 2.9, y1 + fH, 0.4, 1.1, hd - 0.16, y1);

      // Backyard campfire
      this._addBackyardBbq(plot, extGrp, -2.0, 0.06, -hd - 4.2);

    } else if (vid === "cottage") {
      // ── VARIANT 2: KAMENKA FAMILY COTTAGE (14m x 10m, 2 Bedrooms + Carport + BBQ) ──
      const hw = 7.0, hd = 5.0;
      this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.sidewalk, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
      this._addBox(extGrp, 5.4, 0.07, 4.4, this.mats.tileFloor, -4.1, y1 + 0.01, -2.6);
      this._addBox(extGrp, 6.8, 0.24, 2.5, this.mats.sidewalk, 0, 0.12, hd + 1.25);
      // Side Carport
      this._addBox(extGrp, 5.4, 0.18, 7.6, roofMat, hw + 2.8, y1 + fH - 0.1, 0.5);
      for (const cz of [-2.8, 3.8]) this._addBox(extGrp, 0.24, fH, 0.24, accentMat, hw + 5.2, y1 + fH * 0.5, cz);
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 2.5, y: y1 });

      // Exterior walls
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.4, 2.25, "Cottage Front Door", addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, 0, -hd, y1, fH, 2.4, 1.45, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, 0, -hd, hw, -hd, y1, fH, 2.4, 1.45, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.4, 1.45, 0.85, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.4, 1.45, 0.85, addCollider);

      // Interior partitions for 2 Bedrooms on East side
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, 0, 1.5, hd, y1, fH, 1.2, 2.2, "Bedroom 1 Door", addCollider);
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, -hd, 1.5, 0, y1, fH, 1.2, 2.2, "Bedroom 2 Door", addCollider);
      this._addSolidWall(extGrp, this.mats.intWall, 1.5, 0, hw, 0, y1, fH, addCollider);
      this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0, hw * 2, hd * 2, y1 + fH, 2.6);

      // Living + Kitchen (West half)
      this._addBox(intGrp, 3.8, 0.04, 2.8, this.mats.rugCool, -3.2, y1 + 0.03, 1.8);
      this._addCouch(plot, intGrp, -3.4, y1, 2.8, Math.PI, "Family Sofa");
      this._addTvStand(plot, intGrp, dynGrp, -3.4, y1, 0.1, 0);
      this._addKitchenSet(plot, intGrp, -3.4, y1, -4.3, 0, "Cottage Kitchen");
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Living & Kitchen", -3.0, y1 + fH, 0.2, -1.2, hd - 0.16, y1);

      // 2 Bedrooms (East half)
      this._addBed(plot, intGrp, 4.4, y1, 2.4, Math.PI * 0.5, "Master Bedroom", this.mats.bedBlanketA);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Bedroom", 4.2, y1 + fH, 2.4, 1.8, 4.7, y1);
      this._addBed(plot, intGrp, 4.4, y1, -2.5, Math.PI * 0.5, "Guest Bedroom", this.mats.bedBlanketB);
      this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Guest Bedroom", 4.2, y1 + fH, -2.5, 1.8, -0.3, y1);

      // Backyard BBQ Grill
      this._addBackyardBbq(plot, extGrp, -2.5, 0.06, -hd - 4.8);

    } else {
      // ── 2-STORY VARIANTS: TOWNHOUSE (2 Bed), MODERN VILLA (3 Bed + Pool), MEGA-ESTATE (4 Bed + Pool + DJ + Helipad) ──
      const isEstate = (vid === "estate");
      const isVilla = (vid === "villa");
      const hw = isEstate ? 9.0 : (isVilla ? 7.8 : 6.6);
      const hd = isEstate ? 6.2 : (isVilla ? 5.6 : 5.0);
      const y2 = y1 + fH + 0.18;

      // Ground & 2nd-floor slabs (leaving stairwell opening at x: -hw+0.6 .. -hw+2.4, z: -2.2 .. 2.2)
      this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.sidewalk, 0, 0.14, 0);
      this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
      this._addBox(extGrp, 6.2, 0.07, 4.6, this.mats.tileFloor, -hw + 5.4, y1 + 0.01, -hd + 2.4);
      this._addBox(extGrp, 7.6, 0.24, 2.6, this.mats.sidewalk, 0, 0.12, hd + 1.3);

      // 2nd Floor Deck (split around stairwell opening on West side)
      const stX = -hw + 1.45;
      this._addBox(extGrp, (hw * 2) - 2.6, 0.20, hd * 2 - 0.1, this.mats.woodFloor, 1.3, y2 - 0.08, 0);
      this._addBox(extGrp, 2.6, 0.20, hd - 2.3, this.mats.woodFloor, stX, y2 - 0.08, -hd + (hd - 2.3) * 0.5);
      this._addBox(extGrp, 2.6, 0.20, hd - 2.3, this.mats.woodFloor, stX, y2 - 0.08, hd - (hd - 2.3) * 0.5);

      // Front 2nd-floor balcony
      this._addBox(extGrp, 6.4, 0.18, 2.1, this.mats.sidewalk, 1.2, y2 - 0.08, hd + 1.05);
      this._addBox(extGrp, 6.4, 0.95, 0.10, this.mats.glass, 1.2, y2 + 0.48, hd + 2.05);

      // Walkable Floor Zones + Staircase
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 2.6, y: y1 });
      plot.floorZones.push({ kind: "flat", minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd + 2.1, y: y2 });
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: -hd, maxZ: -2.0, y: y2 });
      plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: 2.0, maxZ: hd, y: y2 });
      this._addStaircase(plot, extGrp, stX, y1, y2, 2.0, -2.0, 1.75);

      // Ground Floor Exterior Walls (front + back patio door + big windows)
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.5, 2.3, "Main Entrance Door", addCollider);
      if (vDef.hasPool) {
        this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 2.2, 2.35, "Pool Patio Door", addCollider);
      } else {
        this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 3.2, 1.6, 0.75, addCollider);
      }
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.8, 1.6, 0.75, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.8, 1.6, 0.75, addCollider);

      // 2nd Floor Exterior Walls
      this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y2, fH, 1.6, 2.25, "Balcony Door", addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 3.4, 1.6, 0.8, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y2, fH, 2.6, 1.5, 0.8, addCollider);
      this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y2, fH, 2.6, 1.5, 0.8, addCollider);

      // Roof (Pitched for Townhouse, Modern Flat Architectural Roof + Parapet for Villa & Estate!)
      if (vid === "townhouse") {
        this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0, hw * 2, hd * 2, y2 + fH, 2.5);
      } else {
        const yRoof = y2 + fH;
        this._addBox(extGrp, hw * 2 + 1.2, 0.34, hd * 2 + 1.2, roofMat, 0, yRoof + 0.17, 0);
        // Architectural cedar/dark accent overhang beams
        this._addBox(extGrp, hw * 2 + 1.4, 0.24, 0.35, accentMat, 0, yRoof + 0.44, hd + 0.55);
        this._addBox(extGrp, hw * 2 + 1.4, 0.24, 0.35, accentMat, 0, yRoof + 0.44, -hd - 0.55);
        // Rooftop Helipad on Mega-Estate!
        if (vDef.hasHelipad) {
          this._addBox(extGrp, 10.5, 0.14, 9.5, this.mats.heliPad, 0, yRoof + 0.40, 0);
          this._addBox(extGrp, 0.55, 0.16, 4.2, this.mats.heliMark, -1.6, yRoof + 0.42, 0);
          this._addBox(extGrp, 0.55, 0.16, 4.2, this.mats.heliMark, 1.6, yRoof + 0.42, 0);
          this._addBox(extGrp, 3.4, 0.16, 0.55, this.mats.heliMark, 0, yRoof + 0.42, 0);
        }
      }

      // Ground Floor Living Hall + Kitchen
      this._addBox(intGrp, 4.8, 0.04, 3.4, this.mats.rugWarm, 1.2, y1 + 0.03, 1.6);
      this._addCouch(plot, intGrp, 1.2, y1, 2.8, Math.PI, "Lounge Sofa");
      this._addTvStand(plot, intGrp, dynGrp, 1.2, y1, -0.3, 0);
      this._addKitchenSet(plot, intGrp, -hw + 5.6, y1, -hd + 0.65, 0, isEstate ? "Chef's Kitchen" : "Island Kitchen");
      this._addRoomCeilingLamp(plot, dynGrp, "living", "Main Hall", 1.2, y1 + fH, 1.2, -1.2, hd - 0.16, y1);

      // Ground-floor Guest Bedroom (Villa = Bed 3, Estate = Bed 4)
      if (isVilla || isEstate) {
        this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, -hd, hw - 4.4, 1.0, y1, fH, 1.2, 2.2, "Downstairs Suite Door", addCollider);
        this._addSolidWall(extGrp, this.mats.intWall, hw - 4.4, 1.0, hw, 1.0, y1, fH, addCollider);
        this._addBed(plot, intGrp, hw - 2.1, y1, -hd + 2.4, 0, "Ground Guest Suite", this.mats.bedBlanketC);
        this._addRoomCeilingLamp(plot, dynGrp, "bed3", "Ground Suite", hw - 2.2, y1 + fH, -1.8, hw - 4.2, 0.7, y1);
      }

      // Upstairs Bedrooms (Townhouse: 2, Villa: 2 upstairs = 3 total, Estate: 3 upstairs = 4 total!)
      this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 0.4, -hd, 0.4, 0.5, y2, fH, 1.2, 2.2, "Master Suite Door", addCollider);
      this._addBed(plot, intGrp, hw - 2.4, y2, -hd + 2.4, 0, "Upstairs Master Suite", this.mats.bedBlanketA);
      this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Suite", hw - 2.6, y2 + fH, -2.0, 0.7, 0.2, y2);

      this._addBed(plot, intGrp, -1.8, y2, -hd + 2.4, 0, "Upstairs Bedroom 2", this.mats.bedBlanketB);
      this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Bedroom 2", -1.8, y2 + fH, -1.8, -0.2, -0.4, y2);

      if (isEstate) {
        this._addBed(plot, intGrp, hw - 2.4, y2, hd - 2.4, Math.PI, "Upstairs Bedroom 4", this.mats.bedBlanketD);
        this._addRoomCeilingLamp(plot, dynGrp, "bed4", "Bedroom 4", hw - 2.4, y2 + fH, hd - 2.4, hw - 4.0, hd - 0.3, y2);
      }

      // Backyard Pool & BBQ on Villa / Estate
      if (vDef.hasPool) {
        this._addBackyardPool(plot, extGrp, 0, -hd - 6.8, isEstate ? 12.0 : 9.0, isEstate ? 6.4 : 5.2, isEstate);
        this._addBackyardBbq(plot, extGrp, hw - 2.0, 0.06, -hd - 2.6);
      } else {
        this._addBackyardBbq(plot, extGrp, -2.0, 0.06, -hd - 4.5);
      }

      // DJ Booth & Party String Lights (Mega-Estate — plus any house can host parties!)
      if (vDef.hasDj) {
        const djX = -hw + 2.2, djZ = -hd - 3.2;
        this._addBox(extGrp, 2.2, 1.15, 0.9, this.mats.darkMetal, djX, 0.58, djZ);
        this._addBox(extGrp, 1.9, 0.14, 0.6, this.mats.tvOn, djX, 1.20, djZ);
        const djW = this._plotLocalToWorld(plot, djX, 1.0, djZ);
        plot.interactables.push({
          type: "party_dj", plot, x: djW.x, y: djW.y, z: djW.z, radius: 3.0,
          getLabel: () => `🎉 [F] ${plot.partyOn ? "End House Party" : "HOST HOUSE PARTY! (Lights + Squad Buff)"}`
        });
      }
    }

    // Party String Lights Overhead (toggled visible when plot.partyOn === true!)
    const partyGrp = new THREE.Group();
    const partyColors = [0xff4d6d, 0x38bdf8, 0xfacc15, 0x2de08b, 0xc084fc];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: partyColors[i % partyColors.length] });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 6), mat);
      orb.position.set(-9 + i * 2.0, 4.8 + Math.sin(i * 0.9) * 0.35, 9.5);
      partyGrp.add(orb);
    }
    partyGrp.visible = !!plot.partyOn;
    dynGrp.add(partyGrp);
    plot.partyLightsGrp = partyGrp;

    // Batch static exterior & interior geometry for locked 60 FPS!
    if (KK.mergeStaticGroup) {
      KK.mergeStaticGroup(extGrp, null, { castShadow: false, receiveShadow: true });
      KK.mergeStaticGroup(intGrp, null, { castShadow: false, receiveShadow: false });
    }

    plot.group.add(houseGrp);
    plot.houseGroup = houseGrp;
    plot.interiorGroup = intGrp;
    return plot;
  }

  // ==========================================================================
  // WALKABLE FLOORS, STAIRS, WALL COLLISIONS & POOL DETECTION
  // ==========================================================================
  getFloorHeightAt(gx, gz, curY) {
    if (Math.abs(gx - this.cfg.x) > 155 || Math.abs(gz - this.cfg.z) > 95) return null;
    let bestY = null;
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.variantId || plot.floorZones.length === 0) continue;
      if (Math.abs(gx - plot.gx) > 24 || Math.abs(gz - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, gx, gz);
      for (let z = 0; z < plot.floorZones.length; z++) {
        const fz = plot.floorZones[z];
        if (loc.x < fz.minX || loc.x > fz.maxX || loc.z < fz.minZ || loc.z > fz.maxZ) continue;
        let fy;
        if (fz.kind === "stair") {
          const t = Math.max(0, Math.min(1, (loc.z - fz.zStart) / ((fz.zEnd - fz.zStart) || 1)));
          fy = this.baseH + fz.y0 + (fz.y1 - fz.y0) * t;
        } else {
          fy = this.baseH + fz.y;
        }
        // Pick highest floor that is <= curY + 1.15m (so you walk smoothly under 2nd floor, or climb stairs onto it!)
        if (fy <= curY + 1.15 && (bestY === null || fy > bestY)) {
          bestY = fy;
        }
      }
    }
    return bestY;
  }

  resolveWallCollision(playerFoot) {
    if (!playerFoot || Math.abs(playerFoot.x - this.cfg.x) > 155 || Math.abs(playerFoot.z - this.cfg.z) > 95) return;
    const pRad = 0.42;
    const relY = (playerFoot.y || this.baseH) - this.baseH;
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.variantId || plot.wallBoxes.length === 0) continue;
      if (Math.abs(playerFoot.x - plot.gx) > 24 || Math.abs(playerFoot.z - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, playerFoot.x, playerFoot.z);
      let pushed = false;
      for (let b = 0; b < plot.wallBoxes.length; b++) {
        const wb = plot.wallBoxes[b];
        if (relY + 1.5 < wb.minY || relY > wb.maxY - 0.15) continue;
        if (loc.x > wb.minX - pRad && loc.x < wb.maxX + pRad && loc.z > wb.minZ - pRad && loc.z < wb.maxZ + pRad) {
          const penL = Math.abs(loc.x - (wb.minX - pRad));
          const penR = Math.abs((wb.maxX + pRad) - loc.x);
          const penN = Math.abs(loc.z - (wb.minZ - pRad));
          const penS = Math.abs((wb.maxZ + pRad) - loc.z);
          const m = Math.min(penL, penR, penN, penS);
          if (m === penL) loc.x = wb.minX - pRad;
          else if (m === penR) loc.x = wb.maxX + pRad;
          else if (m === penN) loc.z = wb.minZ - pRad;
          else loc.z = wb.maxZ + pRad;
          pushed = true;
        }
      }
      if (pushed) {
        const w = this._plotLocalToWorld(plot, loc.x, 0, loc.z);
        playerFoot.x = w.x;
        playerFoot.z = w.z;
      }
    }
  }

  isInAnyPool(gx, gz) {
    if (Math.abs(gx - this.cfg.x) > 155 || Math.abs(gz - this.cfg.z) > 95) return false;
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.poolBox) continue;
      if (Math.abs(gx - plot.gx) > 24 || Math.abs(gz - plot.gz) > 24) continue;
      const loc = this._worldToPlotLocal(plot, gx, gz);
      const pb = plot.poolBox;
      if (loc.x >= pb.minX && loc.x <= pb.maxX && loc.z >= pb.minZ && loc.z <= pb.maxZ) return true;
    }
    return false;
  }

  // ==========================================================================
  // NEARBY [F] INTERACTION DISCOVERY & EXECUTION
  // ==========================================================================
  findNearestInteractable(gx, gy, gz) {
    if (Math.abs(gx - this.cfg.x) > 155 || Math.abs(gz - this.cfg.z) > 95) return null;
    let best = null, bestD = Infinity;
    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (Math.abs(gx - plot.gx) > 28 || Math.abs(gz - plot.gz) > 28) continue;
      const list = plot.interactables.length > 0 ? plot.interactables : [plot.signInteractable];
      for (let j = 0; j < list.length; j++) {
        const it = list[j];
        if (!it) continue;
        const dy = Math.abs((gy + 1.0) - it.y);
        if (dy > 2.2) continue;
        const d = Math.hypot(gx - it.x, gz - it.z);
        if (d <= it.radius && d < bestD) { bestD = d; best = it; }
      }
    }
    return best;
  }

  interact(item, game) {
    if (!item || !game) return false;
    const plot = item.plot;
    if (item.type === "plot_sign") {
      game._activeHousePlotId = plot.id;
      if (game.ui && game.ui.openModal) game.ui.openModal("house_plot");
      return true;
    }
    if (item.type === "door") {
      if (plot.locked && !plot.ownerIsLocal) {
        if (game.ui) game.ui.toast(`🔒 Plot #${plot.id} is locked by ${plot.ownerName}!`, true);
        return true;
      }
      item.doorObj.open = !item.doorObj.open;
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      return true;
    }
    if (item.type === "light_switch") {
      const rk = item.roomKey;
      plot.lightsOn[rk] = !(plot.lightsOn[rk] !== false);
      const isOn = plot.lightsOn[rk];
      const arr = plot.lampMeshes[rk] || [];
      for (let i = 0; i < arr.length; i++) {
        arr[i].bulb.material = isOn ? this.mats.lampOn : this.mats.lampOff;
      }
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui) game.ui.toast(`💡 ${item.roomName} lights ${isOn ? "ON" : "OFF"}`);
      return true;
    }
    if (item.type === "tv") {
      plot.tvOn = !plot.tvOn;
      if (plot.tvScreenMesh) plot.tvScreenMesh.material = plot.tvOn ? this.mats.tvOn : this.mats.tvOff;
      if (game.audio && game.audio.playThermalClick) game.audio.playThermalClick();
      if (game.ui) game.ui.toast(`📺 Living Room TV ${plot.tvOn ? "ON" : "OFF"}`);
      return true;
    }
    if (item.type === "seat") {
      if (game.playerFoot) {
        game.playerFoot.seated = { x: item.x, y: item.y, z: item.z, yaw: item.yaw, label: item.label };
        game.playerFoot.x = item.x;
        game.playerFoot.y = item.y;
        game.playerFoot.z = item.z;
        game.playerFoot.yaw = item.yaw;
        if (game.ui) game.ui.toast(`🛋️ Sitting on ${item.label} (Press [WASD] or [Space] to stand up)`);
      }
      return true;
    }
    if (item.type === "bed") {
      game.playerHp = Math.max(game.playerHp || 100, 100);
      game._shellShockTimer = 0;
      game.shellshockTimer = 0;
      game.homeBuffs = game.homeBuffs || {};
      game.homeBuffs.wellRested = 900; // 15 min +15% delivery cash/XP!
      if (game.weather && (!game.network || game.network.mode === "offline") && (game.weather.timeOfDay >= 19.0 || game.weather.timeOfDay < 5.5)) {
        game.weather.setEnvironment(7.5, game.weather.weather, game.weather.timeScale);
      }
      if (game.audio && game.audio.playCash) game.audio.playCash();
      if (game.ui) game.ui.toast(`🛏️ Rested in ${item.bedName}! Full HP + WELL-RESTED (+15% Delivery Pay for 15m)`);
      return true;
    }
    if (item.type === "stove") {
      game._activeKitchenLabel = item.label || "Home Kitchen";
      if (game.ui && game.ui.openModal) game.ui.openModal("kitchen");
      return true;
    }
    if (item.type === "party_dj") {
      this.toggleParty(plot.id, game);
      return true;
    }
    return false;
  }

  toggleParty(plotId, game) {
    const plot = this.plots.find((p) => p.id === plotId);
    if (!plot || !plot.variantId) return;
    plot.partyOn = !plot.partyOn;
    if (plot.partyLightsGrp) plot.partyLightsGrp.visible = plot.partyOn;
    if (plot.partyOn) {
      game.homeBuffs = game.homeBuffs || {};
      game.homeBuffs.partyHype = 600;
      if (game.ui) game.ui.toast(`🎉 HOUSE PARTY STARTED AT PLOT #${plot.id}! (+20% Party Hype Buff!)`);
      if (game.network && game.network.send) {
        game.network.send({ type: "chat_msg", sender: "KAMENKA PINES", text: `🎉 ${game.network.callsign || "A player"} is throwing a HOUSE PARTY at Plot #${plot.id}! Pull up!`, system: true });
      }
    } else if (game.ui) {
      game.ui.toast(`Plot #${plot.id} house party ended.`);
    }
  }

  // ==========================================================================
  // PER-FRAME UPDATE (Door Animations, 85m Interior LOD, Shared Room Light, Pool Buff)
  // ==========================================================================
  update(dt, focusGx, focusGz, game) {
    const distDistrict = Math.hypot(focusGx - this.cfg.x, focusGz - this.cfg.z);
    const showDistrict = distDistrict < 2600;
    this.rootGroup.visible = showDistrict;
    if (!showDistrict) {
      this.sharedRoomLight.intensity = 0;
      return;
    }

    let litX = 0, litY = 0, litZ = 0, litFound = false;
    const pGx = (game && game.onFoot && game.playerFoot) ? game.playerFoot.x : focusGx;
    const pGy = (game && game.onFoot && game.playerFoot) ? game.playerFoot.y : this.baseH;
    const pGz = (game && game.onFoot && game.playerFoot) ? game.playerFoot.z : focusGz;

    for (let i = 0; i < this.plots.length; i++) {
      const plot = this.plots[i];
      if (!plot.houseGroup) continue;
      const dPlot = Math.hypot(pGx - plot.gx, pGz - plot.gz);

      // 85m interior furniture LOD culling (60 FPS when driving down the street!)
      if (plot.interiorGroup) plot.interiorGroup.visible = dPlot < 85;

      // Smooth swinging door animation
      for (let d = 0; d < plot.doors.length; d++) {
        const dr = plot.doors[d];
        const target = dr.open ? 1 : 0;
        if (Math.abs(dr.openFrac - target) > 0.002) {
          dr.openFrac += (target - dr.openFrac) * Math.min(1, dt * 10);
          dr.pivot.rotation.y = dr.baseRotY + dr.openFrac * 1.62;
        }
      }

      // Party string light pulse
      if (plot.partyOn && plot.partyLightsGrp && dPlot < 140) {
        plot.partyLightsGrp.position.y = Math.sin(performance.now() * 0.006 + i) * 0.08;
      }

      // Move 1 shared interior bounce light to the lit room the player is inside!
      if (!litFound && dPlot < 14) {
        let bestLamp = null, bestLd = 9.0;
        for (const rk in plot.lampMeshes) {
          if (plot.lightsOn[rk] === false) continue;
          const arr = plot.lampMeshes[rk];
          for (let li = 0; li < arr.length; li++) {
            const lp = arr[li];
            const lw = this._plotLocalToWorld(plot, lp.x, lp.y, lp.z);
            const ld = Math.hypot(pGx - lw.x, pGz - lw.z);
            if (Math.abs(pGy - (this.baseH + lp.yFloor)) < 2.4 && ld < bestLd) {
              bestLd = ld;
              bestLamp = lw;
            }
          }
        }
        if (bestLamp) {
          litFound = true;
          litX = bestLamp.x - this.cfg.x;
          litY = bestLamp.y - this.baseH;
          litZ = bestLamp.z - this.cfg.z;
        }
      }
    }

    if (litFound) {
      this.sharedRoomLight.position.set(litX, litY, litZ);
      this.sharedRoomLight.intensity = 1.65;
    } else {
      this.sharedRoomLight.intensity = 0;
    }

    // Swimmable Pool Refreshed Buff!
    if (game && game.onFoot && game.playerFoot && this.isInAnyPool(game.playerFoot.x, game.playerFoot.z)) {
      game.homeBuffs = game.homeBuffs || {};
      if ((game.homeBuffs.poolRefreshed || 0) < 300) {
        game.homeBuffs.poolRefreshed = 480;
        game._shellShockTimer = 0;
        game.shellshockTimer = 0;
        if (game.ui) game.ui.toast("🏊 Pool Refresh! +14% Sprint Speed & Shellshock Cleared (8m)");
      }
    }
  }
};
