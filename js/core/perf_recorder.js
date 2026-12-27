// ============================================================================
// js/core/perf_recorder.js — [F2] Live Performance & Telemetry Flight Recorder
// Press F2 once to start recording, press F2 again to stop & auto-download .log
// ============================================================================
window.KK = window.KK || {};

KK.PerfRecorder = class PerfRecorder {
  constructor(game) {
    this.game = game;
    this.active = false;
    this._reset();
  }

  _reset() {
    this.startWallMs = 0;
    this.startIso = "";
    this.frames = 0;
    this.frameDts = [];
    this.jsTotals = [];
    this.stageSums = Object.create(null);
    this.stageMax = Object.create(null);
    this.stageCounts = Object.create(null);
    this.curFrameStages = Object.create(null);
    this.snapshots = [];
    this.events = [];
    this.spikes = [];
    this.drawSourceSums = new Map();
    this.drawSourceSamples = 0;
    this.snapAccum = 0;
    this._lastModal = "";
    this._lastMode = "";
    this._lastPreset = "";
    this._lastVehId = "";
    this._resStartIdx = 0;
    this._origErr = null;
    this._origWarn = null;
    this._keyHandler = null;
    this._clickHandler = null;
  }

  toggle() {
    if (this.active) this.stopAndDownload();
    else this.start();
  }

  start() {
    if (this.active) return;
    this._reset();
    this.active = true;
    this.startWallMs = performance.now();
    this.startIso = new Date().toISOString();
    try {
      this._resStartIdx = performance.getEntriesByType("resource").length;
    } catch (_) { this._resStartIdx = 0; }

    this._showBadge(true, 0);

    // Non-destructively capture console errors & warnings while recording
    this._origErr = console.error;
    this._origWarn = console.warn;
    console.error = (...args) => {
      this.logEvent("CONSOLE_ERROR", args.map((a) => String(a)).join(" ").slice(0, 220));
      if (this._origErr) this._origErr.apply(console, args);
    };
    console.warn = (...args) => {
      this.logEvent("CONSOLE_WARN", args.map((a) => String(a)).join(" ").slice(0, 220));
      if (this._origWarn) this._origWarn.apply(console, args);
    };

    // Capture non-repeat player action keys & mouse fire clicks
    this._keyHandler = (e) => {
      if (!this.active || e.repeat) return;
      if (e.code === "F2") return;
      // Ignore pure movement hold spam; record action/toggle keys
      const ignore = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1, ShiftLeft: 1, ShiftRight: 1 };
      if (!ignore[e.code]) this.logEvent("KEY", e.code);
    };
    this._clickHandler = (e) => {
      if (!this.active) return;
      const tgt = e.target && e.target.id ? `#${e.target.id}` : (e.target ? e.target.tagName : "?");
      this.logEvent("CLICK", `btn=${e.button} target=${tgt}`);
    };
    window.addEventListener("keydown", this._keyHandler, true);
    window.addEventListener("mousedown", this._clickHandler, true);

    this.logEvent("REC_START", `Preset=${(this.game.gfxPreset || "high").toUpperCase()} Version=${KK.VERSION || "?"}`);
    // Take immediate t=0.0s snapshot
    this._captureSnapshot(0.016, 0);
    if (this.game.ui && this.game.ui.toast) {
      this.game.ui.toast("● F2 REC STARTED — Press F2 again to stop & download log");
    }
  }

  logEvent(kind, detail) {
    if (!this.active) return;
    if (this.events.length >= 600) return;
    const tSec = ((performance.now() - this.startWallMs) / 1000).toFixed(2);
    this.events.push(`[+${tSec}s] ${kind}: ${detail}`);
  }

  markStage(name, ms) {
    if (!this.active) return;
    this.curFrameStages[name] = (this.curFrameStages[name] || 0) + ms;
    this.stageSums[name] = (this.stageSums[name] || 0) + ms;
    this.stageCounts[name] = (this.stageCounts[name] || 0) + 1;
    if (ms > (this.stageMax[name] || 0)) this.stageMax[name] = ms;
  }

  endFrame(dtSec, jsTotalMs) {
    if (!this.active) return;
    this.frames++;
    const dtMs = Math.max(0.1, Math.min(500, dtSec * 1000));
    this.frameDts.push(dtMs);
    this.jsTotals.push(jsTotalMs);

    // Track state transitions automatically
    const g = this.game;
    const modal = (g.ui && g.ui.activeModal) ? g.ui.activeModal : "none";
    if (modal !== this._lastModal) {
      this._lastModal = modal;
      this.logEvent("MODAL", modal);
    }
    const mode = this._getPlayerMode();
    if (mode !== this._lastMode) {
      this._lastMode = mode;
      this.logEvent("MODE", mode);
    }
    const preset = (g.gfxPreset || "high").toUpperCase();
    if (preset !== this._lastPreset) {
      this._lastPreset = preset;
      this.logEvent("PRESET", preset);
    }
    const vehId = (g.vehicle && g.vehicle.spec && g.vehicle.spec.id) ? g.vehicle.spec.id : "?";
    if (vehId !== this._lastVehId) {
      this._lastVehId = vehId;
      this.logEvent("VEHICLE", vehId);
    }

    // Track worst frame spikes (> 36ms or > 20ms JS)
    if (dtMs >= 36 || jsTotalMs >= 20) {
      let topSt = "gpu/vsync", topMs = 0;
      for (const k in this.curFrameStages) {
        if (this.curFrameStages[k] > topMs) { topMs = this.curFrameStages[k]; topSt = k; }
      }
      const tSec = ((performance.now() - this.startWallMs) / 1000).toFixed(2);
      this.spikes.push({
        t: tSec, dtMs, jsMs: jsTotalMs, topSt, topMs,
        mode, modal,
        draws: (g.renderer && g.renderer.info) ? g.renderer.info.render.calls : 0
      });
      if (this.spikes.length > 40) {
        this.spikes.sort((a, b) => b.dtMs - a.dtMs);
        this.spikes.length = 20;
      }
    }

    // Reset per-frame stage accumulator
    for (const k in this.curFrameStages) this.curFrameStages[k] = 0;

    // Periodic 0.5s full telemetry snapshot + badge timer update
    this.snapAccum += dtSec;
    if (this.snapAccum >= 0.5) {
      this.snapAccum = 0;
      const elapsedSec = (performance.now() - this.startWallMs) / 1000;
      this._showBadge(true, elapsedSec);
      this._captureSnapshot(dtSec, jsTotalMs);
    }
  }

  _getPlayerMode() {
    const g = this.game;
    if (g.planes && g.planes.activePlane) return `PLANE(${g.planes.activePlane.spec ? g.planes.activePlane.spec.id : "?"})`;
    if (g.boats && g.boats.activeBoat) return `BOAT(${g.boats.activeBoat.spec ? g.boats.activeBoat.spec.id : "?"})`;
    if (g.onFoot) return "ON_FOOT";
    return `CAR(${g.vehicle && g.vehicle.spec ? g.vehicle.spec.id : "?"})`;
  }

  _scanSceneDrawSources() {
    const g = this.game;
    const buckets = new Map();
    const addBk = (label, meshes, shadows) => {
      let b = buckets.get(label);
      if (!b) { b = { m: 0, s: 0 }; buckets.set(label, b); }
      b.m += meshes; b.s += shadows;
    };
    const countSubtree = (obj, label) => {
      if (!obj || !obj.visible) return;
      let m = 0, s = 0;
      const walk = (n) => {
        if (!n || !n.visible) return;
        if (n.isMesh || n.isLine || n.isPoints || n.isSprite) {
          m++;
          if (n.castShadow) s++;
        }
        const ch = n.children;
        for (let i = 0; i < ch.length; i++) walk(ch[i]);
      };
      walk(obj);
      if (m > 0) addBk(label, m, s);
    };
    const w = g.world;
    if (w && w.rootGroup && w.rootGroup.visible) {
      const chunkGrps = new Set();
      if (w.chunks) for (const c of w.chunks.values()) if (c && c.group) chunkGrps.add(c.group);
      for (const child of w.rootGroup.children) {
        if (!child || !child.visible) continue;
        let lbl = "World POIs/Towns";
        if (chunkGrps.has(child)) lbl = "Terrain Chunks";
        else if (child === w.zolotoyCityGroup) lbl = "Zolotoy City";
        else if (child === w.zolotoyAirportGroup) lbl = "Zolotoy Airport";
        else if (child === w.megaBridgeGroup) lbl = "Mega Bridge";
        else if (child === w.oceanMesh || child === w.macroTerrainMesh || child === w.farIslandsGroup) lbl = "Ocean & Macro";
        else if (g.fatApeFarm && child === g.fatApeFarm.farmGroup) lbl = "Fat Ape Farm";
        else if (g.captainSlowBar && child === g.captainSlowBar.pubGroup) lbl = "Captain Slow Bar";
        else if (g.buttonsMesa && child === g.buttonsMesa.mesaGroup) lbl = "Buttons Mesa";
        countSubtree(child, lbl);
      }
    }
    if (g.scene) {
      for (const child of g.scene.children) {
        if (!child || !child.visible || (w && child === w.rootGroup)) continue;
        let lbl = child.name ? `Scene:${child.name.slice(0, 12)}` : "Scene Other";
        if (g.vehicleRig && child === g.vehicleRig.root) lbl = "Player Vehicle";
        else if (g.localAvatar && child === g.localAvatar) lbl = "Player Avatar";
        else if (g.planes && ((g.planes.activePlane && g.planes.activePlane.mesh === child) || (g.planes.spawnedPlanes && g.planes.spawnedPlanes.some(pl => pl && pl.mesh === child)))) lbl = "Aircraft/Helis";
        else if (g.boats && g.boats.spawnedBoats && g.boats.spawnedBoats.some(bt => bt && bt.mesh === child)) lbl = "Boats/Ships";
        else if (g.entities && g.entities.npcTraffic && g.entities.npcTraffic.some(tc => tc && tc.rig && tc.rig.root === child)) lbl = "NPC Traffic";
        else if (g.entities && ((g.entities.deers && g.entities.deers.some(a => a && a.mesh === child)) || (g.entities.townNpcs && g.entities.townNpcs.some(p => p && p.mesh === child)))) lbl = "Wildlife & NPCs";
        else if (g.weather && (child === g.weather.skyDome || child === g.weather.cloudGroup || child === g.weather.rainLines || child === g.weather.snowPoints || child === g.weather.sunRayGroup || child === g.weather.stars || child === g.weather.sunOrb || child === g.weather.moonOrb)) lbl = "Weather & Sky";
        else if (g.aiFortress && (child === g.aiFortress.root || child === g.aiFortress.group || (g.aiFortress.drones && g.aiFortress.drones.some(dr => dr && dr.mesh === child)) || (g.aiFortress.interceptors && g.aiFortress.interceptors.some(jt => jt && jt.mesh === child)))) lbl = "Bastion-140";
        else if (g.particles && child === g.particles.points) lbl = "Particles";
        else if (g.police && Array.isArray(g.police.cars) && g.police.cars.some(pc => pc && pc.rig && pc.rig.root === child)) lbl = "Police Cars";
        else if (g.cryptids && Array.isArray(g.cryptids.entities) && g.cryptids.entities.some(ce => ce && ce.mesh === child)) lbl = "Cryptids";
        else if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas) && g.savannaMechas.mechas.some(mc => mc && mc.root === child && mc.faction === "krasno")) lbl = "Krasno Mechas";
        else if (g.savannaMechas && Array.isArray(g.savannaMechas.mechas) && g.savannaMechas.mechas.some(mc => mc && mc.root === child)) lbl = "Savanna Mechas";
        countSubtree(child, lbl);
      }
    }
    return buckets;
  }

  _captureSnapshot(dtSec, jsTotalMs) {
    const g = this.game;
    const ri = (g.renderer && g.renderer.info) ? g.renderer.info : null;
    const tSec = ((performance.now() - this.startWallMs) / 1000).toFixed(1);
    const fps = Math.round(g._fpsSmooth || (dtSec > 0 ? 1 / dtSec : 60));
    const mem = (typeof performance !== "undefined" && performance.memory) ? performance.memory : null;
    const heapMb = mem ? (mem.usedJSHeapSize / 1048576).toFixed(0) : "N/A";

    let px = 0, pz = 0, alt = 0, spd = 0;
    if (g.planes && g.planes.activePlane) {
      const ap = g.planes.activePlane;
      px = ap.gx || 0; pz = ap.gz || 0; alt = ap.agl || 0; spd = (ap.speedMs || 0) * 3.6;
    } else if (g.boats && g.boats.activeBoat) {
      const ab = g.boats.activeBoat;
      px = ab.gx || 0; pz = ab.gz || 0; spd = ab.speedKmh || 0;
    } else if (g.onFoot && g.playerFoot) {
      px = g.playerFoot.x || 0; pz = g.playerFoot.z || 0;
    } else if (g.vehicle && g.vehicle.pos) {
      px = g.vehicle.pos.x || 0; pz = g.vehicle.pos.z || 0;
      spd = Math.hypot(g.vehicle.vel.x || 0, g.vehicle.vel.z || 0) * 3.6;
    }

    const buckets = this._scanSceneDrawSources();
    this.drawSourceSamples++;
    let totalVisM = 0, totalShd = 0;
    for (const [k, v] of buckets.entries()) {
      totalVisM += v.m; totalShd += v.s;
      let acc = this.drawSourceSums.get(k);
      if (!acc) { acc = { m: 0, s: 0, maxM: 0 }; this.drawSourceSums.set(k, acc); }
      acc.m += v.m; acc.s += v.s;
      if (v.m > acc.maxM) acc.maxM = v.m;
    }
    const top5 = Array.from(buckets.entries())
      .sort((a, b) => (b[1].m + b[1].s) - (a[1].m + a[1].s))
      .slice(0, 5)
      .map(([k, v]) => `${k}:${v.m}(${v.s}s)`)
      .join(", ");

    const nChunks = (g.world && g.world.chunks) ? g.world.chunks.size : 0;
    const nNpc = (g.entities && g.entities.npcTraffic) ? g.entities.npcTraffic.filter(t => t && t.active).length : 0;
    const wth = (g.weather && g.weather.current) ? `${g.weather.current}${g.weather.isNight ? "/NIGHT" : "/DAY"}` : "?";

    this.snapshots.push(
      `t=${tSec.padStart(5)}s | FPS=${String(fps).padStart(2)} dt=${(dtSec * 1000).toFixed(1).padStart(5)}ms js=${jsTotalMs.toFixed(1).padStart(4)}ms | ` +
      `Draws=${ri ? ri.render.calls : 0} Tris=${ri ? (ri.render.triangles / 1000).toFixed(1) : 0}k Geos=${ri ? ri.memory.geometries : 0} VisM=${totalVisM}(${totalShd}s) Heap=${heapMb}MB | ` +
      `${this._getPlayerMode()} spd=${Math.round(spd)} alt=${Math.round(alt)} pos=(${Math.round(px)},${Math.round(pz)}) chk=${nChunks} npc=${nNpc} wth=${wth} | Top: ${top5}`
    );
  }

  stopAndDownload() {
    if (!this.active) return;
    this.active = false;
    this._showBadge(false, 0);

    // Restore hooks
    if (this._origErr) { console.error = this._origErr; this._origErr = null; }
    if (this._origWarn) { console.warn = this._origWarn; this._origWarn = null; }
    if (this._keyHandler) { window.removeEventListener("keydown", this._keyHandler, true); this._keyHandler = null; }
    if (this._clickHandler) { window.removeEventListener("mousedown", this._clickHandler, true); this._clickHandler = null; }

    const durSec = Math.max(0.1, (performance.now() - this.startWallMs) / 1000);
    const g = this.game;
    const ri = (g.renderer && g.renderer.info) ? g.renderer.info : null;
    const shadOn = !!(g.renderer && g.renderer.shadowMap && g.renderer.shadowMap.enabled);
    const shadSz = (g.weather && g.weather.sunLight && g.weather.sunLight.shadow && g.weather.sunLight.shadow.mapSize)
      ? g.weather.sunLight.shadow.mapSize.width : 0;

    // Frame stats
    const dts = this.frameDts.slice().sort((a, b) => a - b);
    const jss = this.jsTotals.slice().sort((a, b) => a - b);
    const avgDt = dts.length ? (dts.reduce((a, b) => a + b, 0) / dts.length) : 16.7;
    const p95Dt = dts.length ? dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.95))] : avgDt;
    const p99Dt = dts.length ? dts[Math.min(dts.length - 1, Math.floor(dts.length * 0.99))] : avgDt;
    const maxDt = dts.length ? dts[dts.length - 1] : avgDt;
    const avgJs = jss.length ? (jss.reduce((a, b) => a + b, 0) / jss.length) : 0;
    const p95Js = jss.length ? jss[Math.min(jss.length - 1, Math.floor(jss.length * 0.95))] : 0;
    const maxJs = jss.length ? jss[jss.length - 1] : 0;

    const avgFps = (1000 / Math.max(1, avgDt)).toFixed(1);
    const low5Fps = (1000 / Math.max(1, p95Dt)).toFixed(1);
    const low1Fps = (1000 / Math.max(1, p99Dt)).toFixed(1);
    const bottleneck = (avgJs >= avgDt * 0.55) ? "CPU / JS-BOUND" : "GPU / RASTER / VSYNC-BOUND";

    const lines = [];
    lines.push(`==============================================================================`);
    lines.push(`KRASNO-KAMENKA ${KK.VERSION || "v32.0.10"} — [F2] PERFORMANCE & TELEMETRY FLIGHT LOG`);
    lines.push(`==============================================================================`);
    lines.push(`Started:     ${this.startIso} | Duration: ${durSec.toFixed(1)}s | Frames: ${this.frames}`);
    lines.push(`GPU:         ${g._gpuRendererStr || "Unknown WebGL GPU"}`);
    lines.push(`Display:     ${g.canvas ? g.canvas.width : 0}x${g.canvas ? g.canvas.height : 0} (DPR ${g.renderer ? g.renderer.getPixelRatio().toFixed(2) : 1}) | Preset: ${(g.gfxPreset || "high").toUpperCase()}`);
    lines.push(`Render Cfg:  Shadows=${shadOn ? `ON (${shadSz}px, stride ${g._shadowStride || 1})` : "OFF"} | CHUNK_RADIUS=${KK.CHUNK_RADIUS} | camera.far=${g.camera ? g.camera.far : 0} | Shaders=${ri && ri.programs ? ri.programs.length : 0}`);
    lines.push(`Summary:     Avg FPS=${avgFps} | 5% Low=${low5Fps} | 1% Low=${low1Fps}`);
    lines.push(`Frame Time:  Avg=${avgDt.toFixed(2)}ms | P95=${p95Dt.toFixed(2)}ms | P99=${p99Dt.toFixed(2)}ms | Max=${maxDt.toFixed(2)}ms`);
    lines.push(`JS CPU Time: Avg=${avgJs.toFixed(2)}ms | P95=${p95Js.toFixed(2)}ms | Max=${maxJs.toFixed(2)}ms  ==> DIAGNOSIS: ${bottleneck}`);
    lines.push(``);

    lines.push(`--- 1. PER-SUBSYSTEM CPU TIMING BREAKDOWN (ms/frame) ---`);
    const stKeys = Object.keys(this.stageSums).sort((a, b) => (this.stageSums[b] / Math.max(1, this.stageCounts[b])) - (this.stageSums[a] / Math.max(1, this.stageCounts[a])));
    for (const k of stKeys) {
      const cnt = Math.max(1, this.stageCounts[k]);
      const avg = (this.stageSums[k] / cnt).toFixed(2).padStart(6);
      const mx  = (this.stageMax[k] || 0).toFixed(2).padStart(6);
      lines.push(`  ${k.padEnd(18)} avg=${avg}ms | max=${mx}ms (${cnt} samples)`);
    }
    lines.push(``);

    lines.push(`--- 2. AVERAGE DRAW-CALL / VISIBLE MESH SOURCES ---`);
    const dsArr = Array.from(this.drawSourceSums.entries())
      .map(([k, v]) => ({ k, avgM: v.m / Math.max(1, this.drawSourceSamples), maxM: v.maxM, avgS: v.s / Math.max(1, this.drawSourceSamples) }))
      .sort((a, b) => b.avgM - a.avgM);
    for (const d of dsArr) {
      lines.push(`  ${d.k.padEnd(20)} avg=${d.avgM.toFixed(0).padStart(4)} meshes (max ${String(d.maxM).padStart(4)}) | avgShd=${d.avgS.toFixed(1).padStart(4)}`);
    }
    lines.push(``);

    lines.push(`--- 3. WORST FRAME SPIKES (Top 10) ---`);
    const topSpikes = this.spikes.slice().sort((a, b) => b.dtMs - a.dtMs).slice(0, 10);
    if (topSpikes.length === 0) lines.push(`  (No spikes >= 36ms recorded!)`);
    for (const sp of topSpikes) {
      lines.push(`  [+${sp.t}s] dt=${sp.dtMs.toFixed(1)}ms js=${sp.jsMs.toFixed(1)}ms | hotspot=${sp.topSt}(${sp.topMs.toFixed(1)}ms) | draws=${sp.draws} | ${sp.mode} modal=${sp.modal}`);
    }
    lines.push(``);

    lines.push(`--- 4. NETWORK / RESOURCE REQUESTS DURING RECORDING ---`);
    try {
      const entries = performance.getEntriesByType("resource").slice(this._resStartIdx);
      if (entries.length === 0) {
        lines.push(`  (0 network requests fired during recording)`);
      } else {
        for (const r of entries.slice(0, 40)) {
          lines.push(`  ${r.initiatorType || "req"} ${r.duration.toFixed(1)}ms ${r.name}`);
        }
      }
    } catch (_) {
      lines.push(`  (Resource timing unavailable)`);
    }
    lines.push(``);

    lines.push(`--- 5. PLAYER ACTIONS, STATE CHANGES & CONSOLE EVENTS ---`);
    if (this.events.length === 0) lines.push(`  (None)`);
    for (const ev of this.events) lines.push(`  ${ev}`);
    lines.push(``);

    lines.push(`--- 6. 0.5-SECOND TIMELINE SNAPSHOTS ---`);
    for (const sn of this.snapshots) lines.push(`  ${sn}`);
    lines.push(`==============================================================================`);

    const text = lines.join("\n");
    const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    const fname = `krasno_perf_log_${(KK.VERSION || "v32.0.10").replace(/[^a-zA-Z0-9._-]/g, "")}_${ts}.log`;
    try {
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (_) {}
      }, 1500);
    } catch (err) {
      console.error("[KK PerfRecorder] Download failed:", err);
    }

    if (g.ui && g.ui.toast) {
      g.ui.toast(`✓ F2 REC SAVED (${durSec.toFixed(1)}s, Avg ${avgFps} FPS) → ${fname}`);
    }
  }

  _showBadge(show, elapsedSec) {
    let el = document.getElementById("kk-f2-rec-badge");
    if (!show) {
      if (el) el.style.display = "none";
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "kk-f2-rec-badge";
      el.style.cssText =
        "position:fixed;top:12px;right:14px;z-index:99999;pointer-events:none;" +
        "background:rgba(15,18,24,0.86);border:1px solid rgba(239,68,68,0.85);" +
        "color:#fecaca;font:700 12px/1.2 monospace;padding:6px 10px;border-radius:6px;" +
        "box-shadow:0 0 12px rgba(239,68,68,0.45);letter-spacing:0.4px;";
      document.body.appendChild(el);
    }
    const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const ss = String(Math.floor(elapsedSec % 60)).padStart(2, "0");
    el.textContent = `● REC ${mm}:${ss} [F2: Stop & Download Log]`;
    el.style.display = "block";
  }
};
