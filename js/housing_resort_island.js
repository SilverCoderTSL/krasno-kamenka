// ============================================================================
// js/housing_resort_island.js — Ostrov Solnechny Mini-Brookhaven RP Resort Island
// Turquoise Lagoon, Solnechnaya Arch Bridge, Security Gatehouse & Mud Wash,
// Solnechny Boardwalk Plaza (Walk-In Kamenka Café, Car Meet, Beach Stage/Cinema),
// and Aqua-Kamenka Water Park (Rideable Slides, High-Dive, Lazy River, Bucket, Pier)!
// ============================================================================
window.KK = window.KK || {};

(function () {
  if (!KK.HousingDistrict) return;

  Object.assign(KK.HousingDistrict.prototype, {
    _initResortIsland() {
      this.islandColliders = [];      // { minX, maxX, minZ, maxZ, minY, maxY, vehicleSolid } in rootGroup local coords
      this.islandFloorZones = [];     // { kind: "flat"|"stair", minX, maxX, minZ, maxZ, y, ... } in rootGroup local coords
      this.islandInteractables = [];  // [F] interactables in world coords
      this.islandDoors = [];          // swinging doors on Café / Gatehouse
      this.gateArmPivot = null;
      this.gateOpen = true;
      this.gateOpenFrac = 1.0;
      this.beachPartyOn = false;
      this.beachStageLights = null;
      this.tippingBucketPivot = null;
      this.tippingBucketTimer = 14.0;
      this.lazyRiverRings = [];
      this.fireworks = [];
      this._mudWashCooldown = 0;

      // Extra resort materials (reused across merged batches -> 0 extra draw calls)
      this.resortMats = {
        lagoonWater: new THREE.MeshLambertMaterial({
          color: 0x16c2d5,
          emissive: 0x094e63,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide
        }),
        archWhite: new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
        cableSteel: new THREE.MeshLambertMaterial({ color: 0x94a3b8 }),
        slideBlue: new THREE.MeshLambertMaterial({ color: 0x0ea5e9 }),
        slideOrange: new THREE.MeshLambertMaterial({ color: 0xf97316 }),
        slideYellow: new THREE.MeshLambertMaterial({ color: 0xfacc15 }),
        slidePink: new THREE.MeshLambertMaterial({ color: 0xec4899 }),
        bucketRed: new THREE.MeshLambertMaterial({ color: 0xef4444 }),
        cafeWall: new THREE.MeshLambertMaterial({ color: 0xfbf5ea, map: this.tex.stuccoTex }),
        cafeAwning: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
        boothLeather: new THREE.MeshLambertMaterial({ color: 0x9a3412 }),
        pierWood: new THREE.MeshLambertMaterial({ color: 0x9c6e44, map: this.tex.woodTex }),
        cinemaScreen: new THREE.MeshBasicMaterial({ color: 0x7dd3fc }),
        gateRed: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
        gateWhite: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
        mudWashFoam: new THREE.MeshBasicMaterial({ color: 0xbae6fd }),
        beanbagA: new THREE.MeshLambertMaterial({ color: 0x38bdf8 }),
        beanbagB: new THREE.MeshLambertMaterial({ color: 0xf472b6 }),
        beanbagC: new THREE.MeshLambertMaterial({ color: 0xfbbf24 })
      };

      this._buildLagoonWater();
      this._buildWestBridgeAndGate();
      this._buildBoardwalkPlaza();
      this._buildWaterPark();
    },

    _addIslandCollider(minX, maxX, minZ, maxZ, minY = -1, maxY = 8, vehicleSolid = true) {
      this.islandColliders.push({ minX, maxX, minZ, maxZ, minY, maxY, vehicleSolid });
    },

    _addIslandDoor(extGrp, dynGrp, wallMat, x0, z0, x1, z1, yBase, wallH, doorW, doorH, label, isGlass = false) {
      const dx = x1 - x0, dz = z1 - z0;
      const len = Math.hypot(dx, dz);
      const ang = Math.atan2(dx, dz);
      const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      const thick = 0.24;

      const holder = new THREE.Group();
      holder.position.set(mx, yBase, mz);
      holder.rotation.y = ang;
      const sideLen = Math.max(0.2, (len - doorW) * 0.5);
      const topH = Math.max(0.2, wallH - doorH);
      this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, -doorW * 0.5 - sideLen * 0.5);
      this._addBox(holder, thick, wallH, sideLen, wallMat, 0, wallH * 0.5, doorW * 0.5 + sideLen * 0.5);
      this._addBox(holder, thick, topH, doorW, wallMat, 0, doorH + topH * 0.5, 0);
      this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.darkMetal, 0, doorH * 0.5, -doorW * 0.5);
      this._addBox(holder, thick + 0.06, doorH, 0.08, this.mats.darkMetal, 0, doorH * 0.5, doorW * 0.5);
      this._addBox(holder, thick + 0.06, 0.10, doorW + 0.12, this.mats.darkMetal, 0, doorH, 0);
      extGrp.add(holder);

      // Solid colliders for left & right piers (doorway stays walkable when open!)
      const ux = dx / (len || 1), uz = dz / (len || 1);
      if (sideLen > 0.25) {
        const p1x = mx - ux * (doorW * 0.5), p1z = mz - uz * (doorW * 0.5);
        const p2x = mx + ux * (doorW * 0.5), p2z = mz + uz * (doorW * 0.5);
        this._addIslandCollider(Math.min(x0, p1x) - 0.22, Math.max(x0, p1x) + 0.22, Math.min(z0, p1z) - 0.22, Math.max(z0, p1z) + 0.22, yBase, yBase + wallH, true);
        this._addIslandCollider(Math.min(p2x, x1) - 0.22, Math.max(p2x, x1) + 0.22, Math.min(p2z, z1) - 0.22, Math.max(p2z, z1) + 0.22, yBase, yBase + wallH, true);
      }

      const pivot = new THREE.Group();
      pivot.position.set(mx - ux * (doorW * 0.5), yBase, mz - uz * (doorW * 0.5));
      pivot.rotation.y = ang;
      this._addBox(pivot, 0.07, doorH - 0.04, doorW - 0.06, isGlass ? this.mats.glass : this.mats.doorWood, 0, (doorH - 0.04) * 0.5, (doorW - 0.06) * 0.5);
      this._addBox(pivot, 0.14, 0.45, 0.06, this.mats.chrome, 0, 1.10, doorW - 0.22);
      dynGrp.add(pivot);

      const doorObj = {
        pivot, baseRotY: ang, open: false, openFrac: 0, label,
        minX: Math.min(mx - ux * doorW * 0.5, mx + ux * doorW * 0.5) - 0.20,
        maxX: Math.max(mx - ux * doorW * 0.5, mx + ux * doorW * 0.5) + 0.20,
        minZ: Math.min(mz - uz * doorW * 0.5, mz + uz * doorW * 0.5) - 0.20,
        maxZ: Math.max(mz - uz * doorW * 0.5, mz + uz * doorW * 0.5) + 0.20,
        minY: yBase, maxY: yBase + doorH
      };
      this.islandDoors.push(doorObj);

      this.islandInteractables.push({
        type: "island_door", doorObj,
        x: this.cfg.x + mx, y: this.baseH + yBase + 1.1, z: this.cfg.z + mz, radius: 2.8,
        getLabel: () => `${doorObj.open ? "🚪 [F] Close" : "🚪 [F] Open"} ${label}`
      });
    },

    // ========================================================================
    // 1. SINGLE TURQUOISE LAGOON WATER SHEET (1 draw call, never culled!)
    // ========================================================================
    _buildLagoonWater() {
      const wY = -(this.cfg.lagoonWaterDrop || 2.2);
      const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(760, 520), this.resortMats.lagoonWater);
      waterMesh.rotation.x = -Math.PI * 0.5;
      waterMesh.position.set(0, wY, 0);
      waterMesh.renderOrder = 2;
      this.rootGroup.add(waterMesh);
      this.lagoonWaterMesh = waterMesh;
      if (this.world && this.world.waterMeshes) {
        this.world.waterMeshes.push(waterMesh);
      }
    },

    // ========================================================================
    // 2. WEST SOLNECHNAYA ARCH BRIDGE, SECURITY GATEHOUSE & DRIVE-THRU MUD WASH
    // ========================================================================
    _buildWestBridgeAndGate() {
      const grp = new THREE.Group();
      const dynGrp = new THREE.Group();
      const bStart = this.cfg.bridgeStartX !== undefined ? this.cfg.bridgeStartX : -352;
      const bEnd = this.cfg.bridgeEndX !== undefined ? this.cfg.bridgeEndX : -224;
      const span = bEnd - bStart; // 128m
      const archH = this.cfg.bridgeArchH || 3.6;
      const segs = 24;
      const segLen = span / segs;

      // Arched bridge deck segments matching getTerrainInfo EXACTLY
      for (let i = 0; i < segs; i++) {
        const x0 = bStart + i * segLen;
        const x1 = x0 + segLen;
        const xm = (x0 + x1) * 0.5;
        const t0 = i / segs, t1 = (i + 1) / segs, tm = (t0 + t1) * 0.5;
        const y0 = 0.14 + Math.sin(t0 * Math.PI) * archH;
        const y1 = 0.14 + Math.sin(t1 * Math.PI) * archH;
        const ym = 0.14 + Math.sin(tm * Math.PI) * archH;
        const pitch = Math.atan2(y1 - y0, segLen);
        const len = Math.hypot(segLen, y1 - y0) + 0.18;

        const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.42, 14.8), this.mats.asphaltPlain);
        deck.position.set(xm, ym - 0.18, 0);
        deck.rotation.z = pitch;
        grp.add(deck);

        // Raised sidewalks + sleek steel/glass guardrails + glowing cyan LED deck strips
        for (const sz of [-6.4, 6.4]) {
          const sw = new THREE.Mesh(new THREE.BoxGeometry(len, 0.34, 2.0), this.mats.sidewalk);
          sw.position.set(xm, ym + 0.04, sz);
          sw.rotation.z = pitch;
          grp.add(sw);

          const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, 0.24), this.resortMats.archWhite);
          rail.position.set(xm, ym + 0.65, sz > 0 ? 7.3 : -7.3);
          rail.rotation.z = pitch;
          grp.add(rail);

          const led = new THREE.Mesh(new THREE.BoxGeometry(len, 0.10, 0.14), this.mats.ledCyan);
          led.position.set(xm, ym + 1.18, sz > 0 ? 7.3 : -7.3);
          led.rotation.z = pitch;
          grp.add(led);
        }
        // Dashed yellow bridge centerline
        if (i % 2 === 0) {
          const cl = new THREE.Mesh(new THREE.BoxGeometry(segLen * 0.55, 0.06, 0.24), this.mats.heliMark);
          cl.position.set(xm, ym + 0.04, 0);
          cl.rotation.z = pitch;
          grp.add(cl);
        }
      }

      // Twin Sweeping White Suspension Arches & Steel Hanger Cables!
      const bMid = (bStart + bEnd) * 0.5;
      const archSegs = 18;
      for (const sz of [-7.4, 7.4]) {
        for (let i = 0; i < archSegs; i++) {
          const t0 = i / archSegs, t1 = (i + 1) / archSegs;
          const x0 = bStart + 10 + t0 * (span - 20);
          const x1 = bStart + 10 + t1 * (span - 20);
          const y0 = 0.6 + Math.sin(t0 * Math.PI) * 19.5;
          const y1 = 0.6 + Math.sin(t1 * Math.PI) * 19.5;
          const len = Math.hypot(x1 - x0, y1 - y0) + 0.25;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(len, 0.95, 0.85), this.resortMats.archWhite);
          rib.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, sz);
          rib.rotation.z = Math.atan2(y1 - y0, x1 - x0);
          grp.add(rib);

          // Vertical steel hanger cable down to deck
          if (i > 0 && i < archSegs - 1 && i % 2 === 0) {
            const tm = (x0 - bStart) / span;
            const dY = 0.14 + Math.sin(tm * Math.PI) * archH;
            const cH = Math.max(1, y0 - dY);
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, cH, 5), this.resortMats.cableSteel);
            cable.position.set(x0, dY + cH * 0.5, sz);
            grp.add(cable);
          }
        }
      }
      // Overhead Cross-Braces linking the twin arches + glowing warm LED rings
      for (const tx of [0.28, 0.5, 0.72]) {
        const cx = bStart + 10 + tx * (span - 20);
        const cy = 0.6 + Math.sin(tx * Math.PI) * 19.5;
        this._addBox(grp, 0.8, 0.7, 15.2, this.resortMats.archWhite, cx, cy, 0);
        this._addBox(grp, 0.3, 0.16, 14.6, this.mats.ledWarm, cx, cy - 0.38, 0);
      }

      // Support piers down into the lagoon bed
      for (const px of [bStart + 28, bMid, bEnd - 28]) {
        for (const pz of [-5.2, 5.2]) {
          const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 11, 8), this.mats.stoneWall);
          pier.position.set(px, -3.5, pz);
          grp.add(pier);
        }
      }

      // Bridge Guardrail Colliders (keep cars & players safely on the bridge!)
      this._addIslandCollider(bStart, bEnd, -8.2, -7.1, -1, 6, true);
      this._addIslandCollider(bStart, bEnd, 7.1, 8.2, -1, 6, true);

      // West Mainland Approach Road (-385 .. -352) + Island Entry Road (-224 .. -128)
      this._addBox(grp, 36, 0.16, 12.2, this.mats.asphaltPlain, -368, 0.06, 0);
      this._addBox(grp, 98, 0.16, 12.2, this.mats.asphaltPlain, -176, 0.06, 0);
      for (let x = -216; x <= -138; x += 10) {
        this._addBox(grp, 5.0, 0.18, 0.22, this.mats.heliMark, x, 0.07, 0);
      }

      // ── WEST SECURITY GATEHOUSE (lx: -210, lz: -9.5) + INTERACTIVE BARRIER ARM ──
      const gx = -210, gz = -9.5;
      this._addBox(grp, 5.4, 0.24, 4.4, this.mats.paverWarm, gx, 0.12, gz);
      // Solid gatehouse walls (windowed booth)
      this._addBox(grp, 5.0, 3.1, 0.24, this.resortMats.cafeWall, gx, 1.65, gz - 2.0);
      this._addBox(grp, 0.24, 3.1, 4.0, this.resortMats.cafeWall, gx - 2.4, 1.65, gz);
      this._addBox(grp, 0.24, 3.1, 4.0, this.resortMats.cafeWall, gx + 2.4, 1.65, gz);
      this._addBox(grp, 5.0, 1.15, 0.24, this.resortMats.cafeWall, gx, 0.68, gz + 2.0);
      this._addBox(grp, 4.6, 1.5, 0.08, this.mats.glass, gx, 2.0, gz + 2.0);
      // Cantilevered modern gatehouse roof stretching over the road lanes!
      this._addBox(grp, 7.6, 0.34, 19.5, this.mats.darkMetal, gx, 4.45, -1.5);
      this._addBox(grp, 7.4, 0.08, 19.2, this.mats.ledWarm, gx, 4.25, -1.5);
      this._addBox(grp, 0.36, 4.3, 0.36, this.mats.darkMetal, gx - 2.6, 2.15, 7.6);
      this._addBox(grp, 0.36, 4.3, 0.36, this.mats.darkMetal, gx + 2.6, 2.15, 7.6);
      this._addIslandCollider(gx - 2.6, gx + 2.6, gz - 2.2, gz + 2.2, 0, 4.5, true);

      // Animated Barrier Arm (starts OPEN so players can drive straight in; [F] toggles!)
      const gatePivot = new THREE.Group();
      gatePivot.position.set(gx, 1.15, -6.4);
      this._addBox(gatePivot, 0.14, 0.14, 6.2, this.resortMats.gateRed, 0, 0, 3.1);
      this._addBox(gatePivot, 0.16, 0.16, 1.2, this.resortMats.gateWhite, 0, 0, 1.4);
      this._addBox(gatePivot, 0.16, 0.16, 1.2, this.resortMats.gateWhite, 0, 0, 3.8);
      gatePivot.rotation.x = -Math.PI * 0.46; // Starts raised/open
      dynGrp.add(gatePivot);
      this.gateArmPivot = gatePivot;

      this.islandInteractables.push({
        type: "security_gate",
        x: this.cfg.x + gx, y: this.baseH + 1.2, z: this.cfg.z + gz + 2.8, radius: 4.5,
        getLabel: () => `🚧 [F] ${this.gateOpen ? "Lower" : "Raise"} Ostrov Solnechny Security Gate`
      });

      // ── DRIVE-THRU MUD WASH BAY (lx: -175, lz: 0) ──
      const wx = -175;
      for (const wz of [-6.4, 6.4]) {
        this._addBox(grp, 10.0, 0.25, 1.2, this.mats.paverWarm, wx, 0.12, wz);
        this._addBox(grp, 0.32, 4.2, 0.32, this.mats.chrome, wx - 4.0, 2.1, wz);
        this._addBox(grp, 0.32, 4.2, 0.32, this.mats.chrome, wx + 4.0, 2.1, wz);
      }
      this._addBox(grp, 10.2, 0.32, 13.8, this.mats.darkMetal, wx, 4.3, 0);
      this._addBox(grp, 9.8, 0.10, 0.25, this.mats.ledCyan, wx, 4.10, -5.8);
      this._addBox(grp, 9.8, 0.10, 0.25, this.mats.ledCyan, wx, 4.10, 5.8);
      // Glowing cyan water-curtain spray bars
      this._addBox(grp, 0.18, 0.18, 11.4, this.resortMats.mudWashFoam, wx, 4.02, 0);
      this._addIslandCollider(wx - 5.0, wx + 5.0, -7.2, -5.8, 0, 4.5, true);
      this._addIslandCollider(wx - 5.0, wx + 5.0, 5.8, 7.2, 0, 4.5, true);

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
      }
      this.rootGroup.add(grp, dynGrp);
      this.bridgeGroup = grp;
      this.resortDynGroup = dynGrp;
    },

    // ========================================================================
    // 3. SOUTH WATERFRONT — SOLNECHNY BOARDWALK PLAZA (Café, Car Meet, Beach Stage)
    // ========================================================================
    _buildBoardwalkPlaza() {
      const grp = new THREE.Group();
      const intGrp = new THREE.Group();
      const dynGrp = new THREE.Group();

      // Lakeside Ring Road connecting West Cul-de-Sac (-128) & East Cul-de-Sac (+128) to South Waterfront (lz = +68)
      this._addBox(grp, 266, 0.14, 9.6, this.mats.asphaltPlain, 0, 0.05, 68);
      this._addBox(grp, 9.6, 0.14, 72, this.mats.asphaltPlain, -128, 0.05, 34);
      this._addBox(grp, 9.6, 0.14, 72, this.mats.asphaltPlain, 128, 0.05, 34);

      // Continuous Travertine Waterfront Promenade (lx: -128..+128, lz: +73..+108)
      this._addBox(grp, 256, 0.20, 34, this.mats.paverWarm, 0, 0.09, 90);
      // Glowing warm waterfront safety rail along the south beach edge (lz = 107)
      this._addBox(grp, 252, 0.08, 0.16, this.mats.ledWarm, 0, 0.24, 106.8);

      // ── A. WALK-IN "KAMENKA CAFÉ & BAKERY" (cx: -76, cz: 88, 18m x 12m) ──
      const cx = -76, cz = 88, chw = 9.0, chd = 6.0, cy = 0.28, cfH = 3.6;
      this._addBox(grp, chw * 2 + 0.6, 0.28, chd * 2 + 0.6, this.mats.stoneWall, cx, 0.14, cz);
      this._addBox(grp, chw * 2 - 0.2, 0.06, chd * 2 - 0.2, this.mats.woodFloor, cx, cy, cz);
      this.islandFloorZones.push({ kind: "flat", minX: cx - chw, maxX: cx + chw, minZ: cz - chd, maxZ: cz + chd, y: cy });

      // Solid collidable Café walls with North Street Entrance & South Lagoon Patio Door!
      this._addIslandDoor(grp, dynGrp, this.resortMats.cafeWall, cx - chw, cz - chd, cx + chw, cz - chd, cy, cfH, 2.2, 2.45, "Kamenka Café Entrance", true);
      this._addIslandDoor(grp, dynGrp, this.resortMats.cafeWall, cx - chw, cz + chd, cx + chw, cz + chd, cy, cfH, 2.2, 2.45, "Café Waterfront Patio Door", true);
      // West & East windowed Café walls
      const addCafeSideWall = (wx) => {
        this._addBox(grp, 0.24, 1.0, chd * 2, this.resortMats.cafeWall, wx, cy + 0.5, cz);
        this._addBox(grp, 0.24, 0.85, chd * 2, this.resortMats.cafeWall, wx, cy + cfH - 0.42, cz);
        this._addBox(grp, 0.06, 1.75, chd * 2 - 0.8, this.mats.glass, wx, cy + 1.88, cz);
        this._addIslandCollider(wx - 0.24, wx + 0.24, cz - chd, cz + chd, cy, cy + cfH, true);
      };
      addCafeSideWall(cx - chw);
      addCafeSideWall(cx + chw);

      // Modern Café Flat Roof + Cedar Overhang + Warm Awning + Perimeter LED Strip
      this._addBox(grp, chw * 2 + 2.4, 0.36, chd * 2 + 2.4, this.mats.darkMetal, cx, cy + cfH + 0.18, cz);
      this._addBox(grp, chw * 2 + 2.0, 0.06, 0.12, this.mats.ledWarm, cx, cy + cfH - 0.02, cz - chd - 0.95);
      this._addBox(grp, chw * 2 + 2.0, 0.06, 0.12, this.mats.ledWarm, cx, cy + cfH - 0.02, cz + chd + 0.95);
      // Warm striped café awning over north entrance
      this._addBox(grp, 9.0, 0.14, 2.4, this.resortMats.cafeAwning, cx, cy + 2.75, cz - chd - 1.2);
      this._addPottedPlant(grp, cx - 2.6, 0.20, cz - chd - 1.1, 1.15);
      this._addPottedPlant(grp, cx + 2.6, 0.20, cz - chd - 1.1, 1.15);

      // Café Interior: Espresso & Bakery Counter (East side) + 3 Cozy Booths (West side)
      this._addBox(intGrp, 1.1, 1.02, 7.6, this.mats.cedarSiding, cx + 5.2, cy + 0.51, cz);
      this._addBox(intGrp, 1.25, 0.08, 7.8, this.mats.counter, cx + 5.2, cy + 1.05, cz);
      // Glowing glass pastry display case + espresso machine
      this._addBox(intGrp, 0.72, 0.65, 2.4, this.mats.glass, cx + 5.2, cy + 1.40, cz - 1.6);
      this._addBox(intGrp, 0.65, 0.55, 1.1, this.mats.chrome, cx + 5.2, cy + 1.35, cz + 1.8);
      // Warm pendant light bulbs over counter
      for (const pz of [-2.4, 0, 2.4]) {
        this._addBox(intGrp, 0.22, 0.22, 0.22, this.mats.ledWarm, cx + 5.2, cy + 2.75, cz + pz);
      }
      this.islandInteractables.push({
        type: "cafe_counter",
        x: this.cfg.x + cx + 4.0, y: this.baseH + cy + 1.1, z: this.cfg.z + cz, radius: 3.6,
        getLabel: () => `☕ [F] Kamenka Café & Bakery — Order Coffee, Croissants, Gelato & Meals ([E] Bag)`
      });

      // 3 Sittable Cozy Café Booths along West Wall
      for (let bi = 0; bi < 3; bi++) {
        const bz = cz - 3.4 + bi * 3.4;
        const bx = cx - 5.4;
        this._addBox(intGrp, 1.8, 0.10, 1.1, this.mats.cedarSiding, bx, cy + 0.76, bz);
        this._addBox(intGrp, 1.9, 0.46, 0.62, this.resortMats.boothLeather, bx, cy + 0.24, bz - 0.92);
        this._addBox(intGrp, 1.9, 0.92, 0.18, this.resortMats.boothLeather, bx, cy + 0.62, bz - 1.18);
        this._addBox(intGrp, 1.9, 0.46, 0.62, this.resortMats.boothLeather, bx, cy + 0.24, bz + 0.92);
        this._addBox(intGrp, 1.9, 0.92, 0.18, this.resortMats.boothLeather, bx, cy + 0.62, bz + 1.18);
        this.islandInteractables.push({
          type: "seat", label: `Café Booth #${bi + 1}`,
          x: this.cfg.x + bx, y: this.baseH + cy + 0.48, z: this.cfg.z + bz - 0.85, yaw: 0, radius: 2.3,
          getLabel: () => `☕ [F] Sit in Café Booth #${bi + 1}`
        });
      }

      // ── B. LAGOON CAR MEET & SHOW-OFF PLAZA (cx: 0, cz: 90) ──
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(16.5, 16.5, 0.24, 28), this.mats.sidewalk);
      pad.position.set(0, 0.12, 90);
      grp.add(pad);
      const ring = new THREE.Mesh(new THREE.RingGeometry(15.6, 16.2, 32), this.mats.ledCyan);
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(0, 0.26, 90);
      grp.add(ring);
      // 4 Sittable Waterfront Park Benches flanking the Car Meet Pad
      for (const bx of [-22, -14, 14, 22]) {
        this._addBox(grp, 2.4, 0.12, 0.62, this.mats.cedarSiding, bx, 0.56, 103.5);
        this._addBox(grp, 2.4, 0.48, 0.10, this.mats.cedarSiding, bx, 0.84, 103.2);
        this._addBox(grp, 0.14, 0.52, 0.52, this.mats.darkMetal, bx - 0.95, 0.28, 103.5);
        this._addBox(grp, 0.14, 0.52, 0.52, this.mats.darkMetal, bx + 0.95, 0.28, 103.5);
        this.islandInteractables.push({
          type: "seat", label: "Lagoon Waterfront Bench",
          x: this.cfg.x + bx, y: this.baseH + 0.60, z: this.cfg.z + 103.5, yaw: 0, radius: 2.3,
          getLabel: () => `🪑 [F] Sit on Lagoon Waterfront Bench`
        });
      }

      // ── C. BEACHFRONT STAGE & OPEN-AIR CINEMA (cx: +76, cz: 90) ──
      const sx = 76, sz = 90;
      // Raised Concert / DJ Stage Deck
      this._addBox(grp, 16, 0.95, 8.5, this.mats.darkMetal, sx, 0.48, sz + 7.5);
      this._addBox(grp, 15.6, 0.08, 0.14, this.mats.ledCyan, sx, 0.98, sz + 3.25);
      this.islandFloorZones.push({ kind: "flat", minX: sx - 8, maxX: sx + 8, minZ: sz + 3.2, maxZ: sz + 11.8, y: 0.96 });
      // Giant Glowing Open-Air Cinema Backdrop Screen + Truss Pillars
      this._addBox(grp, 14.4, 6.8, 0.45, this.mats.darkMetal, sx, 4.5, sz + 11.4);
      this._addBox(grp, 13.6, 6.0, 0.52, this.resortMats.cinemaScreen, sx, 4.5, sz + 11.3);
      this._addIslandCollider(sx - 7.5, sx + 7.5, sz + 10.8, sz + 12.0, 0, 8, true);

      // DJ Stage Console ([F] Host Island Beach Party + Fireworks!)
      this._addBox(grp, 2.8, 1.15, 1.0, this.mats.darkMetal, sx, 1.52, sz + 6.2);
      this._addBox(grp, 2.4, 0.12, 0.7, this.mats.tvOn, sx, 2.14, sz + 6.2);
      this.islandInteractables.push({
        type: "beach_party_dj",
        x: this.cfg.x + sx, y: this.baseH + 1.8, z: this.cfg.z + sz + 5.8, radius: 3.6,
        getLabel: () => `🎉 [F] ${this.beachPartyOn ? "End Island Beach Party" : "HOST ISLAND BEACH PARTY! (Lights + Fireworks +20% Pay)"}`
      });

      // Stage Party Light Orbs (dynamic visibility)
      const stLights = new THREE.Group();
      const stCols = [0xff4d6d, 0x38bdf8, 0xfacc15, 0x2de08b, 0xc084fc];
      for (let i = 0; i < 8; i++) {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), new THREE.MeshBasicMaterial({ color: stCols[i % stCols.length] }));
        orb.position.set(sx - 7 + i * 2.0, 8.2, sz + 10.8);
        stLights.add(orb);
      }
      stLights.visible = false;
      dynGrp.add(stLights);
      this.beachStageLights = stLights;

      // Cozy Colorful Beanbag Seating facing the Stage & Cinema Screen!
      const bbMats = [this.resortMats.beanbagA, this.resortMats.beanbagB, this.resortMats.beanbagC];
      for (let bi = 0; bi < 6; bi++) {
        const bx = sx - 7.5 + bi * 3.0;
        const bz = sz - 3.5;
        const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.55, 10), bbMats[bi % 3]);
        bag.position.set(bx, 0.42, bz);
        grp.add(bag);
        this.islandInteractables.push({
          type: "seat", label: "Beach Cinema Beanbag",
          x: this.cfg.x + bx, y: this.baseH + 0.55, z: this.cfg.z + bz, yaw: 0, radius: 2.2,
          getLabel: () => `🎬 [F] Lounge on Beach Beanbag`
        });
      }

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
        KK.mergeStaticGroup(intGrp, null, { castShadow: false, receiveShadow: false });
      }
      this.rootGroup.add(grp, intGrp, dynGrp);
      this.plazaGroup = grp;
      this.plazaInteriorGroup = intGrp;
    },

    // ========================================================================
    // 4. EAST SHORE — "AQUA-KAMENKA" GEN-FUTURE WATER PARK & LAGOON PIER
    // ========================================================================
    _buildWaterPark() {
      const grp = new THREE.Group();
      const dynGrp = new THREE.Group();
      const wx = 182, wz = 0; // Center of East Shore Water Park (lx: 145..222, lz: -52..+52)

      // Clean Travertine Water Park Deck Plaza
      this._addBox(grp, 74, 0.22, 94, this.mats.paverWarm, wx, 0.10, wz);

      // ── A. TWIN RIDEABLE WATER SLIDES TOWER (cx: 168, cz: -28, Height: 12.5m) ──
      const tx = 168, tz = -28, deckY = 12.2;
      // 4 sturdy steel support columns + top launch platform + safety railings
      for (const px of [-3.4, 3.4]) {
        for (const pz of [-3.4, 3.4]) {
          this._addBox(grp, 0.45, deckY, 0.45, this.mats.darkMetal, tx + px, deckY * 0.5, tz + pz);
        }
      }
      this._addBox(grp, 8.2, 0.32, 8.2, this.mats.sidewalk, tx, deckY, tz);
      this._addBox(grp, 8.2, 1.05, 0.14, this.mats.glass, tx, deckY + 0.65, tz - 4.0);
      this._addBox(grp, 0.14, 1.05, 8.2, this.mats.glass, tx - 4.0, deckY + 0.65, tz);
      this._addBox(grp, 0.14, 1.05, 8.2, this.mats.glass, tx + 4.0, deckY + 0.65, tz);
      this._addBox(grp, 8.4, 0.12, 0.18, this.mats.ledCyan, tx, deckY + 1.22, tz - 4.0);
      this.islandFloorZones.push({ kind: "flat", minX: tx - 4.2, maxX: tx + 4.2, minZ: tz - 4.2, maxZ: tz + 4.2, y: deckY + 0.16 });
      this._addIslandCollider(tx - 3.8, tx + 3.8, tz - 3.8, tz + 3.8, 0, 3.5, true);

      // Quick-Climb Tower Ladder at Base ([F] teleports cleanly to Launch Deck!)
      this._addBox(grp, 1.4, deckY, 0.22, this.mats.chrome, tx - 4.2, deckY * 0.5, tz);
      this.islandInteractables.push({
        type: "climb_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + deckY + 0.2, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 4.8, y: this.baseH + 1.2, z: this.cfg.z + tz, radius: 3.4,
        getLabel: () => `🪜 [F] Climb to Aqua-Kamenka Slide Launch Deck (12m)`
      });

      // Splashdown Pool at the Bottom of Both Slides (cx: 174, cz: +4, 24m x 14m)
      const spX = 174, spZ = 4;
      this._addBox(grp, 24, 0.20, 14, this.mats.poolTile, spX, 0.12, spZ);
      this._addBox(grp, 24.4, 0.06, 14.4, this.mats.ledCyan, spX, 0.24, spZ);
      const spWater = new THREE.Mesh(new THREE.PlaneGeometry(23.6, 13.6), this.mats.poolWater);
      spWater.rotation.x = -Math.PI * 0.5;
      spWater.position.set(spX, 0.28, spZ);
      grp.add(spWater);

      // Helper to build a smooth 3D tube slide from a list of local points
      const buildSlideChute = (pts, mat, rad = 0.85) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
          const len = Math.hypot(dx, dy, dz);
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len + 0.25, 10, 1, true), mat);
          seg.position.set((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5);
          seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
          grp.add(seg);
        }
      };

      // SLIDE 1: ORANGE TURBO DROP SLIDE (fast straight-curved drop!)
      const orangePts = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const y = deckY * Math.pow(1 - t, 1.45) + 0.55;
        orangePts.push({ x: tx + 1.8 + t * 5.0, y, z: tz + 3.6 + t * 24.5 });
      }
      buildSlideChute(orangePts, this.resortMats.slideOrange, 0.78);
      this.islandInteractables.push({
        type: "water_slide", slideName: "Orange Turbo Drop", pts: orangePts,
        x: this.cfg.x + tx + 1.8, y: this.baseH + deckY + 0.8, z: this.cfg.z + tz + 3.4, radius: 3.0,
        getLabel: () => `🌊 [F] RIDE Orange Turbo Drop Slide!`
      });

      // SLIDE 2: BLUE SPIRAL TUBE SLIDE (sweeping 360-degree helical twist!)
      const bluePts = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const ang = t * Math.PI * 2.15;
        const swirlR = 5.4 * Math.sin(t * Math.PI);
        bluePts.push({
          x: tx - 2.2 + Math.sin(ang) * swirlR - t * 2.5,
          y: deckY * (1 - t) + 0.55,
          z: tz + 3.6 + t * 25.0 + Math.cos(ang) * swirlR * 0.45
        });
      }
      buildSlideChute(bluePts, this.resortMats.slideBlue, 0.85);
      this.islandInteractables.push({
        type: "water_slide", slideName: "Blue Spiral Tube", pts: bluePts,
        x: this.cfg.x + tx - 2.2, y: this.baseH + deckY + 0.8, z: this.cfg.z + tz + 3.4, radius: 3.0,
        getLabel: () => `🌀 [F] RIDE Blue Spiral Tube Slide!`
      });

      // ── B. HIGH-DIVE TOWER (3m / 7m / 12m Boards) (cx: 204, cz: -14) ──
      const dx = 204, dz = -14;
      this._addBox(grp, 1.8, 12.2, 1.8, this.resortMats.archWhite, dx, 6.1, dz);
      this._addIslandCollider(dx - 1.0, dx + 1.0, dz - 1.0, dz + 1.0, 0, 12, true);
      for (const bh of [3.5, 7.5, 12.0]) {
        this._addBox(grp, 1.4, 0.18, 4.6, this.mats.windowFrame, dx, bh, dz + 2.6);
        this._addBox(grp, 1.44, 0.06, 0.20, this.mats.ledCyan, dx, bh + 0.10, dz + 4.85);
      }
      // Deep Dive Pool right beneath boards
      this._addBox(grp, 14, 0.20, 16, this.mats.poolTile, dx, 0.12, dz + 10);
      const diveWater = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 15.6), this.mats.poolWater);
      diveWater.rotation.x = -Math.PI * 0.5;
      diveWater.position.set(dx, 0.28, dz + 10);
      grp.add(diveWater);
      // [F] Climb & Cannonball Dive!
      this.islandInteractables.push({
        type: "high_dive",
        startX: this.cfg.x + dx, startY: this.baseH + 12.2, startZ: this.cfg.z + dz + 4.8,
        endX: this.cfg.x + dx, endY: this.baseH + 0.35, endZ: this.cfg.z + dz + 11.5,
        x: this.cfg.x + dx, y: this.baseH + 1.2, z: this.cfg.z + dz - 1.6, radius: 3.6,
        getLabel: () => `🤸 [F] Climb 12m High-Dive & Cannonball into Pool!`
      });

      // ── C. CIRCULAR LAZY RIVER LOOP (cx: 184, cz: +28, outerR: 16m, innerR: 10.5m) ──
      const lrx = 184, lrz = 28;
      this.lazyRiverCfg = { lx: lrx, lz: lrz, innerR: 10.0, outerR: 16.5 };
      const lrRing = new THREE.Mesh(new THREE.RingGeometry(10.0, 16.5, 32), this.mats.poolWater);
      lrRing.rotation.x = -Math.PI * 0.5;
      lrRing.position.set(lrx, 0.27, lrz);
      grp.add(lrRing);
      const lrGlow = new THREE.Mesh(new THREE.RingGeometry(16.4, 16.9, 32), this.mats.ledCyan);
      lrGlow.rotation.x = -Math.PI * 0.5;
      lrGlow.position.set(lrx, 0.26, lrz);
      grp.add(lrGlow);
      // Center Lazy River Palm Island!
      const lrCenter = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.36, 20), this.mats.grassPad);
      lrCenter.position.set(lrx, 0.18, lrz);
      grp.add(lrCenter);
      this._addStylizedTree(grp, lrx, 0.34, lrz, 1.4, false);
      this._addStylizedTree(grp, lrx - 3.2, 0.34, lrz + 2.4, 0.95, true);

      // 4 Floating Inflatable Donut Rings orbiting the Lazy River!
      const ringMats = [this.resortMats.slidePink, this.resortMats.slideYellow, this.resortMats.slideOrange, this.resortMats.slideBlue];
      for (let ri = 0; ri < 4; ri++) {
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.26, 8, 16), ringMats[ri % 4]);
        torus.rotation.x = Math.PI * 0.5;
        const ang = (ri / 4) * Math.PI * 2;
        torus.position.set(lrx + Math.cos(ang) * 13.2, 0.38, lrz + Math.sin(ang) * 13.2);
        dynGrp.add(torus);
        this.lazyRiverRings.push({ mesh: torus, ang, r: 13.2 });
      }

      // ── D. GIANT TIPPING SPLASH BUCKET (cx: 154, cz: +24) ──
      const bx = 154, bz = 24;
      this._addBox(grp, 0.55, 7.6, 0.55, this.resortMats.slideYellow, bx, 3.8, bz - 1.6);
      this._addBox(grp, 6.2, 0.16, 6.2, this.mats.poolTile, bx, 0.24, bz);
      const bucketPivot = new THREE.Group();
      bucketPivot.position.set(bx, 7.2, bz);
      const bucketMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 0.95, 2.1, 12), this.resortMats.bucketRed);
      bucketMesh.position.set(0, 0.35, 0);
      bucketPivot.add(bucketMesh);
      dynGrp.add(bucketPivot);
      this.tippingBucketPivot = bucketPivot;

      // ── E. LIFEGUARD CHAIR & BOARDWALK GELATO KIOSK ──
      const lgx = 192, lgz = 4;
      this._addBox(grp, 1.3, 2.2, 1.3, this.mats.windowFrame, lgx, 1.1, lgz);
      this._addBox(grp, 1.1, 0.14, 1.1, this.resortMats.bucketRed, lgx, 2.25, lgz);
      this.islandInteractables.push({
        type: "seat", label: "Lifeguard Chair",
        x: this.cfg.x + lgx, y: this.baseH + 2.35, z: this.cfg.z + lgz, yaw: -Math.PI * 0.5, radius: 2.8,
        getLabel: () => `🛟 [F] Sit in Lifeguard Chair (RP Lookout)`
      });

      const kx = 154, kz = -2;
      this._addBox(grp, 4.4, 1.15, 2.8, this.mats.cedarSiding, kx, 0.58, kz);
      this._addBox(grp, 4.6, 0.10, 3.0, this.mats.counter, kx, 1.18, kz);
      this._addBox(grp, 4.8, 0.22, 3.4, this.resortMats.slidePink, kx, 3.15, kz);
      for (const px of [-2.0, 2.0]) {
        for (const pz of [-1.2, 1.2]) this._addBox(grp, 0.16, 2.0, 0.16, this.mats.windowFrame, kx + px, 2.15, kz + pz);
      }
      this._addIslandCollider(kx - 2.3, kx + 2.3, kz - 1.5, kz + 1.5, 0, 3.4, true);
      this.islandInteractables.push({
        type: "cafe_counter",
        x: this.cfg.x + kx, y: this.baseH + 1.2, z: this.cfg.z + kz + 2.0, radius: 3.4,
        getLabel: () => `🍨 [F] Aqua-Kamenka Gelato & Snack Bar (Store in [E] Inventory)`
      });

      // ── F. EAST WOODEN LAGOON PIER (lx: 222..270, lz: 0) + BEACH FIREWORKS! ──
      this._addBox(grp, 48, 0.24, 6.8, this.resortMats.pierWood, 246, -0.45, 0);
      for (let px = 226; px <= 268; px += 7) {
        for (const pz of [-3.0, 3.0]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 5.2, 7), this.mats.bedFrame);
          piling.position.set(px, -2.5, pz);
          grp.add(piling);
          // Warm pier bollard lanterns
          if (px % 14 === 0) {
            this._addBox(grp, 0.22, 0.26, 0.22, this.mats.ledWarm, px, 0.35, pz);
          }
        }
      }
      // Fireworks Launch Box at the tip of the Lagoon Pier!
      this._addBox(grp, 1.2, 0.85, 1.2, this.resortMats.bucketRed, 268, 0.05, 0);
      this._addBox(grp, 0.9, 0.14, 0.9, this.mats.heliMark, 268, 0.52, 0);
      this.islandInteractables.push({
        type: "launch_fireworks",
        x: this.cfg.x + 268, y: this.baseH + 0.2, z: this.cfg.z, radius: 3.8,
        getLabel: () => `🎆 [F] Launch Lagoon Beach Fireworks Show!`
      });

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
      }
      this.rootGroup.add(grp, dynGrp);
      this.waterParkGroup = grp;
    },

    // ========================================================================
    // SANCTUARY, VEHICLE COLLISION & FIREWORKS
    // ========================================================================
    isInsideSanctuary(gx, gz) {
      return Math.abs(gx - this.cfg.x) < 340 && Math.abs(gz - this.cfg.z) < 220;
    },

    resolveVehicleCollision(vehicle) {
      if (!vehicle || !vehicle.pos) return;
      const vx = vehicle.pos.x, vz = vehicle.pos.z;
      if (Math.abs(vx - this.cfg.x) > 370 || Math.abs(vz - this.cfg.z) > 220) return;

      const lx = vx - this.cfg.x, lz = vz - this.cfg.z;
      const vRad = Math.max(1.5, ((vehicle.spec && vehicle.spec.bodyWidth) || 2.2) * 0.55);

      // 1. Auto Drive-Thru Mud Wash trigger at West Entry (lx: -175, |lz| < 5.5)
      if (this._mudWashCooldown <= 0 && Math.abs(lx - (-175)) < 5.5 && Math.abs(lz) < 5.2 && vehicle.vState) {
        if ((vehicle.vState.dirtLevel || 0) > 0.05 || (vehicle.vState.snowLevel || 0) > 0.05) {
          vehicle.vState.dirtLevel = 0;
          vehicle.vState.snowLevel = 0;
          if (vehicle.vState.health) vehicle.vState.health.mudClog = 0;
          this._mudWashCooldown = 6.0;
          if (window.__GAME__ && window.__GAME__.ui) {
            window.__GAME__.ui.toast("🚿 Ostrov Solnechny Drive-Thru Wash: Rig sparkling clean!");
          }
        }
      }

      // 2. Check Island Building & Bridge Guardrail Colliders
      for (let i = 0; i < this.islandColliders.length; i++) {
        const c = this.islandColliders[i];
        if (!c.vehicleSolid) continue;
        if (lx > c.minX - vRad && lx < c.maxX + vRad && lz > c.minZ - vRad && lz < c.maxZ + vRad) {
          const penL = Math.abs(lx - (c.minX - vRad));
          const penR = Math.abs((c.maxX + vRad) - lx);
          const penN = Math.abs(lz - (c.minZ - vRad));
          const penS = Math.abs((c.maxZ + vRad) - lz);
          const m = Math.min(penL, penR, penN, penS);
          if (m === penL) vehicle.pos.x = this.cfg.x + c.minX - vRad;
          else if (m === penR) vehicle.pos.x = this.cfg.x + c.maxX + vRad;
          else if (m === penN) vehicle.pos.z = this.cfg.z + c.minZ - vRad;
          else vehicle.pos.z = this.cfg.z + c.maxZ + vRad;
          if (vehicle.vel) { vehicle.vel.x *= 0.25; vehicle.vel.z *= 0.25; }
        }
      }

      // 3. Check Built House Exterior Footprints (prevent driving trucks into living rooms!)
      for (let i = 0; i < this.plots.length; i++) {
        const plot = this.plots[i];
        if (!plot.variantId) continue;
        if (Math.abs(vx - plot.gx) > 16 || Math.abs(vz - plot.gz) > 16) continue;
        const pl = this._worldToPlotLocal(plot, vx, vz);
        const hw = plot.variantId === "estate" ? 9.2 : (plot.variantId === "villa" ? 8.0 : (plot.variantId === "cottage" ? 7.2 : (plot.variantId === "townhouse" ? 6.8 : 5.2)));
        const hd = plot.variantId === "estate" ? 6.4 : (plot.variantId === "villa" ? 5.8 : (plot.variantId === "dacha" ? 4.2 : 5.2));
        if (Math.abs(pl.x) < hw + vRad && Math.abs(pl.z) < hd + vRad) {
          const penX = (hw + vRad) - Math.abs(pl.x);
          const penZ = (hd + vRad) - Math.abs(pl.z);
          if (penX < penZ) pl.x = (pl.x >= 0 ? 1 : -1) * (hw + vRad);
          else pl.z = (pl.z >= 0 ? 1 : -1) * (hd + vRad);
          const w = this._plotLocalToWorld(plot, pl.x, 0, pl.z);
          vehicle.pos.x = w.x;
          vehicle.pos.z = w.z;
          if (vehicle.vel) { vehicle.vel.x *= 0.2; vehicle.vel.z *= 0.2; }
        }
      }
    },

    launchFireworksSalvo(lx, lz, count = 4) {
      const colors = [0xff4d6d, 0x38bdf8, 0xfacc15, 0x2de08b, 0xc084fc];
      for (let i = 0; i < count; i++) {
        if (this.fireworks.length >= 16) break;
        const col = colors[(Math.floor(Math.random() * colors.length) + i) % colors.length];
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 6), new THREE.MeshBasicMaterial({ color: col }));
        orb.position.set(lx + (Math.random() - 0.5) * 6, 0.6, lz + (Math.random() - 0.5) * 6);
        this.rootGroup.add(orb);
        this.fireworks.push({
          mesh: orb, color: col,
          vx: (Math.random() - 0.5) * 4,
          vy: 24 + Math.random() * 10,
          vz: (Math.random() - 0.5) * 4,
          life: 1.15 + Math.random() * 0.45
        });
      }
    },

    _updateResortIsland(dt, focusGx, focusGz, game) {
      if (this._mudWashCooldown > 0) this._mudWashCooldown = Math.max(0, this._mudWashCooldown - dt);

      // Distance LOD for Café interior
      if (this.plazaInteriorGroup) {
        const dCafe = Math.hypot(focusGx - (this.cfg.x - 76), focusGz - (this.cfg.z + 88));
        this.plazaInteriorGroup.visible = dCafe < 90;
      }

      // Animate Security Gate Arm
      if (this.gateArmPivot) {
        const tgt = this.gateOpen ? 1 : 0;
        if (Math.abs(this.gateOpenFrac - tgt) > 0.002) {
          this.gateOpenFrac += (tgt - this.gateOpenFrac) * Math.min(1, dt * 6);
          this.gateArmPivot.rotation.x = -this.gateOpenFrac * Math.PI * 0.46;
        }
      }

      // Animate Café & Island Swinging Doors
      for (let i = 0; i < this.islandDoors.length; i++) {
        const dr = this.islandDoors[i];
        const tgt = dr.open ? 1 : 0;
        if (Math.abs(dr.openFrac - tgt) > 0.002) {
          dr.openFrac += (tgt - dr.openFrac) * Math.min(1, dt * 10);
          dr.pivot.rotation.y = dr.baseRotY + dr.openFrac * 1.62;
        }
      }

      // Animate Beach Stage Party Lights
      if (this.beachPartyOn && this.beachStageLights) {
        this.beachStageLights.position.y = Math.sin(performance.now() * 0.008) * 0.14;
      }

      // Animate Lazy River Floating Rings + Gentle Circular Current for On-Foot Players!
      const dWp = Math.hypot(focusGx - (this.cfg.x + 182), focusGz - this.cfg.z);
      if (dWp < 180) {
        for (let i = 0; i < this.lazyRiverRings.length; i++) {
          const r = this.lazyRiverRings[i];
          r.ang += dt * 0.24;
          r.mesh.position.set(this.lazyRiverCfg.lx + Math.cos(r.ang) * r.r, 0.36 + Math.sin(r.ang * 3) * 0.03, this.lazyRiverCfg.lz + Math.sin(r.ang) * r.r);
        }
        // Apply Lazy River gentle current + healing to on-foot player inside channel!
        if (game && game.onFoot && game.playerFoot && !game.playerFoot.slideRide && !game.playerFoot.diveArc) {
          const plx = game.playerFoot.x - this.cfg.x - this.lazyRiverCfg.lx;
          const plz = game.playerFoot.z - this.cfg.z - this.lazyRiverCfg.lz;
          const distR = Math.hypot(plx, plz);
          if (distR >= this.lazyRiverCfg.innerR && distR <= this.lazyRiverCfg.outerR && Math.abs(game.playerFoot.y - this.baseH) < 1.2) {
            const tx = -plz / (distR || 1), tz = plx / (distR || 1);
            game.playerFoot.x += tx * 2.2 * dt;
            game.playerFoot.z += tz * 2.2 * dt;
            game.playerHp = Math.min(100, (game.playerHp || 100) + 4 * dt);
            game._shellShockTimer = 0;
          }
        }

        // Giant Tipping Splash Bucket cycle (fills & tips every 22s!)
        if (this.tippingBucketPivot) {
          this.tippingBucketTimer -= dt;
          if (this.tippingBucketTimer <= 0) {
            this.tippingBucketTimer = 22.0;
            if (game && game.particles && game.particles.spawnWaterSplash) {
              game.particles.spawnWaterSplash(this.cfg.x + 154, this.baseH + 1.2, this.cfg.z + 24, 18);
            }
          }
          const tipAngle = this.tippingBucketTimer > 20.2
            ? Math.sin(((22.0 - this.tippingBucketTimer) / 1.8) * Math.PI) * 2.1
            : 0;
          this.tippingBucketPivot.rotation.x = tipAngle;
        }
      }

      // Animate Fireworks Rockets & Star Bursts
      for (let i = this.fireworks.length - 1; i >= 0; i--) {
        const fw = this.fireworks[i];
        fw.life -= dt;
        fw.mesh.position.x += fw.vx * dt;
        fw.mesh.position.y += fw.vy * dt;
        fw.mesh.position.z += fw.vz * dt;
        fw.vy -= 9.5 * dt;
        if (fw.life <= 0) {
          const wx = this.cfg.x + fw.mesh.position.x;
          const wy = this.baseH + fw.mesh.position.y;
          const wz = this.cfg.z + fw.mesh.position.z;
          if (game && game.particles && game.particles.spawnExplosion) {
            game.particles.spawnExplosion(wx, wy, wz, 1.4, fw.color);
          }
          if (game && game.audio && game.audio.playImpact) game.audio.playImpact(0.22);
          this.rootGroup.remove(fw.mesh);
          fw.mesh.geometry.dispose();
          fw.mesh.material.dispose();
          this.fireworks.splice(i, 1);
        }
      }
    }
  });
})();
