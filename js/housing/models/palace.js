// ============================================================================
// js/housing/models/palace.js — Tier 7: Imperial Gen-Future Sky-Compound ($4.0M)
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.HouseModels = KK.HouseModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.HouseModels.register("palace", function build_palace(ctx) {
    const {
      plot, wallMat, roofMat, extGrp, intGrp, dynGrp, addCollider, y1, fH, nextPoster
    } = ctx;

    const hw = 10.6, hd = 7.0;
    const y2 = y1 + fH + 0.18;
    const yRoof = y2 + fH;

    // Ground Floor Marble Foundation & Flooring
    this._addBox(extGrp, hw * 2 + 0.5, 0.28, hd * 2 + 0.5, this.mats.marbleWhite, 0, 0.14, 0);
    this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.marbleWhite, 0, y1, 0);
    this._addBox(extGrp, 6.4, 0.07, 4.8, this.mats.tileFloor, -hw + 5.4, y1 + 0.01, -hd + 2.4);

    // Grand Marble Front Entry Terrace with Gold Trim
    this._addBox(extGrp, 11.2, 0.24, 3.0, this.mats.marbleWhite, 0, 0.12, hd + 1.5);
    this._addBox(extGrp, 10.8, 0.05, 0.08, this.mats.goldTrim, 0, 0.22, hd + 2.98);
    this._addPottedPlant(extGrp, -3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);
    this._addPottedPlant(extGrp, 3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);

    // Signature Facade: 4 Grand Marble Portico Columns with Gold Capitals
    for (const px of [-4.6, -2.5, 2.5, 4.6]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.36, fH * 2 + 0.2, 12), this.mats.marbleWhite);
      col.position.set(px, y1 + fH, hd + 2.65);
      extGrp.add(col);
      this._addBox(extGrp, 0.84, 0.20, 0.84, this.mats.goldTrim, px, y1 + 0.10, hd + 2.65);
      this._addBox(extGrp, 0.84, 0.20, 0.84, this.mats.goldTrim, px, y2 + fH - 0.06, hd + 2.65);
    }
    this._addBox(extGrp, 10.8, 0.34, 3.2, this.mats.marbleWhite, 0, y2 + fH + 0.16, hd + 1.6);
    this._addBox(extGrp, 11.0, 0.14, 0.18, this.mats.goldTrim, 0, y2 + fH + 0.36, hd + 3.15);

    // Attached 2-Car Gold-Trimmed Glass Showroom Garage
    const srX = hw + 3.6, srW = 7.0, srD = 9.2;
    this._addBox(extGrp, srW, 0.20, srD, this.mats.darkMetal, srX, 0.10, 0.8);
    this._addBox(extGrp, srW - 0.4, 0.05, srD - 0.4, this.mats.goldTrim, srX, 0.21, 0.8);
    this._addBox(extGrp, srW - 0.7, 0.06, srD - 0.7, this.mats.marbleWhite, srX, 0.22, 0.8);
    this._addBox(extGrp, srW + 0.6, 0.28, srD + 0.6, roofMat, srX, y1 + fH + 0.14, 0.8);
    this._addBox(extGrp, srW, 0.06, 0.10, this.mats.goldTrim, srX, y1 + fH - 0.02, 0.8 + srD * 0.5);
    this._addBox(extGrp, 0.10, fH, srD, this.mats.glass, hw + srW, y1 + fH * 0.5, 0.8);
    this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 + srD * 0.5);
    this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 - srD * 0.5);
    this._addSolidWall(extGrp, wallMat, hw, 0.8 - srD * 0.5, hw + srW, 0.8 - srD * 0.5, y1, fH, addCollider);
    addCollider(hw + srW, 0.8 - srD * 0.5, hw + srW, 0.8 + srD * 0.5, y1, y1 + fH);
    plot.floorZones.push({ kind: "flat", minX: hw, maxX: hw + srW, minZ: 0.8 - srD * 0.5, maxZ: 0.8 + srD * 0.5, y: 0.26 });

    // 2nd Floor Marble Deck & Stairwell Safety Railing
    const stX = -hw + 1.45;
    this._addBox(extGrp, (hw * 2) - 2.6, 0.22, hd * 2 - 0.1, this.mats.marbleWhite, 1.3, y2 - 0.09, 0);
    this._addBox(extGrp, 2.6, 0.22, hd - 2.3, this.mats.marbleWhite, stX, y2 - 0.09, -hd + (hd - 2.3) * 0.5);
    this._addBox(extGrp, 2.6, 0.22, hd - 2.3, this.mats.marbleWhite, stX, y2 - 0.09, hd - (hd - 2.3) * 0.5);

    const stRailX = -hw + 2.62;
    this._addBox(extGrp, 0.06, 0.96, 4.4, this.mats.glass, stRailX, y2 + 0.48, 0);
    this._addBox(extGrp, 0.10, 0.07, 4.48, this.mats.chrome, stRailX, y2 + 0.98, 0);
    this._addBox(extGrp, 2.5, 0.96, 0.06, this.mats.glass, stX, y2 + 0.48, 2.22);
    this._addBox(extGrp, 2.55, 0.07, 0.10, this.mats.chrome, stX, y2 + 0.98, 2.22);
    addCollider(stRailX, -2.2, stRailX, 2.2, y2, y2 + 1.4);
    addCollider(-hw, 2.22, stRailX, 2.22, y2, y2 + 1.4);

    // Collidable Front & Rear Over-the-Pool Gold-Trimmed Sky-Terraces
    this._addBalcony(plot, extGrp, 0, hd + 1.2, 10.6, 2.4, y2, true, addCollider, "north", this.mats.goldTrim);
    this._addBalcony(plot, extGrp, 0, -hd - 1.3, 9.6, 2.6, y2, true, addCollider, "south", this.mats.goldTrim);

    // EV Charger Bollard
    this._addBox(extGrp, 0.32, 1.35, 0.24, this.mats.darkMetal, hw + 7.6, 0.68, hd + 1.6);
    this._addBox(extGrp, 0.18, 0.45, 0.26, this.mats.ledCyan, hw + 7.6, 0.95, hd + 1.6);

    // Walkable Floor Zones & Staircase
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });
    plot.floorZones.push({ kind: "flat", minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, y: y2 });
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: -hd, maxZ: -2.0, y: y2 });
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: 2.0, maxZ: hd, y: y2 });
    this._addStaircase(plot, extGrp, stX, y1, y2, 2.0, -2.0, 1.75, true, addCollider);

    // Ground Floor Walls
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.6, 2.35, "Main Entrance Door", addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 2.4, 2.38, "Pool Patio Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);

    // 2nd Floor Walls
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y2, fH, 1.75, 2.32, "Front Balcony Door", addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 1.75, 2.32, "Pool Sky-Terrace Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);

    // Imperial 3rd-Story Glass Sky-Pavilion Crown + Rooftop Helipad & Glass Lift
    this._addBox(extGrp, hw * 2 + 2.2, 0.36, hd * 2 + 2.2, roofMat, 0, yRoof + 0.18, 0);
    this._addBox(extGrp, hw * 2 + 2.0, 0.08, hd * 2 + 2.0, this.mats.cedarSiding, 0, yRoof - 0.02, 0);
    this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, this.mats.goldTrim, 0, yRoof - 0.05, hd + 0.92);
    this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, this.mats.goldTrim, 0, yRoof - 0.05, -hd - 0.92);
    this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, this.mats.goldTrim, -hw - 0.92, yRoof - 0.05, 0);
    this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, this.mats.goldTrim, hw + 0.92, yRoof - 0.05, 0);
    this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, hd + 1.0);
    this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, -hd - 1.0);

    this._addBox(extGrp, 12.0, 2.2, 9.8, this.mats.glass, 0, yRoof + 1.45, 0);
    this._addBox(extGrp, 12.6, 0.34, 10.4, this.mats.marbleWhite, 0, yRoof + 2.65, 0);
    this._addBox(extGrp, 12.8, 0.12, 10.6, this.mats.goldTrim, 0, yRoof + 2.86, 0);

    const hy = yRoof + 2.95;
    const padW = 13.0, padD = 11.4;
    this._addBox(extGrp, padW, 0.16, padD, this.mats.heliPad, 0, hy, 0);
    this._addBox(extGrp, 0.60, 0.18, 4.6, this.mats.heliMark, -1.8, hy + 0.02, 0);
    this._addBox(extGrp, 0.60, 0.18, 4.6, this.mats.heliMark, 1.8, hy + 0.02, 0);
    this._addBox(extGrp, 3.8, 0.18, 0.60, this.mats.heliMark, 0, hy + 0.02, 0);
    for (const cx of [-6.0, 6.0]) {
      for (const cz of [-5.2, 5.2]) {
        this._addBox(extGrp, 0.38, 0.22, 0.38, this.mats.goldTrim, cx, hy + 0.10, cz);
      }
    }
    this._addBox(extGrp, padW, 0.45, 0.10, this.mats.glass, 0, hy + 0.30, -padD * 0.5);
    this._addBox(extGrp, 0.10, 0.45, padD, this.mats.glass, -padW * 0.5, hy + 0.30, 0);
    this._addBox(extGrp, 0.10, 0.45, padD, this.mats.glass, padW * 0.5, hy + 0.30, 0);
    plot.floorZones.push({ kind: "flat", minX: -padW * 0.52, maxX: padW * 0.52, minZ: -padD * 0.52, maxZ: padD * 0.52, y: hy + 0.09 });
    plot.helipad = { hy: this.baseH + hy + 0.09, hw: padW * 0.56, hd: padD * 0.56 };

    const lift2X = -2.2, lift2Z = 2.6;
    this._addBox(extGrp, 1.3, 0.08, 1.3, this.mats.ledCyan, lift2X, y2 + 0.04, lift2Z);
    const liftTopX = -5.4, liftTopZ = 4.4;
    this._addBox(extGrp, 1.3, 0.08, 1.3, this.mats.ledCyan, liftTopX, hy + 0.11, liftTopZ);
    const wUp = this._plotLocalToWorld(plot, lift2X, y2 + 0.8, lift2Z);
    const wUpDest = this._plotLocalToWorld(plot, liftTopX, hy + 0.16, liftTopZ);
    const wDn = this._plotLocalToWorld(plot, liftTopX, hy + 0.8, liftTopZ);
    const wDnDest = this._plotLocalToWorld(plot, lift2X, y2 + 0.12, lift2Z);
    plot.interactables.push({
      type: "helipad_lift", plot, dir: "up",
      destX: wUpDest.x, destY: wUpDest.y, destZ: wUpDest.z,
      x: wUp.x, y: wUp.y, z: wUp.z, radius: 2.5,
      getLabel: () => `🚁 [F] Take Rooftop Glass Lift UP to Helipad`
    });
    plot.interactables.push({
      type: "helipad_lift", plot, dir: "down",
      destX: wDnDest.x, destY: wDnDest.y, destZ: wDnDest.z,
      x: wDn.x, y: wDn.y, z: wDn.z, radius: 2.8,
      getLabel: () => `⬇️ [F] Take Glass Lift DOWN to 2nd Floor`
    });

    plot.floorZones.push({ kind: "flat", minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, y: yRoof + 0.34 });
    plot.wallBoxes.push({ minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, minY: yRoof - 0.05, maxY: yRoof + 0.38 });
    plot.wallBoxes.push({ minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, minY: y2 - 0.25, maxY: y2 + 0.05 });

    // Ground Floor Imperial Hall, Chef's Kitchen, Ground Guest Suite & Imperial Suite 5
    this._addBox(intGrp, 5.2, 0.04, 3.6, this.mats.rugCool, 1.2, y1 + 0.03, 1.6);
    this._addCouch(plot, intGrp, 1.2, y1, 2.8, Math.PI, "Imperial Lounge Sofa", true);
    this._addFloorLamp(intGrp, 3.2, y1, 3.0);
    this._addPottedPlant(intGrp, -1.2, y1, 2.8, 1.0, this.mats.windowFrame);
    this._addTvStand(plot, intGrp, dynGrp, 1.2, y1, -0.4, 0);
    this._addKitchenSet(plot, intGrp, -hw + 5.6, y1, -hd + 0.65, 0, "Chef's Kitchen", true);
    this._addRoomCeilingLamp(plot, dynGrp, "living", "Main Hall", 1.2, y1 + fH, 1.2, -1.2, hd - 0.16, y1);

    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, -hd, hw - 4.4, 1.0, y1, fH, 1.2, 2.2, "Downstairs Suite Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, hw - 4.4, 1.0, hw, 1.0, y1, fH, addCollider);
    this._addBed(plot, intGrp, hw - 2.1, y1, -hd + 2.4, 0, "Ground Guest Suite", this.mats.bedBlanketC);
    this._addPoster(intGrp, hw - 2.2, y1 + 1.75, 0.87, Math.PI, nextPoster());
    this._addWallMirror(intGrp, hw - 2.2, y1 + 1.65, 1.13, 0, 0.95, 1.38);
    this._addRoomCeilingLamp(plot, dynGrp, "bed3", "Ground Suite", hw - 2.2, y1 + fH, -1.8, hw - 4.2, 0.7, y1);

    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, 1.0, hw - 4.4, hd, y1, fH, 1.2, 2.2, "Imperial Suite 5 Door", addCollider);
    this._addBed(plot, intGrp, hw - 2.1, y1, hd - 2.4, Math.PI, "Imperial Suite 5", this.mats.bedBlanketA);

    // Upstairs Suites (Master, Bed 2 & Bed 4)
    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.6, -hd, 1.6, -1.1, y2, fH, 1.25, 2.2, "Master Suite Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, 1.6, -1.1, hw, -1.1, y2, fH, addCollider);
    this._addBed(plot, intGrp, hw - 2.2, y2, -hd + 2.1, 0, "Upstairs Master Suite", this.mats.bedBlanketA);
    this._addWallMirror(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.65, -1.23, Math.PI, 0.98, 1.40);
    this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, -0.97, 0, nextPoster());
    this._addPottedPlant(intGrp, hw - 1.0, y2, -hd + 0.9, 0.85, this.mats.windowFrame);
    this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Suite", hw - 2.4, y2 + fH, (-hd - 1.1) * 0.5, 1.9, -1.4, y2);

    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.6, 1.1, 1.6, hd, y2, fH, 1.25, 2.2, "Bedroom 2 Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, 1.6, 1.1, hw, 1.1, y2, fH, addCollider);
    this._addBed(plot, intGrp, hw - 2.2, y2, hd - 2.1, Math.PI, "Upstairs Bedroom 2", this.mats.bedBlanketB);
    this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, 1.23, 0, nextPoster());
    this._addPoster(intGrp, 1.6 + (hw - 1.6) * 0.5, y2 + 1.75, 0.97, Math.PI, nextPoster());
    this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Bedroom 2", hw - 2.4, y2 + fH, (1.1 + hd) * 0.5, 1.9, 1.4, y2);

    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, -4.1, -1.1, -1.1, -1.1, y2, fH, 1.2, 2.2, "Bedroom 4 Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, -4.1, -hd, -4.1, -1.1, y2, fH, addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, -1.1, -hd, -1.1, -1.1, y2, fH, addCollider);
    this._addBed(plot, intGrp, -2.6, y2, -hd + 2.1, 0, "Upstairs Bedroom 4", this.mats.bedBlanketD);
    this._addPoster(intGrp, -1.23, y2 + 1.75, -hd + 2.6, -Math.PI * 0.5, nextPoster());
    this._addPoster(intGrp, -4.23, y2 + 1.75, -hd + 2.6, -Math.PI * 0.5, nextPoster());
    this._addRoomCeilingLamp(plot, dynGrp, "bed4", "Bedroom 4", -2.6, y2 + fH, (-hd - 1.1) * 0.5, -1.4, -1.4, y2);

    // Backyard Grand Pool, BBQ & DJ Stage
    this._addBackyardPool(plot, extGrp, 0, -hd - 6.8, 14.0, 7.0, true);
    this._addBackyardBbq(plot, extGrp, hw - 2.0, 0.06, -hd - 2.6);

    const djX = -hw + 2.2, djZ = -hd - 3.2;
    this._addBox(extGrp, 2.3, 1.15, 0.92, this.mats.darkMetal, djX, 0.58, djZ);
    this._addBox(extGrp, 2.1, 0.08, 0.08, this.mats.ledCyan, djX, 0.96, djZ - 0.47);
    this._addBox(extGrp, 1.9, 0.14, 0.6, this.mats.tvOn, djX, 1.20, djZ);
    const djW = this._plotLocalToWorld(plot, djX, 1.0, djZ);
    plot.interactables.push({
      type: "party_dj", plot, x: djW.x, y: djW.y, z: djW.z, radius: 3.0,
      getLabel: () => `🎉 [F] ${plot.partyOn ? "End House Party" : "HOST HOUSE PARTY! (Lights + Squad Buff)"}`
    });
  });
})();
