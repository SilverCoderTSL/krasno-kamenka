// ============================================================================
// js/weather.js — Dynamic 24h Time-of-Day, Sky, Rain/Snow/Fog, Hurricanes & Lighting
// Zero per-frame THREE.Color allocations; dynamic coupling to hurricanes & sea dread!
// ============================================================================
window.KK = window.KK || {};

KK.WeatherSystem = class WeatherSystem {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 8.5;
    this.timeScale = 1.0;
    this.weather = "clear";
    this.lightningFlash = 0;
    this.nextLightning = 6;
    this.isNight = false;

    // Pre-allocated scratch colors (ZERO per-frame THREE.Color GC churn!)
    this._skyA        = new THREE.Color(0x050914);
    this._skyB        = new THREE.Color(0x6fa6d6);
    this._twilightCol = new THREE.Color(0xd16c43);
    this._stormCol    = new THREE.Color(0x141b24);
    this._hurricaneCol = new THREE.Color(0x0a1920);
    this._eyeCol      = new THREE.Color(0x4b6a82);
    this._abyssCol    = new THREE.Color(0x071520);
    this._nvgCol      = new THREE.Color(0x16381c);
    this._flirCol     = new THREE.Color(0x1b222c);
    this._flashCol    = new THREE.Color(0xeef6ff);
    this._skyOut      = new THREE.Color(0xa5bed4);

    this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.3);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 280;
    const d = 85;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00025;
    this.sunLight.shadow.normalBias = 0.05;
    this._sunDir = new THREE.Vector3();
    this._sunRight = new THREE.Vector3();
    this._sunUp = new THREE.Vector3();
    this._worldUp = new THREE.Vector3(0, 1, 0);
    this._sunColDay = new THREE.Color(0xfff5e4);
    this._sunColGold = new THREE.Color(0xffb870);
    this._sunColDusk = new THREE.Color(0xff7e4a);
    this._sunColNight = new THREE.Color(0x5c7ca8);
    this._sunColOut = new THREE.Color(0xfff5e4);
    this._gndColDay = new THREE.Color(0x3b352a);
    this._gndColTwi = new THREE.Color(0x4a3128);
    this._gndColHurr = new THREE.Color(0x16242b);
    this._gndColOut = new THREE.Color(0x3b352a);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(0x9fc2e6, 0x3b352a, 0.55);
    this.scene.add(this.hemiLight);
    this.opticMode = 0; // 0 = Day, 1 = FLIR Thermal, 2 = Green NVG, 3 = Crimson Red NVD
    this.nvgLight = new THREE.PointLight(0xffffff, 0, 260, 0.55);
    this.nvgLight.visible = true; // v20.1 Keep visible=true (intensity=0 when off) to avoid GLSL shader recompile freeze!
    this.scene.add(this.nvgLight);
    this.scene.background = this._skyOut;
    this.scene.fog = new THREE.FogExp2(0xa5bed4, 0.0014);

    this.sunOrb = new THREE.Mesh(new THREE.SphereGeometry(14, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff0b5, fog: false }));
    this.scene.add(this.sunOrb);
    this.moonOrb = new THREE.Mesh(new THREE.SphereGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0xd9e6ff, fog: false }));
    this.scene.add(this.moonOrb);

    const starCount = 700, starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(0.15 + Math.random() * 0.85);
      const r = 460;
      starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      starPos[i * 3 + 1] = Math.cos(ph) * r;
      starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.1, transparent: true, opacity: 0, fog: false });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.stars);

    this.precipCount = 1200;
    const pPos = new Float32Array(this.precipCount * 3);
    for (let i = 0; i < this.precipCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 90;
      pPos[i * 3 + 1] = Math.random() * 42;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 90;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    this.precipMat = new THREE.PointsMaterial({ color: 0xc2dcf5, size: 0.35, transparent: true, opacity: 0.0, depthWrite: false });
    this.precipPoints = new THREE.Points(pGeo, this.precipMat);
    this.scene.add(this.precipPoints);

    // v21.2 SIMPLE MULTI-ALTITUDE CLOUDS (1 single InstancedMesh draw call — clear visual height indicator!)
    // Deck 1: Cumulus (~230-310m) | Deck 2: High Stratus (~520-640m) | Deck 3: Jet Cirrus (~860-960m)
    this._cloudColor = new THREE.Color(0xf6f9ff);
    this._cloudDarkCol = new THREE.Color(0x525d6b);
    this._cloudNightCol = new THREE.Color(0x1b2638);
    this._cloudTwilightCol = new THREE.Color(0xf4a882);
    this._cloudDummy = new THREE.Object3D();
    this._cloudWindX = 0;
    this._cloudWindZ = 0;
    this._cloudSpan = 4200; // Seamless 4.2km wrapping tile around camera
    this._cloudPuffs = [];
    this._initSimpleClouds();
  }

  _initSimpleClouds() {
    // Deterministic seeded PRNG so clouds look balanced and consistent across sessions
    let s = 2120911;
    const rng = () => { s = (Math.imul(s ^ (s >>> 15), 2246822507) + 1013904223) >>> 0; return (s & 0xffffff) / 0x1000000; };
    const span = this._cloudSpan;
    const puffs = [];

    // Helper to add a simple clustered cloud (3-5 crisp soft-shaded puffs per cloud)
    const addCloudCluster = (count, minY, maxY, minW, maxW, minH, maxH, minPuffs, maxPuffs, driftMult) => {
      for (let i = 0; i < count; i++) {
        const cx = (rng() - 0.5) * span;
        const cz = (rng() - 0.5) * span;
        const cy = minY + rng() * (maxY - minY);
        const baseW = minW + rng() * (maxW - minW);
        const baseD = baseW * (0.58 + rng() * 0.52);
        const baseH = minH + rng() * (maxH - minH);
        const nP = minPuffs + Math.floor(rng() * (maxPuffs - minPuffs + 1));
        for (let p = 0; p < nP; p++) {
          const isCore = (p === 0);
          const ox = isCore ? 0 : (rng() - 0.5) * baseW * 0.85;
          const oz = isCore ? 0 : (rng() - 0.5) * baseD * 0.85;
          const oy = isCore ? (baseH * 0.14) : (rng() - 0.45) * baseH * 0.42;
          const sx = baseW * (isCore ? 1.0 : (0.48 + rng() * 0.46));
          const sy = baseH * (isCore ? 1.0 : (0.52 + rng() * 0.45));
          const sz = baseD * (isCore ? 1.0 : (0.48 + rng() * 0.46));
          puffs.push({ x: cx + ox, y: cy + oy, z: cz + oz, sx, sy, sz, driftMult });
        }
      }
    };

    // Deck 1: Low-mid fluffy cumulus (230m - 315m) — classic visual gauge right above hills/towns
    addCloudCluster(44, 230, 315, 48, 118, 12, 24, 3, 5, 1.0);
    // Deck 2: Mid-high layered stratus/cumulus (520m - 640m) — aircraft cruise altitude gauge
    addCloudCluster(28, 520, 640, 80, 175, 10, 20, 2, 4, 1.45);
    // Deck 3: High jet-stream cirrus bands (860m - 970m) — fighter ceiling reference
    addCloudCluster(18, 860, 970, 115, 230, 6, 12, 2, 3, 2.0);

    this._cloudPuffs = puffs;
    const cloudGeo = new THREE.BoxGeometry(1, 1, 1);
    this.cloudMat = new THREE.MeshLambertMaterial({
      color: 0xf6f9ff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    this.cloudMesh = new THREE.InstancedMesh(cloudGeo, this.cloudMat, puffs.length);
    this.cloudMesh.castShadow = false;
    this.cloudMesh.receiveShadow = false;
    this.cloudMesh.frustumCulled = false;
    this.cloudMesh.renderOrder = 2;
    this.scene.add(this.cloudMesh);
    this._cloudUpdateTick = 0;
  }

  _updateSimpleClouds(dt, focusLocalPos, dayFactor, twilight, effHurr, inEye, stormMods) {
    if (!this.cloudMesh || !this._cloudPuffs || this._cloudPuffs.length === 0) return;

    // Hide clouds only when underwater or during dense ground fog if totally obscured; keep visible in sky!
    const isStormy = (this.weather === "storm" || this.weather === "rain" || effHurr > 0.25);
    const isOvercast = (this.weather === "overcast" || this.weather === "snow");

    // Gentle wind drift across the sky
    const windBase = effHurr > 0.2 ? (28 + effHurr * 45) : (isStormy ? 18 : 7.5);
    this._cloudWindX += windBase * dt;
    this._cloudWindZ += windBase * 0.35 * dt;

    // Color & opacity coupling to time-of-day, weather, and optic mode (ZERO GC!)
    if (this.opticMode === 2 || this.opticMode === 3) {
      this._cloudColor.setHex(this.opticMode === 3 ? 0x6b2830 : 0x3b7d48);
      this.cloudMat.opacity = 0.52;
    } else if (this.opticMode === 1) {
      this._cloudColor.setHex(0x2d3845);
      this.cloudMat.opacity = 0.48;
    } else {
      this._cloudColor.copy(this._cloudNightCol).lerp(this._flashCol, dayFactor);
      if (twilight > 0.05) this._cloudColor.lerp(this._cloudTwilightCol, twilight * 0.58);
      if (isStormy) {
        this._cloudColor.lerp(this._cloudDarkCol, 0.72);
      } else if (isOvercast) {
        this._cloudColor.lerp(this._cloudDarkCol, 0.36);
      }
      if (this.lightningFlash > 0.05) {
        this._cloudColor.lerp(this._flashCol, Math.min(0.85, this.lightningFlash * 0.65));
      }
      const targetOp = inEye ? 0.55 : (isStormy ? 0.88 : (isOvercast ? 0.84 : (this.weather === "fog" ? 0.45 : 0.76)));
      this.cloudMat.opacity = targetOp;
    }
    this.cloudMat.color.copy(this._cloudColor);

    // Update wrapped instanced transforms EVERY frame (prevents 30Hz stutter & floating-origin 1-frame snap jitter at supersonic speeds!)
    const span = this._cloudSpan;
    const half = span * 0.5;
    const hasGlobal = !!(stormMods && typeof stormMods.focusGx === "number");
    const fgx = hasGlobal ? stormMods.focusGx : focusLocalPos.x;
    const fgz = hasGlobal ? stormMods.focusGz : focusLocalPos.z;
    const ox = hasGlobal ? (stormMods.originX || 0) : 0;
    const oz = hasGlobal ? (stormMods.originZ || 0) : 0;

    // Use direct matrix element write (zero Quaternion/Euler overhead, ~0.04ms for 280 puffs!)
    const puffs = this._cloudPuffs;
    const wx = this._cloudWindX;
    const wz = this._cloudWindZ;
    const arr = this.cloudMesh.instanceMatrix.array;
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      let dx = (p.x + wx * p.driftMult) - fgx;
      let dz = (p.z + wz * p.driftMult) - fgz;
      dx = ((dx % span) + span + half) % span - half;
      dz = ((dz % span) + span + half) % span - half;
      const lx = (fgx + dx) - ox;
      const lz = (fgz + dz) - oz;
      const o = i * 16;
      arr[o]     = p.sx; arr[o + 1]  = 0;    arr[o + 2]  = 0;    arr[o + 3]  = 0;
      arr[o + 4] = 0;    arr[o + 5]  = p.sy; arr[o + 6]  = 0;    arr[o + 7]  = 0;
      arr[o + 8] = 0;    arr[o + 9]  = 0;    arr[o + 10] = p.sz; arr[o + 11] = 0;
      arr[o + 12]= lx;   arr[o + 13] = p.y;  arr[o + 14] = lz;   arr[o + 15] = 1;
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;
  }

  getGripModifier() {
    switch (this.weather) {
      case "rain": return 0.78;
      case "storm": return 0.68;
      case "hurricane": return 0.56;
      case "snow": return 0.58;
      case "fog": return 0.90;
      default: return 1.0;
    }
  }

  setEnvironment(timeOfDay, weather, timeScale) {
    if (typeof timeOfDay === "number" && !isNaN(timeOfDay)) this.timeOfDay = timeOfDay % 24;
    if (weather) this.weather = weather;
    if (typeof timeScale === "number") this.timeScale = timeScale;
  }

  getTimeString() {
    const hrs = Math.floor(this.timeOfDay);
    const mins = Math.floor((this.timeOfDay - hrs) * 60);
    return String(hrs).padStart(2, "0") + ":" + String(mins).padStart(2, "0");
  }

  update(dt, focusLocalPos, audio, stormMods = null) {
    this.timeOfDay = (this.timeOfDay + dt * 0.02 * this.timeScale) % 24.0;
    const sunAngle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    const sunY = Math.sin(sunAngle), sunX = Math.cos(sunAngle), sunZ = 0.32;
    this.isNight = sunY < 0.04;

    const hIntensity = stormMods && typeof stormMods.hurricaneIntensity === "number"
      ? Math.max(0, Math.min(1, stormMods.hurricaneIntensity)) : 0;
    const inEye = !!(stormMods && stormMods.inEye);
    const seaDread = stormMods && typeof stormMods.seaDread === "number"
      ? Math.max(0, Math.min(1, stormMods.seaDread)) : 0;
    const modWindX = (stormMods && typeof stormMods.windX === "number") ? stormMods.windX : 0;
    const modWindZ = (stormMods && typeof stormMods.windZ === "number") ? stormMods.windZ : 0;

    const isHurricaneWeather = (this.weather === "hurricane");
    const effHurr = inEye ? 0 : Math.max(isHurricaneWeather ? 0.78 : 0, hIntensity);

    // Global-phase-locked light-space texel snapping: eliminates shadow swimming, bounce shimmer & 450m origin-shift pops!
    const isDayArc = (sunY >= -0.05);
    const rawX = isDayArc ? sunX : -sunX;
    const rawY = isDayArc ? Math.max(0.18, sunY) : Math.max(0.22, -sunY);
    const rawZ = isDayArc ? sunZ : -sunZ;
    this._sunDir.set(rawX, rawY, rawZ).normalize();

    if (!stormMods || stormMods.updateShadow !== false) {
      const mapRes = (this.sunLight.shadow && this.sunLight.shadow.mapSize.width) || 1024;
      const frustumW = this.sunLight.shadow.camera.right - this.sunLight.shadow.camera.left;
      const texelSize = frustumW / mapRes;

      this._sunRight.crossVectors(this._worldUp, this._sunDir).normalize();
      this._sunUp.crossVectors(this._sunDir, this._sunRight).normalize();

      const ox = (stormMods && typeof stormMods.originX === "number") ? stormMods.originX : 0;
      const oz = (stormMods && typeof stormMods.originZ === "number") ? stormMods.originZ : 0;
      const fgx = (stormMods && typeof stormMods.focusGx === "number") ? stormMods.focusGx : focusLocalPos.x;
      const fgy = (stormMods && typeof stormMods.focusGy === "number") ? stormMods.focusGy : focusLocalPos.y;
      const fgz = (stormMods && typeof stormMods.focusGz === "number") ? stormMods.focusGz : focusLocalPos.z;

      const uG = Math.round((fgx * this._sunRight.x + fgy * this._sunRight.y + fgz * this._sunRight.z) / texelSize) * texelSize;
      const vG = Math.round((fgx * this._sunUp.x + fgy * this._sunUp.y + fgz * this._sunUp.z) / texelSize) * texelSize;
      const wG = Math.round((fgx * this._sunDir.x + fgy * this._sunDir.y + fgz * this._sunDir.z) / texelSize) * texelSize;

      const tx = (this._sunRight.x * uG + this._sunUp.x * vG + this._sunDir.x * wG) - ox;
      const ty = (this._sunRight.y * uG + this._sunUp.y * vG + this._sunDir.y * wG);
      const tz = (this._sunRight.z * uG + this._sunUp.z * vG + this._sunDir.z * wG) - oz;

      const orbitDist = 115;
      this.sunLight.target.position.set(tx, ty, tz);
      this.sunLight.position.set(
        tx + this._sunDir.x * orbitDist,
        ty + this._sunDir.y * orbitDist,
        tz + this._sunDir.z * orbitDist
      );
      this.sunLight.target.updateMatrixWorld();
      this.sunLight.updateMatrixWorld();
    }

    const skyBlocked = !inEye && (this.weather === "storm" || this.weather === "fog" || effHurr > 0.35);
    this.sunOrb.position.set(focusLocalPos.x + sunX * 400, focusLocalPos.y + sunY * 400, focusLocalPos.z + sunZ * 400);
    this.sunOrb.visible = sunY > -0.15 && !skyBlocked;

    this.moonOrb.position.set(focusLocalPos.x - sunX * 390, focusLocalPos.y - sunY * 390, focusLocalPos.z - sunZ * 390);
    this.moonOrb.visible = sunY < 0.1 && !skyBlocked;

    this.stars.position.copy(focusLocalPos);
    this.starMat.opacity = (this.weather === "clear" && effHurr < 0.15) || inEye
      ? Math.max(0, Math.min(1, (-sunY - 0.05) * 3.5)) * (inEye ? 0.75 : 1.0)
      : 0;

    const dayFactor = Math.max(0, Math.min(1, (sunY + 0.12) / 0.42));
    const twilight = Math.max(0, 1 - Math.abs(sunY - 0.02) / 0.22);

    // Zero-GC sky color composition
    this._skyA.setHex(0x050914);
    this._skyB.setHex(0x6fa6d6);
    this._skyOut.copy(this._skyA).lerp(this._skyB, dayFactor);
    this._skyOut.lerp(this._twilightCol, twilight * 0.52);

    let fogDensity = 0.0012, lightMult = 1.0;
    if (this.weather === "overcast") {
      this._stormCol.setHex(0x4b5561);
      this._skyOut.lerp(this._stormCol, 0.55 * dayFactor + 0.15);
      fogDensity = 0.0022; lightMult = 0.65;
    } else if (this.weather === "rain") {
      this._stormCol.setHex(0x283440);
      this._skyOut.lerp(this._stormCol, 0.72 * dayFactor + 0.25);
      fogDensity = 0.0038; lightMult = 0.48;
    } else if (this.weather === "storm") {
      this._stormCol.setHex(0x141b24);
      this._skyOut.lerp(this._stormCol, 0.85);
      fogDensity = 0.0052; lightMult = 0.34;
    } else if (this.weather === "hurricane") {
      this._skyOut.lerp(this._hurricaneCol, 0.90);
      fogDensity = 0.0068; lightMult = 0.26;
    } else if (this.weather === "fog") {
      this._stormCol.setHex(0x8c9aa3);
      this._skyOut.lerp(this._stormCol, 0.78 * dayFactor + 0.12);
      fogDensity = 0.0135; lightMult = 0.55;
    } else if (this.weather === "snow") {
      this._stormCol.setHex(0xaab8c4);
      this._skyOut.lerp(this._stormCol, 0.65 * dayFactor + 0.15);
      fogDensity = 0.0062; lightMult = 0.62;
    }

    // Dynamic Hurricane Eyewall vs Calm Eye atmospheric coupling!
    if (inEye) {
      this._eyeCol.setHex(dayFactor > 0.25 ? 0x5c7f99 : 0x162436);
      this._skyOut.lerp(this._eyeCol, 0.62);
      fogDensity = Math.min(fogDensity, 0.0024);
      lightMult = Math.max(lightMult, 0.68);
    } else if (effHurr > 0.01) {
      // Bruised tempest teal-black sky & thickening sea-spray fog!
      const hBlend = Math.min(0.92, effHurr * 0.88);
      this._skyOut.lerp(this._hurricaneCol, hBlend);
      fogDensity = Math.max(fogDensity, 0.0028 + effHurr * 0.0064);
      lightMult = Math.min(lightMult, 1.0 - effHurr * 0.74);
    }

    // v21.0 ALTITUDE-AWARE AVIATION VISIBILITY: Thin ground haze cleanly when airborne!
    if (stormMods && stormMods.airborne && effHurr < 0.25 && this.weather !== "fog") {
      const agl = Math.max(0, stormMods.agl || 0);
      const altThin = Math.max(0.24, 0.42 - Math.min(0.18, (agl / 600) * 0.18));
      fogDensity *= (this.weather === "storm" || this.weather === "rain") ? Math.max(0.55, altThin) : altThin;
    }

        // Dynamic Abyssal Sea Dread atmospheric coupling (giant cryptids looming from mist!)
    if (seaDread > 0.15) {
      const dreadT = Math.min(1, (seaDread - 0.15) / 0.85);
      this._skyOut.lerp(this._abyssCol, dreadT * 0.52);
      fogDensity += dreadT * 0.0034;
      lightMult *= (1.0 - dreadT * 0.28);
    }

    // Storm & Hurricane Lightning
    if (!inEye && (this.weather === "storm" || effHurr > 0.22)) {
      const rateMult = effHurr > 0.22 ? (1.6 + effHurr * 2.4) : 1.0;
      this.nextLightning -= dt * rateMult;
      if (this.nextLightning <= 0) {
        this.lightningFlash = effHurr > 0.4 ? 1.15 : 1.0;
        this.nextLightning = effHurr > 0.35 ? (2.2 + Math.random() * 5.2) : (5 + Math.random() * 14);
        if (audio && audio.playThunder) audio.playThunder();
      }
    }
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.8);
      this._skyOut.lerp(this._flashCol, Math.min(0.85, this.lightningFlash * 0.7));
    }

    const sunInt = (sunY > 0) ? (0.15 + dayFactor * 1.35) * lightMult : (0.10 * lightMult);

    if (this.opticMode === 2 || this.opticMode === 3) {
      // v14.2 TRUE LIGHT-AMPLIFYING NIGHT VISION (1PN51 Green NVG or 140A4 Crimson RED NVD!)
      const isRed = (this.opticMode === 3);
      this._nvgCol.setHex(isRed ? 0x361418 : 0x16381c);
      this.scene.background = this._nvgCol;
      this.scene.fog.color.copy(this._nvgCol);
      this.scene.fog.density = Math.min(fogDensity * 0.32, 0.0024);

      this.sunLight.intensity = Math.max(1.25, sunInt + 0.95);
      this.sunLight.color.setHex(isRed ? 0xffc8c8 : 0xc8ffd0);
      this.hemiLight.intensity = 1.65;
      this.hemiLight.color.setHex(isRed ? 0xffb8be : 0xb8ffc4);
      this.hemiLight.groundColor.setHex(isRed ? 0x5c2a2e : 0x2b5c34);

      this.nvgLight.position.set(focusLocalPos.x, focusLocalPos.y + 18, focusLocalPos.z);
      this.nvgLight.color.setHex(isRed ? 0xffd6d6 : 0xd8ffe0);
      this.nvgLight.intensity = 2.6;
    } else if (this.opticMode === 1) {
      // FLIR White-Hot Thermal: crisp dark-slate background so white-hot targets pop!
      this.scene.background = this._flirCol;
      this.scene.fog.color.copy(this._flirCol);
      this.scene.fog.density = Math.min(fogDensity * 0.35, 0.0022);
      this.sunLight.intensity = Math.max(0.95, sunInt + 0.55);
      this.sunLight.color.setHex(0xdce6f2);
      this.hemiLight.intensity = 0.95;
      this.hemiLight.color.setHex(0xb8c8d8);
      this.hemiLight.groundColor.setHex(0x3a424d);
      this.nvgLight.intensity = 0;
    } else {
      this.nvgLight.intensity = 0;
      this.scene.background = this._skyOut;
      this.scene.fog.color.copy(this._skyOut);
      // Smooth exponential fog transition (eliminates jarring snaps when weather/biomes change!)
      if (this._fogSmooth === undefined) this._fogSmooth = fogDensity;
      this._fogSmooth += (fogDensity - this._fogSmooth) * Math.min(1, dt * 1.6);
      this.scene.fog.density = this._fogSmooth;
      this.sunLight.intensity = sunInt + this.lightningFlash * 2.2;
      // Smooth zero-GC golden-hour/twilight color lerping (eliminates sudden dawn/dusk lighting pops!)
      if (sunY >= 0.03) {
        const tG = Math.max(0, Math.min(1, (sunY - 0.03) / 0.22));
        this._sunColOut.copy(this._sunColGold).lerp(this._sunColDay, tG);
      } else if (sunY >= -0.06) {
        const tD = Math.max(0, Math.min(1, (sunY + 0.06) / 0.09));
        this._sunColOut.copy(this._sunColDusk).lerp(this._sunColGold, tD);
      } else {
        const tN = Math.max(0, Math.min(1, (sunY + 0.16) / 0.10));
        this._sunColOut.copy(this._sunColNight).lerp(this._sunColDusk, tN);
      }
      this.sunLight.color.copy(this._sunColOut);
      this.hemiLight.intensity = (0.10 + dayFactor * 0.55) * lightMult + this.lightningFlash * 0.6;
      this.hemiLight.color.copy(this._skyOut);
      this._gndColOut.copy(this._gndColDay).lerp(this._gndColTwi, Math.min(1, twilight));
      if (effHurr > 0.05) this._gndColOut.lerp(this._gndColHurr, Math.min(1, effHurr));
      this.hemiLight.groundColor.copy(this._gndColOut);
    }

    this._updateSimpleClouds(dt, focusLocalPos, dayFactor, twilight, effHurr, inEye, stormMods);

    const precipEnabled = (this.precipEnabled !== false);
    const isRain = precipEnabled && !inEye && (this.weather === "rain" || this.weather === "storm" || effHurr > 0.12);
    const isSnow = precipEnabled && !inEye && (this.weather === "snow") && effHurr <= 0.12;
    if (this.precipPoints) this.precipPoints.visible = (isRain || isSnow);
    if (isRain || isSnow) {
      if (isRain) {
        const baseOp = this.weather === "storm" ? 0.72 : (this.weather === "rain" ? 0.52 : 0.25);
        this.precipMat.opacity = Math.min(0.95, Math.max(baseOp, 0.38 + effHurr * 0.56));
        this.precipMat.size = 0.28 + effHurr * 0.18;
        this.precipMat.color.setHex(effHurr > 0.35 ? 0xc2e2f2 : 0xa9c9e8);
      } else {
        this.precipMat.opacity = 0.85;
        this.precipMat.size = 0.52;
        this.precipMat.color.setHex(0xffffff);
      }
      this.precipPoints.position.copy(focusLocalPos);

      const pos = this.precipPoints.geometry.attributes.position;
      const fallSpeed = isRain
        ? Math.max(this.weather === "storm" ? 44 : 30, 34 + effHurr * 36)
        : 5.5;
      let windX = isRain ? (this.weather === "storm" ? 12 : 4) : Math.sin(this.timeOfDay * 40) * 3;
      let windZ = 0;
      if (effHurr > 0.05) {
        const hasModWind = (Math.abs(modWindX) + Math.abs(modWindZ)) > 0.5;
        if (hasModWind) {
          // Tilt rain streaks dramatically along hurricane cyclonic wind vector!
          windX = modWindX * 1.35;
          windZ = modWindZ * 1.35;
        } else {
          windX = 18 + effHurr * 24;
          windZ = 10 + effHurr * 16;
        }
      }

      for (let i = 0; i < this.precipCount; i++) {
        let px = pos.getX(i) + windX * dt;
        let py = pos.getY(i) - fallSpeed * dt;
        let pz = pos.getZ(i) + windZ * dt;
        if (py < -4 || px > 46 || px < -46 || pz > 46 || pz < -46) {
          py = 36 + Math.random() * 8;
          px = (Math.random() - 0.5) * 86;
          pz = (Math.random() - 0.5) * 86;
        }
        pos.setXYZ(i, px, py, pz);
      }
      pos.needsUpdate = true;
    } else {
      this.precipMat.opacity = 0;
    }
  }
};
