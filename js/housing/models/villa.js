// ============================================================================
// js/housing/models/villa.js — Tier 4: Mediterranean Courtyard Villa ($550k)
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};
  KK.HouseModels = KK.HouseModels || {
    _map: Object.create(null),
    register(id, fn) { this._map[id] = fn; },
    get(id) { return this._map[id] || null; }
  };

  KK.HouseModels.register("villa", function build_villa(ctx) {
    const {
      plot, wallMat, roofMat, extGrp, intGrp, dynGrp, addCollider, y1, fH, nextPoster
    } = ctx;

    const hw = 7.8, hd = 5.6;
    const y2 = y1 + fH + 0.18;
    const yRoof = y2 + fH;

    // Ground Floor Foundation & Warm Flooring
    this._addBox(extGrp, hw * 2 + 0.5, 0.28, hd * 2 + 0.5, this.mats.paverWarm, 0, 0.14, 0);
    this._addBox(extGrp, hw * 2 - 0.2, 0.06, hd * 2 - 0.2, this.mats.woodFloor, 0, y1, 0);
    this._addBox(extGrp, 6.4, 0.07, 4.8, this.mats.tileFloor, -hw + 5.4, y1 + 0.01, -hd + 2.4);

    // Front Entry Terrace
    this._addBox(extGrp, 8.6, 0.24, 3.0, this.mats.paverWarm, 0, 0.12, hd + 1.5);
    this._addBox(extGrp, 8.2, 0.05, 0.08, this.mats.ledWarm, 0, 0.22, hd + 2.98);
    this._addPottedPlant(extGrp, -3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);
    this._addPottedPlant(extGrp, 3.6, 0.24, hd + 2.2, 1.15, this.mats.windowFrame);

    // Signature Facade: Cream Stucco Arched Front Colonnade
    for (const px of [-5.2, -2.6, 2.6, 5.2]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, fH, 10), wallMat);
      col.position.set(px, y1 + fH * 0.5, hd + 2.55);
      extGrp.add(col);
      this._addBox(extGrp, 0.68, 0.18, 0.68, this.mats.paverWarm, px, y1 + 0.09, hd + 2.55);
    }
    this._addBox(extGrp, 11.4, 0.42, 0.45, wallMat, 0, y2 - 0.12, hd + 2.55);
    this._addBox(extGrp, 11.8, 0.14, 0.72, roofMat, 0, y2 + 0.12, hd + 2.60);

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

    // Collidable Front Wrap-Around Balcony
    this._addBalcony(plot, extGrp, 0, hd + 1.25, 11.2, 2.5, y2, false, addCollider, "north", this.mats.ledWarm);

    // Walkable Floor Zones & Staircase
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: hw, minZ: -hd, maxZ: hd + 3.0, y: y1 });
    plot.floorZones.push({ kind: "flat", minX: -hw + 2.5, maxX: hw, minZ: -hd, maxZ: hd, y: y2 });
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: -hd, maxZ: -2.0, y: y2 });
    plot.floorZones.push({ kind: "flat", minX: -hw, maxX: -hw + 2.6, minZ: 2.0, maxZ: hd, y: y2 });
    this._addStaircase(plot, extGrp, stX, y1, y2, 2.0, -2.0, 1.75, false, addCollider);

    // Ground Floor Walls
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y1, fH, 1.6, 2.35, "Main Entrance Door", addCollider);
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, -hd, hw, -hd, y1, fH, 2.4, 2.38, "Pool Patio Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y1, fH, 4.6, 2.2, 0.40, addCollider);

    // 2nd Floor Walls
    this._addWallWithDoor(plot, extGrp, dynGrp, wallMat, -hw, hd, hw, hd, y2, fH, 1.75, 2.32, "Front Balcony Door", addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, hw, -hd, y2, fH, 5.2, 2.15, 0.42, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, -hw, -hd, -hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);
    this._addWallWithWindow(extGrp, intGrp, wallMat, hw, -hd, hw, hd, y2, fH, 4.6, 2.15, 0.42, addCollider);

    // Mediterranean Spanish Terracotta Hip Roof
    this._addBox(extGrp, hw * 2 + 1.6, 0.24, hd * 2 + 1.6, this.mats.intCeiling, 0, yRoof + 0.08, 0);
    const hipGeo = new THREE.ConeGeometry(Math.hypot(hw + 1.0, hd + 1.0), 3.2, 4);
    const hipMesh = new THREE.Mesh(hipGeo, roofMat);
    hipMesh.position.set(0, yRoof + 1.75, 0);
    hipMesh.rotation.y = Math.PI * 0.25;
    hipMesh.scale.set((hw + 1.1) / (hd + 1.1), 1, 1);
    extGrp.add(hipMesh);
    plot.helipad = null;

    // Ground Floor Living Hall, Kitchen & Ground Guest Suite
    this._addBox(intGrp, 5.2, 0.04, 3.6, this.mats.rugWarm, 1.2, y1 + 0.03, 1.6);
    this._addCouch(plot, intGrp, 1.2, y1, 2.8, Math.PI, "Lounge Sofa", false);
    this._addFloorLamp(intGrp, 3.2, y1, 3.0);
    this._addPottedPlant(intGrp, -1.2, y1, 2.8, 1.0, this.mats.windowFrame);
    this._addTvStand(plot, intGrp, dynGrp, 1.2, y1, -0.4, 0);
    this._addKitchenSet(plot, intGrp, -hw + 5.6, y1, -hd + 0.65, 0, "Island Kitchen", false);
    this._addRoomCeilingLamp(plot, dynGrp, "living", "Main Hall", 1.2, y1 + fH, 1.2, -1.2, hd - 0.16, y1);

    this._addWallWithDoor(plot, extGrp, dynGrp, this.mats.intWall, hw - 4.4, -hd, hw - 4.4, 1.0, y1, fH, 1.2, 2.2, "Downstairs Suite Door", addCollider);
    this._addSolidWall(extGrp, this.mats.intWall, hw - 4.4, 1.0, hw, 1.0, y1, fH, addCollider);
    this._addBed(plot, intGrp, hw - 2.1, y1, -hd + 2.4, 0, "Ground Guest Suite", this.mats.bedBlanketC);
    this._addPoster(intGrp, hw - 2.2, y1 + 1.75, 0.87, Math.PI, nextPoster());
    this._addWallMirror(intGrp, hw - 2.2, y1 + 1.65, 1.13, 0, 0.95, 1.38);
    this._addRoomCeilingLamp(plot, dynGrp, "bed3", "Ground Suite", hw - 2.2, y1 + fH, -1.8, hw - 4.2, 0.7, y1);

    // Upstairs Master Suite & Bedroom 2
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

    // Backyard Luxury Pool & BBQ
    this._addBackyardPool(plot, extGrp, 0, -hd - 6.8, 9.0, 5.2, false);
    this._addBackyardBbq(plot, extGrp, hw - 2.0, 0.06, -hd - 2.6);
  });
})();
