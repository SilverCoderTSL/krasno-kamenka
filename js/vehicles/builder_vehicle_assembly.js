// ============================================================================
// js/vehicles/builder_vehicle_assembly.js — Complete Ground Vehicle Rig Assembly (Chassis, Wheels, Lights, Weapons & Damage)
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.VehicleBuilder, {
  buildVehicle(vehicleId, vState, isLocal = true, isStaticProp = false) {
    const spec = KK.VEHICLES[vehicleId] || KK.VEHICLES.uaz452;
    const root = new THREE.Group();
    const chassis = new THREE.Group();
    root.add(chassis);
    const cockpitCfg = KK.CockpitBuilder ? KK.CockpitBuilder.getConfig(vehicleId) : null;
    let cockpit = null, btrTurretPivot = null, btrGunGroup = null, btrMuzzleFlash = null, btrMuzzleTip = null, tankTurretPivot = null, tankGunPitch = null, tankBarrelSlide = null, tankMainFlash = null, tankCoaxFlash = null, trackSys = null, tankDriverHoodMesh = null, tankUpgVisuals = null, tankXrayAnim = null, gradTurretPivot = null, gradPodPitch = null, gradFlashMesh = null, shilkaTurretPivot = null, shilkaGunPitch = null, shilkaBarrels = null, shilkaRadarDish = null, shilkaFlashes = null, shilkaXrayAnim = null, p140SturmGroup = null, p140ApsFlash = null, p140XrayAnim = null, p140RwsPivot = null, p140RwsGunPitch = null, p140RwsMuzzleTip = null, matMainBarrelHot = null, matAutoBarrelHot = null;
    const popupHeadlights = [];

    const basePaintHex = (vState && vState.paintColor) ? vState.paintColor : spec.color;
    const basePaintColor = new THREE.Color(basePaintHex);
    const cleanTireColor = new THREE.Color(0x282d34);
    const mudBrownColor = new THREE.Color(0x523b26);
    const snowWhiteColor = new THREE.Color(0xeef6ff);

    const _usePhysicalPaint = !KK.LOW_END_LOD && !!(isLocal || (vState && vState.paintFinish));
    const matPaint = _usePhysicalPaint
      ? new THREE.MeshPhysicalMaterial({
          color: basePaintColor.clone(), roughness: 0.36, metalness: 0.12,
          clearcoat: 0.65, clearcoatRoughness: 0.12, envMap: this._getPaintEnvMap(), envMapIntensity: 0.95
        })
      : ((!isLocal || KK.LOW_END_LOD)
          ? new THREE.MeshLambertMaterial({ color: basePaintColor.clone() })
          : new THREE.MeshStandardMaterial({ color: basePaintColor.clone(), roughness: 0.36, metalness: 0.12 }));
    const matTrim = (!isLocal || KK.LOW_END_LOD)
      ? new THREE.MeshLambertMaterial({ color: spec.accentColor })
      : new THREE.MeshStandardMaterial({ color: spec.accentColor, roughness: 0.78, metalness: 0.14 });
    const matRubber = new THREE.MeshLambertMaterial({ color: 0x191c20 });
    const matCarbon = (!isLocal || KK.LOW_END_LOD)
      ? new THREE.MeshLambertMaterial({ color: 0x1c1f24 })
      : new THREE.MeshStandardMaterial({ color: 0x1c1f24, roughness: 0.38, metalness: 0.32 });
    const matGlass = new THREE.MeshLambertMaterial({ color: 0x9cd2f0, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x383e45, roughness: 0.62, metalness: 0.52 });
    const matGalv = new THREE.MeshStandardMaterial({ color: 0x8f969e, roughness: 0.52, metalness: 0.48 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xdce3eb, roughness: 0.18, metalness: 0.88 });
    const matSpring = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.42, metalness: 0.25 });
    const matTire = new THREE.MeshStandardMaterial({ color: cleanTireColor.clone(), roughness: 0.95, metalness: 0.03, side: THREE.DoubleSide });
    const rimHex = (vehicleId === "nsx_typer") ? 0xf4f6f8 : ((vehicleId === "porsche_dakar") ? 0xa3854c : ((vehicleId === "wrx") ? 0xd4af37 : ((vehicleId === "adder_vx") ? 0x6f7680 : ((vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") ? 0x14171c : ((vehicleId === "fortuner" || vehicleId === "hilux" || vehicleId === "patrol_y61" || vehicleId === "lc100" || vehicleId === "rangerover" || vehicleId === "jeep_wrangler" || vehicleId === "dacia_sandero") ? 0xd8dfe8 : ((vehicleId === "evo") ? 0x24282e : ((vehicleId === "humvee" || vehicleId === "humvee_recon" || vehicleId === "humvee_turret" || vehicleId === "btr80" || vehicleId === "maz537") ? 0x454a3d : 0xadb6c0)))))));
    const defaultRimHex = rimHex;
    const matRim = new THREE.MeshStandardMaterial({ color: rimHex, roughness: 0.28, metalness: 0.72 });
    if (vState && vState.rimColor) matRim.color.set(vState.rimColor);
    const defaultBrakeHex = (vehicleId === "nsx_typer" || vehicleId === "gr_gt" || vehicleId === "adder_vx" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12") ? 0xe01824 : ((vehicleId === "gtr_r35" || vehicleId === "porsche_dakar") ? 0xf4be16 : ((vehicleId === "wrx") ? 0xe89c1c : 0xc92a2a));
    const matBrake = new THREE.MeshStandardMaterial({ color: defaultBrakeHex, roughness: 0.38, metalness: 0.34 });
    if (vState && vState.caliperColor) matBrake.color.set(vState.caliperColor);
    const matBrakeRotor = new THREE.MeshStandardMaterial({ color: 0x7a828c, emissive: 0xff2a00, emissiveIntensity: 0.0, roughness: 0.34, metalness: 0.84 });
    const matBarrelIn = matRubber.clone(); matBarrelIn.side = THREE.DoubleSide;
    const matHeadlightL = new THREE.MeshBasicMaterial({ color: 0xfff6d1 });
    const matHeadlightR = new THREE.MeshBasicMaterial({ color: 0xfff6d1 });
    const matHeadlight = matHeadlightL;
    const matTaillightL = new THREE.MeshBasicMaterial({ color: 0x701010 });
    const matTaillightR = new THREE.MeshBasicMaterial({ color: 0x701010 });
    const matTaillight = matTaillightL;
    const matBlinker = new THREE.MeshBasicMaterial({ color: 0x523606 });
    const matReverse = new THREE.MeshBasicMaterial({ color: 0x444444 });
    const matEngineBlk = new THREE.MeshStandardMaterial({ color: 0x4c5259, roughness: 0.65, metalness: 0.55 });

    // Dynamic Mud-Splatter Lower Body Overlay material (fades in as dirtLevel rises!)
    const matDirtOverlay = new THREE.MeshStandardMaterial({
      color: 0x4a3420, roughness: 0.98, metalness: 0.0, transparent: true, opacity: 0.0
    });

    const hoodPivot = new THREE.Group(); chassis.add(hoodPivot);

    let plateText = "KK-452";
    let hlY = 0.72, hlZ = spec.bodyLen * 0.5, hlSpread = spec.bodyWidth * 0.34, roundHL = false;

    // Dispatch to modular per-company vehicle builder
    const _ctx = {
      vehicleId,
      vState,
      isLocal,
      isStaticProp,
      spec,
      root,
      chassis,
      cockpitCfg,
      popupHeadlights,
      basePaintHex,
      basePaintColor,
      cleanTireColor,
      mudBrownColor,
      snowWhiteColor,
      _usePhysicalPaint,
      matPaint,
      matTrim,
      matRubber,
      matCarbon,
      matGlass,
      matMetal,
      matGalv,
      matChrome,
      matSpring,
      matTire,
      rimHex,
      matRim,
      matBrake,
      matBrakeRotor,
      matBarrelIn,
      matHeadlightL,
      matHeadlightR,
      matHeadlight,
      matTaillightL,
      matTaillightR,
      matTaillight,
      matBlinker,
      matReverse,
      matEngineBlk,
      matDirtOverlay,
      hoodPivot,
      cockpit,
      btrTurretPivot,
      btrGunGroup,
      btrMuzzleFlash,
      btrMuzzleTip,
      tankTurretPivot,
      tankGunPitch,
      tankBarrelSlide,
      tankMainFlash,
      tankCoaxFlash,
      trackSys,
      tankDriverHoodMesh,
      tankUpgVisuals,
      tankXrayAnim,
      gradTurretPivot,
      gradPodPitch,
      gradFlashMesh,
      shilkaTurretPivot,
      shilkaGunPitch,
      shilkaBarrels,
      shilkaRadarDish,
      shilkaFlashes,
      shilkaXrayAnim,
      p140SturmGroup,
      p140ApsFlash,
      p140XrayAnim,
      p140RwsPivot,
      p140RwsGunPitch,
      p140RwsMuzzleTip,
      roofMgFlash: null,
      matMainBarrelHot,
      matAutoBarrelHot,
      plateText,
      hlY,
      hlZ,
      hlSpread,
      roundHL
    };
    let roofMgFlash = null;
    const _carBuilder = this._carBuilders && this._carBuilders[vehicleId];
    if (_carBuilder) {
      _carBuilder.call(this, _ctx);
      ({
        cockpit,
        btrTurretPivot,
        btrGunGroup,
        btrMuzzleFlash,
        btrMuzzleTip,
        tankTurretPivot,
        tankGunPitch,
        tankBarrelSlide,
        tankMainFlash,
        tankCoaxFlash,
        trackSys,
        tankDriverHoodMesh,
        tankUpgVisuals,
        tankXrayAnim,
        gradTurretPivot,
        gradPodPitch,
        gradFlashMesh,
        shilkaTurretPivot,
        shilkaGunPitch,
        shilkaBarrels,
        shilkaRadarDish,
        shilkaFlashes,
        shilkaXrayAnim,
        p140SturmGroup,
        p140ApsFlash,
        p140XrayAnim,
        p140RwsPivot,
        p140RwsGunPitch,
        p140RwsMuzzleTip,
        roofMgFlash,
        matMainBarrelHot,
        matAutoBarrelHot,
        plateText,
        hlY,
        hlZ,
        hlSpread,
        roundHL
      } = _ctx);
    } else {
      console.warn("[KK.VehicleBuilder] No registered builder for:", vehicleId);
      const fbBox = new THREE.Mesh(
        new THREE.BoxGeometry(spec.bodyWidth || 1.85, (spec.bodyHeight || 1.65) * 0.65, spec.bodyLen || 4.4),
        matPaint
      );
      fbBox.position.set(0, 0.72, 0);
      chassis.add(fbBox);
    }

    // Dynamically build undercarriage rails, driveshaft & differentials flush against the body belly
    this._addUndercarriage(chassis, spec, matMetal);

    // ========================================================================
    // v32.2 DYNAMIC FORM-CONFORMING BODY & WINDOW DIRT (Replaces legacy floating mud planes!)
    // ========================================================================
    const halfLen = spec.bodyLen * 0.5, halfW = spec.bodyWidth * 0.5;
    const matMudSplotch = null;
    const mudSplotchMeshes = [];
    const matGlassDirt = new THREE.MeshLambertMaterial({
      map: this._getGlassDirtTex ? this._getGlassDirtTex() : this._getMudSplotchTex(),
      transparent: true, opacity: 0.0, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2,
      side: THREE.DoubleSide
    });
    const glassDirtMeshes = [];
    const paintDirtUniforms = {
      uDirtLevel: { value: 0.0 },
      uSnowLevel: { value: 0.0 },
      uDirtColor: { value: mudBrownColor.clone() },
      uBodyMinY:  { value: 0.25 },
      uBodyMaxY:  { value: Math.max(1.4, spec.bodyHeight || 1.6) }
    };

    const exhaustTips = this._buildDynamicExhaust(chassis, vehicleId, vState, spec) || [];
    const flameGeo = new THREE.ConeGeometry(0.095, 0.48, 8);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 });
    const flameMeshes = [];
    const CAR_EXHAUST_FALLBACK = {
      stallion_gt: [
        { x: -0.472, y: 0.280, z: -2.575, dir: "rear" },
        { x:  0.472, y: 0.280, z: -2.575, dir: "rear" }
      ],
      valford_tauron: [
        { x: -0.50, y: 0.285, z: -2.62, dir: "rear" },
        { x:  0.50, y: 0.285, z: -2.62, dir: "rear" }
      ],
      valford_v150: [
        { x: -0.98, y: 0.36, z: -2.52, dir: "left" }
      ],
      bowline_malibay: [
        { x: -0.54, y: 0.272, z: -2.46, dir: "rear" },
        { x:  0.54, y: 0.272, z: -2.46, dir: "rear" }
      ],
      bowline_silvano1500: [
        { x: -0.98, y: 0.36, z: -2.52, dir: "left" }
      ],
      corsair_ss: [
        { x: -0.490, y: 0.305, z: -2.618, dir: "rear" },
        { x:  0.490, y: 0.305, z: -2.618, dir: "rear" }
      ]
    };
    const tipList = (exhaustTips && exhaustTips.length > 0)
      ? exhaustTips
      : (CAR_EXHAUST_FALLBACK[vehicleId] || [{ x: -0.42, y: 0.36, z: -halfLen - 0.14, dir: "rear" }]);
    for (let ti = 0; ti < tipList.length; ti++) {
      const tp = tipList[ti];
      const fm = new THREE.Mesh(flameGeo, flameMat);
      if (tp.dir === "left") fm.rotation.z = Math.PI / 2;
      else if (tp.dir === "right") fm.rotation.z = -Math.PI / 2;
      else fm.rotation.x = -Math.PI / 2;
      fm.position.set(tp.x, tp.y, tp.z);
      fm.visible = false;
      chassis.add(fm);
      flameMeshes.push(fm);
    }
    const flameMesh = flameMeshes[0];

    const gTex = this._getGroundGlowTex();
    const hlGroundGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.bodyWidth * 1.9, 7.2),
      new THREE.MeshBasicMaterial({ map: gTex, color: 0xfff4d6, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    hlGroundGlow.rotation.x = -Math.PI / 2;
    hlGroundGlow.position.set(0, 0.14, halfLen + 4.0);
    hlGroundGlow.visible = false;
    chassis.add(hlGroundGlow);

    const blGroundGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.bodyWidth * 1.45, 2.8),
      new THREE.MeshBasicMaterial({ map: gTex, color: 0xff1e1e, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    blGroundGlow.rotation.x = -Math.PI / 2;
    blGroundGlow.position.set(0, 0.08, -halfLen - 1.35);
    blGroundGlow.visible = false;
    chassis.add(blGroundGlow);

    // License plates
    const defaultPlateText = plateText;
    const activePlateText = (vState && vState.customPlate && String(vState.customPlate).trim()) ? String(vState.customPlate).trim() : defaultPlateText;
    const activePlateStyle = (vState && vState.plateStyle) ? vState.plateStyle : "white";
    const plateMat = new THREE.MeshBasicMaterial({
      map: this.createPlateTexture(activePlateText, activePlateStyle),
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const NO_FRONT_PLATE = new Set(["gtr_r35", "nsx_typer", "gr_gt", "adder_vx", "porsche_dakar", "wrx", "evo", "toroferro_v10", "toroferro_v12", "stallion_gt", "corsair_ss"]);
    const FRONT_PLATE_POS = {
      fortuner:       [0, 0.515, 2.368],
      hilux:          [0, 0.465, 2.660],
      patrol_y61:     [0, 0.515, 2.522],
      lc100:          [0, 0.460, 2.588],
      rangerover:     [0, 0.505, 2.518],
      jeep_wrangler:  [0, 0.495, 2.418],
      mega_cruiser:   [0, 0.545, 2.685],
      uaz452:         [0, 0.545, 2.280],
      toyota_coaster: [0, 0.545, 3.529],
      jimny:          [0, 0.425, 1.776],
      dacia_sandero:  [0, 0.420, 2.081],
      delica:         [0, 0.525, 2.303],
      valford_tauron: [0, 0.415, 2.605],
      valford_v150:   [0, 0.575, 3.025],
      bowline_malibay:[0, 0.425, 2.455],
      bowline_silvano1500:[0, 0.555, 3.025],
    };
    const REAR_PLATE_POS = {
      nsx_typer:      [0,     0.355, -2.265],
      gr_gt:          [0,     0.445, -2.420],
      adder_vx:       [0,     0.620, -2.238],
      porsche_dakar:  [0,     0.505, -2.328],
      wrx:            [0,     0.455, -2.249],
      evo:            [0,     0.465, -2.285],
      fortuner:       [0,     0.790, -2.350],
      hilux:          [0,     0.465, -2.653],
      patrol_y61:     [0.375, 0.805, -2.393],
      lc100:          [0,     0.845, -2.494],
      rangerover:     [0,     0.855, -2.480],
      jeep_wrangler:  [0.560, 0.475, -2.263],
      mega_cruiser:   [0.240, 0.855, -2.489],
      uaz452:         [0.420, 0.785, -2.204],
      toyota_coaster: [0,     0.840, -3.506],
      jimny:          [0,     0.455, -1.686],
      toroferro_v10:  [0,     0.340, -2.298],
      toroferro_v12:  [0,     0.335, -2.508],
      dacia_sandero:  [0,     0.445, -2.069],
      delica:         [0,     0.730, -2.222],
      gtr_r35:        [0,     0.585, -2.377],
      humvee:         [0,     0.580, -2.504],
      humvee_recon:   [0,     0.580, -2.504],
      humvee_turret:  [0,     0.580, -2.504],
      stallion_gt:    [0,     0.550, -2.452],
      valford_tauron: [0,     0.420, -2.615],
      valford_v150:   [0,     0.490, -3.040],
      bowline_malibay:[0,     0.515, -2.455],
      bowline_silvano1500:[0, 0.480, -3.030],
      corsair_ss:     [0,     0.565, -2.475],
    };
    const fPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.15), plateMat);
    if (!spec.isTracked && !NO_FRONT_PLATE.has(vehicleId)) {
      const fp = FRONT_PLATE_POS[vehicleId] || [0, 0.48, halfLen + 0.18];
      fPlate.position.set(fp[0], fp[1], fp[2]);
      chassis.add(fPlate);
    }
    const rPlate = fPlate.clone();
    rPlate.rotation.y = Math.PI;
    if (!spec.isTracked) {
      const rp = REAR_PLATE_POS[vehicleId] || [0, 0.58, -halfLen - 0.12];
      rPlate.position.set(rp[0], rp[1], rp[2]);
      chassis.add(rPlate);
    }

    // HEADLIGHTS & GLOW SPRITES
    const glowWarmMat = new THREE.SpriteMaterial({
      map: this.getGlowTexture(false), color: 0xfff2c2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const glowCoolMat = new THREE.SpriteMaterial({
      map: this.getGlowTexture(true), color: 0xc2eeff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    });

    const _hasBespokeLights = (
      vehicleId === "hilux_aa" || vehicleId === "hilux_sam" ||
      vehicleId === "megacruiser_sam" || vehicleId === "pantsir_dev"
    );
    const hlGlows = [];
    for (const sx of [-1, 1]) {
      const sideLensMat = (sx < 0) ? matHeadlightL : matHeadlightR;
      if (!_hasBespokeLights && !spec.isTracked && !spec.isTonkMuseum && vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "adder_vx" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "dacia_sandero" && vehicleId !== "delica" && vehicleId !== "stallion_gt" && vehicleId !== "valford_v150" && vehicleId !== "valford_tauron" && vehicleId !== "corsair_ss" && vehicleId !== "bowline_silvano1500" && vehicleId !== "bowline_malibay") {
        if (roundHL) {
          const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 14), matChrome);
          bezel.rotation.x = Math.PI / 2; bezel.position.set(sx * hlSpread, hlY, hlZ); chassis.add(bezel);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), sideLensMat);
          lens.rotation.x = Math.PI / 2; lens.position.set(sx * hlSpread, hlY, hlZ + 0.01); chassis.add(lens);
        } else {
          const housing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.06), matChrome);
          housing.position.set(sx * hlSpread, hlY, hlZ); chassis.add(housing);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.15, 0.08), sideLensMat);
          lens.position.set(sx * hlSpread, hlY, hlZ + 0.01); chassis.add(lens);
        }
        const blk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.07), matBlinker);
        blk.position.set(sx * (hlSpread + 0.20), hlY, hlZ - 0.02); chassis.add(blk);
      }
    }

    // Taillights (Skip default square taillights on cars/tanks with bespoke LED taillights!)
    if (!_hasBespokeLights && !spec.isTracked && !spec.isSchreckensfurst && !spec.isTonkMuseum && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "adder_vx" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "dacia_sandero" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "nsx_typer" && vehicleId !== "delica" && vehicleId !== "stallion_gt" && vehicleId !== "valford_v150" && vehicleId !== "valford_tauron" && vehicleId !== "corsair_ss" && vehicleId !== "bowline_silvano1500" && vehicleId !== "bowline_malibay") {
      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightL);
      tlL.position.set(-halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlL);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.08), matTaillightR);
      tlR.position.set(halfW * 0.72, 0.72, -halfLen - 0.04); chassis.add(tlR);
    }
    if (!_hasBespokeLights && !spec.isTracked && !spec.isSchreckensfurst && !spec.isTonkMuseum && vehicleId !== "nsx_typer" && vehicleId !== "gtr_r35" && vehicleId !== "gr_gt" && vehicleId !== "adder_vx" && vehicleId !== "porsche_dakar" && vehicleId !== "wrx" && vehicleId !== "evo" && vehicleId !== "fortuner" && vehicleId !== "hilux" && vehicleId !== "patrol_y61" && vehicleId !== "lc100" && vehicleId !== "rangerover" && vehicleId !== "jeep_wrangler" && vehicleId !== "mega_cruiser" && vehicleId !== "uaz452" && vehicleId !== "toyota_coaster" && vehicleId !== "jimny" && vehicleId !== "toroferro_v10" && vehicleId !== "toroferro_v12" && vehicleId !== "dacia_sandero" && vehicleId !== "delica" && vehicleId !== "stallion_gt" && vehicleId !== "valford_v150" && vehicleId !== "valford_tauron" && vehicleId !== "corsair_ss" && vehicleId !== "bowline_silvano1500" && vehicleId !== "bowline_malibay") {
      const revL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), matReverse);
      revL.position.set(-halfW * 0.45, 0.72, -halfLen - 0.04); chassis.add(revL);
      const revR = revL.clone(); revR.position.x = halfW * 0.45; chassis.add(revR);
    }

    // DYNAMIC 3D ROOF GEOMETRY PROBE
    let detectedRoofY = (cockpitCfg && cockpitCfg.roofY) ? cockpitCfg.roofY : spec.bodyHeight;
    let detectedRoofFrontZ = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ - 0.34) : (halfLen * 0.12);
    let detectedRoofW = (cockpitCfg && cockpitCfg.cabW) ? (cockpitCfg.cabW * 0.78) : (spec.bodyWidth * 0.70);
    if (!spec.isTracked) {
      chassis.updateMatrixWorld(true);
      const invCh = new THREE.Matrix4().copy(chassis.matrixWorld).invert();
      const toCh = new THREE.Matrix4();
      const vp = new THREE.Vector3();
      const zMinCab = (cockpitCfg && cockpitCfg.seatZ !== undefined) ? (cockpitCfg.seatZ - 0.65) : (-halfLen * 0.45);
      const zMaxCab = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ + 0.12) : (halfLen * 0.45);
      let maxYFound = -999;
      const topPts = [];
      chassis.traverse((o) => {
        if (!o.isMesh || !o.geometry || !o.visible) return;
        const m0 = Array.isArray(o.material) ? o.material[0] : o.material;
        if (!m0 || m0.transparent || m0.depthWrite === false) return;
        const posA = o.geometry.getAttribute("position");
        if (!posA) return;
        toCh.multiplyMatrices(invCh, o.matrixWorld);
        const step = Math.max(1, Math.floor(posA.count / 90));
        for (let k = 0; k < posA.count; k += step) {
          vp.fromBufferAttribute(posA, k).applyMatrix4(toCh);
          if (Math.abs(vp.x) <= halfW * 0.68 && vp.z >= zMinCab && vp.z <= zMaxCab && vp.y > 0.75) {
            if (vp.y > maxYFound) maxYFound = vp.y;
            topPts.push([vp.x, vp.y, vp.z]);
          }
        }
      });
      if (maxYFound > 0.85 && maxYFound < 3.5) {
        detectedRoofY = maxYFound;
        let maxFrontZ = -999, maxAbsX = 0;
        for (let k = 0; k < topPts.length; k++) {
          const [px, py, pz] = topPts[k];
          if (py >= maxYFound - 0.085) {
            if (pz > maxFrontZ) maxFrontZ = pz;
            if (Math.abs(px) > maxAbsX) maxAbsX = Math.abs(px);
          }
        }
        if (maxFrontZ > -500) detectedRoofFrontZ = maxFrontZ - 0.04;
        if (maxAbsX > 0.35) detectedRoofW = Math.min(spec.bodyWidth * 0.76, maxAbsX * 1.88);
      }
    }

    // DETAILED CONTOURED SAFARI A-PILLAR SNORKEL
    const snorkelGroup = new THREE.Group();
    {
      const matSnorkPoly = new THREE.MeshStandardMaterial({ color: 0x1a1e23, roughness: 0.78, metalness: 0.14 });
      const matSnorkGrid = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.90, metalness: 0.25 });
      const matClamp     = new THREE.MeshStandardMaterial({ color: 0x9aa4b0, roughness: 0.32, metalness: 0.84 });

      const beltBaseY = (cockpitCfg && cockpitCfg.beltY) ? (cockpitCfg.beltY - 0.08) : 0.82;
      const baseZ = (cockpitCfg && cockpitCfg.windZ !== undefined) ? (cockpitCfg.windZ + 0.34) : (halfLen * 0.42);
      const topZ  = Math.min(baseZ - 0.14, detectedRoofFrontZ + 0.04);
      const baseX = halfW + 0.012;
      const topX  = Math.max(detectedRoofW * 0.5 + 0.045, halfW * 0.78);
      const topY  = detectedRoofY + 0.055;

      const fenderFlange = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.14), matSnorkPoly);
      fenderFlange.position.set(halfW - 0.008, beltBaseY - 0.06, baseZ + 0.18);
      snorkelGroup.add(fenderFlange);

      const p0 = new THREE.Vector3(baseX - 0.01, beltBaseY - 0.06, baseZ + 0.18);
      const p1 = new THREE.Vector3(baseX + 0.018, beltBaseY + 0.01, baseZ - 0.04);
      const p2 = new THREE.Vector3(topX + 0.025, topY - 0.08, topZ + 0.04);
      const p3 = new THREE.Vector3(topX + 0.025, topY + 0.04, topZ + 0.02);
      const snorkCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const snorkTube = new THREE.Mesh(new THREE.TubeGeometry(snorkCurve, 16, 0.042, 10, false), matSnorkPoly);
      snorkTube.castShadow = true;
      snorkelGroup.add(snorkTube);

      const midPt = snorkCurve.getPoint(0.62);
      const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.008, 6, 12), matClamp);
      clampRing.rotation.x = Math.PI / 2;
      clampRing.position.copy(midPt);
      snorkelGroup.add(clampRing);
      const bracketArm = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 0.032), matClamp);
      bracketArm.position.set(midPt.x - 0.045, midPt.y, midPt.z);
      snorkelGroup.add(bracketArm);

      const headGrp = new THREE.Group();
      headGrp.position.copy(p3);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.045, 0.05, 10), matClamp);
      collar.position.y = -0.02; headGrp.add(collar);
      const scoopBody = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.135, 0.19), matSnorkPoly);
      scoopBody.position.set(0, 0.065, 0.03); headGrp.add(scoopBody);
      const scoopCowl = new THREE.Mesh(new THREE.BoxGeometry(0.158, 0.028, 0.215), matSnorkPoly);
      scoopCowl.position.set(0, 0.135, 0.042); scoopCowl.rotation.x = 0.08; headGrp.add(scoopCowl);
      const ramGrill = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.105, 0.02), matSnorkGrid);
      ramGrill.position.set(0, 0.062, 0.122); headGrp.add(ramGrill);
      for (const gy of [-0.028, 0.0, 0.028]) {
        const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.128, 0.010, 0.026), matSnorkPoly);
        gBar.position.set(0, 0.062 + gy, 0.128); headGrp.add(gBar);
      }
      snorkelGroup.add(headGrp);
    }
    chassis.add(snorkelGroup);

    // DYNAMIC MILITARY & STANDARD BULLBARS / FRONT SHIELDS
    const bullbarGroup = new THREE.Group();
    {
      const fPlateRef = FRONT_PLATE_POS[vehicleId];
      const noseZ = fPlateRef ? fPlateRef[2] : Math.max(halfLen + 0.06, hlZ + 0.14);
      const bbZ = noseZ + 0.10;
      const bbW = spec.bodyWidth * 0.94;
      const halfW = bbW * 0.5;
      const effHlY = Number.isFinite(hlY) ? hlY : 0.78;
      const effHlSpread = Number.isFinite(hlSpread) ? hlSpread : (halfW * 0.68);
      const hlInnerX = Math.max(0.20, Math.min(halfW * 0.56, effHlSpread - 0.21));
      const hlOuterX = Math.min(halfW - 0.02, Math.max(hlInnerX + 0.24, effHlSpread + 0.19));
      const beamH = 0.16;
      const beamY = Math.max(0.32, effHlY - 0.24);
      const topBarY = effHlY + 0.15;
      const guardH = Math.max(0.26, topBarY - (beamY + beamH * 0.35));

      const isMilBullbar = !!(
        spec.isTracked ||
        vehicleId === "humvee" || vehicleId === "btr80" || vehicleId === "maz537" ||
        vehicleId === "kamaz" || vehicleId === "bm21" || vehicleId === "uaz452" ||
        vehicleId === "mega_cruiser" || vehicleId === "komodo_std" ||
        vehicleId === "komodo_recon" || vehicleId === "komodo_turret"
      );

      const matBbBody = isMilBullbar
        ? new THREE.MeshStandardMaterial({ color: 0x2a3128, roughness: 0.76, metalness: 0.42 })
        : new THREE.MeshStandardMaterial({ color: 0x191d22, roughness: 0.38, metalness: 0.68 });
      const matBbAccent = isMilBullbar
        ? new THREE.MeshStandardMaterial({ color: 0x1a1e1a, roughness: 0.88, metalness: 0.22 })
        : new THREE.MeshStandardMaterial({ color: 0xbec7d2, roughness: 0.30, metalness: 0.78 });
      const matBbTow = new THREE.MeshStandardMaterial({ color: 0xc92a2a, roughness: 0.45, metalness: 0.35 });
      const matBbPad = new THREE.MeshLambertMaterial({ color: 0x111316 });

      const addTube = (x1, y1, z1, x2, y2, z2, r, mat) => {
        const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
        const len = Math.hypot(dx, dy, dz);
        if (len < 0.005) return;
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
        m.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
        bullbarGroup.add(m);
        return m;
      };

      for (const sx of [-1, 1]) {
        const brk = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.075, 0.22), matBbBody);
        brk.position.set(sx * hlInnerX, beamY, bbZ - 0.11);
        bullbarGroup.add(brk);
      }

      if (isMilBullbar) {
        const centerBeam = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 2.15, beamH * 1.15, 0.18), matBbBody);
        centerBeam.position.set(0, beamY, bbZ + 0.02);
        bullbarGroup.add(centerBeam);

        const wingW = Math.max(0.18, halfW - hlInnerX);
        for (const sx of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW + 0.06, beamH, 0.15), matBbBody);
          wing.position.set(sx * (hlInnerX + wingW * 0.48), beamY, bbZ - 0.03);
          wing.rotation.y = sx * 0.22;
          bullbarGroup.add(wing);

          const stan = new THREE.Mesh(new THREE.BoxGeometry(0.075, guardH + 0.12, 0.12), matBbBody);
          stan.position.set(sx * hlInnerX, beamY + guardH * 0.5, bbZ + 0.04);
          bullbarGroup.add(stan);
          const pad = new THREE.Mesh(new THREE.BoxGeometry(0.062, guardH + 0.06, 0.045), matBbPad);
          pad.position.set(sx * hlInnerX, beamY + guardH * 0.5, bbZ + 0.11);
          bullbarGroup.add(pad);

          const shackleBase = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.05), matBbAccent);
          shackleBase.position.set(sx * (hlInnerX * 0.62), beamY - 0.01, bbZ + 0.12);
          bullbarGroup.add(shackleBase);
          const dRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.013, 6, 12), matBbTow);
          dRing.position.set(sx * (hlInnerX * 0.62), beamY - 0.04, bbZ + 0.145);
          dRing.rotation.y = Math.PI * 0.5;
          bullbarGroup.add(dRing);

          const hlSpan = Math.max(0.14, hlOuterX - hlInnerX);
          const topWing = new THREE.Mesh(new THREE.BoxGeometry(hlSpan + 0.04, 0.042, 0.055), matBbBody);
          topWing.position.set(sx * (hlInnerX + hlSpan * 0.5), topBarY, bbZ - 0.01);
          topWing.rotation.y = sx * 0.14;
          bullbarGroup.add(topWing);

          const outerPost = new THREE.Mesh(new THREE.BoxGeometry(0.045, guardH + 0.04, 0.055), matBbBody);
          outerPost.position.set(sx * hlOuterX, beamY + guardH * 0.52, bbZ - 0.045);
          bullbarGroup.add(outerPost);
        }

        const cTop = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 2.04, 0.052, 0.065), matBbBody);
        cTop.position.set(0, topBarY + 0.02, bbZ + 0.04);
        bullbarGroup.add(cTop);
        const cMid = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 2.0, 0.036, 0.048), matBbAccent);
        cMid.position.set(0, beamY + guardH * 0.48, bbZ + 0.05);
        bullbarGroup.add(cMid);

        const skid = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 1.9, 0.035, 0.34), matBbAccent);
        skid.position.set(0, Math.max(0.16, beamY - 0.13), bbZ - 0.08);
        skid.rotation.x = -0.48;
        bullbarGroup.add(skid);
      } else {
        const centerBar = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 2.1, beamH * 0.92, 0.14), matBbBody);
        centerBar.position.set(0, beamY, bbZ + 0.01);
        bullbarGroup.add(centerBar);
        const fairlead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.062, 0.032), matChrome);
        fairlead.position.set(0, beamY, bbZ + 0.085);
        bullbarGroup.add(fairlead);
        const fairSlot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.038), matBbPad);
        fairSlot.position.set(0, beamY, bbZ + 0.088);
        bullbarGroup.add(fairSlot);

        const skid = new THREE.Mesh(new THREE.BoxGeometry(hlInnerX * 1.75, 0.028, 0.30), matBbAccent);
        skid.position.set(0, Math.max(0.14, beamY - 0.11), bbZ - 0.07);
        skid.rotation.x = -0.52;
        bullbarGroup.add(skid);

        const wingW = Math.max(0.16, halfW - hlInnerX);
        for (const sx of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(wingW + 0.04, beamH * 0.78, 0.12), matBbBody);
          wing.position.set(sx * (hlInnerX + wingW * 0.46), beamY, bbZ - 0.035);
          wing.rotation.y = sx * 0.24;
          bullbarGroup.add(wing);

          const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.010, 6, 10), matBbTow);
          hook.position.set(sx * (hlInnerX * 0.68), beamY - 0.055, bbZ + 0.07);
          hook.rotation.y = Math.PI * 0.5;
          bullbarGroup.add(hook);
        }

        const aTopX = hlInnerX * 0.78;
        const aTopY = topBarY + 0.04;
        const tubeR = 0.028;
        addTube(-hlInnerX, beamY + 0.04, bbZ + 0.02, -aTopX, aTopY, bbZ + 0.04, tubeR, matBbBody);
        addTube( hlInnerX, beamY + 0.04, bbZ + 0.02,  aTopX, aTopY, bbZ + 0.04, tubeR, matBbBody);
        addTube(-aTopX, aTopY, bbZ + 0.04, aTopX, aTopY, bbZ + 0.04, tubeR, matBbBody);
        addTube(-hlInnerX * 0.94, beamY + 0.11, bbZ + 0.03, hlInnerX * 0.94, beamY + 0.11, bbZ + 0.03, 0.018, matBbBody);

        for (const sx of [-1, 1]) {
          addTube(sx * (hlInnerX * 0.88), topBarY, bbZ + 0.03, sx * hlOuterX, topBarY - 0.02, bbZ - 0.04, 0.022, matBbBody);
          addTube(sx * hlOuterX, topBarY - 0.02, bbZ - 0.04, sx * hlOuterX, beamY + 0.02, bbZ - 0.06, 0.022, matBbBody);
        }

        const fogSpread = Math.min(0.19, hlInnerX * 0.52);
        const fogY = beamY + 0.145;
        const matFogLens = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
        for (const sx of [-1, 1]) {
          const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.048, 0.062, 10), matBbBody);
          pod.rotation.x = Math.PI * 0.5;
          pod.position.set(sx * fogSpread, fogY, bbZ + 0.045);
          bullbarGroup.add(pod);
          const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 10), matFogLens);
          lens.rotation.x = Math.PI * 0.5;
          lens.position.set(sx * fogSpread, fogY, bbZ + 0.075);
          bullbarGroup.add(lens);
        }
      }
      this._optimizeStaticChassis(bullbarGroup);
    }
    chassis.add(bullbarGroup);

    const lightbarGroup = new THREE.Group();
    const matLedStrip = new THREE.MeshBasicMaterial({ color: 0x334455 });
    const ledGlow = new THREE.Sprite(glowCoolMat);
    ledGlow.visible = false;
    let tankSearchBeam = null;

    const isT72CmdSpot = (spec.id === "t72" && p140RwsGunPitch);
    const isTurretSearchlight = (spec.isTracked && !spec.isSchreckensfurst && !isT72CmdSpot && (tankTurretPivot || shilkaTurretPivot));
    if (isT72CmdSpot) {
      // Use T-72's own MG-mounted cmdSpotlight as its active searchlight (#82)
      ledGlow.position.set(0, 0.03, 0.16);
      ledGlow.scale.set(1.4, 1.4, 1);
      lightbarGroup.add(ledGlow);
      p140RwsGunPitch.add(lightbarGroup);
    } else if (isTurretSearchlight) {
      const hostPivot = tankTurretPivot || shilkaTurretPivot;
      const matArmorSL = new THREE.MeshStandardMaterial({ color: 0x263120, roughness: 0.80, metalness: 0.35 });
      const matGrillSL = new THREE.MeshStandardMaterial({ color: 0x161a18, roughness: 0.65, metalness: 0.72 });
      const sx = tankTurretPivot ? 0.82 : 0.88;
      const sy = tankTurretPivot ? 0.66 : 0.76;
      const sz = tankTurretPivot ? 1.56 : 1.05;

      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.22), matArmorSL);
      ped.position.set(sx, sy - 0.16, sz - 0.04); lightbarGroup.add(ped);
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.16), matGrillSL);
      yoke.position.set(sx, sy - 0.04, sz); lightbarGroup.add(yoke);

      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.36, 16), matArmorSL);
      drum.rotation.x = Math.PI / 2; drum.position.set(sx, sy + 0.16, sz); drum.castShadow = true; lightbarGroup.add(drum);
      const hoodRim = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.28, 0.16, 16, 1, true), matGrillSL);
      hoodRim.rotation.x = Math.PI / 2; hoodRim.position.set(sx, sy + 0.16, sz + 0.22); lightbarGroup.add(hoodRim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.245, 16), matLedStrip);
      lens.position.set(sx, sy + 0.16, sz + 0.19); lightbarGroup.add(lens);
      for (const ly of [-0.11, 0, 0.11]) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.022, 0.05), matGrillSL);
        slat.position.set(sx, sy + 0.16 + ly, sz + 0.23); lightbarGroup.add(slat);
      }

      ledGlow.position.set(sx, sy + 0.16, sz + 0.36);
      ledGlow.scale.set(2.4, 2.4, 1);
      lightbarGroup.add(ledGlow);

      hostPivot.add(lightbarGroup);
    } else if (spec.isSchreckensfurst && tankTurretPivot) {
      // Sleek low-profile integrated electro-optical LED bar flush with upper turret brow
      const lbHousing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.08), matMetal);
      lbHousing.position.set(0, 0.84, 1.62); lightbarGroup.add(lbHousing);
      const lbLens = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.032, 0.03), matLedStrip);
      lbLens.position.set(0, 0.84, 1.66); lightbarGroup.add(lbLens);
      ledGlow.position.set(0, 0.84, 1.74);
      ledGlow.scale.set(1.8, 0.9, 1);
      lightbarGroup.add(ledGlow);
      tankTurretPivot.add(lightbarGroup);
    } else {
      const lbW = Math.max(0.86, Math.min(spec.bodyWidth * 0.72, detectedRoofW * 0.86));
      const lbY = detectedRoofY + 0.068;
      const lbZ = detectedRoofFrontZ;
      const lbHousing = new THREE.Mesh(new THREE.BoxGeometry(lbW, 0.078, 0.11), matMetal);
      lbHousing.position.set(0, lbY, lbZ); lightbarGroup.add(lbHousing);
      const lbLens = new THREE.Mesh(new THREE.BoxGeometry(lbW - 0.05, 0.048, 0.036), matLedStrip);
      lbLens.position.set(0, lbY, lbZ + 0.052); lightbarGroup.add(lbLens);
      for (const sx of [-1, 1]) {
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.085, 0.075), matMetal);
        foot.position.set(sx * (lbW * 0.46), detectedRoofY + 0.028, lbZ - 0.01);
        lightbarGroup.add(foot);
      }
      ledGlow.position.set(0, lbY, lbZ + 0.14);
      ledGlow.scale.set(2.6, 1.4, 1);
      lightbarGroup.add(ledGlow);
      chassis.add(lightbarGroup);
    }

    let spotL = null, spotR = null, ledSpot = null, remoteHeadLight = null;
    if (!isStaticProp) {
      if (isLocal) {
        spotL = new THREE.SpotLight(0xfff6dc, 0, 175, Math.PI / 3.35, 0.78, 1.12);
        spotL.position.set(0, hlY + 0.34, hlZ + 0.35);
        spotL.target.position.set(0, -0.85, hlZ + 52);
        chassis.add(spotL); chassis.add(spotL.target);
        spotR = null;

        const ledHost = lightbarGroup.parent || chassis;
        if (isT72CmdSpot) {
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 235, Math.PI / 5.2, 0.36, 0.85);
          ledSpot.position.set(0, 0.03, 0.18);
          ledSpot.target.position.set(0, -1.8, 64);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else if (isTurretSearchlight) {
          const sx = tankTurretPivot ? 0.82 : 0.88, sy = tankTurretPivot ? 0.82 : 0.92, sz = tankTurretPivot ? 1.82 : 1.30;
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 235, Math.PI / 5.2, 0.36, 0.85);
          ledSpot.position.set(sx, sy, sz);
          ledSpot.target.position.set(sx, sy - 2.4, sz + 64);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else if (spec.isSchreckensfurst && tankTurretPivot) {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 210, Math.PI / 3.4, 0.38, 0.88);
          ledSpot.position.set(0, 0.86, 1.72);
          ledSpot.target.position.set(0, -1.6, 56);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 175, Math.PI / 2.9, 0.4, 0.92);
          ledSpot.position.set(0, detectedRoofY + 0.12, detectedRoofFrontZ + 0.10);
          ledSpot.target.position.set(0, -1.2, halfLen + 48);
          chassis.add(ledSpot); chassis.add(ledSpot.target);
        }
      } else {
        remoteHeadLight = new THREE.PointLight(0xfff2cc, 0, 42, 1.3);
        remoteHeadLight.position.set(0, hlY + 0.4, hlZ + 3.2);
        chassis.add(remoteHeadLight);

        const ledHost = lightbarGroup.parent || chassis;
        if (isT72CmdSpot) {
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 195, Math.PI / 5.0, 0.38, 0.90);
          ledSpot.position.set(0, 0.03, 0.18);
          ledSpot.target.position.set(0, -1.8, 58);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else if (isTurretSearchlight) {
          const sx = tankTurretPivot ? 0.82 : 0.88, sy = tankTurretPivot ? 0.82 : 0.92, sz = tankTurretPivot ? 1.82 : 1.30;
          ledSpot = new THREE.SpotLight(0xe6f7ff, 0, 195, Math.PI / 5.0, 0.38, 0.90);
          ledSpot.position.set(sx, sy, sz);
          ledSpot.target.position.set(sx, sy - 2.4, sz + 58);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else if (spec.isSchreckensfurst && tankTurretPivot) {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 175, Math.PI / 3.4, 0.40, 0.92);
          ledSpot.position.set(0, 0.86, 1.72);
          ledSpot.target.position.set(0, -1.6, 52);
          ledHost.add(ledSpot); ledHost.add(ledSpot.target);
        } else {
          ledSpot = new THREE.SpotLight(0xd9f2ff, 0, 145, Math.PI / 3.0, 0.42, 0.95);
          ledSpot.position.set(0, detectedRoofY + 0.14, detectedRoofFrontZ + 0.10);
          ledSpot.target.position.set(0, -1.2, halfLen + 45);
          chassis.add(ledSpot); chassis.add(ledSpot.target);
        }
      }
    }

    const cargoBay = this._getCargoBayLayout(vehicleId, spec);
    const cargoGroup = new THREE.Group();
    cargoGroup.position.set(cargoBay.x, cargoBay.y, cargoBay.z);
    chassis.add(cargoGroup);
    const cargoMeshes = [], strapMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const strapGroup = new THREE.Group(); cargoGroup.add(strapGroup);

    const engLayout = this._getEngineLayout(vehicleId, spec, hoodPivot);
    const staticEngMeshes = [];
    if (!spec.isTracked) {
      const engineBlock = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.86, engLayout.engH * 0.80, engLayout.engL * 0.84),
        matEngineBlk
      );
      engineBlock.position.set(0, engLayout.engY, engLayout.engZ);
      chassis.add(engineBlock);
      staticEngMeshes.push(engineBlock);
      const valveCover = new THREE.Mesh(
        new THREE.BoxGeometry(engLayout.engW * 0.64, 0.08, engLayout.engL * 0.70),
        matSpring
      );
      valveCover.position.set(0, engLayout.engY + engLayout.engH * 0.42, engLayout.engZ);
      chassis.add(valveCover);
      staticEngMeshes.push(valveCover);
    }

    const engineBay = isStaticProp ? null : this._buildEngineBay(vehicleId, vState, spec, hoodPivot, engLayout);
    if (engineBay) chassis.add(engineBay);

    const xrayGroup = new THREE.Group();
    xrayGroup.visible = false;
    chassis.add(xrayGroup);

    const makeXrayMat = (baseHex = 0x2de08b, opacity = 0.92) => new THREE.MeshStandardMaterial({
      color: baseHex,
      emissive: baseHex,
      emissiveIntensity: 0.42,
      roughness: 0.36,
      metalness: 0.28,
      transparent: opacity < 0.99,
      opacity,
      depthTest: true,
      depthWrite: opacity >= 0.65
    });
    const matXrayEdge = new THREE.LineBasicMaterial({ color: 0xdff8ff, transparent: true, opacity: 0.30, depthWrite: false });
    const addXrayEdges = (mesh) => {
      try {
        const edge = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), matXrayEdge);
        edge.renderOrder = 22;
        mesh.add(edge);
      } catch (e) {}
    };

    const xrayParts = {};
    const xrayCrew = {};
    const xrayMeshes = [];
    const xrayModMap = {
      engine: "engine_swap", radiator: "radiator", intercooler: "intercooler",
      gearbox: "gearboxGears", transfer: "transferCase", driveshaft: "driveshaft",
      tieRods: "tieRods", crankshaft: "crankshaft", rearAxle: "driveshaft", springs: "coilSprings",
      shockFL: "shockFL", shockFR: "shockFR", shockRL: "shockRL", shockRR: "shockRR",
      brakes: "brakeSystem", trackL: "trackL", trackR: "trackR"
    };
    const regXMesh = (mesh, modId, order = 20) => {
      mesh.renderOrder = order;
      mesh.userData.xrayModId = modId;
      xrayMeshes.push(mesh);
      return mesh;
    };
    const addXPart = (key, geo, px, py, pz, rx = 0, rz = 0, withEdges = true) => {
      const mat = makeXrayMat(0x2de08b, 0.92);
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      if (withEdges) addXrayEdges(m);
      regXMesh(m, xrayModMap[key] || key, 20);
      xrayGroup.add(m);
      xrayParts[key] = mat;
      return m;
    };

    if ((spec.isSchreckensfurst || spec.isTonkMuseum) && p140XrayAnim) {
      if (p140XrayAnim.xrayRoot) {
        p140XrayAnim.xrayRoot.visible = true;
        xrayGroup.add(p140XrayAnim.xrayRoot);
      }
      if (p140XrayAnim.turX) {
        p140XrayAnim.turX.visible = true;
        xrayGroup.add(p140XrayAnim.turX);
      }
      if (p140XrayAnim.partMats) {
        const pm = p140XrayAnim.partMats;
        if (pm.engine)     xrayParts.engine     = pm.engine;
        if (pm.gearbox)    xrayParts.gearbox    = pm.gearbox;
        if (pm.radiator)   xrayParts.radiator   = pm.radiator;
        if (pm.fuel)       xrayParts.fuel       = pm.fuel;
        if (pm.turretRing) xrayParts.turretRing = pm.turretRing;
      }
    } else if (spec.isSchreckensfurst) {
      addXPart("engine",      new THREE.BoxGeometry(1.56, 0.62, 1.58), 0, 1.08, 1.88);
      addXPart("radiator",    new THREE.BoxGeometry(1.88, 0.14, 0.88), 0, 1.32, 2.58);
      addXPart("intercooler", new THREE.BoxGeometry(1.54, 0.20, 0.36), 0, 1.06, 2.86);
      addXPart("gearbox",     new THREE.BoxGeometry(1.74, 0.38, 0.54), 0, 0.98, 2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.30, 0.34), 0, 0.96, 3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 1.00, 2.42, Math.PI / 2, 0, false);

      const capX = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.86, 2.25), makeXrayMat(0x00d8ff, 0.38));
      capX.position.set(0, 1.18, -2.15); addXrayEdges(capX); regXMesh(capX, "crewCapsule", 20); xrayGroup.add(capX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      const nTorsion1 = Math.min(7, Math.floor((spec.wheels ? spec.wheels.length : 0) / 2));
      for (let k = 0; k < nTorsion1; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 3.18, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.80, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const turX = new THREE.Group();
      if (tankTurretPivot) turX.position.copy(tankTurretPivot.position);
      else turX.position.set(0, 1.68, -0.38);
      xrayGroup.add(turX);

      const matBreech = makeXrayMat(0x2de08b, 0.94);
      const matRack   = makeXrayMat(0xffbe0b, 0.92);
      const matRam    = makeXrayMat(0x00f5ff, 0.92);

      const gunPivotX = new THREE.Group();
      if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
      else gunPivotX.position.set(0, 0.48, 2.08);
      turX.add(gunPivotX);

      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 1.25), matBreech);
      breechX.position.set(0, 0, -0.68); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 6.2, 10), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.87); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

      const rackShells = [];
      for (let r = 0; r < 40; r++) {
        const row = Math.floor(r / 10), col = r % 10;
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 1.12, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.855 + col * 0.19, 0.28 + row * 0.145, -1.56);
        regXMesh(sh, "ammoRack", 20); turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.074, 1.28, 8), makeXrayMat(0xff5a1f, 0.96));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.25); ramShell.visible = false; ramShell.renderOrder = 22; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.45), matRam);
      ramRod.position.set(0, 0.46, -2.05); ramRod.renderOrder = 21; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isHarimau) {
      addXPart("engine",      new THREE.BoxGeometry(1.48, 0.68, 1.35), 0, 1.04, -1.85);
      addXPart("radiator",    new THREE.BoxGeometry(1.85, 0.16, 0.95), 0, 1.44, -2.42);
      addXPart("intercooler", new THREE.BoxGeometry(1.20, 0.26, 0.42), 0, 1.12, -1.18);
      addXPart("gearbox",     new THREE.BoxGeometry(1.82, 0.42, 0.56), 0, 0.98, -2.76);
      addXPart("transfer",    new THREE.BoxGeometry(2.48, 0.32, 0.36), 0, 0.94, -3.04);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.98, -2.35, Math.PI / 2, 0, false);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      const nTorsion2 = Math.min(6, Math.floor((spec.wheels ? spec.wheels.length : 0) / 2));
      for (let k = 0; k < nTorsion2; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.74, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.76, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const turX = new THREE.Group();
      if (tankTurretPivot) turX.position.copy(tankTurretPivot.position);
      else turX.position.set(0, 1.56, 0.14);
      xrayGroup.add(turX);

      const matBreech = makeXrayMat(0x2de08b, 0.94);
      const matRack   = makeXrayMat(0xffbe0b, 0.92);
      const matRam    = makeXrayMat(0x00f5ff, 0.92);

      const gunPivotX = new THREE.Group();
      if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
      else gunPivotX.position.set(0, 0.46, 1.56);
      turX.add(gunPivotX);

      const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 1.08), matBreech);
      breechX.position.set(0, 0, -0.65); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
      const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 5.2, 10), matBreech);
      barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.35); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

      const rackShells = [];
      for (let r = 0; r < 12; r++) {
        const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.98, 6), matRack);
        sh.rotation.x = Math.PI / 2;
        sh.position.set(-0.77 + r * 0.14, 0.48, -1.68);
        regXMesh(sh, "ammoRack", 20); turX.add(sh); rackShells.push(sh);
      }
      const ramShell = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 1.04, 8), makeXrayMat(0xff5a1f, 0.96));
      ramShell.rotation.x = Math.PI / 2; ramShell.position.set(0, 0.46, -1.15); ramShell.visible = false; ramShell.renderOrder = 22; turX.add(ramShell);
      const ramRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.25), matRam);
      ramRod.position.set(0, 0.46, -1.95); ramRod.renderOrder = 21; turX.add(ramRod);
      p140XrayAnim = { turX, gunPivotX, breechX, rackShells, ramShell, ramRod };
    } else if (spec.isShilka) {
      addXPart("engine",      new THREE.BoxGeometry(1.22, 0.56, 1.04), 0, 0.98, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.52, 0.14, 0.86), 0, 1.34, -2.26);
      addXPart("intercooler", new THREE.CylinderGeometry(0.24, 0.24, 0.44, 12), 0.62, 1.02, -1.60, Math.PI / 2, 0, false);
      addXPart("gearbox",     new THREE.BoxGeometry(1.46, 0.36, 0.46), 0, 0.94, -2.62);
      addXPart("transfer",    new THREE.BoxGeometry(2.12, 0.28, 0.32), 0, 0.90, -2.88);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.08, 0.08, 0.60, 8), 0, 0.94, -2.20, Math.PI / 2, 0, false);

      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.44), makeXrayMat(0x64d2ff, 0.58));
      drvSeatX.position.set(-0.42, 0.98, 1.78); addXrayEdges(drvSeatX); regXMesh(drvSeatX, "driver", 20); xrayGroup.add(drvSeatX);
      const apuX = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.40, 0.76), makeXrayMat(0x00d8ff, 0.68));
      apuX.position.set(0.52, 0.98, 1.62); addXrayEdges(apuX); regXMesh(apuX, "radarApu", 20); xrayGroup.add(apuX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.88), makeXrayMat(0x3a86ff, 0.65));
      fuelX.position.set(0.62, 0.96, -0.92); addXrayEdges(fuelX); regXMesh(fuelX, "fuelTank", 20); xrayGroup.add(fuelX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      const nTorsion3 = Math.min(6, Math.floor((spec.wheels ? spec.wheels.length : 0) / 2));
      for (let k = 0; k < nTorsion3; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 2.46, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.70, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const matTurX  = makeXrayMat(0x2de08b, 0.92);
      const matAmmoX = makeXrayMat(0xffbe0b, 0.88);
      const matRadX  = makeXrayMat(0x00e5ff, 0.86);

      const turX = new THREE.Group();
      if (shilkaTurretPivot) turX.position.copy(shilkaTurretPivot.position);
      else turX.position.set(0, 1.48, -0.05);
      xrayGroup.add(turX);

      const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.045, 8, 22), matRadX);
      tRing.rotation.x = Math.PI / 2; tRing.position.y = 0.04; regXMesh(tRing, "turretRing", 20); turX.add(tRing);

      const ammoBoxesX = [];
      for (const sx of [-1, 1]) {
        const boxX = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.84), matAmmoX);
        boxX.position.set(sx * 0.84, 0.34, -0.18); addXrayEdges(boxX); regXMesh(boxX, "ammoRack", 20); turX.add(boxX);
        ammoBoxesX.push(boxX);
      }
      const radarCabX = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.56), matRadX);
      radarCabX.position.set(0, 0.38, -0.78); addXrayEdges(radarCabX); regXMesh(radarCabX, "radar", 20); turX.add(radarCabX);

      const radarX = new THREE.Group();
      if (shilkaRadarDish) radarX.position.copy(shilkaRadarDish.position);
      else radarX.position.set(0, 1.56, -0.94);
      const dishCoreX = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.14, 14), matRadX);
      dishCoreX.rotation.x = Math.PI / 2; regXMesh(dishCoreX, "radar", 20); radarX.add(dishCoreX);
      const feedX = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.50, 8), matRadX);
      feedX.rotation.x = Math.PI / 2; feedX.position.z = 0.28; feedX.renderOrder = 20; radarX.add(feedX);
      turX.add(radarX);

      const gunX = new THREE.Group();
      if (shilkaGunPitch) gunX.position.copy(shilkaGunPitch.position);
      else gunX.position.set(0, 0.44, 0.88);
      turX.add(gunX);

      const barrelsX = [];
      const bOffsetsX = [[-0.34, 0.12], [0.34, 0.12], [-0.34, -0.12], [0.34, -0.12]];
      for (const [bx, by] of bOffsetsX) {
        const bGrpX = new THREE.Group();
        bGrpX.position.set(bx, by, 0);
        const breech = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.56), matTurX);
        breech.position.z = -0.12; addXrayEdges(breech); regXMesh(breech, "gunBreech", 21); bGrpX.add(breech);
        const brl = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 2.38, 8), matTurX);
        brl.rotation.x = Math.PI / 2; brl.position.z = 1.32; regXMesh(brl, "gunBarrel", 20); bGrpX.add(brl);
        gunX.add(bGrpX);
        barrelsX.push(bGrpX);
      }
      shilkaXrayAnim = { turX, gunX, radarX, barrelsX, ammoBoxesX };
    } else if (spec.isTracked) {
      addXPart("engine",      new THREE.BoxGeometry(1.42, 0.68, 1.15), 0, 1.02, -1.78);
      addXPart("radiator",    new THREE.BoxGeometry(1.78, 0.16, 0.96), 0, 1.44, -2.35);
      addXPart("intercooler", new THREE.CylinderGeometry(0.30, 0.30, 0.48, 12), 0.74, 1.12, -1.52, Math.PI / 2, 0, false);
      addXPart("gearbox",     new THREE.BoxGeometry(1.88, 0.44, 0.52), 0, 0.96, -2.74);
      addXPart("transfer",    new THREE.BoxGeometry(2.58, 0.34, 0.36), 0, 0.94, -3.02);
      addXPart("driveshaft",  new THREE.CylinderGeometry(0.09, 0.09, 0.72, 8), 0, 0.96, -2.32, Math.PI / 2, 0, false);

      const glacisX = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.16, 1.45), makeXrayMat(0x4cc9f0, 0.42));
      glacisX.position.set(0, 1.24, 2.55); glacisX.rotation.x = 0.24; addXrayEdges(glacisX); regXMesh(glacisX, "armor", 20); xrayGroup.add(glacisX);
      const fuelX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.98), makeXrayMat(0x3a86ff, 0.65));
      fuelX.position.set(0.78, 1.04, 2.02); addXrayEdges(fuelX); regXMesh(fuelX, "fuelTank", 20); xrayGroup.add(fuelX);
      const drvSeatX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.50), makeXrayMat(0x64d2ff, 0.58));
      drvSeatX.position.set(0, 1.06, 1.92); addXrayEdges(drvSeatX); regXMesh(drvSeatX, "driver", 20); xrayGroup.add(drvSeatX);

      const torsionMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.tieRods = torsionMat;
      const nTorsion4 = Math.min(6, Math.floor((spec.wheels ? spec.wheels.length : 0) / 2));
      for (let k = 0; k < nTorsion4; k++) {
        const tz = spec.wheels[k * 2].z;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.86, 6), torsionMat);
        bar.rotation.z = Math.PI / 2; bar.position.set(0, 0.74, tz);
        regXMesh(bar, "tieRods", 20); xrayGroup.add(bar);
      }

      const matShellWar = makeXrayMat(0xffbe0b, 0.94);
      const matShellChg = makeXrayMat(0xff6b35, 0.92);
      const matLoaderSt = makeXrayMat(0x00e5ff, 0.86);
      const matBreechX  = makeXrayMat(0x2de08b, 0.94);

      if (spec.id === "tos1a") {
        // TOS-1A carries no tank gun/carousel — its 24x 220mm thermobaric rocket pod X-Ray is built in gradXrayAnim below!
        const drvRingX = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.065, 8, 24), matLoaderSt);
        drvRingX.rotation.x = Math.PI / 2; drvRingX.position.set(0, 1.48, 0.06);
        regXMesh(drvRingX, "turretRing", 20); xrayGroup.add(drvRingX);
      } else if (spec.id === "spg_koalitsiya") {
        // 2S35 Koalitsiya-SV Unmanned Turret X-Ray: 32-round Rear Bustle 152mm Autoloader + Twin Pneumatic Rammer + 2A88 152mm Breech & Recoil Cylinders!
        const turretXray = new THREE.Group();
        if (tankTurretPivot) turretXray.position.copy(tankTurretPivot.position);
        else turretXray.position.set(0, 1.44, -0.42);
        xrayGroup.add(turretXray);

        const gunPivotX = new THREE.Group();
        if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
        else gunPivotX.position.set(0, 0.94, 2.08);
        turretXray.add(gunPivotX);

        const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.56, 1.38), matBreechX);
        breechX.position.set(0, 0, -0.78); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
        for (const rx of [-0.24, 0.24]) {
          const recX = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 2.15, 8), matLoaderSt);
          recX.rotation.x = Math.PI / 2; recX.position.set(rx, -0.26, 1.25); regXMesh(recX, "gunBreech", 20); gunPivotX.add(recX);
        }
        const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.132, 7.6, 10), matBreechX);
        barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 4.10); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

        // Rear Bustle 152mm Shell & Modular Propellant Cassette (32 rounds: 2 racks x 16)
        const carouselRotor = new THREE.Group();
        turretXray.add(carouselRotor);
        const carouselShells = [];
        for (let r = 0; r < 32; r++) {
          const side = (r % 2 === 0) ? -1 : 1;
          const idx = Math.floor(r / 2);
          const col = idx % 4;
          const row = Math.floor(idx / 4);
          const slot = new THREE.Group();
          const sx = side * (0.38 + col * 0.23);
          const sy = 0.52 + row * 0.24;
          const sz = -2.15;
          const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.072, 0.72, 6), matShellWar);
          proj.rotation.x = Math.PI / 2; proj.position.set(sx, sy, sz + 0.34); regXMesh(proj, "ammoRack", 20); slot.add(proj);
          const chg = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.52, 6), matShellChg);
          chg.rotation.x = Math.PI / 2; chg.position.set(sx, sy, sz - 0.34); regXMesh(chg, "ammoRack", 20); slot.add(chg);
          carouselRotor.add(slot);
          carouselShells.push(slot);
        }
        // Pneumatic Autoloader Feed Tray + Rammer
        const hoistGrp = new THREE.Group();
        hoistGrp.position.set(0, 0.62, -0.58);
        const hoistTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 1.25), matLoaderSt);
        hoistTray.renderOrder = 21; hoistGrp.add(hoistTray);
        const liftProj = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.74, 8), matShellWar);
        liftProj.rotation.x = Math.PI / 2; liftProj.position.set(0, 0.11, 0.24); liftProj.renderOrder = 22; hoistGrp.add(liftProj);
        const liftChg = new THREE.Mesh(new THREE.CylinderGeometry(0.070, 0.070, 0.52, 8), matShellChg);
        liftChg.rotation.x = Math.PI / 2; liftChg.position.set(0, 0.11, -0.38); liftChg.renderOrder = 22; hoistGrp.add(liftChg);
        hoistGrp.visible = false;
        turretXray.add(hoistGrp);

        const rammerRod = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 1.35), matLoaderSt);
        rammerRod.position.set(0, 0.90, -1.25); rammerRod.renderOrder = 21; turretXray.add(rammerRod);
        const spentStub = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.076, 0.18, 8), makeXrayMat(0xff3b5c, 0.95));
        spentStub.rotation.x = Math.PI / 2; spentStub.visible = false; spentStub.renderOrder = 22; turretXray.add(spentStub);

        tankXrayAnim = { carouselRotor, carouselShells, turretXray, gunPivotX, breechX, hoistGrp, liftProj, liftChg, rammerRod, spentStub, spinAngle: 0, isBustle: true };
      } else {
        const carouselBase = new THREE.Group();
        carouselBase.position.set(0, 0.96, 0.16);
        xrayGroup.add(carouselBase);

        const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.055, 8, 24), matLoaderSt);
        ringMesh.rotation.x = Math.PI / 2; regXMesh(ringMesh, "autoloader", 20); carouselBase.add(ringMesh);

        const carouselRotor = new THREE.Group();
        carouselBase.add(carouselRotor);
        const carouselShells = [];
        for (let r = 0; r < 22; r++) {
          const ang = (r / 22) * Math.PI * 2;
          const slot = new THREE.Group();
          slot.rotation.y = ang;
          const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.56, 6), matShellWar);
          proj.rotation.x = Math.PI / 2; proj.position.set(0, 0.05, 0.80); regXMesh(proj, "ammoRack", 20); slot.add(proj);
          const chg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.42, 6), matShellChg);
          chg.rotation.x = Math.PI / 2; chg.position.set(0, -0.05, 0.86); regXMesh(chg, "ammoRack", 20); slot.add(chg);
          carouselRotor.add(slot);
          carouselShells.push(slot);
        }

        const turretXray = new THREE.Group();
        if (tankTurretPivot) turretXray.position.copy(tankTurretPivot.position);
        else turretXray.position.set(0, 1.62, 0.16);
        xrayGroup.add(turretXray);

        const gunPivotX = new THREE.Group();
        if (tankGunPitch) gunPivotX.position.copy(tankGunPitch.position);
        else gunPivotX.position.set(0, 0.44, 1.56);
        turretXray.add(gunPivotX);

        const breechX = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.40, 0.98), matBreechX);
        breechX.position.set(0, 0, -0.60); addXrayEdges(breechX); regXMesh(breechX, "gunBreech", 21); gunPivotX.add(breechX);
        const barrelX = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 4.6, 10), matBreechX);
        barrelX.rotation.x = Math.PI / 2; barrelX.position.set(0, 0, 2.10); regXMesh(barrelX, "gunBarrel", 20); gunPivotX.add(barrelX);

        const hoistGrp = new THREE.Group();
        hoistGrp.position.set(0, -0.58, -0.52);
        const hoistTray = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.95), matLoaderSt);
        hoistTray.renderOrder = 21; hoistGrp.add(hoistTray);
        const liftProj = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.62, 8), matShellWar);
        liftProj.rotation.x = Math.PI / 2; liftProj.position.set(0, 0.09, 0.18); liftProj.renderOrder = 22; hoistGrp.add(liftProj);
        const liftChg = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.44, 8), matShellChg);
        liftChg.rotation.x = Math.PI / 2; liftChg.position.set(0, 0.09, -0.34); liftChg.renderOrder = 22; hoistGrp.add(liftChg);
        hoistGrp.visible = false;
        turretXray.add(hoistGrp);

        const rammerRod = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.15), matLoaderSt);
        rammerRod.position.set(0, 0.42, -1.22); rammerRod.renderOrder = 21; turretXray.add(rammerRod);

        const spentStub = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.068, 0.16, 8), makeXrayMat(0xff3b5c, 0.95));
        spentStub.rotation.x = Math.PI / 2; spentStub.visible = false; spentStub.renderOrder = 22; turretXray.add(spentStub);

        tankXrayAnim = { carouselRotor, carouselShells, turretXray, gunPivotX, breechX, hoistGrp, liftProj, liftChg, rammerRod, spentStub, spinAngle: 0 };
      }
    } else {
      const L = engLayout;
      const engM = addXPart("engine", new THREE.BoxGeometry(L.engW * 0.76, L.engH * 0.72, L.engL * 0.92), 0, L.engY - L.engH * 0.06, L.engZ);
      const isVEng = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "adder_vx" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "nsx_typer" || vehicleId === "maz537" || vehicleId === "kamaz" || vehicleId === "btr80" || vehicleId === "humvee" || vehicleId === "rangerover");
      if (isVEng) {
        for (const sx of [-1, 1]) {
          const bank = new THREE.Mesh(new THREE.BoxGeometry(L.engW * 0.34, L.engH * 0.34, L.engL * 0.88), xrayParts.engine);
          bank.position.set(sx * L.engW * 0.28, L.engH * 0.36, 0);
          bank.rotation.z = sx * -0.42;
          bank.renderOrder = 20; engM.add(bank);
        }
      } else {
        const head = new THREE.Mesh(new THREE.BoxGeometry(L.engW * 0.56, L.engH * 0.30, L.engL * 0.88), xrayParts.engine);
        head.position.set(0, L.engH * 0.44, 0);
        head.renderOrder = 20; engM.add(head);
      }

      addXPart("radiator",    new THREE.BoxGeometry(L.radW, L.radH, 0.12), 0, L.radY, L.radZ);
      addXPart("intercooler", new THREE.BoxGeometry(L.icW,  L.icH,  0.10), 0, L.icY,  L.icZ);
      addXPart("crankshaft",  new THREE.CylinderGeometry(0.068, 0.068, Math.max(0.46, L.engL * 0.92), 10), 0, L.engY - L.engH * 0.34, L.engZ, Math.PI / 2, 0, false);

      addXPart("gearbox", new THREE.BoxGeometry(Math.min(0.46, L.engW * 0.68), Math.min(0.34, L.engH * 0.64), L.gbL), 0, Math.max(0.34, L.engY - 0.12), L.gbZ);
      const isTwoWheel = (spec.driveType === "RWD" || spec.driveType === "FWD");
      if (!isTwoWheel) {
        addXPart("transfer", new THREE.BoxGeometry(Math.min(0.44, L.engW * 0.64), Math.min(0.30, L.engH * 0.58), L.tfL), 0, Math.max(0.32, L.engY - 0.16), L.tfZ);
      }
      const hasLongDriveshaft = !(spec.driveType === "FWD" || (spec.driveType === "RWD" && L.isRearEng));
      if (hasLongDriveshaft) {
        addXPart("driveshaft", new THREE.CylinderGeometry(0.056, 0.056, L.dsLen, 8), 0, L.dsY, L.dsZ, Math.PI / 2, 0, false);
      }

      addXPart("tieRods", new THREE.BoxGeometry(spec.bodyWidth * 0.80, 0.08, 0.08), 0, L.axleY, L.frontWz);
      const axleMat = makeXrayMat(0x2de08b, 0.90);
      xrayParts.rearAxle = axleMat;
      const seenAxZ = new Set();
      for (let wi = 0; wi < spec.wheels.length; wi++) {
        const wz = spec.wheels[wi].z;
        const kz = Math.round(wz * 20);
        if (seenAxZ.has(kz)) continue;
        seenAxZ.add(kz);
        if (Math.abs(wz - L.frontWz) < 0.15) continue;
        const axTube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, spec.bodyWidth * 0.82, 8), axleMat);
        axTube.rotation.z = Math.PI / 2; axTube.position.set(0, L.axleY + 0.02, wz);
        regXMesh(axTube, "driveshaft", 20); xrayGroup.add(axTube);
        const diffPump = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), axleMat);
        diffPump.position.set(0, L.axleY + 0.02, wz);
        regXMesh(diffPump, "driveshaft", 20); xrayGroup.add(diffPump);
      }

      const fuelZ = L.isRearEng ? Math.min(L.frontWz - 0.55, 0.55) : Math.max(L.rearWz - 0.10, -L.halfLen + 0.65);
      const fuelTankX = new THREE.Mesh(new THREE.BoxGeometry(Math.min(0.92, spec.bodyWidth * 0.46), 0.24, 0.56), makeXrayMat(0x2c7be5, 0.62));
      fuelTankX.position.set(0, Math.max(0.34, L.axleY + 0.10), fuelZ);
      addXrayEdges(fuelTankX); regXMesh(fuelTankX, "fuelTank", 20); xrayGroup.add(fuelTankX);

      const _makeXrayPerson = (roleKey, px, py, pz, sc = 1.0, parent = xrayGroup) => {
        const pMat = makeXrayMat(0x2de08b, 0.78);
        xrayParts[roleKey] = pMat;
        const g = new THREE.Group();
        g.position.set(px, py, pz);
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.32 * sc, 0.44 * sc, 0.19 * sc), pMat);
        torso.position.set(0, 0.34 * sc, -0.05 * sc); torso.rotation.x = -0.14; regXMesh(torso, roleKey, 20); g.add(torso);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.112 * sc, 10, 8), pMat);
        head.position.set(0, 0.67 * sc, -0.09 * sc); regXMesh(head, roleKey, 20); g.add(head);
        for (const sx of [-1, 1]) {
          const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.11 * sc, 0.11 * sc, 0.34 * sc), pMat);
          thigh.position.set(sx * 0.095 * sc, 0.12 * sc, 0.12 * sc); regXMesh(thigh, roleKey, 20); g.add(thigh);
          const shin = new THREE.Mesh(new THREE.BoxGeometry(0.095 * sc, 0.32 * sc, 0.10 * sc), pMat);
          shin.position.set(sx * 0.095 * sc, -0.04 * sc, 0.28 * sc); shin.rotation.x = 0.22; regXMesh(shin, roleKey, 20); g.add(shin);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.085 * sc, 0.085 * sc, 0.30 * sc), pMat);
          arm.position.set(sx * 0.20 * sc, 0.42 * sc, 0.12 * sc); arm.rotation.x = 0.18; regXMesh(arm, roleKey, 20); g.add(arm);
        }
        parent.add(g);
        return { grp: g, mat: pMat, roleKey };
      };

      const yF_x = (cockpitCfg && cockpitCfg.yFloor !== undefined) ? cockpitCfg.yFloor : Math.max(0.36, L.axleY + 0.14);
      const zC_x = (cockpitCfg && cockpitCfg.seatZ !== undefined) ? cockpitCfg.seatZ : -0.10;
      const cabW_x = (cockpitCfg && cockpitCfg.cabW !== undefined) ? cockpitCfg.cabW : (spec.bodyWidth * 0.78);
      const drvX_x = ((cockpitCfg && cockpitCfg.rhd) ? -1 : 1) * cabW_x * 0.25;
      const pasX_x = -drvX_x;
      xrayCrew.driver = _makeXrayPerson("crewDriver", drvX_x, yF_x + 0.12, zC_x, 0.95, xrayGroup);
      xrayCrew.passenger = _makeXrayPerson("crewPassenger", pasX_x, yF_x + 0.12, zC_x, 0.95, xrayGroup);
      xrayCrew.passenger.grp.visible = false;

      xrayParts._suspList = [];
      xrayParts._brakeList = [];
    }

    if (spec.isTracked) {
      const trkLen = (spec.bodyLen || 6.4) * 0.88;
      const trkX = (spec.wheels && spec.wheels.length > 0) ? Math.abs(spec.wheels[0].x) : ((spec.bodyWidth || 3.2) * 0.44);
      addXPart("trackL", new THREE.BoxGeometry(0.54, 0.72, trkLen), -trkX, 0.48, 0);
      addXPart("trackR", new THREE.BoxGeometry(0.54, 0.72, trkLen),  trkX, 0.48, 0);

      // Universal humanoid X-Ray crew for ALL tracked tanks (reuse Tonk Museum crewRefs so ZERO duplicate operators!)
      if (p140XrayAnim && p140XrayAnim.crewRefs) {
        const cr = p140XrayAnim.crewRefs;
        if (cr.driver)    { xrayCrew.driver = cr.driver;       xrayParts.crewDriver = cr.driver.mat; }
        if (cr.gunner)    { xrayCrew.gunner = cr.gunner;       xrayParts.crewGunner = cr.gunner.mat; }
        if (cr.commander) { xrayCrew.commander = cr.commander; xrayParts.crewCommander = cr.commander.mat; }
        if (cr.loader)    { xrayCrew.loader = cr.loader;       xrayParts.crewLoader = cr.loader.mat; }
        if (cr.bowGunner) { xrayCrew.bowGunner = cr.bowGunner; }
      } else {
        const _makeTankCrew = (roleKey, px, py, pz, sc, parent) => {
          const pMat = makeXrayMat(0x2de08b, 0.80);
          xrayParts[roleKey] = pMat;
          const g = new THREE.Group();
          g.position.set(px, py, pz);
          const torso = new THREE.Mesh(new THREE.BoxGeometry(0.34 * sc, 0.46 * sc, 0.20 * sc), pMat);
          torso.position.set(0, 0.34 * sc, 0); regXMesh(torso, roleKey, 21); g.add(torso);
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.12 * sc, 10, 8), pMat);
          head.position.set(0, 0.68 * sc, 0); regXMesh(head, roleKey, 21); g.add(head);
          for (const sx of [-1, 1]) {
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11 * sc, 0.11 * sc, 0.34 * sc), pMat);
            leg.position.set(sx * 0.10 * sc, 0.10 * sc, 0.14 * sc); regXMesh(leg, roleKey, 21); g.add(leg);
          }
          parent.add(g);
          return { grp: g, mat: pMat, roleKey };
        };
        const turParent = (p140XrayAnim && p140XrayAnim.turX)
          ? p140XrayAnim.turX
          : ((tankXrayAnim && tankXrayAnim.turretXray) ? tankXrayAnim.turretXray : xrayGroup);
        // Lore-accurate Rear Armored Crew Capsule for PzKpfw 140A4 / 140-2, and Front Armored Hull Crew Capsule for Unmanned-Turret 2S35 & TOS-1A!
        const isRearCrew140 = (spec.id === "pzkpfw_140a4" || spec.id === "pzkpfw_140_2");
        const isFrontCapsule = (spec.id === "spg_koalitsiya" || spec.id === "tos1a");
        if (isRearCrew140) {
          const capZ = spec.id === "pzkpfw_140_2" ? -2.45 : -2.15;
          const capMat = makeXrayMat(0x38bdf8, 0.24);
          const capBox = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.94, 1.38), capMat);
          capBox.position.set(0, 1.24, capZ);
          addXrayEdges(capBox); regXMesh(capBox, "crewCapsule", 20); xrayGroup.add(capBox);
          xrayCrew.driver    = _makeTankCrew("crewDriver",     0.00, 0.88, capZ + 0.26, 0.96, xrayGroup);
          xrayCrew.gunner    = _makeTankCrew("crewGunner",    -0.52, 0.88, capZ - 0.16, 0.94, xrayGroup);
          xrayCrew.commander = _makeTankCrew("crewCommander",  0.52, 0.88, capZ - 0.16, 0.94, xrayGroup);
        } else if (isFrontCapsule) {
          const capMat = makeXrayMat(0x38bdf8, 0.24);
          const capBox = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.86, 1.32), capMat);
          capBox.position.set(0, 1.12, 1.88);
          addXrayEdges(capBox); regXMesh(capBox, "crewCapsule", 20); xrayGroup.add(capBox);
          xrayCrew.driver    = _makeTankCrew("crewDriver",     0.00, 0.78, 2.02, 0.94, xrayGroup);
          xrayCrew.gunner    = _makeTankCrew("crewGunner",    -0.56, 0.78, 1.72, 0.92, xrayGroup);
          xrayCrew.commander = _makeTankCrew("crewCommander",  0.56, 0.78, 1.72, 0.92, xrayGroup);
        } else {
          const drvZ = (spec.bodyLen || 6.4) * 0.24;
          const drvX = (spec.id === "t72") ? 0 : -0.52;
          xrayCrew.driver    = _makeTankCrew("crewDriver",    drvX, 0.78, drvZ, 0.96, xrayGroup);
          xrayCrew.gunner    = _makeTankCrew("crewGunner",   -0.50, 0.05,  0.12, 0.94, turParent);
          xrayCrew.commander = _makeTankCrew("crewCommander", 0.50, 0.12, -0.18, 0.94, turParent);
          const hasLoader = !!(spec.id === "pzkpfw_maus_m" || spec.id === "pzkpfw_tiger_m" || spec.id === "pzkpfw_kingtiger_m");
          if (hasLoader) {
            xrayCrew.loader = _makeTankCrew("crewLoader", -0.48, 0.08, -0.52, 0.94, turParent);
          }
        }
      }
    }

    let gradXrayAnim = null;
    if (spec.id === "bm21" || spec.id === "tos1a") {
      const isTosX = (spec.id === "tos1a");
      const gradTurX = new THREE.Group();
      if (gradTurretPivot) gradTurX.position.copy(gradTurretPivot.position);
      else gradTurX.position.set(0, isTosX ? 1.44 : 1.38, isTosX ? 0.06 : -2.05);
      xrayGroup.add(gradTurX);
      const gradPodX = new THREE.Group();
      if (gradPodPitch) gradPodX.position.copy(gradPodPitch.position);
      else gradPodX.position.set(0, isTosX ? 1.16 : 0.94, isTosX ? -0.32 : -0.34);
      gradTurX.add(gradPodX);
      const matGradFrame = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, wireframe: true, depthWrite: false });
      const frameM = new THREE.Mesh(new THREE.BoxGeometry(isTosX ? 2.66 : 1.98, isTosX ? 1.38 : 0.84, isTosX ? 4.18 : 2.50), matGradFrame);
      frameM.position.set(0, isTosX ? 0.66 : 0.24, isTosX ? 0.38 : 0.46); frameM.renderOrder = 20; gradPodX.add(frameM);
      const matGradRocket = makeXrayMat(isTosX ? 0xff5a1f : 0xff9f1c, 0.94);
      const matGradHyd = makeXrayMat(0x00e5ff, 0.88);
      if (isTosX) {
        for (const sx of [-1.02, 1.02]) {
          const ramX = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.25, 8), matGradHyd);
          ramX.position.set(sx, 0.95, 0.62); ramX.rotation.x = -0.28;
          regXMesh(ramX, "gunBreech", 20); gradTurX.add(ramX);
        }
      }
      const gradRocketsX = [];
      const rows = isTosX ? 3 : 4;
      const cols = isTosX ? 8 : 10;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const rk = new THREE.Mesh(new THREE.CylinderGeometry(isTosX ? 0.098 : 0.052, isTosX ? 0.098 : 0.052, isTosX ? 3.85 : 2.95, 7), matGradRocket);
          rk.rotation.x = Math.PI / 2;
          if (isTosX) {
            rk.position.set(-1.085 + col * 0.31, 0.22 + row * 0.42, 0.44);
          } else {
            rk.position.set(-0.81 + col * 0.18, -0.04 + row * 0.18, 0.54);
          }
          regXMesh(rk, "ammoRack", 21);
          gradPodX.add(rk);
          gradRocketsX.push(rk);
        }
      }
      gradXrayAnim = { gradTurX, gradPodX, gradRocketsX };
    }

    let combatXrayMods = null;
    const isArmoredX = (spec.isTracked || spec.id === "btr80" || spec.id === "komodo_turret" || spec.id === "komodo_std" || spec.id === "komodo_recon" || spec.id === "humvee_recon" || spec.id === "humvee_turret");
    if (isArmoredX) {
      const ringMat = makeXrayMat(0x2de08b, 0.92);
      const lwsMat  = makeXrayMat(0x2de08b, 0.92);
      const secMat  = makeXrayMat(0x2de08b, 0.92);
      const ammoMat = makeXrayMat(0xffbe0b, 0.90);

      const modTurX = new THREE.Group();
      if (tankTurretPivot) {
        modTurX.position.copy(tankTurretPivot.position);
      } else if (gradTurretPivot) {
        modTurX.position.copy(gradTurretPivot.position);
      } else if (shilkaTurretPivot) {
        modTurX.position.copy(shilkaTurretPivot.position);
      } else if (btrTurretPivot) {
        modTurX.position.copy(btrTurretPivot.position);
      } else {
        modTurX.position.set(0, 1.72, 0.0);
      }
      xrayGroup.add(modTurX);

      const isCustom140 = (spec.isSchreckensfurst && spec.id !== "pzkpfw_140a4");
      const ringY = (spec.id === "btr80") ? (modTurX.position.y - 0.24) : (isCustom140 ? (modTurX.position.y + 0.04) : (spec.isSchreckensfurst ? 1.66 : (spec.id === "harimau" ? 1.54 : (spec.id === "t72" ? 1.58 : modTurX.position.y - 0.08))));
      const ringZ = modTurX.position.z;
      const ringRad = spec.isSchreckensfurst ? 1.18 : (spec.isTracked ? 0.95 : (spec.id === "btr80" ? 0.78 : 0.52));
      const ringX = new THREE.Mesh(new THREE.TorusGeometry(ringRad, 0.075, 8, 24), ringMat);
      ringX.rotation.x = Math.PI / 2; ringX.position.set(0, ringY, ringZ);
      regXMesh(ringX, "turretRing", 21); xrayGroup.add(ringX);

      const isReconUnarmed = (spec.id === "komodo_recon" || spec.id === "humvee_recon");
      if (!isReconUnarmed && !(spec.isTonkMuseum && !spec.hasFcs)) {
        const lwsX = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.26), lwsMat);
        lwsX.position.set(spec.isSchreckensfurst ? -0.68 : -0.46, isCustom140 ? 1.05 : (spec.isSchreckensfurst ? 1.44 : (spec.id === "btr80" ? 0.92 : 0.88)), spec.isSchreckensfurst ? 0.15 : 0.18);
        addXrayEdges(lwsX); regXMesh(lwsX, "lwsSensor", 21); modTurX.add(lwsX);
      }

      let secPivotX = null;
      const hasSecGun = (!spec.isShilka && !isReconUnarmed && !spec.isTonkMuseum);
      if (hasSecGun) {
        secPivotX = new THREE.Group();
        if (p140RwsPivot && p140RwsGunPitch) {
          secPivotX.position.set(
            p140RwsPivot.position.x + p140RwsGunPitch.position.x,
            p140RwsPivot.position.y + p140RwsGunPitch.position.y,
            p140RwsPivot.position.z + p140RwsGunPitch.position.z
          );
        } else if (spec.id === "btr80") {
          secPivotX.position.set(0, 0.56, 0.72);
        } else if (btrGunGroup) {
          secPivotX.position.copy(btrGunGroup.position);
        } else {
          secPivotX.position.set(spec.isSchreckensfurst ? 0.62 : 0.45, 1.32, 0.18);
        }
        const secLen = spec.isSchreckensfurst ? 2.45 : (spec.id === "btr80" ? 2.38 : (spec.id === "komodo_turret" ? 2.15 : (spec.id === "humvee_turret" ? 2.08 : 1.48)));
        const secBarX = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.052, secLen, 8), secMat);
        secBarX.rotation.x = Math.PI / 2; secBarX.position.set(0, 0, secLen * 0.5 + 0.06);
        regXMesh(secBarX, "secBarrel", 21); secPivotX.add(secBarX);
        if (spec.id === "btr80") {
          const btrBreechX = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.62), secMat);
          btrBreechX.position.set(0, 0, -0.30); addXrayEdges(btrBreechX); regXMesh(btrBreechX, "gunBreech", 21); secPivotX.add(btrBreechX);
        }
        modTurX.add(secPivotX);
      }

      let lightAmmoBoxX = null;
      if (!spec.isTracked && !isReconUnarmed) {
        lightAmmoBoxX = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.56), ammoMat);
        lightAmmoBoxX.position.set(0, spec.id === "btr80" ? 0.48 : -0.18, spec.id === "btr80" ? -0.32 : -0.12);
        addXrayEdges(lightAmmoBoxX); regXMesh(lightAmmoBoxX, "ammoRack", 21); modTurX.add(lightAmmoBoxX);
      }
      combatXrayMods = { ringMat, lwsMat, secMat, modTurX, secPivotX, lightAmmoBoxX };
    }

    const shellMaterials = [matPaint, matTrim, matGalv, matMetal, matCarbon, ...(chassis.userData.extraShellMats || [])];
    const tireGhostMaterials = [matTire, matRim, matRubber, matBarrelIn];
    let _wasXrayActive = false;

    const smokeGroup = new THREE.Group();
    smokeGroup.position.set(0, engLayout.smkY, engLayout.smkZ); chassis.add(smokeGroup);
    const smokePuffs = [];
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(
        new THREE.SphereGeometry(0.24 + i * 0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xd9dee3, transparent: true, opacity: 0.0, depthWrite: false })
      );
      smokeGroup.add(puff); smokePuffs.push({ mesh: puff, phase: i / 6 });
    }

    const thermalGroup = new THREE.Group();
    thermalGroup.visible = false;
    chassis.add(thermalGroup);

    const matThEng = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const matThExh = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const matThBar = new THREE.MeshBasicMaterial({
      color: 0xffffff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false
    });

    if (spec.isSchreckensfurst) {
      for (const sx of [-1, 1]) {
        const thLouver = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.04, 0.80), matThEng);
        thLouver.position.set(sx * 1.54, 1.69, 2.85);
        thermalGroup.add(thLouver);
        const thSideExh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.68), matThExh);
        thSideExh.position.set(sx * 1.96, 1.52, 2.35);
        thermalGroup.add(thSideExh);
      }
    } else if (spec.isShilka) {
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.18, 1.44), matThEng);
      thDeck.position.set(0, 1.46, -2.06);
      thermalGroup.add(thDeck);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 1.10), matThExh);
      thExh.position.set(-1.14, 1.24, -2.32);
      thermalGroup.add(thExh);
    } else if (spec.isTracked) {
      const deckW = spec.isHarimau ? 2.02 : 2.15;
      const deckL = spec.isHarimau ? 1.92 : 2.10;
      const deckY = spec.isHarimau ? 1.54 : 1.62;
      const deckZ = -halfLen * 0.54;
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.22, deckL), matThEng);
      thDeck.position.set(0, deckY, deckZ);
      thermalGroup.add(thDeck);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 1.30), matThExh);
      thExh.position.set(-spec.bodyWidth * 0.42, deckY - 0.34, deckZ - 0.35);
      thermalGroup.add(thExh);
    } else if (engLayout.isRear911) {
      const thRear = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.88), matThEng);
      thRear.position.set(0, 0.88, -1.56);
      thermalGroup.add(thRear);
      const thFrontRad = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.16), matThEng);
      thFrontRad.position.set(0, 0.56, Math.min(halfLen - 0.16, engLayout.radZ + 0.10));
      thermalGroup.add(thFrontRad);
      const thExh = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.18, 0.24), matThExh);
      thExh.position.set(0, 0.40, -halfLen + 0.16);
      thermalGroup.add(thExh);
    } else if (engLayout.isBtr80) {
      const thDeck = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.22, 1.65), matThEng);
      thDeck.position.set(0, 1.88, -2.20);
      thermalGroup.add(thDeck);
      for (const sx of [-1, 1]) {
        const thExh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 1.45), matThExh);
        thExh.position.set(sx * (spec.bodyWidth * 0.44), 1.66, -2.55);
        thermalGroup.add(thExh);
      }
    } else if (vehicleId === "maz537") {
      const thBay = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.58, 1.84), matThEng);
      thBay.position.set(0, 1.96, 0.85);
      thermalGroup.add(thBay);
      for (const sx of [-1.26, 1.26]) {
        const thStk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.85, 8), matThExh);
        thStk.position.set(sx, 2.25, -0.32);
        thermalGroup.add(thStk);
      }
    } else {
      const hoodW = Math.min(1.70, Math.max(engLayout.engW * 1.25, spec.bodyWidth * 0.56));
      const hoodL = Math.min(1.65, engLayout.engL * 1.25);
      const hoodZ = Math.max(-halfLen + hoodL * 0.5 + 0.14, Math.min(halfLen - hoodL * 0.5 - 0.14, engLayout.engZ));
      const hoodY = engLayout.isCabOver ? (engLayout.engY + 0.10) : (engLayout.engY + 0.16);
      const thHood = new THREE.Mesh(new THREE.BoxGeometry(hoodW, 0.36, hoodL), matThEng);
      thHood.position.set(0, hoodY, hoodZ);
      thermalGroup.add(thHood);

      const grZ = Math.min(halfLen - 0.14, engLayout.radZ + 0.12);
      const thGrille = new THREE.Mesh(new THREE.BoxGeometry(Math.min(hoodW * 0.92, engLayout.radW * 1.05), 0.36, 0.18), matThEng);
      thGrille.position.set(0, engLayout.radY, grZ);
      thermalGroup.add(thGrille);

      const exhZ = (vehicleId === "kamaz") ? -0.40 : (-halfLen + 0.38);
      const exhX = (vehicleId === "kamaz") ? (-spec.bodyWidth * 0.44) : (spec.bodyWidth * 0.28);
      const thExh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.62, 8), matThExh);
      thExh.rotation.x = Math.PI / 2;
      thExh.position.set(exhX, 0.48, exhZ);
      thermalGroup.add(thExh);
    }

    let thBarrelMesh = null;
    if (tankBarrelSlide) {
      thBarrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 4.75, 10), matThBar);
      thBarrelMesh.rotation.x = Math.PI / 2; thBarrelMesh.position.z = 2.45; thBarrelMesh.visible = false;
      tankBarrelSlide.add(thBarrelMesh);
    } else if (shilkaGunPitch) {
      thBarrelMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.55), matThBar);
      thBarrelMesh.position.set(0, 0, 1.35); thBarrelMesh.visible = false;
      shilkaGunPitch.add(thBarrelMesh);
    } else if (btrGunGroup) {
      thBarrelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.35, 8), matThBar);
      thBarrelMesh.rotation.x = Math.PI / 2; thBarrelMesh.position.set(0, 0.06, 2.05); thBarrelMesh.visible = false;
      btrGunGroup.add(thBarrelMesh);
    } else if (gradPodPitch) {
      thBarrelMesh = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.96, 3.05), matThBar);
      thBarrelMesh.position.set(0, 0.22, 0.26); thBarrelMesh.visible = false;
      gradPodPitch.add(thBarrelMesh);
    }

    // Detailed 3D Wheels
    const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _yUp = new THREE.Vector3(0, 1, 0), _zFwd = new THREE.Vector3(0, 0, 1);
    const wheelAssemblies = [];
    const mudTiresActive = !!(vState && vState.upgrades && vState.upgrades.mudTires && !(vState.stowedUpgrades && vState.stowedUpgrades.mudTires));
    const initTireScale = Math.max(0.75, Math.min(1.35, (vState && vState.tuning && typeof vState.tuning.tireSizeScale === "number") ? vState.tuning.tireSizeScale : 1.0));
    let curWheelOffset = (!spec.isTracked && vState && vState.tuning && typeof vState.tuning.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, vState.tuning.wheelOffset)) : 0.0;
    const mudBonus = mudTiresActive ? 0.06 : 0;
    const rad = spec.wheelRadius + mudBonus;
    const wid = spec.wheelWidth + (mudBonus > 0 ? 0.05 : 0);

    for (let i = 0; i < spec.wheels.length; i++) {
      const wDef = spec.wheels[i];
      const rScale = wDef.radiusScale || 1.0;
      const wRad = rad * rScale;
      const wWid = wid * (0.75 + 0.25 * rScale);
      const sideSign = wDef.x < 0 ? -1 : 1;
      const mount = new THREE.Group(); mount.position.set(wDef.x + sideSign * curWheelOffset, wDef.y, wDef.z); root.add(mount);
      const steerPivot = new THREE.Group(); mount.add(steerPivot);
      const camberPivot = new THREE.Group(); steerPivot.add(camberPivot);
      const spinGroup = new THREE.Group(); camberPivot.add(spinGroup);

      const tireRubberGroup = new THREE.Group();
      spinGroup.add(tireRubberGroup);

      if (spec.isTracked) {
        // t72, harimau & customRoadWheels tanks build their own high-detail roadwheels inside their model builders (#87)
        if (spec.id !== "t72" && spec.id !== "harimau" && !spec.customRoadWheels) {
          const is140W = !!spec.isSchreckensfurst;
          const matRoadSteel = new THREE.MeshStandardMaterial({ color: is140W ? 0x45505e : 0x3b4832, roughness: is140W ? 0.46 : 0.72, metalness: is140W ? 0.76 : 0.45 });
          const matRoadBand  = new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.94 });
          const matHub140    = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.42, metalness: 0.55 });
          const matRim140    = new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.34, metalness: 0.85 });
          const band = new THREE.Mesh(new THREE.CylinderGeometry(wRad, wRad, wWid * 0.86, 22), matRoadBand);
          band.rotation.z = Math.PI / 2; band.castShadow = true; tireRubberGroup.add(band);
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.84, wRad * 0.84, wWid * 0.90, 20), matRoadSteel);
          disc.rotation.z = Math.PI / 2; spinGroup.add(disc);
          const rimRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.76, is140W ? 0.038 : 0.032, 8, 20), is140W ? matRim140 : matMetal);
          rimRing.rotation.y = Math.PI / 2; rimRing.position.x = sideSign * (wWid * 0.44); spinGroup.add(rimRing);
          const hubCap = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.25, wRad * 0.30, wWid * 1.02, 12), is140W ? matHub140 : matMetal);
          hubCap.rotation.z = Math.PI / 2; spinGroup.add(hubCap);
          for (let sp = 0; sp < 6; sp++) {
            const ang = (sp / 6) * Math.PI * 2;
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, wRad * 0.56, 0.075), matMetal);
            rib.position.set(sideSign * (wWid * 0.44), Math.cos(ang) * wRad * 0.42, Math.sin(ang) * wRad * 0.42);
            rib.rotation.x = ang; spinGroup.add(rib);
          }
        }
      } else {
        const tCompId = (vState && vState.tireCompound) || "all_terrain";
        const treadTex = this._getTireTreadTex(tCompId);
        if (matTire.map !== treadTex) {
          matTire.map = treadTex;
          matTire.needsUpdate = true;
        }
        const hwT = wWid * 0.5;
        const tireProfile = [
          new THREE.Vector2(wRad * 0.535, -hwT * 0.86),
          new THREE.Vector2(wRad * 0.640, -hwT * 0.98),
          new THREE.Vector2(wRad * 0.820, -hwT * 1.01),
          new THREE.Vector2(wRad * 0.940, -hwT * 0.96),
          new THREE.Vector2(wRad * 0.988, -hwT * 0.86),
          new THREE.Vector2(wRad * 1.000, -hwT * 0.74),
          new THREE.Vector2(wRad * 1.000,  hwT * 0.74),
          new THREE.Vector2(wRad * 0.988,  hwT * 0.86),
          new THREE.Vector2(wRad * 0.940,  hwT * 0.96),
          new THREE.Vector2(wRad * 0.820,  hwT * 1.01),
          new THREE.Vector2(wRad * 0.640,  hwT * 0.98),
          new THREE.Vector2(wRad * 0.535,  hwT * 0.86)
        ];
        const tireGeo = new THREE.LatheGeometry(tireProfile, 28);
        tireGeo.rotateZ(Math.PI / 2);
        const tire = new THREE.Mesh(tireGeo, matTire);
        tire.castShadow = true;
        tireRubberGroup.add(tire);

        const brandMat = this._getTireSidewallMat(vState && vState.tireBrand);
        if (!chassis.userData._matSidewallCoat) {
          chassis.userData._matSidewallCoat = new THREE.MeshStandardMaterial({
            color: 0x4a3420, roughness: 0.96, metalness: 0.02, transparent: true, opacity: 0.0,
            side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3
          });
        }
        const swRing = new THREE.Mesh(new THREE.RingGeometry(wRad * 0.57, wRad * 0.90, 28), brandMat);
        swRing.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        swRing.position.x = sideSign * (hwT * 1.014);
        tireRubberGroup.add(swRing);

        const swCoat = new THREE.Mesh(new THREE.RingGeometry(wRad * 0.57, wRad * 0.91, 28), chassis.userData._matSidewallCoat);
        swCoat.rotation.y = sideSign > 0 ? Math.PI / 2 : -Math.PI / 2;
        swCoat.position.x = sideSign * (hwT * 1.018);
        swCoat.visible = false;
        tireRubberGroup.add(swCoat);
        if (!chassis.userData._swCoatMeshes) chassis.userData._swCoatMeshes = [];
        chassis.userData._swCoatMeshes.push(swCoat);

        const isSportCar = (vehicleId === "gtr_r35" || vehicleId === "gr_gt" || vehicleId === "adder_vx" || vehicleId === "nsx_typer" || vehicleId === "toroferro_v10" || vehicleId === "toroferro_v12" || vehicleId === "wrx" || vehicleId === "evo" || vehicleId === "porsche_dakar" || vehicleId === "dacia_sandero");
        if (mudTiresActive || tCompId === "mud_terrain") {
          const lugGeo = new THREE.BoxGeometry(wWid * 0.78, (mudTiresActive ? 0.044 : 0.032) * rScale, wRad * 0.16);
          for (let l = 0; l < 14; l++) {
            const ang = (l / 14) * Math.PI * 2;
            const lug = new THREE.Mesh(lugGeo, matTire);
            lug.position.set(((l % 2 === 0) ? 1 : -1) * wWid * 0.05, Math.cos(ang) * (wRad - 0.008), Math.sin(ang) * (wRad - 0.008));
            lug.rotation.x = ang; tireRubberGroup.add(lug);
          }
        } else if (tCompId === "desert_paddle") {
          const padGeo = new THREE.BoxGeometry(wWid * 0.80, 0.042 * rScale, wRad * 0.065);
          for (let l = 0; l < 12; l++) {
            const ang = (l / 12) * Math.PI * 2;
            const pad = new THREE.Mesh(padGeo, matTire);
            pad.position.set(0, Math.cos(ang) * (wRad - 0.004), Math.sin(ang) * (wRad - 0.004));
            pad.rotation.x = ang; tireRubberGroup.add(pad);
          }
        } else if (!isSportCar && tCompId === "all_terrain") {
          const atGeo = new THREE.BoxGeometry(wWid * 0.76, 0.020 * rScale, wRad * 0.13);
          for (let l = 0; l < 16; l++) {
            const ang = (l / 16) * Math.PI * 2;
            const lug = new THREE.Mesh(atGeo, matTire);
            lug.position.set(0, Math.cos(ang) * (wRad - 0.008), Math.sin(ang) * (wRad - 0.008));
            lug.rotation.x = ang; tireRubberGroup.add(lug);
          }
        }

        const innerBarrel = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.56, wRad * 0.56, wWid * 0.90, 20, 1, true), matBarrelIn);
        innerBarrel.rotation.z = Math.PI / 2; spinGroup.add(innerBarrel);
        const outerLip = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.56, 0.032 * rScale, 6, 18), matRim);
        outerLip.rotation.y = Math.PI / 2; outerLip.position.x = sideSign * (wWid * 0.44); spinGroup.add(outerLip);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.16, wRad * 0.16, wWid * 0.55, 10), matChrome);
        hub.rotation.z = Math.PI / 2; hub.position.x = sideSign * (wWid * 0.16); spinGroup.add(hub);

        const rotorDisc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.44, wRad * 0.44, 0.036, 16), matBrakeRotor);
        rotorDisc.rotation.z = Math.PI / 2;
        rotorDisc.position.x = sideSign * (wWid * 0.22);
        spinGroup.add(rotorDisc);
        camberPivot.userData._realRotor = rotorDisc;

        const rimStyle = (vState && vState.rimStyle) || (KK.getDefaultRimStyle ? KK.getDefaultRimStyle(vehicleId) : "sport5");
        if (isStaticProp && !isLocal) {
          for (let sp = 0; sp < 5; sp++) {
            const ang = (sp / 5) * Math.PI * 2;
            const s = new THREE.Mesh(new THREE.BoxGeometry(0.036, wRad * 0.46, 0.056 * rScale), matRim);
            s.position.set(sideSign * (wWid * 0.40), Math.cos(ang) * (wRad * 0.31), Math.sin(ang) * (wRad * 0.31));
            s.rotation.x = ang;
            spinGroup.add(s);
          }
        } else {
        const addBoltRing = (cnt, radFrac, xFrac, sz, mat = matChrome) => {
          for (let bi = 0; bi < cnt; bi++) {
            const ba = (bi / cnt) * Math.PI * 2;
            const b = new THREE.Mesh(new THREE.BoxGeometry(0.032, sz * rScale, sz * rScale), mat);
            b.position.set(sideSign * (wWid * xFrac), Math.cos(ba) * (wRad * radFrac), Math.sin(ba) * (wRad * radFrac));
            spinGroup.add(b);
          }
        };
        const addRadialSpokes = (cnt, lenFrac, wid, xFrac, opts = {}) => {
          const rMid = opts.rMid !== undefined ? opts.rMid : 0.31;
          const depth = opts.depth || 0.038;
          const tiltZ = opts.concave ? sideSign * opts.concave : 0;
          const mat = opts.mat || matRim;
          for (let sp = 0; sp < cnt; sp++) {
            const ang = (sp / cnt) * Math.PI * 2 + (opts.phase || 0);
            const s = new THREE.Mesh(new THREE.BoxGeometry(depth, wRad * lenFrac, wid * rScale), mat);
            s.position.set(sideSign * (wWid * xFrac), Math.cos(ang) * (wRad * rMid), Math.sin(ang) * (wRad * rMid));
            s.rotation.x = ang + (opts.twist || 0);
            if (tiltZ) {
              const piv = new THREE.Group();
              piv.rotation.x = ang;
              s.position.set(sideSign * (wWid * xFrac), wRad * rMid, 0);
              s.rotation.set(0, 0, tiltZ);
              piv.add(s);
              spinGroup.add(piv);
            } else {
              spinGroup.add(s);
            }
          }
        };
        const addYPairs = (pairs, wid, xFrac, spread = 0.24, rMid = 0.32) => {
          for (let p = 0; p < pairs; p++) {
            const baseA = (p / pairs) * Math.PI * 2;
            for (const dir of [-1, 1]) {
              const ang = baseA + dir * (Math.PI / (pairs * 2.2));
              const s = new THREE.Mesh(new THREE.BoxGeometry(0.036, wRad * 0.44, wid * rScale), matRim);
              s.position.set(sideSign * (wWid * xFrac), Math.cos(ang) * (wRad * rMid), Math.sin(ang) * (wRad * rMid));
              s.rotation.x = baseA + dir * spread;
              spinGroup.add(s);
            }
          }
        };
        const addSteppedLip = () => {
          const lip = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.555, 0.044 * rScale, 8, 22), matChrome);
          lip.rotation.y = Math.PI / 2;
          lip.position.x = sideSign * (wWid * 0.445);
          spinGroup.add(lip);
          const step = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.49, 0.022 * rScale, 6, 20), matChrome);
          step.rotation.y = Math.PI / 2;
          step.position.x = sideSign * (wWid * 0.395);
          spinGroup.add(step);
        };

        if (rimStyle === "te37") {
          addRadialSpokes(6, 0.46, 0.076, 0.40, { concave: 0.16, depth: 0.044 });
          const ring = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.19, 0.018 * rScale, 6, 14), matRim);
          ring.rotation.y = Math.PI / 2; ring.position.x = sideSign * (wWid * 0.36); spinGroup.add(ring);
        } else if (rimStyle === "rpf1") {
          for (let p = 0; p < 6; p++) {
            const baseA = (p / 6) * Math.PI * 2;
            const piv = new THREE.Group(); piv.rotation.x = baseA;
            for (const offZ of [-0.044 * rScale, 0.044 * rScale]) {
              const s = new THREE.Mesh(new THREE.BoxGeometry(0.036, wRad * 0.45, 0.026 * rScale), matRim);
              s.position.set(sideSign * (wWid * 0.41), wRad * 0.32, offZ);
              piv.add(s);
            }
            spinGroup.add(piv);
          }
        } else if (rimStyle === "ce28n") {
          addRadialSpokes(10, 0.46, 0.036, 0.40, { concave: 0.14 });
        } else if (rimStyle === "meister_s1") {
          addSteppedLip();
          addRadialSpokes(5, 0.41, 0.095, 0.31, { depth: 0.052, rMid: 0.29 });
          addBoltRing(15, 0.48, 0.38, 0.018);
        } else if (rimStyle === "watanabe") {
          addSteppedLip();
          for (let sp = 0; sp < 8; sp++) {
            const ang = (sp / 8) * Math.PI * 2;
            const piv = new THREE.Group(); piv.rotation.x = ang;
            const s = new THREE.Mesh(new THREE.CylinderGeometry(0.034 * rScale, 0.044 * rScale, wRad * 0.42, 7), matRim);
            s.position.set(sideSign * (wWid * 0.36), wRad * 0.30, 0);
            piv.add(s);
            spinGroup.add(piv);
          }
        } else if (rimStyle === "oz_rally") {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.55, wRad * 0.55, 0.038, 20), matRim);
          disc.rotation.z = Math.PI / 2; disc.position.x = sideSign * (wWid * 0.41); spinGroup.add(disc);
          addBoltRing(12, 0.46, 0.435, 0.034, matBarrelIn);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.16, wRad * 0.16, 0.05, 14), matBrake);
          cap.rotation.z = Math.PI / 2; cap.position.x = sideSign * (wWid * 0.43); spinGroup.add(cap);
        } else if (rimStyle === "turbofan") {
          const centerDisc = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.34, wRad * 0.34, 0.044, 18), matRim);
          centerDisc.rotation.z = Math.PI / 2; centerDisc.position.x = sideSign * (wWid * 0.42); spinGroup.add(centerDisc);
          const outerCollar = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.53, 0.028 * rScale, 6, 20), matRim);
          outerCollar.rotation.y = Math.PI / 2; outerCollar.position.x = sideSign * (wWid * 0.43); spinGroup.add(outerCollar);
          for (let f = 0; f < 18; f++) {
            const ang = (f / 18) * Math.PI * 2;
            const fin = new THREE.Mesh(new THREE.BoxGeometry(0.052, wRad * 0.21, 0.024 * rScale), matRim);
            fin.position.set(sideSign * (wWid * 0.41), Math.cos(ang) * (wRad * 0.43), Math.sin(ang) * (wRad * 0.43));
            fin.rotation.x = ang + 0.42;
            spinGroup.add(fin);
          }
        } else if (rimStyle === "bbs_lm") {
          addSteppedLip();
          addYPairs(10, 0.026, 0.35, 0.22, 0.30);
          addBoltRing(20, 0.48, 0.40, 0.016);
          const hexCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * rScale, 0.08 * rScale, 0.055, 6), matChrome);
          hexCap.rotation.z = Math.PI / 2; hexCap.position.x = sideSign * (wWid * 0.41); spinGroup.add(hexCap);
        } else if (rimStyle === "mesh") {
          addYPairs(8, 0.028, 0.40, 0.34, 0.32);
          const innerRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.34, 0.014 * rScale, 6, 16), matRim);
          innerRing.rotation.y = Math.PI / 2; innerRing.position.x = sideSign * (wWid * 0.40); spinGroup.add(innerRing);
        } else if (rimStyle === "advan_gt") {
          addRadialSpokes(5, 0.47, 0.062, 0.37, { concave: 0.28, depth: 0.040 });
        } else if (rimStyle === "advan_sa3r") {
          for (let p = 0; p < 3; p++) {
            const baseA = (p / 3) * Math.PI * 2;
            const piv = new THREE.Group(); piv.rotation.x = baseA;
            for (const offZ of [-0.058 * rScale, 0.058 * rScale]) {
              const s = new THREE.Mesh(new THREE.BoxGeometry(0.044, wRad * 0.45, 0.056 * rScale), matRim);
              s.position.set(sideSign * (wWid * 0.41), wRad * 0.31, offZ);
              piv.add(s);
            }
            spinGroup.add(piv);
          }
          const triRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.54, 0.024 * rScale, 6, 18), matBrake);
          triRing.rotation.y = Math.PI / 2; triRing.position.x = sideSign * (wWid * 0.445); spinGroup.add(triRing);
        } else if (rimStyle === "ssr_prof") {
          addSteppedLip();
          addRadialSpokes(5, 0.40, 0.082, 0.30, { depth: 0.040, rMid: 0.28 });
          addBoltRing(16, 0.47, 0.38, 0.017);
        } else if (rimStyle === "rotiform") {
          addRadialSpokes(8, 0.44, 0.048, 0.40, { twist: 0.16 });
          const aeroRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.46, 0.045 * rScale, 6, 20), matRim);
          aeroRing.rotation.y = Math.PI / 2; aeroRing.position.x = sideSign * (wWid * 0.42); spinGroup.add(aeroRing);
        } else if (rimStyle === "beadlock12") {
          addRadialSpokes(6, 0.43, 0.072, 0.36, { depth: 0.048 });
          const clampRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.535, 0.048 * rScale, 6, 18), matChrome);
          clampRing.rotation.y = Math.PI / 2; clampRing.position.x = sideSign * (wWid * 0.445); spinGroup.add(clampRing);
          addBoltRing(12, 0.535, 0.47, 0.030);
        } else if (rimStyle === "humvee_mil") {
          const plate = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.54, wRad * 0.54, 0.045, 16), matRim);
          plate.rotation.z = Math.PI / 2; plate.position.x = sideSign * (wWid * 0.38); spinGroup.add(plate);
          const hubPlate = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.24, wRad * 0.26, 0.08, 12), matMetal);
          hubPlate.rotation.z = Math.PI / 2; hubPlate.position.x = sideSign * (wWid * 0.43); spinGroup.add(hubPlate);
          addBoltRing(8, 0.48, 0.42, 0.036);
          addBoltRing(8, 0.20, 0.47, 0.024);
        } else if (rimStyle === "steel_mil") {
          const dish = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.53, wRad * 0.47, 0.06, 16), matRim);
          dish.rotation.z = Math.PI / 2; dish.position.x = sideSign * (wWid * 0.37); spinGroup.add(dish);
          addBoltRing(8, 0.40, 0.415, 0.044, matBarrelIn);
          addBoltRing(8, 0.22, 0.43, 0.028);
        } else if (rimStyle === "soviet_dish") {
          const dish = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.55, wRad * 0.51, 0.045, 16), matRim);
          dish.rotation.z = Math.PI / 2; dish.position.x = sideSign * (wWid * 0.39); spinGroup.add(dish);
          const dome = new THREE.Mesh(new THREE.SphereGeometry(wRad * 0.24, 12, 8), matChrome);
          dome.scale.set(0.45, 1, 1); dome.position.x = sideSign * (wWid * 0.42); spinGroup.add(dome);
          addBoltRing(6, 0.42, 0.42, 0.036, matBarrelIn);
        } else if (rimStyle === "deep_star5") {
          addSteppedLip();
          addRadialSpokes(5, 0.43, 0.062, 0.28, { concave: 0.18, depth: 0.042, rMid: 0.29 });
        } else if (rimStyle === "split_y10") {
          addYPairs(5, 0.036, 0.40, 0.26, 0.32);
          const capRing = new THREE.Mesh(new THREE.TorusGeometry(wRad * 0.14, 0.016 * rScale, 6, 14), matBrake);
          capRing.rotation.y = Math.PI / 2; capRing.position.x = sideSign * (wWid * 0.43); spinGroup.add(capRing);
        } else if (rimStyle === "turbine") {
          addRadialSpokes(12, 0.46, 0.034, 0.40, { twist: 0.46, depth: 0.044 });
        } else if (rimStyle === "aero_disc") {
          const aeroDome = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.56, wRad * 0.50, 0.055, 22), matRim);
          aeroDome.rotation.z = Math.PI / 2; aeroDome.position.x = sideSign * (wWid * 0.42); spinGroup.add(aeroDome);
          const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * rScale, 0.08 * rScale, 0.07, 6), matChrome);
          nut.rotation.z = Math.PI / 2; nut.position.x = sideSign * (wWid * 0.45); spinGroup.add(nut);
        } else if (rimStyle === "wire_classic") {
          addRadialSpokes(16, 0.45, 0.015, 0.41, { twist: 0.22, depth: 0.016, mat: matChrome });
          addRadialSpokes(16, 0.45, 0.015, 0.37, { twist: -0.22, depth: 0.016, mat: matChrome });
          const spinner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18 * rScale, 0.032 * rScale), matChrome);
          spinner.position.x = sideSign * (wWid * 0.45); spinGroup.add(spinner);
        } else if (rimStyle === "forged_7") {
          addRadialSpokes(7, 0.46, 0.044, 0.40, { concave: 0.18 });
        } else if (rimStyle === "centerlock") {
          addYPairs(5, 0.030, 0.39, 0.22, 0.32);
          const hexNut = new THREE.Mesh(new THREE.CylinderGeometry(0.105 * rScale, 0.105 * rScale, 0.068, 6), matBrake);
          hexNut.rotation.z = Math.PI / 2; hexNut.position.set(sideSign * (wWid * 0.44), 0, 0); spinGroup.add(hexNut);
        } else {
          addRadialSpokes(5, 0.46, 0.058, 0.40, { depth: 0.042 });
          if (vehicleId === "nsx_typer") {
            const capRed = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * rScale, 0.068 * rScale, 0.055, 14), matBrake);
            capRed.rotation.z = Math.PI / 2;
            capRed.position.set(sideSign * (wWid * 0.43), 0, 0);
            spinGroup.add(capRed);
          }
        }
        }
        this._optimizeStaticChassis(spinGroup, new Set([rotorDisc]));
        if (KK.mergeStaticGroup) {
          if (tireRubberGroup) KK.mergeStaticGroup(tireRubberGroup, null, { castShadow: false, receiveShadow: false, noVcCollapse: true });
          const _spinSkip = new Set();
          if (tireRubberGroup) _spinSkip.add(tireRubberGroup);
          if (rotorDisc) _spinSkip.add(rotorDisc);
          KK.mergeStaticGroup(spinGroup, _spinSkip, { castShadow: false, receiveShadow: false, noVcCollapse: true });
        }
      }

      const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.075, wRad * 0.26, wRad * 0.19), matBrake);
      caliper.position.set(sideSign * (wWid * 0.24), 0.04, wRad * 0.34); camberPivot.add(caliper);

      if (!spec.isTracked && xrayParts._brakeList) {
        const bMat = makeXrayMat(0x2de08b, 0.92);
        const xrayBrkGrp = new THREE.Group();
        xrayBrkGrp.visible = false;
        const xRotor = new THREE.Mesh(new THREE.CylinderGeometry(wRad * 0.44, wRad * 0.44, 0.044, 16), bMat);
        xRotor.rotation.z = Math.PI / 2;
        xRotor.position.x = sideSign * (wWid * 0.22);
        regXMesh(xRotor, "brakeSystem", 20); xrayBrkGrp.add(xRotor);
        const xCalip = new THREE.Mesh(new THREE.BoxGeometry(0.082, wRad * 0.28, wRad * 0.21), bMat);
        xCalip.position.set(sideSign * (wWid * 0.24), 0.04, wRad * 0.34);
        regXMesh(xCalip, "brakeSystem", 21); xrayBrkGrp.add(xCalip);
        camberPivot.add(xrayBrkGrp);
        xrayParts._brakeList.push({
          grp: xrayBrkGrp,
          mat: bMat,
          realRotor: camberPivot.userData._realRotor || null,
          realCaliper: caliper
        });
      }

      if (!spec.isTracked && Math.abs(initTireScale - 1.0) > 0.002) {
        camberPivot.scale.set(0.90 + 0.10 * initTireScale, initTireScale, initTireScale);
      }
      const strutMesh = new THREE.Group();
      const strutBody = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.034, 0.54, 8), matMetal);
      strutBody.position.y = -0.22;
      strutMesh.add(strutBody);
      const strutRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 8), matChrome);
      strutRod.position.y = 0.22;
      strutMesh.add(strutRod);
      const springCoils = [];
      for (let ci = -2; ci <= 2; ci++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 6, 12), matSpring);
        coil.rotation.x = Math.PI / 2 + 0.14;
        coil.position.y = ci * 0.145;
        strutMesh.add(coil);
        springCoils.push(coil);
      }
      const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, 1.0), matMetal);
      if (!spec.isTracked && xrayParts._suspList) {
        const cornerKey = (wDef.z >= 0) ? (wDef.x < 0 ? "shockFL" : "shockFR") : (wDef.x < 0 ? "shockRL" : "shockRR");
        const sMat = makeXrayMat(0x2de08b, 0.92);
        strutBody.userData.xrayPart = cornerKey;
        armMesh.userData.xrayPart = cornerKey;
        for (let ci = 0; ci < springCoils.length; ci++) springCoils[ci].userData.xrayPart = cornerKey;
        xrayParts._suspList.push({
          partKey: cornerKey,
          mat: sMat,
          meshes: [strutBody, strutRod, ...springCoils, armMesh],
          origMats: [matMetal, matChrome, ...springCoils.map(() => matSpring), matMetal]
        });
      }
      if (isStaticProp) {
        strutMesh.visible = false;
        armMesh.visible = false;
      }
      root.add(strutMesh);
      root.add(armMesh);
      wheelAssemblies.push({ def: wDef, mount, steerPivot, camberPivot, spinGroup, tireRubberGroup, strutMesh, armMesh, baseRadius: wRad, radius: wRad * initTireScale });
    }

    const _optSkip = new Set(popupHeadlights);
    if (tankDriverHoodMesh) _optSkip.add(tankDriverHoodMesh);
    this._optimizeStaticChassis(chassis, _optSkip);

    const extGlassMeshes = [];
    const shadowRecvChassisMeshes = [];
    let bodyMinY = Infinity, bodyMaxY = -Infinity;
    const _dirtBBox = new THREE.Box3();
    chassis.updateMatrixWorld(true);
    const _invChassis = new THREE.Matrix4().copy(chassis.matrixWorld).invert();
    chassis.traverse((o) => {
      if (!o.isMesh) return;
      if (o.visible && o.material === matPaint && o.geometry) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        if (o.geometry.boundingBox) {
          _dirtBBox.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(_invChassis);
          if (_dirtBBox.min.y < bodyMinY) bodyMinY = _dirtBBox.min.y;
          if (_dirtBBox.max.y > bodyMaxY) bodyMaxY = _dirtBBox.max.y;
        }
      }
      if (o.visible && o.material && (o.material === matGlass || (o.material.transparent && o.material.opacity > 0.12 && o.material.opacity < 0.45 && o.material.depthWrite === false && o.material !== matMudSplotch && o.material !== matDirtOverlay && o.material !== matGlassDirt))) {
        if (!o.userData._isFormGlass) extGlassMeshes.push(o);
      }
      if (o.receiveShadow) shadowRecvChassisMeshes.push(o);
    });
    if (Number.isFinite(bodyMinY) && Number.isFinite(bodyMaxY) && bodyMaxY > bodyMinY + 0.15) {
      paintDirtUniforms.uBodyMinY.value = bodyMinY;
      paintDirtUniforms.uBodyMaxY.value = bodyMaxY;
    }

    // Form-conforming 3D object-space mud/grime/snow splotches directly on the vehicle's actual body paint geometry!
    if (matPaint && !matPaint.userData._hasDirtShader) {
      matPaint.userData._hasDirtShader = true;
      matPaint.customProgramCacheKey = () => "kk_body_dirt_v1";
      matPaint.onBeforeCompile = (shader) => {
        shader.uniforms.uDirtLevel = paintDirtUniforms.uDirtLevel;
        shader.uniforms.uSnowLevel = paintDirtUniforms.uSnowLevel;
        shader.uniforms.uDirtColor = paintDirtUniforms.uDirtColor;
        shader.uniforms.uBodyMinY  = paintDirtUniforms.uBodyMinY;
        shader.uniforms.uBodyMaxY  = paintDirtUniforms.uBodyMaxY;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vKkDirtPos;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvKkDirtPos = position;");
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
            varying vec3 vKkDirtPos;
            uniform float uDirtLevel;
            uniform float uSnowLevel;
            uniform vec3 uDirtColor;
            uniform float uBodyMinY;
            uniform float uBodyMaxY;
            float kkDirtHash(vec3 p) {
              p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
              p *= 17.0;
              return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
            }
            float kkDirtNoise(vec3 p) {
              vec3 i = floor(p);
              vec3 f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              float n000 = kkDirtHash(i + vec3(0.0,0.0,0.0));
              float n100 = kkDirtHash(i + vec3(1.0,0.0,0.0));
              float n010 = kkDirtHash(i + vec3(0.0,1.0,0.0));
              float n110 = kkDirtHash(i + vec3(1.0,1.0,0.0));
              float n001 = kkDirtHash(i + vec3(0.0,0.0,1.0));
              float n101 = kkDirtHash(i + vec3(1.0,0.0,1.0));
              float n011 = kkDirtHash(i + vec3(0.0,1.0,1.0));
              float n111 = kkDirtHash(i + vec3(1.0,1.0,1.0));
              return mix(
                mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
                mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
                f.z
              );
            }`
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
            float kkCoat = max(uDirtLevel, uSnowLevel);
            if (kkCoat > 0.015) {
              float hNorm = clamp((vKkDirtPos.y - uBodyMinY) / max(0.35, uBodyMaxY - uBodyMinY), 0.0, 1.0);
              float nCoarse = kkDirtNoise(vKkDirtPos * 2.8);
              float nFine   = kkDirtNoise(vKkDirtPos * 10.5 + vec3(3.7, 1.9, 5.1));
              float splotch = nCoarse * 0.62 + nFine * 0.38;
              // Lower rockers & wheel wells coat heavily; organic splatter specks reach higher up doors & fenders!
              float lowerBand = smoothstep(0.85, 0.05, hNorm) * kkCoat;
              float upperSpecks = smoothstep(0.58 - kkCoat * 0.28, 0.74 - kkCoat * 0.18, splotch) * kkCoat * 0.92;
              float mask = clamp(lowerBand * smoothstep(0.22, 0.58, splotch) * 1.45 + upperSpecks + kkCoat * 0.22, 0.0, 0.90);
              diffuseColor.rgb = mix(diffuseColor.rgb, uDirtColor, mask);
            }`
          );
      };
      matPaint.needsUpdate = true;
    }

    // Attach form-matched grime/mud overlays directly onto each exterior window's exact geometry (zero floating planes!)
    for (let gi = 0; gi < extGlassMeshes.length; gi++) {
      const gm = extGlassMeshes[gi];
      if (!gm || !gm.geometry || !gm.parent) continue;
      const gOverlay = new THREE.Mesh(gm.geometry, matGlassDirt);
      gOverlay.position.copy(gm.position);
      gOverlay.rotation.copy(gm.rotation);
      gOverlay.scale.copy(gm.scale);
      gOverlay.visible = false;
      gOverlay.userData._isGlassDirt = true;
      gOverlay.userData._srcGlass = gm;
      gm.parent.add(gOverlay);
      glassDirtMeshes.push(gOverlay);
    }
    let _wasInCockpitFpsOpt = false;
    const _trkZAxis = new THREE.Vector3(0, 0, 1);
    const _trkDir = new THREE.Vector3();
    const _trkLoopPool = [];
    for (let li = 0; li < 24; li++) _trkLoopPool.push(new THREE.Vector3());

    const _exhTmpPos = new THREE.Vector3();
    const _exhTmpDir = new THREE.Vector3();
    const rig = {
      root, chassis, hoodPivot, cockpit, wheelAssemblies, detectedRoofY, exhaustTips: tipList,
      xrayGroup: (typeof xrayGroup !== "undefined" ? xrayGroup : null), xrayMeshes: (typeof xrayMeshes !== "undefined" ? xrayMeshes : []), engineBay: (typeof engineBay !== "undefined" ? engineBay : null),
      shilkaGunPitch, shilkaMuzzleTips: (typeof shilkaMuzzleTips !== 'undefined' ? shilkaMuzzleTips : null), cargoGroup, cargoMeshes, strapGroup, smokePuffs, spec, p140RwsGunPitch, p140RwsMuzzleTip, btrMuzzleTip, btrGunGroup, tankGunPitch,
      getExhaustWorldTips(worldRef) {
        chassis.updateMatrixWorld(true);
        const ox = worldRef ? (worldRef.originX || 0) : 0;
        const oz = worldRef ? (worldRef.originZ || 0) : 0;
        const out = [];
        for (let i = 0; i < tipList.length; i++) {
          const tp = tipList[i];
          _exhTmpPos.set(tp.x, tp.y, tp.z).applyMatrix4(chassis.matrixWorld);
          if (tp.dir === "left") _exhTmpDir.set(-1, 0.15, 0);
          else if (tp.dir === "right") _exhTmpDir.set(1, 0.15, 0);
          else _exhTmpDir.set(0, 0.08, -1);
          _exhTmpDir.transformDirection(chassis.matrixWorld).normalize();
          out.push({ x: _exhTmpPos.x + ox, y: _exhTmpPos.y, z: _exhTmpPos.z + oz, dir: _exhTmpDir.clone() });
        }
        return out;
      },
      matPaint, matTire, matDirtOverlay, matHeadlight, matTaillight, matBlinker, matReverse, matLedStrip,
      snorkelGroup, bullbarGroup, lightbarGroup, spotL, spotR, ledSpot, remoteHeadLight, hlGlows, ledGlow, flameMesh,
      hoodOpenTarget: 0, hoodOpenCurrent: 0, baseColor: basePaintColor, _baseRimColor: matRim.color.clone(),
      paintFinish: (vState && vState.paintFinish) ? vState.paintFinish : "gloss",
      defaultPlateText,
      plateText: activePlateText,
      plateStyle: activePlateStyle,
      setLicensePlate(customText, style) {
        const nextText = (customText && String(customText).trim()) ? String(customText).trim().toUpperCase().slice(0, 9) : defaultPlateText;
        const nextStyle = (style && ["white", "black", "gold", "red", "green"].includes(style)) ? style : (this.plateStyle || "white");
        if (nextText === this.plateText && nextStyle === this.plateStyle) return;
        this.plateText = nextText;
        this.plateStyle = nextStyle;
        if (plateMat.map && plateMat.map.dispose) plateMat.map.dispose();
        plateMat.map = KK.VehicleBuilder.createPlateTexture(nextText, nextStyle);
        plateMat.needsUpdate = true;
      },
      _paintBaseRoughness: matPaint.roughness,
      _paintBaseClearcoat: matPaint.clearcoat || 0,

      applyPaintFinish(finishId) {
        if (!matPaint.isMeshPhysicalMaterial && (!finishId || finishId === "gloss")) return;
        const finishes = KK.PAINT_FINISHES || {};
        const f = finishes[finishId] || finishes.gloss || {
          id: "gloss", roughness: 0.16, metalness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10, envMapIntensity: 0.95
        };
        this.paintFinish = f.id || "gloss";
        this._paintBaseRoughness = f.roughness;
        this._paintBaseClearcoat = f.clearcoat || 0;

        const wantsEnv = (typeof f.envMapIntensity === "number" ? f.envMapIntensity : 1.0) > 0.35;
        const nextEnv = wantsEnv ? KK.VehicleBuilder._getPaintEnvMap() : null;
        const texPack = f.texture ? KK.VehicleBuilder._getPaintFinishTex(f.texture) : null;
        const nextMap = texPack ? texPack.map : null;
        const nextBump = texPack ? texPack.bump : null;

        const applyToMat = (m) => {
          if (!m) return;
          let needRecompile = false;
          m.roughness = f.roughness;
          m.metalness = f.metalness;
          if ("clearcoat" in m) {
            const hadCC = m.clearcoat > 0;
            const nextCC = f.clearcoat || 0;
            m.clearcoat = nextCC;
            m.clearcoatRoughness = (typeof f.clearcoatRoughness === "number") ? f.clearcoatRoughness : 0.15;
            if (hadCC !== (nextCC > 0)) needRecompile = true;
          }
          if ("sheen" in m) {
            const hadSheen = !!m.sheen;
            if (f.sheen) {
              const hsl = KK.VehicleBuilder._paintHslTmp;
              this.baseColor.getHSL(hsl);
              const shiftH = (hsl.h + 0.32) % 1.0;
              if (!m.sheen || !m.sheen.isColor) m.sheen = new THREE.Color();
              m.sheen.setHSL(shiftH, Math.max(0.75, hsl.s), Math.min(0.78, Math.max(0.48, hsl.l + 0.15)));
              if (!hadSheen) needRecompile = true;
            } else if (m.sheen !== null) {
              m.sheen = null;
              if (hadSheen) needRecompile = true;
            }
          }
          if (m.envMap !== nextEnv) {
            m.envMap = nextEnv;
            needRecompile = true;
          }
          m.envMapIntensity = wantsEnv ? (typeof f.envMapIntensity === "number" ? f.envMapIntensity : 1.0) : 0.0;
          if (m.map !== nextMap || m.bumpMap !== nextBump) {
            m.map = nextMap;
            m.bumpMap = nextBump;
            needRecompile = true;
          }
          m.bumpScale = (nextBump && typeof f.bumpScale === "number") ? f.bumpScale : 0.0;
          if (needRecompile) m.needsUpdate = true;
        };

        applyToMat(matPaint);
        if (chassis.userData && Array.isArray(chassis.userData.extraShellMats)) {
          for (let i = 0; i < chassis.userData.extraShellMats.length; i++) {
            const em = chassis.userData.extraShellMats[i];
            if (em && em.isMeshPhysicalMaterial) applyToMat(em);
          }
        }
      },

      applyUpgrades(state) {
        if (!state) return;
        this.baseColor.set(state.paintColor || spec.color);
        matPaint.color.copy(this.baseColor);
        matRim.color.set(state.rimColor || defaultRimHex);
        if (this._baseRimColor) this._baseRimColor.copy(matRim.color);
        matBrake.color.set(state.caliperColor || defaultBrakeHex);
        if (this.setLicensePlate) this.setLicensePlate(state.customPlate, state.plateStyle || "white");
        if (state.paintFinish) this.applyPaintFinish(state.paintFinish);
        else if (this.paintFinish) this.applyPaintFinish(this.paintFinish);
        const stw = state.stowedUpgrades || {};
        snorkelGroup.visible = !!state.upgrades.snorkel && !stw.snorkel;
        bullbarGroup.visible = !!state.upgrades.bullbar && !stw.bullbar;
        lightbarGroup.visible = !!state.upgrades.ledLightbar && !stw.ledLightbar;
        if (state.tuning && typeof state.tuning.tireSizeScale === "number") {
          this.setTireSizeScale(state.tuning.tireSizeScale);
        }
        if (state.tuning && typeof state.tuning.wheelOffset === "number") {
          this.setWheelOffset(state.tuning.wheelOffset);
        }
        if (btrGunGroup) btrGunGroup.visible = (vehicleId === "komodo_turret" || vehicleId === "komodo_std" || vehicleId === "humvee_turret") || (!!state.upgrades.btrTurret && !stw.btrTurret);
        if (tankUpgVisuals && state.upgrades) {
          tankUpgVisuals.snorkel.visible = !!state.upgrades.t72Snorkel && !stw.t72Snorkel;
          tankUpgVisuals.emp.visible     = !!state.upgrades.t72EmpShield && !stw.t72EmpShield;
          tankUpgVisuals.jammer.visible  = !!state.upgrades.t72AcousticJammer && !stw.t72AcousticJammer;
          tankUpgVisuals.k5.visible      = !!state.upgrades.t72Kontakt5 && !stw.t72Kontakt5;
          tankUpgVisuals.k5Hull.visible  = !!state.upgrades.t72Kontakt5 && !stw.t72Kontakt5;
          tankUpgVisuals.fcs.visible     = !!state.upgrades.t72SeismicFcs && !stw.t72SeismicFcs;
        }
      },

      setTireSizeScale(scale) {
        const s = Math.max(0.75, Math.min(1.35, Number.isFinite(scale) ? scale : 1.0));
        if (spec.isTracked) return;
        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          wa.camberPivot.scale.set(0.90 + 0.10 * s, s, s);
          wa.radius = (wa.baseRadius || spec.wheelRadius) * s;
        }
      },

      setWheelOffset(off) {
        if (spec.isTracked) return;
        curWheelOffset = Math.max(-0.18, Math.min(0.20, Number.isFinite(off) ? off : 0.0));
        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          const sideSign = wa.def.x < 0 ? -1 : 1;
          wa.mount.position.x = wa.def.x + sideSign * curWheelOffset;
        }
      },

      setCargoVisual(count, cargoTypeId, strapped) {
        while (cargoMeshes.length > 0) cargoGroup.remove(cargoMeshes.pop());
        while (strapGroup.children.length > 0) strapGroup.remove(strapGroup.children[0]);
        const n = Math.max(0, Math.min(count || 0, Math.max(spec.cargoSlots || 0, count || 0)));
        if (n <= 0) return;

        const bay = cargoBay;
        const cDef = (KK.CARGO_TYPES && KK.CARGO_TYPES[cargoTypeId]) || (KK.CARGO_TYPES && KK.CARGO_TYPES.standard) || { color: "#a8763e" };
        const cMat = KK.VehicleBuilder._getCargoMat(cargoTypeId || "standard", cDef.color);
        const gap = 0.04;
        const cols = Math.max(1, bay.cols || 2);
        const rows = Math.max(1, bay.rows || 2);
        const tiers = Math.max(1, Math.max(bay.tiers || 1, Math.ceil(n / (cols * rows))));
        const cw = Math.min(0.62, Math.max(0.24, (bay.w - gap * (cols - 1)) / cols));
        const cl = Math.min(0.62, Math.max(0.24, (bay.l - gap * (rows - 1)) / rows));
        const ch = Math.min(0.50, Math.max(0.22, (bay.h - gap * (tiers - 1)) / tiers));
        const perTier = cols * rows;

        let maxTopY = ch;
        let minUsedZ =  99, maxUsedZ = -99, maxAbsX = cw * 0.5;

        for (let i = 0; i < n; i++) {
          const tier = Math.floor(i / perTier);
          const remInTier = i % perTier;
          const itemsOnThisTier = Math.min(perTier, n - tier * perTier);
          const rowsUsedThisTier = Math.ceil(itemsOnThisTier / cols);
          const row = Math.floor(remInTier / cols);
          const itemsInThisRow = Math.min(cols, itemsOnThisTier - row * cols);
          const col = remInTier % cols;

          const px = (itemsInThisRow > 1) ? ((col - (itemsInThisRow - 1) * 0.5) * (cw + gap)) : 0;
          const pz = (rowsUsedThisTier > 1) ? (((rowsUsedThisTier - 1) * 0.5 - row) * (cl + gap)) : 0;
          const py = ch * 0.5 + tier * (ch + gap * 0.5);

          let mesh;
          if (cargoTypeId === "fuel_drums" || cargoTypeId === "beer") {
            const rad = Math.min(cw, cl) * 0.46;
            mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, ch, 14), cMat);
          } else if (cargoTypeId === "logs") {
            const rad = Math.min(cw, ch) * 0.44;
            mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 0.96, Math.min(bay.l * 0.94, cl * 1.45), 10), cMat);
            mesh.rotation.x = Math.PI / 2;
          } else {
            mesh = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cl), cMat);
          }
          mesh.position.set(px, py, pz);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          cargoGroup.add(mesh);
          cargoMeshes.push(mesh);

          if (py + ch * 0.5 > maxTopY) maxTopY = py + ch * 0.5;
          if (pz < minUsedZ) minUsedZ = pz;
          if (pz > maxUsedZ) maxUsedZ = pz;
          if (Math.abs(px) + cw * 0.5 > maxAbsX) maxAbsX = Math.abs(px) + cw * 0.5;
        }

        if (n > 0 && strapped && (bay.open || n >= 2)) {
          const strapW = Math.min(bay.w - 0.02, maxAbsX * 2 + 0.04);
          const strapZs = (maxUsedZ - minUsedZ > 0.25) ? [maxUsedZ - 0.08, minUsedZ + 0.08] : [0];
          for (const sz of strapZs) {
            const st = new THREE.Mesh(new THREE.BoxGeometry(strapW, 0.028, 0.055), strapMat);
            st.position.set(0, maxTopY + 0.015, sz);
            strapGroup.add(st);
          }
        }
      },

      setArmorViewerMode(active, profile) {
        const activeTurret = tankTurretPivot || btrTurretPivot || shilkaTurretPivot || gradTurretPivot || null;
        const hullRef = chassis || root;

        if (active) {
          if (!this._ghostArmorMat) {
            this._ghostArmorMat = new THREE.MeshStandardMaterial({
              color: 0x1e293b,
              emissive: 0x0f172a,
              emissiveIntensity: 0.35,
              roughness: 0.7,
              metalness: 0.25,
              transparent: true,
              opacity: 0.16,
              depthWrite: false
            });
          }
          if (this._armorPlatesRig) {
            this._armorPlatesRig.dispose();
            this._armorPlatesRig = null;
          }
          if (KK.ArmorPlatesBuilder && KK.ArmorPlatesBuilder.buildVehicleArmorPlates) {
            this._armorPlatesRig = KK.ArmorPlatesBuilder.buildVehicleArmorPlates(spec, profile, hullRef, activeTurret);
            this.armorPlates = this._armorPlatesRig.plates;
          } else {
            this.armorPlates = [];
          }
        } else {
          if (this._armorPlatesRig) {
            this._armorPlatesRig.dispose();
            this._armorPlatesRig = null;
          }
          this.armorPlates = [];
        }

        root.traverse((obj) => {
          if (!obj.isMesh || !obj.material) return;
          if (obj.userData && (obj.userData.isArmorPlate || obj.userData.isArmorPlateEdge)) return;
          if (active) {
            if (!obj.userData._origArmorMat) {
              obj.userData._origArmorMat = obj.material;
            }
            obj.material = this._ghostArmorMat;
          } else if (obj.userData._origArmorMat) {
            obj.material = obj.userData._origArmorMat;
            delete obj.userData._origArmorMat;
          }
        });

        if (!active && this._ghostArmorMat) {
          this._ghostArmorMat.dispose();
          this._ghostArmorMat = null;
        }
      },

      updateVisuals(dt, state) {
        const chassisLiftY = (state.rideHeight || 0) - 0.34;
        chassis.position.y = chassisLiftY;
        this.hoodOpenTarget = state.hoodOpen ? 1.0 : 0.0;
        this.hoodOpenCurrent += (this.hoodOpenTarget - this.hoodOpenCurrent) * Math.min(1, dt * 7);
        if (this._hoodBaseRotX === undefined) this._hoodBaseRotX = hoodPivot.rotation.x;
        const hoodOpenDir = (hoodPivot.userData && hoodPivot.userData.openDir) ? hoodPivot.userData.openDir : -1;
        const hoodOpenMax = (hoodPivot.userData && hoodPivot.userData.openAngle) ? hoodPivot.userData.openAngle : 1.1;
        hoodPivot.rotation.x = this._hoodBaseRotX + hoodOpenDir * this.hoodOpenCurrent * hoodOpenMax;
        if (engineBay) {
          engineBay.visible = (this.hoodOpenCurrent > 0.02 && !state.xrayActive);
          if (engineBay.visible && engineBay.userData.basePos) {
            const bp = engineBay.userData.basePos;
            if (state.engineRunning) {
              const tVib = performance.now() * 0.045;
              const amp = 0.004 + Math.min(0.008, (state.rpm || 800) / 450000);
              engineBay.position.set(bp.x + Math.sin(tVib * 1.7) * amp, bp.y + Math.cos(tVib * 2.3) * amp, bp.z);
              if (engineBay.userData.fan) engineBay.userData.fan.rotation.z += dt * (8.0 + (state.rpm || 800) * 0.004);
            } else {
              engineBay.position.copy(bp);
            }
          }
        }
        const bHeat = Math.max(0, Math.min(1, state.brakeHeat || 0));
        if (matBrakeRotor) {
          if (bHeat > 0.12) {
            matBrakeRotor.emissiveIntensity = (bHeat - 0.12) * 2.6;
            matBrakeRotor.emissive.setHex(bHeat > 0.55 ? 0xff6b1a : 0xff2200);
          } else if (matBrakeRotor.emissiveIntensity !== 0.0) {
            matBrakeRotor.emissiveIntensity = 0.0;
          }
        }

        const dirt = Math.max(0, Math.min(1, state.dirtLevel || 0));
        const snow = Math.max(0, Math.min(1, state.snowLevel || 0));
        if (dirt !== this._lastDirt || snow !== this._lastSnow) {
          this._lastDirt = dirt;
          this._lastSnow = snow;
          const totalCoat = dirt + snow;
          const snowMix = totalCoat > 0.001 ? Math.pow(snow / totalCoat, 1.35) : 0;
          const effDirt = dirt * (1.0 - snowMix * 0.72);
          const effSnow = snow * (1.0 - (1.0 - snowMix) * 0.72);
          matPaint.color.copy(this.baseColor).lerp(mudBrownColor, effDirt * 0.52).lerp(snowWhiteColor, effSnow * 0.62);
          const baseGlossR = (typeof this._paintBaseRoughness === "number") ? this._paintBaseRoughness : 0.22;
          matPaint.roughness = Math.min(0.96, baseGlossR + dirt * 0.68 + snow * 0.52);
          if ("clearcoat" in matPaint && this._paintBaseClearcoat > 0) {
            matPaint.clearcoat = Math.max(0.01, this._paintBaseClearcoat * Math.max(0, 1 - dirt * 0.85 - snow * 0.75));
          }
          matTire.color.copy(cleanTireColor).lerp(mudBrownColor, dirt * 0.72).lerp(snowWhiteColor, snow * 0.76);
          if (matRim && this._baseRimColor) matRim.color.copy(this._baseRimColor).lerp(mudBrownColor, dirt * 0.55).lerp(snowWhiteColor, snow * 0.68);
          const coatMax = Math.max(dirt, snow);
          const showCoat = coatMax > 0.015;
          matDirtOverlay.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
          matDirtOverlay.opacity = coatMax * 0.78;
          paintDirtUniforms.uDirtLevel.value = dirt;
          paintDirtUniforms.uSnowLevel.value = snow;
          paintDirtUniforms.uDirtColor.value.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
          if (matGlassDirt && glassDirtMeshes.length > 0) {
            matGlassDirt.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
            matGlassDirt.opacity = Math.min(0.72, coatMax * 0.68);
            for (let gi = 0; gi < glassDirtMeshes.length; gi++) {
              const extRef = glassDirtMeshes[gi].userData._srcGlass;
              glassDirtMeshes[gi].visible = showCoat && (!extRef || extRef.visible);
            }
          }
          if (matMudSplotch) {
            matMudSplotch.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
            matMudSplotch.opacity = coatMax * 0.92;
            for (let mi = 0; mi < mudSplotchMeshes.length; mi++) mudSplotchMeshes[mi].visible = showCoat;
          }
          if (chassis.userData._matSidewallCoat) {
            chassis.userData._matSidewallCoat.color.copy(mudBrownColor).lerp(snowWhiteColor, snowMix);
            chassis.userData._matSidewallCoat.opacity = coatMax * 0.72;
            const swList = chassis.userData._swCoatMeshes;
            if (swList) { for (let si = 0; si < swList.length; si++) swList[si].visible = showCoat; }
          }
        }
        const wantExCrack = (typeof state.glassHp === "number" && state.glassHp < 55);
        if (typeof state.glassHp === "number" && KK.CockpitBuilder && KK.CockpitBuilder._getCrackedGlassTex) {
          const crackTex = wantExCrack ? KK.CockpitBuilder._getCrackedGlassTex() : null;
          const applyGlassCrack = (gm) => {
            if (!gm) return;
            if (wantExCrack) {
              if (!gm.userData) gm.userData = {};
              if (gm.userData._origGlassOp === undefined) gm.userData._origGlassOp = gm.opacity;
              if (gm.map !== crackTex) {
                gm.map = crackTex;
                gm.opacity = Math.max(0.66, gm.userData._origGlassOp || 0.22);
                gm.needsUpdate = true;
              }
            } else if (gm.map && gm.userData && gm.userData._origGlassOp !== undefined) {
              gm.map = null;
              gm.opacity = gm.userData._origGlassOp;
              gm.needsUpdate = true;
            }
          };
          applyGlassCrack(matGlass);
          for (let gi = 0; gi < extGlassMeshes.length; gi++) {
            const gm = extGlassMeshes[gi] && extGlassMeshes[gi].material;
            if (gm && gm !== matGlass) applyGlassCrack(gm);
          }
        }
        const inCockpitNow = !!state.inCockpitCam;
        const hideExtGlass = inCockpitNow && !wantExCrack && (state.windshieldMud || 0) < 0.03;
        for (let gi = 0; gi < extGlassMeshes.length; gi++) {
          extGlassMeshes[gi].visible = !hideExtGlass;
        }
        if (inCockpitNow !== _wasInCockpitFpsOpt) {
          _wasInCockpitFpsOpt = inCockpitNow;
          for (let si = 0; si < shadowRecvChassisMeshes.length; si++) {
            shadowRecvChassisMeshes[si].receiveShadow = !inCockpitNow;
          }
        }

        const isXray = !!state.xrayActive;
        xrayGroup.visible = isXray;
        if (isXray !== _wasXrayActive) {
          _wasXrayActive = isXray;
          for (let i = 0; i < staticEngMeshes.length; i++) staticEngMeshes[i].visible = !isXray;
          if (xrayParts._brakeList) {
            for (let bi = 0; bi < xrayParts._brakeList.length; bi++) {
              const bit = xrayParts._brakeList[bi];
              if (bit.grp) bit.grp.visible = isXray;
              if (bit.realRotor) bit.realRotor.visible = !isXray;
              if (bit.realCaliper) bit.realCaliper.visible = !isXray;
            }
          }
          if (xrayParts._suspList) {
            for (let si = 0; si < xrayParts._suspList.length; si++) {
              const sit = xrayParts._suspList[si];
              if (!sit || !sit.meshes) continue;
              for (let mi = 0; mi < sit.meshes.length; mi++) {
                const m = sit.meshes[mi];
                m.material = isXray ? sit.mat : sit.origMats[mi];
                m.renderOrder = isXray ? 20 : 0;
              }
            }
          }
          const applyGhost = (matList, ghostOpacity) => {
            for (let i = 0; i < matList.length; i++) {
              const sm = matList[i];
              if (!sm) continue;
              if (!sm.userData) sm.userData = {};
              if (!sm.userData._xrayOrig) {
                sm.userData._xrayOrig = { transparent: sm.transparent, opacity: sm.opacity, depthWrite: sm.depthWrite };
              }
              if (isXray) {
                sm.transparent = true;
                sm.opacity = ghostOpacity;
                sm.depthWrite = false;
              } else {
                const orig = sm.userData._xrayOrig;
                sm.transparent = orig.transparent;
                sm.opacity = orig.opacity;
                sm.depthWrite = orig.depthWrite;
              }
              sm.needsUpdate = true;
            }
          };
          applyGhost(shellMaterials, 0.16);
          applyGhost(tireGhostMaterials, 0.18);
        }

        const setXCol = (mat, hex, emInt = 0.42) => {
          if (!mat) return;
          mat.color.setHex(hex);
          if (mat.emissive) {
            mat.emissive.setHex(hex);
            mat.emissiveIntensity = emInt;
          }
        };
        const hColor = (pct) => {
          const p = (pct === undefined || pct === null) ? 100 : pct;
          if (p <= 10) return (Math.sin(performance.now() * 0.018) > 0) ? 0xff1e2d : 0x5c0610;
          if (p > 68) return 0x2de08b;
          if (p > 36) return 0xffbe0b;
          return 0xff3b3b;
        };

        if (isXray) {
          const xh = state.xrayHealth || {};
          if (xrayParts._suspList) {
            for (let si = 0; si < xrayParts._suspList.length; si++) {
              const it = xrayParts._suspList[si];
              const sHp = (xh[it.partKey] !== undefined) ? xh[it.partKey] : (xh.shocksAvg !== undefined ? xh.shocksAvg : 100);
              setXCol(it.mat, hColor(sHp), sHp <= 10 ? 0.72 : 0.42);
            }
          }
          if (xrayParts._brakeList) {
            const bHp = (xh.brakeSystem !== undefined) ? xh.brakeSystem : (xh.brakePads !== undefined ? xh.brakePads : 100);
            const hotBrk = (state.brakeHeat || 0) > 0.45;
            const bCol = hotBrk ? ((state.brakeHeat > 0.75) ? 0xff4d00 : 0xff7b1a) : hColor(bHp);
            const bEm  = hotBrk ? 0.85 : (bHp <= 10 ? 0.72 : 0.42);
            for (let bi = 0; bi < xrayParts._brakeList.length; bi++) {
              setXCol(xrayParts._brakeList[bi].mat, bCol, bEm);
            }
          }
          const modEm = (pct) => { const p = (pct === undefined || pct === null) ? 100 : pct; return p <= 10 ? 0.78 : (p <= 68 ? 0.56 : 0.42); };
          if (xrayParts.engine)      setXCol(xrayParts.engine,      hColor(xh.engine), modEm(xh.engine));
          if (xrayParts.crankshaft)  setXCol(xrayParts.crankshaft,  hColor(xh.crankshaft !== undefined ? xh.crankshaft : xh.engine), modEm(xh.crankshaft !== undefined ? xh.crankshaft : xh.engine));
          if (xrayParts.radiator)    setXCol(xrayParts.radiator,    hColor(xh.radiator), modEm(xh.radiator));
          if (xrayParts.intercooler) setXCol(xrayParts.intercooler, hColor(xh.intercooler), modEm(xh.intercooler));
          if (xrayParts.gearbox)     setXCol(xrayParts.gearbox,     hColor(xh.gearbox), modEm(xh.gearbox));
          if (xrayParts.transfer)    setXCol(xrayParts.transfer,    hColor(xh.transfer), modEm(xh.transfer));
          if (xrayParts.driveshaft)  setXCol(xrayParts.driveshaft,  hColor(xh.driveshaft), modEm(xh.driveshaft));
          if (xrayParts.rearAxle)    setXCol(xrayParts.rearAxle,    hColor(xh.rearAxle !== undefined ? xh.rearAxle : xh.driveshaft), modEm(xh.rearAxle !== undefined ? xh.rearAxle : xh.driveshaft));
          if (xrayParts.tieRods)     setXCol(xrayParts.tieRods,     hColor(xh.tieRods), modEm(xh.tieRods));
          if (xrayParts.fuel) {
            const fHp = xh.fuelTank !== undefined ? xh.fuelTank : (xh.engine !== undefined ? xh.engine : 100);
            setXCol(xrayParts.fuel, hColor(fHp), modEm(fHp));
          }
          if (xrayParts.turretRing) {
            const trHp = (state.tankModules && state.tankModules.turretRing !== undefined) ? state.tankModules.turretRing : 100;
            setXCol(xrayParts.turretRing, hColor(trHp), modEm(trHp));
          }
          if (xrayParts.trackL)      setXCol(xrayParts.trackL,      hColor(state.trackL !== undefined ? state.trackL : 100), modEm(state.trackL));
          if (xrayParts.trackR)      setXCol(xrayParts.trackR,      hColor(state.trackR !== undefined ? state.trackR : 100), modEm(state.trackR));
          // Universal X-Ray Driver, Shotgun Passenger & Tank Crew (hidden when out of vehicle!)
          const crewColor = (hp) => {
            const v = (hp === undefined || hp === null) ? 100 : hp;
            if (v <= 0) return 0x262a33;
            if (v > 65) return 0x2de08b;
            if (v > 32) return 0xffbe0b;
            return 0xff2a3c;
          };
          const occupied = !state.isEmpty;
          const showTankCrew = occupied || !!spec.isTracked;
          const crewEm = occupied ? 0.45 : 0.28;
          if (xrayCrew.driver) {
            const showDrv = spec.isTracked ? showTankCrew : occupied;
            xrayCrew.driver.grp.visible = showDrv;
            if (showDrv) {
              const dHp = spec.isTracked ? (state.tankCrew ? state.tankCrew.driver : 100) : (state.driverHp !== undefined ? state.driverHp : 100);
              setXCol(xrayCrew.driver.mat, crewColor(dHp), dHp <= 0 ? 0.12 : crewEm);
            }
          }
          if (xrayCrew.passenger) {
            xrayCrew.passenger.grp.visible = !!state.hasPassenger;
            if (state.hasPassenger) setXCol(xrayCrew.passenger.mat, 0x38bdf8, 0.45);
          }
          if (xrayCrew.gunner) {
            xrayCrew.gunner.grp.visible = showTankCrew;
            if (showTankCrew) {
              const gHp = state.tankCrew ? state.tankCrew.gunner : 100;
              setXCol(xrayCrew.gunner.mat, crewColor(gHp), gHp <= 0 ? 0.12 : crewEm);
            }
          }
          if (xrayCrew.commander) {
            xrayCrew.commander.grp.visible = showTankCrew;
            if (showTankCrew) {
              const cHp = state.tankCrew ? state.tankCrew.commander : 100;
              setXCol(xrayCrew.commander.mat, crewColor(cHp), cHp <= 0 ? 0.12 : crewEm);
            }
          }
          if (xrayCrew.loader) {
            xrayCrew.loader.grp.visible = showTankCrew;
            if (showTankCrew) {
              const lHp = state.tankCrew ? state.tankCrew.loader : 100;
              setXCol(xrayCrew.loader.mat, crewColor(lHp), lHp <= 0 ? 0.12 : crewEm);
            }
          }
          if (xrayCrew.bowGunner && xrayCrew.bowGunner.grp) {
            xrayCrew.bowGunner.grp.visible = showTankCrew;
          }
          matSpring.color.setHex(hColor(xh.shocksAvg));
        } else {
          matSpring.color.setHex(0xe63946);
        }

        if (cockpit && (!cockpit.cockpitGrp || cockpit.cockpitGrp.visible)) cockpit.update(dt, state);
        if (btrTurretPivot) {
          if (btrGunGroup) btrGunGroup.visible = (vehicleId === "komodo_turret" || vehicleId === "komodo_std" || vehicleId === "humvee_turret") || (state.hasBtrTurret !== undefined ? !!state.hasBtrTurret : btrGunGroup.visible);
          if (typeof state.turretYaw === "number") btrTurretPivot.rotation.y = state.turretYaw;
          if (btrGunGroup && typeof state.gunPitch === "number") btrGunGroup.rotation.x = -Math.max(-0.14, Math.min(0.55, state.gunPitch));
          if (btrMuzzleFlash) btrMuzzleFlash.visible = (state.btrFlashTimer || 0) > 0;
        }
        if (tankDriverHoodMesh) tankDriverHoodMesh.visible = !state.inCockpitCam;
        if (tankUpgVisuals) {
          if (state.t72Upgrades) {
            const stwV = state.stowedUpgrades || {};
            tankUpgVisuals.snorkel.visible = !!state.t72Upgrades.t72Snorkel && !stwV.t72Snorkel;
            tankUpgVisuals.emp.visible     = !!state.t72Upgrades.t72EmpShield && !stwV.t72EmpShield;
            tankUpgVisuals.jammer.visible  = !!state.t72Upgrades.t72AcousticJammer && !stwV.t72AcousticJammer;
            tankUpgVisuals.k5.visible      = !!state.t72Upgrades.t72Kontakt5 && !stwV.t72Kontakt5;
            tankUpgVisuals.k5Hull.visible  = !!state.t72Upgrades.t72Kontakt5 && !stwV.t72Kontakt5;
            tankUpgVisuals.fcs.visible     = !!state.t72Upgrades.t72SeismicFcs && !stwV.t72SeismicFcs;
          }
          if (tankUpgVisuals.jammer.visible && tankUpgVisuals.jammerDish) {
            tankUpgVisuals.jammerDish.rotation.z = Math.sin(performance.now() * 0.004) * 0.55;
          }
        }
        if (gradTurretPivot) {
          if (typeof state.turretYaw === "number") gradTurretPivot.rotation.y = state.turretYaw;
          if (gradPodPitch && typeof state.gunPitch === "number") gradPodPitch.rotation.x = -Math.max(-0.08, Math.min(0.96, state.gunPitch));
          if (gradFlashMesh) gradFlashMesh.visible = (state.gradFlashTimer || 0) > 0;
        }
        if (shilkaTurretPivot) {
          if (typeof state.turretYaw === "number") shilkaTurretPivot.rotation.y = state.turretYaw;
          if (shilkaGunPitch && typeof state.gunPitch === "number") shilkaGunPitch.rotation.x = -Math.max(-0.14, Math.min(1.48, state.gunPitch));
          if (shilkaRadarDish) shilkaRadarDish.rotation.y += dt * (state.shilkaRadarOn ? 4.8 : 1.1);
          if (shilkaBarrels && shilkaFlashes) {
            const activeIdx = state.shilkaActiveBarrel;
            const flOn = (state.shilkaFlashTimer || 0) > 0;
            const bCount = shilkaBarrels.length;
            for (let b = 0; b < bCount; b++) {
              const kick = (flOn && activeIdx === b) ? -0.18 : 0;
              shilkaBarrels[b].position.z += (kick - shilkaBarrels[b].position.z) * Math.min(1, dt * 28);
              if (shilkaFlashes[b]) shilkaFlashes[b].visible = (flOn && activeIdx === b);
            }
          }
        }
        const popPivot = tankTurretPivot || gradTurretPivot;
        if (tankTurretPivot && typeof state.turretYaw === "number") {
          tankTurretPivot.rotation.y = state.turretYaw;
        }
        if (popPivot) {
          if (state.turretPopY !== undefined) {
            if (popPivot.userData._baseY === undefined) {
              popPivot.userData._baseX = popPivot.position.x;
              popPivot.userData._baseY = popPivot.position.y;
              popPivot.userData._baseZ = popPivot.position.z;
            }
            popPivot.position.x = popPivot.userData._baseX + (state.turretPopX || 0);
            popPivot.position.y = popPivot.userData._baseY + (state.turretPopY || 0);
            popPivot.position.z = popPivot.userData._baseZ + (state.turretPopZ || 0);
            popPivot.rotation.x = state.turretPopPitch || 0;
            popPivot.rotation.z = state.turretPopRoll || 0;
          }
          // Visibly char/blacken gutted hull & turret when burnedOut (restored cleanly on repair!)
          const isCharredNow = !!state.burnedOut;
          if (isCharredNow !== !!chassis.userData._isCharred) {
            chassis.userData._isCharred = isCharredNow;
            for (const m of shellMaterials) {
              if (!m || !m.color) continue;
              if (isCharredNow) {
                if (!m.userData) m.userData = {};
                if (m.userData._origHex === undefined) {
                  m.userData._origHex = m.color.getHex();
                  m.userData._origRough = m.roughness;
                }
                m.color.setHex(m.userData._origHex).multiplyScalar(0.24);
                m.roughness = 0.96;
              } else if (m.userData && m.userData._origHex !== undefined) {
                m.color.setHex(m.userData._origHex);
                if (m.userData._origRough !== undefined) m.roughness = m.userData._origRough;
              }
            }
          }
          if (p140RwsPivot && typeof state.rwsYaw === "number") p140RwsPivot.rotation.y = state.rwsYaw - (state.turretYaw || 0);
          if (p140RwsGunPitch && typeof state.rwsPitch === "number") p140RwsGunPitch.rotation.x = -Math.max(-0.175, Math.min(0.96, state.rwsPitch));
          const maxTankP = (vehicleId === "spg_koalitsiya") ? 1.22 : 0.32;
          let effGunRotX = (typeof state.gunPitch === "number") ? -Math.max(-0.12, Math.min(maxTankP, state.gunPitch)) : 0;
          const isAutoTank = !!(tankXrayAnim || p140XrayAnim);
          const rFExt = (state.t72ReloadTimer || 0) > 0
            ? Math.max(0, Math.min(1, 1.0 - (state.t72ReloadTimer / (state.t72ReloadTotal || 6.5))))
            : (state.reloadFrac > 0.01 && state.reloadFrac < 0.99 ? state.reloadFrac : 0);
          if (isAutoTank && rFExt > 0) {
            const rF = rFExt;
            let levelBlend = 1.0;
            if (rF < 0.22) levelBlend = rF / 0.22;
            else if (rF > 0.86) levelBlend = Math.max(0, (1.0 - rF) / 0.14);
            effGunRotX = effGunRotX * (1.0 - levelBlend);
          }
          if (tankGunPitch) tankGunPitch.rotation.x = effGunRotX;
          if (tankBarrelSlide) {
            tankBarrelSlide.position.z = -(state.barrelRecoil || 0) * 0.38;
            tankBarrelSlide.visible = !state.gunBlownOff;
          }
          if (tankMainFlash) tankMainFlash.visible = (state.tankFlashTimer || 0) > 0;
          if (tankCoaxFlash) tankCoaxFlash.visible = (state.coaxFlashTimer || 0) > 0;
          if (roofMgFlash) roofMgFlash.visible = (state.roofMgFlashTimer || 0) > 0;
        }

        // Gold-standard PzKpfw 140A4 live per-frame animation hook (fans, FLIR mast scan, whip antenna sway, LWS/APS LEDs)
        if (typeof _ctx.p140Anim === "function") {
          const spd = typeof state.speed === "number" ? state.speed : ((state.speedKmh || 0) / 3.6);
          _ctx.p140Anim(dt, {
            speed: spd,
            apsActive: (state.apsFlashTimer || 0) > 0,
            lwsAlert: !!(state.lwsWarning || state.laserLocked || (state.apsFlashTimer || 0) > 0)
          });
        }

        if (typeof _ctx.harimauAnim === "function") {
          const spd = typeof state.speed === "number" ? state.speed : ((state.speedKmh || 0) / 3.6);
          _ctx.harimauAnim(dt, { speed: spd, skipWheels: true });
        }

        if (tankXrayAnim && typeof tankXrayAnim === "object" && tankXrayAnim.turretXray && state.xrayActive) {
          if (tankTurretPivot) {
            tankXrayAnim.turretXray.position.copy(tankTurretPivot.position);
            tankXrayAnim.turretXray.rotation.copy(tankTurretPivot.rotation);
          } else {
            tankXrayAnim.turretXray.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          }
          const rRem = state.t72ReloadTimer || 0;
          const rTot = state.t72ReloadTotal || 6.5;
          const rElapsed = rRem > 0 ? Math.max(0, rTot - rRem) : -1;
          const frac = rRem > 0 ? (rElapsed / rTot) : 0;

          const nSlots = tankXrayAnim.carouselShells.length;
          const totalShells = state.t72TotalShells !== undefined ? state.t72TotalShells : nSlots;
          const maxC = Math.max(nSlots, state.t72MaxShells || nSlots);
          const visC = totalShells <= 0 ? 0 : Math.min(nSlots, Math.round((totalShells / maxC) * nSlots));
          for (let s = 0; s < nSlots; s++) {
            tankXrayAnim.carouselShells[s].visible = (s < visC);
          }

          tankXrayAnim.breechX.position.z = (tankXrayAnim.isBustle ? -0.78 : -0.60) - (state.barrelRecoil || 0) * 0.52;
          if (tankGunPitch && tankXrayAnim.gunPivotX) tankXrayAnim.gunPivotX.rotation.x = tankGunPitch.rotation.x;

          if (rRem > 0) {
            if (frac < 0.20) {
              const eT = frac / 0.20;
              tankXrayAnim.spentStub.visible = true;
              tankXrayAnim.spentStub.position.set(0, 0.46 + Math.sin(eT * Math.PI) * 0.42, 0.25 - eT * 2.4);
              tankXrayAnim.hoistGrp.visible = false;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.42) {
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.spinAngle += dt * 2.1;
              if (!tankXrayAnim.isBustle) tankXrayAnim.carouselRotor.rotation.y = tankXrayAnim.spinAngle;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, -0.58, -0.52);
              tankXrayAnim.liftProj.position.z = 0.18;
              tankXrayAnim.liftChg.position.z = -0.34;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.66) {
              const hT = (frac - 0.42) / 0.24;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, -0.58 + hT * 0.92, -0.52);
              tankXrayAnim.liftProj.position.z = 0.18;
              tankXrayAnim.liftChg.position.z = -0.34;
              tankXrayAnim.rammerRod.position.z = -1.22;
            } else if (frac < 0.90) {
              const pT = (frac - 0.66) / 0.24;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = true;
              tankXrayAnim.hoistGrp.position.set(0, 0.34, -0.52);
              tankXrayAnim.rammerRod.position.z = -1.22 + Math.sin(pT * Math.PI) * 1.12;
              tankXrayAnim.liftProj.position.z = 0.18 + Math.min(1, pT * 1.4) * 1.15;
              tankXrayAnim.liftChg.position.z  = -0.34 + Math.max(0, (pT - 0.25) * 1.35) * 1.15;
            } else {
              const dT = (frac - 0.90) / 0.10;
              tankXrayAnim.spentStub.visible = false;
              tankXrayAnim.hoistGrp.visible = false;
              tankXrayAnim.rammerRod.position.z = -1.22;
              tankXrayAnim.breechX.position.y = -Math.sin(dT * Math.PI) * 0.08;
            }
          } else {
            tankXrayAnim.spentStub.visible = false;
            tankXrayAnim.hoistGrp.visible = false;
            tankXrayAnim.rammerRod.position.z = -1.22;
            tankXrayAnim.breechX.position.y = 0;
          }
        }

        if (gradXrayAnim && state.xrayActive) {
          if (gradTurretPivot) gradXrayAnim.gradTurX.rotation.y = gradTurretPivot.rotation.y;
          if (gradPodPitch) gradXrayAnim.gradPodX.rotation.x = gradPodPitch.rotation.x;
          const rkCnt = state.bm21Rockets !== undefined ? state.bm21Rockets : 40;
          for (let ri = 0; ri < gradXrayAnim.gradRocketsX.length; ri++) {
            gradXrayAnim.gradRocketsX[ri].visible = (ri < rkCnt);
          }
        }
        if (combatXrayMods && state.xrayActive) {
          const mods = state.tankModules || { turretRing: 100, gunBreech: 100, gunBarrel: 100, lwsSensor: 100, secBarrel: 100 };
          setXCol(combatXrayMods.ringMat, hColor(mods.turretRing !== undefined ? mods.turretRing : 100));
          setXCol(combatXrayMods.lwsMat,  hColor(mods.lwsSensor  !== undefined ? mods.lwsSensor  : 100));
          setXCol(combatXrayMods.secMat,  hColor(mods.secBarrel  !== undefined ? mods.secBarrel  : 100));
          const tYawMod = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          if (combatXrayMods.modTurX) {
            combatXrayMods.modTurX.rotation.y = tYawMod;
            if (tankTurretPivot) {
              combatXrayMods.modTurX.position.copy(tankTurretPivot.position);
              combatXrayMods.modTurX.rotation.x = tankTurretPivot.rotation.x;
              combatXrayMods.modTurX.rotation.z = tankTurretPivot.rotation.z;
            }
          }
          if (combatXrayMods.secPivotX) {
            const rYawMod = typeof state.rwsYaw === "number" ? state.rwsYaw : tYawMod;
            combatXrayMods.secPivotX.rotation.y = rYawMod - tYawMod;
            combatXrayMods.secPivotX.rotation.x = -(state.rwsPitch || state.gunPitch || 0);
            if (spec.id === "btr80" && btrGunGroup) {
              combatXrayMods.secPivotX.visible = btrGunGroup.visible;
            }
          }
          if (tankXrayAnim && tankXrayAnim.breechX && tankXrayAnim.breechX.material) {
            setXCol(tankXrayAnim.breechX.material, hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100)));
          }
          if (p140XrayAnim && p140XrayAnim.breechX) {
            const brCol = hColor(Math.min(mods.gunBreech ?? 100, mods.gunBarrel ?? 100));
            if (p140XrayAnim.breechX.material) {
              setXCol(p140XrayAnim.breechX.material, brCol);
            } else if (p140XrayAnim.breechX.traverse) {
              let bMeshes = p140XrayAnim.breechX.userData._breechMeshes;
              if (!bMeshes) {
                bMeshes = [];
                p140XrayAnim.breechX.traverse((ch) => { if (ch.isMesh && ch.material) bMeshes.push(ch); });
                p140XrayAnim.breechX.userData._breechMeshes = bMeshes;
              }
              for (let bm = 0; bm < bMeshes.length; bm++) setXCol(bMeshes[bm].material, brCol);
            }
          }
        }

        if (shilkaXrayAnim && state.xrayActive) {
          shilkaXrayAnim.turX.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          shilkaXrayAnim.gunX.rotation.x = -Math.max(-0.14, Math.min(0.85, state.gunPitch || 0));
          if (shilkaRadarDish) shilkaXrayAnim.radarX.rotation.y = shilkaRadarDish.rotation.y;
          const hasAmmo = (state.shilkaAmmo === undefined || state.shilkaAmmo > 0);
          for (let ab = 0; ab < shilkaXrayAnim.ammoBoxesX.length; ab++) shilkaXrayAnim.ammoBoxesX[ab].visible = hasAmmo;
          if (shilkaBarrels) {
            for (let b = 0; b < shilkaXrayAnim.barrelsX.length; b++) {
              shilkaXrayAnim.barrelsX[b].position.z = shilkaBarrels[b] ? shilkaBarrels[b].position.z : 0;
            }
          }
        }

        if (p140SturmGroup && state.t72Upgrades) p140SturmGroup.visible = !!state.t72Upgrades.sturmKit && !(state.stowedUpgrades && state.stowedUpgrades.sturmKit);
        if (p140ApsFlash) {
          const apsOn = (state.apsFlashTimer || 0) > 0;
          p140ApsFlash.visible = apsOn;
          if (apsOn && p140ApsFlash.userData && p140ApsFlash.userData.updateApsFx) {
            p140ApsFlash.userData.updateApsFx(Math.min(1, (state.apsFlashTimer || 0) / 0.55), state.apsActiveIdx);
          }
        }
        if (p140XrayAnim && state.xrayActive) {
          const xTurPiv = tankTurretPivot || shilkaTurretPivot;
          const xGunPiv = tankGunPitch || shilkaGunPitch;
          if (xTurPiv) {
            p140XrayAnim.turX.position.copy(xTurPiv.position);
            p140XrayAnim.turX.rotation.copy(xTurPiv.rotation);
          } else {
            p140XrayAnim.turX.rotation.y = typeof state.turretYaw === "number" ? state.turretYaw : 0;
          }
          const breechBaseZ = p140XrayAnim.breechBaseZ !== undefined ? p140XrayAnim.breechBaseZ : -0.68;
          p140XrayAnim.breechX.position.z = breechBaseZ - (state.barrelRecoil || 0) * 0.34;
          if (xGunPiv && p140XrayAnim.gunPivotX) p140XrayAnim.gunPivotX.rotation.x = xGunPiv.rotation.x;
          // War Thunder-style individual shell depletion (hull/reserve racks empty first, ready-rack stays loaded until last rounds)
          const totalS = Math.max(0, state.t72TotalShells !== undefined ? state.t72TotalShells : p140XrayAnim.rackShells.length);
          const rackLOn = (state.ammoRackLIntact !== false);
          const rackROn = (state.ammoRackRIntact !== false);
          const nShells = p140XrayAnim.rackShells.length;
          const maxS = Math.max(totalS, state.t72MaxShells || nShells);
          const visShells = (totalS <= 0) ? 0 : (maxS > nShells ? Math.min(nShells, Math.round((totalS / maxS) * nShells)) : Math.min(nShells, totalS));
          if (nShells > 0 && !p140XrayAnim._wtSorted) {
            p140XrayAnim._wtSorted = true;
            // Ready-rack shells (turret bustle / higher Y) stay first (index 0..k-1) so reserve hull racks deplete first!
            p140XrayAnim.rackShells.sort((a, b) => {
              const aTur = (a.parent === p140XrayAnim.turX) ? 0 : 1;
              const bTur = (b.parent === p140XrayAnim.turX) ? 0 : 1;
              if (aTur !== bTur) return aTur - bTur;
              return (a.position.x - b.position.x) || (a.position.y - b.position.y);
            });
          }
          for (let s = 0; s < nShells; s++) {
            const shM = p140XrayAnim.rackShells[s];
            const isLeftRack = (shM.position.x < 0);
            const rackIntact = (spec.isSchreckensfurst ? (isLeftRack ? rackLOn : rackROn) : true);
            shM.visible = (s < visShells) && rackIntact;
          }
          const rRem = state.t72ReloadTimer || 0, rTot = state.t72ReloadTotal || 4.8;
          if (p140XrayAnim.hasAutoloader !== false && p140XrayAnim.ramShell && p140XrayAnim.ramRod) {
            const ramShellBaseZ = p140XrayAnim.ramShellBaseZ !== undefined ? p140XrayAnim.ramShellBaseZ : -1.25;
            const ramRodBaseZ = p140XrayAnim.ramRodBaseZ !== undefined ? p140XrayAnim.ramRodBaseZ : -2.05;
            const ramStroke = p140XrayAnim.ramStroke !== undefined ? p140XrayAnim.ramStroke : 1.45;
            if (rRem > 0) {
              const frac = Math.max(0, Math.min(1, 1.0 - rRem / rTot));
              p140XrayAnim.ramShell.visible = (frac > 0.18 && frac < 0.88);
              const push = frac > 0.35 ? Math.min(1, (frac - 0.35) / 0.45) : 0;
              p140XrayAnim.ramShell.position.z = ramShellBaseZ + push * ramStroke;
              p140XrayAnim.ramRod.position.z = ramRodBaseZ + Math.sin(push * Math.PI) * (ramStroke * 0.82);
            } else {
              p140XrayAnim.ramShell.visible = false;
              p140XrayAnim.ramRod.position.z = ramRodBaseZ;
            }
          }
        }

        if (trackSys && typeof trackSys.update === "function" && !state.skipTracks) {
          trackSys.update(dt, state.speedKmh || 0, state.steer || 0, state);
        } else if (trackSys && trackSys.left && trackSys.right && !state.skipTracks && (wheelAssemblies.length >= 8 && wheelAssemblies.length % 2 === 0)) {
          const zAxis = _trkZAxis;
          const _trkMat = trackSys._trkMat || (trackSys._trkMat = new THREE.Matrix4());
          const _trkPos = trackSys._trkPos || (trackSys._trkPos = new THREE.Vector3());
          const _trkQuat = trackSys._trkQuat || (trackSys._trkQuat = new THREE.Quaternion());
          const _trkScl = trackSys._trkScl || (trackSys._trkScl = new THREE.Vector3(1, 1, 1));
          const updateClosedTrack = (sideObj, isRight) => {
            const trkHp = isRight ? (state.trackR !== undefined ? state.trackR : 100) : (state.trackL !== undefined ? state.trackL : 100);
            const trkIntact = trkHp >= 15;
            const useInst = !!(sideObj.spanInst && sideObj.cleatInst);
            if (useInst) {
              sideObj.spanInst.visible = trkIntact;
              sideObj.cleatInst.visible = trkIntact;
            } else {
              if (sideObj.loopSpans) { for (let s = 0; s < sideObj.loopSpans.length; s++) sideObj.loopSpans[s].visible = trkIntact; }
              if (sideObj.cleats) { for (let c = 0; c < sideObj.cleats.length; c++) sideObj.cleats[c].visible = trkIntact; }
            }
            if (!trkIntact) return;
            const tx = sideObj.tx;
            const cy = chassisLiftY;
            const perSide = wheelAssemblies.length / 2;
            let avgSpin = 0, avgBounce = 0;

            const zF = sideObj.zF !== undefined ? sideObj.zF : (sideObj.isP140 ? 3.62 : (sideObj.isShilka ? 2.86 : 3.10));
            const zFN = sideObj.zFN !== undefined ? sideObj.zFN : (sideObj.isP140 ? 4.02 : (sideObj.isShilka ? 3.16 : 3.46));
            const zR = sideObj.zR !== undefined ? sideObj.zR : (sideObj.isP140 ? -3.58 : (sideObj.isShilka ? -2.84 : -3.08));
            const zRT = sideObj.zRT !== undefined ? sideObj.zRT : (sideObj.isP140 ? -3.96 : (sideObj.isShilka ? -3.14 : -3.46));
            const yTop = sideObj.yTop !== undefined ? sideObj.yTop : (sideObj.isP140 ? 1.48 : (sideObj.isShilka ? 1.20 : 1.34));
            const yFrontBot = sideObj.yFrontBot !== undefined ? sideObj.yFrontBot : 0.62;
            const yRearBot = sideObj.yRearBot !== undefined ? sideObj.yRearBot : 0.60;

            let nSeg = 0;
            _trkLoopPool[nSeg++].set(tx, yTop + cy, zF);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.30) + cy, zFN);
            _trkLoopPool[nSeg++].set(tx, yFrontBot + cy, zF + 0.04);
            for (let k = 0; k < perSide; k++) {
              const wa = wheelAssemblies[k * 2 + (isRight ? 1 : 0)];
              const wy = wa.mount.position.y;
              _trkLoopPool[nSeg++].set(tx, wy - wa.radius + 0.02, wa.def.z);
              avgSpin += (state.wheelSpins && state.wheelSpins[k * 2 + (isRight ? 1 : 0)]) ? state.wheelSpins[k * 2 + (isRight ? 1 : 0)] : 0;
              avgBounce += wy;
            }
            avgSpin /= perSide;

            // Skip matrix recomputation when track spin & suspension are completely static
            if (sideObj._trkInit &&
                Math.abs(avgSpin - sideObj._lastSpin) < 1e-4 &&
                Math.abs(avgBounce - sideObj._lastBounce) < 1e-4 &&
                Math.abs(cy - sideObj._lastCy) < 1e-4) {
              return;
            }
            sideObj._trkInit = true;
            sideObj._lastSpin = avgSpin;
            sideObj._lastBounce = avgBounce;
            sideObj._lastCy = cy;

            const topSag = Math.sin(avgSpin * 2.5) * 0.025 + Math.max(-0.04, Math.min(0.04, (avgBounce / perSide) * 0.08));
            _trkLoopPool[nSeg++].set(tx, yRearBot + cy, zR - 0.04);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.32) + cy, zRT);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.02) + cy, zR);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.01) + cy + topSag, zR * 0.55);
            _trkLoopPool[nSeg++].set(tx, (yTop - 0.01) + cy - topSag, 0.00);
            _trkLoopPool[nSeg++].set(tx, (yTop + 0.01) + cy + topSag, zF * 0.55);
            _trkLoopPool[nSeg++].set(tx, yTop + cy, zF - 0.55);

            const segLens = sideObj._segLens || (sideObj._segLens = new Float32Array(24));
            let totalPerim = 0;
            for (let s = 0; s < nSeg; s++) {
              const a = _trkLoopPool[s], b = _trkLoopPool[(s + 1) % nSeg];
              _trkDir.copy(b).sub(a);
              const len = Math.max(0.08, _trkDir.length());
              segLens[s] = len;
              totalPerim += len;
              if (useInst) {
                if (s < sideObj.nSpans) {
                  _trkPos.copy(a).addScaledVector(_trkDir, 0.5);
                  _trkScl.set(1, 1, len + 0.16);
                  _trkQuat.setFromUnitVectors(zAxis, _trkDir.normalize());
                  _trkMat.compose(_trkPos, _trkQuat, _trkScl);
                  sideObj.spanInst.setMatrixAt(s, _trkMat);
                }
              } else {
                const seg = sideObj.loopSpans[s];
                if (seg) {
                  seg.position.copy(a).addScaledVector(_trkDir, 0.5);
                  seg.scale.set(1, 1, len + 0.16);
                  seg.quaternion.setFromUnitVectors(zAxis, _trkDir.normalize());
                }
              }
            }
            if (useInst) {
              sideObj.spanInst.count = Math.min(nSeg, sideObj.nSpans);
              sideObj.spanInst.instanceMatrix.needsUpdate = true;
            } else {
              for (let s = nSeg; s < sideObj.loopSpans.length; s++) {
                sideObj.loopSpans[s].visible = false;
              }
            }

            const scrollDist = (avgSpin * 0.44);
            const nC = useInst ? sideObj.nCleats : sideObj.cleats.length;
            _trkScl.set(1, 1, 1);
            for (let c = 0; c < nC; c++) {
              let targetD = (((c / nC) * totalPerim - scrollDist) % totalPerim + totalPerim) % totalPerim;
              let sIdx = 0;
              while (sIdx < nSeg - 1 && targetD > segLens[sIdx]) {
                targetD -= segLens[sIdx];
                sIdx++;
              }
              const a = _trkLoopPool[sIdx], b = _trkLoopPool[(sIdx + 1) % nSeg];
              const frac = Math.max(0, Math.min(1, targetD / Math.max(0.05, segLens[sIdx])));
              _trkDir.copy(b).sub(a).normalize();
              if (useInst) {
                _trkPos.lerpVectors(a, b, frac);
                _trkQuat.setFromUnitVectors(zAxis, _trkDir);
                _trkMat.compose(_trkPos, _trkQuat, _trkScl);
                sideObj.cleatInst.setMatrixAt(c, _trkMat);
              } else {
                const cl = sideObj.cleats[c];
                cl.position.lerpVectors(a, b, frac);
                cl.quaternion.setFromUnitVectors(zAxis, _trkDir);
              }
            }
            if (useInst) sideObj.cleatInst.instanceMatrix.needsUpdate = true;
          };
          updateClosedTrack(trackSys.left, false);
          updateClosedTrack(trackSys.right, true);
          const spL = (state.wheelSpins && state.wheelSpins[0]) || 0;
          const spR = (state.wheelSpins && state.wheelSpins[1]) || 0;
          if (trackSys.idlers[0]) trackSys.idlers[0].rotation.x = spL;
          if (trackSys.idlers[1]) trackSys.idlers[1].rotation.x = spR;
          if (trackSys.sprockets[0]) trackSys.sprockets[0].rotation.x = spL;
          if (trackSys.sprockets[1]) trackSys.sprockets[1].rotation.x = spR;
          const perSide = wheelAssemblies.length / 2;
          const syncRoadWheels = (rwList, isRight, fallbackSpin) => {
            if (!rwList || !rwList.length) return;
            const nRw = rwList.length;
            for (let k = 0; k < nRw; k++) {
              const rw = rwList[k];
              let waIdx;
              if (nRw === perSide) {
                waIdx = (perSide - 1 - k) * 2 + (isRight ? 1 : 0);
              } else {
                const frac = nRw > 1 ? (k / (nRw - 1)) : 0.5;
                const mapped = Math.max(0, Math.min(perSide - 1, Math.round((1 - frac) * (perSide - 1))));
                waIdx = mapped * 2 + (isRight ? 1 : 0);
              }
              const wa = wheelAssemblies[waIdx];
              const spin = (state.wheelSpins && state.wheelSpins[waIdx] !== undefined) ? state.wheelSpins[waIdx] : fallbackSpin;
              rw.rotation.x = spin;
              if (wa) {
                const rwR = rw.userData.wheelR || wa.radius;
                rw.position.y = (wa.mount.position.y - wa.radius + rwR + 0.04) - chassisLiftY;
              }
            }
          };
          syncRoadWheels(trackSys.roadWheelsL, false, spL);
          syncRoadWheels(trackSys.roadWheelsR, true, spR);
          if (trackSys.rollersL) {
            for (let r = 0; r < trackSys.rollersL.length; r++) trackSys.rollersL[r].rotation.x = spL * 3.0;
          }
          if (trackSys.rollersR) {
            for (let r = 0; r < trackSys.rollersR.length; r++) trackSys.rollersR[r].rotation.x = spR * 3.0;
          }
          if (typeof trackSys.updateExtra === "function") {
            trackSys.updateExtra(dt, state.speedKmh || 0, state.steer || 0, state, chassisLiftY, wheelAssemblies);
          }
          if (_ctx.t72Anim) {
            _ctx.t72Anim(dt || 0.016, { speed: state.speed || 0, accel: 0, skipWheels: true });
          }
        }

        blGroundGlow.visible = !!state.braking && isLocal;
        const bfOn = !!(state.backfireTimer && state.backfireTimer > 0);
        for (let fi = 0; fi < flameMeshes.length; fi++) {
          const fm = flameMeshes[fi];
          fm.visible = bfOn && (flameMeshes.length === 1 || Math.random() < 0.85);
          if (fm.visible) {
            const sc = 0.65 + Math.random() * 0.95;
            fm.scale.set(sc, sc * 1.25, sc);
          }
        }

        const camberRadF = (((typeof state.camberDegF === "number" ? state.camberDegF : (state.camberDeg || 0)) * Math.PI) / 180);
        const camberRadR = (((typeof state.camberDegR === "number" ? state.camberDegR : (state.camberDeg || 0)) * Math.PI) / 180);
        const toeRad = ((state.toeDeg || 0) * Math.PI) / 180;
        const spdKmhV = state.speedKmh || 0;

        for (let i = 0; i < wheelAssemblies.length; i++) {
          const wa = wheelAssemblies[i];
          const sideSign = wa.def.x < 0 ? -1 : 1;
          const isFrontW = (wa.def.axle === "front" || wa.def.axle === "front2");
          const suspY = (state.wheelOffsets && state.wheelOffsets[i] !== undefined) ? state.wheelOffsets[i] : -spec.restLength * 0.45;
          const effOffX = (!spec.isTracked && typeof state.wheelOffset === "number") ? Math.max(-0.18, Math.min(0.20, state.wheelOffset)) : curWheelOffset;
          const effWx = wa.def.x + sideSign * effOffX;
          wa.mount.position.set(effWx, wa.def.y + suspY, wa.def.z);
          let stScale = wa.def.steerScale !== undefined ? wa.def.steerScale : 1.0;
          if (spec.hasRearAxleSteer && !isFrontW && wa.def.steer) {
            const rasB = Math.max(0, Math.min(1, (spdKmhV - 48) / 47));
            stScale = -0.10 + rasB * 0.145;
          }
          if (spec.isTracked) {
            wa.steerPivot.rotation.y = 0;
            wa.camberPivot.rotation.z = 0;
          } else {
            wa.steerPivot.rotation.y = (wa.def.steer ? (state.steerAngle || 0) * stScale : 0) + sideSign * toeRad * (wa.def.steer ? 1 : 0.4);
            wa.camberPivot.rotation.z = -sideSign * (isFrontW ? camberRadF : camberRadR);
          }
          if (state.wheelSpins && state.wheelSpins[i] !== undefined) wa.spinGroup.rotation.x = state.wheelSpins[i];
          if (wa.tireRubberGroup) {
            const isBlown = !!(state.blownTires && state.blownTires[i]);
            wa.tireRubberGroup.visible = !isBlown;
          }

          if (!isStaticProp) {
            _v1.set(wa.def.x * 0.72, wa.def.y + 0.46 + chassisLiftY, wa.def.z);
            _v2.set(effWx * 0.90, wa.def.y + suspY, wa.def.z);
            wa.strutMesh.position.copy(_v1).add(_v2).multiplyScalar(0.5);
            wa.strutMesh.scale.set(1, Math.max(0.15, _v1.distanceTo(_v2)), 1);
            _v3.copy(_v1).sub(_v2).normalize();
            wa.strutMesh.quaternion.setFromUnitVectors(_yUp, _v3);

            const armInY = (chassis.userData._bellyY !== undefined ? chassis.userData._bellyY : 0.24) + chassisLiftY;
            const armIn = _v4.set(sideSign * spec.bodyWidth * 0.23, armInY, wa.def.z);
            const armOut = _v5.set(effWx * 0.90, wa.def.y + suspY, wa.def.z);
            wa.armMesh.position.copy(armIn).add(armOut).multiplyScalar(0.5);
            const armLen = Math.max(0.15, armIn.distanceTo(armOut));
            wa.armMesh.scale.set(1, 1, armLen);
            _v3.copy(armOut).sub(armIn).divideScalar(armLen);
            wa.armMesh.quaternion.setFromUnitVectors(_zFwd, _v3);
          }
        }

        if (state.hasLightbar !== undefined) lightbarGroup.visible = !!state.hasLightbar;

        const hlHpL = state.headlightL !== undefined ? state.headlightL : 100;
        const hlHpR = state.headlightR !== undefined ? state.headlightR : 100;
        const nowMs = performance.now();
        const empFlick = (state.empGlitch > 0) ? (Math.random() < 0.45 ? 0.04 : (0.5 + Math.random() * 0.9)) : 1.0;
        const flickL = (hlHpL <= 2 ? 0 : (hlHpL < 40 ? ((Math.sin(nowMs * 0.045) > -0.25) ? 0.55 : 0.05) : 1.0)) * empFlick;
        const flickR = (hlHpR <= 2 ? 0 : (hlHpR < 40 ? ((Math.sin(nowMs * 0.052 + 1.4) > -0.25) ? 0.55 : 0.05) : 1.0)) * (state.empGlitch > 0 ? (Math.random() < 0.45 ? 0.04 : 1.1) : 1.0);

        const hlOn = !!state.headlights;
        const hlActiveL = hlOn && flickL > 0.1;
        const hlActiveR = hlOn && flickR > 0.1;
        const lbHp = state.lightbarHp !== undefined ? state.lightbarHp : 100;
        const tlHpL = state.taillightL !== undefined ? state.taillightL : 100;
        const tlHpR = state.taillightR !== undefined ? state.taillightR : 100;
        const lbFlick = lbHp <= 2 ? 0 : (lbHp < 55 ? (Math.sin(nowMs * 0.04) > -0.2 ? 0.75 : 0.1) : 1.0);
        const lbOn = !!state.lightbar && lightbarGroup.visible && lbFlick > 0.2 && (state.empGlitch > 0 ? Math.random() > 0.42 : true);

        matHeadlightL.color.setHex(hlHpL <= 2 ? 0x16181c : (hlActiveL ? 0xfffce0 : 0x555248));
        matHeadlightR.color.setHex(hlHpR <= 2 ? 0x16181c : (hlActiveR ? 0xfffce0 : 0x555248));
        matLedStrip.color.setHex(lbHp <= 2 ? 0x111518 : (lbOn ? 0xd9f7ff : 0x22303c));
        matTaillightL.color.setHex(tlHpL <= 2 ? 0x151212 : (state.braking ? 0xff1e1e : (hlOn ? 0xa31414 : 0x450b0b)));
        matTaillightR.color.setHex(tlHpR <= 2 ? 0x151212 : (state.braking ? 0xff1e1e : (hlOn ? 0xa31414 : 0x450b0b)));
        matReverse.color.setHex(state.reversing ? 0xffffff : 0x333333);
        const blink = state.hazards && (Math.floor(nowMs / 360) % 2 === 0);
        matBlinker.color.setHex(blink ? 0xffa600 : 0x452d05);

        if (hlGlows[0]) hlGlows[0].visible = hlActiveL;
        if (hlGlows[1]) hlGlows[1].visible = hlActiveR;
        if (popupHeadlights.length > 0) {
          this._popupOpen = this._popupOpen || 0;
          const popTgt = hlOn ? 1.0 : 0.0;
          const popStep = dt * 2.6;
          if (this._popupOpen < popTgt) this._popupOpen = Math.min(popTgt, this._popupOpen + popStep);
          else if (this._popupOpen > popTgt) this._popupOpen = Math.max(popTgt, this._popupOpen - popStep);
          const uPop = this._popupOpen;
          const easePop = uPop * uPop * (3.0 - 2.0 * uPop);
          for (let pi = 0; pi < popupHeadlights.length; pi++) {
            const p = popupHeadlights[pi];
            if (p.userData && p.userData.purePivot) {
              p.position.y = p.userData.baseY;
              p.rotation.x = -easePop * (p.userData.openAngle || 0.44);
            } else {
              if (typeof p.userData.baseY === "number") {
                p.position.y = p.userData.baseY + easePop * 0.105;
              }
              p.rotation.x = -easePop * 0.22;
            }
          }
        }
        hlGroundGlow.visible = hlActiveL || hlActiveR;
        ledGlow.visible = lbOn;
        if (tankSearchBeam) tankSearchBeam.visible = lbOn;
        if (spotL) { const iL = hlOn ? (3.6 * Math.max(flickL, flickR) * (0.55 + 0.45 * ((flickL + flickR) * 0.5))) : 0; spotL.intensity = iL; }
        if (spotR) { const iR = hlOn ? (3.6 * flickR) : 0; spotR.intensity = iR; }
        if (ledSpot) { const iB = lbOn ? (isTurretSearchlight ? (isLocal ? 11.5 : 8.0) : (isLocal ? 10.2 : 7.2)) : 0; ledSpot.intensity = iB; }
        if (remoteHeadLight) { const iH = lbOn ? 3.2 : (hlOn ? ((flickL + flickR) * 1.15) : 0); remoteHeadLight.intensity = iH; }

        if (state.cargoTilt !== undefined) cargoGroup.rotation.z = state.cargoTilt;

        const smk = state.smokeLevel || 0;
        const showSmk = smk > 0.05;
        smokeGroup.visible = showSmk;
        if (showSmk) {
          for (const p of smokePuffs) {
            p.phase = (p.phase + dt * (0.65 + smk * 0.8)) % 1.0;
            p.mesh.position.set(Math.sin(p.phase * 7) * 0.25 * p.phase, p.phase * 2.2, -p.phase * 0.6);
            const sc = 0.6 + p.phase * 1.9; p.mesh.scale.set(sc, sc, sc);
            p.mesh.material.opacity = Math.sin(p.phase * Math.PI) * Math.min(0.8, smk);
            p.mesh.material.color.setHex(smk > 0.65 ? 0x303338 : 0xdde5ed);
          }
        }

        const applyHotGlow = (mat, heatVal) => {
          if (!mat || !mat.emissive) return;
          const h = Math.max(0, Math.min(1, heatVal || 0));
          if (h > 0.14) {
            const norm = (h - 0.14) / 0.86;
            mat.emissive.setRGB(1.0, Math.min(0.45, norm * norm * 0.48), Math.max(0, (norm - 0.72) * 0.35));
            mat.emissiveIntensity = norm * norm * 3.4;
          } else {
            mat.emissive.setRGB(0, 0, 0);
            mat.emissiveIntensity = 0;
          }
        };
        applyHotGlow(matMainBarrelHot, state.barrelHeat);
        applyHotGlow(matAutoBarrelHot, state.autoBarrelHeat !== undefined ? state.autoBarrelHeat : state.barrelHeat);

        const isFlir = (state.thermalMode === 1);
        thermalGroup.visible = isFlir;
        if (thBarrelMesh) thBarrelMesh.visible = isFlir && ((state.barrelHeat || 0) > 0.04);
        if (isFlir) {
          const cTemp = state.coolantTemp !== undefined ? state.coolantTemp : 82;
          const eTemp = state.egtTemp !== undefined ? state.egtTemp : 300;
          const engNorm = Math.max(0, Math.min(1.0, (cTemp - 42) / 56));
          const egtNorm = Math.max(0, Math.min(1.0, (eTemp - 160) / 520));
          matThEng.opacity = Math.min(0.88, engNorm * 0.64 + egtNorm * 0.24);
          matThExh.opacity = Math.min(0.94, engNorm * 0.35 + egtNorm * 0.62);
          if (thBarrelMesh) {
            const bH = Math.max(0, Math.min(1.0, state.barrelHeat || 0));
            matThBar.opacity = Math.min(0.95, bH * 0.92);
          }
          const spdWarm = Math.min(0.32, (state.speedKmh || 0) / 260);
          if (matTire && matTire.emissive) {
            matTire.emissive.setHex(0xffffff);
            matTire.emissiveIntensity = spdWarm;
          }
        } else {
          if (matTire && matTire.emissive) {
            matTire.emissive.setHex(0x000000);
            matTire.emissiveIntensity = 0;
          }
        }
      }
    };
    rig.armorTurretPivot = tankTurretPivot || btrTurretPivot || shilkaTurretPivot || gradTurretPivot || null;
    if (_ctx.spgSpades) rig.spgSpades = _ctx.spgSpades;
    rig.tankTurretPivot = tankTurretPivot || null;
    rig.armorChassis = chassis;
    rig.cockpitGrp = (cockpit && cockpit.cockpitGrp) ? cockpit.cockpitGrp : null;
    rig.shilkaGunPitch = shilkaGunPitch || null;
    rig.shilkaMuzzleTips = _ctx.shilkaMuzzleTips || null;
    rig.shilkaSamTips = _ctx.shilkaSamTips || null;
    rig.shilkaSamMissiles = _ctx.shilkaSamMissiles || null;
    rig.ratteRearTurrets = _ctx.ratteRearTurrets || null;
    rig.ratteAaTurrets = _ctx.ratteAaTurrets || null;
    rig.tankMainFlash = tankMainFlash || null;
    rig.tankCoaxFlash = tankCoaxFlash || null;
    rig.tankGunPitch = tankGunPitch || null;
    rig.gradPodPitch = gradPodPitch || null;
    rig.gradFlashMesh = gradFlashMesh || null;
    rig.applyUpgrades(vState);
    return rig;
  }
});
