// ============================================================================
// js/housing/models/dacha.js — Timber Dacha Cabin
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.HouseModels = KK.HouseModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  function build_dacha(ctx) {
    const {
      plot, vid, vDef, wallMat, accentMat, roofMat, houseGrp, extGrp, intGrp, dynGrp, addCollider, y1, fH, nextPoster
    } = ctx;

    // ── TIER 1: COZY A-FRAME TIMBER CABIN (Dramatic Steep Triangle Peak + Glass Gable + Stone Hearth!) ──
    const hw = 5.0, hd = 4.2;
    this._addBox(extGrp, hw * 2 + 0.4, 0.28, hd * 2 + 0.4, this.mats.stoneWall, 0, 0.14, 0);
    this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
    // Wrap-around front timber deck + stone hearth chimney rising on the West side!
    this._addBox(extGrp, hw * 2 + 0.6, 0.24, 3.0, this.mats.cedarSiding, 0, 0.12, hd + 1.5);
    this._addBox(extGrp, 1.4, 7.6, 1.4, this.mats.stoneWall, -hw - 0.45, 3.8, -0.6);
    this._addBox(extGrp, 1.65, 0.18, 1.65, this.mats.darkMetal, -hw - 0.45, 7.68, -0.6);
    this._addBox(extGrp, 0.22, 0.28, 0.22, this.mats.ledWarm, -1.1, y1 + 2.1, hd + 0.18);
    this._addPottedPlant(extGrp, -3.2, 0.24, hd + 2.2, 1.0);
    this._addPottedPlant(extGrp, 3.2, 0.24, hd + 2.2, 1.0);
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });

    // Exterior walls (front door + panoramic rear glass + cozy side walls)
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.4, 2.25, "A-Frame Cabin Door", addCollider);
    this._addPanoramicGlassWall(extGrp, -hw, -hd, hw, -hd, y1, fH, accentMat, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 2.0, 1.4, 0.85, addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, 0.8, -hd, 0.8, hd, y1, fH, 1.25, 2.2, "Bedroom Door", addCollider);
    this._addBox(extGrp, hw * 2 - 0.1, 0.14, hd * 2 - 0.1, this.mats.intCeiling, 0, y1 + fH + 0.04, 0);
    // Collidable + bulletproof roof deck for Tier 1 A-Frame!
    plot.floorZones.push({ kind: "flat", minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 1.0, maxZ: hd + 1.0, y: y1 + fH + 0.14 });
    plot.wallBoxes.push({ minX: -hw - 0.3, maxX: hw + 0.3, minZ: -hd - 1.0, maxZ: hd + 1.0, minY: y1 + fH - 0.05, maxY: y1 + fH + 0.35 });

    // Steep Dramatic A-Frame Triangle Roof (4.6m tall peak!) + Panoramic Front Glass Peak Triangle!
    this._addPitchedRoof(extGrp, roofMat, accentMat, 0, 0.4, hw * 2 + 0.6, hd * 2 + 2.2, y1 + fH - 0.15, 4.4);
    // Glowing glass gable window tucked cleanly into the front A-Frame peak!
    this._addBox(extGrp, 4.4, 2.1, 0.08, this.mats.glass, 0, y1 + fH + 1.15, hd + 0.04);
    this._addBox(extGrp, 0.12, 2.2, 0.14, accentMat, 0, y1 + fH + 1.15, hd + 0.06);
    this._addBox(extGrp, 4.5, 0.12, 0.14, accentMat, 0, y1 + fH + 0.10, hd + 0.06);

    // Living & Kitchenette (West side) — Posters & Mirror cleanly on solid wall segments (z = ±2.4, clear of z=0 door!)
    this._addBox(intGrp, 3.4, 0.04, 2.6, this.mats.rugWarm, -2.4, y1 + 0.03, 0.9);
    this._addCouch(plot, intGrp, -2.4, y1, 1.8, Math.PI, "A-Frame Sofa", false);
    this._addFloorLamp(intGrp, -4.2, y1, 2.2);
    this._addPottedPlant(intGrp, -4.3, y1, -1.6, 0.85);
    this._addPoster(intGrp, 0.67, y1 + 1.75, 2.4, -Math.PI * 0.5, nextPoster());
    this._addPoster(intGrp, 0.67, y1 + 1.75, -2.4, -Math.PI * 0.5, nextPoster());
    this._addWallMirror(intGrp, 0.93, y1 + 1.65, 2.4, Math.PI * 0.5, 0.85, 1.25);
    this._addPoster(intGrp, 0.93, y1 + 1.75, -2.4, Math.PI * 0.5, nextPoster());
    this._addTvStand(plot, intGrp, dynGrp, -2.4, y1, -0.5, 0);
    this._addKitchenSet(plot, intGrp, -2.2, y1, -3.4, 0, "Woodstove Kitchen", false);
    this._addRoomCeilingLamp(plot, dynGrp, "living", "Living Room", -2.2, y1 + fH, 0.2, -0.9, hd - 0.16, y1);

    // Bedroom 1 (East side)
    this._addBed(plot, intGrp, 3.0, y1, -1.6, 0, "Master Bed", this.mats.bedBlanketA);
    this._addRoomCeilingLamp(plot, dynGrp, "bed1", "Bedroom", 2.9, y1 + fH, 0.4, 1.1, hd - 0.16, y1);

    // Backyard campfire
    this._addBackyardBbq(plot, extGrp, -2.0, 0.06, -hd - 4.2);

  }

  KK.HouseModels.register("dacha", build_dacha);
})();
