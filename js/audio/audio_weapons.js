// ============================================================================
// js/audio/audio_weapons.js — Firearms, Tank Cannons, Autoloaders, Rockets, Armor Impacts, APS & Police Sirens
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AudioEngine.prototype, {
  // Zero-GC randomized noise source (unique slice on every shot — eliminates robotic machine-gun comb filtering!)
  _spawnWeaponNoise(startTime, dur, useCrackle = false, rate = 1.0) {
    const buf = (useCrackle && this.crackleBuf) ? this.crackleBuf : this.noiseBuf;
    if (!buf) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    if (rate !== 1.0) src.playbackRate.value = rate;
    const maxOff = Math.max(0.01, (buf.duration || 1.5) - 0.05);
    src.start(startTime, Math.random() * maxOff, Math.max(0.02, dur));
    return src;
  },

  // Distance attenuation + shared pre-built air-absorption buses (ZERO per-shot BiquadFilterNode leaks!)
  _weaponDistanceOut(distMeters = 0, maxDist = 720, refDist = 42) {
    const rawD = Number(distMeters);
    const d = Number.isFinite(rawD) ? Math.max(0, rawD) : 0;
    if (d >= maxDist) return null;
    const baseOut = this.gunBus || this.weaponBus || this.master;
    const atten = (1.0 / (1.0 + Math.pow(d / refDist, 1.12))) * Math.max(0, 1.0 - Math.pow(d / maxDist, 3.0));
    if (!Number.isFinite(atten) || atten < 0.015) return null;
    const closeFrac = Math.max(0, 1.0 - d / (refDist * 1.4));
    const frac = Math.min(1.0, d / maxDist);
    let node = baseOut;
    if (d > 8) {
      if (frac > 0.65 && this.gunBusDistant) node = this.gunBusDistant;
      else if (frac > 0.30 && this.gunBusFar) node = this.gunBusFar;
      else if (this.gunBusMid) node = this.gunBusMid;
    }
    return { node, atten, closeFrac };
  },

  // Fixed-frequency inharmonic steel modal partials (authentic forged steel / breech / bolt / casing ring — no synth-tom pitch sweeps!)
  _playSteelPartials(dest, startTime, partials, baseVol = 0.2) {
    for (const [freq, amp, dur] of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * (0.985 + Math.random() * 0.03), startTime);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.0005, baseVol * amp), startTime);
      g.gain.exponentialRampToValueAtTime(0.0005, startTime + dur);
      osc.connect(g); g.connect(dest);
      if (this._disconnectOnEnd) this._disconnectOnEnd(osc, [g]);
      osc.start(startTime); osc.stop(startTime + dur + 0.015);
    }
  },

  // v22.5 LAYERED HEAVY MG & AUTOCANNON SYNTH (7.62mm / 12.7mm / 14.5mm / 23mm / 30mm / 40mm)
  // Distinct acoustic identity per caliber class with per-shot jitter & zero-GC randomized noise!
  playKPVTShot(caliberMm = 14.5, distMeters = 0) {
    if (!this.started || !this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const cal = Math.max(7.0, Math.min(45, Number.isFinite(Number(caliberMm)) ? Number(caliberMm) : 14.5));
    // Dispatch 40mm AutoKanone and 23mm Shilka to their dedicated voices if invoked via playKPVTShot
    if (cal >= 36) { this.play40mmAutoKanone(distMeters); return; }
    if (cal >= 21 && cal <= 26) { this.playShilka23mm(distMeters); return; }
    const isClose = (Number(distMeters) || 0) < 25;
    if (this._acquireCombatVoice && !this._acquireCombatVoice(isClose ? "kpvt_p" : "kpvt_d", isClose ? 20 : 42, 120, isClose)) return;

    const is30 = cal >= 26;
    const isLightCoax = cal < 10.5;
    const dOut = this._weaponDistanceOut(distMeters, is30 ? 900 : 680, is30 ? 55 : 38);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.12;
    const ampJit = 0.92 + Math.random() * 0.16;
    const scale = Math.pow(cal / 14.5, 0.44);
    const vol = Math.max(0.002, Math.min(1.05, (is30 ? 0.88 : (isLightCoax ? 0.56 : 0.74)) * scale) * dOut.atten * ampJit);

    // 1. Razor supersonic muzzle-brake crack (0-26ms — hits BEFORE the body for crisp transient snap!)
    const crackDur = is30 ? 0.042 : (isLightCoax ? 0.022 : 0.030);
    const crackSrc = this._spawnWeaponNoise(now, crackDur + 0.015, true, jit);
    if (crackSrc) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass";
      hp.frequency.value = (is30 ? 1750 : (isLightCoax ? 2900 : 2350)) * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 1.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + crackDur);
      crackSrc.connect(hp); hp.connect(g); g.connect(dOut.node);
      if (this._disconnectOnEnd) this._disconnectOnEnd(crackSrc, [hp, g]);
    }

    // 2. Saturated propellant muzzle bark (weaponSat on weaponBus provides analog grit with 0 per-shot WaveShaper alloc!)
    const barkDur = (is30 ? 0.175 : (isLightCoax ? 0.082 : 0.125)) * (0.94 + Math.random() * 0.12);
    const barkSrc = this._spawnWeaponNoise(now + 0.003, barkDur + 0.02, false, 0.92 + Math.random() * 0.16);
    if (barkSrc) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime((is30 ? 1420 : (isLightCoax ? 2250 : 1850)) * jit, now + 0.003);
      bp.frequency.exponentialRampToValueAtTime(is30 ? 220 : (isLightCoax ? 440 : 310), now + barkDur);
      bp.Q.value = is30 ? 0.78 : 0.68;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (is30 ? 0.96 : 0.84), now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, now + barkDur);
      barkSrc.connect(bp); bp.connect(g); g.connect(dOut.node);
      if (this._disconnectOnEnd) this._disconnectOnEnd(barkSrc, [bp, g]);
    }

    // 3. Tight pneumatic gas-cylinder / chest-punch body (delayed 5ms so crack pokes cleanly above!)
    const bodyDur = is30 ? 0.165 : (isLightCoax ? 0.068 : 0.105);
    const punch = this.ctx.createOscillator();
    punch.type = is30 ? "triangle" : "sine";
    punch.frequency.setValueAtTime((is30 ? 126 : (isLightCoax ? 182 : 154)) * jit, now + 0.005);
    punch.frequency.exponentialRampToValueAtTime(is30 ? 31 : (isLightCoax ? 56 : 42), now + bodyDur);
    const pLp = this.ctx.createBiquadFilter(); pLp.type = "lowpass"; pLp.frequency.value = is30 ? 380 : 460;
    const pG = this.ctx.createGain();
    pG.gain.setValueAtTime(vol * (is30 ? 0.94 : 0.72), now + 0.005);
    pG.gain.exponentialRampToValueAtTime(0.001, now + bodyDur + 0.01);
    punch.connect(pLp); pLp.connect(pG); pG.connect(dOut.node);
    punch.start(now + 0.005); punch.stop(now + bodyDur + 0.02);

    // 4. Close-range dry steel bolt-carrier / feed-tray clatter (routed to weaponDryBus — NO valley echo!)
    if (dOut.closeFrac > 0.15) {
      const dry = this.weaponDryBus || this.master;
      const mVol = vol * dOut.closeFrac * (is30 ? 0.42 : 0.34);
      const mechT = now + (is30 ? 0.018 : 0.013);
      const clackSrc = this._spawnWeaponNoise(mechT, 0.032, true, jit);
      if (clackSrc) {
        const mbp = this.ctx.createBiquadFilter(); mbp.type = "bandpass";
        mbp.frequency.value = (is30 ? 1950 : 2850) * jit; mbp.Q.value = 3.2;
        const mg = this.ctx.createGain();
        mg.gain.setValueAtTime(mVol, mechT);
        mg.gain.exponentialRampToValueAtTime(0.001, mechT + 0.026);
        clackSrc.connect(mbp); mbp.connect(mg); mg.connect(dry);
      }
      this._playSteelPartials(
        dry,
        mechT,
        is30
          ? [[680, 0.55, 0.055], [1290, 0.42, 0.038], [2180, 0.25, 0.024]]
          : [[1180, 0.48, 0.032], [2340, 0.34, 0.022]],
        mVol * 0.72
      );
    }
  },

  // v22.6 THUNDEROUS TANK CANNON BELLOW ("KRAK-BWOOOOOOM!" — 105mm / 125mm / 140mm ETC / 155mm!)
  // Band-compensated RMS balance: crisp muzzle edge -> MASSIVE sustained 70-420Hz cannon bellow -> tectonic sub -> steel breech ring -> rolling thunder!
  playTank125mmBlast(caliberMm = 125, distMeters = 0, isEtc = false) {
    if (!this.started || !this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const dOut = this._weaponDistanceOut(distMeters, 1350, 105);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const cal = Math.max(90, Math.min(160, caliberMm || 125));
    const cScale = Math.pow(cal / 125.0, 0.72);
    const jit = 0.96 + Math.random() * 0.08;
    const peak = Math.min(1.24, 1.04 * cScale) * dOut.atten;
    const gritCurve = this._weaponGritCurve || (this._makeWarmSaturation ? this._makeWarmSaturation(11) : null);

    // PHASE 1 (0–28ms): Crisp supersonic muzzle-edge snap (restrained so it NEVER sounds like a thin rifle crack!)
    const snapSrc = this._spawnWeaponNoise(now, 0.045, true, jit);
    if (snapSrc) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass";
      hp.frequency.value = (isEtc ? 2200 : 1550) / Math.sqrt(cScale) * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(peak * (isEtc ? 0.64 : 0.44), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
      snapSrc.connect(hp); hp.connect(g); g.connect(dOut.node);
    }

    // 140mm ETC signature: hyper-velocity electro-thermal plasma crack & discharge bite
    if (isEtc) {
      const etcSrc = this._spawnWeaponNoise(now, 0.11, true, 1.12 * jit);
      if (etcSrc) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(3400 * jit, now);
        bp.frequency.exponentialRampToValueAtTime(480, now + 0.095);
        bp.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(peak * 0.62, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
        etcSrc.connect(bp); bp.connect(g); g.connect(dOut.node);
      }
    }

    // PHASE 2 (4–380ms): MASSIVE LOW-MID PROPELLANT BELLOW (70-480Hz sustained fiery cannon roar — the heart of a tank gun!)
    const bellowDur = 1.45 * cScale;
    const bellowSrc = this._spawnWeaponNoise(now + 0.003, bellowDur + 0.06, false, 0.88 + Math.random() * 0.12);
    if (bellowSrc) {
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime((540 / Math.sqrt(cScale)) * jit, now + 0.003);
      lp.frequency.exponentialRampToValueAtTime(105, now + bellowDur);
      lp.Q.value = 1.35;
      // Makeup gain compensates lowpass RMS loss before warm asymmetric saturation
      const drive = this.ctx.createGain(); drive.gain.value = 4.6;
      const sh = this.ctx.createWaveShaper();
      if (gritCurve) sh.curve = gritCurve;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, now + 0.003);
      g.gain.linearRampToValueAtTime(peak * 1.18, now + 0.014);
      // Hold full chest-rattling bellow pressure for ~160ms before rolling off!
      g.gain.setValueAtTime(peak * 0.96, now + 0.14 * cScale);
      g.gain.exponentialRampToValueAtTime(0.001, now + bellowDur);
      bellowSrc.connect(lp); lp.connect(drive); drive.connect(sh); sh.connect(g); g.connect(dOut.node);
    }

    // Fierce mid-low muzzle-brake blast bark (680 -> 150Hz, fills the 200-700Hz chest punch!)
    const barkDur = 0.42 * cScale;
    const barkSrc = this._spawnWeaponNoise(now + 0.004, barkDur + 0.03, false, 0.94 + Math.random() * 0.12);
    if (barkSrc) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime((780 / Math.sqrt(cScale)) * jit, now + 0.004);
      bp.frequency.exponentialRampToValueAtTime(145 / Math.sqrt(cScale), now + barkDur);
      bp.Q.value = 0.72;
      const drive = this.ctx.createGain(); drive.gain.value = 2.6;
      const sh = this.ctx.createWaveShaper();
      if (gritCurve) sh.curve = gritCurve;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, now + 0.004);
      g.gain.linearRampToValueAtTime(peak * 0.92, now + 0.012);
      g.gain.setValueAtTime(peak * 0.70, now + 0.08 * cScale);
      g.gain.exponentialRampToValueAtTime(0.001, now + barkDur);
      barkSrc.connect(bp); bp.connect(drive); drive.connect(sh); sh.connect(g); g.connect(dOut.node);
    }

    // PHASE 3 (6–780ms): HOLLOW SMOOTHBORE CANNON TUBE RESONANCE + TECTONIC SUB-BASS SLAM!
    // Audible brassy low-end cannon tube boom (112 -> 42Hz sawtooth through resonant LP — audible on ALL speakers/headphones!)
    const tubeDur = 0.68 * cScale;
    const tubeOsc = this.ctx.createOscillator();
    tubeOsc.type = "sawtooth";
    tubeOsc.frequency.setValueAtTime((114 / Math.sqrt(cScale)) * jit, now + 0.006);
    tubeOsc.frequency.exponentialRampToValueAtTime(40 / Math.sqrt(cScale), now + tubeDur);
    const tubeLp = this.ctx.createBiquadFilter(); tubeLp.type = "lowpass";
    tubeLp.frequency.setValueAtTime(290, now + 0.006);
    tubeLp.frequency.exponentialRampToValueAtTime(95, now + tubeDur);
    tubeLp.Q.value = 1.65;
    const tubeSh = this.ctx.createWaveShaper();
    if (this._weaponGritCurve) tubeSh.curve = this._weaponGritCurve;
    const tubeG = this.ctx.createGain();
    tubeG.gain.setValueAtTime(0.001, now + 0.005);
    tubeG.gain.linearRampToValueAtTime(peak * 0.94, now + 0.018);
    tubeG.gain.setValueAtTime(peak * 0.74, now + 0.12 * cScale);
    tubeG.gain.exponentialRampToValueAtTime(0.001, now + tubeDur + 0.04);
    tubeOsc.connect(tubeLp); tubeLp.connect(tubeSh); tubeSh.connect(tubeG); tubeG.connect(dOut.node);
    tubeOsc.start(now + 0.005); tubeOsc.stop(now + tubeDur + 0.06);

    // Deep chest-crushing sub-bass overpressure wave (62 -> 24Hz sine, held strong for 110ms)
    const subDur = 0.95 * cScale;
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime((62 / Math.sqrt(cScale)) * jit, now + 0.010);
    sub.frequency.exponentialRampToValueAtTime(24, now + subDur);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(0.001, now + 0.008);
    subG.gain.linearRampToValueAtTime(peak * 1.12, now + 0.022);
    subG.gain.setValueAtTime(peak * 0.88, now + 0.12 * cScale);
    subG.gain.exponentialRampToValueAtTime(0.001, now + subDur + 0.05);
    sub.connect(subG); subG.connect(dOut.node);
    sub.start(now + 0.008); sub.stop(now + subDur + 0.08);

    // PHASE 4 (12–420ms): Fixed-frequency inharmonic forged-steel breech & gun-tube ring (up close, dry bus)
    if (dOut.closeFrac > 0.12) {
      const dry = this.weaponDryBus || this.master;
      const s = 1.0 / Math.pow(cScale, 0.55);
      this._playSteelPartials(
        dry,
        now + 0.012,
        isEtc
          ? [[440 * s, 0.44, 0.34], [748 * s, 0.30, 0.24], [1315 * s, 0.20, 0.16], [2280 * s, 0.12, 0.11]]
          : [[360 * s, 0.48, 0.32], [610 * s, 0.28, 0.22], [1020 * s, 0.15, 0.14]],
        peak * dOut.closeFrac * 0.32
      );
    }

    // PHASE 5 (55ms–2.35s): Rolling, undulating atmospheric artillery thunder tail (full noiseBuf w/ makeup gain!)
    const roarDur = 2.25 * cScale;
    const roarSrc = this._spawnWeaponNoise(now + 0.05, roarDur + 0.08, false, 0.78 + Math.random() * 0.14);
    if (roarSrc) {
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(640, now + 0.05);
      lp.frequency.exponentialRampToValueAtTime(82, now + roarDur);
      const drive = this.ctx.createGain(); drive.gain.value = 3.2;
      // Slow atmospheric thunder undulation (AM flutter at ~7.5Hz)
      const amGain = this.ctx.createGain(); amGain.gain.value = 0.78;
      const amLfo = this.ctx.createOscillator(); amLfo.type = "sine";
      amLfo.frequency.value = 6.5 + Math.random() * 3.0;
      const amDepth = this.ctx.createGain(); amDepth.gain.value = 0.22;
      amLfo.connect(amDepth); amDepth.connect(amGain.gain);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.001, now + 0.048);
      rg.gain.linearRampToValueAtTime(peak * 0.72, now + 0.14);
      rg.gain.exponentialRampToValueAtTime(0.001, now + roarDur);
      roarSrc.connect(lp); lp.connect(drive); drive.connect(amGain); amGain.connect(rg); rg.connect(dOut.node);
      amLfo.start(now + 0.048); amLfo.stop(now + roarDur + 0.04);
    }
  },

  // v22.6 HEAVY INDUSTRIAL T-72 AZ CAROUSEL AUTOLOADER (Time-scaled to exact reloadTotal!)
  playTankAutoloader(durSec = 6.3) {
    if (!this.started || !this.ctx || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const dry = this.weaponDryBus || this.master;
    const sc = Math.max(0.55, Math.min(2.2, (durSec || 6.3) / 6.3));

    // Heavy cast-steel mechanical impact (hull thud + metallic crunch + cold inharmonic iron ring — ZERO Tetris pitch sweeps!)
    const steelSlam = (offset, weight = 1.0, bright = 1.0) => {
      const st = t + offset * sc;
      // 1. Cast-iron hull thud (you FEEL the steel breech block in the turret!)
      const thud = this.ctx.createOscillator(); thud.type = "sine";
      thud.frequency.setValueAtTime(105 / Math.sqrt(weight), st);
      thud.frequency.exponentialRampToValueAtTime(28, st + 0.14 * weight);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.46 * weight, st);
      tg.gain.exponentialRampToValueAtTime(0.001, st + 0.16 * weight);
      thud.connect(tg); tg.connect(dry);
      thud.start(st); thud.stop(st + 0.18 * weight);

      // 2. Sharp steel-on-steel impact crunch
      const crunch = this._spawnWeaponNoise(st, 0.095 * weight, true, 0.92 + Math.random() * 0.16);
      if (crunch) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(1350 * bright, st);
        bp.frequency.exponentialRampToValueAtTime(380, st + 0.085 * weight);
        bp.Q.value = 1.45;
        const sh = this.ctx.createWaveShaper();
        if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.42 * weight, st);
        cg.gain.exponentialRampToValueAtTime(0.001, st + 0.09 * weight);
        crunch.connect(bp); bp.connect(sh); sh.connect(cg); cg.connect(dry);
      }

      // 3. Cold forged-steel modal clang (fixed inharmonic partials)
      const s = bright / Math.pow(weight, 0.35);
      this._playSteelPartials(
        dry,
        st,
        [[295 * s, 0.52, 0.16 * weight], [528 * s, 0.34, 0.11 * weight], [915 * s, 0.22, 0.075], [1640 * s, 0.12, 0.045]],
        0.26 * weight
      );
    };

    // Industrial hydraulic/gear-driven carousel & hoist grind (fluid hiss + gear-tooth ratchet + low dc-motor groan)
    const heavyDrive = (offset, dur, gearHz0, gearHz1, vol = 0.24) => {
      const st = t + offset;
      // 1. Gear-tooth & chain mechanical rattle (AM-pulsed metallic noise)
      const rattle = this._spawnWeaponNoise(st, dur + 0.04, true, 0.95);
      if (rattle) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(860, st);
        bp.frequency.linearRampToValueAtTime(1280, st + dur * 0.5);
        bp.frequency.linearRampToValueAtTime(720, st + dur);
        bp.Q.value = 1.8;
        const am = this.ctx.createGain(); am.gain.value = 0.58;
        const lfo = this.ctx.createOscillator(); lfo.type = "sawtooth";
        lfo.frequency.setValueAtTime(gearHz0, st);
        lfo.frequency.linearRampToValueAtTime(gearHz1, st + dur * 0.65);
        lfo.frequency.linearRampToValueAtTime(gearHz0 * 0.8, st + dur);
        const lfoD = this.ctx.createGain(); lfoD.gain.value = 0.42;
        lfo.connect(lfoD); lfoD.connect(am.gain);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol * 1.15, st + 0.08);
        g.gain.setValueAtTime(vol, st + dur - 0.10);
        g.gain.exponentialRampToValueAtTime(0.001, st + dur);
        rattle.connect(bp); bp.connect(am); am.connect(g); g.connect(dry);
        lfo.start(st); lfo.stop(st + dur + 0.03);
      }

      // 2. Pressurized hydraulic fluid whine/hiss
      const hyd = this._spawnWeaponNoise(st, dur + 0.04, false, 1.0);
      if (hyd) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(420, st);
        bp.frequency.linearRampToValueAtTime(640, st + dur * 0.7);
        bp.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol * 0.72, st + 0.10);
        g.gain.setValueAtTime(vol * 0.62, st + dur - 0.10);
        g.gain.exponentialRampToValueAtTime(0.001, st + dur);
        hyd.connect(bp); bp.connect(g); g.connect(dry);
      }

      // 3. Muffled heavy turret electric-motor groan buried under the gears (lowpassed, never an arcade synth!)
      const mot = this.ctx.createOscillator(); mot.type = "sawtooth";
      mot.frequency.setValueAtTime(68, st);
      mot.frequency.linearRampToValueAtTime(94, st + dur * 0.45);
      mot.frequency.linearRampToValueAtTime(76, st + dur);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 240; lp.Q.value = 1.6;
      const mg = this.ctx.createGain();
      mg.gain.setValueAtTime(0.001, st);
      mg.gain.linearRampToValueAtTime(vol * 0.58, st + 0.12);
      mg.gain.setValueAtTime(vol * 0.50, st + dur - 0.12);
      mg.gain.exponentialRampToValueAtTime(0.001, st + dur);
      mot.connect(lp); lp.connect(mg); mg.connect(dry);
      mot.start(st); mot.stop(st + dur + 0.03);
    };

    // Pressurized breech gas-evacuator / propellant fume vent hiss
    const gasHiss = (offset, dur, vol = 0.24) => {
      const st = t + offset;
      const n = this._spawnWeaponNoise(st, dur + 0.03, false, 1.0);
      if (!n) return;
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(2200, st);
      bp.frequency.exponentialRampToValueAtTime(680, st + dur);
      bp.Q.value = 1.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(vol, st + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, st + dur);
      n.connect(bp); bp.connect(g); g.connect(dry);
    };

    // Stage 1 (0.40s): Breech wedge drops open + fume extractor vents + spent steel stub baseplate ejects out rear hatch (*KRA-CLANG ... ting!*)
    gasHiss(0.36, 0.34, 0.22);
    steelSlam(0.42, 0.95, 0.95);
    steelSlam(0.76, 0.45, 1.55); // Hollow steel stub baseplate clatters out rear ejection port!

    // Stage 2 (1.20s - 2.60s): Rotary AZ Carousel grinds around under turret floor -> heavy cassette index lock!
    heavyDrive(1.20, 1.38, 16, 26, 0.26);
    steelSlam(2.58, 0.85, 0.85);

    // Stage 3 (2.82s - 4.08s): Hydraulic lifting arm hoists 2-piece 125mm cassette up behind breech -> tray locks!
    heavyDrive(2.82, 1.24, 22, 30, 0.22);
    steelSlam(4.06, 0.90, 1.05);

    // Stage 4 (4.34s - 5.48s): High-speed chain rammer drives projectile + propellant charge into chamber (*ZZZT-THUNK! ZZZT-THUNK!*)
    heavyDrive(4.34, 0.46, 28, 38, 0.24);
    steelSlam(4.80, 1.10, 0.78); // 125mm APFSDS/HE projectile seated!
    heavyDrive(5.02, 0.42, 26, 36, 0.24);
    steelSlam(5.44, 1.18, 0.72); // Propellant charge rammed home!

    // Stage 5 (5.92s): Colossal cast-steel breech wedge SLAMS shut + heavy Soviet mechanical ready-relay click!
    steelSlam(5.92, 1.35, 0.88);
    // Crisp electromechanical turret-ready relay clack (no Tetris sine beep!)
    const rT = t + 6.26 * sc;
    this._playSteelPartials(dry, rT, [[1480, 0.42, 0.025], [2950, 0.28, 0.018]], 0.22);
  },

  playSmokePop() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // 4 rapid 81mm Tucha mortar pops!
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.11;
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(165 + i * 12, st); osc.frequency.exponentialRampToValueAtTime(48, st + 0.18);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.20);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(st); osc.stop(st + 0.22);
    }
  },

  playThermalClick() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Crisp military FLIR / NVG optic power-on whine!
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(620, t); osc.frequency.exponentialRampToValueAtTime(2150, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
    osc.connect(g); g.connect(this.weaponDryBus || this.master); osc.start(t); osc.stop(t + 0.32);
  },

  // ICONIC SOVIET BM-21 "GRAD" / KATYUSHA SCREECHING 122mm ROCKET LAUNCH ("Stalin's Organ" Tearing Roar + Tube Ignition!)
  playKatyushaRocket() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const jit = (Math.random() - 0.5) * 0.14;
    const out = this.gunBus || this.weaponBus || this.master;

    // 1. Violent steel launch-tube ignition pressure THUMP!
    const thump = this.ctx.createOscillator(); thump.type = "sine";
    thump.frequency.setValueAtTime(112 * (1 + jit), t);
    thump.frequency.exponentialRampToValueAtTime(24, t + 0.24);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.85, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    thump.connect(tg); tg.connect(out); thump.start(t); thump.stop(t + 0.30);

    // 2. Massive tearing solid-fuel rocket exhaust roar (randomized offset prevents salvo phasing!)
    const roar = this._spawnWeaponNoise(t, 1.68, false, 1.0 + jit * 0.4);
    if (roar) {
      const rShaper = this.ctx.createWaveShaper();
      rShaper.curve = this._makeWarmSaturation ? this._makeWarmSaturation(10) : this._weaponGritCurve;
      const rBand = this.ctx.createBiquadFilter(); rBand.type = "bandpass"; rBand.Q.value = 0.72;
      rBand.frequency.setValueAtTime(420, t);
      rBand.frequency.exponentialRampToValueAtTime(1850 * (1 + jit), t + 0.16);
      rBand.frequency.exponentialRampToValueAtTime(340, t + 1.55);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.02, t);
      rg.gain.linearRampToValueAtTime(0.95, t + 0.045);
      rg.gain.setValueAtTime(0.82, t + 0.38);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 1.62);
      roar.connect(rBand); rBand.connect(rShaper); rShaper.connect(rg); rg.connect(out);
    }

    // 3. Signature eerie BM-21 / Katyusha metallic rail-shriek (organic dual-formant air scream, NOT a laser!)
    const scream = this._spawnWeaponNoise(t, 1.36, false, 1.0 + jit * 0.3);
    if (scream) {
      const sBP = this.ctx.createBiquadFilter(); sBP.type = "bandpass"; sBP.Q.value = 5.2;
      sBP.frequency.setValueAtTime(780 * (1 + jit), t);
      sBP.frequency.exponentialRampToValueAtTime(1380 * (1 + jit), t + 0.20);
      sBP.frequency.exponentialRampToValueAtTime(520, t + 1.25);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.01, t);
      sg.gain.linearRampToValueAtTime(0.62, t + 0.07);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 1.32);
      scream.connect(sBP); sBP.connect(sg); sg.connect(out);
    }

    // 4. Low supersonic air-rip body wave
    const lowAir = this._spawnWeaponNoise(t, 1.50, false, 0.96 + Math.random() * 0.08);
    if (lowAir) {
      const lLP = this.ctx.createBiquadFilter(); lLP.type = "lowpass"; lLP.frequency.value = 260;
      const lg = this.ctx.createGain();
      lg.gain.setValueAtTime(0.74, t); lg.gain.exponentialRampToValueAtTime(0.001, t + 1.45);
      lowAir.connect(lLP); lLP.connect(lg); lg.connect(out);
    }
  },

  // v22.7 DEVASTATING 122mm GRAD ARTILLERY DETONATION + ROLLING VALLEY THUNDER ECHO!
  playArtilleryExplosion(distFactor = 1.0) {
    if (!this.started || !this.ctx || this.muted) return;
    const df = Number.isFinite(Number(distFactor)) ? Number(distFactor) : 0.8;
    if (this._acquireCombatVoice && !this._acquireCombatVoice("arty_exp", 42, 360, df > 0.7)) return;
    const t = this.ctx.currentTime;
    const v = Math.max(0.14, Math.min(1.0, df));
    const out = this.gunBus || this.weaponBus || this.master;

    // Supersonic detonation whip-crack
    const cr = this._spawnWeaponNoise(t, 0.18, true, 0.94 + Math.random() * 0.12);
    if (cr) {
      const cf = this.ctx.createBiquadFilter(); cf.type = "highpass"; cf.frequency.value = 1100;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.85 * v, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      cr.connect(cf); cf.connect(cg); cg.connect(out);
      if (this._disconnectOnEnd) this._disconnectOnEnd(cr, [cf, cg]);
    }

    // Tectonic 122mm HE sub-bass shockwave
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(88, t); sub.frequency.exponentialRampToValueAtTime(15, t + 1.35);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.96 * v, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    sub.connect(sg); sg.connect(out);
    if (this._disconnectOnEnd) this._disconnectOnEnd(sub, [sg]);
    sub.start(t); sub.stop(t + 1.60);

    // Primary blast roar + delayed rolling mountain echo (randomized offsets prevent salvo phasing!)
    for (const [del, f0, f1, dur, vol] of [[0.0, 2200, 120, 1.95, 0.92 * v], [0.42, 620, 80, 2.25, 0.42 * v]]) {
      const st = t + del;
      const roar = this._spawnWeaponNoise(st, dur + 0.12, false, 0.92 + Math.random() * 0.14);
      if (roar) {
        const rf = this.ctx.createBiquadFilter(); rf.type = "lowpass";
        rf.frequency.setValueAtTime(f0, st); rf.frequency.exponentialRampToValueAtTime(f1, st + dur);
        const rg = this.ctx.createGain();
        rg.gain.setValueAtTime(0.01, st); rg.gain.linearRampToValueAtTime(vol, st + 0.03);
        rg.gain.exponentialRampToValueAtTime(0.001, st + dur + 0.08);
        roar.connect(rf); rf.connect(rg); rg.connect(out);
        if (this._disconnectOnEnd) this._disconnectOnEnd(roar, [rf, rg]);
      }
    }
  },

  // v22.5 QUAD-23mm SHILKA ZSU-23-4 AUTOCANNON (Staggered Dual-Barrel Ripping Bark + High-ROF Rotary Feed Chatter!)
  playShilka23mm(distMeters = 0) {
    if (!this.started || !this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const isClose = (Number(distMeters) || 0) < 25;
    if (this._acquireCombatVoice && !this._acquireCombatVoice(isClose ? "shilka_p" : "shilka_d", isClose ? 26 : 48, 130, isClose)) return;
    const dOut = this._weaponDistanceOut(distMeters, 880, 52);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const vol = Math.max(0.002, 0.78 * dOut.atten * (0.93 + Math.random() * 0.14));

    // Staggered quad-barrel pair (0ms + 17ms micro-offset) creates the unmistakable ZSU-23-4 ripping buzzsaw!
    const offsets = [0.0, 0.017 + Math.random() * 0.006];
    for (let b = 0; b < offsets.length; b++) {
      const st = now + offsets[b];
      const bScale = b === 0 ? 1.0 : 0.76;
      const jit = 0.94 + Math.random() * 0.12;

      // 1. Shrill supersonic 23mm muzzle crack
      const cr = this._spawnWeaponNoise(st, 0.036, true, jit);
      if (cr) {
        const hp = this.ctx.createBiquadFilter(); hp.type = "highpass";
        hp.frequency.value = 2150 * jit;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol * 0.96 * bScale, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.028);
        cr.connect(hp); hp.connect(g); g.connect(dOut.node);
        if (this._disconnectOnEnd) this._disconnectOnEnd(cr, [hp, g]);
      }

      // 2. Aggressive saturated 23mm muzzle-brake bark (weaponSat handles grit with 0 per-shot WaveShaper alloc!)
      const bk = this._spawnWeaponNoise(st + 0.002, 0.125, false, jit);
      if (bk) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(1920 * jit, st + 0.002);
        bp.frequency.exponentialRampToValueAtTime(340, st + 0.11);
        bp.Q.value = 0.88;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol * 0.82 * bScale, st + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.115);
        bk.connect(bp); bp.connect(g); g.connect(dOut.node);
        if (this._disconnectOnEnd) this._disconnectOnEnd(bk, [bp, g]);
      }

      // 3. Punchy pneumatic 23mm recoil thump
      const th = this.ctx.createOscillator(); th.type = "triangle";
      th.frequency.setValueAtTime(148 * jit, st + 0.004);
      th.frequency.exponentialRampToValueAtTime(42, st + 0.095);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(vol * 0.72 * bScale, st + 0.004);
      tg.gain.exponentialRampToValueAtTime(0.001, st + 0.105);
      th.connect(lp); lp.connect(tg); tg.connect(dOut.node);
      if (this._disconnectOnEnd) this._disconnectOnEnd(th, [lp, tg]);
      th.start(st + 0.004); th.stop(st + 0.115);
    }

    // 4. Dry high-speed rotary feeder / steel link clatter (up close)
    if (dOut.closeFrac > 0.15) {
      const dry = this.weaponDryBus || this.master;
      this._playSteelPartials(
        dry,
        now + 0.014,
        [[1460, 0.45, 0.028], [2680, 0.36, 0.020], [3850, 0.20, 0.015]],
        vol * dOut.closeFrac * 0.36
      );
    }
  },

  // v22.5 140mm SCHRECKENSFURST ETC CANNON (Electro-Thermal-Chemical Hyper-Velocity Crack + Tectonic Blast!)
  play140mmEtcBlast(distMeters = 0) {
    this.playTank125mmBlast(144, distMeters, true);
  },

  // v22.6 140mm SCHRECKENSFURST HYDRAULIC BUSTLE AUTOLOADER (Pneumatic Blowdown, High-Pressure Servo Rail, Colossal Wedge Slam & ETC Capacitor Whine!)
  playLinearAutoloader() {
    if (!this.started || !this.ctx || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const dry = this.weaponDryBus || this.master;

    const heavySlam = (off, weight = 1.0, bright = 1.0) => {
      const st = t + off;
      const thud = this.ctx.createOscillator(); thud.type = "sine";
      thud.frequency.setValueAtTime(98 / Math.sqrt(weight), st);
      thud.frequency.exponentialRampToValueAtTime(24, st + 0.17 * weight);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.50 * weight, st);
      tg.gain.exponentialRampToValueAtTime(0.001, st + 0.19 * weight);
      thud.connect(tg); tg.connect(dry);
      thud.start(st); thud.stop(st + 0.21 * weight);

      const crunch = this._spawnWeaponNoise(st, 0.10 * weight, true, 0.94 + Math.random() * 0.12);
      if (crunch) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(1480 * bright, st);
        bp.frequency.exponentialRampToValueAtTime(340, st + 0.095 * weight);
        bp.Q.value = 1.5;
        const sh = this.ctx.createWaveShaper();
        if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.45 * weight, st);
        cg.gain.exponentialRampToValueAtTime(0.001, st + 0.098 * weight);
        crunch.connect(bp); bp.connect(sh); sh.connect(cg); cg.connect(dry);
      }

      const s = bright / Math.pow(weight, 0.35);
      this._playSteelPartials(
        dry,
        st,
        [[265 * s, 0.54, 0.19 * weight], [482 * s, 0.36, 0.13 * weight], [870 * s, 0.24, 0.08], [1580 * s, 0.14, 0.05]],
        0.28 * weight
      );
    };

    const hydraulicRail = (off, dur, f0, f1, vol = 0.25) => {
      const st = t + off;
      // Pressurized hydraulic oil rush + linear ball-screw whine
      const hiss = this._spawnWeaponNoise(st, dur + 0.04, false, 1.0);
      if (hiss) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(f0 * 2.2, st);
        bp.frequency.linearRampToValueAtTime(f1 * 2.2, st + dur * 0.75);
        bp.Q.value = 2.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol * 0.95, st + 0.07);
        g.gain.setValueAtTime(vol * 0.85, st + dur - 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, st + dur);
        hiss.connect(bp); bp.connect(g); g.connect(dry);
      }
      // Mechanical rail teeth chatter
      const rail = this._spawnWeaponNoise(st, dur + 0.04, true, 1.05);
      if (rail) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.value = 1150; bp.Q.value = 2.2;
        const am = this.ctx.createGain(); am.gain.value = 0.60;
        const lfo = this.ctx.createOscillator(); lfo.type = "sawtooth";
        lfo.frequency.setValueAtTime(24, st);
        lfo.frequency.linearRampToValueAtTime(42, st + dur * 0.65);
        const ld = this.ctx.createGain(); ld.gain.value = 0.40;
        lfo.connect(ld); ld.connect(am.gain);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(vol * 0.85, st + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, st + dur);
        rail.connect(bp); bp.connect(am); am.connect(g); g.connect(dry);
        lfo.start(st); lfo.stop(st + dur + 0.03);
      }
      // Subtle low servo torque hum
      const srv = this.ctx.createOscillator(); srv.type = "sawtooth";
      srv.frequency.setValueAtTime(f0 * 0.45, st);
      srv.frequency.linearRampToValueAtTime(f1 * 0.45, st + dur);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, st);
      sg.gain.linearRampToValueAtTime(vol * 0.42, st + 0.08);
      sg.gain.exponentialRampToValueAtTime(0.001, st + dur);
      srv.connect(lp); lp.connect(sg); sg.connect(dry);
      srv.start(st); srv.stop(st + dur + 0.03);
    };

    // 1. High-pressure pneumatic breech blowdown hiss + heavy 140mm stub ejection clang!
    const hiss = this._spawnWeaponNoise(t + 0.20, 0.42, false, 1.0);
    if (hiss) {
      const hf = this.ctx.createBiquadFilter(); hf.type = "bandpass";
      hf.frequency.setValueAtTime(2600, t + 0.20);
      hf.frequency.exponentialRampToValueAtTime(780, t + 0.58);
      hf.Q.value = 1.4;
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(0.001, t + 0.20);
      hg.gain.linearRampToValueAtTime(0.32, t + 0.23);
      hg.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
      hiss.connect(hf); hf.connect(hg); hg.connect(dry);
    }
    heavySlam(0.30, 1.05, 1.05);

    // 2. Bustle ready-rack linear magazine index rail + cassette lock
    hydraulicRail(0.82, 1.16, 180, 290, 0.24);
    heavySlam(1.98, 0.92, 0.95);

    // 3. High-pressure hydraulic linear rammer drives 140mm monolithic round into chamber!
    hydraulicRail(2.22, 1.32, 230, 390, 0.28);

    // 4. Colossal forged-steel vertical sliding wedge breech SLAM-LOCK!
    heavySlam(3.58, 1.45, 0.82);

    // 5. ETC high-voltage pulse-forming capacitor bank charge whine (restrained eerie industrial hum + contactor clack — NO Tetris beep!)
    const cap = this.ctx.createOscillator(); cap.type = "sine";
    cap.frequency.setValueAtTime(340, t + 3.96);
    cap.frequency.exponentialRampToValueAtTime(1680, t + 4.48);
    const capG = this.ctx.createGain();
    capG.gain.setValueAtTime(0.001, t + 3.96);
    capG.gain.linearRampToValueAtTime(0.065, t + 4.38);
    capG.gain.exponentialRampToValueAtTime(0.001, t + 4.52);
    cap.connect(capG); capG.connect(dry);
    cap.start(t + 3.96); cap.stop(t + 4.55);
    // Heavy high-voltage HV contactor relay snap!
    this._playSteelPartials(dry, t + 4.50, [[1320, 0.45, 0.028], [2640, 0.32, 0.018]], 0.26);
  },

  // v22.6 HEAVY 40mm BOFORS/RHEINMETALL AUTOKANONE (Snappy Muzzle Transient + Hollow "THOOM-CLANG!" + Breech Slam!)
  play40mmAutoKanone(distMeters = 0) {
    if (!this.started || !this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const dOut = this._weaponDistanceOut(distMeters, 1050, 68);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.12;
    const vol = 1.12 * dOut.atten * (0.94 + Math.random() * 0.12);
    const gritCurve = this._weaponGritCurve || (this._makeWarmSaturation ? this._makeWarmSaturation(12) : null);

    // 0. Instant 0-75ms low-mid shock thump + aggressive brassy muzzle transient
    const atkOsc = this.ctx.createOscillator(); atkOsc.type = "sawtooth";
    atkOsc.frequency.setValueAtTime(155 * jit, now);
    atkOsc.frequency.exponentialRampToValueAtTime(36, now + 0.075);
    const atkLp = this.ctx.createBiquadFilter(); atkLp.type = "lowpass"; atkLp.frequency.value = 460; atkLp.Q.value = 1.5;
    const atkG = this.ctx.createGain();
    atkG.gain.setValueAtTime(0.001, now);
    atkG.gain.linearRampToValueAtTime(vol * 0.98, now + 0.002);
    atkG.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    atkOsc.connect(atkLp); atkLp.connect(atkG); atkG.connect(dOut.node);
    atkOsc.start(now); atkOsc.stop(now + 0.095);

    // 1. Sharp supersonic 40mm muzzle crack + heavy baffle pop
    const cr = this._spawnWeaponNoise(now, 0.052, true, jit);
    if (cr) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass";
      hp.frequency.value = 1650 * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(vol * 0.85, now + 0.0015);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      cr.connect(hp); hp.connect(g); g.connect(dOut.node);
    }

    const pop = this._spawnWeaponNoise(now, 0.095, true, 0.94 + Math.random() * 0.10);
    if (pop) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(960 * jit, now);
      bp.frequency.exponentialRampToValueAtTime(240, now + 0.085);
      bp.Q.value = 0.95;
      const pDrive = this.ctx.createGain(); pDrive.gain.value = 2.4;
      const pSh = this.ctx.createWaveShaper();
      if (gritCurve) pSh.curve = gritCurve;
      const pg = this.ctx.createGain();
      pg.gain.setValueAtTime(0.001, now);
      pg.gain.linearRampToValueAtTime(vol * 0.92, now + 0.0025);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.092);
      pop.connect(bp); bp.connect(pDrive); pDrive.connect(pSh); pSh.connect(pg); pg.connect(dOut.node);
    }

    // 2. Deep hollow 40mm barrel-tube bellow (saturated propellant roar)
    const bk = this._spawnWeaponNoise(now + 0.002, 0.36, false, jit);
    if (bk) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(740 * jit, now + 0.002);
      bp.frequency.exponentialRampToValueAtTime(135, now + 0.32);
      bp.Q.value = 0.82;
      const drive = this.ctx.createGain(); drive.gain.value = 3.4;
      const sh = this.ctx.createWaveShaper();
      if (gritCurve) sh.curve = gritCurve;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 1.08, now + 0.002);
      g.gain.setValueAtTime(vol * 0.86, now + 0.075);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      bk.connect(bp); bp.connect(drive); drive.connect(sh); sh.connect(g); g.connect(dOut.node);
    }

    // 3. Heavy chest-punching 40mm "THOOM!" low-end
    const sub = this.ctx.createOscillator(); sub.type = "sawtooth";
    sub.frequency.setValueAtTime(116 * jit, now + 0.003);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.30);
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 270; lp.Q.value = 1.5;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now + 0.002);
    sg.gain.linearRampToValueAtTime(vol * 1.08, now + 0.010);
    sg.gain.setValueAtTime(vol * 0.84, now + 0.075);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    sub.connect(lp); lp.connect(sg); sg.connect(dOut.node);
    sub.start(now + 0.002); sub.stop(now + 0.34);

    // 4. Heavy forged-iron breech slam + 40mm shell ring (dry bus)
    if (dOut.closeFrac > 0.14) {
      const dry = this.weaponDryBus || this.master;
      const mT = now + 0.022;
      const slam = this._spawnWeaponNoise(mT, 0.048, true, jit);
      if (slam) {
        const mbp = this.ctx.createBiquadFilter(); mbp.type = "bandpass";
        mbp.frequency.value = 1380 * jit; mbp.Q.value = 2.5;
        const mg = this.ctx.createGain();
        mg.gain.setValueAtTime(vol * dOut.closeFrac * 0.48, mT);
        mg.gain.exponentialRampToValueAtTime(0.001, mT + 0.044);
        slam.connect(mbp); mbp.connect(mg); mg.connect(dry);
      }
      this._playSteelPartials(
        dry,
        mT,
        [[490, 0.56, 0.15], [880, 0.38, 0.10], [1680, 0.24, 0.07]],
        vol * dOut.closeFrac * 0.42
      );
    }
  },

  playArmorClang(caliberMm = 125, isRicochet = false) {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const cal = Math.max(12, Math.min(155, caliberMm || 125));
    const scale = Math.pow(cal / 75.0, 0.45);
    const vol = Math.min(1.25, 0.48 * scale);

    // Metallic bell/plate resonance harmonics (lower & heavier for bigger calibers!)
    const baseHz = Math.max(260, 1150 - cal * 5.2);
    for (const mult of [1.0, 1.47, 2.13]) {
      const osc = this.ctx.createOscillator();
      osc.type = isRicochet ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(baseHz * mult, now);
      osc.frequency.exponentialRampToValueAtTime(baseHz * mult * (isRicochet ? 0.55 : 0.88), now + (isRicochet ? 0.42 : 0.34) * scale);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (mult === 1.0 ? 0.72 : 0.34), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (isRicochet ? 0.44 : 0.36) * scale);
      osc.connect(g); g.connect(this.weaponBus || this.master);
      osc.start(now); osc.stop(now + 0.46 * scale);
    }
    // Sharp steel impact crunch (zero-GC pooled noise)
    const nSrc = this._spawnWeaponNoise(now, 0.14 * scale, false, 1.0);
    if (nSrc) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = baseHz * 1.8; hp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(vol * 0.85, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.13 * scale);
      nSrc.connect(hp); hp.connect(ng); ng.connect(this.weaponBus || this.master);
    }
  },

  // v17.9 LASER WARNING RECEIVER (LWR) SHRILL BEEP!
  playLwrBeep() {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const dst = this.weaponDryBus || this.mechBus || this.weaponBus || this.master;
    for (let k = 0; k < 2; k++) {
      const osc = this.ctx.createOscillator(); osc.type = "square";
      osc.frequency.setValueAtTime(2480, now + k * 0.11);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, now + k * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + k * 0.11 + 0.075);
      osc.connect(g); g.connect(dst);
      osc.start(now + k * 0.11); osc.stop(now + k * 0.11 + 0.08);
    }
  },

  // v22.7 2-SECOND CONCUSSION EAR-RINGING (NO SCREEN FLASH — 100% EPILEPSY-SAFE!)
  playConcussionMuffle() {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    this._concussionUntil = now + 2.05;
    // Real 2-second muffled-hearing lowpass sweep on masterLP (protected via _concussionUntil!)
    if (this.masterLP) {
      const targetHz = this.inCockpitAudio ? 760 : 3200;
      this.masterLP.frequency.cancelScheduledValues(now);
      this.masterLP.frequency.setValueAtTime(targetHz, now);
      this.masterLP.frequency.exponentialRampToValueAtTime(380, now + 0.08);
      this.masterLP.frequency.exponentialRampToValueAtTime(targetHz, now + 2.05);
    }
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(3850, now);
    osc.frequency.exponentialRampToValueAtTime(3420, now + 2.0);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.12, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    osc.connect(g); g.connect(this.weaponDryBus || this.compressor || this.master);
    osc.start(now); osc.stop(now + 2.05);
  },

  // v17.9 SUBTLE TURRET TRAVERSE HYDRAULIC/ELECTRIC WHINE (GRINDS IF RING DAMAGED!)
  playTurretWhineTick(damaged = false) {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = damaged ? "sawtooth" : "sine";
    osc.frequency.setValueAtTime(damaged ? 195 : 420, now);
    osc.frequency.linearRampToValueAtTime(damaged ? 155 : 460, now + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(damaged ? 0.065 : 0.028, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.10);
    osc.connect(g); g.connect(this.weaponBus || this.master);
    osc.start(now); osc.stop(now + 0.11);
  },

  // v17.9 BLOW-OUT PANEL / AMMO COOK-OFF VERTICAL FLAME JET ROAR (3.5s)
  playCookoffJet() {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this._spawnWeaponNoise(now, 3.2, false, 1.0);
    if (!src) return;
    const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 620; bp.Q.value = 0.65;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.68, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.15);
    src.connect(bp); bp.connect(g); g.connect(this.gunBus || this.weaponBus || this.master);
  },

  // v17.8.4 INCOMING ARTILLERY / TANK SHELL DOPPLER WHISTLE!
  playShellWhistle(caliberMm = 125) {
    if (!this.started || !this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const cal = Math.max(75, Math.min(460, caliberMm || 125));
    const dur = Math.min(0.95, 0.48 + (cal / 460) * 0.38);
    const startHz = Math.max(900, 1950 - cal * 2.2);
    const endHz = Math.max(240, startHz * 0.28);
    const out = this.weaponBus || this.master;

    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(out);
    osc.start(now); osc.stop(now + dur + 0.02);

    const nSrc = this._spawnWeaponNoise(now, dur, false, 1.0);
    if (nSrc) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(startHz * 1.1, now);
      bp.frequency.exponentialRampToValueAtTime(endHz * 1.1, now + dur);
      bp.Q.value = 4.5;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.22, now + dur * 0.75);
      ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
      nSrc.connect(bp); bp.connect(ng); ng.connect(out);
    }
  },

  playApsIntercept() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const out = this.gunBus || this.weaponBus || this.master;

    const o = this.ctx.createOscillator(); o.type = "square";
    o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.15);

    // Crisp airburst counter-charge snap
    const snap = this._spawnWeaponNoise(t, 0.18, true, 0.94 + Math.random() * 0.12);
    if (snap) {
      const sf = this.ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 1850; sf.Q.value = 1.4;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.38, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      snap.connect(sf); sf.connect(sg); sg.connect(out);
    }
  },

  playArmorRicochet(intensity = 0.8) {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const s = Math.max(0.2, Math.min(1.0, Number(intensity) || 0.8));
    const out = this.gunBus || this.weaponBus || this.master;

    // 1. High-velocity metallic PING! transient (bell-like armor plate ring)
    const baseF = 2450 + Math.random() * 520;
    const ping1 = this.ctx.createOscillator(); ping1.type = "sine";
    ping1.frequency.setValueAtTime(baseF, t);
    ping1.frequency.exponentialRampToValueAtTime(baseF * 0.78, t + 0.24);
    const ping2 = this.ctx.createOscillator(); ping2.type = "triangle";
    ping2.frequency.setValueAtTime(baseF * 1.54, t);
    ping2.frequency.exponentialRampToValueAtTime(baseF * 1.18, t + 0.18);
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.001, t);
    pg.gain.linearRampToValueAtTime(0.34 * s, t + 0.006);
    pg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    ping1.connect(pg); ping2.connect(pg); pg.connect(out);
    ping1.start(t); ping2.start(t); ping1.stop(t + 0.30); ping2.stop(t + 0.30);

    // 2. Descending Doppler spinning-shell whine ("pcheeeew!")
    const whine = this.ctx.createOscillator(); whine.type = "sawtooth";
    whine.frequency.setValueAtTime(2200 + Math.random() * 380, t + 0.012);
    whine.frequency.exponentialRampToValueAtTime(360 + Math.random() * 90, t + 0.46);
    const lfo = this.ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 32 + Math.random() * 14;
    const lfoG = this.ctx.createGain(); lfoG.gain.value = 75;
    lfo.connect(lfoG); lfoG.connect(whine.frequency);

    const wf = this.ctx.createBiquadFilter(); wf.type = "bandpass";
    wf.frequency.setValueAtTime(2100, t + 0.012);
    wf.frequency.exponentialRampToValueAtTime(480, t + 0.46);
    wf.Q.value = 4.2;
    const wg = this.ctx.createGain();
    wg.gain.setValueAtTime(0.001, t + 0.01);
    wg.gain.linearRampToValueAtTime(0.28 * s, t + 0.045);
    wg.gain.exponentialRampToValueAtTime(0.001, t + 0.50);
    whine.connect(wf); wf.connect(wg); wg.connect(out);
    whine.start(t + 0.01); lfo.start(t + 0.01);
    whine.stop(t + 0.52); lfo.stop(t + 0.52);

    // 3. Sharp spark graze snap
    const sp = this._spawnWeaponNoise(t, 0.10, true, 0.94 + Math.random() * 0.12);
    if (sp) {
      const spf = this.ctx.createBiquadFilter(); spf.type = "highpass"; spf.frequency.value = 3100;
      const spg = this.ctx.createGain();
      spg.gain.setValueAtTime(0.26 * s, t); spg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      sp.connect(spf); spf.connect(spg); spg.connect(out);
    }
  },

  playEraDetonation() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const out = this.gunBus || this.weaponBus || this.master;

    // 1. Sharp snappy reactive explosive CRACK!
    const crack = this._spawnWeaponNoise(t, 0.30, true, 0.94 + Math.random() * 0.12);
    if (crack) {
      const cf = this.ctx.createBiquadFilter(); cf.type = "bandpass";
      cf.frequency.setValueAtTime(2100, t); cf.frequency.exponentialRampToValueAtTime(290, t + 0.25);
      cf.Q.value = 0.9;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.01, t);
      cg.gain.linearRampToValueAtTime(0.76, t + 0.005);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      crack.connect(cf); cf.connect(cg); cg.connect(out);
    }

    // 2. Concussive punchy low-mid blast thump
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(195, t); sub.frequency.exponentialRampToValueAtTime(36, t + 0.24);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.62, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    sub.connect(sg); sg.connect(out); sub.start(t); sub.stop(t + 0.28);

    // 3. Flyer-plate heavy metallic CLANG!
    for (const [f0, f1, amp] of [[760, 690, 0.26], [1215, 1120, 0.18]]) {
      const m = this.ctx.createOscillator(); m.type = "triangle";
      m.frequency.setValueAtTime(f0, t + 0.008); m.frequency.exponentialRampToValueAtTime(f1, t + 0.36);
      const mf = this.ctx.createBiquadFilter(); mf.type = "bandpass"; mf.frequency.value = f0; mf.Q.value = 3.2;
      const mg = this.ctx.createGain();
      mg.gain.setValueAtTime(0.001, t + 0.006);
      mg.gain.linearRampToValueAtTime(amp, t + 0.018);
      mg.gain.exponentialRampToValueAtTime(0.001, t + 0.40);
      m.connect(mf); mf.connect(mg); mg.connect(out);
      m.start(t + 0.006); m.stop(t + 0.42);
    }
  },

  playGunMechClick(stage = "bolt_open") {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const cfg = {
      bolt_open:  { f0: 2100, f1: 920,  dur: 0.065, vol: 0.16, noise: 0.05 },
      bolt_back:  { f0: 1450, f1: 680,  dur: 0.085, vol: 0.14, noise: 0.07 },
      clip_in:    { f0: 2650, f1: 1480, dur: 0.055, vol: 0.18, noise: 0.04 },
      round_push: { f0: 1850, f1: 1120, dur: 0.048, vol: 0.12, noise: 0.03 },
      mag_out:    { f0: 980,  f1: 420,  dur: 0.080, vol: 0.17, noise: 0.05 },
      mag_in:     { f0: 1320, f1: 620,  dur: 0.095, vol: 0.22, noise: 0.06 },
      bolt_lock:  { f0: 1680, f1: 540,  dur: 0.095, vol: 0.24, noise: 0.08 }
    }[stage] || { f0: 1600, f1: 720, dur: 0.07, vol: 0.16, noise: 0.05 };
    const dry = this.weaponDryBus || this.master;

    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(cfg.f0, t);
    osc.frequency.exponentialRampToValueAtTime(cfg.f1, t + cfg.dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(cfg.vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + cfg.dur);
    osc.connect(g); g.connect(dry);
    osc.start(t); osc.stop(t + cfg.dur + 0.01);

    const src = this._spawnWeaponNoise(t, cfg.noise + 0.01, false, 1.0);
    if (src) {
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = cfg.f0 * 1.15; flt.Q.value = 3.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(cfg.vol * 0.7, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + cfg.noise);
      src.connect(flt); flt.connect(ng); ng.connect(dry);
    }
  },

  // v20.0 AUTHENTIC SOVIET MILITSIYA / GAI DUAL-TONE HI-LO & YELP SIREN (w/ Doppler & Megaphone Horn Resonance!)
  playMilitiaSirenPulse(intensity = 0.5, doppler = 1.0, yelpMode = false) {
    if (!this.started || !this.ctx || this.muted || intensity <= 0.04) return;
    const t = this.ctx.currentTime;
    const dShift = Math.max(0.86, Math.min(1.16, Number(doppler) || 1.0));
    const vol = Math.min(0.16, 0.14 * intensity);
    const dur = yelpMode ? 0.52 : 0.72;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = "triangle";
    osc2.type = "sawtooth";

    if (yelpMode) {
      // Rapid Soviet SGU-60 urgent wail/yelp sweep!
      osc1.frequency.setValueAtTime(580 * dShift, t);
      osc1.frequency.exponentialRampToValueAtTime(1240 * dShift, t + 0.17);
      osc1.frequency.exponentialRampToValueAtTime(590 * dShift, t + 0.34);
      osc1.frequency.exponentialRampToValueAtTime(1210 * dShift, t + 0.50);
      osc2.frequency.setValueAtTime(1160 * dShift, t);
      osc2.frequency.exponentialRampToValueAtTime(2480 * dShift, t + 0.17);
      osc2.frequency.exponentialRampToValueAtTime(1180 * dShift, t + 0.34);
      osc2.frequency.exponentialRampToValueAtTime(2420 * dShift, t + 0.50);
    } else {
      // Classic Soviet Militsiya Dual-Tone Hi-Lo ("WEE-OOO" 660Hz <-> 880Hz horn resonance!)
      const fHi = 880 * dShift, fLo = 659.25 * dShift;
      osc1.frequency.setValueAtTime(fHi, t);
      osc1.frequency.setValueAtTime(fLo, t + 0.36);
      osc2.frequency.setValueAtTime(fHi * 2.0, t);
      osc2.frequency.setValueAtTime(fLo * 2.0, t + 0.36);
    }

    // Megaphone horn bandpass + distance lowpass so sirens sound crisp & outdoor-realistic!
    const hornFlt = this.ctx.createBiquadFilter();
    hornFlt.type = "bandpass";
    hornFlt.frequency.value = 1150;
    hornFlt.Q.value = 1.65;
    const distFlt = this.ctx.createBiquadFilter();
    distFlt.type = "lowpass";
    distFlt.frequency.value = 1100 + intensity * 2400;

    const g1 = this.ctx.createGain(); g1.gain.value = 0.72;
    const g2 = this.ctx.createGain(); g2.gain.value = 0.24;
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(vol, t + 0.035);
    env.gain.setValueAtTime(vol * 0.92, t + dur - 0.06);
    env.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc1.connect(g1); g1.connect(hornFlt);
    osc2.connect(g2); g2.connect(hornFlt);
    hornFlt.connect(distFlt); distFlt.connect(env); env.connect(this.master);
    osc1.start(t); osc2.start(t);
    osc1.stop(t + dur + 0.02); osc2.stop(t + dur + 0.02);
  },

  // v22.5 WEAPON-PROFILED BALLISTIC GUNFIRE (Makarov, AK-74M, SS2, Mosin, SVD, TOZ-34, PKM & Heavy MGs!)
  // Zero-GC randomized noise offsets + per-shot jitter + distance air-absorption + dry mechanical action!
  playRealisticGunshot(calMm = 7.62, distMeters = 0, weaponId = null) {
    if (!this.started || !this.ctx || this.muted || !this.noiseBuf) return;
    const cal = Number(calMm) || 7.62;
    // Resolve exact weapon archetype (fixes legacy bug where 5.45/5.56/7.62 <= 9.5 all fell into pistol!)
    let kind = weaponId || null;
    if (!kind) {
      if (cal >= 16.0) kind = "toz34";
      else if (cal >= 12.0) kind = "heavy";
      else if (cal >= 8.5 && cal <= 10.5) kind = "makarov";
      else if (cal < 6.2) kind = "ak74";
      else kind = "mosin";
    }
    if (kind === "heavy") {
      this.playKPVTShot(cal, distMeters);
      return;
    }

    const profiles = {
      makarov: {
        maxDist: 380, refDist: 26, vol: 0.62,
        whipHz: 3400, whipDur: 0.022, whipGain: 0.88,
        barkF0: 2650, barkF1: 540, barkQ: 0.85, barkDur: 0.075, barkGain: 0.72,
        bodyF0: 205, bodyF1: 66, bodyDur: 0.068, bodyGain: 0.56,
        mechDelay: 0.012, mechHz: 3200, mechGain: 0.30,
        partials: [[2650, 0.45, 0.024], [4100, 0.28, 0.016]]
      },
      ak74: {
        maxDist: 560, refDist: 34, vol: 0.78,
        whipHz: 2550, whipDur: 0.028, whipGain: 1.04,
        barkF0: 2150, barkF1: 390, barkQ: 0.78, barkDur: 0.115, barkGain: 0.86,
        bodyF0: 168, bodyF1: 48, bodyDur: 0.092, bodyGain: 0.72,
        mechDelay: 0.016, mechHz: 2450, mechGain: 0.36,
        partials: [[1680, 0.48, 0.032], [2980, 0.34, 0.022]]
      },
      ss2_pindad: {
        maxDist: 580, refDist: 36, vol: 0.76,
        whipHz: 2950, whipDur: 0.026, whipGain: 1.08,
        barkF0: 2480, barkF1: 460, barkQ: 0.84, barkDur: 0.105, barkGain: 0.82,
        bodyF0: 176, bodyF1: 52, bodyDur: 0.084, bodyGain: 0.66,
        mechDelay: 0.015, mechHz: 2850, mechGain: 0.32,
        partials: [[2050, 0.44, 0.028], [3420, 0.30, 0.020]]
      },
      mosin: {
        maxDist: 720, refDist: 44, vol: 0.92,
        whipHz: 2150, whipDur: 0.038, whipGain: 1.15,
        barkF0: 1680, barkF1: 270, barkQ: 0.68, barkDur: 0.185, barkGain: 0.96,
        bodyF0: 142, bodyF1: 36, bodyDur: 0.165, bodyGain: 0.88,
        mechDelay: 0.018, mechHz: 1850, mechGain: 0.24,
        partials: [[980, 0.42, 0.048], [1920, 0.28, 0.032]]
      },
      svd: {
        maxDist: 760, refDist: 46, vol: 0.90,
        whipHz: 2400, whipDur: 0.036, whipGain: 1.18,
        barkF0: 1920, barkF1: 310, barkQ: 0.76, barkDur: 0.165, barkGain: 0.92,
        bodyF0: 150, bodyF1: 38, bodyDur: 0.145, bodyGain: 0.82,
        mechDelay: 0.017, mechHz: 2350, mechGain: 0.38,
        partials: [[1540, 0.50, 0.040], [2760, 0.34, 0.026]]
      },
      toz34: {
        maxDist: 660, refDist: 42, vol: 0.98,
        whipHz: 1550, whipDur: 0.046, whipGain: 1.02,
        barkF0: 1120, barkF1: 165, barkQ: 0.62, barkDur: 0.245, barkGain: 1.05,
        bodyF0: 114, bodyF1: 29, bodyDur: 0.225, bodyGain: 1.02,
        mechDelay: 0.022, mechHz: 1450, mechGain: 0.26,
        partials: [[620, 0.46, 0.065], [1240, 0.28, 0.042]]
      },
      pkm: {
        maxDist: 680, refDist: 42, vol: 0.86,
        whipHz: 2250, whipDur: 0.032, whipGain: 1.08,
        barkF0: 1760, barkF1: 295, barkQ: 0.72, barkDur: 0.145, barkGain: 0.92,
        bodyF0: 148, bodyF1: 40, bodyDur: 0.125, bodyGain: 0.82,
        mechDelay: 0.014, mechHz: 2650, mechGain: 0.42,
        partials: [[1180, 0.52, 0.034], [2420, 0.40, 0.024], [3620, 0.22, 0.018]]
      },
      ppsh41: {
        maxDist: 420, refDist: 28, vol: 0.64,
        whipHz: 3250, whipDur: 0.020, whipGain: 0.90,
        barkF0: 2550, barkF1: 520, barkQ: 0.88, barkDur: 0.065, barkGain: 0.70,
        bodyF0: 195, bodyF1: 64, bodyDur: 0.055, bodyGain: 0.52,
        mechDelay: 0.010, mechHz: 3100, mechGain: 0.34,
        partials: [[2200, 0.44, 0.020], [3600, 0.26, 0.014]]
      },
      saiga12: {
        maxDist: 650, refDist: 40, vol: 0.95,
        whipHz: 1620, whipDur: 0.044, whipGain: 1.02,
        barkF0: 1180, barkF1: 175, barkQ: 0.65, barkDur: 0.220, barkGain: 1.02,
        bodyF0: 118, bodyF1: 30, bodyDur: 0.205, bodyGain: 0.98,
        mechDelay: 0.018, mechHz: 1950, mechGain: 0.36,
        partials: [[820, 0.48, 0.052], [1760, 0.32, 0.030]]
      },
      asval: {
        maxDist: 180, refDist: 16, vol: 0.34,
        whipHz: 1450, whipDur: 0.018, whipGain: 0.32,
        barkF0: 880, barkF1: 240, barkQ: 1.35, barkDur: 0.055, barkGain: 0.42,
        bodyF0: 135, bodyF1: 58, bodyDur: 0.045, bodyGain: 0.35,
        mechDelay: 0.008, mechHz: 2950, mechGain: 0.62,
        partials: [[1880, 0.60, 0.026], [3350, 0.42, 0.018]]
      },
      ksvk: {
        maxDist: 980, refDist: 62, vol: 1.05,
        whipHz: 1750, whipDur: 0.052, whipGain: 1.18,
        barkF0: 1380, barkF1: 185, barkQ: 0.62, barkDur: 0.265, barkGain: 1.12,
        bodyF0: 116, bodyF1: 26, bodyDur: 0.245, bodyGain: 1.08,
        mechDelay: 0.022, mechHz: 1580, mechGain: 0.36,
        partials: [[740, 0.54, 0.068], [1520, 0.36, 0.044]]
      },
      zolotoy_mg3: {
        maxDist: 820, refDist: 48, vol: 0.92,
        whipHz: 2650, whipDur: 0.024, whipGain: 1.16,
        barkF0: 2050, barkF1: 340, barkQ: 0.78, barkDur: 0.088, barkGain: 0.96,
        bodyF0: 158, bodyF1: 44, bodyDur: 0.072, bodyGain: 0.86,
        mechDelay: 0.009, mechHz: 2950, mechGain: 0.46,
        partials: [[1420, 0.52, 0.022], [2840, 0.38, 0.016]]
      }
    };
    const p = profiles[kind] || profiles.mosin;
    const dOut = this._weaponDistanceOut(distMeters, p.maxDist, p.refDist);
    if (!dOut) return;

    const t = this.ctx.currentTime;
    const jit = 0.93 + Math.random() * 0.14;
    const ampJit = 0.92 + Math.random() * 0.16;
    const vol = p.vol * dOut.atten * ampJit;

    const gritCurve = this._weaponGritCurve || (this._makeWarmSaturation ? this._makeWarmSaturation(9) : null);

    // 0. Fast 0-12ms initial primer/gas snap so the start of every shot feels crisp and immediate
    const snapOsc = this.ctx.createOscillator(); snapOsc.type = "triangle";
    snapOsc.frequency.setValueAtTime(p.bodyF0 * 1.45 * jit, t);
    snapOsc.frequency.exponentialRampToValueAtTime(p.bodyF1 * 1.2, t + 0.024);
    const snapG = this.ctx.createGain();
    snapG.gain.setValueAtTime(0.001, t);
    snapG.gain.linearRampToValueAtTime(vol * 0.58, t + 0.0018);
    snapG.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
    snapOsc.connect(snapG); snapG.connect(dOut.node);
    snapOsc.start(t); snapOsc.stop(t + 0.034);

    // 1. Instantaneous supersonic muzzle whip-crack (0ms — razor transient using crackle buffer!)
    const whip = this._spawnWeaponNoise(t, p.whipDur + 0.015, true, jit);
    if (whip) {
      const wf = this.ctx.createBiquadFilter(); wf.type = "highpass";
      wf.frequency.value = p.whipHz * jit;
      const wg = this.ctx.createGain();
      wg.gain.setValueAtTime(0.001, t);
      wg.gain.linearRampToValueAtTime(vol * p.whipGain, t + 0.0015);
      wg.gain.exponentialRampToValueAtTime(0.001, t + p.whipDur);
      whip.connect(wf); wf.connect(wg); wg.connect(dOut.node);
    }

    // 2. Saturated propellant blast bark (asymmetric grit -> feeds stereo outdoor convolution reverb!)
    const bark = this._spawnWeaponNoise(t + 0.003, p.barkDur + 0.02, false, 0.92 + Math.random() * 0.16);
    if (bark) {
      const sf = this.ctx.createBiquadFilter(); sf.type = "bandpass";
      sf.frequency.setValueAtTime(p.barkF0 * jit, t + 0.003);
      sf.frequency.exponentialRampToValueAtTime(p.barkF1, t + p.barkDur);
      sf.Q.value = p.barkQ;
      const sh = this.ctx.createWaveShaper();
      if (gritCurve) sh.curve = gritCurve;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(vol * p.barkGain, t + 0.003);
      sg.gain.exponentialRampToValueAtTime(0.001, t + p.barkDur);
      bark.connect(sf); sf.connect(sh); sh.connect(sg); sg.connect(dOut.node);
    }

    // 3. Punchy chest-thump / breech pressure body (delayed 4ms so initial crack stays crisp!)
    const th = this.ctx.createOscillator();
    th.type = (kind === "toz34" || kind === "mosin") ? "triangle" : "sine";
    th.frequency.setValueAtTime(p.bodyF0 * jit, t + 0.004);
    th.frequency.exponentialRampToValueAtTime(p.bodyF1, t + p.bodyDur);
    const thLp = this.ctx.createBiquadFilter(); thLp.type = "lowpass"; thLp.frequency.value = 420;
    const thg = this.ctx.createGain();
    thg.gain.setValueAtTime(vol * p.bodyGain, t + 0.004);
    thg.gain.exponentialRampToValueAtTime(0.001, t + p.bodyDur + 0.01);
    th.connect(thLp); thLp.connect(thg); thg.connect(dOut.node);
    th.start(t + 0.004); th.stop(t + p.bodyDur + 0.02);

    // 4. Close-range dry steel bolt / slide / belt-feed mechanical clack (NO valley echo!)
    if (dOut.closeFrac > 0.18) {
      const dry = this.weaponDryBus || this.master;
      const mt = t + p.mechDelay;
      const mVol = vol * dOut.closeFrac * p.mechGain;
      const mNoise = this._spawnWeaponNoise(mt, 0.028, true, jit);
      if (mNoise) {
        const mbp = this.ctx.createBiquadFilter(); mbp.type = "bandpass";
        mbp.frequency.value = p.mechHz * jit; mbp.Q.value = 3.2;
        const mg = this.ctx.createGain();
        mg.gain.setValueAtTime(mVol, mt);
        mg.gain.exponentialRampToValueAtTime(0.001, mt + 0.024);
        mNoise.connect(mbp); mbp.connect(mg); mg.connect(dry);
      }
      this._playSteelPartials(dry, mt, p.partials, mVol * 0.78);
    }
  },

  // v22.5 SUPERSONIC BULLET WHIZ / N-WAVE CRACK (Routed to weaponDryBus so 3.2kHz masterLP doesn't muffle it!)
  playBulletCrack(veryClose = false) {
    if (!this.started || !this.ctx || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const out = this.weaponDryBus || this.weaponBus || this.master;
    const jit = 0.92 + Math.random() * 0.16;

    // 1. Razor supersonic ballistic N-wave snap (0-26ms)
    const snap = this._spawnWeaponNoise(t, 0.036, true, jit);
    if (snap) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 3200 * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(veryClose ? 0.62 : 0.34, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.028);
      snap.connect(hp); hp.connect(g); g.connect(out);
    }
    // 2. Brief Doppler air-rip whiz tail (10-75ms)
    const whiz = this._spawnWeaponNoise(t + 0.006, 0.085, false, jit);
    if (whiz) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(2600 * jit, t + 0.006);
      bp.frequency.exponentialRampToValueAtTime(620, t + 0.078);
      bp.Q.value = 2.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(veryClose ? 0.42 : 0.22, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.080);
      whiz.connect(bp); bp.connect(g); g.connect(out);
    }
  },

  playTinnitusRing(strength = 0.8) {
    if (!this.started || !this.ctx || this.muted) return;
    const now = performance.now();
    if (this._tinnitusCdUntil && now < this._tinnitusCdUntil) return;
    this._tinnitusCdUntil = now + 2600;
    const t = this.ctx.currentTime;
    const dur = 2.6 + Math.min(2.2, strength * 2.0);
    // Headphone-safe realistic high-frequency ear ringing (4.6 kHz subtle sine routed above masterLP!)
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(4650, t);
    osc.frequency.linearRampToValueAtTime(4480, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(Math.min(0.065, 0.055 * strength), t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    osc.connect(g); g.connect(this.weaponDryBus || this.compressor || this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  },

  playWastedSting() {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    // Iconic deep Oblast-style dramatic bass drop + cold metallic shimmer
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(98, t);
    sub.frequency.exponentialRampToValueAtTime(34, t + 1.85);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.32, t);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 2.1);
    sub.connect(sg); sg.connect(this.master);
    sub.start(t); sub.stop(t + 2.15);

    const chord = [220, 261.63, 311.13]; // dark minor sting
    for (const f of chord) {
      const o = this.ctx.createOscillator(); o.type = "triangle"; o.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.055, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      o.connect(g); g.connect(this.master);
      o.start(t + 0.05); o.stop(t + 2.25);
    }
  },

  playPlaneCannon(cal = 25, isCockpit = false, pan = 0, vol = 1.0, isRail = false) {
    if (!this.started || !this.ctx || this.muted) return;
    if (this._acquireCombatVoice && !this._acquireCombatVoice("plane_can", 24, 130, true)) return;
    const now = this.ctx.currentTime;
    const out = this.gunBus || this.weaponBus || this.master;
    const dry = this.weaponDryBus || this.master;
    const isHeavy = (cal >= 28 || isRail);
    const isRotary = (!isRail && cal <= 21);
    const jit = 0.93 + Math.random() * 0.14;
    const ampJit = 0.92 + Math.random() * 0.16;
    const safeVol = Number.isFinite(Number(vol)) ? Number(vol) : 1.0;
    const gainScale = (isCockpit ? 0.78 : 1.05) * Math.max(0.25, Math.min(1.25, safeVol)) * ampJit;

    // 1. Sharp supersonic muzzle-brake crack (0-42ms transient bite)
    const crackDur = isHeavy ? 0.046 : (isRotary ? 0.028 : 0.036);
    const crackSrc = this._spawnWeaponNoise ? this._spawnWeaponNoise(now, crackDur + 0.015, true, jit) : null;
    if (crackSrc) {
      const hp = this.ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = (isRail ? 2200 : (isHeavy ? 1500 : (isRotary ? 2050 : 1750))) * jit;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime((isCockpit ? 0.62 : 0.95) * gainScale, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + crackDur);
      crackSrc.connect(hp); hp.connect(cg); cg.connect(out);
      if (this._disconnectOnEnd) this._disconnectOnEnd(crackSrc, [hp, cg]);
    }

    // 2. Heavy saturated propellant muzzle bark (weaponSat handles analog grit with 0 per-shot WaveShaper alloc!)
    const barkDur = (isHeavy ? 0.21 : (isRotary ? 0.125 : 0.165)) * (0.94 + Math.random() * 0.12);
    const barkSrc = this._spawnWeaponNoise ? this._spawnWeaponNoise(now + 0.002, barkDur + 0.025, false, 0.88 + Math.random() * 0.18) : null;
    if (barkSrc) {
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isHeavy ? 1180 : (isRotary ? 1580 : 1360)) * jit, now + 0.002);
      bp.frequency.exponentialRampToValueAtTime(isHeavy ? 165 : (isRotary ? 250 : 210), now + barkDur);
      bp.Q.value = isHeavy ? 0.68 : 0.76;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime((isHeavy ? 1.00 : 0.88) * gainScale, now + 0.002);
      bg.gain.exponentialRampToValueAtTime(0.001, now + barkDur);
      barkSrc.connect(bp); bp.connect(bg); bg.connect(out);
      if (this._disconnectOnEnd) this._disconnectOnEnd(barkSrc, [bp, bg]);
    }

    // 3. Chest-thumping cannon breech / fuselage sub-bass percussion (28-145Hz)
    const bodyDur = isHeavy ? 0.195 : (isRotary ? 0.115 : 0.155);
    const body = this.ctx.createOscillator();
    body.type = isRotary ? "sawtooth" : "triangle";
    const f0 = (isRail ? 158 : (isHeavy ? 118 : (isRotary ? 162 : 138))) * jit;
    const fEnd = isHeavy ? 27 : (isRotary ? 44 : 34);
    body.frequency.setValueAtTime(f0, now + 0.003);
    body.frequency.exponentialRampToValueAtTime(fEnd, now + bodyDur);
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = isCockpit ? 310 : (isHeavy ? 380 : 480);
    const pGain = this.ctx.createGain();
    pGain.gain.setValueAtTime((isCockpit ? 0.95 : (isHeavy ? 0.92 : 0.78)) * gainScale, now + 0.003);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + bodyDur + 0.015);
    body.connect(lp); lp.connect(pGain); pGain.connect(out);
    if (this._disconnectOnEnd) this._disconnectOnEnd(body, [lp, pGain]);
    body.start(now + 0.003); body.stop(now + bodyDur + 0.025);

    // 4. Mechanical steel breech / rotary-barrel clack (stronger inside cockpit)
    if (this._playSteelPartials) {
      this._playSteelPartials(
        dry,
        now + 0.012,
        isHeavy
          ? [[620, 0.45, 0.052], [1180, 0.34, 0.036]]
          : [[980, 0.42, 0.030], [1860, 0.26, 0.020]],
        (isCockpit ? 0.38 : 0.18) * gainScale
      );
    }

    // 5. Electromagnetic rail discharge harmonic sweep for F-205E 35mm Twin Rail-Autocannon
    if (isRail) {
      const em = this.ctx.createOscillator();
      em.type = "sawtooth";
      em.frequency.setValueAtTime(1650 * jit, now);
      em.frequency.exponentialRampToValueAtTime(240, now + 0.095);
      const emBp = this.ctx.createBiquadFilter();
      emBp.type = "bandpass"; emBp.frequency.value = 1100; emBp.Q.value = 1.4;
      const eg = this.ctx.createGain();
      eg.gain.setValueAtTime(0.24 * gainScale, now);
      eg.gain.exponentialRampToValueAtTime(0.001, now + 0.105);
      em.connect(emBp); emBp.connect(eg); eg.connect(out);
      em.start(now); em.stop(now + 0.11);
    }
  },

  // v32.10.0 BATTLESHIP MAIN BATTERY BROADSIDE (305mm Marat & 406mm Sovetsky Soyuz seismic staggered salvo + ocean thunder!)
  playBattleshipBroadside(caliberMm = 305, barrelCount = 9) {
    if (!this.started || !this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const out = this.gunBus || this.weaponBus || this.master;
    const is406 = caliberMm >= 380;
    const salvoBursts = Math.max(2, Math.min(4, Math.ceil(barrelCount / 3)));

    // 1. Staggered multi-turret muzzle blasts (each turret fires ~65ms apart like real WW2 battleship ripple salvos!)
    for (let i = 0; i < salvoBursts; i++) {
      const st = t + i * (is406 ? 0.078 : 0.062) + Math.random() * 0.015;
      const amp = i === 0 ? 1.0 : (0.82 - i * 0.08);
      const jit = 0.92 + Math.random() * 0.14;

      // Colossal sub-bass chest-rattling shockwave (406mm drops to 16Hz!)
      const sub = this.ctx.createOscillator();
      sub.type = "sine";
      sub.frequency.setValueAtTime((is406 ? 62 : 76) * jit, st);
      sub.frequency.exponentialRampToValueAtTime(is406 ? 15 : 19, st + (is406 ? 1.65 : 1.25));
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.95 * amp, st);
      sg.gain.exponentialRampToValueAtTime(0.001, st + (is406 ? 1.75 : 1.35));
      sub.connect(sg); sg.connect(out);
      sub.start(st); sub.stop(st + 1.80);

      // Sharp propellant breech & supersonic blast crack
      const crack = this._spawnWeaponNoise(st, 0.24, true, jit);
      if (crack) {
        const hp = this.ctx.createBiquadFilter();
        hp.type = "bandpass";
        hp.frequency.setValueAtTime((is406 ? 1150 : 1450) * jit, st);
        hp.frequency.exponentialRampToValueAtTime(240, st + 0.20);
        hp.Q.value = 0.65;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.88 * amp, st);
        cg.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
        crack.connect(hp); hp.connect(cg); cg.connect(out);
      }

      // Massive saturated naval powder roar
      const roar = this._spawnWeaponNoise(st + 0.01, is406 ? 2.6 : 2.1, false, 0.85 + Math.random() * 0.18);
      if (roar) {
        const lp = this.ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(is406 ? 950 : 1250, st + 0.01);
        lp.frequency.exponentialRampToValueAtTime(75, st + (is406 ? 2.4 : 1.9));
        const sh = this.ctx.createWaveShaper();
        if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
        const rg = this.ctx.createGain();
        rg.gain.setValueAtTime(0.02, st + 0.01);
        rg.gain.linearRampToValueAtTime(0.86 * amp, st + 0.045);
        rg.gain.exponentialRampToValueAtTime(0.001, st + (is406 ? 2.55 : 2.05));
        roar.connect(lp); lp.connect(sh); sh.connect(rg); rg.connect(out);
      }
    }

    // 2. Heavy armored turret steel deck-ring resonance + rolling open-ocean horizon echo
    const echo = this._spawnWeaponNoise(t + 0.42, 3.2, false, 0.78);
    if (echo) {
      const eLP = this.ctx.createBiquadFilter();
      eLP.type = "lowpass";
      eLP.frequency.setValueAtTime(340, t + 0.42);
      eLP.frequency.exponentialRampToValueAtTime(58, t + 3.4);
      const eg = this.ctx.createGain();
      eg.gain.setValueAtTime(0.008, t + 0.42);
      eg.gain.linearRampToValueAtTime(is406 ? 0.52 : 0.40, t + 0.78);
      eg.gain.exponentialRampToValueAtTime(0.001, t + 3.5);
      echo.connect(eLP); eLP.connect(eg); eg.connect(out);
    }
  }
});
