// ============================================================================
// js/core/world_and_settings.js — World Controls, Waypoints, Graphics/Audio Settings, Hazard Triggers & Motel Sleep Sync
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.Game.prototype, {
  canControlWorldSettings() {
    return !this.network || this.network.mode === "offline" || !!this.network.isHost;
  },

  setWaypoint(gx, gz, label, trackMechaId = null) { this.waypoint = { x: gx, z: gz, label, trackMechaId }; this.ui.toast(trackMechaId ? ("📡 LIVE GPS TRACKING: " + label) : ("GPS Waypoint set: " + label)); },

  setServerEnv(patch) {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can change weather or time in multiplayer!", true);
      return;
    }
    if (patch && patch.weather === "hurricane") {
      const ab = this.boats ? this.boats.activeBoat : null;
      const px = ab ? ab.gx : (this.onFoot ? this.playerFoot.x : this.vehicle.pos.x);
      const pz = ab ? ab.gz : (this.onFoot ? this.playerFoot.z : this.vehicle.pos.z);
      if (!this._isPosInOpenSea || !this._isPosInOpenSea(px, pz)) {
        if (this.ui) this.ui.toast("❌ Hurricanes only form over open ocean!", true);
        return;
      }
    } this.weather.setEnvironment(patch.timeOfDay, patch.weather, patch.timeScale); this.network.send(Object.assign({ type: "env_control" }, patch)); if (this.ui.activeModal === "env") this.ui.renderEnvControls(); },

  repairAllBridgesLAN() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can rebuild world bridges in multiplayer!", true);
      return;
    }
    this.world.repairAllBridges(); this.network.send({ type: "bridge_repair", bridgeId: "__ALL__" }); this.ui.toast("Rebuilt all broken bridges across Krasno-Kamenka!");
  },

  claimLandmarkCash(lm) {
    if (!lm || this.claimedLandmarks[lm.id]) return;
    this.claimedLandmarks[lm.id] = true;
    this.money += lm.rewardCash;
    this.world.hideLandmarkBeacon(lm.id);
    this.audio.playCash();
    if (this.progression) this.progression.addXp(120, "Treasure Stash");
    this.particles.emitCrashBurst(lm.x, lm._baseH + 1.5, lm.z, 1.0, "sand", "clear");
    this._saveProgress(true);
    this.ui.toast(`TREASURE CLAIMED at ${lm.name}! +$${lm.rewardCash.toLocaleString()}!`);
    this.network.send({
      type: "chat_msg",
      sender: "DISPATCH",
      text: `${this.network.callsign} raided ${lm.name} for $${lm.rewardCash.toLocaleString()}!`,
      system: true
    });
  },

  _savePerfOpts() {
    try { localStorage.setItem("kk_perf_opts_v1", JSON.stringify(this.perfOpts)); } catch (e) {}
  },

  _applyPerfOpts(silent = false) {
    const o = this.perfOpts || (this.perfOpts = { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true });
    const dpr = window.devicePixelRatio || 1;
    const effRatio = o.resScale <= 1.0 ? Math.max(0.5, o.resScale) : Math.min(dpr, o.resScale);
    if (this.renderer) {
      this.renderer.setPixelRatio(effRatio);
      this.renderer.shadowMap.enabled = !!o.shadows;
      this.renderer.shadowMap.needsUpdate = true;
    }
    if (this.weather) this.weather.precipEnabled = !!o.weatherFx;
    if (!o.weatherFx) {
      const wsCv = document.getElementById("windshield-canvas");
      if (wsCv) wsCv.classList.add("hidden");
    }
    if (this.world && this.world.zolotoyCityGroup) {
      this.world.zolotoyCityGroup.visible = !!o.cityDetail;
    }
    if (this.audio) this.audio.ambienceEnabled = !!o.ambience;
    const ssEl = document.getElementById("shellshock-overlay");
    if (ssEl) {
      ssEl.style.backdropFilter = o.screenShake ? "blur(3px) saturate(0.35) contrast(1.18)" : "none";
    }
    if (document.body) {
      document.body.classList.toggle("gfx-low", this.gfxPreset === "potato" || this.gfxPreset === "low");
    }
    if (!silent && this.ui && this.ui.activeModal === "env" && this.ui.renderEnvControls) {
      this.ui.renderEnvControls();
    }
  },

  togglePerfOpt(key) {
    if (!this.perfOpts || !(key in this.perfOpts)) return;
    this._userChoseGfx = true;
    this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    this.perfOpts[key] = !this.perfOpts[key];
    this._savePerfOpts();
    this._applyPerfOpts(false);
    const labels = {
      shadows: "Shadows", weatherFx: "Rain/Snow & Windshield FX", cityDetail: "Zolotoy City Skyline",
      fxTrails: "Air Trails & Shell Casings", screenShake: "Screen Shake & Blur", ambience: "Biome Ambience"
    };
    if (this.ui) this.ui.toast(`${labels[key] || key}: ${this.perfOpts[key] ? "ON" : "OFF"}`);
  },

  setResolutionScale(scale) {
    const s = Math.max(0.5, Math.min(2.0, Number(scale) || 1.0));
    this._userChoseGfx = true;
    this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    if (!this.perfOpts) this.perfOpts = { resScale: s, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true, ambience: true };
    else this.perfOpts.resScale = s;
    this._savePerfOpts();
    this._applyPerfOpts(false);
    if (this.ui) this.ui.toast(`Resolution Scale: ${s > 1.0 ? "NATIVE" : (s + "x")} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)})`);
  },

  setGraphicsPreset(preset, silent = false) {
    const p = ["potato", "low", "med", "high"].includes(preset) ? preset : "high";
    this.gfxPreset = p;
    if (this.world) this.world.gfxPreset = p;
    if (!silent) {
      this._userChoseGfx = true;
      this._lowFpsSec = 0; this._autoPerfApplied = false; this._autoPerfStage2 = false;
    }
    try { localStorage.setItem("kk_gfx_preset", p); } catch (e) {}

    if (p === "potato") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.55, shadows: false, weatherFx: false, cityDetail: false, fxTrails: false, screenShake: false });
      this._shadowStride = 2;
      KK.CHUNK_RADIUS = 1;
      this.particles.setQuality("potato");
    } else if (p === "low") {
      KK.LOW_END_LOD = true;
      Object.assign(this.perfOpts, { resScale: 0.80, shadows: false, weatherFx: true, cityDetail: true, fxTrails: false, screenShake: true });
      this._shadowStride = 2;
      KK.CHUNK_RADIUS = 2;
      this.particles.setQuality("low");
    } else if (p === "med") {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 2;
      if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.type = THREE.PCFShadowMap;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(1024, 1024);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 2;
      this.particles.setQuality("med");
    } else {
      KK.LOW_END_LOD = false;
      Object.assign(this.perfOpts, { resScale: 1.0, shadows: true, weatherFx: true, cityDetail: true, fxTrails: true, screenShake: true });
      this._shadowStride = 1;
      if (this.renderer && this.renderer.shadowMap) this.renderer.shadowMap.type = THREE.PCFShadowMap;
      if (this.weather && this.weather.sunLight && this.weather.sunLight.shadow) {
        this.weather.sunLight.shadow.mapSize.set(2048, 2048);
        if (this.weather.sunLight.shadow.map) { this.weather.sunLight.shadow.map.dispose(); this.weather.sunLight.shadow.map = null; }
      }
      KK.CHUNK_RADIUS = 3;
      this.particles.setQuality("high");
    }
    this._presetGroundFar = p === "potato" ? 1050 : (p === "low" ? 1900 : (p === "med" ? 3400 : 4800));
    this._presetAirFar    = p === "potato" ? 4200 : (p === "low" ? 7000 : (p === "med" ? 11000 : 14500));
    if (this.camera) {
      this.camera.far = this._presetGroundFar;
      this.camera.updateProjectionMatrix();
    }
    this._savePerfOpts();
    this._applyPerfOpts(true);
    if (this.world && this.vehicle) {
      const ab = this.boats ? this.boats.activeBoat : null;
      const fx = ab ? ab.gx : this.vehicle.pos.x;
      const fz = ab ? ab.gz : this.vehicle.pos.z;
      this.world.updateChunks(fx, fz, true);
    }
    if (this._applyPotatoFastShaders) this._applyPotatoFastShaders(p === "potato");
    if (!silent) {
      this.ui.toast(`Graphics Preset: ${p.toUpperCase()} (PixelRatio ${this.renderer.getPixelRatio().toFixed(2)} • Shadows ${this.renderer.shadowMap.enabled ? "ON" : "OFF"} • Radius ${KK.CHUNK_RADIUS})`);
      if (this.ui.activeModal === "env" && this.ui.renderEnvControls) this.ui.renderEnvControls();
    }
  },

  // Downgrades eligible MeshStandardMaterial -> cached MeshLambertMaterial on POTATO preset to slash PBR fragment cost on integrated GPUs
  _applyPotatoFastShaders(enable) {
    if (!this.scene || typeof THREE === "undefined" || !THREE.MeshLambertMaterial) return;
    if (!this._potatoMatCache) this._potatoMatCache = new WeakMap();
    const cache = this._potatoMatCache;
    const toLambert = (m) => {
      if (!m || !m.isMeshStandardMaterial) return m;
      if (m.userData && m.userData._noPotatoSwap) return m;
      // Preserve custom onBeforeCompile shaders (terrain triplanar, dynamic dirt, water)
      if (m.onBeforeCompile && m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile) return m;
      let lm = cache.get(m);
      if (!lm) {
        lm = new THREE.MeshLambertMaterial({
          color: m.color ? m.color.clone() : 0xffffff,
          map: m.map || null,
          emissive: m.emissive ? m.emissive.clone() : 0x000000,
          emissiveIntensity: m.emissiveIntensity !== undefined ? m.emissiveIntensity : 1.0,
          transparent: !!m.transparent,
          opacity: m.opacity !== undefined ? m.opacity : 1.0,
          side: m.side !== undefined ? m.side : THREE.FrontSide,
          vertexColors: !!m.vertexColors,
          alphaTest: m.alphaTest || 0,
          depthWrite: m.depthWrite !== undefined ? m.depthWrite : true,
          polygonOffset: !!m.polygonOffset,
          polygonOffsetFactor: m.polygonOffsetFactor || 0,
          polygonOffsetUnits: m.polygonOffsetUnits || 0,
          fog: m.fog !== undefined ? m.fog : true
        });
        cache.set(m, lm);
      }
      return lm;
    };
    this.scene.traverse((obj) => {
      if (!obj || !obj.isMesh || !obj.material) return;
      if (enable) {
        if (obj.userData && obj.userData._potatoOrigMat) return; // already swapped
        if (Array.isArray(obj.material)) {
          let changed = false;
          const next = obj.material.map((m) => { const lm = toLambert(m); if (lm !== m) changed = true; return lm; });
          if (changed) {
            obj.userData._potatoOrigMat = obj.material;
            obj.material = next;
          }
        } else {
          const lm = toLambert(obj.material);
          if (lm !== obj.material) {
            obj.userData._potatoOrigMat = obj.material;
            obj.material = lm;
          }
        }
      } else if (obj.userData && obj.userData._potatoOrigMat) {
        obj.material = obj.userData._potatoOrigMat;
        delete obj.userData._potatoOrigMat;
      }
    });
  },

  setParticleQuality(mode) {
    this.particles.setQuality(mode);
    this.ui.toast("Particle Quality set to " + mode.toUpperCase() + " (Max " + this.particles.budget + " active)");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  },

  toggleAudioMute() {
    this.audio.muted = !this.audio.muted;
    this.audio.setVolume(this.audio.volume);
    this.ui.toast(this.audio.muted ? "Audio Muted" : "Audio Unmuted");
    if (this.ui.activeModal === "env") this.ui.renderEnvControls();
  },

  throwRoadFlare() {
    if (this.flareCount <= 0) {
      this.ui.toast("Out of Road Flares! Drive through any Town to restock (6 flares)!", true);
      return;
    }
    this.flareCount--;
    let sx, sy, sz, vx, vy, vz;
    if (this.boats && this.boats.activeBoat && !this.onFoot) {
      const ab = this.boats.activeBoat;
      const hl = (ab.spec && ab.spec.helmLocal) || { x: 0, y: 2.5, z: 0 };
      const wp = new THREE.Vector3();
      this.boats.boatLocalToWorld(ab, hl.x, hl.y + 1.2, hl.z, wp);
      sx = wp.x; sy = wp.y; sz = wp.z;
      const cd = new THREE.Vector3(); this.camera.getWorldDirection(cd);
      vx = (ab.vx || 0) + cd.x * 22;
      vy = 9.5;
      vz = (ab.vz || 0) + cd.z * 22;
    } else if (this.ridingWithPeerId) {
      const rp = this.network.remotePlayers.get(this.ridingWithPeerId);
      sx = rp ? rp.gx : this.playerFoot.x; sy = (rp ? rp.gy : this.playerFoot.y) + 1.6; sz = rp ? rp.gz : this.playerFoot.z;
      const cd = new THREE.Vector3(); this.camera.getWorldDirection(cd);
      vx = cd.x * 16 + (rp ? (rp.vx || 0) : 0); vy = 7.0; vz = cd.z * 16 + (rp ? (rp.vz || 0) : 0);
    } else if (this.onFoot) {
      sx = this.playerFoot.x; sy = this.playerFoot.y + 1.4; sz = this.playerFoot.z;
      vx = Math.sin(this.playerFoot.yaw) * 14; vy = 6.5; vz = Math.cos(this.playerFoot.yaw) * 14;
    } else {
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(this.vehicle.quat);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.vehicle.quat);
      sx = this.vehicle.pos.x + right.x * 1.1; sy = this.vehicle.pos.y + 1.3; sz = this.vehicle.pos.z + right.z * 1.1;
      vx = this.vehicle.vel.x + (fwd.x * 11 + right.x * 7);
      vy = this.vehicle.vel.y + 6.8;
      vz = this.vehicle.vel.z + (fwd.z * 11 + right.z * 7);
    }
    this.hazards.spawnFlare(sx, sy, sz, vx, vy, vz, false);
    this.network.send({ type: "flare_throw", x: +sx.toFixed(2), y: +sy.toFixed(2), z: +sz.toFixed(2), vx: +vx.toFixed(2), vy: +vy.toFixed(2), vz: +vz.toFixed(2) });
    this.audio.playWrench();
    this.ui.toast(`Threw Decoy Flare! (${this.flareCount} left — distracts Megalodon/Kraken/T-Rex & lights fog!)`);
  },

  spawnTornadoNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon tornadoes in multiplayer!", true);
      return;
    }
    const allP = this.hazards._collectAllPlayers(this.vehicle, this.network);
    const victim = allP[Math.floor(Math.random() * allP.length)];
    const ang = Math.random() * Math.PI * 2;
    const tx = victim.x + Math.cos(ang) * 165, tz = victim.z + Math.sin(ang) * 165;
    const drift = Math.atan2(victim.z - tz, victim.x - tx);
    if (this.network.mode !== "offline") {
      this.network.send({ type: "hazard_event", kind: "tornado", x: +tx.toFixed(1), z: +tz.toFixed(1), vx: +(Math.cos(drift) * 11.5).toFixed(2), vz: +(Math.sin(drift) * 11.5).toFixed(2), life: 72, target: victim.callsign });
    } else {
      this.hazards.spawnTornadoNear(victim.x, victim.z, this.ui, this.audio);
    }
    this.ui.closeModal();
  },

  scrambleBanditWave() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can scramble bandits in multiplayer!", true);
      return;
    }
    const jets = this.world && this.world.reconJets;
    if (!jets || jets.length === 0) {
      if (this.ui) this.ui.toast("No patrol aircraft available to scramble.", true);
      return;
    }
    const ap = this.planes && this.planes.activePlane;
    const bx = ap ? ap.gx : (this.vehicle ? this.vehicle.pos.x : 0);
    const bz = ap ? ap.gz : (this.vehicle ? this.vehicle.pos.z : 0);
    const by = ap ? Math.max(260, ap.gy + 110) : 340;
    const count = Math.min(3, jets.length);
    for (let i = 0; i < count; i++) {
      const j = jets[i];
      j.dead = false;
      j.respawnTimer = 0;
      j.hp = j.maxHp || 110;
      j.scrambled = true;
      const spread = (i - 1) * 550;
      j.cx = bx + spread;
      j.cz = bz - 950 + (i % 2) * 350;
      j.rx = 950 + i * 180;
      j.rz = 850 + i * 160;
      j.alt = by + i * 55;
      j.angle = (i * Math.PI * 0.66) % (Math.PI * 2);
      j.mesh.visible = true;
    }
    if (this.ui) this.ui.toast(`✈ BANDIT SQUADRON SCRAMBLED! ${count} hostile jets inbound ~1.2km from your airspace!`, true);
    if (this.ui) this.ui.closeModal();
  },

  summonArmoredPlatoon() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon armored platoons in multiplayer!", true);
      return;
    }
    if (!this._buildMilitiaPatrolRig || !this.militiaPatrols) return;
    const bx = this.vehicle ? this.vehicle.pos.x : 0;
    const bz = this.vehicle ? this.vehicle.pos.z : 0;
    const fwd = new THREE.Vector3(0, 0, 1);
    if (this.vehicle && this.vehicle.quat) fwd.applyQuaternion(this.vehicle.quat);
    const fYaw = Math.atan2(fwd.x, fwd.z);
    const tiers = ["t72", "t72", "btr80"];
    const seaL = KK.SEA_LEVEL !== undefined ? KK.SEA_LEVEL : -32.0;
    let spawned = 0;
    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i];
      const ang = fYaw + (i - 1) * 0.34;
      const dist = 240 + i * 38;
      const gx = bx + Math.sin(ang) * dist;
      const gz = bz + Math.cos(ang) * dist;
      const gy = this.world.getTerrainInfo(gx, gz, false).height;
      if (gy < seaL + 0.5) continue;
      const built = this._buildMilitiaPatrolRig(tier);
      this.world.toLocal(gx, gy + 0.55, gz, built.rig.root.position);
      const isTank = (tier === "t72"), isHeavy = (tier === "btr80");
      const wCnt = (built.spec && built.spec.wheels) ? built.spec.wheels.length : 4;
      this.militiaPatrols.push({
        id: this._nextPatrolId++, _built: built, tier, isHeavy, isTank, isZolotoyUnit: false,
        rig: built.rig, spec: built.spec, matLightB: built.matLightB, matLightR: built.matLightR,
        gx, gy, gz, vx: 0, vz: 0, spd: 0, yaw: Math.atan2(bx - gx, bz - gz),
        pitch: 0, roll: 0, desPitch: 0, desRoll: 0, slopeTick: 0, steerAngle: 0, wheelSpin: 0,
        wheelOffsets: new Array(wCnt).fill(-0.22), wheelSpins: new Array(wCnt).fill(0),
        turretYaw: 0, hp: isTank ? 1200 : 680, maxHp: isTank ? 1200 : 680,
        maxSpd: isTank ? 22 : 29, fireCd: 2.2 + i * 0.8, dead: false, deadTimer: 0
      });
      spawned++;
    }
    this.wantedStars = Math.max(this.wantedStars || 0, 4);
    this.wantedTimer = Math.max(this.wantedTimer || 0, 90);
    if (this.ui) this.ui.toast(`🛡 ARMORED PLATOON SUMMONED! ${spawned} hostile armored vehicles ~280m ahead!`, true);
    if (this.ui) this.ui.closeModal();
  },

  summonNavalSquadron() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon naval squadrons in multiplayer!", true);
      return;
    }
    if (!this.boats || !this.boats.summonEnemyFleet) return;
    const cnt = this.boats.summonEnemyFleet(this.boats.activeBoat, this);
    if (this.ui) this.ui.toast(`⚓ HOSTILE NAVAL SQUADRON INBOUND! ${cnt} warships ~500m off your bow — man the deck guns [LMB/RMB]!`, true);
    if (this.ui) this.ui.closeModal();
  },

  triggerAvalancheNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can trigger avalanches in multiplayer!", true);
      return;
    }
    this.hazards.triggerAvalancheNear(this.vehicle.pos.x, this.vehicle.pos.z, this.ui, this.audio, true);
    this.ui.closeModal();
  },

  summonMorozWraithNow() {
    if (!this.canControlWorldSettings()) {
      if (this.ui) this.ui.toast("🔒 Only the Room Host can summon cryptids in multiplayer!", true);
      return;
    }
    if (this.cryptids && this.cryptids.summonMorozNear) {
      const p = (this.onFoot && this.playerFoot) ? this.playerFoot : this.vehicle.pos;
      this.cryptids.summonMorozNear(p.x, p.z, this.audio, this.ui);
      if (this.ui) this.ui.closeModal();
    }
  },

  // Zero-GC active cryptid threat cache for Town NPCs & AI Traffic panic reactions
  getActiveCryptidThreats() {
    const now = performance.now();
    if (this._cryptidThreats && (now - (this._cryptidThreatsTs || 0)) < 120) {
      return this._cryptidThreats;
    }
    this._cryptidThreatsTs = now;
    const out = this._cryptidThreats || (this._cryptidThreats = []);
    out.length = 0;

    if (this.cryptids && this.cryptids.allList) {
      for (let i = 0; i < this.cryptids.allList.length; i++) {
        const cr = this.cryptids.allList[i];
        if (!cr || cr.state === "dormant" || cr.state === "submerged" || cr.state === "resting") continue;
        const rad = cr.kind === "godzilla" ? 340 : ((cr.kind === "trex" || cr.kind === "sandworm" || cr.kind === "sirenhead") ? 195 : 115);
        out.push({ kind: cr.kind, x: cr.gx, z: cr.gz, r: rad });
      }
    }
    if (this.skinwalker && this.skinwalker.state && this.skinwalker.state !== "dormant" && this.skinwalker.state !== "disguised") {
      out.push({ kind: "skinwalker", x: this.skinwalker.gx, z: this.skinwalker.gz, r: 115 });
    }
    if (this.savannaMechas && this.savannaMechas.mechas) {
      for (let i = 0; i < this.savannaMechas.mechas.length; i++) {
        const m = this.savannaMechas.mechas[i];
        if (m && m.isPatrol && m.mode && m.mode !== "dormant") {
          out.push({ kind: "mecha", x: m.gx, z: m.gz, r: 240 });
        }
      }
    }
    if (this.oceanCryptids) {
      const oc = this.oceanCryptids;
      for (const k of ["yamato", "megalodon", "kraken"]) {
        const c = oc[k];
        if (c && c.active && c.state && c.state !== "dormant" && c.state !== "submerged") {
          out.push({ kind: k, x: c.gx, z: c.gz, r: 210 });
        }
      }
    }
    const plk = KK._activePlakuchiy;
    if (plk && plk.alive && plk.mesh && plk.mesh.visible && plk.phase >= 2) {
      out.push({ kind: "plakuchiy", x: plk.gx, z: plk.gz, r: plk.phase === 4 ? 220 : 120 });
    }
    return out;
  },

  // ============================================================================
  // v22 MOTEL ROOM RENTAL ($70/night, Night-Only, Dawn 06:30 + Full HP & Partial Armor + MP All-Sleeping Sync!)
  // ============================================================================
  rentMotelRoom(town) {
    if (this.isSleeping) {
      this.wakeUpFromMotel(true);
      return;
    }
    const tod = this.weather ? this.weather.timeOfDay : 12;
    const isNightWindow = (tod >= 19.0 || tod < 5.5);
    if (!isNightWindow) {
      this.ui.toast("☀️ Too bright to sleep! Motels accept overnight guests from 19:00 to 05:30.", true);
      return;
    }
    const NIGHT_RATE = 70;
    if ((this.money || 0) < NIGHT_RATE) {
      this.ui.toast(`Need $${NIGHT_RATE} to rent a motel room for the night!`, true);
      return;
    }
    this.money -= NIGHT_RATE;
    this._saveProgress();
    if (this.audio && this.audio.playCash) this.audio.playCash();

    this.isSleeping = true;
    this._sleepMotelName = (town && town.name) ? `${town.name} Motel` : "Oblast Motel";
    if (this.network && this.network.mode !== "offline") {
      this._updateSleepOverlay(1, 1 + (this.network.remotePlayers ? this.network.remotePlayers.size : 0), true);
      this.network.send({
        type: "sleep_state",
        sleeping: true,
        motelName: this._sleepMotelName,
        callsign: this.network.callsign
      });
    } else {
      // Solo mode: brief restful fade -> skip straight to 06:30 AM with Full HP & Partial Armor!
      this._updateSleepOverlay(1, 1, true);
      setTimeout(() => {
        if (!this.isSleeping) return;
        this._finishMotelSleep(6.5, this.weather ? this.weather.weather : "clear", this.weather ? this.weather.timeScale : 1.0);
      }, 1350);
    }
  },

  wakeUpFromMotel(earlyCancel = false) {
    if (!this.isSleeping) return;
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (earlyCancel && this.network && this.network.mode !== "offline") {
      this.network.send({ type: "sleep_state", sleeping: false, callsign: this.network.callsign });
      this.ui.toast("🛏️ You got out of bed early.");
    }
  },

  _finishMotelSleep(targetTime = 6.5, weatherName = null, timeScale = null) {
    this.isSleeping = false;
    this._hideSleepOverlay();
    if (this.weather) {
      this.weather.setEnvironment(
        targetTime,
        weatherName || this.weather.weather,
        typeof timeScale === "number" ? timeScale : this.weather.timeScale
      );
    }
    // Full HP regen + partial Armor restoration (+35 armor, up to max!)
    this.playerHp = 100;
    const maxArm = Math.max(this.playerArmorMax || 100, 100);
    this.playerArmorMax = maxArm;
    this.playerArmor = Math.min(maxArm, (this.playerArmor || 0) + 35);
    if (this.ui) {
      this.ui.toast(`🌅 Good morning (06:30)! Rested at ${this._sleepMotelName || "Motel"} — Full HP (100) & +35 Armor restored!`, false);
    }
  },

  _onNetworkSleepSync(msg) {
    if (!msg) return;
    const sc = msg.sleepingCount || 0;
    const tot = msg.totalPlayers || 1;
    if (this.isSleeping) {
      this._updateSleepOverlay(sc, tot, true);
    } else if (sc > 0 && sc < tot && this.ui) {
      this.ui.toast(`🌙 ${sc} / ${tot} players are sleeping at a Motel — rent a room ($70) to skip to 06:30!`);
    }
  },

  _onNetworkSleepComplete(msg) {
    if (this.isSleeping) {
      this._finishMotelSleep(msg.timeOfDay || 6.5, msg.weather, msg.timeScale);
    } else {
      if (this.weather) this.weather.setEnvironment(msg.timeOfDay || 6.5, msg.weather || this.weather.weather, msg.timeScale);
      if (this.ui) this.ui.toast("🌅 Everyone slept! Time advanced to 06:30.");
    }
  },

  _updateSleepOverlay(sleepingCount, totalPlayers, visible) {
    let ov = document.getElementById("motel-sleep-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "motel-sleep-overlay";
      ov.style.cssText = "position:fixed;inset:0;z-index:9200;background:rgba(6,9,16,0.88);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#f1f5f9;font-family:monospace;backdrop-filter:blur(4px);";
      ov.innerHTML = `<div style="border:2px solid #f43f5e;border-radius:12px;padding:28px 36px;background:rgba(15,20,32,0.95);text-align:center;max-width:440px;">
        <div style="font-size:24px;font-weight:700;color:#fda4af;margin-bottom:10px;">🌙 RESTING IN MOTEL ROOM</div>
        <div id="motel-sleep-sub" style="font-size:14px;color:#cbd5e1;margin-bottom:16px;"></div>
        <div id="motel-sleep-cnt" style="font-size:16px;font-weight:700;color:#67e8f9;margin-bottom:20px;"></div>
        <button id="motel-wake-btn" style="padding:10px 22px;border-radius:6px;border:1px solid #f43f5e;background:#881337;color:#fff;font-family:monospace;font-weight:700;cursor:pointer;">GET OUT OF BED</button>
      </div>`;
      document.body.appendChild(ov);
      const btn = document.getElementById("motel-wake-btn");
      if (btn) btn.addEventListener("click", () => this.wakeUpFromMotel(true));
    }
    const sub = document.getElementById("motel-sleep-sub");
    const cnt = document.getElementById("motel-sleep-cnt");
    if (sub) sub.textContent = `${this._sleepMotelName || "Oblast Motel"} • Skipping to 06:30 (Full HP + Partial Armor)`;
    if (cnt) cnt.textContent = totalPlayers > 1
      ? `WAITING FOR PLAYERS: ${sleepingCount} / ${totalPlayers} SLEEPING`
      : "DRIFTING OFF TO SLEEP...";
    ov.style.display = visible ? "flex" : "none";
  },

  _hideSleepOverlay() {
    const ov = document.getElementById("motel-sleep-overlay");
    if (ov) ov.style.display = "none";
  },

  // ============================================================================
  // OSTROV SOLNECHNY — HOUSES, COOKING, MART GROCERIES, CHARITY & HOME BUFFS
  // ============================================================================
  getCharityPayMult() {
    const d = this.charityDonated || 0;
    let bonus = Math.min(0.25, Math.floor(d / 100000) * 0.01);
    if (d >= 5000000) bonus += 0.05;
    return 1.0 + bonus;
  },

  getCharityRank() {
    const d = this.charityDonated || 0;
    let rank = "Community Supporter";
    const list = KK.CHARITY_MILESTONES || [];
    for (let i = 0; i < list.length; i++) {
      if (d >= list[i].amount) rank = list[i].title;
    }
    return rank;
  },

  buyMartGroceries() {
    const freePatron = (this.charityDonated || 0) >= 1500000;
    const cost = freePatron ? 0 : 50;
    if (cost > 0 && this.money < cost) {
      this.ui.toast(`Need $${cost} to buy Fresh Groceries at Solnechny 24/7 Mart!`, true);
      return;
    }
    if (cost > 0) this.money -= cost;
    this.groceryCount = Math.min(30, (this.groceryCount || 0) + 3);
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.ui.toast(`🛒 Bought 3 Fresh Groceries${freePatron ? " (FREE Town Patron Perk!)" : " ($50)"}! Bag: ${this.groceryCount} — Drive home to cook Gourmet Pancakes & Sunday Feast!`);
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "kitchen" && this.ui.renderKitchenModal) this.ui.renderKitchenModal();
  },

  donateToCharity(amount) {
    const amt = Math.max(0, Math.round(amount || 0));
    if (amt <= 0) return;
    if (this.money < amt) {
      this.ui.toast(`Need $${amt.toLocaleString()} to donate to the Solnechny Community Foundation!`, true);
      return;
    }
    const prevRank = this.getCharityRank();
    this.money -= amt;
    this.charityDonated = (this.charityDonated || 0) + amt;
    const newRank = this.getCharityRank();
    if (this.housingDistrict && this.housingDistrict.applyCharityVisuals) {
      this.housingDistrict.applyCharityVisuals(this.charityDonated);
    }
    if (this.housingDistrict && this.housingDistrict.launchFireworksSalvo && amt >= 100000) {
      this.housingDistrict.launchFireworksSalvo(-38, 90, amt >= 500000 ? 6 : 3);
    }
    if (this.audio && this.audio.playCash) this.audio.playCash();
    const boostPct = Math.round((this.getCharityPayMult() - 1) * 100);
    if (newRank !== prevRank) {
      this.ui.toast(`💖 RANK UP: ${newRank}! Total Donated: $${this.charityDonated.toLocaleString()} (+${boostPct}% Permanent Delivery Pay!)`);
    } else {
      this.ui.toast(`💖 Thank you for donating $${amt.toLocaleString()}! Total: $${this.charityDonated.toLocaleString()} (+${boostPct}% Delivery Pay)`);
    }
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "charity" && this.ui.renderCharityModal) this.ui.renderCharityModal();
  },

  cycleHousePlotRadio(plotId) {
    if (!this.housingDistrict) return;
    const plot = this.housingDistrict.plots.find((p) => p.id === plotId);
    if (!plot) return;
    const names = KK.RADIO_STATION_NAMES || ["OFF", "Daybreak - White Bat Audio", "Icon - White Bat Audio", "Scorched Earth - White Bat Audio", "Second Chance - White Bat Audio", "Sleepless - White Bat Audio", "Solara - White Bat Audio"];
    plot.radioStation = ((plot.radioStation || 0) + 1) % names.length;
    if (this.audio && this.audio.playThermalClick) this.audio.playThermalClick();
    this.ui.toast(`📻 Plot #${plot.id} Home Radio: ${names[plot.radioStation]}`);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  },

  getHomeDeliveryPayMult() {
    const b = this.homeBuffs || {};
    let mult = this.getCharityPayMult();
    if ((b.wellRested || 0) > 0) mult *= 1.15;
    if ((b.partyHype || 0) > 0) mult *= 1.20;
    if (b.food && b.food.timer > 0 && b.food.payMult) mult *= b.food.payMult;
    return mult;
  },

  getHomeSprintMult() {
    const b = this.homeBuffs || {};
    let mult = 1.0;
    if ((b.poolRefreshed || 0) > 0) mult *= 1.14;
    if (b.food && b.food.timer > 0 && b.food.sprintMult) mult *= b.food.sprintMult;
    return mult;
  },

  getHomeDmgResist() {
    const b = this.homeBuffs || {};
    if (b.food && b.food.timer > 0 && b.food.dmgResist) return Math.min(0.45, b.food.dmgResist);
    return 0;
  },

  cookMeal(recipeId) {
    const rec = KK.FOOD_RECIPES && KK.FOOD_RECIPES[recipeId];
    if (!rec) return;
    this.foodInventory = this.foodInventory || {};
    const cur = this.foodInventory[recipeId] || 0;
    const maxStack = rec.maxStack || 6;
    if (cur >= maxStack) {
      this.ui.toast(`${rec.icon} Already carrying max ${maxStack}x ${rec.name} in [E] Inventory!`, true);
      return;
    }
    const freePatron = (this.charityDonated || 0) >= 1500000;
    if (rec.needsGrocery) {
      if ((this.groceryCount || 0) <= 0) {
        this.ui.toast(`🛒 Need 1 Fresh Grocery! Drive to Solnechny 24/7 Mini-Mart on the South Boardwalk to shop!`, true);
        return;
      }
      this.groceryCount -= 1;
    } else {
      const cost = freePatron ? 0 : (rec.cost || 0);
      if (cost > 0 && this.money < cost) {
        this.ui.toast(`Need $${cost.toLocaleString()} for ingredients!`, true);
        return;
      }
      if (cost > 0) this.money -= cost;
    }
    this.foodInventory[recipeId] = cur + 1;
    if (this.playerFoot) this.playerFoot.cookingTimer = 2.6;
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.ui.toast(`🍳 Cooked ${rec.icon} ${rec.name}! Stored in [E] Inventory (${cur + 1}/${maxStack}) — eat anywhere outside!`);
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "kitchen" && this.ui.renderKitchenModal) this.ui.renderKitchenModal();
    if (this.ui && this.ui.activeModal === "inventory" && this.ui.renderInventory) this.ui.renderInventory();
  },

  eatFoodItem(recipeId) {
    const rec = KK.FOOD_RECIPES && KK.FOOD_RECIPES[recipeId];
    if (!rec) return;
    this.foodInventory = this.foodInventory || {};
    const cur = this.foodInventory[recipeId] || 0;
    if (cur <= 0) {
      this.ui.toast(`You don't have any ${rec.name} — cook some at a house stove or BBQ!`, true);
      return;
    }
    this.foodInventory[recipeId] = cur - 1;
    const capHp = Math.max(100, rec.maxHp || 100);
    if (rec.healHp) {
      this.playerHp = Math.min(capHp, Math.max(this.playerHp || 100, 0) + rec.healHp);
    }
    this._shellShockTimer = 0;
    this.shellshockTimer = 0;
    this.homeBuffs = this.homeBuffs || {};
    this.homeBuffs.food = {
      id: recipeId,
      name: rec.name,
      icon: rec.icon,
      label: rec.buffLabel,
      timer: rec.durSec || 300,
      sprintMult: rec.sprintMult || 1.0,
      payMult: rec.payMult || 1.0,
      dmgResist: rec.dmgResist || 0
    };
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.ui.toast(`${rec.icon} Ate ${rec.name}! ${rec.buffLabel} (${Math.round((rec.durSec || 300) / 60)}m)`);
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "inventory" && this.ui.renderInventory) this.ui.renderInventory();
  },

  claimOrUpgradeHousePlot(plotId, variantId) {
    if (!this.housingDistrict || !KK.HOUSE_VARIANTS || !KK.HOUSE_VARIANTS[variantId]) return;
    const plot = this.housingDistrict.plots.find((p) => p.id === plotId);
    if (!plot) return;
    if (plot.variantId && !plot.ownerIsLocal) {
      this.ui.toast(`Plot #${plotId} belongs to ${plot.ownerName}!`, true);
      return;
    }
    const vDef = KK.HOUSE_VARIANTS[variantId];
    this.ownedHouseVariants = this.ownedHouseVariants || {};
    const alreadyOwned = !!this.ownedHouseVariants[variantId];
    if (!alreadyOwned) {
      if (this.money < vDef.price) {
        this.ui.toast(`Need $${vDef.price.toLocaleString()} to unlock ${vDef.name}!`, true);
        return;
      }
      this.money -= vDef.price;
      this.ownedHouseVariants[variantId] = true;
    }
    // Clear any other plot owned locally so the player moves cleanly (1 active local home plot in Kamenka Pines)
    for (let i = 0; i < this.housingDistrict.plots.length; i++) {
      const op = this.housingDistrict.plots[i];
      if (op.id !== plotId && op.ownerIsLocal && op.variantId) {
        this.housingDistrict.clearPlot(op.id);
        if (this.network && this.network.sendHouseEvent) this.network.sendHouseEvent(op.id, "clear", null);
      }
    }
    const wallColor = (this._houseColorDraft && this._houseColorDraft.wall) || plot.wallColor || vDef.defaultWall;
    const accentColor = (this._houseColorDraft && this._houseColorDraft.accent) || plot.accentColor || vDef.defaultAccent;
    const roofColor = (this._houseColorDraft && this._houseColorDraft.roof) || plot.roofColor || vDef.defaultRoof;
    const myName = (this.network && this.network.callsign) || (this.account && this.account.username) || "YOU";
    const houseOpts = {
      variantId,
      ownerName: myName,
      ownerIsLocal: true,
      wallColor,
      accentColor,
      roofColor,
      locked: !!plot.locked,
      partyOn: !!plot.partyOn
    };
    this.housingDistrict.setPlotHouse(plotId, houseOpts);
    if (this.network && this.network.sendHouseEvent) this.network.sendHouseEvent(plotId, "set_house", houseOpts);
    this.savedHousePlot = { plotId, variantId, wallColor, accentColor, roofColor };
    if (this.audio && this.audio.playCash) this.audio.playCash();
    this.ui.toast(`🏡 Built ${vDef.name} on Plot #${plotId}! Walk inside & press [F] on doors, lights, beds & stove!`);
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  },

  setHousePlotColors(plotId, kind, hexColor) {
    this._houseColorDraft = this._houseColorDraft || {};
    this._houseColorDraft[kind] = hexColor;
    if (!this.housingDistrict) return;
    const plot = this.housingDistrict.plots.find((p) => p.id === plotId);
    if (!plot || !plot.variantId || !plot.ownerIsLocal) {
      if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
      return;
    }
    const wallColor = kind === "wall" ? hexColor : plot.wallColor;
    const accentColor = kind === "accent" ? hexColor : plot.accentColor;
    const roofColor = kind === "roof" ? hexColor : plot.roofColor;
    const houseOpts = {
      variantId: plot.variantId,
      ownerName: plot.ownerName,
      ownerIsLocal: true,
      wallColor,
      accentColor,
      roofColor,
      locked: plot.locked,
      partyOn: plot.partyOn
    };
    this.housingDistrict.setPlotHouse(plotId, houseOpts);
    if (this.network && this.network.sendHouseEvent) this.network.sendHouseEvent(plotId, "set_house", houseOpts);
    this.savedHousePlot = { plotId, variantId: plot.variantId, wallColor, accentColor, roofColor };
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  },

  toggleHousePlotLock(plotId) {
    if (!this.housingDistrict) return;
    const plot = this.housingDistrict.plots.find((p) => p.id === plotId);
    if (!plot || !plot.variantId || !plot.ownerIsLocal) return;
    plot.locked = !plot.locked;
    if (this.network && this.network.sendHouseEvent) this.network.sendHouseEvent(plotId, "lock", { locked: plot.locked });
    this.ui.toast(plot.locked ? `🔒 Plot #${plotId} doors LOCKED` : `🔓 Plot #${plotId} doors UNLOCKED (Friends Welcome!)`);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  },

  toggleHousePlotParty(plotId) {
    if (!this.housingDistrict) return;
    this.housingDistrict.toggleParty(plotId, this);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  },

  clearHousePlot(plotId) {
    if (!this.housingDistrict) return;
    const plot = this.housingDistrict.plots.find((p) => p.id === plotId);
    if (!plot || !plot.ownerIsLocal) return;
    this.housingDistrict.clearPlot(plotId);
    if (this.network && this.network.sendHouseEvent) this.network.sendHouseEvent(plotId, "clear", null);
    if (this.savedHousePlot && this.savedHousePlot.plotId === plotId) this.savedHousePlot = null;
    this.ui.toast(`Cleared Plot #${plotId} (your unlocked house blueprints stay owned!).`);
    this._saveProgress(true);
    if (this.ui && this.ui.activeModal === "house_plot" && this.ui.renderHousePlotModal) this.ui.renderHousePlotModal();
  }
});
