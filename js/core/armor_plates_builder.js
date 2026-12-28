// ============================================================================
// js/core/armor_plates_builder.js — Discrete 3D Armor Plate Inspector Builder
// Replaces per-vertex heatmap smearing with crisp, War Thunder-style solid 3D
// armor plates (with sharp plate edges, hover highlights & exact metadata)
// for both ground vehicles (tanks/APCs/cars) and naval vessels (battleships/boats).
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  // War Thunder-inspired thickness color palette (crisp per-plate bands, never smeared)
  function plateColorForMm(mm, isEra = false) {
    if (isEra) return 0x38bdf8;       // Reactive Armor (ERA): Electric Cyan-Blue
    if (mm >= 750) return 0xa855f7;   // Composite Super-Heavy (750+mm): Violet
    if (mm >= 380) return 0xef4444;   // Heavy Citadel / MBT Glacis (380–749mm): Crimson Red
    if (mm >= 180) return 0xf97316;   // Heavy Armor (180–379mm): Deep Orange
    if (mm >= 80)  return 0xfacc15;   // Medium Armor (80–179mm): Gold Yellow
    if (mm >= 30)  return 0x84cc16;   // Light Armor (30–79mm): Lime Green
    return 0x22c55e;                  // Structural / Thin Steel (<30mm): Emerald Green
  }

  function makePlateMaterial(mm, isEra = false) {
    const hex = plateColorForMm(mm, isEra);
    return new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: isEra ? 0.28 : 0.16,
      roughness: 0.36,
      metalness: 0.28,
      transparent: true,
      opacity: isEra ? 0.90 : 0.84,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    });
  }

  const _edgeMatCache = {
    normal: null,
    era: null
  };
  function getEdgeMat(isEra = false) {
    if (!_edgeMatCache.normal) {
      _edgeMatCache.normal = new THREE.LineBasicMaterial({ color: 0x0b1220, transparent: true, opacity: 0.85 });
      _edgeMatCache.era = new THREE.LineBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.92 });
    }
    return isEra ? _edgeMatCache.era : _edgeMatCache.normal;
  }

  function addPlateBox(parent, plateList, opts) {
    const {
      w, h, d, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0,
      name, nominalMm, sideKey = "front", eraFace = null, isEra = false
    } = opts;
    const geo = new THREE.BoxGeometry(Math.max(0.03, w), Math.max(0.03, h), Math.max(0.03, d));
    const mat = makePlateMaterial(nominalMm, isEra);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.renderOrder = 4;
    mesh.userData.isArmorPlate = true;
    mesh.userData.armorPlate = {
      name,
      nominalMm: Math.round(nominalMm),
      sideKey,
      eraFace,
      isEra,
      baseEmissiveIntensity: isEra ? 0.28 : 0.16,
      baseOpacity: isEra ? 0.90 : 0.84
    };
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), getEdgeMat(isEra));
    edges.renderOrder = 5;
    edges.userData.isArmorPlateEdge = true;
    mesh.add(edges);
    parent.add(mesh);
    plateList.push(mesh);
    return mesh;
  }

  function addPlateCyl(parent, plateList, opts) {
    const {
      rTop, rBot, h, segs = 16, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0,
      name, nominalMm, sideKey = "turret", eraFace = null, isEra = false
    } = opts;
    const geo = new THREE.CylinderGeometry(rTop, rBot, h, segs);
    const mat = makePlateMaterial(nominalMm, isEra);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.renderOrder = 4;
    mesh.userData.isArmorPlate = true;
    mesh.userData.armorPlate = {
      name,
      nominalMm: Math.round(nominalMm),
      sideKey,
      eraFace,
      isEra,
      baseEmissiveIntensity: isEra ? 0.28 : 0.16,
      baseOpacity: isEra ? 0.90 : 0.84
    };
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), getEdgeMat(isEra));
    edges.renderOrder = 5;
    edges.userData.isArmorPlateEdge = true;
    mesh.add(edges);
    parent.add(mesh);
    plateList.push(mesh);
    return mesh;
  }

  function disposePlateGroup(grp) {
    if (!grp) return;
    grp.traverse((ch) => {
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material && ch.material !== _edgeMatCache.normal && ch.material !== _edgeMatCache.era) {
        if (Array.isArray(ch.material)) ch.material.forEach((m) => m.dispose());
        else ch.material.dispose();
      }
    });
    if (grp.parent) grp.parent.remove(grp);
  }

  // ==========================================================================
  // GROUND VEHICLES (MBTs, Super-Heavies, APCs, Civilian Cars)
  // ==========================================================================
  function buildVehicleArmorPlates(spec, profile, hullRef, activeTurret) {
    const p = profile || {
      front: 6, turret: 6, turretFront: 6, turretSide: 6, turretRear: 5,
      sideFront: 6, sideRear: 6, rear: 6, roof: 5, belly: 5, hasEra: false
    };
    const hullGroup = new THREE.Group();
    hullGroup.name = "ArmorPlatesHull";
    const turretGroup = activeTurret ? new THREE.Group() : null;
    if (turretGroup) turretGroup.name = "ArmorPlatesTurret";
    const plates = [];

    const caps = KK.getVehicleCaps ? KK.getVehicleCaps(spec) : {};
    const is140 = !!(spec && spec.isSchreckensfurst);
    const isTank = !!(caps.isTank || (spec && spec.isTracked));
    const isApc = !!(caps.isApc || (caps.isArmored && !isTank));

    const W = (spec && spec.bodyWidth) || (isTank ? 3.4 : 2.0);
    const H = (spec && spec.bodyHeight) || (isTank ? 1.55 : 1.5);
    const L = (spec && spec.bodyLen) || (isTank ? 6.6 : 4.4);

    // Hull envelope dimensions in chassis-local coordinates
    const hullW = W * (isTank ? 0.90 : 0.92);
    const hullL = L * (isTank ? 0.88 : 0.90);
    const yBelly = isTank ? 0.44 : 0.34;
    const yDeck = isTank ? Math.min(1.56, H * 0.92 + 0.25) : Math.min(1.48, H * 0.85 + 0.15);
    const hullH = Math.max(0.65, yDeck - yBelly);
    const yMid = (yBelly + yDeck) * 0.5;
    const tPlate = isTank ? 0.11 : 0.06;

    // 1. Upper Front Glacis (sloped!) & Lower Front Plate (LFP)
    const ufpSlope = is140 ? -0.98 : (isTank ? -0.92 : (isApc ? -0.68 : -0.40));
    const lfpSlope = isTank ? 0.58 : 0.32;
    const noseZ = hullL * 0.5;
    const ufpLen = hullH * (isTank ? 0.95 : 0.68);
    const lfpLen = hullH * 0.46;

    addPlateBox(hullGroup, plates, {
      w: hullW * 0.96, h: ufpLen, d: tPlate,
      x: 0, y: yBelly + hullH * 0.68, z: noseZ - (isTank ? 0.38 : 0.18),
      rx: ufpSlope,
      name: isTank ? "UPPER FRONT GLACIS" : "FRONT HOOD / GLACIS",
      nominalMm: p.front, sideKey: "front", eraFace: p.hasEra ? "front" : null
    });

    const lfpMm = Math.max(5, Math.round(p.front * (isTank ? 0.72 : 0.85)));
    addPlateBox(hullGroup, plates, {
      w: hullW * 0.92, h: lfpLen, d: tPlate,
      x: 0, y: yBelly + hullH * 0.22, z: noseZ - (isTank ? 0.18 : 0.08),
      rx: lfpSlope,
      name: isTank ? "LOWER FRONT PLATE" : "FRONT BUMPER / LOWER HULL",
      nominalMm: lfpMm, sideKey: "front", eraFace: null
    });

    // 2. Left & Right Side Hull Plates (split Front-Side & Rear-Side!)
    const sideFrontL = hullL * 0.48;
    const sideRearL  = hullL * 0.46;
    const sideX = hullW * 0.5;
    for (const sgn of [-1, 1]) {
      const sidePrefix = sgn < 0 ? "LEFT" : "RIGHT";
      const eraKey = sgn < 0 ? "left" : "right";
      addPlateBox(hullGroup, plates, {
        w: tPlate, h: hullH * 0.94, d: sideFrontL,
        x: sgn * sideX, y: yMid, z: hullL * 0.22,
        name: `${sidePrefix} FRONT-SIDE HULL`,
        nominalMm: p.sideFront, sideKey: "side", eraFace: p.hasEra ? eraKey : null
      });
      addPlateBox(hullGroup, plates, {
        w: tPlate, h: hullH * 0.94, d: sideRearL,
        x: sgn * sideX, y: yMid, z: -hullL * 0.25,
        name: `${sidePrefix} REAR-SIDE HULL`,
        nominalMm: p.sideRear, sideKey: "side", eraFace: null
      });
    }

    // 3. Rear Hull Plate, Hull Roof / Engine Deck & Belly Plate
    addPlateBox(hullGroup, plates, {
      w: hullW * 0.94, h: hullH * 0.92, d: tPlate,
      x: 0, y: yMid, z: -hullL * 0.5,
      rx: isTank ? 0.14 : 0.04,
      name: "REAR HULL / ENGINE PLATE",
      nominalMm: p.rear, sideKey: "rear", eraFace: null
    });
    addPlateBox(hullGroup, plates, {
      w: hullW * 0.94, h: tPlate * 0.8, d: hullL * 0.86,
      x: 0, y: yDeck, z: -hullL * 0.04,
      name: isTank ? "HULL ROOF / ENGINE DECK" : "CAB ROOF",
      nominalMm: p.roof, sideKey: "rear", eraFace: null
    });
    addPlateBox(hullGroup, plates, {
      w: hullW * 0.90, h: tPlate * 0.8, d: hullL * 0.86,
      x: 0, y: yBelly, z: -hullL * 0.02,
      name: "BELLY PLATE",
      nominalMm: p.belly, sideKey: "rear", eraFace: null
    });

    // 4. Reactive Armor (ERA) Bricks on UFP & Front Side Skirts (if equipped)
    if (p.hasEra) {
      addPlateBox(hullGroup, plates, {
        w: hullW * 0.84, h: ufpLen * 0.58, d: 0.11,
        x: 0, y: yBelly + hullH * 0.72, z: noseZ - (isTank ? 0.26 : 0.10),
        rx: ufpSlope,
        name: "KONTAKT / NERA FRONT ERA",
        nominalMm: p.front + 115, sideKey: "front", eraFace: "front", isEra: true
      });
      for (const sgn of [-1, 1]) {
        const sidePrefix = sgn < 0 ? "LEFT" : "RIGHT";
        addPlateBox(hullGroup, plates, {
          w: 0.10, h: hullH * 0.58, d: sideFrontL * 0.72,
          x: sgn * (sideX + 0.10), y: yMid - 0.05, z: hullL * 0.24,
          name: `${sidePrefix} SIDE SKIRT ERA`,
          nominalMm: p.sideFront + 115, sideKey: "side", eraFace: sgn < 0 ? "left" : "right", isEra: true
        });
      }
    }

    // 5. Rotating Turret Armor Plates (attached directly to activeTurret so they rotate with it!)
    if (turretGroup) {
      const tW = is140 ? 2.55 : (isTank ? Math.min(2.5, W * 0.68) : Math.min(1.45, W * 0.50));
      const tH = is140 ? 0.86 : (isTank ? 0.72 : 0.56);
      const tL = is140 ? 3.20 : (isTank ? Math.min(2.9, L * 0.42) : 1.55);
      const tY = tH * 0.52;
      const tFaceMm = p.turretFront !== undefined ? p.turretFront : p.turret;
      const tSideMm = p.turretSide !== undefined ? p.turretSide : p.turret;
      const tRearMm = p.turretRear !== undefined ? p.turretRear : p.rear;

      // Turret Front / Gun Mantlet
      addPlateBox(turretGroup, plates, {
        w: tW * 0.94, h: tH * 0.94, d: 0.14,
        x: 0, y: tY, z: tL * 0.48,
        rx: -0.34,
        name: "TURRET FRONT / MANTLET",
        nominalMm: tFaceMm, sideKey: "turret", eraFace: p.hasEra ? "front" : null
      });
      // Left & Right Turret Cheeks / Sides
      for (const sgn of [-1, 1]) {
        addPlateBox(turretGroup, plates, {
          w: 0.12, h: tH * 0.92, d: tL * 0.88,
          x: sgn * tW * 0.48, y: tY, z: 0,
          rz: -sgn * 0.20,
          name: `${sgn < 0 ? "LEFT" : "RIGHT"} TURRET CHEEK`,
          nominalMm: tSideMm, sideKey: "turret", eraFace: p.hasEra ? (sgn < 0 ? "left" : "right") : null
        });
      }
      // Turret Rear / Bustle
      addPlateBox(turretGroup, plates, {
        w: tW * 0.88, h: tH * 0.86, d: 0.11,
        x: 0, y: tY, z: -tL * 0.48,
        name: "TURRET REAR / BUSTLE",
        nominalMm: tRearMm, sideKey: "turret", eraFace: null
      });
      // Turret Roof
      addPlateBox(turretGroup, plates, {
        w: tW * 0.88, h: 0.08, d: tL * 0.86,
        x: 0, y: tH + 0.04, z: 0,
        name: "TURRET ROOF",
        nominalMm: p.roof, sideKey: "turret", eraFace: null
      });
      if (p.hasEra) {
        addPlateBox(turretGroup, plates, {
          w: tW * 0.86, h: tH * 0.62, d: 0.11,
          x: 0, y: tY + 0.04, z: tL * 0.56,
          rx: -0.34,
          name: "TURRET FRONT ERA",
          nominalMm: tFaceMm + 115, sideKey: "turret", eraFace: "front", isEra: true
        });
      }
    }

    if (hullRef) hullRef.add(hullGroup);
    if (activeTurret && turretGroup) activeTurret.add(turretGroup);

    return {
      hullGroup,
      turretGroup,
      plates,
      setVisible(v) {
        hullGroup.visible = !!v;
        if (turretGroup) turretGroup.visible = !!v;
      },
      dispose() {
        disposePlateGroup(hullGroup);
        if (turretGroup) disposePlateGroup(turretGroup);
        plates.length = 0;
      }
    };
  }

  // ==========================================================================
  // NAVAL VESSELS (Battleships: Marat / Sovetsky Soyuz & Light Craft)
  // ==========================================================================
  function buildBoatArmorPlates(boat, profile) {
    const p = profile || { belt: 10, turret: 10, barbette: 10, deck: 8, conning: 12, bowStern: 8, superstruct: 6 };
    const sp = (boat && boat.spec) || { len: 24, width: 7, deckY: 2.0 };
    const L = sp.len || 24;
    const W = sp.width || 7;
    const deckY = sp.deckY || 2.0;
    const isBB = !!sp.isBattleship;

    const rootGroup = new THREE.Group();
    rootGroup.name = "NavalArmorPlates";
    const turretGroups = [];
    const plates = [];

    const citL = L * (isBB ? 0.58 : 0.64);
    const bowL = L * (isBB ? 0.20 : 0.18);
    const beltH = isBB ? Math.max(4.5, deckY * 0.72) : Math.max(1.4, deckY * 0.75);
    const beltY = deckY - beltH * 0.52;
    const tHull = isBB ? 0.55 : 0.16;

    // 1. Main Citadel Armored Belt (Port & Starboard)
    for (const sgn of [-1, 1]) {
      const sideLbl = sgn < 0 ? "PORT" : "STARBOARD";
      addPlateBox(rootGroup, plates, {
        w: tHull, h: beltH, d: citL,
        x: sgn * (W * 0.48), y: beltY, z: 0,
        name: isBB ? `${sideLbl} MAIN ARMORED BELT` : `${sideLbl} HULL PLATING`,
        nominalMm: p.belt, sideKey: "side"
      });
    }

    // 2. Fore & Aft Citadel Transverse Bulkheads (Battleships)
    if (isBB) {
      addPlateBox(rootGroup, plates, {
        w: W * 0.90, h: beltH, d: 0.65,
        x: 0, y: beltY, z: citL * 0.5,
        name: "FORE CITADEL BULKHEAD",
        nominalMm: Math.round(p.belt * 0.85), sideKey: "front"
      });
      addPlateBox(rootGroup, plates, {
        w: W * 0.88, h: beltH, d: 0.65,
        x: 0, y: beltY, z: -citL * 0.5,
        name: "AFT CITADEL BULKHEAD",
        nominalMm: Math.round(p.belt * 0.80), sideKey: "rear"
      });
    }

    // 3. Armored Citadel Deck / Weather Deck
    addPlateBox(rootGroup, plates, {
      w: W * 0.92, h: isBB ? 0.45 : 0.14, d: citL,
      x: 0, y: deckY + 0.08, z: 0,
      name: isBB ? "ARMORED CITADEL DECK" : "WEATHER DECK",
      nominalMm: p.deck, sideKey: "rear"
    });

    // 4. Bow & Stern Hull Plating
    addPlateBox(rootGroup, plates, {
      w: W * 0.56, h: beltH * 0.92, d: bowL,
      x: 0, y: beltY + 0.2, z: citL * 0.5 + bowL * 0.5,
      name: "BOW HULL PLATING",
      nominalMm: p.bowStern, sideKey: "front"
    });
    addPlateBox(rootGroup, plates, {
      w: W * 0.64, h: beltH * 0.88, d: bowL,
      x: 0, y: beltY + 0.1, z: -(citL * 0.5 + bowL * 0.5),
      name: "STERN HULL / STEERING GEAR",
      nominalMm: p.bowStern, sideKey: "rear"
    });

    // 5. Armored Conning Tower & Superstructure
    const ctH = isBB ? 10.5 : Math.max(2.2, deckY * 0.9);
    const ctW = isBB ? W * 0.30 : W * 0.48;
    const ctL = isBB ? L * 0.10 : L * 0.22;
    addPlateBox(rootGroup, plates, {
      w: ctW, h: ctH, d: ctL,
      x: 0, y: deckY + ctH * 0.5, z: isBB ? L * 0.08 : L * 0.05,
      name: isBB ? "ARMORED CONNING TOWER" : "BRIDGE / WHEELHOUSE",
      nominalMm: p.conning, sideKey: "turret"
    });
    if (isBB) {
      addPlateBox(rootGroup, plates, {
        w: W * 0.36, h: 8.5, d: L * 0.20,
        x: 0, y: deckY + 4.3, z: -L * 0.08,
        name: "SUPERSTRUCTURE / FUNNELS",
        nominalMm: p.superstruct, sideKey: "turret"
      });
    }

    // 6. Main Battery Turrets & Barbettes (attached to each dg.yawPiv so they rotate live!)
    if (Array.isArray(boat.deckGuns)) {
      const tW = isBB ? (boat.id === "sovetsky_soyuz" ? 11.4 : 8.6) : 2.2;
      const tH = isBB ? (boat.id === "sovetsky_soyuz" ? 4.4 : 3.4) : 1.4;
      const tL = isBB ? (boat.id === "sovetsky_soyuz" ? 13.8 : 10.4) : 2.8;
      for (let i = 0; i < boat.deckGuns.length; i++) {
        const dg = boat.deckGuns[i];
        if (!dg || !dg.yawPiv) continue;
        const tg = new THREE.Group();
        tg.name = `NavalTurretArmor_${i}`;
        // Turret Face
        addPlateBox(tg, plates, {
          w: tW * 0.96, h: tH * 0.95, d: isBB ? 0.65 : 0.16,
          x: 0, y: tH * 0.5, z: tL * 0.48,
          rx: -0.22,
          name: isBB ? `TURRET #${i + 1} FACE ARMOR` : "DECK GUN SHIELD",
          nominalMm: p.turret, sideKey: "turret"
        });
        // Turret Sides, Rear, Roof & Barbette (on battleships)
        if (isBB) {
          for (const sgn of [-1, 1]) {
            addPlateBox(tg, plates, {
              w: 0.50, h: tH * 0.92, d: tL * 0.88,
              x: sgn * tW * 0.48, y: tH * 0.5, z: 0,
              name: `TURRET #${i + 1} SIDE ARMOR`,
              nominalMm: Math.round(p.turret * 0.65), sideKey: "turret"
            });
          }
          addPlateBox(tg, plates, {
            w: tW * 0.90, h: tH * 0.88, d: 0.50,
            x: 0, y: tH * 0.5, z: -tL * 0.48,
            name: `TURRET #${i + 1} REAR ARMOR`,
            nominalMm: Math.round(p.turret * 0.60), sideKey: "turret"
          });
          addPlateBox(tg, plates, {
            w: tW * 0.92, h: 0.45, d: tL * 0.88,
            x: 0, y: tH + 0.15, z: 0,
            name: `TURRET #${i + 1} ROOF ARMOR`,
            nominalMm: Math.round(p.deck * 1.15), sideKey: "turret"
          });
          addPlateCyl(tg, plates, {
            rTop: tW * 0.42, rBot: tW * 0.44, h: 4.2, segs: 14,
            x: 0, y: -2.0, z: 0,
            name: `TURRET #${i + 1} BARBETTE`,
            nominalMm: p.barbette, sideKey: "turret"
          });
        }
        dg.yawPiv.add(tg);
        turretGroups.push(tg);
      }
    }

    if (boat.mesh) boat.mesh.add(rootGroup);

    return {
      rootGroup,
      turretGroups,
      plates,
      setVisible(v) {
        rootGroup.visible = !!v;
        for (let i = 0; i < turretGroups.length; i++) turretGroups[i].visible = !!v;
      },
      dispose() {
        disposePlateGroup(rootGroup);
        for (let i = 0; i < turretGroups.length; i++) disposePlateGroup(turretGroups[i]);
        turretGroups.length = 0;
        plates.length = 0;
      }
    };
  }

  KK.ArmorPlatesBuilder = {
    plateColorForMm,
    buildVehicleArmorPlates,
    buildBoatArmorPlates
  };
})();
