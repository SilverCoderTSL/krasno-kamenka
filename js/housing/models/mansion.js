// ============================================================================
// js/housing/models/mansion.js — Tier 6: Malibu Cliffside Dual-Wing Mansion ($2.4M)
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.HouseModels = KK.HouseModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.HouseModels.register("mansion", function build_mansion(ctx) {
    const {
      plot, wallMat, roofMat, extGrp, intGrp, dynGrp, addCollider, y1, fH, nextPoster
    } = ctx;

    const hw = 9.8, hd = 6.6;
    const y2 = y1 + fH + 0.18;
    const yRoof = y2 + fH;

    // Ground Floor Foundation & Hardwood Flooring
    this._addBox(extGrp, hw * 2 + 0.5, 0.28, hd * 2 + 0.5, this.mats.darkMetal, 0, 0.14, 0);
    this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
    this._addBox(extGrp, 6.4, 0.07, 4.8, this.mats.tileFloor, -hw + 5.4, y1 + 0.01, -hd + 2.4);

    // Front Entry Terrace
    this._addBox(extGrp, 8.6, 0.24, 3.0, this.mats.paverWarm, 0, 0.12, hd + 1.5);
    this._addBox(extGrp, 8.2, 0.05, 0.08, this.mats.ledWarm, 0, 0.22, hd + 2.98);
    this._addPottedPlant(extGrp, -3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);
    this._addPottedPlant(extGrp, 3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);

    // Signature Facade: 6.4m Double-Height Cedar Louvers + Glass Atrium Portal Frame
    for (let lv = 0; lv < 6; lv++) {
      this._addBox(extGrp, 0.16, fH * 2 + 0.3, 0.42, this.mats.cedarSiding, -hw + 0.5 + lv * 0.45, y1 + fH, hd + 0.28);
      this._addBox(extGrp, 0.16, fH * 2 + 0.3, 0.42, this.mats.cedarSiding, hw - 0.5 - lv * 0.45, y1 + fH, hd + 0.28);
    }
    this._addBox(extGrp, 0.32, fH * 2 + 0.4, 1.4, this.mats.darkMetal, -3.6, y1 + fH, hd + 0.55);
    this._addBox(extGrp, 0.32, fH * 2 + 0.4, 1.4, this.mats.darkMetal, 3.6, y1 + fH, hd + 0.55);
    this._addBox(extGrp, 7.6, 0.34, 1.5, this.mats.darkMetal, 0, y2 + fH + 0.20, hd + 0.55);

    // Attached 2-Car Illuminated Glass Showroom Garage
    const srX = hw + 3.6, srW = 7.0, srD = 9.2;
    this._addBox(extGrp, srW, 0.20, srD, this.mats.darkMetal, srX, 0.10, 0.8);
    this._addBox(extGrp, srW - 0.4, 0.05, srD - 0.4, this.mats.ledCyan, srX, 0.21, 0.8);
    this._addBox(extGrp, srW - 0.7, 0.06, srD - 0.7, this.mats.marbleWhite, srX, 0.22, 0.8);
    this._addBox(extGrp, srW + 0.6, 0.28, srD + 0.6, roofMat, srX, y1 + fH + 0.14, 0.8);
    this._addBox(extGrp, srW, 0.06, 0.10, this.mats.ledCyan, srX, y1 + fH - 0.02, 0.8 + srD * 0.5);
    this._addBox(extGrp, 0.10, fH, srD, this.mats.glass, hw + srW, y1 + fH * 0.5, 0.8);
    this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 + srD * 0.5);
    this._addBox(extGrp, 0.18, fH, 0.18, this.mats.darkMetal, hw + srW, y1 + fH * 0.5, 0.8 - srD * 0.5);
    this._addSolidWall(extGrp, wallMat, hw, 0.8 - srD * 0.5, hw + srW, 0.8 - srD * 0.5, y1, fH, addCollider);
    addCollider(hw + srW, 0.8 - srD * 0.5, hw + srW, 0.8 + srD * 0.5, y1, y1 + fH);
    plot.floorZones.push({ kind: "flat", minX: hw, maxX: hw + srW, minZ: 0.8 - srD * 0.5, maxZ: 0.8 + srD * 0.5, y: 0.26 });

    // 2nd Floor Deck & Stairwell Safety Railing
    const stX = -hw + 1.45;
    this._addBox(extGrp, (hw * 2) - 2.6, 0.22, hd * 2 - 0.1, this.mats.woodFloor, 1.3, y2 - 0.09, 0);
    this._addBox(extGrp, 2.6, 0.22, hd - 2.3, this.mats.woodFloor, stX, y2 - 0.09, -hd + (hd - 2.3) * 0.5);
    this._addBox(extGrp, 2.6, 0.22, hd - 2.3, this.mats.woodFloor, stX, y2 - 0.09, hd - (hd - 2.3) * 0.5);

    const stRailX = -hw + 2.62;
    this._addBox(extGrp, 0.06, 0.96, 4.4, this.mats.glass, stRailX, y2 + 0.48, 0);
    this._addBox(extGrp, 0.10, 0.07, 4.48, this.mats.chrome, stRailX, y2 + 0.98, 0);
    this._addBox(extGrp, 2.5, 0.96, 0.06, this.mats.glass, stX, y2 + 0.48, 2.22);
    this._addBox(extGrp, 2.55, 0.07, 0.10, this.mats.chrome, stX, y2 + 0.98, 2.22);
    addCollider(stRailX, -2.2, stRailX, 2.2, y2, y2 + 1.4);
    addCollider(-hw, 2.22, stRailX, 2.22, y2, y2 + 1.4);

    // Collidable Front & Rear Over-the-Pool Sky-Terraces
    this._addBalcony(plot, extGrp, 0, hd + 1.2, 9.6, 2.4, y2, true, addCollider, "north", this.mats.ledWarm);
    this._addBalcony(plot, extGrp, 0, -hd - 1.3, 9.6, 2.6, y2, true, addCollider, "south", this.mats.ledWarm);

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
    this._addPanoramicGlassWall(extGrp, -hw, -hd, -hw, hd, y1, fH, this.mats.darkMetal, addCollider);
    this._addPanoramicGlassWall(extGrp, hw, -hd, hw, hd, y1, fH, this.mats.darkMetal, addCollider);

    // 2nd Floor Walls
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y2, fH, 1.75, 2.32, "Front Balcony Door", addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 1.75, 2.32, "Pool Sky-Terrace Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);

    // Parapet Roof + Stepped Clerestory Skylight Wing + Solar Array
    this._addBox(extGrp, hw * 2 + 2.2, 0.36, hd * 2 + 2.2, roofMat, 0, yRoof + 0.18, 0);
    this._addBox(extGrp, hw * 2 + 2.0, 0.08, hd * 2 + 2.0, this.mats.cedarSiding, 0, yRoof - 0.02, 0);
    this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, this.mats.ledWarm, 0, yRoof - 0.05, hd + 0.92);
    this._addBox(extGrp, hw * 2 + 1.9, 0.06, 0.10, this.mats.ledWarm, 0, yRoof - 0.05, -hd - 0.92);
    this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, this.mats.ledWarm, -hw - 0.92, yRoof - 0.05, 0);
    this._addBox(extGrp, 0.10, 0.06, hd * 2 + 1.9, this.mats.ledWarm, hw + 0.92, yRoof - 0.05, 0);
    this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, hd + 1.0);
    this._addBox(extGrp, hw * 2 + 2.3, 0.24, 0.24, this.mats.darkMetal, 0, yRoof + 0.46, -hd - 1.0);

    this._addBox(extGrp, 7.2, 1.35, 5.4, this.mats.glass, -5.2, yRoof + 1.0, -0.4);
    this._addBox(extGrp, 7.6, 0.24, 5.8, roofMat, -5.2, yRoof + 1.75, -0.4);
    this._addBox(extGrp, 5.8, 0.12, 3.4, this.mats.solarPanel, 4.6, yRoof + 0.44, -0.4);
    plot.helipad = null;

    plot.floorZones.push({ kind: "flat", minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, y: yRoof + 0.34 });
    plot.wallBoxes.push({ minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 0.3, maxZ: hd + 0.3, minY: yRoof - 0.05, maxY: yRoof + 0.38 });
    plot.wallBoxes.push({ minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, minY: y2 - 0.25, maxY: y2 + 0.05 });

    // Ground Floor Living Hall, Chef's Kitchen & Ground Guest Suite
    this._addBox(intGrp, 5.2, 0.04, 3.6, this.mats.rugCool, 1.2, y1 + 0.03, 1.6);
    this._addCouch(plot, intGrp, 1.2, y1, 2.8, Math.PI, "Lounge Sofa", true);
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

    // Backyard Waterfall Infinity Pool, BBQ & DJ Booth
    this._addBackyardPool(plot, extGrp, 0, -hd - 6.8, 13.0, 6.4, true);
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
