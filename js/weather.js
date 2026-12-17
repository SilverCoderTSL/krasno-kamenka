// ============================================================================
// js/weather.js — Synergistic Dynamic Weather, Gradient Sky Dome, Fixed-Altitude
// Multi-Layer Clouds, Golden-Hour/Clearing Sun Shafts, Slanted Rain & Delayed Thunder
// ============================================================================
window.KK = window.KK || {};

KK.WeatherSystem = class WeatherSystem {
  constructor(scene) {
    this.scene = scene;
    this.timeOfDay = 8.5;
    this.timeScale = 1.0;
    this.weather = "clear";
    this.isNight = false;

    // Auto-evolving realistic weather fronts (ON by default; each front lasts 3.5–6.5 min)
    this.autoWeather = true;
    this._frontTimer = 240 + Math.random() * 140;
    this._clearingGlow = 0.0;
    this._wasRaining = false;

    // Continuous physical atmospheric state (20–30s staged buildup!)
    this.state = {
      cloudCover: 0.14,
      cloudDarkness: 0.08,
      rainIntensity: 0.0,
      snowIntensity: 0.0,
      fogDensity: 0.0011,
      windSpeed: 3.5,
      windAngle: 0.45,
      gust: 1.0,
      stormEnergy: 0.0,
      lightMult: 1.0,
      wetness: 0.0
    };
    this.windX = 3.0;
    this.windZ = 1.5;
    this._windPhase = 0;

    this.lightningFlash = 0;
    this._lightningEnv = 0;
    this._lightningSecondaryAt = 0;
    this.nextLightning = 7;
    this._pendingThunders = [];
    this._boltLife = 0;

    // Pre-allocated scratch colors (ZERO per-frame THREE.Color GC churn!)
    this._skyZenithDay   = new THREE.Color(0x2866a8);
    this._skyHorizonDay  = new THREE.Color(0x9bc4e6);
    this._skyZenithNight = new THREE.Color(0x03060f);
    this._skyHorizonNight= new THREE.Color(0x0d182b);
    this._twilightCol    = new THREE.Color(0xe07442);
    this._stormZenith    = new THREE.Color(0x161f2b);
    this._stormHorizon   = new THREE.Color(0x3a4654);
    this._fogHorizon     = new THREE.Color(0x9aa8b2);
    this._snowHorizon    = new THREE.Color(0xb8c6d2);
    this._hurricaneCol   = new THREE.Color(0x0a1920);
    this._eyeCol         = new THREE.Color(0x4b6a82);
    this._abyssCol       = new THREE.Color(0x071520);
    this._nvgCol         = new THREE.Color(0x16381c);
    this._flirCol        = new THREE.Color(0x1b222c);
    this._flashCol       = new THREE.Color(0xeef6ff);
    this._skyOut         = new THREE.Color(0x9bc4e6);
    this._zenithOut      = new THREE.Color(0x2866a8);
    this._sunHaloCol     = new THREE.Color(0xffe7b3);
    this._tmpColA        = new THREE.Color();
    this._tmpColB        = new THREE.Color();

    // Directional Sun/Moon Light with Texel-Snapped Shadows
    this.sunLight = new THREE.DirectionalLight(0xfff5e0, 1.3);
    this.sunLight.castShadow = true;
    const shadRes = KK.IS_INTEGRATED_GPU ? 1024 : 2048;
    this.sunLight.shadow.mapSize.width = shadRes;
    this.sunLight.shadow.mapSize.height = shadRes;
    this.sunLight.shadow.camera.near = 24;
    this.sunLight.shadow.camera.far = 260;
    const d = 54;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00035;
    this.sunLight.shadow.normalBias = 0.05;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this._sunDir = new THREE.Vector3();
    this._sunRight = new THREE.Vector3();
    this._sunUp = new THREE.Vector3();
    this._worldUp = new THREE.Vector3(0, 1, 0);
    this._focusWorld = new THREE.Vector3();
    this._smoothSunDir = new THREE.Vector3(0.5, 0.7, 0.3).normalize();
    this._rayQuat = new THREE.Quaternion();

    this.hemiLight = new THREE.HemisphereLight(0x9fc2e6, 0x3b352a, 0.55);
    this.scene.add(this.hemiLight);
    this.opticMode = 0; // 0 = Day, 1 = FLIR Thermal, 2 = Green NVG, 3 = Crimson Red NVD
    this.nvgLight = new THREE.PointLight(0xffffff, 0, 260, 0.55);
    this.nvgLight.visible = true;
    this.scene.add(this.nvgLight);

    this.scene.background = this._skyOut;
    this.scene.fog = new THREE.FogExp2(0x9bc4e6, 0.0012);

    // ========================================================================
    // 1. PROCEDURAL GRADIENT SKY DOME + MIE SUN HALO (Zero-GC ShaderMaterial)
    // ========================================================================
    this._skyUniforms = {
      uZenith:   { value: this._zenithOut.clone() },
      uHorizon:  { value: this._skyOut.clone() },
      uSunDir:   { value: new THREE.Vector3(0.4, 0.6, 0.3).normalize() },
      uSunCol:   { value: new THREE.Color(0xffe9b5) },
      uTwilight: { value: 0.0 },
      uSunVis:   { value: 1.0 },
      uFlash:    { value: 0.0 }
    };
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this._skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vWorldDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunCol;
        uniform float uTwilight;
        uniform float uSunVis;
        uniform float uFlash;
        varying vec3 vWorldDir;
        void main() {
          vec3 dir = normalize(vWorldDir);
          float h = clamp(dir.y, 0.0, 1.0);
          float grad = pow(h, 0.58);
          vec3 col = mix(uHorizon, uZenith, grad);

          // Warm golden-hour horizon band concentrated toward sun azimuth
          float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
          float horizonBand = exp(-abs(dir.y) * 6.5);
          float warmGlow = horizonBand * uTwilight * (0.35 + 0.65 * pow(sunDot, 2.2));
          col = mix(col, uSunCol, clamp(warmGlow * 0.68, 0.0, 0.78));

          // Soft Mie scattering sun halo + crisp solar disk glow
          float disk = smoothstep(0.9990, 0.9997, sunDot) * 1.45 + pow(sunDot, 220.0) * 0.65;
          float halo = pow(sunDot, 10.0) * 0.26 + disk;
          col += uSunCol * halo * uSunVis;

          // Sheet lightning atmospheric glow
          col = mix(col, vec3(0.86, 0.93, 1.0), clamp(uFlash * 0.45, 0.0, 0.55));
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(480, 24, 14), skyMat);
    this.skyDome.frustumCulled = false;
    this.skyDome.renderOrder = -10;
    this.scene.add(this.skyDome);

    this.sunOrb = new THREE.Mesh(new THREE.SphereGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff2c2, fog: false }));
    this.scene.add(this.sunOrb);
    this.moonOrb = new THREE.Mesh(new THREE.SphereGeometry(9.5, 10, 10), new THREE.MeshBasicMaterial({ color: 0xd9e6ff, fog: false }));
    this.scene.add(this.moonOrb);

    // Twinkling Night Starfield
    const starCount = 700, starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(0.12 + Math.random() * 0.88);
      const r = 455;
      starPos[i * 3] = Math.sin(ph) * Math.cos(th) * r;
      starPos[i * 3 + 1] = Math.cos(ph) * r;
      starPos[i * 3 + 2] = Math.sin(ph) * Math.sin(th) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.0, transparent: true, opacity: 0, fog: false });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.stars);

    // ========================================================================
    // 2. FIXED WORLD-ALTITUDE MULTI-LAYER CLOUD DECKS (Pilots can climb THROUGH & ABOVE!)
    //    - Low Cumulus/Stratus Deck: fixed world Y = 245m–315m (sunlit top + dark storm base)
    //    - High Cirrus Deck: fixed world Y = 580m–650m (wispy high-altitude layer)
    // ========================================================================
    this._cloudTex = this._makeBillowingCloudTexture();
    this._cloudTopMat = new THREE.MeshBasicMaterial({
      map: this._cloudTex, color: 0xf4f8ff, transparent: true, opacity: 0.45,
      depthWrite: false, side: THREE.DoubleSide, fog: true
    });
    this._cloudBaseMat = new THREE.MeshBasicMaterial({
      map: this._cloudTex, color: 0x6b7c90, transparent: true, opacity: 0.35,
      depthWrite: false, side: THREE.DoubleSide, fog: true
    });
    this._cirrusMat = new THREE.MeshBasicMaterial({
      map: this._cloudTex, color: 0xeaf3ff, transparent: true, opacity: 0.20,
      depthWrite: false, side: THREE.DoubleSide, fog: true
    });

    this.cloudGroup = new THREE.Group();
    this._cloudCells = [];
    this._cirrusCells = [];
    const cloudGeo = new THREE.PlaneGeometry(1, 1);
    cloudGeo.rotateX(Math.PI * 0.5);

    const lowSpan = 2200;
    for (let i = 0; i < 28; i++) {
      const ang = i * 2.3999632;
      const rad = 120 + (i / 28) * 920;
      const wx = Math.cos(ang) * rad;
      const wz = Math.sin(ang) * rad;
      const worldAlt = 248 + (i % 5) * 14; // Fixed true world altitude (248–304m)
      const baseW = 190 + (i % 4) * 65;
      const baseD = 155 + ((i * 3) % 4) * 55;
      const rotY = (i * 0.83) % Math.PI;

      const grp = new THREE.Group();
      // Lower darker storm base puff
      const mBase = new THREE.Mesh(cloudGeo, this._cloudBaseMat);
      mBase.scale.set(baseW * 1.06, 1, baseD * 1.06);
      mBase.position.y = -7;
      mBase.rotation.y = rotY;
      // Upper sunlit cumulus crown puff
      const mTop = new THREE.Mesh(cloudGeo, this._cloudTopMat);
      mTop.scale.set(baseW, 1, baseD);
      mTop.position.y = 7;
      mTop.rotation.y = rotY + 0.4;
      grp.add(mBase, mTop);
      grp.frustumCulled = false;
      this.cloudGroup.add(grp);
      this._cloudCells.push({
        grp, bx: wx, bz: wz, worldAlt, span: lowSpan,
        threshold: (i / 28) * 0.82 // Clouds progressively appear as cloudCover rises 0→1!
      });
    }

    const highSpan = 3200;
    for (let i = 0; i < 14; i++) {
      const ang = i * 2.3999632 + 0.6;
      const rad = 220 + (i / 14) * 1250;
      const m = new THREE.Mesh(cloudGeo, this._cirrusMat);
      m.scale.set(340 + (i % 3) * 110, 1, 140 + ((i * 2) % 3) * 60);
      m.rotation.y = (i * 0.55) % Math.PI;
      m.frustumCulled = false;
      this.cloudGroup.add(m);
      this._cirrusCells.push({
        mesh: m, bx: Math.cos(ang) * rad, bz: Math.sin(ang) * rad,
        worldAlt: 585 + (i % 4) * 18, span: highSpan
      });
    }
    this.scene.add(this.cloudGroup);
    this._cloudDriftX = 0;
    this._cloudDriftZ = 0;

    // ========================================================================
    // 3. SUN-ANCHORED ATMOSPHERIC SHAFTS (ONLY Golden Hour or Post-Storm Clearing!)
    // ========================================================================
    this._sunRayTex = this._makeSoftRayTexture();
    this._sunRayMat = new THREE.MeshBasicMaterial({
      map: this._sunRayTex, color: 0xffd799, transparent: true, opacity: 0.0,
      blending: THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, fog: true
    });
    this.sunRayGroup = new THREE.Group();
    this._sunRays = [];
    const rayGeo = new THREE.PlaneGeometry(1, 1);
    for (let i = 0; i < 5; i++) {
      const rGrp = new THREE.Group();
      const wRay = 42 + (i % 3) * 18;
      const hRay = 290;
      const p1 = new THREE.Mesh(rayGeo, this._sunRayMat);
      p1.scale.set(wRay, hRay, 1);
      const p2 = new THREE.Mesh(rayGeo, this._sunRayMat);
      p2.scale.set(wRay, hRay, 1);
      p2.rotation.y = Math.PI * 0.5;
      rGrp.add(p1, p2);
      rGrp.frustumCulled = false;
      this.sunRayGroup.add(rGrp);
      // Positioned in a cohesive fan down-sun (never random scattered streaks!)
      this._sunRays.push({
        grp: rGrp,
        spread: (i - 2) * 58,
        depth: 165 + (i % 2) * 55
      });
    }
    this.scene.add(this.sunRayGroup);

    // ========================================================================
    // 4. WIND-SLANTED RAIN STREAKS (LineSegments) & SOFT SNOWFLAKES (Points)
    // ========================================================================
    this.rainCount = 950;
    this._rainBase = new Float32Array(this.rainCount * 3);
    const rainLinePos = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 84;
      const ry = Math.random() * 40;
      const rz = (Math.random() - 0.5) * 84;
      this._rainBase[i * 3] = rx;
      this._rainBase[i * 3 + 1] = ry;
      this._rainBase[i * 3 + 2] = rz;
      rainLinePos[i * 6] = rx;     rainLinePos[i * 6 + 1] = ry;       rainLinePos[i * 6 + 2] = rz;
      rainLinePos[i * 6 + 3] = rx; rainLinePos[i * 6 + 4] = ry - 1.1; rainLinePos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainLinePos, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xb8d8f4, transparent: true, opacity: 0.0, depthWrite: false
    });
    this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);

    // Soft circular snowflake sprites
    this.snowCount = 850;
    const snowPos = new Float32Array(this.snowCount * 3);
    for (let i = 0; i < this.snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 86;
      snowPos[i * 3 + 1] = Math.random() * 40;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 86;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    this.snowMat = new THREE.PointsMaterial({
      map: this._makeSnowflakeTexture(), color: 0xffffff, size: 0.58,
      transparent: true, opacity: 0.0, depthWrite: false
    });
    this.snowPoints = new THREE.Points(snowGeo, this.snowMat);
    this.snowPoints.frustumCulled = false;
    this.scene.add(this.snowPoints);
    // Keep legacy alias for any external visibility checks
    this.precipPoints = this.rainLines;

    // Distant 3D Jagged Horizon Lightning Bolt (flashes briefly on storm horizon)
    const boltPts = new Float32Array(8 * 3);
    const boltGeo = new THREE.BufferGeometry();
    boltGeo.setAttribute("position", new THREE.BufferAttribute(boltPts, 3));
    this._boltMat = new THREE.LineBasicMaterial({ color: 0xeef8ff, transparent: true, opacity: 0.0, fog: false });
    this._boltLine = new THREE.Line(boltGeo, this._boltMat);
    this._boltLine.frustumCulled = false;
    this._boltLine.visible = false;
    this.scene.add(this._boltLine);
  }

  _makeBillowingCloudTexture() {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 256;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    // Multi-lobe billowing cumulus puff silhouette (organic, never a plain single circle)
    const lobes = [
      [128, 128, 76, 0.72], [86, 134, 56, 0.58], [172, 132, 58, 0.56],
      [112, 98, 52, 0.62],  [152, 102, 48, 0.54], [126, 156, 54, 0.48],
      [64, 120, 36, 0.34],  [194, 122, 34, 0.32]
    ];
    for (const [cx, cy, r, alpha] of lobes) {
      const g = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
      g.addColorStop(0.0, `rgba(255,255,255,${alpha})`);
      g.addColorStop(0.55, `rgba(240,246,255,${alpha * 0.52})`);
      g.addColorStop(1.0, "rgba(230,240,255,0.0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return new THREE.CanvasTexture(cv);
  }

  _makeSoftRayTexture() {
    const cv = document.createElement("canvas");
    cv.width = 64; cv.height = 256;
    const rc = cv.getContext("2d");
    const rgY = rc.createLinearGradient(0, 0, 0, 256);
    rgY.addColorStop(0.0, "rgba(255, 240, 198, 0.0)");
    rgY.addColorStop(0.22, "rgba(255, 232, 178, 0.48)");
    rgY.addColorStop(0.68, "rgba(255, 218, 148, 0.16)");
    rgY.addColorStop(1.0, "rgba(255, 205, 125, 0.0)");
    rc.fillStyle = rgY; rc.fillRect(0, 0, 64, 256);
    rc.globalCompositeOperation = "destination-in";
    const rgX = rc.createLinearGradient(0, 0, 64, 0);
    rgX.addColorStop(0.0, "rgba(0,0,0,0)");
    rgX.addColorStop(0.38, "rgba(0,0,0,1)");
    rgX.addColorStop(0.62, "rgba(0,0,0,1)");
    rgX.addColorStop(1.0, "rgba(0,0,0,0)");
    rc.fillStyle = rgX; rc.fillRect(0, 0, 64, 256);
    return new THREE.CanvasTexture(cv);
  }

  _makeSnowflakeTexture() {
    const cv = document.createElement("canvas");
    cv.width = 32; cv.height = 32;
    const ctx = cv.getContext("2d");
    const g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    g.addColorStop(0.0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.55, "rgba(235,245,255,0.55)");
    g.addColorStop(1.0, "rgba(235,245,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(cv);
  }

  _getWeatherProfile(name) {
    switch (name) {
      case "overcast":
        return { cloudCover: 0.78, cloudDarkness: 0.48, rainIntensity: 0.0,  snowIntensity: 0.0,  fogDensity: 0.0022, windSpeed: 8.5,  stormEnergy: 0.0,  lightMult: 0.66 };
      case "rain":
        return { cloudCover: 0.92, cloudDarkness: 0.72, rainIntensity: 0.62, snowIntensity: 0.0,  fogDensity: 0.0036, windSpeed: 13.5, stormEnergy: 0.12, lightMult: 0.48 };
      case "storm":
        return { cloudCover: 1.00, cloudDarkness: 0.95, rainIntensity: 1.00, snowIntensity: 0.0,  fogDensity: 0.0052, windSpeed: 22.0, stormEnergy: 0.95, lightMult: 0.32 };
      case "hurricane":
        return { cloudCover: 1.00, cloudDarkness: 1.00, rainIntensity: 1.00, snowIntensity: 0.0,  fogDensity: 0.0068, windSpeed: 34.0, stormEnergy: 1.00, lightMult: 0.25 };
      case "fog":
        return { cloudCover: 0.65, cloudDarkness: 0.35, rainIntensity: 0.0,  snowIntensity: 0.0,  fogDensity: 0.0125, windSpeed: 3.0,  stormEnergy: 0.0,  lightMult: 0.56 };
      case "snow":
        return { cloudCover: 0.86, cloudDarkness: 0.38, rainIntensity: 0.0,  snowIntensity: 0.95, fogDensity: 0.0058, windSpeed: 11.0, stormEnergy: 0.0,  lightMult: 0.64 };
      default: // clear
        return { cloudCover: 0.14, cloudDarkness: 0.08, rainIntensity: 0.0,  snowIntensity: 0.0,  fogDensity: 0.0011, windSpeed: 4.0,  stormEnergy: 0.0,  lightMult: 1.00 };
    }
  }

  _pickNextNaturalWeather(cur) {
    const r = Math.random();
    if (cur === "clear")    return r < 0.72 ? "overcast" : "fog";
    if (cur === "overcast") return r < 0.46 ? "rain" : (r < 0.76 ? "clear" : (r < 0.90 ? "fog" : "snow"));
    if (cur === "rain")     return r < 0.46 ? "storm" : "overcast";
    if (cur === "storm")    return r < 0.55 ? "rain" : "overcast";
    if (cur === "fog")      return r < 0.58 ? "clear" : "overcast";
    if (cur === "snow")     return r < 0.65 ? "overcast" : "clear";
    return "overcast";
  }

  getGripModifier() {
    // Smooth continuous tire grip driven by actual surface wetness & snow!
    const s = this.state;
    const wetPenalty = s.wetness * 0.26 + s.stormEnergy * 0.08;
    const snowPenalty = s.snowIntensity * 0.42;
    const fogPenalty = (this.weather === "fog" ? 0.08 : 0);
    return Math.max(0.52, Math.min(1.0, 1.0 - Math.max(wetPenalty, snowPenalty, fogPenalty)));
  }

  setEnvironment(timeOfDay, weather, timeScale) {
    if (typeof timeOfDay === "number" && !isNaN(timeOfDay)) this.timeOfDay = timeOfDay % 24;
    if (weather && weather !== this.weather) {
      this.weather = weather;
      // Reset auto-front timer so manual or synced weather lingers meaningfully (3.5–6.5 min)
      this._frontTimer = 210 + Math.random() * 180;
    }
    if (typeof timeScale === "number") this.timeScale = timeScale;
  }

  getTimeString() {
    const hrs = Math.floor(this.timeOfDay);
    const mins = Math.floor((this.timeOfDay - hrs) * 60);
    return String(hrs).padStart(2, "0") + ":" + String(mins).padStart(2, "0");
  }

  _triggerHorizonBolt(focusLocalPos) {
    const ang = Math.random() * Math.PI * 2;
    const dist = 260 + Math.random() * 240;
    const bx = focusLocalPos.x + Math.cos(ang) * dist;
    const bz = focusLocalPos.z + Math.sin(ang) * dist;
    const topY = 265;
    const botY = Math.max(focusLocalPos.y - 30, -10);
    const pos = this._boltLine.geometry.attributes.position;
    let cx = bx, cz = bz;
    for (let i = 0; i < 8; i++) {
      const f = i / 7;
      const y = topY * (1 - f) + botY * f;
      if (i > 0 && i < 7) {
        cx += (Math.random() - 0.5) * 26;
        cz += (Math.random() - 0.5) * 26;
      }
      pos.setXYZ(i, cx, y, cz);
    }
    pos.needsUpdate = true;
    this._boltLife = 0.16;
    this._boltLine.visible = true;
  }

  update(dt, focusLocalPos, audio, stormMods = null) {
    const safeDt = Math.min(dt, 0.1);
    this.timeOfDay = (this.timeOfDay + safeDt * 0.02 * this.timeScale) % 24.0;
    const sunAngle = ((this.timeOfDay - 6) / 24) * Math.PI * 2;
    const sunY = Math.sin(sunAngle), sunX = Math.cos(sunAngle), sunZ = 0.32;
    this.isNight = sunY < 0.04;

    // ── Auto-Evolving Realistic Weather Fronts (Host / Solo only) ────────────
    if (this.autoWeather && this.weather !== "hurricane") {
      const g = window.__GAME__;
      const canControl = !g || !g.canControlWorldSettings || g.canControlWorldSettings();
      if (canControl) {
        this._frontTimer -= safeDt;
        if (this._frontTimer <= 0) {
          const nextW = this._pickNextNaturalWeather(this.weather);
          this.weather = nextW;
          this._frontTimer = 210 + Math.random() * 180; // 3.5 – 6.5 min per front
          if (g && g.network && g.network.mode !== "offline" && g.network.isHost) {
            g.network.send({ type: "env_sync", timeOfDay: this.timeOfDay, weather: this.weather, timeScale: this.timeScale });
          }
        }
      }
    }

    // ── Continuous Staged Weather Buildup (20–30s realistic front roll-in!) ──
    const tgt = this._getWeatherProfile(this.weather);
    const s = this.state;
    const leadRate = Math.min(1, safeDt / 22.0); // Clouds, wind, darkness lead (~22s)
    const lagRate  = Math.min(1, safeDt / 28.0); // Rain, snow, storm energy lag behind (~28s)

    s.cloudCover    += (tgt.cloudCover    - s.cloudCover)    * leadRate;
    s.cloudDarkness += (tgt.cloudDarkness - s.cloudDarkness) * leadRate;
    s.windSpeed     += (tgt.windSpeed     - s.windSpeed)     * leadRate;
    s.fogDensity    += (tgt.fogDensity    - s.fogDensity)    * leadRate;
    s.lightMult     += (tgt.lightMult     - s.lightMult)     * leadRate;

    // Rain only ramps up strongly once cloudCover has actually thickened!
    const cloudReady = tgt.rainIntensity > 0.05 ? Math.max(0.15, (s.cloudCover - 0.35) / 0.55) : 1.0;
    const effRainTgt = tgt.rainIntensity * Math.min(1, cloudReady);
    s.rainIntensity += (effRainTgt        - s.rainIntensity) * lagRate;
    s.snowIntensity += (tgt.snowIntensity - s.snowIntensity) * lagRate;
    s.stormEnergy   += (tgt.stormEnergy   - s.stormEnergy)   * lagRate;

    // Surface wetness builds during rain and dries slowly (~38s) afterward
    if (s.rainIntensity > 0.08) {
      this._wasRaining = true;
      s.wetness = Math.min(1, s.wetness + safeDt * (0.045 * s.rainIntensity));
    } else {
      s.wetness = Math.max(0, s.wetness - safeDt * 0.025);
    }

    // Post-storm clearing window: when rain has just stopped and clouds are breaking
    if (this._wasRaining && s.rainIntensity < 0.14 && tgt.rainIntensity < 0.05) {
      this._clearingGlow = Math.min(1.0, this._clearingGlow + safeDt * 0.12);
      if (s.cloudCover < 0.24) this._wasRaining = false;
    } else {
      this._clearingGlow = Math.max(0.0, this._clearingGlow - safeDt * 0.022);
    }

    // Shared organic wind vector + gusts (drives clouds, rain slant, snow & audio!)
    this._windPhase += safeDt * (0.35 + s.windSpeed * 0.025);
    s.windAngle += Math.sin(this._windPhase * 0.17) * safeDt * 0.015;
    s.gust = 0.78 + 0.22 * Math.sin(this._windPhase) + 0.14 * Math.sin(this._windPhase * 2.37);

    const hIntensity = stormMods && typeof stormMods.hurricaneIntensity === "number"
      ? Math.max(0, Math.min(1, stormMods.hurricaneIntensity)) : 0;
    const inEye = !!(stormMods && stormMods.inEye);
    const seaDread = stormMods && typeof stormMods.seaDread === "number"
      ? Math.max(0, Math.min(1, stormMods.seaDread)) : 0;
    const modWindX = (stormMods && typeof stormMods.windX === "number") ? stormMods.windX : 0;
    const modWindZ = (stormMods && typeof stormMods.windZ === "number") ? stormMods.windZ : 0;

    const isHurricaneWeather = (this.weather === "hurricane");
    const effHurr = inEye ? 0 : Math.max(isHurricaneWeather ? 0.78 : 0, hIntensity);

    if (effHurr > 0.05 && (Math.abs(modWindX) + Math.abs(modWindZ)) > 0.5) {
      this.windX = modWindX;
      this.windZ = modWindZ;
    } else {
      const effWindSpd = (s.windSpeed + effHurr * 22.0) * s.gust;
      this.windX = Math.cos(s.windAngle) * effWindSpd;
      this.windZ = Math.sin(s.windAngle) * effWindSpd;
    }

    // ── Quantized Texel-Snapped Sun/Moon Shadow Light ────────────────────────
    const orbitDist = 140;
    const qTime = Math.round(this.timeOfDay * 48) / 48;
    const qAng = ((qTime - 6) / 24) * Math.PI * 2;
    const qSunY = Math.sin(qAng), qSunX = Math.cos(qAng), qSunZ = 0.32;
    if (qSunY >= -0.05) {
      this._sunDir.set(qSunX * orbitDist, Math.max(32, qSunY * orbitDist), qSunZ * orbitDist).normalize();
    } else {
      this._sunDir.set(-qSunX * orbitDist, Math.max(32, -qSunY * orbitDist), -qSunZ * orbitDist).normalize();
    }
    this._sunRight.crossVectors(this._worldUp, this._sunDir);
    if (this._sunRight.lengthSq() < 1e-6) this._sunRight.set(1, 0, 0);
    else this._sunRight.normalize();
    this._sunUp.crossVectors(this._sunDir, this._sunRight).normalize();

    const originX = (stormMods && typeof stormMods.originX === "number") ? stormMods.originX : 0;
    const originZ = (stormMods && typeof stormMods.originZ === "number") ? stormMods.originZ : 0;
    const skipShadowPos = !!(stormMods && stormMods.skipShadowPosUpdate);
    if (!skipShadowPos) {
      this._focusWorld.set(focusLocalPos.x + originX, focusLocalPos.y, focusLocalPos.z + originZ);
      const shadowW = (this.sunLight.shadow.camera.right - this.sunLight.shadow.camera.left) || 108;
      const mapRes = (this.sunLight.shadow.mapSize && this.sunLight.shadow.mapSize.width) || 2048;
      const texelSize = shadowW / mapRes;
      const uProj = Math.floor(this._focusWorld.dot(this._sunRight) / texelSize + 0.5) * texelSize;
      const vProj = Math.floor(this._focusWorld.dot(this._sunUp) / texelSize + 0.5) * texelSize;
      const wProj = Math.floor(this._focusWorld.dot(this._sunDir) / 2.0 + 0.5) * 2.0;

      const snapX = (this._sunRight.x * uProj + this._sunUp.x * vProj + this._sunDir.x * wProj) - originX;
      const snapY = (this._sunRight.y * uProj + this._sunUp.y * vProj + this._sunDir.y * wProj);
      const snapZ = (this._sunRight.z * uProj + this._sunUp.z * vProj + this._sunDir.z * wProj) - originZ;

      this.sunLight.target.position.set(snapX, snapY, snapZ);
      this.sunLight.position.set(
        snapX + this._sunDir.x * orbitDist,
        snapY + this._sunDir.y * orbitDist,
        snapZ + this._sunDir.z * orbitDist
      );
      this.sunLight.target.updateMatrixWorld();
      this.sunLight.updateMatrixWorld();
    }

    // ── Altitude Awareness (Flying THROUGH or ABOVE the fixed cloud deck!) ───
    const camAlt = focusLocalPos.y;
    const aboveLowClouds = Math.max(0, Math.min(1, (camAlt - 305) / 60)); // 0 below 305m, 1 above 365m
    const inCloudLayer = (camAlt > 225 && camAlt < 330)
      ? Math.sin(((camAlt - 225) / 105) * Math.PI) * s.cloudCover
      : 0;

    // ── Sky Color Composition (Zenith + Horizon + Twilight + Storm) ──────────
    const dayFactor = Math.max(0, Math.min(1, (sunY + 0.12) / 0.42));
    const twilight = Math.max(0, 1 - Math.abs(sunY - 0.02) / 0.22);

    this._zenithOut.copy(this._skyZenithNight).lerp(this._skyZenithDay, dayFactor);
    this._skyOut.copy(this._skyHorizonNight).lerp(this._skyHorizonDay, dayFactor);
    this._skyOut.lerp(this._twilightCol, twilight * 0.56 * (1 - s.cloudDarkness * 0.65));

    // Blend storm/overcast/fog/snow palettes smoothly via continuous state
    const belowCloudFactor = 1.0 - aboveLowClouds * 0.82;
    const darkBlend = s.cloudDarkness * (0.72 * dayFactor + 0.20) * belowCloudFactor;
    this._zenithOut.lerp(this._stormZenith, darkBlend * 0.92);
    this._skyOut.lerp(this._stormHorizon, darkBlend * 0.82);

    if (s.fogDensity > 0.006 && belowCloudFactor > 0.1) {
      const fBlend = Math.min(0.85, (s.fogDensity - 0.005) / 0.008) * (0.72 * dayFactor + 0.15) * belowCloudFactor;
      this._skyOut.lerp(this._fogHorizon, fBlend);
    }
    if (s.snowIntensity > 0.05 && belowCloudFactor > 0.1) {
      this._skyOut.lerp(this._snowHorizon, s.snowIntensity * (0.58 * dayFactor + 0.14) * belowCloudFactor);
    }

    let fogDensity = s.fogDensity * (1.0 - aboveLowClouds * 0.72) + inCloudLayer * 0.0095;
    let lightMult = s.lightMult + aboveLowClouds * (1.0 - s.lightMult) * 0.85;

    // Dynamic Hurricane Eyewall vs Calm Eye
    if (inEye) {
      this._eyeCol.setHex(dayFactor > 0.25 ? 0x5c7f99 : 0x162436);
      this._skyOut.lerp(this._eyeCol, 0.62);
      this._zenithOut.lerp(this._eyeCol, 0.55);
      fogDensity = Math.min(fogDensity, 0.0024);
      lightMult = Math.max(lightMult, 0.68);
    } else if (effHurr > 0.01) {
      const hBlend = Math.min(0.92, effHurr * 0.88);
      this._skyOut.lerp(this._hurricaneCol, hBlend);
      this._zenithOut.lerp(this._hurricaneCol, hBlend);
      fogDensity = Math.max(fogDensity, 0.0028 + effHurr * 0.0064);
      lightMult = Math.min(lightMult, 1.0 - effHurr * 0.74);
    }

    // Altitude-aware aviation haze thinning
    if (stormMods && stormMods.airborne && effHurr < 0.25 && this.weather !== "fog") {
      const agl = Math.max(0, stormMods.agl || 0);
      const altThin = Math.max(0.24, 0.44 - Math.min(0.20, (agl / 600) * 0.20));
      fogDensity *= Math.max(0.45, altThin);
    }

    // Abyssal Sea Dread
    if (seaDread > 0.15) {
      const dreadT = Math.min(1, (seaDread - 0.15) / 0.85);
      this._skyOut.lerp(this._abyssCol, dreadT * 0.52);
      this._zenithOut.lerp(this._abyssCol, dreadT * 0.52);
      fogDensity += dreadT * 0.0034;
      lightMult *= (1.0 - dreadT * 0.28);
    }

    // ── Realistic Double-Flicker Lightning, Horizon Bolts & Delayed Thunder ──
    const effStorm = Math.max(s.stormEnergy, effHurr);
    if (!inEye && effStorm > 0.35) {
      const rateMult = 0.65 + effStorm * 1.9;
      this.nextLightning -= safeDt * rateMult;
      if (this.nextLightning <= 0) {
        this._lightningEnv = effHurr > 0.4 ? 1.15 : 0.95;
        this._lightningSecondaryAt = 0.11 + Math.random() * 0.08;
        this.nextLightning = effHurr > 0.35 ? (2.8 + Math.random() * 5.8) : (6.0 + Math.random() * 14.0);
        if (Math.random() < 0.65) this._triggerHorizonBolt(focusLocalPos);
        // Schedule distance-delayed thunder (0.45s – 2.5s after flash!)
        const distNorm = Math.random(); // 0 = very close, 1 = far horizon
        const delaySec = 0.42 + distNorm * 2.15;
        this._pendingThunders.push({ timer: delaySec, distNorm });
      }
    }
    if (this._lightningSecondaryAt > 0) {
      this._lightningSecondaryAt -= safeDt;
      if (this._lightningSecondaryAt <= 0) {
        this._lightningEnv = Math.max(this._lightningEnv, 0.72);
      }
    }
    if (this._lightningEnv > 0) {
      this._lightningEnv = Math.max(0, this._lightningEnv - safeDt * 4.4);
    }
    this.lightningFlash = this._lightningEnv;

    if (this._boltLife > 0) {
      this._boltLife -= safeDt;
      this._boltMat.opacity = Math.max(0, Math.min(1, this._boltLife / 0.14));
      if (this._boltLife <= 0) this._boltLine.visible = false;
    }

    // Process delayed thunder queue
    for (let i = this._pendingThunders.length - 1; i >= 0; i--) {
      this._pendingThunders[i].timer -= safeDt;
      if (this._pendingThunders[i].timer <= 0) {
        const item = this._pendingThunders.splice(i, 1)[0];
        if (audio && audio.playThunder) audio.playThunder(item.distNorm);
      }
    }

    if (this.lightningFlash > 0) {
      this._skyOut.lerp(this._flashCol, Math.min(0.65, this.lightningFlash * 0.48));
    }

    // ── Sky Dome, Sun/Moon Orbs & Stars ──────────────────────────────────────
    const skyBlocked = !inEye && (s.cloudCover * belowCloudFactor > 0.85 || s.fogDensity * belowCloudFactor > 0.009 || effHurr > 0.35);
    this._smoothSunDir.set(sunX, sunY, sunZ).normalize();
    this.sunOrb.position.set(
      focusLocalPos.x + this._smoothSunDir.x * 410,
      focusLocalPos.y + this._smoothSunDir.y * 410,
      focusLocalPos.z + this._smoothSunDir.z * 410
    );
    this.sunOrb.visible = false;
    this.moonOrb.position.set(
      focusLocalPos.x - this._smoothSunDir.x * 395,
      focusLocalPos.y - this._smoothSunDir.y * 395,
      focusLocalPos.z - this._smoothSunDir.z * 395
    );
    this.moonOrb.visible = this._smoothSunDir.y < 0.08 && !skyBlocked && this.opticMode === 0;

    this.stars.position.copy(focusLocalPos);
    const starMask = inEye ? 0.78 : Math.max(0, 1.0 - s.cloudCover * belowCloudFactor * 1.15);
    this.starMat.opacity = starMask * Math.max(0, Math.min(1, (-sunY - 0.04) * 3.5));

    if (this.skyDome) {
      this.skyDome.visible = (this.opticMode === 0);
      if (this.opticMode === 0) {
        this.skyDome.position.copy(focusLocalPos);
        this._skyUniforms.uZenith.value.copy(this._zenithOut);
        this._skyUniforms.uHorizon.value.copy(this._skyOut);
        this._skyUniforms.uSunDir.value.copy(this._smoothSunDir);
        const haloHex = sunY > 0.22 ? 0xfff0c4 : (sunY > 0.02 ? 0xffb66b : 0xff7b47);
        this._sunHaloCol.setHex(haloHex);
        this._skyUniforms.uSunCol.value.copy(this._sunHaloCol);
        this._skyUniforms.uTwilight.value = twilight * (1.0 - s.cloudDarkness * 0.65);
        this._skyUniforms.uSunVis.value = Math.max(0, Math.min(1, (sunY + 0.06) / 0.24)) * Math.max(0.08, 1.0 - s.cloudCover * belowCloudFactor * 0.90);
        this._skyUniforms.uFlash.value = this.lightningFlash;
      }
    }

    // ── Fixed World-Altitude Multi-Layer Clouds ──────────────────────────────
    this._cloudDriftX += safeDt * (this.windX * 0.42);
    this._cloudDriftZ += safeDt * (this.windZ * 0.42);
    const wrapMod = (v, span) => {
      let r = ((v % span) + span) % span;
      if (r > span * 0.5) r -= span;
      return r;
    };
    const showClouds = !(window.__GAME__ && window.__GAME__.perfOpts && window.__GAME__.perfOpts.weatherFx === false);
    if (this.cloudGroup) {
      this.cloudGroup.visible = showClouds && this.opticMode === 0;
      if (this.cloudGroup.visible) {
        const dayVis = sunY > -0.08 ? 1.0 : 0.34;
        // Sunlit top color vs. heavy dark storm base color (with internal lightning illumination!)
        this._tmpColA.setHex(twilight > 0.35 ? 0xffd2a8 : 0xf4f8ff).lerp(this._stormHorizon, s.cloudDarkness * 0.55);
        this._tmpColA.lerp(this._flashCol, this.lightningFlash * 0.55);
        this._cloudTopMat.color.copy(this._tmpColA);
        this._cloudTopMat.opacity = Math.min(0.86, (0.24 + s.cloudCover * 0.58)) * dayVis;

        this._tmpColB.setHex(0x9cb0c4).lerp(this._stormZenith, s.cloudDarkness * 0.88);
        this._tmpColB.lerp(this._flashCol, this.lightningFlash * 0.82); // Sheet lightning lights up cloud undersides!
        this._cloudBaseMat.color.copy(this._tmpColB);
        this._cloudBaseMat.opacity = Math.min(0.82, (0.10 + s.cloudCover * 0.68)) * dayVis;

        this._cirrusMat.color.copy(this._tmpColA);
        this._cirrusMat.opacity = (0.14 + s.cloudCover * 0.24) * dayVis;

        const fwX = focusLocalPos.x + originX;
        const fwZ = focusLocalPos.z + originZ;
        const cloudScaleBoost = 0.78 + s.cloudCover * 0.62;
        for (let i = 0; i < this._cloudCells.length; i++) {
          const c = this._cloudCells[i];
          const vis = s.cloudCover > c.threshold;
          c.grp.visible = vis;
          if (!vis) continue;
          const relX = wrapMod(c.bx + this._cloudDriftX - fwX, c.span);
          const relZ = wrapMod(c.bz + this._cloudDriftZ - fwZ, c.span);
          // Smooth radial scale taper near wrap boundary eliminates edge popping!
          const distEdge = Math.hypot(relX, relZ) / (c.span * 0.48);
          const edgeFade = Math.max(0.01, 1.0 - Math.max(0, (distEdge - 0.72) / 0.28));
          const sc = cloudScaleBoost * edgeFade;
          c.grp.scale.set(sc, 1, sc);
          // FIXED WORLD ALTITUDE (Pilots climb up into, through, and above clouds!)
          c.grp.position.set(focusLocalPos.x + relX, c.worldAlt, focusLocalPos.z + relZ);
        }
        for (let i = 0; i < this._cirrusCells.length; i++) {
          const ci = this._cirrusCells[i];
          const relX = wrapMod(ci.bx + this._cloudDriftX * 0.45 - fwX, ci.span);
          const relZ = wrapMod(ci.bz + this._cloudDriftZ * 0.45 - fwZ, ci.span);
          ci.mesh.position.set(focusLocalPos.x + relX, ci.worldAlt, focusLocalPos.z + relZ);
        }
      }
    }

    // ── Sun-Anchored Shafts (STRICTLY Golden Hour or Post-Storm Clearing!) ───
    if (this.sunRayGroup) {
      const isGoldenHour = (sunY > 0.03 && sunY < 0.34);
      const isClearing = (this._clearingGlow > 0.05 && sunY > 0.05);
      const brokenCloudWindow = (s.cloudCover > 0.12 && s.cloudCover < 0.78);
      const raysAllowed = showClouds && !KK.LOW_END_LOD && this.opticMode === 0 && !skyBlocked
        && ((isGoldenHour && s.cloudCover < 0.75) || (isClearing && brokenCloudWindow));

      this.sunRayGroup.visible = raysAllowed;
      if (raysAllowed) {
        const ghStrength = isGoldenHour ? Math.sin(((sunY - 0.03) / 0.31) * Math.PI) : 0;
        const strength = Math.max(ghStrength * 0.85, this._clearingGlow * 0.95) * (1.0 - Math.min(1, effHurr * 2.0));
        this._sunRayMat.opacity = 0.135 * strength;
        this._sunRayMat.color.setHex(sunY < 0.22 ? 0xffb86b : 0xffe5aa);

        // Anchor cohesive ray fan down-sun from player (no random scattered streaks!)
        const dirH = Math.hypot(sunX, sunZ) || 1;
        const sx = sunX / dirH, sz = sunZ / dirH;
        const rx = -sz, rz = sx; // Perpendicular horizontal axis
        const raySunDir = this._tmpRayDir || (this._tmpRayDir = new THREE.Vector3());
        raySunDir.set(sunX, Math.max(0.22, sunY), sunZ).normalize();
        this._rayQuat.setFromUnitVectors(this._worldUp, raySunDir);

        for (let i = 0; i < this._sunRays.length; i++) {
          const r = this._sunRays[i];
          r.grp.position.set(
            focusLocalPos.x + sx * r.depth + rx * r.spread,
            Math.min(240, focusLocalPos.y + 92),
            focusLocalPos.z + sz * r.depth + rz * r.spread
          );
          r.grp.quaternion.copy(this._rayQuat);
        }
      }
    }

    // ── Lighting & Fog Application ───────────────────────────────────────────
    const flipFade = Math.min(1.0, Math.abs(sunY + 0.05) / 0.05);
    const sunInt = ((sunY > -0.05) ? (0.15 + dayFactor * 1.35) * lightMult : (0.10 * lightMult)) * flipFade;

    if (this.opticMode === 2 || this.opticMode === 3) {
      const isRed = (this.opticMode === 3);
      this._nvgCol.setHex(isRed ? 0x240c10 : 0x0b1f0f);
      this.scene.background = this._nvgCol;
      this.scene.fog.color.copy(this._nvgCol);
      this.scene.fog.density = Math.min(fogDensity * 0.34, 0.0024);
      this.sunLight.intensity = Math.max(0.75, sunInt + 0.42);
      this.sunLight.color.setHex(isRed ? 0xe0a8ac : 0x9cd8a6);
      this.hemiLight.intensity = 1.05;
      this.hemiLight.color.setHex(isRed ? 0xdca0a8 : 0x8ec898);
      this.hemiLight.groundColor.setHex(isRed ? 0x3c1c20 : 0x1a3820);
      this.nvgLight.position.set(focusLocalPos.x, focusLocalPos.y + 18, focusLocalPos.z);
      this.nvgLight.color.setHex(isRed ? 0xe8b4b8 : 0xa8e0b2);
      this.nvgLight.intensity = 1.35;
    } else if (this.opticMode === 1) {
      this.scene.background = this._flirCol;
      this.scene.fog.color.copy(this._flirCol);
      this.scene.fog.density = Math.min(fogDensity * 0.36, 0.0022);
      this.sunLight.intensity = Math.max(0.72, sunInt + 0.35);
      this.sunLight.color.setHex(0xc8d4e0);
      this.hemiLight.intensity = 0.72;
      this.hemiLight.color.setHex(0x9cb0c4);
      this.hemiLight.groundColor.setHex(0x28303a);
      this.nvgLight.intensity = 0;
    } else {
      this.nvgLight.intensity = 0;
      this.scene.background = this._skyOut;
      // Match fog color cleanly to horizon sky gradient (including twilight warm glow #72)
      const stormFade = Math.min(1, (effHurr || 0) * 0.9 + (s && s.rainIntensity ? s.rainIntensity * 0.75 : 0));
      const twilightAmt = Math.max(0, 1.0 - Math.abs(sunY - 0.04) / 0.22) * (1.0 - stormFade * 0.75);
      if (!this._horizonFogCol) this._horizonFogCol = new THREE.Color();
      if (!this._twilightWarmCol) this._twilightWarmCol = new THREE.Color(0xe8905a);
      this._horizonFogCol.copy(this._skyOut);
      if (twilightAmt > 0.01) this._horizonFogCol.lerp(this._twilightWarmCol, twilightAmt * 0.36);
      this.scene.fog.color.copy(this._horizonFogCol);
      if (this._fogSmooth === undefined) this._fogSmooth = fogDensity;
      this._fogSmooth += (fogDensity - this._fogSmooth) * Math.min(1, safeDt * 1.4);
      this.scene.fog.density = this._fogSmooth;
      this.sunLight.intensity = sunInt + this.lightningFlash * 2.2;
      const goldenHex = sunY > 0.20 ? 0xfff5e4 : (sunY > 0.03 ? 0xffb870 : (sunY > -0.06 ? 0xff7e4a : 0x5c7ca8));
      this.sunLight.color.setHex(goldenHex);
      this.hemiLight.intensity = (0.10 + dayFactor * 0.55) * lightMult + this.lightningFlash * 0.65;
      this.hemiLight.color.copy(this._skyOut);
      this.hemiLight.groundColor.setHex(effHurr > 0.35 ? 0x16242b : (twilight > 0.35 ? 0x4a3128 : 0x3b352a));
    }

    // ── Wind-Slanted Rain Streaks & Soft Snowflakes ──────────────────────────
    const precipEnabled = (this.precipEnabled !== false);
    const effRain = precipEnabled && !inEye ? Math.max(s.rainIntensity, effHurr) * (1.0 - aboveLowClouds) : 0;
    const effSnow = precipEnabled && !inEye && effHurr <= 0.12 ? s.snowIntensity * (1.0 - aboveLowClouds) : 0;

    if (this.rainLines) {
      const showRain = effRain > 0.03;
      this.rainLines.visible = showRain;
      if (showRain) {
        this.rainMat.opacity = Math.min(0.72, 0.14 + effRain * 0.52);
        this.rainMat.color.setHex(effHurr > 0.35 ? 0xc2e2f2 : 0xb2d2ee);
        this.rainLines.position.copy(focusLocalPos);

        const pos = this.rainLines.geometry.attributes.position;
        const fallSpeed = 28 + effRain * 28 + effHurr * 24;
        const wx = this.windX * 0.95;
        const wz = this.windZ * 0.95;
        const streakSec = 0.032 + effRain * 0.022;
        const dxTail = wx * streakSec;
        const dyTail = -fallSpeed * streakSec;
        const dzTail = wz * streakSec;
        const activeDrops = Math.max(120, Math.floor(this.rainCount * Math.min(1, effRain * 1.15)));
        this.rainLines.geometry.setDrawRange(0, activeDrops * 2);

        for (let i = 0; i < activeDrops; i++) {
          let px = this._rainBase[i * 3]     + wx * safeDt;
          let py = this._rainBase[i * 3 + 1] - fallSpeed * safeDt;
          let pz = this._rainBase[i * 3 + 2] + wz * safeDt;
          if (py < -4 || px > 44 || px < -44 || pz > 44 || pz < -44) {
            py = 34 + Math.random() * 8;
            px = (Math.random() - 0.5) * 84;
            pz = (Math.random() - 0.5) * 84;
          }
          this._rainBase[i * 3] = px;
          this._rainBase[i * 3 + 1] = py;
          this._rainBase[i * 3 + 2] = pz;
          const idx = i * 2;
          pos.setXYZ(idx, px, py, pz);
          pos.setXYZ(idx + 1, px + dxTail, py + dyTail, pz + dzTail);
        }
        pos.needsUpdate = true;
      } else {
        this.rainMat.opacity = 0;
      }
    }

    if (this.snowPoints) {
      const showSnow = effSnow > 0.03;
      this.snowPoints.visible = showSnow;
      if (showSnow) {
        this.snowMat.opacity = Math.min(0.88, 0.20 + effSnow * 0.65);
        this.snowPoints.position.copy(focusLocalPos);
        const pos = this.snowPoints.geometry.attributes.position;
        const fallSpeed = 4.6 + effSnow * 2.2;
        const activeFlakes = Math.max(120, Math.floor(this.snowCount * Math.min(1, effSnow * 1.15)));
        this.snowPoints.geometry.setDrawRange(0, activeFlakes);
        for (let i = 0; i < activeFlakes; i++) {
          const swirl = Math.sin(this._windPhase * 2.0 + i * 0.7) * 1.8;
          let px = pos.getX(i) + (this.windX * 0.35 + swirl) * safeDt;
          let py = pos.getY(i) - fallSpeed * safeDt;
          let pz = pos.getZ(i) + (this.windZ * 0.35 + Math.cos(this._windPhase * 1.7 + i) * 1.4) * safeDt;
          if (py < -4 || px > 45 || px < -45 || pz > 45 || pz < -45) {
            py = 35 + Math.random() * 8;
            px = (Math.random() - 0.5) * 86;
            pz = (Math.random() - 0.5) * 86;
          }
          pos.setXYZ(i, px, py, pz);
        }
        pos.needsUpdate = true;
      } else {
        this.snowMat.opacity = 0;
      }
    }
  }
};
