// ============================================================================
// KRASNO-KAMENKA OBLAST v30.8 (Patched) — KRASNO DIVISION SOVIET MECHAS ("PROJECT KRASNY")
// 3 Rugged, Battle-Worn ~42m Soviet-Spec Heavy Mechas Guarding the Rust Basin:
//   • KRASNO-01 "Chasovoy" — HQ East Gate Sentinel & Devil's Bridge Rescuer!
//   • KRASNO-02 "Zastava"  — Western Volcanic Corridor Standing Sentry!
//   • KRASNO-03 "Bogatyr"  — Active Walking Rust Basin Perimeter Patrol!
// Built from Zolotoy EINHEIT blueprints retrofitted in Kamenka-Central with:
//   • Watertight Sculpted Soviet SSh-40 Steel Helmet + Glowing Crimson Visor
//   • Heavily Worn 4BO Olive-Drab Steel, Rust Streaks, Chipped Paint & ERA Bricks
//   • Crimson Red Star + Cyrillic Stencil Pauldrons & Scorched Grad Rocket Pods
//   • Live Threat Reaction: Intercepts Klaxon Stalker & Skinwalker with Rockets!
// ============================================================================
window.KK = window.KK || {};

(function () {
  if (!KK.SavannaMechaManager) return;

  Object.assign(KK.SavannaMechaManager.prototype, {
    // Heavily weathered 4BO Soviet Olive-Drab armor plate texture with rust, grime & paint chips!
    _makeKrasnoOliveTex() {
      const cv = document.createElement("canvas");
      cv.width = 512; cv.height = 512;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#3f4a32";
      ctx.fillRect(0, 0, 512, 512);

      let s = 30719;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };

      // Uneven faded olive-drab & muddy field repaint patches
      const patches = ["#343e29", "#4a563b", "#39432d", "#515a3e", "#2d3523", "#444e35"];
      for (let i = 0; i < 84; i++) {
        ctx.fillStyle = patches[i % patches.length];
        ctx.globalAlpha = 0.35 + rnd() * 0.35;
        ctx.fillRect(rnd() * 480, rnd() * 480, 28 + rnd() * 96, 22 + rnd() * 88);
      }
      ctx.globalAlpha = 1.0;

      // Heavy welded armor plate seams + crude torch-cut bevels
      ctx.lineWidth = 3.0;
      for (const p of [0, 128, 256, 384]) {
        ctx.strokeStyle = "rgba(14, 16, 12, 0.65)";
        ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
        ctx.strokeStyle = "rgba(188, 195, 165, 0.14)";
        ctx.beginPath(); ctx.moveTo(p + 2.6, 0); ctx.lineTo(p + 2.6, 512); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, p + 2.6); ctx.lineTo(512, p + 2.6); ctx.stroke();
      }

      // Vertical rain-washed rust streaks dripping from rivets & panel seams
      for (let i = 0; i < 95; i++) {
        const rx = rnd() * 512;
        const ry = rnd() * 480;
        const rLen = 18 + rnd() * 78;
        const rW = 2 + rnd() * 6.5;
        const grd = ctx.createLinearGradient(rx, ry, rx, ry + rLen);
        grd.addColorStop(0, "rgba(122, 54, 24, 0.62)");
        grd.addColorStop(0.55, "rgba(96, 42, 18, 0.36)");
        grd.addColorStop(1, "rgba(96, 42, 18, 0.0)");
        ctx.fillStyle = grd;
        ctx.fillRect(rx, ry, rW, rLen);
      }

      // Heavy forged Soviet rivets along every plate perimeter
      for (let gx = 0; gx < 512; gx += 128) {
        for (let gy = 0; gy < 512; gy += 128) {
          for (const [ox, oy] of [[12, 12], [116, 12], [12, 116], [116, 116], [64, 12], [64, 116], [12, 64], [116, 64]]) {
            ctx.fillStyle = "rgba(74, 34, 16, 0.65)";
            ctx.beginPath(); ctx.arc(gx + ox, gy + oy + 2, 5.0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(18, 20, 16, 0.80)";
            ctx.beginPath(); ctx.arc(gx + ox, gy + oy, 3.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = "rgba(210, 215, 195, 0.25)";
            ctx.beginPath(); ctx.arc(gx + ox - 0.8, gy + oy - 0.8, 1.3, 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // Battle scratches, chipped bare steel & scorch scuffs
      for (let i = 0; i < 140; i++) {
        ctx.strokeStyle = i % 3 === 0 ? "rgba(195, 202, 196, 0.28)" : (i % 3 === 1 ? "rgba(98, 44, 20, 0.45)" : "rgba(14, 14, 12, 0.42)");
        ctx.lineWidth = 1.0 + rnd() * 2.2;
        const x = rnd() * 512, y = rnd() * 512;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 68, y + (rnd() - 0.5) * 68); ctx.stroke();
      }

      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
    },

    // Worn 4BO Painted Steel Texture for the SSh-40 Helmet
    _makeKrasnoHelmTex() {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      const grd = ctx.createLinearGradient(0, 0, 0, 256);
      grd.addColorStop(0, "#4c593c");
      grd.addColorStop(0.55, "#3b462e");
      grd.addColorStop(1, "#2a3321");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, 256, 256);
      let s = 44123;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = i % 3 === 0 ? "rgba(118,52,24,0.22)" : (i % 3 === 1 ? "rgba(195,202,188,0.09)" : "rgba(14,16,12,0.16)");
        ctx.fillRect(rnd() * 256, rnd() * 256, 4 + rnd() * 28, 2 + rnd() * 8);
      }
      for (let i = 0; i < 48; i++) {
        ctx.strokeStyle = i % 2 === 0 ? "rgba(215, 222, 212, 0.22)" : "rgba(105, 45, 18, 0.35)";
        ctx.lineWidth = 1.1;
        const x = rnd() * 256, y = rnd() * 256;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (rnd() - 0.5) * 32, y + (rnd() - 0.5) * 32); ctx.stroke();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
      return tex;
    },

    // Soviet Red Star + Cyrillic Tactical Hull Number Emblem ("КРАСНО-01" etc.)
    _makeRedStarEmblemTex(hullNum = "01") {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 256;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);

      // Subtle weathered white stencil ring
      ctx.strokeStyle = "rgba(232, 224, 200, 0.52)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(128, 108, 84, 0, Math.PI * 2);
      ctx.stroke();

      // 5-pointed Soviet Red Star with cream/gold trim
      const drawStar = (cx, cy, outerR, innerR) => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = (i % 2 === 0) ? outerR : innerR;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };
      drawStar(128, 108, 72, 29);
      ctx.fillStyle = "#c81d25";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e8d59e";
      ctx.stroke();

      // Stenciled weathered Cyrillic designation underneath
      ctx.fillStyle = "rgba(236, 228, 202, 0.88)";
      ctx.font = "900 30px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`КРАСНО-${hullNum}`, 128, 232);

      // Wear scuffs across the decal
      const hullSeed = Number.isFinite(parseInt(hullNum, 10)) ? parseInt(hullNum, 10) : 1;
      let s = 7701 + hullSeed * 19;
      const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
      ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = "rgba(0,0,0,0.45)";
        ctx.fillRect(rnd() * 256, rnd() * 256, 3 + rnd() * 14, 1.5 + rnd() * 4);
      }
      ctx.globalCompositeOperation = "source-over";
      return new THREE.CanvasTexture(cv);
    },

    _makeGradPodStencilTex() {
      const cv = document.createElement("canvas");
      cv.width = 256; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 256, 128);
      ctx.fillStyle = "rgba(210, 38, 42, 0.88)";
      ctx.fillRect(14, 16, 228, 9);
      ctx.fillStyle = "rgba(235, 228, 205, 0.82)";
      ctx.font = "900 22px monospace";
      ctx.fillText("ГРАД-М • ЗАЛП", 22, 66);
      ctx.fillStyle = "rgba(235, 228, 205, 0.65)";
      ctx.font = "700 14px monospace";
      ctx.fillText("КРАСНО ДИВИЗИЯ", 24, 96);
      return new THREE.CanvasTexture(cv);
    },

    // ==========================================================================
    // WATERTIGHT SCULPTED SOLID SOVIET SSh-40 STEEL HELMET!
    //   • Iconic rounded Soviet dome + continuous gentle outward flared rim
    //     (distinct from Zolotoy's sharp-dipped German M35/M42 Stahlhelm!)
    //   • High front brow peak cleanly framing the glowing crimson visor
    // ==========================================================================
    _buildSolidSSh40Geo() {
      const segU = 40;
      const segCrown = 8;
      const segBrim = 5;
      const wallT = 0.095;

      const rimProfile = (theta) => {
        const at = Math.abs(theta);
        // SSh-40 has a smooth, continuous gentle sweep (slight front brow lift, modest soft side/back flare)
        const sBack = Math.max(0, Math.min(1, (at - 0.55) / (Math.PI - 0.55)));
        const smooth = sBack * sBack * (3 - 2 * sBack);
        const yRim = 0.82 * (1 - smooth) + 0.52 * smooth;
        const rRim = 1.24 * (1 - smooth) + 1.38 * smooth;
        return { yRim, rRim };
      };

      const rings = [];
      const crownBaseY = 1.02;
      const crownR = 1.08;
      const crownH = 0.94;

      // 1. Outer rounded dome
      for (let j = 0; j <= segCrown; j++) {
        const frac = j / segCrown;
        const phi = frac * (Math.PI * 0.5);
        const rBase = Math.max(0.008, Math.sin(phi) * crownR);
        const y = crownBaseY + Math.cos(phi) * crownH;
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const r = rBase * (1.0 + 0.03 * Math.cos(th * 2));
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 2. Outer SSh-40 flared rim
      for (let j = 1; j <= segBrim; j++) {
        const t = j / segBrim;
        const flare = Math.pow(t, 1.45);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const rStart = crownR * (1.0 + 0.03 * Math.cos(th * 2));
          const r = rStart + (rRim - rStart) * flare;
          const y = crownBaseY + (yRim - crownBaseY) * t;
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 3. Rolled bottom lip
      {
        const lipRing = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const r = rRim - wallT * 0.5;
          const y = yRim - 0.03;
          lipRing.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(lipRing);
      }

      // 4. Inner rim
      for (let j = segBrim; j >= 0; j--) {
        const t = j / segBrim;
        const flare = Math.pow(t, 1.45);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const { yRim, rRim } = rimProfile(th);
          const rStart = crownR * (1.0 + 0.03 * Math.cos(th * 2));
          const rOut = rStart + (rRim - rStart) * flare;
          const r = Math.max(0.05, rOut - wallT);
          const y = crownBaseY + (yRim - crownBaseY) * t + 0.01;
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      // 5. Inner crown dome
      for (let j = segCrown - 1; j >= 0; j--) {
        const frac = j / segCrown;
        const phi = frac * (Math.PI * 0.5);
        const rBase = Math.max(0.008, Math.sin(phi) * (crownR - wallT));
        const y = crownBaseY + Math.cos(phi) * (crownH - wallT);
        const ring = [];
        for (let i = 0; i <= segU; i++) {
          const th = -Math.PI + (i / segU) * Math.PI * 2;
          const r = rBase * (1.0 + 0.03 * Math.cos(th * 2));
          ring.push([r * Math.sin(th), y, r * Math.cos(th)]);
        }
        rings.push(ring);
      }

      const positions = [];
      const uvs = [];
      const indices = [];
      const cols = segU + 1;
      const totalRings = rings.length;
      for (let r = 0; r < totalRings; r++) {
        const vCoord = r / (totalRings - 1);
        for (let c = 0; c < cols; c++) {
          const pt = rings[r][c];
          positions.push(pt[0], pt[1], pt[2]);
          uvs.push(c / segU, vCoord);
        }
      }
      for (let r = 0; r < totalRings - 1; r++) {
        for (let c = 0; c < segU; c++) {
          const a = r * cols + c;
          const b = (r + 1) * cols + c;
          const d = (r + 1) * cols + (c + 1);
          const e = r * cols + (c + 1);
          indices.push(a, e, b, b, e, d);
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    },

    // Crisp pure Soviet Red Star decal for the SSh-40 helmet brow!
    _makeHelmStarTex() {
      const cv = document.createElement("canvas");
      cv.width = 128; cv.height = 128;
      const ctx = cv.getContext("2d");
      ctx.clearRect(0, 0, 128, 128);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 === 0) ? 54 : 22;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = 64 + Math.cos(a) * r;
        const py = 66 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#c81d25";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e8d59e";
      ctx.stroke();
      return new THREE.CanvasTexture(cv);
    },

    // Build a single ~41.8m (scale 3.2) Museum-Grade Soviet Krasno-Division Heavy Mecha
    // Uses the exact sculpted EINHEIT heavy frame from _buildSingleMecha (matching the lore:
    // Zolotoy blueprints retrofitted in Kamenka-Central with Soviet SSh-40 helmet, worn 4BO
    // olive-drab steel, crimson visor, Red Star pauldrons & Grad rocket pod stencils!)
    _buildKrasnoMecha(hullNum = "01") {
      if (!this._krasnoOliveTex) this._krasnoOliveTex = this._makeKrasnoOliveTex();
      if (!this._krasnoHelmTex) this._krasnoHelmTex = this._makeKrasnoHelmTex();
      if (!this._gradPodStencilTex) this._gradPodStencilTex = this._makeGradPodStencilTex();
      if (!this._krasnoHelmStarTex) this._krasnoHelmStarTex = this._makeHelmStarTex();
      if (!this._ssh40Geo) this._ssh40Geo = this._buildSolidSSh40Geo();

      const kScale = 3.2; // ~41.8m tall (shorter & stockier than Zolotoy's 68m EINHEIT colossi!)
      const m = this._buildSingleMecha(true, {
        isKrasno: true,
        scale: kScale,
        camoTex: this._krasnoOliveTex,
        helmTex: this._krasnoHelmTex,
        emblemTex: this._makeRedStarEmblemTex(hullNum),
        helmStarTex: this._krasnoHelmStarTex,
        podStencilTex: this._gradPodStencilTex,
        helmGeo: this._ssh40Geo,
        armorColor: 0xcbd2be,
        armorRoughness: 0.84,
        armorMetalness: 0.34,
        helmColor: 0xc8d0bc,
        helmRoughness: 0.58,
        helmMetalness: 0.46,
        faceColor: 0x9ea695,
        stripeColor: 0xb2242a,     // Weathered Soviet tactical crimson stripes
        visorColor: 0xff1e2d,      // Glowing crimson visor
        visorHotColor: 0xff8a8a,
        reactorColor: 0xff2b2b,
        warheadColor: 0x6b2822,
        flashColor: 0xff521b
      });

      m.faction = "krasno";
      m.mechaScale = kScale;
      m.salvoCd = 0;
      m.stepPhase = 0;
      m.lastStepHalf = 0;
      m.torsoYaw = 0;
      m.podPitch = 0;
      m.hornTimer = 0;
      m.waveTimer = 0;
      m._smoothRootY = null;
      return m;
    },

    _buildKrasnoDivision() {
      // 1. KRASNO-01 "Chasovoy" — Permanent HQ East Gate Guard (and rushes to Devil's Plank Bridge for the intro!)
      const k1 = this._buildKrasnoMecha("01");
      k1.id = "krasno_01";
      k1.displayName = 'KRASNO-01 "Chasovoy" (HQ Gate Sentry)';
      k1.isPatrol = false;
      k1.isSentry = true;
      k1.homeX = 185;
      k1.homeZ = 82;
      k1.homeYaw = 1.44;
      k1.gx = k1.homeX;
      k1.gz = k1.homeZ;
      k1.yaw = k1.homeYaw;
      k1.mode = "sentry"; // sentry | engage | victory_horn | intro_rush | intro_salvo | intro_wave | intro_return
      k1._footL = { x: k1.gx, y: 0, z: k1.gz, r: 5.4 };
      k1._footR = { x: k1.gx, y: 0, z: k1.gz, r: 5.4 };
      this.mechas.push(k1);

      // 2. KRASNO-02 "Zastava" — Western Rust Basin / Mt. Vulkan Approach Standing Sentry
      const k2 = this._buildKrasnoMecha("02");
      k2.id = "krasno_02";
      k2.displayName = 'KRASNO-02 "Zastava" (West Basin Sentry)';
      k2.isPatrol = false;
      k2.isSentry = true;
      k2.homeX = -1520;
      k2.homeZ = 520;
      k2.homeYaw = -1.38;
      k2.gx = k2.homeX;
      k2.gz = k2.homeZ;
      k2.yaw = k2.homeYaw;
      k2.mode = "sentry";
      k2._footL = { x: k2.gx, y: 0, z: k2.gz, r: 5.4 };
      k2._footR = { x: k2.gx, y: 0, z: k2.gz, r: 5.4 };
      this.mechas.push(k2);

      // 3. KRASNO-03 "Bogatyr" — Active Walking Rust Basin Perimeter Patrol!
      const k3 = this._buildKrasnoMecha("03");
      k3.id = "krasno_03";
      k3.displayName = 'KRASNO-03 "Bogatyr" (Basin Patrol)';
      k3.isPatrol = true;
      k3.isSentry = false;
      // Wide dry-land perimeter loop encircling Kamenka-Central HQ (stays clear of HQ city core & river bridge)
      k3.patrolWaypoints = [
        [-950, -980],
        [120,  -1180],
        [980,  -780],
        [1040,  760],
        [260,   1240],
        [-780,  1120],
        [-1320, 260],
        [-1240, -560]
      ];
      k3.gx = k3.patrolWaypoints[0][0];
      k3.gz = k3.patrolWaypoints[0][1];
      k3.yaw = 0.8;
      k3.mode = "patrol"; // patrol | sprint | engage | victory_horn | returning
      k3._footL = { x: k3.gx, y: 0, z: k3.gz, r: 5.4 };
      k3._footR = { x: k3.gx, y: 0, z: k3.gz, r: 5.4 };
      this.mechas.push(k3);
    },

    getKrasnoMecha(id) {
      return this.mechas.find((m) => m.id === id) || null;
    },

    // Fire a pinpoint Soviet Grad rocket salvo that coats the target in massive fiery explosions!
    _fireKrasnoGradVolley(mecha, targetX, targetY, targetZ, audio, particles, count = 8, targetObj = null) {
      mecha.root.updateMatrixWorld(true);
      mecha.flashTimer = 0.55;
      const tipW = new THREE.Vector3();
      for (let i = 0; i < count; i++) {
        const pod = mecha.podTips[i % 2];
        pod.getWorldPosition(tipW);
        const sx = tipW.x + this.world.originX;
        const sy = tipW.y;
        const sz = tipW.z + this.world.originZ;
        // Tight pinpoint spread around Klaxon Stalker's torso/head so every rocket coats it!
        const spreadX = (Math.random() - 0.5) * 4.2;
        const spreadY = (Math.random() - 0.5) * 3.6;
        const spreadZ = (Math.random() - 0.5) * 4.2;
        const tx = targetX + spreadX;
        const ty = targetY + spreadY;
        const tz = targetZ + spreadZ;
        const dx = tx - sx;
        const dy = ty - sy;
        const dz = tz - sz;
        const dist = Math.max(8, Math.hypot(dx, dy, dz));
        const spd = 140 + (i * 8) + Math.random() * 14; // Staggered arrival for rolling thunder barrage!
        const flightTime = dist / spd;
        if (!this._krasnoRocketMat) this._krasnoRocketMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });
        const mesh = new THREE.Mesh(this._rocketGeo, this._krasnoRocketMat);
        mesh.scale.setScalar(0.72);
        mesh.rotation.x = Math.PI / 2;
        const grp = new THREE.Group();
        grp.add(mesh);
        this.scene.add(grp);
        this.rockets.push({
          grp, gx: sx, gy: sy, gz: sz,
          vx: (dx / dist) * spd,
          vy: (dy / dist) * spd + 0.5 * 9.5 * flightTime, // Exact ballistic gravity compensation!
          vz: (dz / dist) * spd,
          life: flightTime + 0.25,
          isKrasno: true,
          targetObj,
          tx, ty, tz
        });
        if (particles) {
          particles.emitCrashBurst(sx, sy, sz, 1.8, "rock", "clear");
        }
      }
      if (audio && audio.playTank125mmBlast) audio.playTank125mmBlast(125);
    },

    // Detect Klaxon Stalker OR Skinwalker threatening a player near a Krasno-Division mecha!
    _detectBasinCryptidThreat(m, cryptids, skinwalker) {
      const detectR = m.isPatrol ? 1350 : 620;
      // 1. Klaxon Stalker (Sirenhead) — highest priority!
      if (cryptids && cryptids.sirenhead) {
        const sh = cryptids.sirenhead;
        const activeSh = !sh.introScripted && (sh.state === "stalk" || sh.state === "strike" || sh.state === "confused" || sh.state === "patrol");
        if (activeSh) {
          const dSh = Math.hypot(sh.gx - m.gx, sh.gz - m.gz);
          if (dSh < detectR) {
            return { kind: "sirenhead", label: "KLAXON STALKER", obj: sh, gx: sh.gx, gy: sh.gy + 6.5, gz: sh.gz, dist: dSh };
          }
        }
      }
      // 2. Skinwalker!
      if (skinwalker && (skinwalker.state === "disguised" || skinwalker.state === "stalk" || skinwalker.state === "grab")) {
        const dSw = Math.hypot(skinwalker.gx - m.gx, skinwalker.gz - m.gz);
        if (dSw < (m.isPatrol ? 1150 : 520)) {
          return { kind: "skinwalker", label: "SKINWALKER", obj: skinwalker, gx: skinwalker.gx, gy: skinwalker.gy + 1.8, gz: skinwalker.gz, dist: dSw };
        }
      }
      return null;
    },

    // Update all 3 Krasno-Division Soviet Mechas (called inside SavannaMechaManager.update)
    _updateKrasnoMechas(dt, playerGx, playerGz, cryptids, skinwalker, particles, audio, ui, seaL, playerDancing = null, network = null) {
      let maxActiveProx = 0, maxStride = 0, anyEngaging = false;

      // Collect any nearby dancing players (local + multiplayer comrades) for the Krasno-Division Kazachok Easter Egg!
      const dancers = [];
      if (playerDancing) dancers.push(playerDancing);
      if (network && network.remotePlayers) {
        for (const rp of network.remotePlayers.values()) {
          if (rp && rp.onFoot && rp.footEmote === "dance") {
            dancers.push({ gx: rp.gx, gz: rp.gz });
          }
        }
      }

      for (let i = 0; i < this.mechas.length; i++) {
        const m = this.mechas[i];
        if (m.faction !== "krasno") continue;

        const sc = m.mechaScale || 3.2;
        if (m.salvoCd > 0) m.salvoCd = Math.max(0, m.salvoCd - dt);
        if (m.flashTimer > 0) m.flashTimer = Math.max(0, m.flashTimer - dt);

        const dP = Math.hypot(m.gx - playerGx, m.gz - playerGz);
        m.root.visible = dP < 2400;
        if (!m.root.visible && !m.introState) continue;
        if (dP < 550) maxActiveProx = Math.max(maxActiveProx, Math.pow(1.0 - dP / 550, 1.25));

        let isMoving = false;
        let isSprinting = false;
        let isEngaging = false;
        let isWaving = false;
        let dancePhase = null; // null | "look" | "shrug" | "dance"
        let lookWorldX = null, lookWorldZ = null;

        // Check if any dancer is within 115m of this Krasno mecha
        let nearDancer = null;
        let nearDancerDist = 115;
        for (let di = 0; di < dancers.length; di++) {
          const dd = Math.hypot(dancers[di].gx - m.gx, dancers[di].gz - m.gz);
          if (dd < nearDancerDist) { nearDancerDist = dd; nearDancer = dancers[di]; }
        }

        // ------------------------------------------------------------------
        // A. SCRIPTED BRIDGE INTRO CHOREOGRAPHY (KRASNO-01 "Chasovoy")
        // ------------------------------------------------------------------
        if (m.introState) {
          m.danceEgg = null;
          const st = m.introState;
          if (st.phase === "rush") {
            const dx = st.targetX - m.gx, dz = st.targetZ - m.gz;
            const d = Math.hypot(dx, dz);
            if (d > 6.5) {
              isMoving = true;
              isSprinting = true;
              const spd = st.rushSpeed || 58.0;
              m.gx += (dx / d) * Math.min(d, spd * dt);
              m.gz += (dz / d) * Math.min(d, spd * dt);
              const tYaw = Math.atan2(dx, dz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 6.5);
            } else {
              st.arrived = true;
              isMoving = false;
              const tYaw = Math.atan2((st.aimX || 442) - m.gx, (st.aimZ || -30) - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 5.0);
            }
          } else if (st.phase === "analyze" || st.phase === "salvo") {
            isMoving = false;
            isEngaging = true;
            lookWorldX = st.aimX; lookWorldZ = st.aimZ;
            const tYaw = Math.atan2(st.aimX - m.gx, st.aimZ - m.gz);
            let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * (st.phase === "analyze" ? 2.6 : 4.5));
          } else if (st.phase === "wave") {
            isMoving = false;
            isWaving = true;
            m.waveTimer = (m.waveTimer || 0) + dt;
            lookWorldX = st.playerX; lookWorldZ = st.playerZ;
            const tYaw = Math.atan2(st.playerX - m.gx, st.playerZ - m.gz);
            let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 3.2);
          } else if (st.phase === "return") {
            const dx = m.homeX - m.gx, dz = m.homeZ - m.gz;
            const d = Math.hypot(dx, dz);
            if (d > 5.0) {
              isMoving = true;
              const spd = 24.0;
              m.gx += (dx / d) * Math.min(d, spd * dt);
              m.gz += (dz / d) * Math.min(d, spd * dt);
              const tYaw = Math.atan2(dx, dz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 4.0);
            } else {
              m.gx = m.homeX; m.gz = m.homeZ;
              m.introState = null;
              m.mode = "sentry";
            }
          }
        }
        // ------------------------------------------------------------------
        // A2. KRASNO-DIVISION KAZACHOK DANCE EASTER EGG (Look -> Shrug -> Dance!)
        //     Only Krasno mechas respond (Zolotoy remain stoic/emotionless).
        //     Immediately yields to any cryptid threat!
        // ------------------------------------------------------------------
        else if ((nearDancer || m.danceEgg) && !this._detectBasinCryptidThreat(m, cryptids, skinwalker)) {
          if (!m.danceEgg && nearDancer) {
            m.danceEgg = { phase: "look", timer: 0, dancerX: nearDancer.gx, dancerZ: nearDancer.gz, linger: 1.8, lastKickHalf: -1, toasted: false };
          }
          const de = m.danceEgg;
          if (nearDancer) {
            de.dancerX = nearDancer.gx;
            de.dancerZ = nearDancer.gz;
            de.linger = 2.0;
          } else {
            de.linger -= dt;
          }
          de.timer += dt;
          lookWorldX = de.dancerX;
          lookWorldZ = de.dancerZ;
          // Smoothly rotate chassis toward the dancing comrade
          const tYaw = Math.atan2(de.dancerX - m.gx, de.dancerZ - m.gz);
          let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
          m.yaw += dy * Math.min(1, dt * 2.6);

          if (de.phase === "look") {
            if (de.timer >= 1.35) {
              de.phase = "shrug";
              de.timer = 0;
            }
          } else if (de.phase === "shrug") {
            if (de.timer >= 1.45) {
              de.phase = "dance";
              de.timer = 0;
            }
          } else if (de.phase === "dance") {
            // Keep dancing for at least 5.5s, and continue while the player keeps dancing + short linger
            if (de.timer >= 5.5 && de.linger <= 0) {
              m.danceEgg = null;
            }
          }
          if (m.danceEgg) dancePhase = m.danceEgg.phase;
        }
        // ------------------------------------------------------------------
        // B. LIVE PERIMETER PATROL & THREAT REACTION (KRASNO-03 "Bogatyr")
        // ------------------------------------------------------------------
        else if (m.isPatrol) {
          m.danceEgg = null;
          const threat = this._detectBasinCryptidThreat(m, cryptids, skinwalker);
          const wps = m.patrolWaypoints;
          const patrolSpd = 12.5;
          let totalLen = 0;
          const segLens = [];
          for (let k = 0; k < wps.length; k++) {
            const a = wps[k], b = wps[(k + 1) % wps.length];
            const sl = Math.hypot(b[0] - a[0], b[1] - a[1]);
            segLens.push(sl); totalLen += sl;
          }
          const cycleSec = Math.max(10, totalLen / patrolSpd);
          let walkDist = (this._patrolTime % cycleSec) * patrolSpd;
          let segIdx = 0;
          while (segIdx < segLens.length - 1 && walkDist > segLens[segIdx]) {
            walkDist -= segLens[segIdx]; segIdx++;
          }
          const wpA = wps[segIdx], wpB = wps[(segIdx + 1) % wps.length];
          const frac = segLens[segIdx] > 1 ? (walkDist / segLens[segIdx]) : 0;
          const patrolX = wpA[0] + (wpB[0] - wpA[0]) * frac;
          const patrolZ = wpA[1] + (wpB[1] - wpA[1]) * frac;
          const patrolYaw = Math.atan2(wpB[0] - wpA[0], wpB[1] - wpA[1]);

          if (threat) {
            m.danceEgg = null;
            const dTh = Math.hypot(threat.gx - m.gx, threat.gz - m.gz);
            lookWorldX = threat.gx; lookWorldZ = threat.gz;
            if (dTh > 240) {
              if (m.mode !== "sprint" && ui && dP < 2600) {
                ui.toast(`🚨 ${m.displayName} DETECTED ${threat.label} — INTERCEPTING!`, true);
              }
              m.mode = "sprint";
              isMoving = true; isSprinting = true;
              const spd = 48.0;
              m.gx += ((threat.gx - m.gx) / dTh) * Math.min(dTh - 160, spd * dt);
              m.gz += ((threat.gz - m.gz) / dTh) * Math.min(dTh - 160, spd * dt);
              const tYaw = Math.atan2(threat.gx - m.gx, threat.gz - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 5.0);
            } else {
              m.mode = "engage";
              isMoving = false; isEngaging = true;
              const tYaw = Math.atan2(threat.gx - m.gx, threat.gz - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 3.5);
              if (m.salvoCd <= 0) {
                m.salvoCd = 4.2;
                this._fireKrasnoGradVolley(m, threat.gx, threat.gy, threat.gz, dP < 2500 ? audio : null, particles, 6);
                this._applyKrasnoThreatRepel(m, threat, audio, ui, dP);
              }
            }
          } else if (m.mode === "sprint" || m.mode === "engage") {
            m.mode = "victory_horn";
            m.hornTimer = 3.2;
            if (audio && audio.playMechaVictoryHorn && dP < 2800) {
              audio.playMechaVictoryHorn(Math.max(0.22, Math.min(1.0, 1.0 - dP / 2800)));
            }
            if (ui && dP < 2600) ui.toast(`📯 ${m.displayName}: PERIMETER CLEAR! Resuming Rust Basin patrol.`);
          } else if (m.mode === "victory_horn") {
            m.hornTimer -= dt;
            if (m.hornTimer <= 0) m.mode = "returning";
          } else if (m.mode === "returning") {
            const dRet = Math.hypot(patrolX - m.gx, patrolZ - m.gz);
            if (dRet < 35) {
              m.mode = "patrol";
            } else {
              isMoving = true;
              const retSpd = 22.0;
              m.gx += ((patrolX - m.gx) / dRet) * Math.min(dRet, retSpd * dt);
              m.gz += ((patrolZ - m.gz) / dRet) * Math.min(dRet, retSpd * dt);
              const tYaw = Math.atan2(patrolX - m.gx, patrolZ - m.gz);
              let dy = tYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
              m.yaw += dy * Math.min(1, dt * 3.0);
            }
          } else {
            isMoving = true;
            m.gx = patrolX; m.gz = patrolZ;
            let dy = patrolYaw - m.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 2.2);
          }
        }
        // ------------------------------------------------------------------
        // C. STANDING ALERT SENTRIES (KRASNO-01 at HQ Gate, KRASNO-02 West)
        // ------------------------------------------------------------------
        else {
          const threat = this._detectBasinCryptidThreat(m, cryptids, skinwalker);
          if (threat) {
            m.danceEgg = null;
            isEngaging = true;
            lookWorldX = threat.gx; lookWorldZ = threat.gz;
            if (m.mode !== "engage") {
              m.mode = "engage";
              if (audio && audio.playMechaVictoryHorn && dP < 2400) {
                audio.playMechaVictoryHorn(Math.max(0.25, Math.min(0.95, 1.0 - dP / 2400)));
              }
              if (ui && dP < 2200) {
                ui.toast(`🚨 ${m.displayName} LOCKED ONTO ${threat.label} — FIRING GRAD SALVO!`, true);
              }
            }
            if (m.salvoCd <= 0) {
              m.salvoCd = 4.4;
              this._fireKrasnoGradVolley(m, threat.gx, threat.gy, threat.gz, dP < 2400 ? audio : null, particles, 6);
              this._applyKrasnoThreatRepel(m, threat, audio, ui, dP);
            }
          } else {
            if (m.mode === "engage") {
              m.mode = "victory_horn";
              m.hornTimer = 2.6;
            } else if (m.mode === "victory_horn") {
              m.hornTimer -= dt;
              if (m.hornTimer <= 0) m.mode = "sentry";
            }
            // Gently return facing to homeYaw when idle
            let dy = (m.homeYaw || 0) - m.yaw;
            while (dy > Math.PI) dy -= Math.PI * 2;
            while (dy < -Math.PI) dy += Math.PI * 2;
            m.yaw += dy * Math.min(1, dt * 1.4);
          }
        }

        if (isEngaging) anyEngaging = true;

        // ------------------------------------------------------------------
        // D. 2-BONE TERRAIN-ADAPTIVE IK, FOOTSTEPS, GESTURE & VISOR PULSE
        // ------------------------------------------------------------------
        const cadence = isSprinting ? 4.8 : (isMoving ? 1.55 : 0.0);
        m.stepPhase += dt * cadence;
        const ph = m.stepPhase;
        const sL = isMoving ? Math.sin(ph) : 0.16;
        const sR = isMoving ? Math.sin(ph + Math.PI) : -0.16;
        const liftL = isMoving ? Math.max(0, Math.cos(ph)) : 0;
        const liftR = isMoving ? Math.max(0, Math.cos(ph + Math.PI)) : 0;
        maxStride = Math.max(maxStride, isSprinting ? 0.95 : (isMoving ? Math.abs(Math.cos(ph)) * 0.65 : (isEngaging ? 0.35 : 0.08)));

        const strideAmp = isSprinting ? 2.4 : 1.75;
        const zL = sL * strideAmp;
        const zR = sR * strideAmp;
        const sinY = Math.sin(m.yaw), cosY = Math.cos(m.yaw);

        const lFootWx = m.gx + (-1.44 * cosY + zL * sinY) * sc;
        const lFootWz = m.gz + ( 1.44 * sinY + zL * cosY) * sc;
        const rFootWx = m.gx + ( 1.44 * cosY + zR * sinY) * sc;
        const rFootWz = m.gz + (-1.44 * sinY + zR * cosY) * sc;

        m._ikGroundCd = (m._ikGroundCd || 0) - dt;
        if (!m._cachedGL || !m._cachedGR || m._ikGroundCd <= 0) {
          m._ikGroundCd = dP > 750 ? 0.25 : 0.05;
          m._cachedGL = this._sampleGroundAndSlope(lFootWx, lFootWz, m.yaw, seaL + 0.2);
          m._cachedGR = this._sampleGroundAndSlope(rFootWx, rFootWz, m.yaw, seaL + 0.2);
        }
        const gL = m._cachedGL, gR = m._cachedGR;
        const targetRootY = Math.min(gL.h, gR.h);
        if (m._smoothRootY === null || Math.abs(targetRootY - m._smoothRootY) > 18) m._smoothRootY = targetRootY;
        else m._smoothRootY += (targetRootY - m._smoothRootY) * Math.min(1, dt * (isSprinting ? 16 : 9));
        m._rootY = m._smoothRootY;

        if (m.root.visible) {
          this.world.toLocal(m.gx, m._smoothRootY, m.gz, m.root.position);
          m.root.rotation.y = m.yaw;
        }

        const gWeightL = Math.max(0, 1.0 - liftL * 2.2);
        const gWeightR = Math.max(0, 1.0 - liftR * 2.2);
        const liftH = isSprinting ? 1.85 : 1.35;
        let ankleLocalYL = (gL.h - m._smoothRootY) / sc + 0.48 + Math.pow(liftL, 0.85) * liftH;
        let ankleLocalYR = (gR.h - m._smoothRootY) / sc + 0.48 + Math.pow(liftR, 0.85) * liftH;
        const stanceAnkleY = (liftL < liftR) ? ((gL.h - m._smoothRootY) / sc + 0.48) : ((gR.h - m._smoothRootY) / sc + 0.48);
        const minFootAnkleY = Math.min((gL.h - m._smoothRootY) / sc, (gR.h - m._smoothRootY) / sc) + 0.48;
        const breathe = Math.sin(this._headScanT * 1.4 + i * 2.1) * 0.05;
        let pelvY = Math.min(minFootAnkleY + 4.90, stanceAnkleY + (isSprinting ? 4.45 : 4.76) + (isMoving ? Math.abs(Math.sin(ph)) * 0.22 : breathe));
        let legZL = zL, legZR = zR;
        let danceKick = 0, danceHop = 0;

        // Smoothly ramp danceBlend (0..1) so shrugging into dance and rising back out never snaps abruptly (#23)
        const wantDance = (dancePhase === "dance" && !!m.danceEgg) ? 1.0 : 0.0;
        m._danceBlend = (m._danceBlend || 0) + (wantDance - (m._danceBlend || 0)) * Math.min(1, dt * 2.8);
        const db = m._danceBlend;
        const basePelvY = pelvY;
        const baseRotZ = isMoving ? sL * (isSprinting ? 0.10 : 0.055) : 0;
        const baseRotX = isSprinting ? 0.20 : 0.02;

        if (db > 0.01 && m.danceEgg) {
          const dBeat = m.danceEgg.timer * 4.4;
          danceKick = Math.sin(dBeat);
          danceHop = Math.abs(Math.sin(dBeat));
          const lExt = Math.max(0, danceKick);
          const rExt = Math.max(0, -danceKick);
          const dPelvY = minFootAnkleY + 3.05 + danceHop * 0.44;
          const dLegZL = lExt * 3.15 - rExt * 0.35;
          const dLegZR = rExt * 3.15 - lExt * 0.35;
          const dAnkL = (gL.h - m._smoothRootY) / sc + 0.48 + lExt * 1.15;
          const dAnkR = (gR.h - m._smoothRootY) / sc + 0.48 + rExt * 1.15;
          pelvY = basePelvY + (dPelvY - basePelvY) * db;
          legZL = legZL + (dLegZL - legZL) * db;
          legZR = legZR + (dLegZR - legZR) * db;
          ankleLocalYL = ankleLocalYL + (dAnkL - ankleLocalYL) * db;
          ankleLocalYR = ankleLocalYR + (dAnkR - ankleLocalYR) * db;
          m.pelvisGrp.rotation.z = baseRotZ + (-danceKick * 0.09 - baseRotZ) * db;
          m.pelvisGrp.rotation.x = baseRotX + (0.08 - danceHop * 0.05 - baseRotX) * db;
          if (wantDance > 0.5) {
            const kHalf = Math.floor(dBeat / Math.PI);
            if (kHalf !== m.danceEgg.lastKickHalf) {
              m.danceEgg.lastKickHalf = kHalf;
              if (dP < 500) {
                const prox = Math.max(0, 1.0 - dP / 500);
                this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * 0.36);
                if (audio && audio.playMechaFootstep) audio.playMechaFootstep(prox * 0.58, false);
              }
              if (particles && dP < 700) {
                const plantL = (kHalf % 2 === 0);
                this._emitBehemothFootDust(plantL ? lFootWx : rFootWx, plantL ? gL.h : gR.h, plantL ? lFootWz : rFootWz, particles, false);
              }
            }
          }
        } else {
          m.pelvisGrp.rotation.z = baseRotZ;
          m.pelvisGrp.rotation.x = baseRotX;
        }
        m.pelvisGrp.position.y = pelvY;

        this._solveLegIK(m.legs[0], legZL, ankleLocalYL - (pelvY - 0.40), gL.pitch, gL.roll, dancePhase === "dance" ? Math.max(0, 1 - Math.max(0, danceKick)) : gWeightL);
        this._solveLegIK(m.legs[1], legZR, ankleLocalYR - (pelvY - 0.40), gR.pitch, gR.roll, dancePhase === "dance" ? Math.max(0, 1 - Math.max(0, -danceKick)) : gWeightR);

        // Torso tracking + Head scan + Arm wave / Kazachok gesture!
        const headTargetX = (dancePhase === "look") ? 0.32
          : (dancePhase === "shrug") ? 0.26
          : (dancePhase === "dance") ? (0.14 - danceHop * 0.08)
          : (isWaving ? 0.16 : 0.0);
        const headTargetZ = (dancePhase === "shrug") ? 0.24
          : (dancePhase === "look") ? -0.10
          : (dancePhase === "dance") ? (-danceKick * 0.10)
          : 0.0;
        if (lookWorldX !== null && lookWorldZ !== null) {
          const worldBear = Math.atan2(lookWorldX - m.gx, lookWorldZ - m.gz);
          let relBear = worldBear - m.yaw;
          while (relBear > Math.PI) relBear -= Math.PI * 2;
          while (relBear < -Math.PI) relBear += Math.PI * 2;
          relBear = Math.max(-1.25, Math.min(1.25, relBear));
          m.torsoYaw += (relBear - m.torsoYaw) * Math.min(1, dt * 4.2);
          const dHeadY = (dancePhase === "dance") ? (-danceKick * 0.16) : 0;
          m.headGrp.rotation.y += (dHeadY - m.headGrp.rotation.y) * Math.min(1, dt * 5.0);
          m.headGrp.rotation.x += (headTargetX - m.headGrp.rotation.x) * Math.min(1, dt * 4.2);
        } else {
          const idleTorso = isMoving ? -sL * 0.08 : Math.sin(this._headScanT * 0.28 + i) * 0.14;
          m.torsoYaw += (idleTorso - m.torsoYaw) * Math.min(1, dt * 2.5);
          m.headGrp.rotation.y = isSprinting ? 0 : Math.sin(this._headScanT * 0.55 + i * 1.7) * 0.42;
          m.headGrp.rotation.x += ((m.mode === "victory_horn" ? -0.20 : 0.04) - m.headGrp.rotation.x) * Math.min(1, dt * 3.5);
        }
        m.headGrp.rotation.z += (headTargetZ - m.headGrp.rotation.z) * Math.min(1, dt * 5.0);
        m.torsoGrp.rotation.y = m.torsoYaw + (dancePhase === "dance" ? danceKick * 0.20 : 0);
        m.torsoGrp.rotation.x = (dancePhase === "dance")
          ? (0.06 - danceHop * 0.05)
          : ((isSprinting ? 0.22 : 0.04) + (isMoving ? Math.abs(Math.cos(ph)) * 0.05 : 0));
        m.torsoGrp.rotation.z = (dancePhase === "dance") ? (-danceKick * 0.07) : (isMoving ? -sL * 0.04 : 0);

        // Arm animation: Wave-through, Shrug, Kazachok Crossed Arms, or Walk/Idle!
        const armSw = isSprinting ? 0.68 : 0.30;
        const armBlend = Math.min(1, dt * 6.0);
        const targetShY = (dancePhase === "shrug") ? (3.16 + Math.sin(Math.min(1, (m.danceEgg ? m.danceEgg.timer : 0) / 1.45) * Math.PI) * 0.46) : 3.16;
        m.arms[0].shoulder.position.y += (targetShY - m.arms[0].shoulder.position.y) * armBlend;
        m.arms[1].shoulder.position.y += (targetShY - m.arms[1].shoulder.position.y) * armBlend;

        if (isWaving) {
          // Left arm braced steadily at side; Right arm lifts high and sweeps smoothly toward Outpost East!
          const wT = m.waveTimer || 0;
          const waveSweep = Math.sin(wT * 2.6) * 0.42;
          m.arms[0].shoulder.rotation.x += (-0.18 - m.arms[0].shoulder.rotation.x) * Math.min(1, dt * 5);
          m.arms[0].shoulder.rotation.y += (0 - m.arms[0].shoulder.rotation.y) * armBlend;
          m.arms[0].shoulder.rotation.z += (0.08 - m.arms[0].shoulder.rotation.z) * Math.min(1, dt * 5);
          m.arms[0].elbow.rotation.x += (-0.32 - m.arms[0].elbow.rotation.x) * Math.min(1, dt * 5);
          m.arms[0].elbow.rotation.z += (0 - m.arms[0].elbow.rotation.z) * armBlend;

          m.arms[1].shoulder.rotation.x += (-1.55 - m.arms[1].shoulder.rotation.x) * Math.min(1, dt * 4.5);
          m.arms[1].shoulder.rotation.y += (0 - m.arms[1].shoulder.rotation.y) * armBlend;
          m.arms[1].shoulder.rotation.z += (-0.42 + waveSweep - m.arms[1].shoulder.rotation.z) * Math.min(1, dt * 5.0);
          m.arms[1].elbow.rotation.x += (-0.65 - m.arms[1].elbow.rotation.x) * Math.min(1, dt * 4.5);
          m.arms[1].elbow.rotation.z += (0 - m.arms[1].elbow.rotation.z) * armBlend;
        } else if (dancePhase === "shrug") {
          // Expressive giant-mecha shoulder shrug: arms flare outward, elbows bent up & open!
          const shCurve = Math.sin(Math.min(1, (m.danceEgg ? m.danceEgg.timer : 0) / 1.45) * Math.PI);
          m.arms[0].shoulder.rotation.x += ((-0.32 * shCurve - 0.12) - m.arms[0].shoulder.rotation.x) * armBlend;
          m.arms[0].shoulder.rotation.y += (0 - m.arms[0].shoulder.rotation.y) * armBlend;
          m.arms[0].shoulder.rotation.z += ((-0.58 * shCurve) - m.arms[0].shoulder.rotation.z) * armBlend;
          m.arms[0].elbow.rotation.x += ((-1.38 * shCurve - 0.25) - m.arms[0].elbow.rotation.x) * armBlend;
          m.arms[0].elbow.rotation.z += ((-0.38 * shCurve) - m.arms[0].elbow.rotation.z) * armBlend;

          m.arms[1].shoulder.rotation.x += ((-0.32 * shCurve - 0.12) - m.arms[1].shoulder.rotation.x) * armBlend;
          m.arms[1].shoulder.rotation.y += (0 - m.arms[1].shoulder.rotation.y) * armBlend;
          m.arms[1].shoulder.rotation.z += (( 0.58 * shCurve) - m.arms[1].shoulder.rotation.z) * armBlend;
          m.arms[1].elbow.rotation.x += ((-1.38 * shCurve - 0.25) - m.arms[1].elbow.rotation.x) * armBlend;
          m.arms[1].elbow.rotation.z += (( 0.38 * shCurve) - m.arms[1].elbow.rotation.z) * armBlend;
        } else if (dancePhase === "dance") {
          // Cossack Kazachok folded arms crossed INWARD across the armored chest!
          m.arms[0].shoulder.rotation.x += ((-1.18 + danceHop * 0.08) - m.arms[0].shoulder.rotation.x) * armBlend;
          m.arms[0].shoulder.rotation.y += ( 0.38 - m.arms[0].shoulder.rotation.y) * armBlend;
          m.arms[0].shoulder.rotation.z += ( 0.26 - m.arms[0].shoulder.rotation.z) * armBlend;
          m.arms[0].elbow.rotation.x += (-0.22 - m.arms[0].elbow.rotation.x) * armBlend;
          m.arms[0].elbow.rotation.z += ( 1.38 - m.arms[0].elbow.rotation.z) * armBlend;

          m.arms[1].shoulder.rotation.x += ((-1.04 + danceHop * 0.08) - m.arms[1].shoulder.rotation.x) * armBlend;
          m.arms[1].shoulder.rotation.y += (-0.38 - m.arms[1].shoulder.rotation.y) * armBlend;
          m.arms[1].shoulder.rotation.z += (-0.26 - m.arms[1].shoulder.rotation.z) * armBlend;
          m.arms[1].elbow.rotation.x += (-0.22 - m.arms[1].elbow.rotation.x) * armBlend;
          m.arms[1].elbow.rotation.z += (-1.38 - m.arms[1].elbow.rotation.z) * armBlend;
        } else {
          m.arms[0].shoulder.rotation.x += ((isMoving ? sL * armSw : -0.12) - m.arms[0].shoulder.rotation.x) * armBlend;
          m.arms[0].shoulder.rotation.y += (0 - m.arms[0].shoulder.rotation.y) * armBlend;
          m.arms[0].shoulder.rotation.z += (0.06 - m.arms[0].shoulder.rotation.z) * armBlend;
          m.arms[0].elbow.rotation.x += ((isSprinting ? -0.95 : (-0.30 - Math.max(0, -sL) * 0.24)) - m.arms[0].elbow.rotation.x) * armBlend;
          m.arms[0].elbow.rotation.z += (0 - m.arms[0].elbow.rotation.z) * armBlend;

          m.arms[1].shoulder.rotation.x += ((isMoving ? sR * armSw : -0.12) - m.arms[1].shoulder.rotation.x) * armBlend;
          m.arms[1].shoulder.rotation.y += (0 - m.arms[1].shoulder.rotation.y) * armBlend;
          m.arms[1].shoulder.rotation.z += (-0.06 - m.arms[1].shoulder.rotation.z) * armBlend;
          m.arms[1].elbow.rotation.x += ((isSprinting ? -0.95 : (-0.30 - Math.max(0, -sR) * 0.24)) - m.arms[1].elbow.rotation.x) * armBlend;
          m.arms[1].elbow.rotation.z += (0 - m.arms[1].elbow.rotation.z) * armBlend;
        }

        // Rocket pods pitch up during engagement
        const targetPodP = isEngaging ? -0.24 : 0.0;
        m.podPitch += (targetPodP - m.podPitch) * Math.min(1, dt * 4.5);
        for (const pp of m.podPivots) pp.rotation.x = m.podPitch;
        for (const pf of m.podFlashes) pf.visible = m.flashTimer > 0;
        if (m.strobeMesh) m.strobeMesh.visible = (Math.floor(this._headScanT * (isSprinting || isEngaging ? 6.0 : 1.5)) % 2 === 0);

        // Visor brightness pulse during engagement, wave-through, or Kazachok dance!
        if (m.matVisorHot) {
          const pulse = (isEngaging || isWaving || dancePhase === "dance" || dancePhase === "shrug") ? (0.5 + 0.5 * Math.sin(this._headScanT * 10.0)) : 0.0;
          m.matVisorHot.color.setHex(pulse > 0.55 ? 0xffffff : 0xff8a8a);
        }

        // Thunderous footsteps & ground dust when walking/rushing!
        let plantedLeft = false, plantedRight = false;
        if (isMoving) {
          const halfIdx = Math.floor((ph + Math.PI * 0.5) / Math.PI);
          if (halfIdx !== m.lastStepHalf) {
            m.lastStepHalf = halfIdx;
            plantedLeft = (halfIdx % 2 === 0);
            plantedRight = !plantedLeft;
            if (dP < 1100) {
              const prox = Math.max(0, 1.0 - dP / 1100);
              this.cameraShakeOut = Math.max(this.cameraShakeOut, prox * (isSprinting ? 0.78 : 0.52));
              if (audio && audio.playMechaFootstep) audio.playMechaFootstep(prox * 0.85, isSprinting);
            }
            if (particles && dP < 2400) {
              const fx = plantedLeft ? lFootWx : rFootWx;
              const fz = plantedLeft ? lFootWz : rFootWz;
              const fy = plantedLeft ? gL.h : gR.h;
              this._emitBehemothFootDust(fx, fy, fz, particles, isSprinting);
            }
          }
        }
        m._footL = { x: lFootWx, y: gL.h, z: lFootWz, r: 5.4, justPlanted: plantedLeft || (liftL < 0.06 && isMoving) };
        m._footR = { x: rFootWx, y: gR.h, z: rFootWz, r: 5.4, justPlanted: plantedRight || (liftR < 0.06 && isMoving) };
      }

      return { activeProx: maxActiveProx, strideEffort: maxStride, isEngaging: anyEngaging };
    },

    _applyKrasnoThreatRepel(m, threat, audio, ui, dP) {
      if (threat.kind === "sirenhead" && threat.obj) {
        const sh = threat.obj;
        sh.state = "recoil";
        sh.recoilTimer = 2.4;
        sh.fleeTimer = 24.0;
        sh.disengageTimer = 22.0;
        if (audio && dP < 1600) audio.playCryptidSound("sirenhead");
        if (ui && dP < 1800) ui.toast(`🚀 ${m.displayName} DROVE BACK THE KLAXON STALKER!`);
      } else if (threat.kind === "skinwalker" && threat.obj && threat.obj.repel) {
        threat.obj.repel(dP < 1600 ? audio : null);
        if (ui && dP < 1800) ui.toast(`🚀 ${m.displayName} VAPORIZED THE SKINWALKER'S AMBUSH — IT FLED!`);
      }
    }
  });
})();
