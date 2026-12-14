// Auto-modularized from js/world.js
window.KK = window.KK || {};

Object.assign(KK.World.prototype, {
  _allocTownRingSlot(town, prefAngleRad, footR, minRingR = 48, maxRingR = 82) {
    if (!town._placedSlots) town._placedSlots = [];
    const isClear = (cx, cz) => {
      // 1) Check building-vs-building separation against all previously placed structures
      for (let i = 0; i < town._placedSlots.length; i++) {
        const ex = town._placedSlots[i];
        if (Math.hypot(cx - ex.x, cz - ex.z) < (ex.r + footR + 3.8)) return false;
      }
      // 2) Check center + 4 perimeter points against ALL nearby road segments
      if (this.getNearestRoad) {
        const offsets = [[0, 0], [footR * 0.65, 0], [-footR * 0.65, 0], [0, footR * 0.65], [0, -footR * 0.65]];
        for (let k = 0; k < offsets.length; k++) {
          const wx = town.x + cx + offsets[k][0];
          const wz = town.z + cz + offsets[k][1];
          const nr = this.getNearestRoad(wx, wz);
          if (nr && nr.seg) {
            const margin = (k === 0) ? (footR + 4.8) : 4.2;
            if (nr.dist < ((nr.seg.width || 7.4) * 0.55 + margin)) return false;
          }
        }
      }
      return true;
    };

    const radii = [];
    for (let r = minRingR; r <= maxRingR; r += 6) radii.push(r);
    if (radii[radii.length - 1] !== maxRingR) radii.push(maxRingR);

    for (let ri = 0; ri < radii.length; ri++) {
      const r = radii[ri];
      for (let deg = 0; deg <= 180; deg += 10) {
        const signs = (deg === 0 || deg === 180) ? [1] : [1, -1];
        for (let si = 0; si < signs.length; si++) {
          const ang = prefAngleRad + (deg * signs[si] * Math.PI) / 180;
          const cx = Math.cos(ang) * r;
          const cz = Math.sin(ang) * r;
          if (isClear(cx, cz)) {
            town._placedSlots.push({ x: cx, z: cz, r: footR });
            return [cx, cz, true];
          }
        }
      }
    }
    // Fallback far outer edge if town is extremely crowded
    const fx = Math.cos(prefAngleRad) * (maxRingR + 6);
    const fz = Math.sin(prefAngleRad) * (maxRingR + 6);
    town._placedSlots.push({ x: fx, z: fz, r: footR });
    return [fx, fz, false];
  },

  _buildTowns() {
    for (const town of KK.TOWNS) {
      const grp = new THREE.Group();
      const ty = Number.isFinite(town._baseH) ? town._baseH : this.getBaseHeight(town.x, town.z);
      grp.position.set(town.x, ty, town.z);

      // Stage 2: Helper to guarantee Garage, Dock & Armory NEVER overlap any road segment!
      const clearTownCore = (lx, lz, pad) => {
        if (town.isMetro) return [lx, lz];
        let cx = lx, cz = lz;
        for (let iter = 0; iter < 4; iter++) {
          const wx = town.x + cx, wz = town.z + cz;
          const r = this.getNearestRoad(wx, wz);
          if (!r || !r.seg) break;
          const minC = (r.seg.width || 7.4) * 0.5 + pad;
          if (r.dist >= minC) break;
          let nx = wx - r.cx, nz = wz - r.cz;
          let nl = Math.hypot(nx, nz);
          if (nl < 0.01) {
            const sx = r.seg.x1 - r.seg.x0, sz = r.seg.z1 - r.seg.z0;
            const sl = Math.hypot(sx, sz) || 1;
            nx = -sz / sl; nz = sx / sl;
          } else { nx /= nl; nz /= nl; }
          const push = (minC - r.dist) + 3.0;
          cx += nx * push; cz += nz * push;
          const rad = Math.hypot(cx, cz);
          if (rad > 78) { cx = (cx / rad) * 78; cz = (cz / rad) * 78; }
        }
        return [cx, cz];
      };
      // v22 RING-AROUND-ASPHALT SETTLEMENT LAYOUT (Guaranteed road-free & building-free slots around the 36m asphalt plaza!)
      town._placedSlots = [];
      const metroEdge = (KK.ZOLOTOY_CITY ? (KK.ZOLOTOY_CITY.halfSpan + 115) : 955);
      // 1) NORTH RIM: OPEN DRIVE-IN SERVICE GARAGE (faces South +Z into the asphalt plaza!)
      const [gX, gZ] = town.isMetro ? clearTownCore(metroEdge, 26, 12.5) : this._allocTownRingSlot(town, -Math.PI * 0.5, 11.5, 48, 76);
      if (!this._garMats) {
        const gSignCv = document.createElement("canvas");
        gSignCv.width = 256; gSignCv.height = 64;
        const gctx = gSignCv.getContext("2d");
        gctx.fillStyle = "#161a20"; gctx.fillRect(0, 0, 256, 64);
        gctx.strokeStyle = "#f59e0b"; gctx.lineWidth = 4; gctx.strokeRect(3, 3, 250, 58);
        gctx.fillStyle = "#ffd166"; gctx.font = "bold 24px monospace"; gctx.textAlign = "center";
        gctx.fillText("SERVICE GARAGE", 128, 31);
        gctx.fillStyle = "#cbd5e1"; gctx.font = "bold 13px monospace";
        gctx.fillText("DRIVE IN • REPAIR & TUNE [F]", 128, 52);
        this._garMats = {
          floor: new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.92 }),
          trimYel: new THREE.MeshStandardMaterial({ color: 0xe6a817, roughness: 0.65 }),
          liftBlue: new THREE.MeshStandardMaterial({ color: 0x1d5fa7, roughness: 0.55, metalness: 0.35 }),
          toolRed: new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.5, metalness: 0.3 }),
          metalDark: new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.6, metalness: 0.45 }),
          rubber: new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.92 }),
          oilBarrel: new THREE.MeshStandardMaterial({ color: 0x2b6e3f, roughness: 0.62, metalness: 0.25 }),
          lampGlow: new THREE.MeshBasicMaterial({ color: 0xfff8dc }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gSignCv) })
        };
      }
      const gm = this._garMats;
      const th = (KK.SettlementBuilder && KK.SettlementBuilder.getCultureTheme) ? KK.SettlementBuilder.getCultureTheme(town) : null;
      const gWallMat = th ? th.wallMat : this.matConcrete;
      const gRoofMat = th ? th.roofMat : this.matRoof;
      const gSignMat = th ? th.garSign : gm.sign;
      // Concrete interior bay floor + yellow guide stripes
      const gFloor = new THREE.Mesh(new THREE.BoxGeometry(16.0, 0.16, 12.0), gm.floor);
      gFloor.position.set(gX, 0.08, gZ); gFloor.receiveShadow = true; grp.add(gFloor);
      for (const sx of [-2.4, 2.4]) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 9.6), gm.trimYel);
        stripe.position.set(gX + sx, 0.09, gZ + 0.5); grp.add(stripe);
      }
      // Left, Right & Back walls (culturally themed textured shell!)
      const gWallL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 12.0), gWallMat);
      gWallL.position.set(gX - 7.72, 3.1, gZ); gWallL.castShadow = true; gWallL.receiveShadow = true; grp.add(gWallL);
      const gWallR = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.2, 12.0), gWallMat);
      gWallR.position.set(gX + 7.72, 3.1, gZ); gWallR.castShadow = true; gWallR.receiveShadow = true; grp.add(gWallR);
      const gWallB = new THREE.Mesh(new THREE.BoxGeometry(16.0, 6.2, 0.55), gWallMat);
      gWallB.position.set(gX, 3.1, gZ - 5.72); gWallB.castShadow = true; gWallB.receiveShadow = true; grp.add(gWallB);
      // Front pillars flanking an 8.0m wide x 4.7m tall open drive-in bay + upper lintel & rolled shutter
      const gFrontL = new THREE.Mesh(new THREE.BoxGeometry(4.0, 6.2, 0.55), gWallMat);
      gFrontL.position.set(gX - 6.0, 3.1, gZ + 5.72); grp.add(gFrontL);
      const gFrontR = new THREE.Mesh(new THREE.BoxGeometry(4.0, 6.2, 0.55), gWallMat);
      gFrontR.position.set(gX + 6.0, 3.1, gZ + 5.72); grp.add(gFrontR);
      const gLintel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.5, 0.58), gWallMat);
      gLintel.position.set(gX, 5.45, gZ + 5.72); grp.add(gLintel);
      const gShutter = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 8.0, 8), gm.metalDark);
      gShutter.rotation.z = Math.PI / 2; gShutter.position.set(gX, 4.75, gZ + 5.48); grp.add(gShutter);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.65, 13.4), gRoofMat);
      roof.position.set(gX, 6.5, gZ); grp.add(roof);
      // Regional Architectural Accent Trim & Grounded Entrance Details (0 floating parts!)
      if (th) {
        const gFascia = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.34, 13.6), th.trimMat);
        gFascia.position.set(gX, 6.18, gZ); grp.add(gFascia);
        if (th.key === "tropical" || th.key === "savanna") {
          // Potted tropical/desert palm planters flanking the open garage entrance
          for (const sx of [-5.6, 5.6]) {
            const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.32, 0.65, 8), th.trimMat);
            pot.position.set(gX + sx, 0.33, gZ + 6.55); grp.add(pot);
            const bush = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.35, 7), new THREE.MeshStandardMaterial({ color: 0x227a3e, roughness: 0.85 }));
            bush.position.set(gX + sx, 1.25, gZ + 6.55); grp.add(bush);
          }
        } else if (th.key === "arctic") {
          const snowCap = new THREE.Mesh(new THREE.BoxGeometry(17.0, 0.42, 13.0), gRoofMat);
          snowCap.position.set(gX, 6.95, gZ); grp.add(snowCap);
        } else if (th.key === "taiga") {
          // Stacked split firewood rack neatly against left exterior wall
          const fwRack = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 2.8), gWallMat);
          fwRack.position.set(gX - 8.45, 0.58, gZ + 1.5); grp.add(fwRack);
        } else if (th.key === "radioactive") {
          for (let rd = 0; rd < 2; rd++) {
            const rDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.05, 8), gm.trimYel);
            rDrum.position.set(gX + 5.8 + rd * 0.85, 0.53, gZ + 6.55); grp.add(rDrum);
          }
        }
      }
      // Garage Signboard above open bay
      const gSign = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.5), gSignMat);
      gSign.position.set(gX, 5.5, gZ + 6.04); grp.add(gSign);
      // Overhead fluorescent workshop tube strips
      for (const lz of [-2.4, 2.0]) {
        const tube = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.12, 0.24), gm.lampGlow);
        tube.position.set(gX, 6.05, gZ + lz); grp.add(tube);
      }
      // Interior Workshop Equipment (Clear of the central 6.8m drive-in lane!)
      // 1) 2-Post Hydraulic Lift Columns
      for (const sx of [-3.7, 3.7]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 4.1, 0.38), gm.liftBlue);
        post.position.set(gX + sx, 2.05, gZ - 0.5); grp.add(post);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 1.5), gm.metalDark);
        arm.position.set(gX + sx * 0.92, 0.35, gZ - 0.5); grp.add(arm);
      }
      // 2) Workbench + Red Rolling Tool Chest (Left interior wall)
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 3.6), gm.metalDark);
      bench.position.set(gX - 6.75, 0.48, gZ - 2.2); grp.add(bench);
      const toolChest = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 1.4), gm.toolRed);
      toolChest.position.set(gX - 6.7, 0.68, gZ + 0.9); grp.add(toolChest);
      // 3) Spare Tire Rack + Air Compressor (Right interior wall)
      const compTank = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.4, 10), gm.toolRed);
      compTank.rotation.x = Math.PI / 2; compTank.position.set(gX + 6.7, 0.52, gZ + 1.4); grp.add(compTank);
      for (let ti = 0; ti < 4; ti++) {
        const spTire = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.14, 6, 10), gm.rubber);
        spTire.rotation.y = Math.PI / 2;
        spTire.position.set(gX + 6.75, 0.55 + (ti % 2) * 0.85, gZ - 2.6 + Math.floor(ti / 2) * 0.95);
        grp.add(spTire);
      }
      // 4) Oil Drums & Parts Rack (Back wall)
      for (let bi = 0; bi < 3; bi++) {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.05, 8), bi === 1 ? gm.toolRed : gm.oilBarrel);
        drum.position.set(gX - 4.8 + bi * 0.85, 0.53, gZ - 4.85); grp.add(drum);
      }
      const backShelf = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, 0.85), gm.metalDark);
      backShelf.position.set(gX + 2.8, 1.1, gZ - 4.95); grp.add(backShelf);
      // 5) Interior Mechanic NPC standing beside the tool chest!
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const mech = KK.VehicleBuilder.buildHumanAvatar("MECHANIC", th ? th.mechCol : 0x1f4e78, null, { isNpc: true });
        mech.position.set(gX - 5.2, 0.16, gZ + 1.3);
        mech.rotation.y = Math.PI * 0.38;
        mech.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        grp.add(mech);
      }
      // Subtle interior pad & entrance guide apron
      const pad = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 8.8), this.matGaragePad);
      pad.position.set(gX, 0.12, gZ + 0.2); grp.add(pad);
      const gBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 15, 8), new THREE.MeshBasicMaterial({ color: 0xffcc00, transparent: true, opacity: 0.36 }));
      gBeacon.position.set(gX, 7.5, gZ + 6.4); grp.add(gBeacon);

      // Protect core North-rim garage meshes from decorative road-sweep shifting
      for (let gi = 0; gi < grp.children.length; gi++) grp.children[gi].userData.noRoadSweep = true;
      // Explicit solid wall colliders for the open drive-in garage (front 8m bay stays completely open!)
      const wxG = town.x + gX, wzG = town.z + gZ;
      this.buildingColliders.push(
        { minX: wxG - 8.05, maxX: wxG - 7.35, minZ: wzG - 6.05, maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG + 7.35, maxX: wxG + 8.05, minZ: wzG - 6.05, maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG - 8.05, maxX: wxG + 8.05, minZ: wzG - 6.05, maxZ: wzG - 5.35, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Wall` },
        { minX: wxG - 8.05, maxX: wxG - 4.0,  minZ: wzG + 5.4,  maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Pillar` },
        { minX: wxG + 4.0,  maxX: wxG + 8.05, minZ: wzG + 5.4,  maxZ: wzG + 6.05, yMin: ty - 1, yMax: ty + 6.8, label: `${town.name} Garage Pillar` }
      );

      // 2) WEST RIM: WALK-IN / DRIVE-IN CARGO WAREHOUSE (open loading bay faces East +X into the asphalt plaza!)
      const [dX, dZ] = town.isMetro ? clearTownCore(-metroEdge, 26, 11.5) : this._allocTownRingSlot(town, Math.PI, 11.0, 48, 76);
      const whGrp = new THREE.Group();
      whGrp.position.set(dX, 0, dZ);
      whGrp.userData.noRoadSweep = true;
      if (!this._whMats) {
        const whSignCv = document.createElement("canvas");
        whSignCv.width = 256; whSignCv.height = 64;
        const wctx = whSignCv.getContext("2d");
        wctx.fillStyle = "#11221b"; wctx.fillRect(0, 0, 256, 64);
        wctx.strokeStyle = "#2de08b"; wctx.lineWidth = 4; wctx.strokeRect(3, 3, 250, 58);
        wctx.fillStyle = "#6ee7b7"; wctx.font = "bold 23px monospace"; wctx.textAlign = "center";
        wctx.fillText("CARGO WAREHOUSE", 128, 30);
        wctx.fillStyle = "#e2e8f0"; wctx.font = "bold 13px monospace";
        wctx.fillText("CONTRACTS & FREIGHT [F]", 128, 52);
        this._whMats = {
          crate: new THREE.MeshStandardMaterial({ color: 0xa67438, roughness: 0.85 }),
          ammo: new THREE.MeshStandardMaterial({ color: 0x3f5a36, roughness: 0.80 }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(whSignCv) })
        };
      }
      const wm = this._whMats;
      // Hollow 12m (X) x 14m (Z) x 5.6m tall culturally-themed warehouse, open 8.0m bay facing East (+X) toward plaza
      const whFloor = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.16, 14.0), gm.floor);
      whFloor.position.set(0, 0.08, 0); whGrp.add(whFloor);
      const whRoof = new THREE.Mesh(new THREE.BoxGeometry(13.4, 0.55, 15.4), gRoofMat);
      whRoof.position.set(0, 5.75, 0); whGrp.add(whRoof);
      if (th) {
        const whTrim = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.28, 15.6), th.trimMat);
        whTrim.position.set(0, 5.42, 0); whGrp.add(whTrim);
      }
      const whBack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, 14.0), gWallMat);
      whBack.position.set(-5.72, 2.8, 0); whGrp.add(whBack);
      const whNorth = new THREE.Mesh(new THREE.BoxGeometry(12.0, 5.6, 0.55), gWallMat);
      whNorth.position.set(0, 2.8, -6.72); whGrp.add(whNorth);
      const whSouth = new THREE.Mesh(new THREE.BoxGeometry(12.0, 5.6, 0.55), gWallMat);
      whSouth.position.set(0, 2.8, 6.72); whGrp.add(whSouth);
      // East front pillars leaving an 8.0m wide open entrance facing +X
      for (const sz of [-5.5, 5.5]) {
        const fp = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.6, 3.0), gWallMat);
        fp.position.set(5.72, 2.8, sz); whGrp.add(fp);
      }
      const whLintel = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.3, 8.2), gWallMat);
      whLintel.position.set(5.72, 4.95, 0); whGrp.add(whLintel);
      const whSign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.4), th ? th.whSign : wm.sign);
      whSign.rotation.y = Math.PI / 2; whSign.position.set(6.05, 5.0, 0); whGrp.add(whSign);
      const whLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 8.8), gm.lampGlow);
      whLight.position.set(0, 5.35, 0); whGrp.add(whLight);
      // Interior Warehouse Props: Shelving, Stacked Crates, Oil Barrels & Dispatcher NPC
      const whShelf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.6, 9.2), gm.metalDark);
      whShelf.position.set(-4.6, 1.3, 0); whGrp.add(whShelf);
      for (let ci = 0; ci < 5; ci++) {
        const cr = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), wm.crate);
        cr.position.set(-3.1 + (ci % 2) * 1.25, 0.72 + Math.floor(ci / 3) * 1.15, -4.6 + ci * 1.85);
        whGrp.add(cr);
      }
      for (let bi = 0; bi < 3; bi++) {
        const br = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 1.05, 8), gm.oilBarrel);
        br.position.set(-2.2 + bi * 0.9, 0.54, 5.2); whGrp.add(br);
      }
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const disp = KK.VehicleBuilder.buildHumanAvatar("DISPATCHER", 0x15803d, null, { isNpc: true });
        disp.position.set(1.8, 0.16, -4.6); disp.rotation.y = 0;
        disp.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        whGrp.add(disp);
      }
      const dPad = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 7.6), this.matDockPad);
      dPad.position.set(0.8, 0.12, 0); whGrp.add(dPad);
      const dBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 16, 8), new THREE.MeshBasicMaterial({ color: 0x2de08b, transparent: true, opacity: 0.34 }));
      dBeacon.position.set(6.4, 8, 0); whGrp.add(dBeacon);
      grp.add(whGrp);
      const wxW = town.x + dX, wzW = town.z + dZ;
      this.buildingColliders.push(
        { minX: wxW - 6.05, maxX: wxW - 5.35, minZ: wzW - 7.05, maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW - 6.05, maxX: wxW + 6.05, minZ: wzW - 7.05, maxZ: wzW - 6.35, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW - 6.05, maxX: wxW + 6.05, minZ: wzW + 6.35, maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Wall` },
        { minX: wxW + 5.35, maxX: wxW + 6.05, minZ: wzW - 7.05, maxZ: wzW - 4.0,  yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Pillar` },
        { minX: wxW + 5.35, maxX: wxW + 6.05, minZ: wzW + 4.0,  maxZ: wzW + 7.05, yMin: ty - 1, yMax: ty + 6.2, label: `${town.name} Warehouse Pillar` }
      );

      // Garage & Warehouse interaction zones are INSIDE their open bays!
      town.garageX = town.x + gX; town.garageZ = town.z + gZ;
      town.dockX   = town.x + dX; town.dockZ   = town.z + dZ;

      // 3) EAST RIM: WALK-IN GUN SHOP & ARMORY (open doorway faces West -X into the asphalt plaza!)
      const [aX, aZ] = town.isMetro ? clearTownCore(metroEdge, -12, 9.5) : this._allocTownRingSlot(town, 0, 9.5, 48, 76);
      const armGrp = new THREE.Group();
      armGrp.position.set(aX, 0, aZ);
      armGrp.userData.noRoadSweep = true;
      if (!this._armMats) {
        const armSignCv = document.createElement("canvas");
        armSignCv.width = 256; armSignCv.height = 64;
        const actx = armSignCv.getContext("2d");
        actx.fillStyle = "#1c1110"; actx.fillRect(0, 0, 256, 64);
        actx.strokeStyle = "#f97316"; actx.lineWidth = 4; actx.strokeRect(3, 3, 250, 58);
        actx.fillStyle = "#ffd166"; actx.font = "bold 24px monospace"; actx.textAlign = "center";
        actx.fillText("GUN SHOP & ARMORY", 128, 30);
        actx.fillStyle = "#fca5a5"; actx.font = "bold 14px monospace";
        actx.fillText("WALK IN • FIREARMS [F]", 128, 52);
        this._armMats = {
          wall: new THREE.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.86 }),
          roof: new THREE.MeshStandardMaterial({ color: 0x6b1d1d, roughness: 0.72, metalness: 0.25 }),
          counter: new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.78 }),
          glass: new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.42, roughness: 0.15 }),
          pad: new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0x451204, roughness: 0.78 }),
          sign: new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(armSignCv) })
        };
      }
      const am = this._armMats;
      const aWallMat = th ? th.armWall : am.wall;
      const aRoofMat = th ? th.roofMat : am.roof;
      // Hollow 8.4m (X) x 10.0m (Z) x 4.2m tall culturally-themed walk-in Gun Shop with wide 3.0m open front door facing West (-X)
      const armFloor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 10.0), gm.floor);
      armFloor.position.set(0, 0.08, 0); armGrp.add(armFloor);
      const armRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.5, 11.2), aRoofMat);
      armRoof.position.set(0, 4.4, 0); armGrp.add(armRoof);
      if (th) {
        const armTrim = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.24, 11.4), th.trimMat);
        armTrim.position.set(0, 4.12, 0); armGrp.add(armTrim);
      }
      const armBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 10.0), aWallMat);
      armBack.position.set(3.98, 2.1, 0); armGrp.add(armBack);
      const armNorth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 0.45), aWallMat);
      armNorth.position.set(0, 2.1, -4.78); armGrp.add(armNorth);
      const armSouth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 4.2, 0.45), aWallMat);
      armSouth.position.set(0, 2.1, 4.78); armGrp.add(armSouth);
      for (const sz of [-3.25, 3.25]) {
        const fw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.2, 3.5), aWallMat);
        fw.position.set(-3.98, 2.1, sz); armGrp.add(fw);
      }
      const armLintel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.3, 3.2), aWallMat);
      armLintel.position.set(-3.98, 3.55, 0); armGrp.add(armLintel);
      const armSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), th ? th.armSign : am.sign);
      armSign.rotation.y = -Math.PI / 2; armSign.position.set(-4.26, 3.65, 0); armGrp.add(armSign);
      const armLight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 6.0), gm.lampGlow);
      armLight.position.set(0, 4.05, 0); armGrp.add(armLight);
      // Interior Armory Props: Glass Display Counter, Wall Gun Racks, Ammo Crates & Gunsmith NPC!
      const counterBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 5.2), am.counter);
      counterBase.position.set(1.2, 0.55, 0); armGrp.add(counterBase);
      const counterGlass = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 4.8), am.glass);
      counterGlass.position.set(1.2, 1.18, 0); armGrp.add(counterGlass);
      for (let gi = 0; gi < 4; gi++) {
        const gunBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.2), gm.metalDark);
        gunBar.position.set(3.55, 1.6 + (gi % 2) * 0.65, -2.4 + gi * 1.6); armGrp.add(gunBar);
      }
      for (let ac = 0; ac < 3; ac++) {
        const ammoBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.55, 0.7), wm.ammo);
        ammoBox.position.set(-1.6 + ac * 1.1, 0.42, -3.7); armGrp.add(ammoBox);
      }
      if (KK.VehicleBuilder && KK.VehicleBuilder.buildHumanAvatar) {
        const smith = KK.VehicleBuilder.buildHumanAvatar("GUNSMITH", 0x991b1b, null, { isNpc: true });
        smith.position.set(2.5, 0.16, 0); smith.rotation.y = -Math.PI / 2;
        smith.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        armGrp.add(smith);
      }
      const armPad = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.10, 4.6), am.pad);
      armPad.position.set(-1.3, 0.12, 0); armGrp.add(armPad);
      const armBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 14, 8), new THREE.MeshBasicMaterial({ color: 0xff5722, transparent: true, opacity: 0.36 }));
      armBeacon.position.set(-4.6, 7.0, 0); armGrp.add(armBeacon);
      grp.add(armGrp);
      const wxA = town.x + aX, wzA = town.z + aZ;
      this.buildingColliders.push(
        { minX: wxA + 3.7,  maxX: wxA + 4.3,  minZ: wzA - 5.05, maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA + 4.3,  minZ: wzA - 5.05, maxZ: wzA - 4.5,  yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA + 4.3,  minZ: wzA + 4.5,  maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Wall` },
        { minX: wxA - 4.3,  maxX: wxA - 3.7,  minZ: wzA - 5.05, maxZ: wzA - 1.5,  yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Front` },
        { minX: wxA - 4.3,  maxX: wxA - 3.7,  minZ: wzA + 1.5,  maxZ: wzA + 5.05, yMin: ty - 1, yMax: ty + 4.6, label: `${town.name} Armory Front` }
      );
      town.armoryX = town.x + aX; town.armoryZ = town.z + aZ;
      town.y = ty;
      if (KK.SettlementBuilder) {
        KK.SettlementBuilder.decorateTown(town, grp, this.settlementAnims, this.townNightLights, this);
      }
      if (town.id === 0 && this._buildKamenkaHQCity) {
        this._buildKamenkaHQCity(town, grp, ty);
      }
      this.rootGroup.add(grp);
      this.townGroups.set(town.id, grp);
    }
  },

  updateSettlements(dt, isNight) {
    const nightBool = !!isNight;
    if (KK.SettlementBuilder) {
      KK.SettlementBuilder.updateAnimations(dt, nightBool, this.settlementAnims, this.townNightLights);
    }
    if (this.arcticAurora && this.arcticAurora.material) {
      const targetOp = nightBool ? (0.48 + Math.sin(performance.now() * 0.0006) * 0.12) : 0.0;
      const curOp = this.arcticAurora.material.opacity;
      const nextOp = curOp + (targetOp - curOp) * Math.min(1, dt * 1.8);
      this.arcticAurora.material.opacity = nextOp;
      this.arcticAurora.visible = (nextOp > 0.01);
    }
    if (this.lighthouses) {
      const nightChanged = (this._lastLhNight !== nightBool);
      this._lastLhNight = nightBool;
      for (let i = 0; i < this.lighthouses.length; i++) {
        const lh = this.lighthouses[i];
        if (nightChanged) lh.beamPivot.visible = nightBool;
        if (nightBool) lh.beamPivot.rotation.y += dt * 0.72;
      }
    }
    if (this.gpFloodlights && this.gpFloodlights.length > 0 && this._lastGpNight !== nightBool) {
      this._lastGpNight = nightBool;
      for (let i = 0; i < this.gpFloodlights.length; i++) {
        const fl = this.gpFloodlights[i];
        if (fl.lampMat) fl.lampMat.emissiveIntensity = nightBool ? 1.85 : 0.25;
        if (fl.glowCone) fl.glowCone.visible = nightBool;
      }
    }
    if (this.refineryAnims && this.refineryAnims.length > 0) {
      const tNow = performance.now() * 0.001;
      for (let i = 0; i < this.refineryAnims.length; i++) {
        const ra = this.refineryAnims[i];
        if (ra.type === "pumpjack") {
          ra.beamPivot.rotation.x = Math.sin(tNow * ra.speed + ra.phase) * 0.28;
        } else if (ra.type === "flare") {
          const flk = 0.84 + Math.sin(tNow * 17.5 + ra.phase) * 0.14 + Math.cos(tNow * 29.0) * 0.08;
          ra.flareOut.scale.set(flk, 0.88 + flk * 0.26, flk);
          ra.flareIn.scale.set(flk * 0.95, 0.85 + flk * 0.30, flk * 0.95);
          for (let sp = 0; sp < ra.smPuffs.length; sp++) {
            const prog = ((tNow * 0.32 + ra.phase + sp * 0.25) % 1.0);
            ra.smPuffs[sp].position.set(ra.baseX + prog * 9.5, 60.5 + prog * 28.0, ra.baseZ + prog * 4.5);
            const scP = 0.65 + prog * 1.45;
            ra.smPuffs[sp].scale.setScalar(scP);
          }
        } else if (ra.type === "beacon") {
          ra.mesh.visible = (Math.floor(tNow * 1.6 + ra.phase) % 2 === 0);
        }
      }
    }
  },

  _buildLandmarks() {
    const matDarkStone = new THREE.MeshStandardMaterial({ color: 0x30333a, roughness: 0.94 });
    const matSandstone = new THREE.MeshStandardMaterial({ color: 0xc2975e, roughness: 0.88 });
    const matGold = new THREE.MeshStandardMaterial({ color: 0xf4c430, roughness: 0.25, metalness: 0.85 });
    const matRedGlow = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const matGreenGlow = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    const matDuckYellow = new THREE.MeshStandardMaterial({ color: 0xffd919, roughness: 0.42 });
    const matDuckBeak = new THREE.MeshStandardMaterial({ color: 0xff6b1a, roughness: 0.5 });
    const matUfoMetal = new THREE.MeshStandardMaterial({ color: 0x6c7a89, roughness: 0.28, metalness: 0.78 });
    const matRampStripe = new THREE.MeshStandardMaterial({ color: 0xe6a800, roughness: 0.7 });

    for (const lm of KK.LANDMARKS) {
      const rawH = lm._baseH !== undefined ? lm._baseH : this.getBaseHeight(lm.x, lm.z);
      lm._baseH = rawH;

      const grp = new THREE.Group();
      grp.position.set(lm.x, rawH, lm.z);

      // Build Driveable Ramp visual wedge if landmark has a stunt ramp!
      if (lm.hasRamp) {
        const rGrp = new THREE.Group();
        rGrp.rotation.y = -lm.rampYaw;
        const sh = new THREE.Shape();
        sh.moveTo(-lm.rampLen * 0.5, 0);
        sh.lineTo(lm.rampLen * 0.5, 0);
        sh.lineTo(lm.rampLen * 0.5, lm.rampHeight);
        sh.closePath();
        const geo = new THREE.ExtrudeGeometry(sh, { depth: lm.rampWidth, bevelEnabled: false });
        geo.translate(0, 0, -lm.rampWidth * 0.5);
        const rMesh = new THREE.Mesh(geo, this.matConcrete);
        rMesh.castShadow = true; rMesh.receiveShadow = true;
        rGrp.add(rMesh);

        // Warning yellow side stripes along ramp edge
        for (const sz of [-lm.rampWidth * 0.48, lm.rampWidth * 0.48]) {
          const bar = new THREE.Mesh(new THREE.BoxGeometry(lm.rampLen, 0.24, 0.24), matRampStripe);
          bar.position.set(0, lm.rampHeight * 0.5, sz);
          bar.rotation.z = Math.atan2(lm.rampHeight, lm.rampLen);
          rGrp.add(bar);
        }
        grp.add(rGrp);
      }

      if (lm.type === "castle") {
        // DREARY GOTHIC CASTLE RAVEN-KAMEN!
        for (const [wx, wz, sx, sz] of [
          [0, -16, 32, 2.6], [-16, 0, 2.6, 32], [16, 0, 2.6, 32],
          [-10.5, 16, 11, 2.6], [10.5, 16, 11, 2.6] // Front wall w/ open courtyard gate!
        ]) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(sx, 11, sz), matDarkStone);
          wall.position.set(wx, 5.5, wz); wall.castShadow = true; grp.add(wall);
        }
        // 4 Tall Gothic Corner Towers + Conical Spires + Eerie Red Slit Windows
        for (const tx of [-16, 16]) {
          for (const tz of [-16, 16]) {
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 20, 8), matDarkStone);
            tower.position.set(tx, 10, tz); tower.castShadow = true; grp.add(tower);
            const spire = new THREE.Mesh(new THREE.ConeGeometry(4.0, 9, 8), this.matRoof);
            spire.position.set(tx, 24.5, tz); grp.add(spire);
            const slit = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 0.45), matRedGlow);
            slit.position.set(tx, 14, tz + (tz > 0 ? 3.3 : -3.3)); grp.add(slit);
          }
        }
        // Central Dreary Keep + Golden Relic Chest
        const keep = new THREE.Mesh(new THREE.BoxGeometry(11, 18, 10), matDarkStone);
        keep.position.set(0, 9, -8); keep.castShadow = true; grp.add(keep);
        const chest = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 1.2), matGold);
        chest.position.set(0, 0.7, 3); grp.add(chest);
      }
      else if (lm.type === "temple") {
        // SUNKEN GOLDEN TEMPLE OF THE SANDS (Stepped Ziggurat + Glowing Braziers + Cash Altar!)
        const tiers = [[28, 3.5, 28], [21, 3.5, 21], [14, 3.5, 14], [8, 4.0, 8]];
        let cy = 0;
        for (const [tw, th, td] of tiers) {
          const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), matSandstone);
          tier.position.set(0, cy + th * 0.5, 0); tier.castShadow = true; grp.add(tier);
          cy += th;
        }
        // Golden Crown Shrine & Pillars
        const crown = new THREE.Mesh(new THREE.OctahedronGeometry(3.2, 0), matGold);
        crown.position.set(0, cy + 3.2, 0); grp.add(crown);
        for (const px of [-9, 9]) {
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 8.5, 8), matSandstone);
          pil.position.set(px, 4.25, 16); grp.add(pil);
          const flame = new THREE.Mesh(new THREE.SphereGeometry(0.85, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff8800 }));
          flame.position.set(px, 9.2, 16); grp.add(flame);
        }
        const vault = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 2.0), matGold);
        vault.position.set(0, 0.7, 16.5); grp.add(vault);
      }
      else if (lm.type === "samovar") {
        // SILLY GIANT GOLDEN SOVIET SAMOVAR + RUSTED BUS TO JUMP OVER!
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.2, 3.0, 10), this.matConcrete);
        ped.position.set(16, 1.5, -10); grp.add(ped);
        const urn = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 2.4, 8.5, 14), matGold);
        urn.position.set(16, 7.2, -10); urn.castShadow = true; grp.add(urn);
        const lid = new THREE.Mesh(new THREE.SphereGeometry(3.1, 12, 8), matGold);
        lid.position.set(16, 11.4, -10); grp.add(lid);
        const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 2.6, 10), matGold);
        chim.position.set(16, 14.5, -10); grp.add(chim);
        // Rusted Soviet Bus parked right past the ramp!
        const bus = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 9.2), this.matRustSteel);
        bus.position.set(14, 1.5, 8); bus.rotation.y = 0.8; bus.castShadow = true; grp.add(bus);
      }
      else if (lm.type === "duck") {
        // COLOSSAL 15M BRIGHT-YELLOW RUBBER DUCK!
        const dGrp = new THREE.Group();
        dGrp.position.set(14, 0, -14); dGrp.rotation.y = -0.6;
        const body = new THREE.Mesh(new THREE.SphereGeometry(5.8, 14, 12), matDuckYellow);
        body.scale.set(1.0, 0.78, 1.25); body.position.y = 4.2; body.castShadow = true; dGrp.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(3.6, 14, 12), matDuckYellow);
        head.position.set(0, 9.8, 4.2); head.castShadow = true; dGrp.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(1.7, 3.4, 8), matDuckBeak);
        beak.rotation.x = Math.PI / 2; beak.position.set(0, 9.2, 8.2); dGrp.add(beak);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        for (const ex of [-1.6, 1.6]) {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 8), eyeMat);
          eye.position.set(ex, 10.6, 7.1); dGrp.add(eye);
        }
        grp.add(dGrp);
      }
      else if (lm.type === "ufo") {
        // CRASHED ALIEN UFO SAUCER WITH GREEN TRACTOR BEAM!
        const uGrp = new THREE.Group();
        uGrp.position.set(0, 3.4, 0); uGrp.rotation.z = 0.32; uGrp.rotation.x = -0.18;
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.5, 2.2, 18), matUfoMetal);
        disc.castShadow = true; uGrp.add(disc);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(4.2, 14, 10), matGreenGlow);
        dome.position.y = 1.4; uGrp.add(dome);
        grp.add(uGrp);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 5.5, 36, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0x39ff14, transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
        beam.position.set(0, 18, 0); grp.add(beam);
      }
      else if (lm.type === "shrine") {
        // HIGH ALPINE FROST TREASURY SHRINE
        const gateL = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.0, 11, 8), matRedGlow);
        gateL.position.set(-5, 5.5, 6); grp.add(gateL);
        const gateR = gateL.clone(); gateR.position.x = 5; grp.add(gateR);
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(14, 1.4, 1.8), matRedGlow);
        lintel.position.set(0, 11.2, 6); grp.add(lintel);
        const monolith = new THREE.Mesh(new THREE.ConeGeometry(4.5, 14, 6), matGold);
        monolith.position.set(0, 7, -4); grp.add(monolith);
      }
      else if (lm.type === "volcano") {
        // #11 TERRAIN-INTEGRATED MT. VULKAN CALDERA DETAILS (Lava lake inside sculpted crater, obsidian crags, fissures & ash plume!)
        const matLava = new THREE.MeshBasicMaterial({ color: 0xff4500 });
        const matLavaHot = new THREE.MeshBasicMaterial({ color: 0xffae00 });
        const matBasalt = new THREE.MeshStandardMaterial({ color: 0x262226, roughness: 0.94 });
        const matAsh = new THREE.MeshStandardMaterial({ color: 0x1a171c, roughness: 0.98 });
        const gy = grp.position.y;
        const calX = lm.x - 85, calZ = lm.z + 12;
        const calFloorY = this.getBaseHeight(calX, calZ) - gy;
        // Molten magma lake sitting directly inside the real sculpted terrain caldera bowl!
        const lavaTop = new THREE.Mesh(new THREE.CircleGeometry(32, 20), matLava);
        lavaTop.rotation.x = -Math.PI / 2; lavaTop.position.set(-85, calFloorY + 4.5, 12); grp.add(lavaTop);
        const lavaCore = new THREE.Mesh(new THREE.CircleGeometry(15, 14), matLavaHot);
        lavaCore.rotation.x = -Math.PI / 2; lavaCore.position.set(-85, calFloorY + 4.9, 12); grp.add(lavaCore);
        // Craggy obsidian rim spires & glowing magma fissures conforming to the real volcanic mountain slopes
        for (let r = 0; r < 10; r++) {
          const ra = (r / 10) * Math.PI * 2;
          const rx = -85 + Math.cos(ra) * 44, rz = 12 + Math.sin(ra) * 44;
          const rY = this.getBaseHeight(lm.x + rx, lm.z + rz) - gy;
          const crag = new THREE.Mesh(new THREE.DodecahedronGeometry(4.5 + (r % 3) * 2.2, 0), matAsh);
          crag.position.set(rx, rY + 2.2, rz);
          crag.scale.set(1.2, 1.5, 0.9);
          grp.add(crag);
          if (r % 2 === 0) {
            const fx = -85 + Math.cos(ra) * 82, fz = 12 + Math.sin(ra) * 82;
            const fY = this.getBaseHeight(lm.x + fx, lm.z + fz) - gy;
            const fissure = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 24), matLava);
            fissure.rotation.x = -Math.PI * 0.42; fissure.rotation.z = -ra;
            fissure.position.set(fx, fY + 0.6, fz);
            grp.add(fissure);
          }
        }
        // Towering volcanic ash & smoke plume rising from the sculpted caldera (FPS-friendly low-poly puffs)
        const matPlume = new THREE.MeshBasicMaterial({ color: 0x3b3842, transparent: true, opacity: 0.42, depthWrite: false });
        for (let sp = 0; sp < 7; sp++) {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(18 + sp * 12, 1), matPlume);
          puff.position.set(-85 + sp * 15, calFloorY + 28 + sp * 34, 12 + sp * 7);
          puff.scale.set(1.28, 0.78, 1.15);
          grp.add(puff);
        }
        // Glowing lava pool & obsidian pillars around the base caldera treasure vault
        const lavaPool = new THREE.Mesh(new THREE.CircleGeometry(20, 16), matLava);
        lavaPool.rotation.x = -Math.PI / 2; lavaPool.position.set(-14, 0.35, -18); grp.add(lavaPool);
        for (let p = 0; p < 6; p++) {
          const ang = (p / 6) * Math.PI * 2;
          const px = Math.cos(ang) * 20, pz = Math.sin(ang) * 20;
          const pY = this.getBaseHeight(lm.x + px, lm.z + pz) - gy;
          const pil = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11 + (p % 3) * 4, 5), matBasalt);
          pil.position.set(px, pY + 5.2, pz); grp.add(pil);
        }
        const vault = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 2.2), matGold);
        vault.position.set(0, 0.85, 0); grp.add(vault);
      }

      // Tall Gold Treasure Beacon Pillar (hidden once claimed!)
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 65, 8),
        new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.34 })
      );
      beacon.position.set(0, 32, 0);
      grp.add(beacon);

      this.rootGroup.add(grp);
      this.landmarkGroups.set(lm.id, { group: grp, beacon, data: lm });
    }
  },

  hideLandmarkBeacon(lmId) {
    const obj = this.landmarkGroups.get(lmId);
    if (obj && obj.beacon) obj.beacon.visible = false;
  },

  _buildMainlandGhostCities() {
    const sites = (KK.LORE_SITES && KK.LORE_SITES.ghostCities) || [];
    if (sites.length === 0) return;
    const matSlab  = new THREE.MeshStandardMaterial({ color: 0x6c706b, roughness: 0.94 });
    const matDarkW = new THREE.MeshStandardMaterial({ color: 0x16191c, roughness: 0.95 });
    const matRust  = new THREE.MeshStandardMaterial({ color: 0x5c3624, roughness: 0.94, metalness: 0.38 });
    const matBus   = new THREE.MeshStandardMaterial({ color: 0x8f7742, roughness: 0.88 });

    for (const site of sites) {
      const sy = this.getBaseHeight(site.x, site.z);
      const g = new THREE.Group();
      g.position.set(site.x, sy, site.z);
      g.rotation.y = site.yaw || 0;
      const c = Math.cos(site.yaw || 0), s = Math.sin(site.yaw || 0);

      // Cracked concrete plaza slab
      const plaza = new THREE.Mesh(new THREE.BoxGeometry(92, 0.5, 76), matSlab);
      plaza.position.set(0, 0.2, 0); plaza.receiveShadow = true; g.add(plaza);

      // 4-5 Hollowed Soviet Khrushchyovka Apartment Ruins with dark blown-out windows
      const offsets = [[-30, -24, 24, 15, 11], [28, -22, 26, 18, 12], [-28, 24, 22, 14, 11], [30, 22, 24, 16, 12], [0, -34, 28, 12, 10]];
      const count = Math.min(offsets.length, site.blocks || 4);
      for (let i = 0; i < count; i++) {
        const [bx, bz, bw, bh, bd] = offsets[i];
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), matSlab);
        bldg.position.set(bx, bh * 0.5, bz); bldg.castShadow = true; g.add(bldg);
        // Dark hollow window rows
        for (let fl = 0; fl < 3; fl++) {
          const wr = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.3, 1.4, bd + 0.3), matDarkW);
          wr.position.set(bx, 3.0 + fl * 3.8, bz); g.add(wr);
        }
        // Broken rooftop rubble lip
        const rub = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.5, 2.2, bd * 0.6), matRust);
        rub.position.set(bx + 2, bh + 0.8, bz); rub.rotation.z = 0.08; g.add(rub);

        const wx = site.x + (bx * c + bz * s), wz = site.z + (-bx * s + bz * c);
        this.buildingColliders.push({
          minX: wx - bw * 0.52, maxX: wx + bw * 0.52,
          minZ: wz - bd * 0.52, maxZ: wz + bd * 0.52,
          yMin: sy - 2, yMax: sy + bh + 2, label: site.name
        });
      }

      // Rusted abandoned pre-war Soviet bus husk in the center square!
      const bus = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.8, 9.6), matBus);
      bus.position.set(-4, 1.4, 3); bus.rotation.y = 0.45; bus.rotation.z = 0.06; g.add(bus);
      const busWin = new THREE.Mesh(new THREE.BoxGeometry(2.76, 1.0, 7.6), matDarkW);
      busWin.position.set(-4, 1.9, 3); busWin.rotation.y = 0.45; busWin.rotation.z = 0.06; g.add(busWin);

      // Weathered Vostochny Combine / Evacuation Billboard
      const sign = this._makeLoreSignMesh(13.5, 6.2, "#1c1e1a", "#cbd5e1",
        "CENTRAL CLEARINGHOUSE — EVACUATED",
        "VOSTOCHNY COMBINE — CLOSED",
        "MAINLAND LOGISTICS RELAY OFFLINE");
      sign.position.set(10, 5.2, 0);
      g.add(sign);
      for (const px of [5.5, 14.5]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 5.5, 6), matRust);
        p.position.set(px, 2.75, 0); g.add(p);
      }

      this.rootGroup.add(g);
    }
  },

  getNearbyTownInteraction(gx, gz) {
    if (this.gpGarages && this.gpGarages.length > 0) {
      for (let i = 0; i < this.gpGarages.length; i++) {
        const gpG = this.gpGarages[i];
        const dGp = Math.hypot(gx - gpG.x, gz - gpG.z);
        if (dGp < 28) return { type: "garage", town: { id: 99 + i, name: gpG.name, hasGarage: true, x: gpG.x, z: gpG.z, garageX: gpG.x, garageZ: gpG.z }, dist: dGp };
      }
    } else if (this.gpGaragePos) {
      const dGp = Math.hypot(gx - this.gpGaragePos.x, gz - this.gpGaragePos.z);
      if (dGp < 28) return { type: "garage", town: { id: 99, name: this.gpGaragePos.name, hasGarage: true, x: this.gpGaragePos.x, z: this.gpGaragePos.z, garageX: this.gpGaragePos.x, garageZ: this.gpGaragePos.z }, dist: dGp };
    }
    if (this.mahibaMallShops && this.mahibaMallShops.length > 0) {
      for (let i = 0; i < this.mahibaMallShops.length; i++) {
        const sh = this.mahibaMallShops[i];
        const dSh = Math.hypot(gx - sh.x, gz - sh.z);
        if (dSh < 9.5) return { type: sh.type, town: { id: 11, name: sh.name, hasGarage: true, x: sh.x, z: sh.z, garageX: sh.x, garageZ: sh.z, armoryX: sh.x, armoryZ: sh.z }, dist: dSh };
      }
    }
    for (const tw of KK.TOWNS) {
      const dArmory = (tw.armoryX !== undefined) ? Math.hypot(gx - tw.armoryX, gz - tw.armoryZ) : 99999;
      if (dArmory < 11.5) return { type: "armory", town: tw, dist: dArmory };
      const dMotel = (tw.motelX !== undefined) ? Math.hypot(gx - tw.motelX, gz - tw.motelZ) : 99999;
      if (dMotel < 9.5) return { type: "motel", town: tw, dist: dMotel };
      const dGarage = Math.hypot(gx - tw.garageX, gz - tw.garageZ);
      if (dGarage < 12) return { type: "garage", town: tw, dist: dGarage };
      const dDock = Math.hypot(gx - tw.dockX, gz - tw.dockZ);
      if (dDock < 14) return { type: "dock", town: tw, dist: dDock };
    }
    return null;
  },

  getNearbyLandmark(gx, gz) {
    for (const lm of KK.LANDMARKS) {
      const d = Math.hypot(gx - lm.x, gz - lm.z);
      if (d < lm.interactRadius) return { landmark: lm, dist: d };
    }
    return null;
  }
});
