// ============================================================================
// js/housing/models/cottage.js — Brick Family Cottage
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.HouseModels = KK.HouseModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_cottage(ctx) {
    const {
      plot, vid, vDef, wallMat, accentMat, roofMat, houseGrp, extGrp, intGrp, dynGrp, addCollider, y1, fH, nextPoster
    } = ctx;

    // ── TIER 2: SUBURBAN CRAFTSMAN SPLIT-LEVEL (Stone Chimney, Tapered Porch Columns, Asymmetric Gable & Carport!) ──
    const hw = 7.0, hd = 5.0;
    this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.stoneWall, 0, 0.14, 0);
    this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
    this._addBox(extGrp, 5.4, 0.07, 4.4, this.mats.tileFloor, -4.1, y1 + 0.01, -2.6);
    // Full-width Craftsman Front Wrap Porch with Tapered Stone-Base Columns!
    this._addBox(extGrp, 10.6, 0.24, 3.0, this.mats.paverWarm, -1.2, 0.12, hd + 1.5);
    this._addBox(extGrp, 10.8, 0.16, 3.2, roofMat, -1.2, y1 + fH - 0.10, hd + 1.5);
    for (const px of [-6.0, -2.0, 2.0, 3.8]) {
      this._addBox(extGrp, 0.56, 1.15, 0.56, this.mats.stoneWall, px, y1 + 0.58, hd + 2.75);
      this._addBox(extGrp, 0.24, fH - 1.25, 0.24, this.mats.windowFrame, px, y1 + 1.15 + (fH - 1.25) * 0.5, hd + 2.75);
    }
    // Tall Craftsman River-Stone Fireplace Chimney on the West Wall!
    this._addBox(extGrp, 1.6, 7.2, 1.8, this.mats.stoneWall, -hw - 0.65, 3.6, 0.6);
    this._addBox(extGrp, 1.85, 0.20, 2.05, this.mats.darkMetal, -hw - 0.65, 7.25, 0.6);
    this._addBox(extGrp, 0.20, 0.26, 0.20, this.mats.ledWarm, -1.2, y1 + 2.1, hd + 0.18);
    this._addBox(extGrp, 0.20, 0.26, 0.20, this.mats.ledWarm, 1.2, y1 + 2.1, hd + 0.18);
    this._addPottedPlant(extGrp, -4.0, 0.24, hd + 2.2, 1.05);
    this._addPottedPlant(extGrp, 2.8, 0.24, hd + 2.2, 1.05);
    // Side Carport with Craftsman timber beams & warm LED strip
    this._addBox(extGrp, 5.4, 0.18, 7.8, roofMat, hw + 2.8, y1 + fH - 0.1, 0.5);
    this._addBox(extGrp, 4.8, 0.05, 0.12, this.mats.ledWarm, hw + 2.8, y1 + fH - 0.20, 4.1);
    for (const cz of [-2.8, 3.8]) this._addBox(extGrp, 0.24, fH, 0.24, accentMat, hw + 5.2, y1 + fH * 0.5, cz);
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });

    // Exterior walls (large Craftsman front bay window + side windows)
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.4, 2.25, "Craftsman Front Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, 0, -hd, y1, fH, 3.2, 1.65, 0.65, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, 0, -hd, hw, -hd, y1, fH, 2.6, 1.50, 0.80, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.6, 1.50, 0.80, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.6, 1.50, 0.80, addCollider);

    // Interior partitions for 2 Bedrooms on East side + flat interior ceiling + flush mirror on solid z=0 wall!
    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, 0, 1.5, hd, y1, fH, 1.2, 2.2, "Bedroom 1 Door", addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 1.5, -hd, 1.5, 0, y1, fH, 1.2, 2.2, "Bedroom 2 Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, 1.5, 0, hw, 0, y1, fH, addCollider);
    this._addBox(extGrp, hw * 2 - 0.1, 0.14, hd * 2 - 0.1, this.mats.intCeiling, 0, y1 + fH + 0.04, 0);
    // Collidable + bulletproof main roof, front porch roof & carport roof for Tier 2!
    plot.floorZones.push({ kind: "flat", minX: -hw - 0.2, maxX: hw + 0.2, minZ: -hd - 0.2, maxZ: hd + 0.2, y: y1 + fH + 0.14 });
    plot.floorZones.push({ kind: "flat", minX: -6.6, maxX: 4.2, minZ: hd - 0.1, maxZ: hd + 3.1, y: y1 + fH + 0.02 });
    plot.floorZones.push({ kind: "flat", minX: hw, maxX: hw + 5.5, minZ: -3.4, maxZ: 4.4, y: y1 + fH + 0.02 });
    plot.wallBoxes.push({ minX: -hw - 0.2, maxX: hw + 0.2, minZ: -hd - 0.2, maxZ: hd + 0.2, minY: y1 + fH - 0.05, maxY: y1 + fH + 0.35 });
    this._addWallMirror(intGrp, 4.2, y1 + 1.65, 0.13, 0, 0.95, 1.35);
    this._addPoster(intGrp, 4.2, y1 + 1.75, -0.13, Math.PI, nextPoster());
    this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0, hw * 2, hd * 2, y1 + fH, 2.7);
    // Cross-Gable Dormer Accent over the West Living Wing!
    this._addBox(extGrp, 4.6, 1.5, 2.4, wallMat, -3.4, y1 + fH + 0.75, hd - 1.2);
    this._addBox(extGrp, 3.4, 1.0, 0.10, this.mats.glass, -3.4, y1 + fH + 0.85, hd + 0.02);
    this._addBox(extGrp, 5.0, 0.18, 2.8, roofMat, -3.4, y1 + fH + 1.55, hd - 1.1);

    // Living + Kitchen (West half) — Posters cleanly on solid wall segments (z = +0.9 and z = -1.0, clear of doors!)
    this._addBox(intGrp, 4.0, 0.04, 3.0, this.mats.rugCool, -3.4, y1 + 0.03, 1.6);
    this._addCouch(plot, intGrp, -3.4, y1, 2.8, Math.PI, "Family Sofa", false);
    this._addFloorLamp(intGrp, -5.8, y1, 3.0);
    this._addPottedPlant(intGrp, -6.1, y1, -0.5, 0.95);
    this._addPoster(intGrp, 1.37, y1 + 1.75, 0.9, -Math.PI * 0.5, nextPoster());
    this._addPoster(intGrp, 1.37, y1 + 1.75, -1.0, -Math.PI * 0.5, nextPoster());
    this._addTvStand(plot, intGrp, dynGrp, -3.4, y1, -0.1, 0);
    this._addKitchenSet(plot, intGrp, -3.4, y1, -4.3, 0, "Cottage Kitchen", false);
    this._addRoomCeilingLamp(plot, dynGrp, "living", "Living & Kitchen", -3.0, y1 + fH, 0.2, -1.2, hd - 0.16, y1);

    // 2 Bedrooms (East half)
    this._addBed(plot, intGrp, 4.4, y1, 2.4, Math.PI * 0.5, "Master Bedroom", this.mats.bedBlanketA);
    this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Master Bedroom", 4.2, y1 + fH, 2.4, 1.8, 4.7, y1);
    this._addBed(plot, intGrp, 4.4, y1, -2.5, Math.PI * 0.5, "Guest Bedroom", this.mats.bedBlanketB);
    this._addRoomCeilingLamp(plot, dynGrp, "bed2", "Guest Bedroom", 4.2, y1 + fH, -2.5, 1.8, -0.3, y1);

    // Backyard BBQ Grill
    this._addBackyardBbq(plot, extGrp, -2.5, 0.06, -hd - 4.8);

  }

  KK.HouseModels.register("cottage", build_cottage);
})();
