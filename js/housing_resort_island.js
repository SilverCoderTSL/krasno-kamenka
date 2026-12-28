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
      this.lagoonDucks = [];
      this.fireflyPoints = null;
      this.fireflyBase = [];
      this.mishkaTailPivot = null;
      this.mishkaWagBoost = 0;
      this.charityVisuals = {};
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
        slideBlue: new THREE.MeshLambertMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide }),
        slideOrange: new THREE.MeshLambertMaterial({ color: 0xf97316, side: THREE.DoubleSide }),
        slideYellow: new THREE.MeshLambertMaterial({ color: 0xfacc15, side: THREE.DoubleSide }),
        slidePink: new THREE.MeshLambertMaterial({ color: 0xec4899, side: THREE.DoubleSide }),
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
        beanbagC: new THREE.MeshLambertMaterial({ color: 0xfbbf24 }),
        martWall: new THREE.MeshLambertMaterial({ color: 0xf0fdf4, map: this.tex.stuccoTex }),
        martGreen: new THREE.MeshLambertMaterial({ color: 0x10b981 }),
        martShelf: new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }),
        produceGreen: new THREE.MeshLambertMaterial({ color: 0x22c55e }),
        produceRed: new THREE.MeshLambertMaterial({ color: 0xef4444 }),
        produceGold: new THREE.MeshLambertMaterial({ color: 0xfacc15 }),
        garageWall: new THREE.MeshLambertMaterial({ color: 0x334155 }),
        garageAmber: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
        dogFur: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
        dogCream: new THREE.MeshLambertMaterial({ color: 0xfef3c7 }),
        duckWhite: new THREE.MeshLambertMaterial({ color: 0xf8fafc }),
        duckBeak: new THREE.MeshLambertMaterial({ color: 0xf97316 }),
        fountainStone: new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }),
        goldStatue: new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0x78350f, emissiveIntensity: 0.35 })
      };

      this._buildLagoonWater();
      this._buildBlossomLane();
      this._buildWestBridgeAndGate();
      this._buildBoardwalkPlaza();
      this._buildWaterPark();
      this._buildAmbientLife();

      // True circular roundabout center colliders (zero wonky square corners!)
      this.roundaboutCircles = [
        { lx: -128, lz: 0, r: 6.4 },
        { lx: 128, lz: 0, r: 6.4 }
      ];
      const archX = (this.cfg.blossomStartX || -780) + 20;
      this._addIslandCollider(archX - 0.6, archX + 0.6, -8.8, -7.6, 0, 6.5, true);
      this._addIslandCollider(archX - 0.6, archX + 0.6, 7.6, 8.8, 0, 6.5, true);
      // West Security Gatehouse south roof pillars (gx = -210, gz = 7.6)
      this._addIslandCollider(-213.0, -212.2, 7.2, 8.0, 0, 4.5, true);
      this._addIslandCollider(-207.8, -207.0, 7.2, 8.0, 0, 4.5, true);
      // Café interior espresso counter (-76 + 5.2 = -70.8, z: 88 ± 3.9)
      this._addIslandCollider(-71.5, -70.1, 84.1, 91.9, 0, 2.2, false);
      // 24/7 Mini-Mart interior shelves & checkout counter (-114, 88)
      this._addIslandCollider(-118.2, -117.0, 86.2, 91.8, 0, 2.2, false);
      this._addIslandCollider(-114.6, -113.4, 86.2, 91.8, 0, 2.2, false);
      this._addIslandCollider(-109.9, -108.5, 85.5, 91.3, 0, 2.2, false);
      // Beachfront Stage DJ console (76, 96.2)
      this._addIslandCollider(74.4, 77.6, 95.5, 96.9, 0.9, 2.4, false);
      // Water Park Tipping Bucket tower (154, 22.4), Lifeguard chair base (192, 4) & Lazy River center island (184, 28)
      this._addIslandCollider(153.5, 154.5, 21.9, 22.9, 0, 8.0, true);
      this._addIslandCollider(191.2, 192.8, 3.2, 4.8, 0, 2.4, true);
      this._addIslandCollider(175.5, 192.5, 19.5, 36.5, 0, 4.5, true);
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

      // Solid colliders for left & right piers (expand ONLY along wall thickness, never shrinking doorway!)
      const ux = dx / (len || 1), uz = dz / (len || 1);
      const horiz = Math.abs(dx) >= Math.abs(dz);
      const padX = horiz ? 0 : 0.15, padZ = horiz ? 0.15 : 0;
      if (sideLen > 0.25) {
        const p1x = mx - ux * (doorW * 0.5), p1z = mz - uz * (doorW * 0.5);
        const p2x = mx + ux * (doorW * 0.5), p2z = mz + uz * (doorW * 0.5);
        this._addIslandCollider(Math.min(x0, p1x) - padX, Math.max(x0, p1x) + padX, Math.min(z0, p1z) - padZ, Math.max(z0, p1z) + padZ, yBase, yBase + wallH, true);
        this._addIslandCollider(Math.min(p2x, x1) - padX, Math.max(p2x, x1) + padX, Math.min(p2z, z1) - padZ, Math.max(p2z, z1) + padZ, yBase, yBase + wallH, true);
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
    // 1. SINGLE ROUNDED-RECT TURQUOISE LAGOON WATER SHEET (zero corner bleed!)
    // ========================================================================
    _buildLagoonWater() {
      const wY = -(this.cfg.lagoonWaterDrop || 2.2);
      const hw = 342, hd = 222, r = 46;
      const shape = new THREE.Shape();
      shape.moveTo(-hw + r, -hd);
      shape.lineTo(hw - r, -hd);
      shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
      shape.lineTo(hw, hd - r);
      shape.quadraticCurveTo(hw, hd, hw - r, hd);
      shape.lineTo(-hw + r, hd);
      shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
      shape.lineTo(-hw, -hd + r);
      shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

      const waterMesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 10), this.resortMats.lagoonWater);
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
    // 1B. SCENIC "BLOSSOM LANE" APPROACH BOULEVARD (lx: -780 .. -352, lz: 0)
    // ========================================================================
    _buildBlossomLane() {
      const grp = new THREE.Group();
      const startX = this.cfg.blossomStartX || -780;
      const endX = this.cfg.bridgeStartX !== undefined ? this.cfg.bridgeStartX : -352;
      const len = endX - startX;
      const midX = (startX + endX) * 0.5;

      // Smooth asphalt scenic boulevard + clean gravel/stone shoulders
      this._addBox(grp, len, 0.16, 12.2, this.mats.asphaltPlain, midX, 0.06, 0);
      this._addBox(grp, len, 0.12, 1.8, this.mats.paverWarm, midX, 0.05, -7.0);
      this._addBox(grp, len, 0.12, 1.8, this.mats.paverWarm, midX, 0.05, 7.0);

      // Dashed yellow centerline & cedar rail fence posts + flowerbeds + blossom trees!
      const flowerMats = [this.mats.blossomPink, this.mats.flowerGold, this.mats.flowerViolet];
      for (let x = startX + 8; x < endX - 6; x += 12) {
        this._addBox(grp, 5.4, 0.18, 0.22, this.mats.heliMark, x, 0.07, 0);
      }
      for (let x = startX + 12; x < endX - 10; x += 22) {
        for (const side of [-1, 1]) {
          // Cedar rail fence segment
          this._addBox(grp, 0.18, 1.05, 0.18, this.mats.cedarSiding, x, 0.52, side * 9.2);
          this._addBox(grp, 22.0, 0.12, 0.10, this.mats.cedarSiding, x + 11, 0.85, side * 9.2);
          this._addBox(grp, 22.0, 0.12, 0.10, this.mats.cedarSiding, x + 11, 0.45, side * 9.2);

          // Colorful wildflower strip along shoulder
          const fMat = flowerMats[Math.abs(Math.floor(x / 22) + (side > 0 ? 1 : 0)) % flowerMats.length];
          this._addBox(grp, 5.5, 0.28, 1.2, this.mats.hedge, x + 5, 0.14, side * 8.1);
          this._addBox(grp, 4.8, 0.18, 0.85, fMat, x + 5, 0.34, side * 8.1);

          // Alternating Cherry Blossom & Lush Park Trees
          const isBlossom = (Math.abs(Math.floor(x / 22)) + (side > 0 ? 1 : 0)) % 2 === 0;
          const tz = side * (12.8 + ((Math.abs(x) % 5) * 0.6));
          if (isBlossom) {
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 3.0, 6), this.mats.bedFrame);
            trunk.position.set(x, 1.5, tz);
            grp.add(trunk);
            const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5, 0), this.mats.blossomPink);
            crown.position.set(x, 4.1, tz);
            grp.add(crown);
            const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), this.mats.blossomPink);
            crown2.position.set(x + 1.1, 3.6, tz + side * 0.7);
            grp.add(crown2);
          } else {
            this._addStylizedTree(grp, x, 0.05, tz, 1.15, (Math.abs(x) % 3) === 0);
          }

          // Warm solar lantern post every 44m
          if (Math.abs(Math.floor((x - startX) / 22)) % 2 === 0) {
            this._addBox(grp, 0.16, 3.6, 0.16, this.mats.darkMetal, x - 4, 1.8, side * 7.8);
            this._addBox(grp, 0.42, 0.42, 0.42, this.mats.ledWarm, x - 4, 3.7, side * 7.8);
          }
        }
      }

      // Scenic Welcome Gateway Arch at Blossom Lane Entrance (lx: -760)
      const ax = startX + 20;
      this._addBox(grp, 0.65, 6.2, 0.65, this.mats.cedarSiding, ax, 3.1, -8.2);
      this._addBox(grp, 0.65, 6.2, 0.65, this.mats.cedarSiding, ax, 3.1, 8.2);
      this._addBox(grp, 0.85, 0.75, 17.6, this.mats.cedarSiding, ax, 6.2, 0);
      this._addBox(grp, 0.92, 0.14, 16.4, this.mats.ledWarm, ax, 5.78, 0);
      this._addBox(grp, 0.25, 0.65, 6.0, this.mats.blossomPink, ax, 6.75, 0);

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
      }
      this.rootGroup.add(grp);
      this.blossomLaneGroup = grp;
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

      // West Mainland Approach Road (-385 .. -352) + Island Entry Road (-224 .. -142, meets roundabout rim cleanly!)
      this._addBox(grp, 36, 0.16, 12.2, this.mats.asphaltPlain, -368, 0.06, 0);
      this._addBox(grp, 82, 0.16, 12.2, this.mats.asphaltPlain, -183, 0.06, 0);
      for (let x = -216; x <= -148; x += 10) {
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

      // ── CHIEF INSPECTOR BORKA — SHIBA PEACEKEEPER AT THE BRIDGE CHECKPOINT (lx: -212.5, lz: -6.2) ──
      const borkaGrp = new THREE.Group();
      borkaGrp.position.set(gx - 2.6, 0.12, -6.2);
      borkaGrp.rotation.y = -Math.PI * 0.35; // Facing oncoming bridge traffic!
      const borkaFur = new THREE.MeshLambertMaterial({ color: 0xe68a2e });
      const borkaCream = new THREE.MeshLambertMaterial({ color: 0xfef3c7 });
      const borkaVest = new THREE.MeshLambertMaterial({ color: 0xd9f99d });
      const borkaCap = new THREE.MeshLambertMaterial({ color: 0x1e3a8a });
      const borkaDark = new THREE.MeshLambertMaterial({ color: 0x111827 });
      const borkaGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      // Proud Shiba body & cream belly + high-vis safety vest
      this._addBox(borkaGrp, 0.62, 0.56, 0.96, borkaFur, 0, 0.56, 0);
      this._addBox(borkaGrp, 0.50, 0.24, 0.82, borkaCream, 0, 0.38, 0.04);
      this._addBox(borkaGrp, 0.66, 0.44, 0.58, borkaVest, 0, 0.60, 0.02);
      this._addBox(borkaGrp, 0.68, 0.07, 0.60, this.mats.chrome, 0, 0.62, 0.02);
      // 4 sturdy Shiba legs
      for (const lx of [-0.20, 0.20]) {
        for (const lz of [-0.30, 0.30]) {
          this._addBox(borkaGrp, 0.16, 0.38, 0.16, borkaFur, lx, 0.19, lz);
        }
      }
      // Head, snout, pointed ears, cool sunglasses & Militsiya peaked cap!
      this._addBox(borkaGrp, 0.52, 0.46, 0.48, borkaFur, 0, 0.96, 0.46);
      this._addBox(borkaGrp, 0.28, 0.20, 0.24, borkaCream, 0, 0.88, 0.72);
      this._addBox(borkaGrp, 0.10, 0.08, 0.08, borkaDark, 0, 0.93, 0.84);
      this._addBox(borkaGrp, 0.14, 0.22, 0.10, borkaFur, -0.18, 1.24, 0.42);
      this._addBox(borkaGrp, 0.14, 0.22, 0.10, borkaFur,  0.18, 1.24, 0.42);
      // Cool officer shades
      this._addBox(borkaGrp, 0.44, 0.10, 0.08, borkaDark, 0, 1.02, 0.70);
      // Navy Militsiya peaked officer cap + gold star badge!
      this._addBox(borkaGrp, 0.46, 0.16, 0.44, borkaCap, 0, 1.24, 0.46);
      this._addBox(borkaGrp, 0.38, 0.05, 0.22, borkaDark, 0, 1.18, 0.68);
      this._addBox(borkaGrp, 0.09, 0.09, 0.06, borkaGold, 0, 1.26, 0.69);
      // Striped traffic baton held upright beside right shoulder
      this._addBox(borkaGrp, 0.07, 0.52, 0.07, this.resortMats.gateWhite, -0.38, 0.78, 0.36);
      this._addBox(borkaGrp, 0.08, 0.12, 0.08, borkaDark, -0.38, 0.66, 0.36);
      this._addBox(borkaGrp, 0.08, 0.12, 0.08, borkaDark, -0.38, 0.90, 0.36);
      // Curly wagging Shiba tail
      const bTail = new THREE.Group();
      bTail.position.set(0, 0.78, -0.46);
      this._addBox(bTail, 0.16, 0.38, 0.16, borkaFur, 0, 0.18, -0.06);
      borkaGrp.add(bTail);
      dynGrp.add(borkaGrp);
      this.borkaGroup = borkaGrp;
      this.borkaTailPivot = bTail;
      // Overhead Checkpoint Scanner Beacon (green = clear, flashing red = BANNED ARMOR!)
      this.borkaScanBeaconMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      this._addBox(dynGrp, 0.45, 0.45, 0.45, this.borkaScanBeaconMat, gx - 3.6, 4.72, 0);
      this._addBox(dynGrp, 0.22, 0.72, 6.4, this.resortMats.gateRed, gx - 3.75, 4.78, 0);
      this.islandInteractables.push({
        type: "borka_treat",
        x: this.cfg.x + gx - 2.6, y: this.baseH + 0.9, z: this.cfg.z - 6.2, radius: 4.2,
        getLabel: () => `🐕🚔 [F] Give Inspector Borka a Treat (₽50 — Clears Warnings & +15 HP!)`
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

      // Lakeside Ring Road connecting West & East Roundabouts (starting cleanly at roundabout rim lz=+14.5!) to South Waterfront (lz = +68)
      this._addBox(grp, 266, 0.14, 9.6, this.mats.asphaltPlain, 0, 0.05, 68);
      this._addBox(grp, 9.6, 0.14, 54, this.mats.asphaltPlain, -128, 0.05, 41.5);
      this._addBox(grp, 9.6, 0.14, 54, this.mats.asphaltPlain, 128, 0.05, 41.5);

      // Continuous Travertine Waterfront Promenade (lx: -128..+128, lz: +73..+108)
      this._addBox(grp, 256, 0.20, 34, this.mats.paverWarm, 0, 0.09, 90);
      // Glowing warm waterfront safety rail along the south beach edge (lz = 107)
      this._addBox(grp, 252, 0.08, 0.16, this.mats.ledWarm, 0, 0.24, 106.8);

      // ── A0. WALK-IN 24/7 SOLNECHNY MINI-MART (mx: -114, mz: 88, 16m x 12m) ──
      const mmx = -114, mmz = 88, mmhw = 8.0, mmhd = 6.0, mmy = 0.28, mmH = 3.6;
      this._addBox(grp, mmhw * 2 + 0.6, 0.28, mmhd * 2 + 0.6, this.mats.stoneWall, mmx, 0.14, mmz);
      this._addBox(grp, mmhw * 2 - 0.2, 0.06, mmhd * 2 - 0.2, this.mats.sidewalk, mmx, mmy, mmz);
      this.islandFloorZones.push({ kind: "flat", minX: mmx - mmhw, maxX: mmx + mmhw, minZ: mmz - mmhd, maxZ: mmz + mmhd, y: mmy });

      // Solid collidable Mart walls with North Entrance Door
      this._addIslandDoor(grp, dynGrp, this.resortMats.martWall, mmx - mmhw, mmz - mmhd, mmx + mmhw, mmz - mmhd, mmy, mmH, 2.4, 2.5, "24/7 Mini-Mart Entrance", true);
      this._addBox(grp, mmhw * 2 + 0.24, mmH, 0.24, this.resortMats.martWall, mmx, mmy + mmH * 0.5, mmz + mmhd);
      this._addIslandCollider(mmx - mmhw - 0.2, mmx + mmhw + 0.2, mmz + mmhd - 0.24, mmz + mmhd + 0.24, mmy, mmy + mmH, true);
      for (const swx of [mmx - mmhw, mmx + mmhw]) {
        this._addBox(grp, 0.24, 1.0, mmhd * 2, this.resortMats.martWall, swx, mmy + 0.5, mmz);
        this._addBox(grp, 0.24, 0.85, mmhd * 2, this.resortMats.martWall, swx, mmy + mmH - 0.42, mmz);
        this._addBox(grp, 0.06, 1.75, mmhd * 2 - 0.8, this.mats.glass, swx, mmy + 1.88, mmz);
        this._addIslandCollider(swx - 0.24, swx + 0.24, mmz - mmhd, mmz + mmhd, mmy, mmy + mmH, true);
      }
      // Roof + Emerald 24/7 Sign Canopy + Parking Bay Lines
      this._addBox(grp, mmhw * 2 + 2.0, 0.36, mmhd * 2 + 2.0, this.mats.darkMetal, mmx, mmy + mmH + 0.18, mmz);
      this._addBox(grp, 11.0, 0.65, 0.28, this.resortMats.martGreen, mmx, mmy + mmH + 0.55, mmz - mmhd - 0.85);
      this._addBox(grp, 10.6, 0.08, 0.12, this.mats.ledWarm, mmx, mmy + mmH - 0.02, mmz - mmhd - 0.9);
      this._addBox(grp, 9.6, 0.14, 2.2, this.resortMats.martGreen, mmx, mmy + 2.75, mmz - mmhd - 1.1);

      // Mart Interior: Produce Crates, Pantry Aisles & Checkout Counter
      for (let ai = 0; ai < 2; ai++) {
        const ax = mmx - 3.6 + ai * 3.6;
        this._addBox(intGrp, 1.0, 1.45, 5.2, this.resortMats.martShelf, ax, mmy + 0.72, mmz + 1.0);
        this._addBox(intGrp, 1.08, 0.26, 1.4, this.resortMats.produceGreen, ax, mmy + 1.56, mmz - 0.5);
        this._addBox(intGrp, 1.08, 0.26, 1.4, this.resortMats.produceRed, ax, mmy + 1.56, mmz + 1.1);
        this._addBox(intGrp, 1.08, 0.26, 1.4, this.resortMats.produceGold, ax, mmy + 1.56, mmz + 2.7);
      }
      // Refrigerated Back Wall
      this._addBox(intGrp, 11.0, 2.2, 0.75, this.mats.glass, mmx - 0.8, mmy + 1.1, mmz + mmhd - 0.65);
      this._addBox(intGrp, 10.6, 0.08, 0.2, this.mats.ledCyan, mmx - 0.8, mmy + 2.25, mmz + mmhd - 0.65);
      // Checkout Counter (East side of Mart)
      this._addBox(intGrp, 1.2, 1.02, 5.4, this.resortMats.martGreen, mmx + 4.8, mmy + 0.51, mmz + 0.4);
      this._addBox(intGrp, 1.32, 0.08, 5.6, this.mats.counter, mmx + 4.8, mmy + 1.05, mmz + 0.4);
      this._addBox(intGrp, 0.55, 0.45, 0.65, this.mats.darkMetal, mmx + 4.8, mmy + 1.32, mmz - 0.6);
      this.islandInteractables.push({
        type: "mart_checkout",
        x: this.cfg.x + mmx + 3.6, y: this.baseH + mmy + 1.1, z: this.cfg.z + mmz + 0.4, radius: 3.8,
        getLabel: () => `🛒 [F] Solnechny 24/7 Mini-Mart — Buy 3 Fresh Groceries ($50) for Home Cooking`
      });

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

      // Friendly Town Shiba Inu ("Mishka") greeting guests outside Kamenka Café!
      const dogGrp = new THREE.Group();
      dogGrp.position.set(cx + 4.4, 0.20, cz - chd - 1.5);
      dogGrp.rotation.y = -0.35;
      this._addBox(dogGrp, 0.42, 0.36, 0.78, this.resortMats.dogFur, 0, 0.44, 0);
      this._addBox(dogGrp, 0.38, 0.18, 0.68, this.resortMats.dogCream, 0, 0.31, 0.02);
      this._addBox(dogGrp, 0.36, 0.34, 0.36, this.resortMats.dogFur, 0, 0.68, -0.38);
      this._addBox(dogGrp, 0.20, 0.16, 0.20, this.resortMats.dogCream, 0, 0.60, -0.58);
      this._addBox(dogGrp, 0.08, 0.06, 0.06, this.mats.darkMetal, 0, 0.64, -0.68);
      this._addBox(dogGrp, 0.10, 0.16, 0.08, this.resortMats.dogFur, -0.12, 0.90, -0.34);
      this._addBox(dogGrp, 0.10, 0.16, 0.08, this.resortMats.dogFur, 0.12, 0.90, -0.34);
      for (const lx of [-0.14, 0.14]) {
        for (const lz of [-0.26, 0.26]) this._addBox(dogGrp, 0.11, 0.32, 0.11, this.resortMats.dogCream, lx, 0.16, lz);
      }
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.56, 0.38);
      this._addBox(tailPivot, 0.10, 0.34, 0.10, this.resortMats.dogFur, 0, 0.16, 0.08);
      dogGrp.add(tailPivot);
      dynGrp.add(dogGrp);
      this.mishkaTailPivot = tailPivot;
      this.islandInteractables.push({
        type: "pet_dog",
        x: this.cfg.x + cx + 4.4, y: this.baseH + 0.75, z: this.cfg.z + cz - chd - 1.5, radius: 2.8,
        getLabel: () => `🐕 [F] Pet Mishka the Café Shiba (+15 HP & Happy Tail Wags!)`
      });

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

      // ── A2. TOWN FOUNTAIN & SOLNECHNY COMMUNITY FOUNDATION CHARITY PLAZA (fx: -38, fz: 90) ──
      const fx = -38, fz = 90;
      const fBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.0, 0.75, 16), this.resortMats.fountainStone);
      fBase.position.set(fx, 0.48, fz);
      grp.add(fBase);
      const fWater = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, 0.14, 16), this.mats.poolWater);
      fWater.position.set(fx, 0.82, fz);
      grp.add(fWater);
      const fMid = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.45, 2.2, 12), this.resortMats.fountainStone);
      fMid.position.set(fx, 1.6, fz);
      grp.add(fMid);
      const fBowl = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 0.9, 0.45, 14), this.resortMats.fountainStone);
      fBowl.position.set(fx, 2.65, fz);
      grp.add(fBowl);
      const fJet = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 2.2, 8), this.resortMats.mudWashFoam);
      fJet.position.set(fx, 3.85, fz);
      grp.add(fJet);
      this._addIslandCollider(fx - 5.6, fx + 5.6, fz - 5.6, fz + 5.6, 0, 4.5, true);

      // Unmistakable Charity Donation Center Arch & Glowing Monument Sign facing South Ring Road!
      this._addBox(grp, 0.32, 4.6, 0.32, this.mats.darkMetal, fx - 3.2, 2.3, fz - 7.8);
      this._addBox(grp, 0.32, 4.6, 0.32, this.mats.darkMetal, fx + 3.2, 2.3, fz - 7.8);
      this._addBox(grp, 6.8, 1.55, 0.24, this.mats.darkMetal, fx, 4.2, fz - 7.8);
      this._addBox(grp, 6.6, 0.10, 0.30, this.resortMats.goldStatue, fx, 5.02, fz - 7.8);
      this._addBox(grp, 6.6, 0.10, 0.30, this.mats.ledCyan, fx, 3.38, fz - 7.8);
      // Readable front/back CanvasTexture Monument Sign ("CHARITY FOUNDATION • DONATE HERE [F]")
      const chCanvas = document.createElement("canvas");
      chCanvas.width = 512; chCanvas.height = 128;
      const chCtx = chCanvas.getContext("2d");
      chCtx.fillStyle = "#0f172a"; chCtx.fillRect(0, 0, 512, 128);
      chCtx.strokeStyle = "#f472b6"; chCtx.lineWidth = 6; chCtx.strokeRect(6, 6, 500, 116);
      chCtx.textAlign = "center";
      chCtx.fillStyle = "#f472b6"; chCtx.font = "bold 34px sans-serif";
      chCtx.fillText("SOLNECHNY CHARITY CENTER", 256, 52);
      chCtx.fillStyle = "#fde047"; chCtx.font = "bold 22px monospace";
      chCtx.fillText("DONATE FOR +30% PAY & TOWN UPGRADES [F]", 256, 98);
      const chTex = new THREE.CanvasTexture(chCanvas);
      const chSignMat = new THREE.MeshBasicMaterial({ map: chTex });
      const chSignF = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.38), chSignMat);
      chSignF.position.set(fx, 4.2, fz - 7.94); chSignF.rotation.y = Math.PI;
      const chSignB = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.38), chSignMat);
      chSignB.position.set(fx, 4.2, fz - 7.66);
      dynGrp.add(chSignF, chSignB);

      // Charity Donation Kiosk Pedestal on North edge of Fountain
      this._addBox(grp, 1.8, 1.45, 0.85, this.mats.darkMetal, fx, 0.85, fz - 6.8);
      this._addBox(grp, 1.45, 0.58, 0.90, this.mats.ledCyan, fx, 1.18, fz - 6.8);
      this.islandInteractables.push({
        type: "charity_fountain",
        x: this.cfg.x + fx, y: this.baseH + 1.2, z: this.cfg.z + fz - 7.4, radius: 4.4,
        getLabel: () => `💖 [F] Solnechny Charity Center — Donate for Town Upgrades & Permanent +30% Pay Boost`
      });

      // Dynamic Charity Milestone Town Upgrades (toggled by applyCharityVisuals!)
      const chTier1 = new THREE.Group();
      const goldRing = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.16, 8, 24), this.resortMats.goldStatue);
      goldRing.rotation.x = Math.PI * 0.5;
      goldRing.position.set(fx, 0.88, fz);
      chTier1.add(goldRing);
      for (const ang of [0.7, 2.4, 3.9, 5.5]) {
        this._addBox(chTier1, 0.35, 0.35, 0.35, this.mats.ledWarm, fx + Math.cos(ang) * 5.6, 1.15, fz + Math.sin(ang) * 5.6);
      }
      chTier1.visible = false;
      dynGrp.add(chTier1);

      const chTier2 = new THREE.Group();
      for (const side of [-1, 1]) {
        const bx = fx + side * 8.2, bz = fz - 6.0;
        const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.30, 2.8, 6), this.mats.bedFrame);
        tr.position.set(bx, 1.4, bz);
        chTier2.add(tr);
        const cr = new THREE.Mesh(new THREE.DodecahedronGeometry(2.2, 0), this.mats.blossomPink);
        cr.position.set(bx, 3.7, bz);
        chTier2.add(cr);
      }
      chTier2.visible = false;
      dynGrp.add(chTier2);

      const chTier3 = new THREE.Group();
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 0.8, 10), this.resortMats.goldStatue);
      pedestal.position.set(fx, 3.15, fz);
      chTier3.add(pedestal);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), this.resortMats.goldStatue);
      star.position.set(fx, 4.75, fz);
      chTier3.add(star);
      chTier3.visible = false;
      dynGrp.add(chTier3);

      this.charityVisuals = { tier1: chTier1, tier2: chTier2, tier3: chTier3, star };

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

      // ── B2. SOLNECHNY TOWN GARAGE & TUNER BAY (gx: +36, gz: 88, Drive-In Open North!) ──
      const tgx = 36, tgz = 88, tghw = 8.0, tghd = 6.0, tgH = 4.6;
      this._addBox(grp, tghw * 2 + 0.4, 0.22, tghd * 2 + 0.4, this.mats.asphaltPlain, tgx, 0.12, tgz);
      // Solid West, East & South Garage Walls (North side wide open for driving right in!)
      this._addBox(grp, 0.34, tgH, tghd * 2, this.resortMats.garageWall, tgx - tghw, tgH * 0.5 + 0.1, tgz);
      this._addBox(grp, 0.34, tgH, tghd * 2, this.resortMats.garageWall, tgx + tghw, tgH * 0.5 + 0.1, tgz);
      this._addBox(grp, tghw * 2, tgH, 0.34, this.resortMats.garageWall, tgx, tgH * 0.5 + 0.1, tgz + tghd);
      this._addIslandCollider(tgx - tghw - 0.25, tgx - tghw + 0.25, tgz - tghd, tgz + tghd, 0, tgH, true);
      this._addIslandCollider(tgx + tghw - 0.25, tgx + tghw + 0.25, tgz - tghd, tgz + tghd, 0, tgH, true);
      this._addIslandCollider(tgx - tghw, tgx + tghw, tgz + tghd - 0.25, tgz + tghd + 0.25, 0, tgH, true);
      // Modern Flat Garage Roof + Cyan/Amber Bay Accent Strips
      this._addBox(grp, tghw * 2 + 1.6, 0.38, tghd * 2 + 1.6, this.mats.darkMetal, tgx, tgH + 0.24, tgz);
      this._addBox(grp, tghw * 2 + 1.2, 0.14, 0.24, this.resortMats.garageAmber, tgx, tgH + 0.02, tgz - tghd - 0.72);
      this._addBox(grp, 12.0, 0.08, 0.18, this.mats.ledCyan, tgx, 0.24, tgz - tghd + 0.3);
      // Twin Hydraulic Car Lift Columns & Red Tool Chest inside the bay
      this._addBox(grp, 0.36, 3.6, 0.36, this.resortMats.slideBlue, tgx - 3.6, 1.9, tgz + 0.6);
      this._addBox(grp, 0.36, 3.6, 0.36, this.resortMats.slideBlue, tgx + 3.6, 1.9, tgz + 0.6);
      this._addBox(grp, 1.8, 1.25, 0.75, this.resortMats.bucketRed, tgx + 5.6, 0.72, tgz + 4.2);
      this._addBox(grp, 2.2, 1.10, 0.85, this.mats.darkMetal, tgx - 5.4, 0.65, tgz + 4.2);
      this.islandInteractables.push({
        type: "town_garage",
        x: this.cfg.x + tgx, y: this.baseH + 1.1, z: this.cfg.z + tgz, radius: 7.2,
        getLabel: () => `🔧 [F] Solnechny Town Garage — Swap Vehicles, Repair & Tune Right Here!`
      });

      // ── B3. CIVIL DEFENSE TORNADO SIREN TOWER (lx: +21, lz: +101 — Auto-activates on nearby Tornadoes!) ──
      const tsx = 21, tsz = 101;
      const sirenPoleMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
      const sirenYellowMat = new THREE.MeshLambertMaterial({ color: 0xeab308 });
      const sirenDarkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
      // Concrete foundation & hazard collar
      this._addBox(grp, 2.2, 0.72, 2.2, this.mats.asphaltPlain, tsx, 0.36, tsz);
      this._addBox(grp, 1.5, 0.24, 1.5, sirenYellowMat, tsx, 0.80, tsz);
      this._addIslandCollider(tsx - 1.15, tsx + 1.15, tsz - 1.15, tsz + 1.15, 0, 16.5, true);
      // 16m tapered galvanized steel civil-defense mast
      const mastMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 15.8, 10), sirenPoleMat);
      mastMesh.position.set(tsx, 8.6, tsz);
      grp.add(mastMesh);
      // Service ladder rungs up the north face
      for (let ry = 1.4; ry <= 14.8; ry += 1.2) {
        this._addBox(grp, 0.46, 0.06, 0.14, sirenDarkMat, tsx, ry, tsz - 0.40);
      }
      // Electrical control cabinet + manual test switch at base
      this._addBox(grp, 0.62, 1.05, 0.38, sirenDarkMat, tsx, 1.55, tsz - 0.52);
      this._addBox(grp, 0.42, 0.22, 0.06, sirenYellowMat, tsx, 1.82, tsz - 0.72);
      this.tornadoSirenLedMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
      this._addBox(grp, 0.12, 0.12, 0.08, this.tornadoSirenLedMat, tsx + 0.16, 1.56, tsz - 0.72);
      // Top platform collar
      const platMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.22, 10), sirenDarkMat);
      platMesh.position.set(tsx, 16.05, tsz);
      grp.add(platMesh);
      // Rotating dual-horn Thunderbolt Civil Defense Siren Head
      const sirenHead = new THREE.Group();
      sirenHead.position.set(tsx, 16.55, tsz);
      const rotorBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), sirenYellowMat);
      sirenHead.add(rotorBox);
      const hornGeo = new THREE.ConeGeometry(0.56, 1.55, 8, 1, true);
      const hornMat = new THREE.MeshLambertMaterial({ color: 0xfacc15, side: THREE.DoubleSide });
      const hornF = new THREE.Mesh(hornGeo, hornMat);
      hornF.rotation.x = -Math.PI * 0.5;
      hornF.position.set(0, 0.08, 1.12);
      sirenHead.add(hornF);
      const hornB = new THREE.Mesh(hornGeo, hornMat);
      hornB.rotation.x = Math.PI * 0.5;
      hornB.position.set(0, 0.08, -1.12);
      sirenHead.add(hornB);
      // Dual vertical stator intake drums
      const intakeGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.55, 8);
      const intakeL = new THREE.Mesh(intakeGeo, sirenDarkMat);
      intakeL.rotation.z = Math.PI * 0.5;
      intakeL.position.set(-0.62, 0, 0);
      sirenHead.add(intakeL);
      const intakeR = new THREE.Mesh(intakeGeo, sirenDarkMat);
      intakeR.rotation.z = Math.PI * 0.5;
      intakeR.position.set(0.62, 0, 0);
      sirenHead.add(intakeR);
      // Pulsing Red Warning Beacon Dome + Emissive Halo (ZERO PointLights for 60 FPS!)
      this.tornadoSirenBeaconMat = new THREE.MeshBasicMaterial({ color: 0x450a0a });
      const beaconDome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), this.tornadoSirenBeaconMat);
      beaconDome.position.set(0, 0.72, 0);
      sirenHead.add(beaconDome);
      this.tornadoSirenHaloMat = new THREE.MeshBasicMaterial({
        color: 0xff2222, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending
      });
      this.tornadoSirenHalo = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), this.tornadoSirenHaloMat);
      this.tornadoSirenHalo.position.set(0, 0.72, 0);
      this.tornadoSirenHalo.visible = false;
      sirenHead.add(this.tornadoSirenHalo);
      grp.add(sirenHead);
      this.tornadoSirenHead = sirenHead;
      this.tornadoSirenPos = { x: this.cfg.x + tsx, y: this.baseH + 16.55, z: this.cfg.z + tsz };
      this.islandInteractables.push({
        type: "tornado_siren_test",
        x: this.cfg.x + tsx, y: this.baseH + 1.5, z: this.cfg.z + tsz - 1.2, radius: 3.4,
        getLabel: () => (this._sirenTestTimer > 0)
          ? `🔇 [F] Silence Tornado Siren Test`
          : `🚨 [F] Civil Defense Tornado Siren — Manual Test Blast`
      });

      // ── C. BEACHFRONT PARTY STAGE, GLOWING DANCEFLOOR, VOLLEYBALL & BONFIRE PLAZA (cx: +76, cz: 90) ──
      const sx = 76, sz = 90;
      // Raised Concert / DJ Stage Deck + Twin Giant PA Speaker Stacks + Overhead Lighting Truss Arch!
      this._addBox(grp, 16, 0.95, 8.5, this.mats.darkMetal, sx, 0.48, sz + 7.5);
      this._addBox(grp, 15.6, 0.08, 0.14, this.mats.ledCyan, sx, 0.98, sz + 3.25);
      this.islandFloorZones.push({ kind: "flat", minX: sx - 8, maxX: sx + 8, minZ: sz + 3.2, maxZ: sz + 11.8, y: 0.96 });
      // Twin PA Speaker Towers & Overhead Concert Truss
      for (const side of [-1, 1]) {
        this._addBox(grp, 2.2, 4.4, 1.8, this.mats.darkMetal, sx + side * 9.2, 2.4, sz + 6.5);
        this._addBox(grp, 1.6, 1.4, 0.12, this.mats.ledCyan, sx + side * 9.2, 3.4, sz + 5.56);
        this._addBox(grp, 1.6, 1.4, 0.12, this.resortMats.slidePink, sx + side * 9.2, 1.6, sz + 5.56);
        this._addBox(grp, 0.35, 8.0, 0.35, this.mats.chrome, sx + side * 7.8, 4.4, sz + 3.6);
        this._addIslandCollider(sx + side * 9.2 - 1.2, sx + side * 9.2 + 1.2, sz + 5.5, sz + 7.5, 0, 4.8, true);
      }
      this._addBox(grp, 16.0, 0.36, 0.36, this.mats.chrome, sx, 8.35, sz + 3.6);
      // Giant Glowing Open-Air Cinema Backdrop Screen + Truss Pillars
      this._addBox(grp, 14.4, 6.8, 0.45, this.mats.darkMetal, sx, 4.5, sz + 11.4);
      this._addBox(grp, 13.6, 6.0, 0.52, this.resortMats.cinemaScreen, sx, 4.5, sz + 11.3);
      this._addIslandCollider(sx - 7.5, sx + 7.5, sz + 10.8, sz + 12.0, 0, 8, true);

      // DJ Stage Console ([F] Open Live Beach Party DJ Console!)
      this._addBox(grp, 2.8, 1.15, 1.0, this.mats.darkMetal, sx, 1.52, sz + 6.2);
      this._addBox(grp, 2.4, 0.12, 0.7, this.mats.tvOn, sx, 2.14, sz + 6.2);
      this.islandInteractables.push({
        type: "beach_party_dj",
        x: this.cfg.x + sx, y: this.baseH + 1.8, z: this.cfg.z + sz + 5.8, radius: 3.8,
        getLabel: () => `🎧 [F] Open Beach Party DJ Booth (Tracks, Stadium Echo, Lights & Fireworks!)`
      });

      // Glowing Checkered Party Dancefloor right in front of Stage!
      const dfCols = [this.mats.ledCyan, this.resortMats.slidePink, this.resortMats.slideYellow, this.mats.ledWarm];
      for (let ix = -2; ix <= 2; ix++) {
        for (let iz = 0; iz < 3; iz++) {
          this._addBox(grp, 2.3, 0.08, 2.3, dfCols[Math.abs(ix + iz) % dfCols.length], sx + ix * 2.45, 0.22, sz - 0.5 + iz * 2.45);
        }
      }
      this.islandInteractables.push({
        type: "beach_dance",
        x: this.cfg.x + sx, y: this.baseH + 0.4, z: this.cfg.z + sz + 1.2, radius: 4.5,
        getLabel: () => `💃 [F] Dance on the Glowing Beach Dancefloor!`
      });

      // Concert Volumetric DJ Laser Rig (8 sweeping stage laser beams + 2 upward sky-searchlights!)
      const stLights = new THREE.Group();
      const stCols = [0xff4d6d, 0x38bdf8, 0xc084fc, 0x2de08b, 0xfacc15];
      this.beachLaserPivots = [];
      const orbGeo = new THREE.SphereGeometry(0.38, 8, 6);
      const beamGeo = new THREE.ConeGeometry(2.5, 36, 10, 1, true);
      beamGeo.translate(0, -18, 0);
      const coreGeo = new THREE.ConeGeometry(0.42, 36, 8, 1, true);
      coreGeo.translate(0, -18, 0);
      const makeLaserFixture = (lx, ly, lz, colHex, isSky) => {
        const piv = new THREE.Group();
        piv.position.set(lx, ly, lz);
        const orb = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: colHex }));
        const outer = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({
          color: colHex, transparent: true, opacity: isSky ? 0.26 : 0.30,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        }));
        const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({
          color: colHex, transparent: true, opacity: isSky ? 0.48 : 0.56,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
        }));
        piv.add(orb, outer, core);
        piv.userData.isSky = !!isSky;
        stLights.add(piv);
        this.beachLaserPivots.push(piv);
      };
      for (let i = 0; i < 8; i++) {
        makeLaserFixture(sx - 7 + i * 2.0, 8.15, sz + 3.6, stCols[i % stCols.length], false);
      }
      // 2 giant upward sky-searchlight lasers on outer stage truss towers (visible from across the island!)
      makeLaserFixture(sx - 8.4, 8.35, sz + 3.6, stCols[0], true);
      makeLaserFixture(sx + 8.4, 8.35, sz + 3.6, stCols[1], true);
      stLights.visible = false;
      dynGrp.add(stLights);
      this.beachStageLights = stLights;

      // Beach Volleyball Court & Interactive Bouncing 3D Volleyball (East of Stage: lx +104, lz +90)!
      const vbx = 104, vbz = 90;
      this._addBox(grp, 14.0, 0.14, 9.0, this.mats.paverWarm, vbx, 0.15, vbz);
      this._addBox(grp, 13.6, 0.06, 0.14, this.mats.crosswalk, vbx, 0.23, vbz - 4.3);
      this._addBox(grp, 13.6, 0.06, 0.14, this.mats.crosswalk, vbx, 0.23, vbz + 4.3);
      this._addBox(grp, 0.16, 2.6, 0.16, this.mats.chrome, vbx, 1.4, vbz - 4.4);
      this._addBox(grp, 0.16, 2.6, 0.16, this.mats.chrome, vbx, 1.4, vbz + 4.4);
      this._addBox(grp, 0.06, 1.0, 8.8, this.mats.glass, vbx, 2.15, vbz);
      const vball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), this.resortMats.slideYellow);
      vball.position.set(vbx - 3.2, 0.55, vbz);
      dynGrp.add(vball);
      this.beachVolleyballMesh = vball;
      this.islandInteractables.push({
        type: "beach_volleyball",
        x: this.cfg.x + vbx, y: this.baseH + 1.1, z: this.cfg.z + vbz, radius: 6.2,
        getLabel: () => `🏐 [F] Spike Beach Volleyball Over the Net!`
      });

      // Cozy Beach Bonfire Pit & Tiki Torch Ring (East of Volleyball: lx +118, lz +90)
      const bfx = 118, bfz = 90;
      const bfRing = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.45, 12), this.mats.stoneWall);
      bfRing.position.set(bfx, 0.35, bfz);
      grp.add(bfRing);
      const bfFlame = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.4, 8), this.mats.fireGlow);
      bfFlame.position.set(bfx, 1.05, bfz);
      grp.add(bfFlame);
      for (let ti = 0; ti < 4; ti++) {
        const ta = (ti / 4) * Math.PI * 2 + 0.4;
        const txT = bfx + Math.cos(ta) * 4.2, tzT = bfz + Math.sin(ta) * 4.2;
        this._addBox(grp, 0.12, 2.2, 0.12, this.mats.cedarSiding, txT, 1.2, tzT);
        this._addBox(grp, 0.24, 0.32, 0.24, this.mats.fireGlow, txT, 2.4, tzT);
      }
      this.islandInteractables.push({
        type: "beach_bonfire",
        x: this.cfg.x + bfx, y: this.baseH + 0.9, z: this.cfg.z + bfz, radius: 4.0,
        getLabel: () => `🔥 [F] Roast Marshmallows at Beach Bonfire (+20 HP!)`
      });

      // Cozy Colorful Beanbag Seating & Beach Parasols facing the Stage!
      const bbMats = [this.resortMats.beanbagA, this.resortMats.beanbagB, this.resortMats.beanbagC];
      for (let bi = 0; bi < 6; bi++) {
        const bx = sx - 7.5 + bi * 3.0;
        const bz = sz - 5.2;
        const bag = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.55, 10), bbMats[bi % 3]);
        bag.position.set(bx, 0.42, bz);
        grp.add(bag);
        if (bi === 1 || bi === 4) {
          const pPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.5, 6), this.mats.chrome);
          pPole.position.set(bx, 1.35, bz - 1.4);
          grp.add(pPole);
          const pTop = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.55, 8), bbMats[(bi + 1) % 3]);
          pTop.position.set(bx, 2.65, bz - 1.4);
          grp.add(pTop);
        }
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
    // 4. EAST SHORE — "AQUA-KAMENKA" 28m TWIN-TOWER MEGA WATER PARK & LAGOON
    // ========================================================================
    _buildWaterPark() {
      const grp = new THREE.Group();
      const dynGrp = new THREE.Group();
      const wx = 182, wz = 0; // Center of East Shore Water Park (lx: 145..222, lz: -52..+52)

      // Clean Travertine Water Park Deck Plaza
      this._addBox(grp, 74, 0.22, 94, this.mats.paverWarm, wx, 0.10, wz);

      // ── A. 28m TWIN-TOWER SKY-COMPLEX (Tower A: 10m/19m/28m + Tower B: 19m + Glass Skybridge!) ──
      const tx = 166, tz = -28;
      const tx2 = 186, tz2 = -28;
      const d1Y = 10.0, d2Y = 19.0, d3Y = 28.0;

      // Helper to build a collidable glass-railed launch deck
      const buildDeck = (cx, cz, w, d, y, openSouth = true, openEast = false, openWest = false, trimMat = this.mats.ledCyan) => {
        this._addBox(grp, w, 0.34, d, this.mats.sidewalk, cx, y, cz);
        const hw = w * 0.5, hd = d * 0.5;
        // North railing (always closed)
        this._addBox(grp, w, 1.05, 0.14, this.mats.glass, cx, y + 0.68, cz - hd + 0.12);
        this._addBox(grp, w + 0.1, 0.10, 0.18, trimMat, cx, y + 1.24, cz - hd + 0.12);
        this._addIslandCollider(cx - hw, cx + hw, cz - hd - 0.1, cz - hd + 0.28, y, y + 2.0, false);
        // West railing
        if (!openWest) {
          this._addBox(grp, 0.14, 1.05, d, this.mats.glass, cx - hw + 0.12, y + 0.68, cz);
          this._addBox(grp, 0.18, 0.10, d + 0.1, trimMat, cx - hw + 0.12, y + 1.24, cz);
          this._addIslandCollider(cx - hw - 0.1, cx - hw + 0.28, cz - hd, cz + hd, y, y + 2.0, false);
        }
        // East railing
        if (!openEast) {
          this._addBox(grp, 0.14, 1.05, d, this.mats.glass, cx + hw - 0.12, y + 0.68, cz);
          this._addBox(grp, 0.18, 0.10, d + 0.1, trimMat, cx + hw - 0.12, y + 1.24, cz);
          this._addIslandCollider(cx + hw - 0.28, cx + hw + 0.1, cz - hd, cz + hd, y, y + 2.0, false);
        }
        // South railing (partial guard if openSouth so you don't slip off edges)
        if (!openSouth) {
          this._addBox(grp, w, 1.05, 0.14, this.mats.glass, cx, y + 0.68, cz + hd - 0.12);
          this._addIslandCollider(cx - hw, cx + hw, cz + hd - 0.28, cz + hd + 0.1, y, y + 2.0, false);
        }
        this.islandFloorZones.push({ kind: "flat", minX: cx - hw - 0.2, maxX: cx + hw + 0.2, minZ: cz - hd - 0.2, maxZ: cz + hd + 0.2, y: y + 0.17 });
      };

      // Tower A: 4 giant steel truss columns rising 28m + cross-braces + 3 stacked decks + neon crown canopy!
      for (const px of [-3.8, 3.8]) {
        for (const pz of [-3.8, 3.8]) {
          this._addBox(grp, 0.56, d3Y + 3.4, 0.56, this.mats.darkMetal, tx + px, (d3Y + 3.4) * 0.5, tz + pz);
          this._addBox(grp, 0.12, d3Y, 0.12, this.mats.ledCyan, tx + px + (px > 0 ? 0.30 : -0.30), d3Y * 0.5, tz + pz);
        }
      }
      buildDeck(tx, tz, 8.8, 8.8, d1Y, true, false, false, this.resortMats.slideYellow);
      buildDeck(tx, tz, 8.8, 8.8, d2Y, true, true, false, this.resortMats.slidePink);
      buildDeck(tx, tz, 8.8, 8.8, d3Y, true, true, false, this.mats.ledCyan);
      // 28m Apex Glowing Crown Roof Canopy!
      this._addBox(grp, 9.6, 0.30, 9.6, this.resortMats.archWhite, tx, d3Y + 3.4, tz);
      this._addBox(grp, 9.8, 0.12, 9.8, this.mats.ledCyan, tx, d3Y + 3.62, tz);
      this._addIslandCollider(tx - 4.0, tx + 4.0, tz - 4.0, tz + 4.0, 0, 3.5, true);

      // Twin Tower B (19m Thrill Tower, 20m East of Tower A)
      for (const px of [-3.4, 3.4]) {
        for (const pz of [-3.4, 3.4]) {
          this._addBox(grp, 0.50, d2Y + 3.0, 0.50, this.mats.darkMetal, tx2 + px, (d2Y + 3.0) * 0.5, tz2 + pz);
          this._addBox(grp, 0.12, d2Y, 0.12, this.resortMats.slidePink, tx2 + px, d2Y * 0.5, tz2 + pz + (pz > 0 ? 0.28 : -0.28));
        }
      }
      buildDeck(tx2, tz2, 8.0, 8.0, d2Y, true, false, true, this.resortMats.slidePink);
      this._addBox(grp, 8.6, 0.26, 8.6, this.resortMats.archWhite, tx2, d2Y + 3.0, tz2);
      this._addIslandCollider(tx2 - 3.6, tx2 + 3.6, tz2 - 3.6, tz2 + 3.6, 0, 3.5, true);

      // Walkable 19m Glass Skybridge connecting Tower A <-> Twin Tower B!
      const sbX = (tx + tx2) * 0.5;
      this._addBox(grp, 12.2, 0.32, 3.8, this.mats.glass, sbX, d2Y, tz);
      this._addBox(grp, 12.2, 0.10, 0.14, this.mats.ledCyan, sbX, d2Y - 0.18, tz - 1.85);
      this._addBox(grp, 12.2, 0.10, 0.14, this.mats.ledCyan, sbX, d2Y - 0.18, tz + 1.85);
      this._addBox(grp, 12.0, 1.05, 0.12, this.mats.glass, sbX, d2Y + 0.68, tz - 1.85);
      this._addBox(grp, 12.0, 1.05, 0.12, this.mats.glass, sbX, d2Y + 0.68, tz + 1.85);
      this._addIslandCollider(tx + 4.2, tx2 - 3.8, tz - 2.0, tz - 1.7, d2Y, d2Y + 2.0, false);
      this._addIslandCollider(tx + 4.2, tx2 - 3.8, tz + 1.7, tz + 2.0, d2Y, d2Y + 2.0, false);
      this.islandFloorZones.push({ kind: "flat", minX: tx + 4.0, maxX: tx2 - 3.8, minZ: tz - 2.0, maxZ: tz + 2.0, y: d2Y + 0.16 });

      // Express Glass Elevator Shaft on West Side of Tower A (instant warp to 10m, 19m, or 28m Apex!)
      this._addBox(grp, 1.8, d3Y + 2.4, 2.2, this.mats.glass, tx - 5.1, (d3Y + 2.4) * 0.5, tz);
      this._addBox(grp, 0.18, d3Y + 2.4, 0.18, this.mats.chrome, tx - 5.9, (d3Y + 2.4) * 0.5, tz - 1.0);
      this._addBox(grp, 0.18, d3Y + 2.4, 0.18, this.mats.chrome, tx - 5.9, (d3Y + 2.4) * 0.5, tz + 1.0);
      // Ground Elevator Controls (Direct 28m Apex Express + 10m/19m Deck Lift)
      this.islandInteractables.push({
        type: "climb_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + d3Y + 0.25, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 5.8, y: this.baseH + 1.2, z: this.cfg.z + tz - 1.8, radius: 3.0,
        getLabel: () => `🚀 [F] Express Glass Lift → 28m APEX Sky-Deck (Tsunami, Tornado & Zipline!)`
      });
      this.islandInteractables.push({
        type: "climb_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + d2Y + 0.25, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 5.8, y: this.baseH + 1.2, z: this.cfg.z + tz + 1.8, radius: 3.0,
        getLabel: () => `🪜 [F] Glass Lift → 19m Twin-Tower Skybridge Deck`
      });
      // Deck-to-Deck Elevator Controls on 10m, 19m, and 28m!
      this.islandInteractables.push({
        type: "climb_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + d2Y + 0.25, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 3.4, y: this.baseH + d1Y + 0.8, z: this.cfg.z + tz - 1.5, radius: 2.6,
        getLabel: () => `⬆️ [F] Elevator Up → 19m Thrill Deck & Skybridge`
      });
      this.islandInteractables.push({
        type: "descend_slide_tower",
        destX: this.cfg.x + tx - 6.6, destY: this.baseH + 0.3, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 3.4, y: this.baseH + d1Y + 0.8, z: this.cfg.z + tz + 1.5, radius: 2.6,
        getLabel: () => `⬇️ [F] Elevator Down → Water Park Ground`
      });
      this.islandInteractables.push({
        type: "climb_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + d3Y + 0.25, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 3.4, y: this.baseH + d2Y + 0.8, z: this.cfg.z + tz - 1.5, radius: 2.6,
        getLabel: () => `🚀 [F] Elevator Up → 28m APEX Sky-Deck`
      });
      this.islandInteractables.push({
        type: "descend_slide_tower",
        destX: this.cfg.x + tx, destY: this.baseH + d1Y + 0.25, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 3.4, y: this.baseH + d2Y + 0.8, z: this.cfg.z + tz + 1.5, radius: 2.6,
        getLabel: () => `⬇️ [F] Elevator Down → 10m Family Deck`
      });
      this.islandInteractables.push({
        type: "descend_slide_tower",
        destX: this.cfg.x + tx - 6.6, destY: this.baseH + 0.3, destZ: this.cfg.z + tz,
        x: this.cfg.x + tx - 3.4, y: this.baseH + d3Y + 0.8, z: this.cfg.z + tz, radius: 2.8,
        getLabel: () => `⬇️ [F] Express Lift Down → Ground`
      });

      // Expanded Splashdown Wave Pool at the Bottom of the Slides (cx: 174, cz: +4, 28m x 16m)
      const spX = 174, spZ = 4;
      this._addBox(grp, 28, 0.20, 16, this.mats.poolTile, spX, 0.12, spZ);
      this._addBox(grp, 28.5, 0.06, 16.5, this.mats.ledCyan, spX, 0.24, spZ);
      const spWater = new THREE.Mesh(new THREE.PlaneGeometry(27.6, 15.6), this.mats.poolWater);
      spWater.rotation.x = -Math.PI * 0.5;
      spWater.position.set(spX, 0.28, spZ);
      grp.add(spWater);

      // Helper to build a smooth 3D tube slide + glowing neon speed hoops!
      const buildSlideChute = (pts, mat, rad = 0.85, hoopMat = this.mats.ledCyan) => {
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i], b = pts[i + 1];
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
          const len = Math.hypot(dx, dy, dz);
          if (len < 0.05) continue;
          const dirV = new THREE.Vector3(dx, dy, dz).normalize();
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len + 0.28, 10, 1, true), mat);
          seg.position.set((a.x + b.x) * 0.5, (a.y + b.y) * 0.5, (a.z + b.z) * 0.5);
          seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirV);
          grp.add(seg);
          // Neon speed-ring every 4 segments
          if (hoopMat && i > 0 && i % 4 === 0) {
            const hoop = new THREE.Mesh(new THREE.TorusGeometry(rad + 0.14, 0.07, 6, 12), hoopMat);
            hoop.position.set(a.x, a.y, a.z);
            hoop.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dirV);
            grp.add(hoop);
          }
        }
      };

      // SLIDE 1 (28m APEX): TSUNAMI SKY-DROP (near-vertical 28m freefall turbo plunge!)
      const tsunamiPts = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const y = d3Y * Math.pow(1 - t, 1.85) + 0.55;
        tsunamiPts.push({ x: tx + 2.2 + t * 5.2, y, z: tz + 3.8 + t * 26.0 });
      }
      buildSlideChute(tsunamiPts, this.resortMats.slideOrange, 0.82, this.resortMats.slideYellow);
      this.islandInteractables.push({
        type: "water_slide", slideName: "28m Tsunami Sky-Drop", pts: tsunamiPts, dur: 2.6, splashCount: 34,
        x: this.cfg.x + tx + 2.2, y: this.baseH + d3Y + 0.8, z: this.cfg.z + tz + 3.6, radius: 3.0,
        getLabel: () => `🌊 [F] DROP 28m Tsunami Sky-Drop Freefall!`
      });

      // SLIDE 2 (28m APEX): NEON TORNADO FUNNEL (drops into giant glowing tilted vortex bowl, spins 2 loops, flushes out!)
      const funnelCx = tx - 7.5, funnelCy = 12.0, funnelCz = tz + 14.5;
      // Giant translucent glowing Tornado Funnel Cone visual!
      const funnelOuter = new THREE.Mesh(new THREE.ConeGeometry(5.6, 10.5, 16, 1, true), this.resortMats.slidePink);
      funnelOuter.position.set(funnelCx, funnelCy, funnelCz);
      funnelOuter.rotation.x = Math.PI * 0.42;
      funnelOuter.rotation.z = -0.25;
      grp.add(funnelOuter);
      const funnelLip = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.24, 8, 20), this.mats.ledCyan);
      funnelLip.position.set(funnelCx - 1.1, funnelCy + 1.2, funnelCz - 4.9);
      funnelLip.rotation.y = 0.25;
      grp.add(funnelLip);
      // Support A-frame under Tornado Funnel
      this._addBox(grp, 0.45, funnelCy - 1.5, 0.45, this.mats.darkMetal, funnelCx - 3.0, (funnelCy - 1.5) * 0.5, funnelCz);
      this._addBox(grp, 0.45, funnelCy - 1.5, 0.45, this.mats.darkMetal, funnelCx + 3.0, (funnelCy - 1.5) * 0.5, funnelCz);
      const tornadoPts = [];
      // Entry drop into funnel (0..8)
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        tornadoPts.push({
          x: tx - 2.2 + (funnelCx - (tx - 2.2)) * u,
          y: d3Y * (1 - u * 0.50) + 0.4,
          z: tz + 3.8 + (funnelCz - 4.5 - (tz + 3.8)) * u
        });
      }
      // 2 full vortex loops inside the giant Tornado Funnel (9..28)
      for (let i = 1; i <= 20; i++) {
        const u = i / 20;
        const ang = u * Math.PI * 4.0;
        const r = 4.2 * (1 - u * 0.65);
        tornadoPts.push({
          x: funnelCx + Math.cos(ang) * r,
          y: funnelCy + 1.8 - u * 5.2 + Math.sin(ang) * 0.9,
          z: funnelCz - 3.0 + u * 7.5 + Math.sin(ang) * r * 0.45
        });
      }
      // Exit chute splashdown into pool (29..36)
      const tLast = tornadoPts[tornadoPts.length - 1];
      for (let i = 1; i <= 8; i++) {
        const u = i / 8;
        tornadoPts.push({
          x: tLast.x + (165 - tLast.x) * u,
          y: tLast.y * (1 - u) + 0.55 * u,
          z: tLast.z + (3.5 - tLast.z) * u
        });
      }
      buildSlideChute(tornadoPts.slice(0, 9), this.resortMats.slideBlue, 0.85, this.mats.ledCyan);
      buildSlideChute(tornadoPts.slice(27), this.resortMats.slidePink, 0.85, this.mats.ledCyan);
      this.islandInteractables.push({
        type: "water_slide", slideName: "28m Neon Tornado Funnel", pts: tornadoPts, dur: 5.4, splashCount: 32,
        x: this.cfg.x + tx - 2.2, y: this.baseH + d3Y + 0.8, z: this.cfg.z + tz + 3.6, radius: 3.0,
        getLabel: () => `🌪️ [F] RIDE 28m Neon Tornado Funnel Vortex!`
      });

      // SLIDE 3 (19m TWIN TOWER B): HYPER-HELIX CORKSCREW (540-deg spiral weaving under skybridge!)
      const helixPts = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30;
        const ang = t * Math.PI * 3.0;
        const swirlR = 5.6 * Math.sin(t * Math.PI);
        helixPts.push({
          x: tx2 - 1.8 + Math.sin(ang) * swirlR - t * 6.5,
          y: d2Y * (1 - t) + 0.55,
          z: tz2 + 3.6 + t * 26.5 + Math.cos(ang) * swirlR * 0.42
        });
      }
      buildSlideChute(helixPts, this.resortMats.slideBlue, 0.84, this.mats.ledCyan);
      this.islandInteractables.push({
        type: "water_slide", slideName: "19m Twin-Tower Hyper-Helix", pts: helixPts, dur: 4.8, splashCount: 28,
        x: this.cfg.x + tx2 - 1.8, y: this.baseH + d2Y + 0.8, z: this.cfg.z + tz2 + 3.4, radius: 3.0,
        getLabel: () => `🌀 [F] RIDE 19m Twin-Tower Hyper-Helix!`
      });

      // SLIDE 4 (19m TWIN TOWER B): PINK MEGA WAVE RACER (triple-hump airtime coaster!)
      const pinkPts = [];
      for (let i = 0; i <= 22; i++) {
        const t = i / 22;
        const hump = Math.sin(t * Math.PI * 5) * 1.35 * (1 - t * 0.65);
        const y = Math.max(0.55, d2Y * (1 - t) + hump + 0.55);
        pinkPts.push({ x: tx2 + 1.8 - t * 3.5, y, z: tz2 + 3.6 + t * 26.0 });
      }
      buildSlideChute(pinkPts, this.resortMats.slidePink, 0.80, this.resortMats.slideYellow);
      this.islandInteractables.push({
        type: "water_slide", slideName: "19m Pink Mega Wave Racer", pts: pinkPts, dur: 3.4, splashCount: 28,
        x: this.cfg.x + tx2 + 1.8, y: this.baseH + d2Y + 0.8, z: this.cfg.z + tz2 + 3.4, radius: 3.0,
        getLabel: () => `🎢 [F] RIDE 19m Pink Mega Wave Racer!`
      });

      // SLIDE 5 (10m FAMILY DECK, TOWER A): RAINBOW TWISTER → dumps straight into the Lazy River!
      const familyPts = [];
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const curveX = Math.sin(t * Math.PI * 2.0) * 4.0;
        familyPts.push({
          x: tx + curveX + t * 5.0,
          y: d1Y * (1 - t) + 0.55,
          z: tz + 3.8 + t * 48.0
        });
      }
      buildSlideChute(familyPts, this.resortMats.slideYellow, 0.82, this.resortMats.slidePink);
      this.islandInteractables.push({
        type: "water_slide", slideName: "10m Rainbow Lazy-River Twister", pts: familyPts, dur: 4.2, splashCount: 24,
        x: this.cfg.x + tx, y: this.baseH + d1Y + 0.8, z: this.cfg.z + tz + 3.6, radius: 3.0,
        getLabel: () => `🌈 [F] RIDE 10m Rainbow Twister into Lazy River!`
      });

      // 28m LAGOON SKY-ZIPLINE (Tower A Apex -> Floating Tiki Sandbar Island at lx 286, lz 0!)
      const zipStart = new THREE.Vector3(tx + 4.0, d3Y + 2.4, tz);
      const zipEnd = new THREE.Vector3(286, 2.2, 0);
      const zipDir = zipEnd.clone().sub(zipStart);
      const zipLen = zipDir.length();
      const zipCable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, zipLen, 6), this.mats.chrome);
      zipCable.position.copy(zipStart).add(zipEnd).multiplyScalar(0.5);
      zipCable.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), zipDir.clone().normalize());
      grp.add(zipCable);
      const zipPts = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const sag = Math.sin(u * Math.PI) * 2.8;
        zipPts.push({
          x: zipStart.x + (zipEnd.x - zipStart.x) * u,
          y: (zipStart.y - 1.5) + ((zipEnd.y - 0.6) - (zipStart.y - 1.5)) * u - sag,
          z: zipStart.z + (zipEnd.z - zipStart.z) * u
        });
      }
      this.islandInteractables.push({
        type: "water_slide", slideName: "28m Lagoon Sky-Zipline", pts: zipPts, dur: 4.6, isZipline: true, splashCount: 14,
        x: this.cfg.x + tx + 3.6, y: this.baseH + d3Y + 0.9, z: this.cfg.z + tz, radius: 3.0,
        getLabel: () => `🪂 [F] RIDE 28m Sky-Zipline Across Lagoon to Tiki Island!`
      });

      // RAINBOW WATER ARCH MISTERS along the poolside promenade (lx 162, 174, 186, lz +13.5)!
      this.misterArches = [];
      const archCols = [this.resortMats.slidePink, this.mats.ledCyan, this.resortMats.slideYellow];
      for (let ai = 0; ai < 3; ai++) {
        const ax = 162 + ai * 12, az = 13.5;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.16, 8, 16, Math.PI), archCols[ai]);
        arch.position.set(ax, 0.25, az);
        grp.add(arch);
        this.misterArches.push({ lx: ax, lz: az });
      }

      // MEGA AQUA-TRAMPOLINE BOUNCE PAD (launches you flying into the Splashdown Pool!)
      const trX = 156, trZ = 4;
      const trBase = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.55, 16), this.resortMats.slideBlue);
      trBase.position.set(trX, 0.42, trZ);
      grp.add(trBase);
      const trTop = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 16), this.resortMats.slideYellow);
      trTop.position.set(trX, 0.72, trZ);
      grp.add(trTop);
      this.islandInteractables.push({
        type: "water_bounce",
        x: this.cfg.x + trX, y: this.baseH + 0.9, z: this.cfg.z + trZ, radius: 3.4,
        getLabel: () => `🤸 [F] BOUNCE on Mega Aqua-Trampoline into Splashdown Pool!`
      });

      // INTERACTIVE WATER CANNON TURRET on Splashdown Pool Deck!
      const wcX = 191, wcZ = 11;
      this._addBox(grp, 0.9, 1.1, 0.9, this.resortMats.slideOrange, wcX, 0.65, wcZ);
      const wcBar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.6, 8), this.mats.chrome);
      wcBar.position.set(wcX - 0.5, 1.35, wcZ - 0.4);
      wcBar.rotation.z = 1.1; wcBar.rotation.y = 0.5;
      grp.add(wcBar);
      this.islandInteractables.push({
        type: "water_cannon",
        x: this.cfg.x + wcX, y: this.baseH + 1.1, z: this.cfg.z + wcZ, radius: 3.2,
        getLabel: () => `💦 [F] Fire Aqua-Kamenka Water Cannon Across Pool!`
      });

      // Poolside Resort Sun Loungers & Colorful Umbrellas along the Water Park Deck!
      const wpUmMats = [this.resortMats.slidePink, this.resortMats.slideYellow, this.resortMats.slideOrange];
      for (let li = 0; li < 3; li++) {
        const lxW = 164 + li * 8, lzW = -12;
        this._addBox(grp, 0.9, 0.28, 2.1, this.mats.cedarSiding, lxW, 0.34, lzW);
        this._addBox(grp, 0.82, 0.12, 1.95, this.mats.sofaCream, lxW, 0.50, lzW);
        const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), this.mats.chrome);
        uPole.position.set(lxW + 1.2, 1.35, lzW);
        grp.add(uPole);
        const uTop = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.52, 8), wpUmMats[li % 3]);
        uTop.position.set(lxW + 1.2, 2.6, lzW);
        grp.add(uTop);
        this.islandInteractables.push({
          type: "seat", label: "Water Park Sun Lounger",
          x: this.cfg.x + lxW, y: this.baseH + 0.58, z: this.cfg.z + lzW, yaw: 0, radius: 2.2,
          getLabel: () => `🏖️ [F] Relax on Water Park Sun Lounger`
        });
      }

      // ── B. 3-TIER OLYMPIC DIVING TOWER (5m / 10m / 16m Boards!) (cx: 204, cz: -14) ──
      const dx = 204, dz = -14;
      this._addBox(grp, 2.0, 16.4, 2.0, this.resortMats.archWhite, dx, 8.2, dz);
      this._addBox(grp, 0.14, 16.2, 0.14, this.mats.ledCyan, dx - 1.05, 8.1, dz);
      this._addBox(grp, 0.14, 16.2, 0.14, this.mats.ledCyan, dx + 1.05, 8.1, dz);
      this._addIslandCollider(dx - 1.1, dx + 1.1, dz - 1.1, dz + 1.1, 0, 16, true);
      for (const bh of [5.0, 10.0, 16.0]) {
        this._addBox(grp, 1.6, 0.20, 5.0, this.mats.windowFrame, dx, bh, dz + 2.8);
        this._addBox(grp, 1.66, 0.08, 0.22, bh === 16.0 ? this.resortMats.slidePink : this.mats.ledCyan, dx, bh + 0.11, dz + 5.25);
      }
      // Deep Dive Pool right beneath boards
      this._addBox(grp, 14, 0.20, 16, this.mats.poolTile, dx, 0.12, dz + 10);
      const diveWater = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 15.6), this.mats.poolWater);
      diveWater.rotation.x = -Math.PI * 0.5;
      diveWater.position.set(dx, 0.28, dz + 10);
      grp.add(diveWater);
      // [F] Launch 16m Olympic Cannonball Dive!
      this.islandInteractables.push({
        type: "high_dive", diveHeight: 16,
        startX: this.cfg.x + dx, startY: this.baseH + 16.3, startZ: this.cfg.z + dz + 5.2,
        endX: this.cfg.x + dx, endY: this.baseH + 0.35, endZ: this.cfg.z + dz + 12.0,
        x: this.cfg.x + dx, y: this.baseH + 1.2, z: this.cfg.z + dz - 1.8, radius: 3.6,
        getLabel: () => `🤸 [F] Climb 16m Olympic High-Dive & Mega Cannonball!`
      });

      // ── C. CIRCULAR LAZY RIVER LOOP + RIDEABLE DONUT TUBE! (cx: 184, cz: +28) ──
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
      const lrCenter = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 9.8, 0.36, 20), this.mats.grassPad);
      lrCenter.position.set(lrx, 0.18, lrz);
      grp.add(lrCenter);
      this._addStylizedTree(grp, lrx, 0.34, lrz, 1.4, false);
      this._addStylizedTree(grp, lrx - 3.2, 0.34, lrz + 2.4, 0.95, true);

      // 4 Floating Inflatable Donut Rings orbiting the Lazy River!
      const ringMats = [this.resortMats.slidePink, this.resortMats.slideYellow, this.resortMats.slideOrange, this.resortMats.slideBlue];
      for (let ri = 0; ri < 4; ri++) {
        const torus = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.28, 8, 16), ringMats[ri % 4]);
        torus.rotation.x = Math.PI * 0.5;
        const ang = (ri / 4) * Math.PI * 2;
        torus.position.set(lrx + Math.cos(ang) * 13.2, 0.38, lrz + Math.sin(ang) * 13.2);
        dynGrp.add(torus);
        this.lazyRiverRings.push({ mesh: torus, ang, r: 13.2 });
      }
      // [F] Ride a Lazy River Inflatable Donut!
      this.islandInteractables.push({
        type: "lazy_tube",
        x: this.cfg.x + lrx - 14.5, y: this.baseH + 0.6, z: this.cfg.z + lrz - 4.0, radius: 4.5,
        getLabel: () => `🍩 [F] Hop on Lazy River Donut Tube (Auto-Drift & Heal!)`
      });

      // ── D. UPGRADED GIANT TIPPING SPLASH BUCKET (cx: 154, cz: +24) ──
      const bx = 154, bz = 24;
      this._addBox(grp, 0.65, 9.2, 0.65, this.resortMats.slideYellow, bx, 4.6, bz - 1.8);
      this._addBox(grp, 7.4, 0.18, 7.4, this.mats.poolTile, bx, 0.24, bz);
      const bucketPivot = new THREE.Group();
      bucketPivot.position.set(bx, 8.8, bz);
      const bucketMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.20, 2.5, 12), this.resortMats.bucketRed);
      bucketMesh.position.set(0, 0.45, 0);
      bucketPivot.add(bucketMesh);
      dynGrp.add(bucketPivot);
      this.tippingBucketPivot = bucketPivot;

      // ── E. LIFEGUARD CHAIR & BOARDWALK GELATO KIOSK ──
      const lgx = 193, lgz = 4;
      this._addBox(grp, 1.3, 2.2, 1.3, this.mats.windowFrame, lgx, 1.1, lgz);
      this._addBox(grp, 1.1, 0.14, 1.1, this.resortMats.bucketRed, lgx, 2.25, lgz);
      this.islandInteractables.push({
        type: "seat", label: "Lifeguard Chair",
        x: this.cfg.x + lgx, y: this.baseH + 2.35, z: this.cfg.z + lgz, yaw: -Math.PI * 0.5, radius: 2.8,
        getLabel: () => `🛟 [F] Sit in Lifeguard Chair (RP Lookout)`
      });

      const kx = 153, kz = -4;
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

      // ── F. EAST WOODEN LAGOON PIER + FLOATING TIKI SANDBAR ISLAND + WIPEOUT OBSTACLE COURSE! ──
      const wY = -(this.cfg.lagoonWaterDrop || 2.2);
      this._addBox(grp, 48, 0.24, 6.8, this.resortMats.pierWood, 246, -0.45, 0);
      this.islandFloorZones.push({ kind: "flat", minX: 221, maxX: 271, minZ: -3.5, maxZ: 3.5, y: -0.32 });
      for (let px = 226; px <= 268; px += 7) {
        for (const pz of [-3.0, 3.0]) {
          const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 5.2, 7), this.mats.bedFrame);
          piling.position.set(px, -2.5, pz);
          grp.add(piling);
          if (px % 14 === 0) this._addBox(grp, 0.22, 0.26, 0.22, this.mats.ledWarm, px, 0.35, pz);
        }
      }

      // Arched Timber Footbridge from Pier Tip (270) to Floating Tiki Sandbar Island (280..298)!
      this._addBox(grp, 10.5, 0.24, 4.4, this.resortMats.pierWood, 275, -0.35, 0);
      this.islandFloorZones.push({ kind: "flat", minX: 270, maxX: 280.5, minZ: -2.4, maxZ: 2.4, y: -0.22 });

      // FLOATING TIKI SANDBAR ISLAND (cx: 289, cz: 0, Radius 10.5m, Zipline Landing + Loungers + Fireworks!)
      const tiX = 289, tiZ = 0;
      const tikiSand = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 12.2, 2.4, 18), this.mats.paverWarm);
      tikiSand.position.set(tiX, wY + 1.15, tiZ);
      grp.add(tikiSand);
      this.islandFloorZones.push({ kind: "flat", minX: tiX - 9.8, maxX: tiX + 9.8, minZ: tiZ - 9.8, maxZ: tiZ + 9.8, y: wY + 2.36 });
      this._addStylizedTree(grp, tiX + 4.5, wY + 2.35, tiZ - 4.2, 1.35, false);
      this._addStylizedTree(grp, tiX + 5.2, wY + 2.35, tiZ + 4.6, 1.15, false);
      // Zipline Landing Anchor Arch on Tiki Island
      this._addBox(grp, 0.32, 3.8, 0.32, this.mats.darkMetal, 286, wY + 4.2, -1.6);
      this._addBox(grp, 0.32, 3.8, 0.32, this.mats.darkMetal, 286, wY + 4.2, 1.6);
      this._addBox(grp, 0.36, 0.32, 3.6, this.mats.ledCyan, 286, wY + 6.0, 0);
      // 2 Tiki Island Beach Loungers
      for (const lzT of [-4.2, 4.2]) {
        this._addBox(grp, 2.0, 0.26, 0.9, this.mats.cedarSiding, tiX - 1.5, wY + 2.50, lzT);
        this._addBox(grp, 1.85, 0.12, 0.80, this.mats.sofaCream, tiX - 1.5, wY + 2.66, lzT);
        this.islandInteractables.push({
          type: "seat", label: "Tiki Sandbar Lounger",
          x: this.cfg.x + tiX - 1.5, y: this.baseH + wY + 2.74, z: this.cfg.z + lzT, yaw: -Math.PI * 0.5, radius: 2.2,
          getLabel: () => `🏝️ [F] Lounge on Floating Tiki Island`
        });
      }
      // Lagoon Fireworks Launch Box on Tiki Island!
      this._addBox(grp, 1.2, 0.85, 1.2, this.resortMats.bucketRed, tiX + 3.2, wY + 2.75, 0);
      this._addBox(grp, 0.9, 0.14, 0.9, this.mats.heliMark, tiX + 3.2, wY + 3.22, 0);
      this.islandInteractables.push({
        type: "launch_fireworks",
        x: this.cfg.x + tiX + 3.2, y: this.baseH + wY + 2.9, z: this.cfg.z, radius: 3.8,
        getLabel: () => `🎆 [F] Launch Lagoon Tiki Island Fireworks Show!`
      });

      // FLOATING "WIPEOUT" INFLATABLE OBSTACLE COURSE (North of Pier, lz: -16, lx: 244..282!)
      const woZ = -16, woY = wY + 0.38;
      // Access ramp from North side of Pier (lx 244, lz -3.4 -> -12.5)
      this._addBox(grp, 3.2, 0.24, 9.2, this.resortMats.slideYellow, 244, (woY - 0.45) * 0.5, -8.0);
      this.islandFloorZones.push({ kind: "flat", minX: 242.4, maxX: 245.6, minZ: -12.8, maxZ: -3.2, y: woY + 0.18 });
      // Start Floating Pontoon
      this._addBox(grp, 5.2, 0.50, 5.2, this.resortMats.slideBlue, 244, woY, woZ);
      this.islandFloorZones.push({ kind: "flat", minX: 241.3, maxX: 246.7, minZ: woZ - 2.7, maxZ: woZ + 2.7, y: woY + 0.26 });
      // 4 Giant Bouncy Red Wipeout Balls (jump across!)
      for (let bi = 0; bi < 4; bi++) {
        const bxW = 250.5 + bi * 4.4;
        const bzW = woZ + (bi % 2 === 0 ? -0.9 : 0.9);
        const ball = new THREE.Mesh(new THREE.SphereGeometry(1.45, 14, 12), this.resortMats.bucketRed);
        ball.position.set(bxW, woY + 0.45, bzW);
        grp.add(ball);
        this.islandFloorZones.push({ kind: "flat", minX: bxW - 1.35, maxX: bxW + 1.35, minZ: bzW - 1.35, maxZ: bzW + 1.35, y: woY + 1.75 });
      }
      // Yellow Inflatable Balance Beam (lx 267..275)
      this._addBox(grp, 8.0, 0.48, 1.35, this.resortMats.slideYellow, 271, woY + 0.20, woZ);
      this.islandFloorZones.push({ kind: "flat", minX: 266.8, maxX: 275.2, minZ: woZ - 0.85, maxZ: woZ + 0.85, y: woY + 0.46 });
      // Victory Finish Pontoon + Golden Wipeout Trophy Bell!
      this._addBox(grp, 5.6, 0.55, 5.6, this.resortMats.slidePink, 279, woY, woZ);
      this.islandFloorZones.push({ kind: "flat", minX: 276.0, maxX: 282.0, minZ: woZ - 2.9, maxZ: woZ + 2.9, y: woY + 0.28 });
      this._addBox(grp, 0.22, 2.8, 0.22, this.mats.goldTrim, 279, woY + 1.6, woZ);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), this.mats.goldTrim);
      bell.position.set(279, woY + 3.05, woZ);
      grp.add(bell);
      this.islandInteractables.push({
        type: "wipeout_bell",
        x: this.cfg.x + 279, y: this.baseH + woY + 1.1, z: this.cfg.z + woZ, radius: 3.4,
        getLabel: () => `🏆 [F] Ring Wipeout Victory Bell! (+$1,500 & Fireworks!)`
      });

      if (KK.mergeStaticGroup) {
        KK.mergeStaticGroup(grp, null, { castShadow: false, receiveShadow: true });
      }
      this.rootGroup.add(grp, dynGrp);
      this.waterParkGroup = grp;
    },

    // ========================================================================
    // 5. AMBIENT ISLAND LIFE — PADDLING LAGOON DUCKS & EVENING FIREFLIES
    // ========================================================================
    _buildAmbientLife() {
      const wY = -(this.cfg.lagoonWaterDrop || 2.2) + 0.14;
      const duckZones = [
        { cx: -115, cz: 146, rx: 16, rz: 10, spd: 0.28, ph: 0.0 },
        { cx: -102, cz: 148, rx: 14, rz: 9, spd: 0.24, ph: 2.1 },
        { cx: -20, cz: 148, rx: 18, rz: 11, spd: 0.22, ph: 4.0 },
        { cx: 65, cz: 146, rx: 16, rz: 10, spd: 0.26, ph: 1.3 },
        { cx: -50, cz: -146, rx: 18, rz: 10, spd: 0.25, ph: 3.2 },
        { cx: 80, cz: -144, rx: 16, rz: 10, spd: 0.23, ph: 5.1 }
      ];
      for (const dz of duckZones) {
        const dGrp = new THREE.Group();
        this._addBox(dGrp, 0.42, 0.24, 0.58, this.resortMats.duckWhite, 0, 0.12, 0);
        this._addBox(dGrp, 0.24, 0.24, 0.24, this.resortMats.duckWhite, 0, 0.30, -0.26);
        this._addBox(dGrp, 0.14, 0.08, 0.16, this.resortMats.duckBeak, 0, 0.28, -0.44);
        dGrp.position.set(dz.cx, wY, dz.cz);
        this.rootGroup.add(dGrp);
        this.lagoonDucks.push({ mesh: dGrp, cx: dz.cx, cz: dz.cz, rx: dz.rx, rz: dz.rz, spd: dz.spd, ang: dz.ph, baseY: wY });
      }

      // Soft Evening Fireflies (1 single THREE.Points draw call, shown at dusk/night!)
      const count = 56;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const fx = (Math.random() - 0.5) * 320;
        const fy = 1.2 + Math.random() * 4.5;
        const fz = (Math.random() - 0.5) * 200;
        positions[i * 3] = fx;
        positions[i * 3 + 1] = fy;
        positions[i * 3 + 2] = fz;
        this.fireflyBase.push({ x: fx, y: fy, z: fz, ph: Math.random() * Math.PI * 2 });
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({ color: 0xfef08a, size: 0.55, transparent: true, opacity: 0.85 });
      const pts = new THREE.Points(geo, mat);
      pts.visible = false;
      this.rootGroup.add(pts);
      this.fireflyPoints = pts;
    },

    applyCharityVisuals(totalDonated) {
      const d = totalDonated || 0;
      if (!this.charityVisuals) return;
      if (this.charityVisuals.tier1) this.charityVisuals.tier1.visible = d >= 100000;
      if (this.charityVisuals.tier2) this.charityVisuals.tier2.visible = d >= 500000;
      if (this.charityVisuals.tier3) this.charityVisuals.tier3.visible = d >= 1500000;
    },

    isVehicleInTownGarage(vehicle) {
      if (!vehicle || !vehicle.pos) return false;
      const lx = vehicle.pos.x - this.cfg.x;
      const lz = vehicle.pos.z - this.cfg.z;
      return lx >= 27.5 && lx <= 44.5 && lz >= 79.5 && lz <= 95.0;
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

      // 0. Solid Security Gate Arm Block when lowered (!this.gateOpen)
      if (!this.gateOpen && this.gateOpenFrac < 0.35) {
        if (lx > -211.0 - vRad && lx < -209.0 + vRad && lz > -6.6 - vRad && lz < 0.8 + vRad) {
          if (lx < -210.0) vehicle.pos.x = this.cfg.x - 211.0 - vRad;
          else vehicle.pos.x = this.cfg.x - 209.0 + vRad;
          if (vehicle.vel) { vehicle.vel.x *= -0.1; vehicle.vel.z *= 0.3; }
        }
      }

      // 0B. Smooth Circular Roundabout Center Islands (zero wonky square corners!)
      if (this.roundaboutCircles) {
        for (let i = 0; i < this.roundaboutCircles.length; i++) {
          const rc = this.roundaboutCircles[i];
          const dxC = lx - rc.lx, dzC = lz - rc.lz;
          const distC = Math.hypot(dxC, dzC);
          const minR = rc.r + vRad;
          if (distC < minR) {
            const nx = distC > 0.01 ? dxC / distC : 1;
            const nz = distC > 0.01 ? dzC / distC : 0;
            vehicle.pos.x = this.cfg.x + rc.lx + nx * minR;
            vehicle.pos.z = this.cfg.z + rc.lz + nz * minR;
            if (vehicle.vel) {
              const vn = vehicle.vel.x * nx + vehicle.vel.z * nz;
              if (vn < 0) {
                vehicle.vel.x -= nx * vn * 1.15;
                vehicle.vel.z -= nz * vn * 1.15;
              }
            }
          }
        }
      }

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
        if (Math.abs(vx - plot.gx) > 18 || Math.abs(vz - plot.gz) > 18) continue;
        const pl = this._worldToPlotLocal(plot, vx, vz);
        const hw = plot.variantId === "palace" ? 11.4
          : (plot.variantId === "mansion" ? 10.6
          : (plot.variantId === "estate" ? 9.2
          : (plot.variantId === "villa" ? 8.0
          : (plot.variantId === "cottage" ? 7.2
          : (plot.variantId === "townhouse" ? 6.8 : 5.2)))));
        const hd = plot.variantId === "palace" ? 6.8
          : (plot.variantId === "mansion" || plot.variantId === "estate" ? 6.4
          : (plot.variantId === "villa" ? 5.8 : (plot.variantId === "dacha" ? 4.2 : 5.2)));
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
      const now = performance.now() * 0.001;

      // Distance LOD for Café & Mini-Mart interiors
      if (this.plazaInteriorGroup) {
        const nearShops = Math.abs(focusGx - (this.cfg.x - 95)) < 110 && Math.abs(focusGz - (this.cfg.z + 88)) < 95;
        this.plazaInteriorGroup.visible = nearShops;
      }

      // Animate Mishka the Café Shiba's happy wagging tail!
      if (this.mishkaTailPivot) {
        if (this.mishkaWagBoost > 0) this.mishkaWagBoost = Math.max(0, this.mishkaWagBoost - dt);
        const wagFreq = this.mishkaWagBoost > 0 ? 18 : 5.5;
        const wagAmp = this.mishkaWagBoost > 0 ? 0.65 : 0.25;
        this.mishkaTailPivot.rotation.z = Math.sin(now * wagFreq) * wagAmp;
      }

      // Animate Golden Charity Monument Star
      if (this.charityVisuals && this.charityVisuals.tier3 && this.charityVisuals.tier3.visible && this.charityVisuals.star) {
        this.charityVisuals.star.rotation.y += dt * 0.85;
      }

      // Animate Paddling Lagoon Ducks when player is near the island
      const nearIsland = Math.abs(focusGx - this.cfg.x) < 380 && Math.abs(focusGz - this.cfg.z) < 260;
      if (nearIsland) {
        for (let i = 0; i < this.lagoonDucks.length; i++) {
          const d = this.lagoonDucks[i];
          d.ang += dt * d.spd;
          const nx = d.cx + Math.cos(d.ang) * d.rx;
          const nz = d.cz + Math.sin(d.ang) * d.rz;
          const vx = -Math.sin(d.ang) * d.rx;
          const vz = Math.cos(d.ang) * d.rz;
          d.mesh.position.set(nx, d.baseY + Math.sin(now * 3.2 + i) * 0.04, nz);
          d.mesh.rotation.y = Math.atan2(-vx, -vz);
        }
      }

      // Animate Evening Fireflies (visible at dusk / night only!)
      if (this.fireflyPoints) {
        const tod = (game && game.weather && typeof game.weather.timeOfDay === "number") ? game.weather.timeOfDay : 12;
        const isDuskOrNight = nearIsland && (tod < 6.4 || tod > 18.0);
        this.fireflyPoints.visible = isDuskOrNight;
        if (isDuskOrNight) {
          const posAttr = this.fireflyPoints.geometry.attributes.position;
          for (let i = 0; i < this.fireflyBase.length; i++) {
            const fb = this.fireflyBase[i];
            posAttr.setXYZ(
              i,
              fb.x + Math.sin(now * 0.7 + fb.ph) * 2.2,
              fb.y + Math.sin(now * 1.4 + fb.ph * 2) * 0.55,
              fb.z + Math.cos(now * 0.65 + fb.ph) * 2.2
            );
          }
          posAttr.needsUpdate = true;
        }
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

      // Animate Sweeping Volumetric Concert DJ Laser Beams & Bouncing 3D Beach Volleyball!
      if (this.beachPartyOn && this.beachLaserPivots && this.beachLaserPivots.length) {
        const now = performance.now() * 0.001;
        for (let i = 0; i < this.beachLaserPivots.length; i++) {
          const piv = this.beachLaserPivots[i];
          if (piv.userData.isSky) {
            piv.rotation.z = Math.sin(now * 1.15 + i * 2.1) * 0.52;
            piv.rotation.x = Math.PI + Math.cos(now * 0.85 + i * 1.4) * 0.30;
          } else {
            piv.rotation.z = Math.sin(now * (1.7 + i * 0.22) + i * 0.85) * 0.76;
            piv.rotation.x = -0.34 + Math.cos(now * 1.35 + i * 0.9) * 0.32;
          }
        }
      }
      if (this._vballArc && this.beachVolleyballMesh) {
        this._vballArc.t += dt * 1.15;
        if (this._vballArc.t >= 1.0) {
          this.beachVolleyballMesh.position.set(104 + this._vballArc.dir * 3.4, 0.55, 90);
          this._vballArc = null;
        } else {
          const u = this._vballArc.t;
          const xStart = 104 - this._vballArc.dir * 3.4;
          const xEnd = 104 + this._vballArc.dir * 3.4;
          this.beachVolleyballMesh.position.set(xStart + (xEnd - xStart) * u, 0.55 + Math.sin(u * Math.PI) * 4.2, 90 + Math.sin(u * Math.PI * 2) * 0.8);
        }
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
