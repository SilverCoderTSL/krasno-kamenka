// ============================================================================
// js/audio/audio_world_and_sfx.js — Ambient Biomes, Weather, Naval/Boats, Cryptids, Mechas, Crashes, UI SFX & Radio Synth
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AudioEngine.prototype, {
  // Safe random buffer offset for ambient/world one-shots (avoids phasing & short-buffer clipping)
  _worldNoiseOffset(dur = 0.25) {
    if (typeof this._noiseOffset === "function") return this._noiseOffset(dur);
    if (!this.noiseBuf || !this.noiseBuf.duration) return 0;
    const maxOff = Math.max(0, this.noiseBuf.duration - Math.max(0.05, dur) - 0.02);
    return maxOff > 0 ? Math.random() * maxOff : 0;
  },

  // Analog-Horror One-Shot Transmissions (EAS SAME Data Screech, Warped AM Ghost-Voice, Soviet Numbers Chime!)
  playSirenHeadAnalogBurst(kind, prox = 0.5, pan = 0) {
    if (!this.started || this.muted || !this.ctx || prox <= 0.03) return;
    const t = this.ctx.currentTime;
    const out = this.shEchoIn || this.master;
    const panNode = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panNode) {
      panNode.pan.setValueAtTime(Math.max(-0.92, Math.min(0.92, pan)), t);
      panNode.connect(out);
      panNode.connect(this.master);
    }
    const dest = panNode || out;
    const vol = Math.min(1.05, Math.max(0.22, prox * 0.98));

    if (kind === "eas_header") {
      // Classic 3-pulse EAS/SAME digital data-burst screech (1562Hz / 2083Hz FSK) + sagging 853+960Hz attention tone!
      for (let b = 0; b < 3; b++) {
        const bt = t + b * 0.42;
        const osc = this.ctx.createOscillator(); osc.type = "square";
        for (let k = 0; k < 10; k++) {
          osc.frequency.setValueAtTime((k % 2 === 0 ? 1562 : 2083) * (0.97 + Math.random() * 0.05), bt + k * 0.026);
        }
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1650; flt.Q.value = 1.3;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, bt);
        g.gain.linearRampToValueAtTime(vol * 0.82, bt + 0.015);
        g.gain.setValueAtTime(vol * 0.76, bt + 0.25);
        g.gain.exponentialRampToValueAtTime(0.001, bt + 0.29);
        osc.connect(flt); flt.connect(g); g.connect(dest);
        osc.start(bt); osc.stop(bt + 0.30);
      }
      // Dying warped 853Hz + 960Hz EAS dual attention buzz (sags flat like a corrupted tape!)
      const at = t + 1.32;
      for (const f0 of [853, 960]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f0, at);
        osc.frequency.linearRampToValueAtTime(f0 * 0.96, at + 0.85);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.72, at + 1.65);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1050; flt.Q.value = 1.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, at);
        g.gain.linearRampToValueAtTime(vol * 0.78, at + 0.04);
        g.gain.linearRampToValueAtTime(vol * 0.56, at + 1.15);
        g.gain.exponentialRampToValueAtTime(0.001, at + 1.72);
        osc.connect(flt); flt.connect(g); g.connect(dest);
        osc.start(at); osc.stop(at + 1.75);
      }
    } else if (kind === "ghost_voice") {
      // Uncanny warped AM-radio "ghost distress transmission" (vocal-tract formant syllables + AM crackle!)
      const sylCount = 3 + Math.floor(Math.random() * 3);
      let cursor = t;
      for (let s = 0; s < sylCount; s++) {
        const dur = 0.16 + Math.random() * 0.22;
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        const pitch = 112 + Math.random() * 68;
        osc.frequency.setValueAtTime(pitch, cursor);
        osc.frequency.linearRampToValueAtTime(pitch * (0.82 + Math.random() * 0.28), cursor + dur);
        const f1 = this.ctx.createBiquadFilter(); f1.type = "bandpass";
        f1.frequency.setValueAtTime(420 + Math.random() * 320, cursor);
        f1.frequency.linearRampToValueAtTime(340 + Math.random() * 440, cursor + dur);
        f1.Q.value = 3.2;
        const f2 = this.ctx.createBiquadFilter(); f2.type = "bandpass";
        f2.frequency.setValueAtTime(1180 + Math.random() * 720, cursor);
        f2.Q.value = 2.8;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, cursor);
        g.gain.linearRampToValueAtTime(vol * 1.15, cursor + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, cursor + dur);
        osc.connect(f1); osc.connect(f2); f1.connect(g); f2.connect(g); g.connect(dest);
        osc.start(cursor); osc.stop(cursor + dur + 0.02);
        cursor += dur + 0.06 + Math.random() * 0.12;
      }
      if (this.noiseBuf) {
        const ns = this.ctx.createBufferSource(); ns.buffer = this.noiseBuf; ns.loop = true;
        const nf = this.ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 1480; nf.Q.value = 2.2;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(vol * 0.48, t); ng.gain.exponentialRampToValueAtTime(0.001, cursor + 0.15);
        ns.connect(nf); nf.connect(ng); ng.connect(dest); ns.start(t); ns.stop(cursor + 0.18);
      }
    } else if (kind === "numbers_chime") {
      // Eerie detuned 4-note Soviet numbers-station interval chime drifting flat into the pines!
      const notes = [523, 622, 466, 392];
      for (let i = 0; i < notes.length; i++) {
        const nt = t + i * 0.36;
        const osc = this.ctx.createOscillator(); osc.type = "triangle";
        const f = notes[i] * (0.97 + Math.random() * 0.02);
        osc.frequency.setValueAtTime(f, nt);
        osc.frequency.linearRampToValueAtTime(f * 0.94, nt + 0.32);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1100; flt.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, nt);
        g.gain.linearRampToValueAtTime(vol * 0.76, nt + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, nt + 0.34);
        osc.connect(flt); flt.connect(g); g.connect(dest);
        osc.start(nt); osc.stop(nt + 0.36);
      }
    }
  },

  updateSirenHeadContinuous(dt, state, dist, pan = 0) {
    if (!this.started || !this.shGain) return;
    const t = this.ctx.currentTime;
    if (this.muted || !state || state === "dormant" || dist > 680) {
      this.shGain.gain.setTargetAtTime(0.0, t, 0.25);
      this.shStatGain.gain.setTargetAtTime(0.0, t, 0.25);
      return;
    }

    if (this.shPanner) {
      this.shPanner.pan.setTargetAtTime(Math.max(-0.92, Math.min(0.92, pan || 0)), t, 0.08);
    }

    const prox = Math.pow(Math.max(0, 1.0 - dist / 680), 1.05);
    // Air absorption: distant forest sound is darker & echo-heavy; close sound is harsh, tinny & overloaded!
    let freqA = 340, freqB = 478, gainTarget = 0, statTarget = 0;
    let lowCut = 780 + prox * 2300;
    if (this.shEchoWet) this.shEchoWet.gain.setTargetAtTime(0.84 - prox * 0.18, t, 0.12);

    if (this.shBurstCd > 0) this.shBurstCd -= dt;

    if (state === "camouflage") {
      // UTILITY-POLE CAMOUFLAGE: Dead silence broken rarely by a lone ghostly AM whisper or dying static click!
      this.shPhase += dt * 0.35;
      gainTarget = 0.0;
      statTarget = 0.04 * prox;
      if (this.shBurstCd <= 0 && dist < 380) {
        this.shBurstCd = 8.0 + Math.random() * 7.0;
        this.playSirenHeadAnalogBurst(Math.random() < 0.55 ? "ghost_voice" : "numbers_chime", Math.max(0.32, prox * 0.90), pan);
      }
    } else if (state === "patrol" || state === "distant_broadcast") {
      // SPARSE ANALOG HORROR: Unsettling forest silence + sporadic echoing EAS screeches / numbers chimes / ghost voices!
      this.shPhase += dt * 0.48;
      const gate = Math.sin(this.shPhase * 0.36);
      const active = gate > 0.38 ? Math.min(1.0, (gate - 0.38) / 0.30) : 0.0;
      const sag = Math.sin(this.shPhase * 2.9) * 18 + Math.sin(this.shPhase * 6.7) * 7;
      freqA = 265 + Math.sin(this.shPhase * 1.1) * 58 + sag;
      // Sickening tritone/detuned offset (1.39x) instead of pleasant chord!
      freqB = freqA * 1.39 - sag * 0.6;
      gainTarget = active * 0.28 * Math.max(0.26, prox);
      statTarget = (0.03 + active * 0.12) * Math.max(0.24, prox);
      if (this.shBurstCd <= 0 && dist < 600) {
        this.shBurstCd = 6.5 + Math.random() * 6.5;
        const r = Math.random();
        const bKind = r < 0.38 ? "eas_header" : (r < 0.74 ? "ghost_voice" : "numbers_chime");
        this.playSirenHeadAnalogBurst(bKind, Math.max(0.32, prox), pan);
      }
    } else if (state === "confused") {
      // CONFUSED SEARCH: Tense crackling dead-air static + eerie close AM ghost-voice murmurs outside your car!
      this.shPhase += dt * 1.9;
      const stutter = Math.sin(this.shPhase * 3.7) > 0.42 ? 1.0 : 0.12;
      freqA = 188 + Math.sin(this.shPhase * 1.3) * 32;
      freqB = freqA * 1.07 + Math.sin(this.shPhase * 4.1) * 11; // Sickening close minor-second beating!
      gainTarget = 0.18 * stutter * Math.max(0.45, prox);
      statTarget = (0.18 + 0.12 * stutter) * Math.max(0.45, prox);
      lowCut = 1100 + prox * 1200;
      if (this.shBurstCd <= 0) {
        this.shBurstCd = 2.8 + Math.random() * 2.8;
        this.playSirenHeadAnalogBurst("ghost_voice", Math.max(0.55, prox), pan);
      }
    } else if (state === "stalk") {
      // SILENT STALKING: Creeping detuned tritone hum + breathy static (saves the screaming broken siren for strike!)
      this.shPhase += dt * 1.15;
      const swell = 0.5 + 0.5 * Math.sin(this.shPhase);
      const flutter = Math.sin(this.shPhase * 5.4) * 14;
      freqA = 245 + swell * 75 + flutter;
      freqB = freqA * 1.414 - flutter * 0.7; // Pure dissonant tritone!
      gainTarget = (0.20 + 0.15 * swell) * Math.max(0.38, prox);
      statTarget = (0.14 + 0.09 * swell) * Math.max(0.38, prox);
      if (this.shBurstCd <= 0 && dist < 440) {
        this.shBurstCd = 5.5 + Math.random() * 4.5;
        this.playSirenHeadAnalogBurst(Math.random() < 0.5 ? "eas_header" : "ghost_voice", Math.max(0.48, prox), pan);
      }
    } else if (state === "strike" || state === "victory") {
      // ICONIC CHICAGO BROKEN TORNADO SIREN: Asymmetric mechanical wind-up, peak stall w/ tape-flutter sag & tritone shriek!
      this.shPhase += dt * 0.44; // ~2.25s full asymmetric mechanical siren cycle
      const cyc = this.shPhase % 1.0;
      const env = cyc < 0.58
        ? Math.pow(cyc / 0.58, 0.72)
        : (cyc < 0.74 ? (1.0 - Math.sin((cyc - 0.58) * 95.0) * 0.06) : Math.pow(1.0 - (cyc - 0.74) / 0.26, 1.35));
      const tapeWow = Math.sin(this.shPhase * 17.5) * 22 + Math.sin(this.shPhase * 41.0) * 9;
      freqA = 235 + env * 495 + tapeWow;
      const lagEnv = Math.max(0, env - 0.09 + Math.sin(this.shPhase * 7.3) * 0.07);
      freqB = (235 + lagEnv * 495) * 1.385 - tapeWow * 0.65;
      gainTarget = (0.76 + env * 0.26) * Math.max(0.58, prox);
      statTarget = (0.24 + env * 0.12) * Math.max(0.55, prox);
      lowCut = 1850 + prox * 1950;
      if (this.shBurstCd <= 0 && dist < 280 && Math.random() < 0.40) {
        this.shBurstCd = 5.0 + Math.random() * 4.0;
        this.playSirenHeadAnalogBurst("eas_header", Math.max(0.65, prox), pan);
      }
    } else {
      // Fleeing / Recoil: dying descending power-down siren groan!
      this.shPhase += dt * 0.65;
      freqA = 195 + Math.sin(this.shPhase) * 38;
      freqB = freqA * 1.34;
      gainTarget = 0.26 * prox;
      statTarget = 0.12 * prox;
    }

    this.shOscA.frequency.setTargetAtTime(Math.max(110, freqA), t, 0.04);
    this.shOscB.frequency.setTargetAtTime(Math.max(130, freqB), t, 0.04);
    this.shSub.frequency.setTargetAtTime(Math.max(48, freqA * 0.33), t, 0.06);
    this.shBand.frequency.setTargetAtTime(Math.max(420, freqA * 1.55), t, 0.05);
    this.shLow.frequency.setTargetAtTime(lowCut, t, 0.07);
    this.shGain.gain.setTargetAtTime(Math.min(1.05, gainTarget), t, 0.07);
    this.shStatGain.gain.setTargetAtTime(Math.min(0.38, statTarget), t, 0.07);
  },

  playGeigerClick(intensity = 0.6) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = 3400 + Math.random() * 1800; hp.Q.value = 2.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28 * Math.max(0.2, Math.min(1.0, intensity)), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.014);
    src.connect(hp); hp.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + 0.018);
  },

  updateBoatAudio(boat, throttle = 0, boost = false) {
    if (!this.started || this.muted || !this.boatGain) return;
    const t = this.ctx.currentTime;
    if (!boat) {
      this.boatGain.gain.setTargetAtTime(0.0, t, 0.12);
      this.boatNoiseGain.gain.setTargetAtTime(0.0, t, 0.12);
      return;
    }
    const id = boat.id;
    const spdNorm = Math.min(1.2, (boat.speedKmh || 0) / Math.max(20, boat.spec.topSpeedKmh || 90));
    const thr = Math.min(1.2, Math.abs(throttle) * (boost ? 1.25 : 1.0));
    const anchored = !!boat.anchored;

    if (id === "zubr") {
      const idleScale = anchored ? 0.35 : 1.0;
      const f1 = (88 + spdNorm * 115 + thr * 68) * idleScale;
      this.boatOsc1.type = "sawtooth";
      this.boatOsc1.frequency.setTargetAtTime(f1, t, 0.08);
      this.boatOsc2.frequency.setTargetAtTime(f1 * 2.02, t, 0.08);
      this.boatFilt.frequency.setTargetAtTime(anchored ? 220 : (360 + thr * 420 + spdNorm * 300), t, 0.08);
      this.boatGain.gain.setTargetAtTime(anchored ? 0.055 : (0.11 + thr * 0.07), t, 0.08);
      this.boatNoiseFilt.frequency.setTargetAtTime(anchored ? 140 : (210 + spdNorm * 280 + thr * 180), t, 0.08);
      this.boatNoiseGain.gain.setTargetAtTime(anchored ? 0.04 : (0.18 + spdNorm * 0.14 + thr * 0.08), t, 0.08);
    } else if (id === "serna") {
      const f1 = 42 + spdNorm * 58 + thr * 34;
      this.boatOsc1.type = "sawtooth";
      this.boatOsc1.frequency.setTargetAtTime(f1, t, 0.08);
      this.boatOsc2.frequency.setTargetAtTime(f1 * 1.5, t, 0.08);
      this.boatFilt.frequency.setTargetAtTime(210 + thr * 280 + spdNorm * 160, t, 0.08);
      this.boatGain.gain.setTargetAtTime(0.14 + thr * 0.07, t, 0.08);
      this.boatNoiseFilt.frequency.setTargetAtTime(320 + spdNorm * 350, t, 0.08);
      this.boatNoiseGain.gain.setTargetAtTime(0.03 + spdNorm * 0.12, t, 0.08);
    } else {
      const hi = (id === "strela") ? 1.55 : 1.0;
      const f1 = (78 + spdNorm * 165 + thr * 85) * hi;
      this.boatOsc1.type = "sawtooth";
      this.boatOsc1.frequency.setTargetAtTime(f1, t, 0.06);
      this.boatOsc2.frequency.setTargetAtTime(f1 * 1.98, t, 0.06);
      this.boatFilt.frequency.setTargetAtTime(420 + thr * 720 + spdNorm * 580, t, 0.06);
      this.boatGain.gain.setTargetAtTime(0.085 + thr * 0.065, t, 0.06);
      this.boatNoiseFilt.frequency.setTargetAtTime(480 + spdNorm * 750, t, 0.08);
      this.boatNoiseGain.gain.setTargetAtTime(0.025 + spdNorm * 0.16, t, 0.08);
    }
  },

  setNavalHorn(active, isBigShip = true) {
    if (!this.started || this.muted || !this.fogGain) return;
    const t = this.ctx.currentTime;
    this.fogOsc1.frequency.setTargetAtTime(isBigShip ? 76 : 278, t, 0.03);
    this.fogOsc2.frequency.setTargetAtTime(isBigShip ? 114 : 348, t, 0.03);
    this.fogFilt.frequency.setTargetAtTime(isBigShip ? 320 : 980, t, 0.04);
    this.fogGain.gain.setTargetAtTime(active ? (isBigShip ? 0.51 : 0.30) : 0.0, t, active ? 0.06 : 0.24);
  },

  playAnchorClank() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let k = 0; k < 4; k++) {
      const st = t + k * 0.085;
      const o = this.ctx.createOscillator(); o.type = "square"; o.frequency.value = 185 + (k % 2) * 65;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.07);
      o.connect(g); g.connect(this.master); o.start(st); o.stop(st + 0.08);
    }
  },

  playRampHydraulics() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(420, t + 0.55); bp.Q.value = 2.0;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
    src.connect(bp); bp.connect(g); g.connect(this.master); src.start(t); src.stop(t + 0.60);
  },

  playYamatoLament() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (const [freq, det] of [[52, 0], [78, -6], [104, 4]]) {
      const o = this.ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 4.2);
      o.detune.value = det;
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.9);
      g.gain.exponentialRampToValueAtTime(0.001, t + 4.4);
      o.connect(lp); lp.connect(g); g.connect(this.master);
      o.start(t); o.stop(t + 4.5);
    }
  },

  playYamatoKlaxon() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let k = 0; k < 4; k++) {
      const st = t + k * 0.42;
      const o = this.ctx.createOscillator(); o.type = "sawtooth";
      o.frequency.setValueAtTime(420, st);
      o.frequency.linearRampToValueAtTime(290, st + 0.32);
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 640; bp.Q.value = 1.8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.26, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.36);
      o.connect(bp); bp.connect(g); g.connect(this.master);
      o.start(st); o.stop(st + 0.38);
    }
  },

  playYamatoSalvo() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    // 3 staggered colossal 460mm triple-turret thunder detonations!
    for (let k = 0; k < 3; k++) {
      const st = t + k * 0.14;
      const sub = this.ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(72, st); sub.frequency.exponentialRampToValueAtTime(22, st + 1.35);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.68, st); sg.gain.exponentialRampToValueAtTime(0.001, st + 1.45);
      sub.connect(sg); sg.connect(this.master); sub.start(st); sub.stop(st + 1.5);

      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(620, st); lp.frequency.exponentialRampToValueAtTime(110, st + 1.4);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.55, st); ng.gain.exponentialRampToValueAtTime(0.001, st + 1.5);
      src.connect(lp); lp.connect(ng); ng.connect(this.master); src.start(st); src.stop(st + 1.55);
    }
  },

  playBloopSonar() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    // Authentic rising-then-echoing deep-sea abyssal "Bloop" frequency sweep!
    const o = this.ctx.createOscillator(); o.type = "sine";
    o.frequency.setValueAtTime(34, t);
    o.frequency.exponentialRampToValueAtTime(148, t + 1.15);
    o.frequency.exponentialRampToValueAtTime(52, t + 2.8);
    const o2 = this.ctx.createOscillator(); o2.type = "triangle";
    o2.frequency.setValueAtTime(68, t);
    o2.frequency.exponentialRampToValueAtTime(296, t + 1.15);
    o2.frequency.exponentialRampToValueAtTime(98, t + 2.8);
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 340;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.46, t + 0.85);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3.1);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.master);
    o.start(t); o2.start(t); o.stop(t + 3.2); o2.stop(t + 3.2);
  },

  // Procedural Foreboding Sea Terror & Hurricane Signature Cues ("bloop", "yamato", "megalodon", "hurricane")
  playSeaDreadPulse(intensity = 0.8, kind = "bloop") {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const v = Math.max(0.12, Math.min(1.0, Number(intensity) || 0.8));
    const k = String(kind || "bloop").toLowerCase();

    if (k === "bloop" || k === "kraken") {
      // 1997 NOAA Bloop: haunting ultra-low organic rising underwater sweep + cavernous deep-sea reverb echoes
      for (const [delay, gainScale, lpCut] of [[0.0, 1.0, 310], [0.68, 0.42, 220], [1.42, 0.20, 165]]) {
        const st = t + delay;
        const o1 = this.ctx.createOscillator(); o1.type = "sine";
        o1.frequency.setValueAtTime(28, st);
        o1.frequency.exponentialRampToValueAtTime(162, st + 1.32);
        o1.frequency.exponentialRampToValueAtTime(44, st + 3.10);

        const o2 = this.ctx.createOscillator(); o2.type = "triangle";
        o2.frequency.setValueAtTime(56, st);
        o2.frequency.exponentialRampToValueAtTime(248, st + 1.28);
        o2.frequency.exponentialRampToValueAtTime(76, st + 3.05);

        const lfo = this.ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 4.6;
        const lfoG = this.ctx.createGain(); lfoG.gain.value = 3.2;
        lfo.connect(lfoG); lfoG.connect(o1.frequency);

        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lpCut; lp.Q.value = 2.2;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.46 * v * gainScale, st + 0.92);
        g.gain.exponentialRampToValueAtTime(0.001, st + 3.35);

        o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.master);
        o1.start(st); o2.start(st); lfo.start(st);
        o1.stop(st + 3.45); o2.stop(st + 3.45); lfo.stop(st + 3.45);
      }
      // Subtle abyssal pressure swell underneath
      const sub = this.ctx.createBufferSource(); sub.buffer = this.noiseBuf;
      const slp = this.ctx.createBiquadFilter(); slp.type = "lowpass"; slp.frequency.value = 95;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, t);
      sg.gain.linearRampToValueAtTime(0.24 * v, t + 1.1);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 3.6);
      sub.connect(slp); slp.connect(sg); sg.connect(this.master);
      sub.start(t); sub.stop(t + 3.7);

    } else if (k === "yamato") {
      // Cavernous rusted-steel ghost battleship foghorn (layered detuned ~55/82/110 Hz brassy sub-harmonics + mist echo)
      const harmonics = [[55.0, 0, "sawtooth", 0.34], [54.2, -5, "triangle", 0.24], [82.4, -7, "sawtooth", 0.26], [110.0, 5, "sawtooth", 0.20], [108.9, -4, "triangle", 0.16]];
      for (const [delay, gScale, lpCut] of [[0.0, 1.0, 290], [0.92, 0.38, 195]]) {
        const st = t + delay;
        const bus = this.ctx.createGain(); bus.gain.value = 1.0;
        const shaper = this.ctx.createWaveShaper(); shaper.curve = this._makeWarmSaturation(9);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = lpCut; lp.Q.value = 1.8;
        const envG = this.ctx.createGain();
        envG.gain.setValueAtTime(0.001, st);
        envG.gain.linearRampToValueAtTime(0.42 * v * gScale, st + 0.65);
        envG.gain.setValueAtTime(0.36 * v * gScale, st + 2.45);
        envG.gain.exponentialRampToValueAtTime(0.001, st + 4.4);
        bus.connect(shaper); shaper.connect(lp); lp.connect(envG); envG.connect(this.master);

        for (const [freq, det, type, amp] of harmonics) {
          const o = this.ctx.createOscillator(); o.type = type;
          o.frequency.setValueAtTime(freq, st);
          o.frequency.exponentialRampToValueAtTime(freq * 0.91, st + 4.2);
          o.detune.value = det;
          const og = this.ctx.createGain(); og.gain.value = amp;
          o.connect(og); og.connect(bus);
          o.start(st); o.stop(st + 4.5);
        }
      }

    } else if (k === "megalodon") {
      // Deep underwater concussion thump + breaching water-crash explosion + visceral low-end abyssal growl
      const thump = this.ctx.createOscillator(); thump.type = "sine";
      thump.frequency.setValueAtTime(84, t);
      thump.frequency.exponentialRampToValueAtTime(21, t + 0.72);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.68 * v, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      thump.connect(tg); tg.connect(this.master); thump.start(t); thump.stop(t + 0.90);

      // Heavy breaching water-crash noise burst
      const splash = this.ctx.createBufferSource(); splash.buffer = this.noiseBuf; splash.loop = true;
      const sf = this.ctx.createBiquadFilter(); sf.type = "lowpass";
      sf.frequency.setValueAtTime(1650, t + 0.04);
      sf.frequency.exponentialRampToValueAtTime(210, t + 1.85);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, t + 0.04);
      sg.gain.linearRampToValueAtTime(0.58 * v, t + 0.14);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 1.95);
      splash.connect(sf); sf.connect(sg); sg.connect(this.master);
      splash.start(t + 0.04); splash.stop(t + 2.05);

      // Visceral low-end guttural growl
      const growl = this.ctx.createOscillator(); growl.type = "sawtooth";
      growl.frequency.setValueAtTime(94, t + 0.08);
      growl.frequency.exponentialRampToValueAtTime(36, t + 1.55);
      const gLfo = this.ctx.createOscillator(); gLfo.type = "sine"; gLfo.frequency.value = 19;
      const gLfoG = this.ctx.createGain(); gLfoG.gain.value = 12;
      gLfo.connect(gLfoG); gLfoG.connect(growl.frequency);
      const glp = this.ctx.createBiquadFilter(); glp.type = "lowpass"; glp.frequency.value = 250; glp.Q.value = 1.6;
      const gg = this.ctx.createGain();
      gg.gain.setValueAtTime(0.001, t + 0.08);
      gg.gain.linearRampToValueAtTime(0.42 * v, t + 0.24);
      gg.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
      growl.connect(glp); glp.connect(gg); gg.connect(this.master);
      growl.start(t + 0.08); gLfo.start(t + 0.08); growl.stop(t + 1.72); gLfo.stop(t + 1.72);

    } else if (k === "hurricane") {
      // Violent hurricane thunderclap + sweeping cyclonic squall gust
      const crack = this.ctx.createBufferSource(); crack.buffer = this.noiseBuf;
      const cf = this.ctx.createBiquadFilter(); cf.type = "bandpass"; cf.frequency.value = 1250; cf.Q.value = 0.9;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.62 * v, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      crack.connect(cf); cf.connect(cg); cg.connect(this.master); crack.start(t); crack.stop(t + 0.28);

      const boom = this.ctx.createOscillator(); boom.type = "sine";
      boom.frequency.setValueAtTime(92, t);
      boom.frequency.exponentialRampToValueAtTime(20, t + 1.35);
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.68 * v, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
      boom.connect(bg); bg.connect(this.master); boom.start(t); boom.stop(t + 1.60);

      const thunder = this.ctx.createBufferSource(); thunder.buffer = this.noiseBuf; thunder.loop = true;
      const tf = this.ctx.createBiquadFilter(); tf.type = "lowpass";
      tf.frequency.setValueAtTime(280, t + 0.06); tf.frequency.exponentialRampToValueAtTime(58, t + 2.45);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.01, t + 0.06);
      tg.gain.linearRampToValueAtTime(0.54 * v, t + 0.22);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 2.65);
      thunder.connect(tf); tf.connect(tg); tg.connect(this.master); thunder.start(t + 0.06); thunder.stop(t + 2.72);

      // Rushing squall wind gust
      const squall = this.ctx.createBufferSource(); squall.buffer = this.noiseBuf; squall.loop = true;
      const sqf = this.ctx.createBiquadFilter(); sqf.type = "bandpass"; sqf.Q.value = 2.2;
      sqf.frequency.setValueAtTime(260, t);
      sqf.frequency.exponentialRampToValueAtTime(860, t + 0.55);
      sqf.frequency.exponentialRampToValueAtTime(280, t + 2.3);
      const sqg = this.ctx.createGain();
      sqg.gain.setValueAtTime(0.005, t);
      sqg.gain.linearRampToValueAtTime(0.42 * v, t + 0.35);
      sqg.gain.exponentialRampToValueAtTime(0.001, t + 2.45);
      squall.connect(sqf); sqf.connect(sqg); sqg.connect(this.master); squall.start(t); squall.stop(t + 2.52);
    }
  },

  playTramBell() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (const [del, freq] of [[0.0, 920], [0.16, 920]]) {
      const st = t + del;
      const o = this.ctx.createOscillator(); o.type = "sine"; o.frequency.value = freq;
      const o2 = this.ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = freq * 2.02;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.35);
      o.connect(g); o2.connect(g); g.connect(this.master);
      o.start(st); o2.start(st); o.stop(st + 0.38); o2.stop(st + 0.38);
    }
  },

  playMolotovIgnite() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    // Glass bottle smash
    const gl = this.ctx.createBufferSource(); gl.buffer = this.noiseBuf;
    const gf = this.ctx.createBiquadFilter(); gf.type = "highpass"; gf.frequency.value = 2200;
    const gg = this.ctx.createGain();
    gg.gain.setValueAtTime(0.45, t); gg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    gl.connect(gf); gf.connect(gg); gg.connect(this.master); gl.start(t); gl.stop(t + 0.20);
    // Petrol fire ignition WHOOSH!
    const fw = this.ctx.createBufferSource(); fw.buffer = this.noiseBuf;
    const ff = this.ctx.createBiquadFilter(); ff.type = "bandpass";
    ff.frequency.setValueAtTime(240, t + 0.03); ff.frequency.exponentialRampToValueAtTime(780, t + 0.35);
    ff.frequency.exponentialRampToValueAtTime(180, t + 1.15); ff.Q.value = 0.85;
    const fg = this.ctx.createGain();
    fg.gain.setValueAtTime(0.01, t + 0.03); fg.gain.linearRampToValueAtTime(0.62, t + 0.16);
    fg.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
    fw.connect(ff); ff.connect(fg); fg.connect(this.master); fw.start(t + 0.03); fw.stop(t + 1.30);
  },

  playGasStationExplosion() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(78, t); sub.frequency.exponentialRampToValueAtTime(16, t + 1.85);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.88, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.1);
    sub.connect(sg); sg.connect(this.master); sub.start(t); sub.stop(t + 2.15);

    const roar = this.ctx.createBufferSource(); roar.buffer = this.noiseBuf;
    const rf = this.ctx.createBiquadFilter(); rf.type = "lowpass";
    rf.frequency.setValueAtTime(1950, t); rf.frequency.exponentialRampToValueAtTime(120, t + 2.4);
    const rg = this.ctx.createGain();
    rg.gain.setValueAtTime(0.82, t); rg.gain.exponentialRampToValueAtTime(0.001, t + 2.55);
    roar.connect(rf); rf.connect(rg); rg.connect(this.master); roar.start(t); roar.stop(t + 2.60);
  },

  playGhostEasterEgg(phase = "appear") {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;

    if (phase === "appear") {
      // Warm lush major-9th dreamy synth swell (Cmaj9: C4, E4, G4, B4, D5)
      const notes = [261.63, 329.63, 392.00, 493.88, 587.33];
      const padLp = this.ctx.createBiquadFilter(); padLp.type = "lowpass";
      padLp.frequency.setValueAtTime(420, t);
      padLp.frequency.exponentialRampToValueAtTime(2400, t + 1.4);
      padLp.frequency.exponentialRampToValueAtTime(980, t + 3.8);
      const padG = this.ctx.createGain();
      padG.gain.setValueAtTime(0.001, t);
      padG.gain.linearRampToValueAtTime(0.18, t + 1.15);
      padG.gain.setValueAtTime(0.16, t + 2.3);
      padG.gain.exponentialRampToValueAtTime(0.001, t + 4.1);
      padLp.connect(padG); padG.connect(this.master);

      notes.forEach((freq, idx) => {
        const o1 = this.ctx.createOscillator(); o1.type = "sine";
        o1.frequency.setValueAtTime(freq, t);
        const o2 = this.ctx.createOscillator(); o2.type = "triangle";
        o2.frequency.setValueAtTime(freq * (1.003 + idx * 0.0004), t);
        const og = this.ctx.createGain();
        og.gain.value = idx === 0 ? 0.34 : 0.22;
        o1.connect(og); o2.connect(og); og.connect(padLp);
        o1.start(t + idx * 0.06); o2.start(t + idx * 0.06);
        o1.stop(t + 4.2); o2.stop(t + 4.2);
      });
    } else if (phase === "flash") {
      // Bright crystalline fifth chime (G5 + D6 + octave sparkle G6)
      const chimeNotes = [[783.99, 0.16, 0.65], [1174.66, 0.13, 0.72], [1567.98, 0.07, 0.55]];
      chimeNotes.forEach(([freq, vol, dur], idx) => {
        const o = this.ctx.createOscillator(); o.type = "sine";
        o.frequency.setValueAtTime(freq, t + idx * 0.015);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t + idx * 0.015);
        g.gain.linearRampToValueAtTime(vol, t + idx * 0.015 + 0.009);
        g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.015 + dur);
        o.connect(g); g.connect(this.master);
        o.start(t + idx * 0.015); o.stop(t + idx * 0.015 + dur + 0.03);
      });
    } else if (phase === "overtake") {
      // Uplifting ethereal harmonic shimmer + sweeping stereo slipstream whoosh!
      const whoosh = this.ctx.createBufferSource(); whoosh.buffer = this.noiseBuf;
      const wf = this.ctx.createBiquadFilter(); wf.type = "bandpass";
      wf.frequency.setValueAtTime(280, t);
      wf.frequency.exponentialRampToValueAtTime(1950, t + 0.55);
      wf.frequency.exponentialRampToValueAtTime(420, t + 1.85);
      wf.Q.value = 1.6;
      const wg = this.ctx.createGain();
      wg.gain.setValueAtTime(0.001, t);
      wg.gain.linearRampToValueAtTime(0.32, t + 0.42);
      wg.gain.exponentialRampToValueAtTime(0.001, t + 1.95);
      whoosh.connect(wf); wf.connect(wg);
      if (this.ctx.createStereoPanner) {
        const pan = this.ctx.createStereoPanner();
        pan.pan.setValueAtTime(-0.85, t);
        pan.pan.linearRampToValueAtTime(0.85, t + 1.55);
        wg.connect(pan); pan.connect(this.master);
      } else {
        wg.connect(this.master);
      }
      whoosh.start(t); whoosh.stop(t + 2.0);

      // Ascending crystalline major-9th harmonic shimmer arpeggio
      const arp = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
      arp.forEach((freq, idx) => {
        const st = t + idx * 0.065;
        const o = this.ctx.createOscillator(); o.type = "sine";
        o.frequency.setValueAtTime(freq, st);
        const o2 = this.ctx.createOscillator(); o2.type = "triangle";
        o2.frequency.setValueAtTime(freq * 2.0, st);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.11, st + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, st + 1.65);
        const g2 = this.ctx.createGain(); g2.gain.value = 0.25;
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(this.master);
        o.start(st); o2.start(st); o.stop(st + 1.70); o2.stop(st + 1.70);
      });
    }
  },

  playCameraShutter() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 0.06);
  },

  updateMilitaryBuzzer(dt, dist, engineRunning, weather) {
    if (!this.started || this.muted) return;
    if (dist > 3000) { this._uvbCd = 0.5; return; }
    this._uvbCd = (this._uvbCd || 0) - dt;
    if (this._uvbCd > 0) return;
    this._uvbCd = 1.62; // Classic UVB-76 rhythmic 1.6s buzz cadence!

    const prox = Math.pow(Math.max(0, 1.0 - dist / 3000), 1.45);
    // Engine-off clarity boost: running engine masks 80% of the signal unless very close!
    const stealthMult = engineRunning ? (dist < 750 ? 0.34 : 0.16) : 1.0;
    const rainMask = (weather === "storm") ? 0.55 : (weather === "rain" ? 0.72 : 1.0);
    const vol = (0.025 + prox * 0.18) * stealthMult * rainMask;
    if (vol < 0.004) return;

    const t = this.ctx.currentTime;
    // Gritty Soviet AM shortwave buzzer (112 Hz fundamental + 225 Hz harmonic through narrow AM bandpass!)
    const osc1 = this.ctx.createOscillator(); osc1.type = "sawtooth"; osc1.frequency.value = 112;
    const osc2 = this.ctx.createOscillator(); osc2.type = "square";   osc2.frequency.value = 225;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 920 + prox * 380; flt.Q.value = 3.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.setValueAtTime(vol * 0.92, t + 0.78);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.88);
    osc1.connect(flt); osc2.connect(flt); flt.connect(g); g.connect(this.master);
    osc1.start(t); osc2.start(t); osc1.stop(t + 0.90); osc2.stop(t + 0.90);

    // Subtle AM shortwave carrier static hiss
    const nsrc = this.ctx.createBufferSource(); nsrc.buffer = this.noiseBuf;
    const nf = this.ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 1650; nf.Q.value = 2.6;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, t);
    ng.gain.linearRampToValueAtTime(vol * 0.42, t + 0.06);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
    nsrc.connect(nf); nf.connect(ng); ng.connect(this.master);
    nsrc.start(t); nsrc.stop(t + 1.18);
  },

  // v18.3 COLOSSAL 68m MECHA EARTHQUAKE FOOTSTEP BOOM + DOUBLE STEEL THUD + HYDRAULIC HISS!
  playMechaFootstep(prox = 0.5, isSprinting = false) {
    if (!this.ctx || !this.master || this.muted || prox <= 0.02) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const v = Math.min(1.65, (0.72 + prox * 0.95) * (isSprinting ? 1.18 : 1.0));

    // 1. Massive chest-shaking seismic sub-bass shockwave (54 Hz -> 14 Hz over 1.25s!)
    const sub1 = this.ctx.createOscillator(); sub1.type = "sine";
    sub1.frequency.setValueAtTime(56, now); sub1.frequency.exponentialRampToValueAtTime(14, now + 1.15);
    const sg1 = this.ctx.createGain();
    sg1.gain.setValueAtTime(0.001, now);
    sg1.gain.linearRampToValueAtTime(v * 1.42, now + 0.018);
    sg1.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    sub1.connect(sg1); sg1.connect(out); sub1.start(now); sub1.stop(now + 1.30);

    // 2. Second harmonic tectonic slam (96 Hz -> 22 Hz)
    const sub2 = this.ctx.createOscillator(); sub2.type = "triangle";
    sub2.frequency.setValueAtTime(98, now); sub2.frequency.exponentialRampToValueAtTime(22, now + 0.72);
    const sg2 = this.ctx.createGain();
    sg2.gain.setValueAtTime(v * 0.95, now); sg2.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    sub2.connect(sg2); sg2.connect(out); sub2.start(now); sub2.stop(now + 0.82);

    // 3. Colossal steel boot & ankle-lock heavy clank
    for (const [f0, f1, amp] of [[210, 68, 0.52], [380, 165, 0.26]]) {
      const cl = this.ctx.createOscillator(); cl.type = "triangle";
      cl.frequency.setValueAtTime(f0, now); cl.frequency.exponentialRampToValueAtTime(f1, now + 0.36);
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(v * amp, now); cg.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      cl.connect(cg); cg.connect(out); cl.start(now); cl.stop(now + 0.42);
    }

    // 4. Thunderous earth-shattering shock-roar & rolling dust wave (zero-GC)
    const nSrc = this._spawnWeaponNoise(now, 0.92, false, 1.0);
    if (nSrc) {
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
      lp.frequency.setValueAtTime(480, now); lp.frequency.exponentialRampToValueAtTime(68, now + 0.85);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(v * 0.98, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
      nSrc.connect(lp); lp.connect(ng); ng.connect(out);
    }

    // 5. Pneumatic shock-absorber release hiss (zero-GC)
    const hSrc = this._spawnWeaponNoise(now + 0.08, 0.60, false, 1.0);
    if (hSrc) {
      const hBp = this.ctx.createBiquadFilter(); hBp.type = "bandpass";
      hBp.frequency.setValueAtTime(1650, now + 0.10);
      hBp.frequency.exponentialRampToValueAtTime(460, now + 0.64);
      hBp.Q.value = 1.6;
      const hg = this.ctx.createGain();
      hg.gain.setValueAtTime(0.001, now + 0.08);
      hg.gain.linearRampToValueAtTime(v * 0.28, now + 0.16);
      hg.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
      hSrc.connect(hBp); hBp.connect(hg); hg.connect(this.master);
    }
  },

  // v18.3 HEAVY RESONANT HOLLOW-STEEL THUMP (When ramming or shooting a 68m Mecha!)
  playMechaMetalThump(strength = 0.8) {
    if (!this.ctx || !this.master || this.muted) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const v = Math.max(0.25, Math.min(1.35, strength));
    // Deep metallic bell-plate thump + dissonant thick armor harmonics
    for (const [f0, f1, dur, amp, tp] of [
      [115, 58, 0.72, 0.85, "triangle"],
      [242, 188, 0.56, 0.44, "sawtooth"],
      [418, 355, 0.42, 0.22, "sine"]
    ]) {
      const osc = this.ctx.createOscillator(); osc.type = tp;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f1, now + dur);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 950;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(v * amp, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.04);
      osc.connect(lp); lp.connect(g); g.connect(out);
      osc.start(now); osc.stop(now + dur + 0.06);
    }
    const nSrc = this._spawnWeaponNoise(now, 0.22, false, 1.0);
    if (nSrc) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 640; bp.Q.value = 1.4;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(v * 0.62, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.20);
      nSrc.connect(bp); bp.connect(ng); ng.connect(out);
    }
  },

  // v18.3 EERIE COLOSSAL MECHA VICTORY HORN (Modeled on 140A4's A1/A2/E3/Bb3 horn, pitched cavernous & haunting!)
  playMechaVictoryHorn(prox = 0.85) {
    if (!this.ctx || !this.master || this.muted || prox <= 0.02) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const dur = 4.6;
    const v = Math.min(1.25, 0.42 + prox * 0.85);
    // Exact 140A4 Schreckensfürst chord intervals (sub A, root A, detuned growl, fifth E, eerie dark Bb) lowered 20% for colossal 68m scale!
    const voices = [
      [44.0,  "sine",     0.95],
      [88.0,  "sawtooth", 0.55],
      [86.4,  "sawtooth", 0.52],
      [131.8, "sawtooth", 0.36],
      [186.5, "sawtooth", 0.28]
    ];
    const bell = this.ctx.createBiquadFilter(); bell.type = "lowpass";
    bell.frequency.setValueAtTime(240, now);
    bell.frequency.exponentialRampToValueAtTime(980, now + 0.65);
    bell.frequency.setValueAtTime(920, now + dur - 1.1);
    bell.frequency.exponentialRampToValueAtTime(180, now + dur);
    bell.Q.value = 2.6;
    const mg = this.ctx.createGain();
    mg.gain.setValueAtTime(0.001, now);
    mg.gain.linearRampToValueAtTime(v * 0.58, now + 0.45);
    mg.gain.setValueAtTime(v * 0.54, now + dur - 1.2);
    mg.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.15);
    bell.connect(mg); mg.connect(out);

    for (const [hz, type, amp] of voices) {
      const osc = this.ctx.createOscillator(); osc.type = type;
      osc.frequency.setValueAtTime(hz * 0.96, now);
      osc.frequency.linearRampToValueAtTime(hz, now + 0.38);
      osc.frequency.linearRampToValueAtTime(hz * 0.94, now + dur);
      const vg = this.ctx.createGain(); vg.gain.value = amp;
      osc.connect(vg); vg.connect(bell);
      osc.start(now); osc.stop(now + dur + 0.2);
    }
  },

  // v18.3 CARTOONISH PANCAKE SQUASH CRUNCH & 10-SECOND ELASTIC BOING REBOUND!
  playSquashCrunch() {
    if (!this.ctx || !this.master || this.muted) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
    osc.frequency.setValueAtTime(360, now); osc.frequency.exponentialRampToValueAtTime(48, now + 0.35);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.68, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g); g.connect(out); osc.start(now); osc.stop(now + 0.40);
    this.playMechaMetalThump(1.0);
  },

  playBoingRebound() {
    if (!this.ctx || !this.master || this.muted) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "triangle";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.28);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.42);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.56);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.55, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.60);
    osc.connect(g); g.connect(out); osc.start(now); osc.stop(now + 0.62);
  },

  // v18.1.3 CONTINUOUS PROXIMITY MECHA AUDIO (Reactor Hum, Stride-Coupled Hydraulic Servo Whirring, Gear Whine & Dormant Steel Groans!)
  _ensureMechaNodes() {
    if (this._mechaNodesReady || !this.ctx || !this.master) return;
    this._mechaNodesReady = true;

    // 1. Deep Nuclear/Diesel-Electric Reactor Hum
    this._mechaHumOsc1 = this.ctx.createOscillator(); this._mechaHumOsc1.type = "sine"; this._mechaHumOsc1.frequency.value = 44;
    this._mechaHumOsc2 = this.ctx.createOscillator(); this._mechaHumOsc2.type = "triangle"; this._mechaHumOsc2.frequency.value = 88;
    this._mechaHumLP = this.ctx.createBiquadFilter(); this._mechaHumLP.type = "lowpass"; this._mechaHumLP.frequency.value = 175;
    this._mechaHumGain = this.ctx.createGain(); this._mechaHumGain.gain.value = 0.0;
    this._mechaHumOsc1.connect(this._mechaHumLP);
    this._mechaHumOsc2.connect(this._mechaHumLP);
    this._mechaHumLP.connect(this._mechaHumGain);
    this._mechaHumGain.connect(this.master);
    this._mechaHumOsc1.start(); this._mechaHumOsc2.start();

    // 2. Heavy Hydraulic & Electric Servo Whirring (dual detuned oscillators through sweeping bandpass!)
    this._mechaServoOsc1 = this.ctx.createOscillator(); this._mechaServoOsc1.type = "sawtooth"; this._mechaServoOsc1.frequency.value = 170;
    this._mechaServoOsc2 = this.ctx.createOscillator(); this._mechaServoOsc2.type = "triangle"; this._mechaServoOsc2.frequency.value = 344;
    this._mechaServoBP = this.ctx.createBiquadFilter(); this._mechaServoBP.type = "bandpass"; this._mechaServoBP.frequency.value = 540; this._mechaServoBP.Q.value = 2.6;
    this._mechaServoGain = this.ctx.createGain(); this._mechaServoGain.gain.value = 0.0;
    this._mechaServoOsc1.connect(this._mechaServoBP);
    this._mechaServoOsc2.connect(this._mechaServoBP);
    this._mechaServoBP.connect(this._mechaServoGain);
    this._mechaServoGain.connect(this.master);
    this._mechaServoOsc1.start(); this._mechaServoOsc2.start();

    // 3. Precision Metallic Gear-Tooth Whine Harmonic
    this._mechaGearOsc = this.ctx.createOscillator(); this._mechaGearOsc.type = "sine"; this._mechaGearOsc.frequency.value = 620;
    this._mechaGearGain = this.ctx.createGain(); this._mechaGearGain.gain.value = 0.0;
    this._mechaGearOsc.connect(this._mechaGearGain);
    this._mechaGearGain.connect(this.master);
    this._mechaGearOsc.start();
  },

  updateMechaAmbience(dt, activeProx = 0, strideEffort = 0, isEngaging = false, dormantProx = 0) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    if (this.muted || (activeProx <= 0.01 && dormantProx <= 0.01)) {
      if (this._mechaNodesReady) {
        this._mechaHumGain.gain.setTargetAtTime(0.0, now, 0.18);
        this._mechaServoGain.gain.setTargetAtTime(0.0, now, 0.14);
        this._mechaGearGain.gain.setTargetAtTime(0.0, now, 0.14);
      }
      return;
    }

    if (activeProx > 0.01) {
      this._ensureMechaNodes();
      const p = Math.max(0, Math.min(1, activeProx));
      const load = Math.max(0, Math.min(1, strideEffort)) + (isEngaging ? 0.35 : 0);
      this._mechaAmbPhase = (this._mechaAmbPhase || 0) + dt;
      const pulse = 0.88 + 0.12 * Math.sin(this._mechaAmbPhase * 5.2);

      // Reactor hum swells smoothly with proximity
      this._mechaHumOsc1.frequency.setTargetAtTime(42 + load * 6, now, 0.12);
      this._mechaHumOsc2.frequency.setTargetAtTime(84 + load * 12, now, 0.12);
      this._mechaHumGain.gain.setTargetAtTime(0.24 * p * pulse, now, 0.12);

      // Heavy hydraulic servo whir rises & falls in lockstep with each 68m leg lift & knee swing!
      const servoHz = 148 + load * 135;
      this._mechaServoOsc1.frequency.setTargetAtTime(servoHz, now, 0.08);
      this._mechaServoOsc2.frequency.setTargetAtTime(servoHz * 2.02, now, 0.08);
      this._mechaServoBP.frequency.setTargetAtTime(420 + load * 520, now, 0.08);
      this._mechaServoGain.gain.setTargetAtTime((0.055 + load * 0.135) * p, now, 0.09);

      // High-precision steel gear-tooth whine during leg load or combat torso slewing
      this._mechaGearOsc.frequency.setTargetAtTime(560 + load * 310 + Math.sin(this._mechaAmbPhase * 8.5) * 18, now, 0.08);
      this._mechaGearGain.gain.setTargetAtTime((0.015 + load * 0.036) * p, now, 0.09);

      // Periodic pneumatic valve hiss & mechanical relay clunk when standing close!
      this._mechaValveCd = (this._mechaValveCd || 2.4) - dt;
      if (this._mechaValveCd <= 0 && p > 0.25) {
        this._mechaValveCd = 2.6 + Math.random() * 2.8;
        const vSrc = this._spawnWeaponNoise(now, 0.32, false, 1.0);
        if (vSrc) {
          const vBp = this.ctx.createBiquadFilter(); vBp.type = "bandpass";
          vBp.frequency.setValueAtTime(1950, now); vBp.frequency.exponentialRampToValueAtTime(780, now + 0.28);
          vBp.Q.value = 3.2;
          const vg = this.ctx.createGain();
          vg.gain.setValueAtTime(0.001, now);
          vg.gain.linearRampToValueAtTime(0.11 * p, now + 0.04);
          vg.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
          vSrc.connect(vBp); vBp.connect(vg); vg.connect(this.master);
        }
      }
    } else if (this._mechaNodesReady) {
      this._mechaHumGain.gain.setTargetAtTime(0.0, now, 0.18);
      this._mechaServoGain.gain.setTargetAtTime(0.0, now, 0.14);
      this._mechaGearGain.gain.setTargetAtTime(0.0, now, 0.14);
    }

    // Eerie hollow-steel creaking monument groan when standing underneath dormant EINHEIT-01 or EINHEIT-02!
    if (dormantProx > 0.15) {
      this._dormantGroanCd = (this._dormantGroanCd || 3.5) - dt;
      if (this._dormantGroanCd <= 0) {
        this._dormantGroanCd = 5.5 + Math.random() * 6.0;
        const gOsc = this.ctx.createOscillator(); gOsc.type = "sawtooth";
        const fStart = 68 + Math.random() * 28;
        gOsc.frequency.setValueAtTime(fStart, now);
        gOsc.frequency.exponentialRampToValueAtTime(fStart * 0.72, now + 1.85);
        const gBp = this.ctx.createBiquadFilter(); gBp.type = "bandpass"; gBp.frequency.value = 210; gBp.Q.value = 5.5;
        const gg = this.ctx.createGain();
        gg.gain.setValueAtTime(0.001, now);
        gg.gain.linearRampToValueAtTime(0.095 * dormantProx, now + 0.45);
        gg.gain.exponentialRampToValueAtTime(0.001, now + 1.90);
        gOsc.connect(gBp); gBp.connect(gg); gg.connect(this.master);
        gOsc.start(now); gOsc.stop(now + 1.95);
      }
    }
  },

  // v18.1 ZOLOTOY METROPOLIS URBAN AMBIENCE (Muffled Disco Beat, Crowd Chatter & City Horns!)
  updateCityAmbience(dt, cityProx = 0) {
    if (!this.started || !this.ctx || !this.master || this.muted || this.ambienceEnabled === false || cityProx <= 0.02) return;
    const now = this.ctx.currentTime;
    const amb = (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    const prox = Math.max(0, Math.min(1, cityProx)) * amb;

    this._cityBeatAccum = (this._cityBeatAccum || 0) + dt;
    const beatStep = 60 / 124 / 2;
    if (this._cityBeatAccum >= beatStep) {
      this._cityBeatAccum -= beatStep;
      this._cityStepIdx = ((this._cityStepIdx || 0) + 1) % 16;
      const step = this._cityStepIdx;
      if (step % 2 === 0) {
        const kOsc = this.ctx.createOscillator(); kOsc.type = "sine";
        kOsc.frequency.setValueAtTime(118, now); kOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
        const kG = this.ctx.createGain();
        kG.gain.setValueAtTime(0.11 * prox, now); kG.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        kOsc.connect(kG); kG.connect(this.master); kOsc.start(now); kOsc.stop(now + 0.17);
      }
      const notes = [110, 110, 130.8, 110, 146.8, 146.8, 164.8, 146.8, 98, 98, 110, 130.8, 87.3, 98, 110, 130.8];
      if (step % 2 === 1) {
        const bOsc = this.ctx.createOscillator(); bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(notes[step], now);
        const bLp = this.ctx.createBiquadFilter(); bLp.type = "lowpass"; bLp.frequency.value = 340 + prox * 260;
        const bG = this.ctx.createGain();
        bG.gain.setValueAtTime(0.068 * prox, now); bG.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
        bOsc.connect(bLp); bLp.connect(bG); bG.connect(this.master); bOsc.start(now); bOsc.stop(now + 0.22);
      }
      if (step === 0 || step === 8) {
        for (const f of (step === 0 ? [440, 523.25, 659.25] : [392, 493.88, 587.33])) {
          const cOsc = this.ctx.createOscillator(); cOsc.type = "sine";
          cOsc.frequency.setValueAtTime(f, now);
          const cG = this.ctx.createGain();
          cG.gain.setValueAtTime(0.020 * prox, now); cG.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
          cOsc.connect(cG); cG.connect(this.master); cOsc.start(now); cOsc.stop(now + 0.38);
        }
      }
    }

    this._cityChatCd = (this._cityChatCd || 0.7) - dt;
    if (this._cityChatCd <= 0) {
      this._cityChatCd = 0.55 + Math.random() * 0.90;
      const cSrc = this._spawnWeaponNoise(now, 0.65, false, 1.0);
      if (cSrc) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.value = 540 + Math.random() * 480; bp.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.052 * prox, now + 0.18);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
        cSrc.connect(bp); bp.connect(g); g.connect(this.master);
      }
    }

    this._cityHornCd = (this._cityHornCd || 3.2) - dt;
    if (this._cityHornCd <= 0) {
      this._cityHornCd = 4.2 + Math.random() * 6.8;
      const baseF = 340 + Math.random() * 140;
      const blasts = Math.random() < 0.48 ? 2 : 1;
      for (let b = 0; b < blasts; b++) {
        const t0 = now + b * 0.23;
        const dur = 0.16 + Math.random() * 0.18;
        for (const mult of [1.0, 1.25]) {
          const hOsc = this.ctx.createOscillator(); hOsc.type = "sawtooth";
          hOsc.frequency.setValueAtTime(baseF * mult, t0);
          const hLp = this.ctx.createBiquadFilter(); hLp.type = "lowpass"; hLp.frequency.value = 980;
          const hG = this.ctx.createGain();
          hG.gain.setValueAtTime(0.001, t0);
          hG.gain.linearRampToValueAtTime(0.036 * prox, t0 + 0.02);
          hG.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
          hOsc.connect(hLp); hLp.connect(hG); hG.connect(this.master);
          hOsc.start(t0); hOsc.stop(t0 + dur + 0.02);
        }
      }
    }
  },

  // v22.8 OSTROV TROPIKA LUSH ORGANIC SOUNDSCAPE (Soft Stereo Surf, Warm Filtered Cicada Swells,
  // Distant Tropical Birds/Tree-Frogs, Phrased Slendro Gamelan, Rare Passing Fishing Boats & Deep Geothermal Rumble)
  updateTropicalAmbience(dt, tropProx = 0, isNight = false, volcanoProx = 0, harborProx = 0, villageProx = 0) {
    if (!this.started || !this.ctx || !this.master || this.muted || this.ambienceEnabled === false || tropProx <= 0.02) return;
    const now = this.ctx.currentTime;
    const amb = (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    const prox = Math.max(0, Math.min(1, tropProx)) * amb;
    if (prox <= 0.01) return;

    const makePanDest = (panVal) => {
      if (!this.ctx.createStereoPanner) return this.master;
      const p = this.ctx.createStereoPanner();
      p.pan.setValueAtTime(Math.max(-0.85, Math.min(0.85, panVal)), now);
      p.connect(this.master);
      return p;
    };

    // 1. Soft Filtered-Noise Cicada Swells (warm organic shimmer, ZERO harsh 4.5kHz triangle beeps!)
    this._tropCicadaCd = (this._tropCicadaCd || 1.8) - dt;
    if (this._tropCicadaCd <= 0 && this.noiseBuf) {
      this._tropCicadaCd = (isNight ? 3.2 : 5.5) + Math.random() * (isNight ? 3.8 : 5.0);
      const dur = 1.6 + Math.random() * 1.4;
      const dest = makePanDest((Math.random() - 0.5) * 1.5);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isNight ? 3600 : 4100) + Math.random() * 750, now);
      bp.Q.value = 5.5;
      const am = this.ctx.createGain();
      am.gain.value = 0.72;
      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 9.0 + Math.random() * 5.0;
      const lfoD = this.ctx.createGain();
      lfoD.gain.value = 0.25;
      lfo.connect(lfoD); lfoD.connect(am.gain);
      const g = this.ctx.createGain();
      const peak = (isNight ? 0.014 : 0.008) * prox;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.45);
      g.gain.setValueAtTime(peak * 0.85, now + dur - 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(am); am.connect(g); g.connect(dest);
      src.start(now, this._worldNoiseOffset(dur), dur + 0.05);
      lfo.start(now); lfo.stop(now + dur + 0.05);
    }

    // 2. Spaced-Out Tropical Wildlife (Soft daytime jungle bird call / warm dusk-night tree-frog double-chirp)
    this._tropWildCd = (this._tropWildCd || 2.8) - dt;
    if (this._tropWildCd <= 0) {
      this._tropWildCd = (isNight ? 4.5 : 6.0) + Math.random() * 6.5;
      const dest = makePanDest((Math.random() - 0.5) * 1.6);
      if (isNight) {
        // Gentle 2-pulse tropical tree-frog chirp
        const pulses = Math.random() < 0.55 ? 2 : 1;
        const baseF = 580 + Math.random() * 190;
        for (let k = 0; k < pulses; k++) {
          const st = now + k * 0.24;
          const fOsc = this.ctx.createOscillator(); fOsc.type = "sine";
          fOsc.frequency.setValueAtTime(baseF, st);
          fOsc.frequency.exponentialRampToValueAtTime(baseF * 1.65, st + 0.09);
          const fg = this.ctx.createGain();
          fg.gain.setValueAtTime(0.0002, st);
          fg.gain.linearRampToValueAtTime(0.015 * prox, st + 0.025);
          fg.gain.exponentialRampToValueAtTime(0.0002, st + 0.13);
          fOsc.connect(fg); fg.connect(dest);
          fOsc.start(st); fOsc.stop(st + 0.15);
        }
      } else {
        // Warm melodic 2-note tropical bird call
        const b0 = 1280 + Math.random() * 520;
        for (const [off, fStart, fEnd, d] of [[0.0, b0, b0 * 1.28, 0.11], [0.16, b0 * 1.18, b0 * 0.92, 0.14]]) {
          const st = now + off;
          const o = this.ctx.createOscillator(); o.type = "sine";
          o.frequency.setValueAtTime(fStart, st);
          o.frequency.exponentialRampToValueAtTime(fEnd, st + d);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.0002, st);
          g.gain.linearRampToValueAtTime(0.014 * prox, st + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0002, st + d);
          o.connect(g); g.connect(dest);
          o.start(st); o.stop(st + d + 0.02);
        }
      }
    }

    // 3. Distant Phrased Gamelan Slendro Motif (3-4 gentle notes with long breathing pauses — never random plinking!)
    if (villageProx > 0.05) {
      this._tropGamelanCd = (this._tropGamelanCd || 3.5) - dt;
      if (this._tropGamelanCd <= 0) {
        this._tropGamelanCd = 6.5 + Math.random() * 7.5;
        const slendro = [293.66, 330.0, 392.0, 440.0, 523.25, 587.33];
        const dest = makePanDest((Math.random() - 0.5) * 1.2);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1450;
        lp.connect(dest);
        const noteCount = 3 + (Math.random() < 0.45 ? 1 : 0);
        let idx = Math.floor(Math.random() * slendro.length);
        for (let n = 0; n < noteCount; n++) {
          const st = now + n * (0.42 + Math.random() * 0.14);
          const f = slendro[idx];
          idx = (idx + (Math.random() < 0.6 ? 1 : slendro.length - 1)) % slendro.length;
          for (const [mult, amp, d] of [[1.0, 1.0, 1.85], [2.76, 0.18, 0.45]]) {
            const mOsc = this.ctx.createOscillator(); mOsc.type = "sine";
            mOsc.frequency.setValueAtTime(f * mult, st);
            const mg = this.ctx.createGain();
            mg.gain.setValueAtTime(0.0002, st);
            mg.gain.linearRampToValueAtTime(0.018 * villageProx * amb * amp, st + 0.015);
            mg.gain.exponentialRampToValueAtTime(0.0002, st + d);
            mOsc.connect(mg); mg.connect(lp);
            mOsc.start(st); mOsc.stop(st + d + 0.04);
          }
        }
      }
    }

    // 4. Rolling Tropical Surf & Occasional Distant Fishing-Boat Put-Put (NO relentless 0.19s sawtooth drill!)
    if (harborProx > 0.05) {
      this._tropWaveCd = (this._tropWaveCd || 1.2) - dt;
      if (this._tropWaveCd <= 0 && this.noiseBuf) {
        this._tropWaveCd = 3.8 + Math.random() * 2.8;
        const dur = 2.6 + Math.random() * 1.2;
        const dest = makePanDest((Math.random() - 0.5) * 1.3);
        const wSrc = this.ctx.createBufferSource(); wSrc.buffer = this.noiseBuf; wSrc.loop = true;
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(220, now);
        lp.frequency.linearRampToValueAtTime(520, now + dur * 0.38);
        lp.frequency.exponentialRampToValueAtTime(175, now + dur);
        const wg = this.ctx.createGain();
        wg.gain.setValueAtTime(0.0005, now);
        wg.gain.linearRampToValueAtTime(0.042 * harborProx * amb, now + dur * 0.35);
        wg.gain.exponentialRampToValueAtTime(0.0005, now + dur);
        wSrc.connect(lp); lp.connect(wg); wg.connect(dest);
        wSrc.start(now, this._worldNoiseOffset(dur), dur + 0.06);
      }

      // Soft, distant 5-pulse wooden boat diesel put-put drifting by occasionally
      this._tropBoatChugCd = (this._tropBoatChugCd || 5.0) - dt;
      if (this._tropBoatChugCd <= 0) {
        this._tropBoatChugCd = 9.0 + Math.random() * 8.0;
        const dest = makePanDest((Math.random() - 0.5) * 1.4);
        const pulses = 5 + Math.floor(Math.random() * 3);
        for (let k = 0; k < pulses; k++) {
          const st = now + k * 0.24;
          const envScale = Math.sin(((k + 0.5) / pulses) * Math.PI);
          const bOsc = this.ctx.createOscillator(); bOsc.type = "triangle";
          bOsc.frequency.setValueAtTime(56, st); bOsc.frequency.exponentialRampToValueAtTime(38, st + 0.11);
          const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 155;
          const bg = this.ctx.createGain();
          bg.gain.setValueAtTime(0.0005, st);
          bg.gain.linearRampToValueAtTime(0.018 * harborProx * amb * envScale, st + 0.02);
          bg.gain.exponentialRampToValueAtTime(0.0005, st + 0.14);
          bOsc.connect(lp); lp.connect(bg); bg.connect(dest);
          bOsc.start(st); bOsc.stop(st + 0.16);
        }
      }
    }

    // 5. Deep Breathing Geothermal Volcano Rumble near Gunung Api & Danau Merah (soft filtered noise, never repetitive hum!)
    if (volcanoProx > 0.05 && this.noiseBuf) {
      this._tropVolcCd = (this._tropVolcCd || 2.5) - dt;
      if (this._tropVolcCd <= 0) {
        this._tropVolcCd = 5.5 + Math.random() * 5.0;
        const dur = 3.2 + Math.random() * 1.6;
        const vSrc = this.ctx.createBufferSource(); vSrc.buffer = this.noiseBuf; vSrc.loop = true;
        const vlp = this.ctx.createBiquadFilter(); vlp.type = "lowpass";
        vlp.frequency.setValueAtTime(78, now);
        vlp.frequency.linearRampToValueAtTime(112, now + dur * 0.4);
        vlp.frequency.exponentialRampToValueAtTime(58, now + dur);
        vlp.Q.value = 1.4;
        const vg = this.ctx.createGain();
        vg.gain.setValueAtTime(0.0005, now);
        vg.gain.linearRampToValueAtTime(0.068 * volcanoProx * amb, now + dur * 0.35);
        vg.gain.exponentialRampToValueAtTime(0.0005, now + dur);
        vSrc.connect(vlp); vlp.connect(vg); vg.connect(this.master);
        vSrc.start(now, this._worldNoiseOffset(dur), dur + 0.06);
      }
    }
  },

  updateEnvironment(dt, info) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    if (this.ambienceEnabled === false) {
      this.windGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.hurrWindGain) this.hurrWindGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.hurrSubGain) this.hurrSubGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.dreadGain) this.dreadGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.riverGain) this.riverGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.sandGain) this.sandGain.gain.setTargetAtTime(0, t, 0.15);
      if (this.envSubGain) this.envSubGain.gain.setTargetAtTime(0, t, 0.15);
      return;
    }
    this.windPhase += dt * 0.45;
    const gust = 0.72 + 0.28 * Math.sin(this.windPhase) + 0.16 * Math.sin(this.windPhase * 2.3);

    const underwater = !!(info && info.underwater);
    this.isUnderwater = underwater;
    const masterCut = underwater ? 420 : (this.inCockpitAudio ? 760 : 3200);
    if (this.masterLP && !(this._concussionUntil && t < this._concussionUntil)) {
      this.masterLP.frequency.setTargetAtTime(masterCut, t, 0.10);
    }

    const alt = Math.max(0, (info && info.altitude) || 0);
    const spdKmh = (info && info.speedKmh) || 0;
    const weather = (info && info.weather) || "clear";
    const biomes = (info && info.biomes) || { mountains: 0, taiga: 0, desert: 0, volcanic: 0, rust: 1 };
    const riverDist = (info && typeof info.riverDist === "number") ? info.riverDist : 999;

    const wState = (window.__GAME__ && window.__GAME__.weather && window.__GAME__.weather.state) || null;
    let windBase = 0.020 + Math.min(0.06, alt / 3200) + Math.min(0.045, spdKmh / 2200);
    if (wState) {
      windBase += Math.min(0.11, (wState.windSpeed / 30) * 0.095);
    } else {
      if (weather === "hurricane") windBase += 0.105;
      else if (weather === "storm") windBase += 0.075;
      else if (weather === "snow" || weather === "rain") windBase += 0.032;
    }
    if (biomes.desert > 0.45) windBase += 0.024;
    const hurrEff = info && info.hurricaneEffect;
    const hurrInt = Math.max(0, Math.min(1, (info && typeof info.hurricaneIntensity === "number")
      ? info.hurricaneIntensity : ((hurrEff && hurrEff.active) ? (hurrEff.intensity || 0) : 0)));
    const inEye = !!((info && info.inEye) || (hurrEff && hurrEff.active && hurrEff.inEye));
    const seaDread = Math.max(0, Math.min(1, (info && typeof info.seaDread === "number") ? info.seaDread : 0));

    if (inEye) windBase = 0.012;
    if (underwater) windBase = 0.008;

    const effGust = wState ? (0.55 * gust + 0.45 * (wState.gust || 1.0)) : gust;
    const windFreq = 240 + Math.min(340, alt * 0.8 + spdKmh * 1.4) + Math.sin(this.windPhase * 1.3) * 65;
    this.windFilter.frequency.setTargetAtTime(windFreq, t, 0.15);
    this.windGain.gain.setTargetAtTime(Math.min(0.16, windBase * effGust), t, 0.18);

    // Layer 1: Apocalyptic Hurricane Roar (freight-train eyewall pressure + howling gale + eerie whistling shriek; dead hush inside Eye!)
    if (this.hurrWindGain && this.hurrSubGain) {
      if (inEye) {
        this.hurrWindBP.frequency.setTargetAtTime(175, t, 0.25);
        this.hurrWindBP.Q.setTargetAtTime(1.5, t, 0.25);
        this.hurrWindGain.gain.setTargetAtTime(0.015, t, 0.28);
        this.hurrSubLP.frequency.setTargetAtTime(68, t, 0.25);
        this.hurrSubGain.gain.setTargetAtTime(0.045, t, 0.28);
        if (this.hurrShriekGain) this.hurrShriekGain.gain.setTargetAtTime(0.008, t, 0.28);
        if (this.rainGain) this.rainGain.gain.setTargetAtTime(0.012, t, 0.30);
      } else if (hurrInt > 0.01 || weather === "hurricane") {
        const hLvl = Math.max(hurrInt, weather === "hurricane" ? 0.65 : 0);
        const swell = 0.72 + 0.28 * Math.sin(this.windPhase * 1.15) + 0.14 * Math.sin(this.windPhase * 3.7);
        const howlFreq = 220 + hLvl * 490 + Math.sin(this.windPhase * 1.9) * (120 * hLvl) + Math.sin(this.windPhase * 4.8) * (48 * hLvl);
        this.hurrWindBP.frequency.setTargetAtTime(underwater ? 145 : howlFreq, t, 0.12);
        this.hurrWindBP.Q.setTargetAtTime(1.6 + hLvl * 2.4, t, 0.16);
        this.hurrWindGain.gain.setTargetAtTime((underwater ? 0.05 : 0.38) * hLvl * Math.max(0.55, swell), t, 0.15);
        this.hurrSubLP.frequency.setTargetAtTime(75 + hLvl * 115 + Math.sin(this.windPhase * 0.85) * 24, t, 0.16);
        this.hurrSubGain.gain.setTargetAtTime((underwater ? 0.11 : 0.42) * hLvl * Math.max(0.65, swell), t, 0.16);
        if (this.hurrShriekGain && this.hurrShriekBP) {
          const shriekF = 640 + hLvl * 580 + Math.sin(this.windPhase * 2.65) * 185 + Math.cos(this.windPhase * 5.9) * 75;
          this.hurrShriekBP.frequency.setTargetAtTime(underwater ? 240 : shriekF, t, 0.11);
          this.hurrShriekBP.Q.setTargetAtTime(5.5 + hLvl * 4.5, t, 0.15);
          this.hurrShriekGain.gain.setTargetAtTime((underwater ? 0.01 : 0.14) * hLvl * Math.max(0.25, swell), t, 0.14);
        }
      } else {
        this.hurrWindGain.gain.setTargetAtTime(0.0, t, 0.25);
        this.hurrSubGain.gain.setTargetAtTime(0.0, t, 0.25);
        if (this.hurrShriekGain) this.hurrShriekGain.gain.setTargetAtTime(0.0, t, 0.25);
      }
    }

    // Layer 2: Abyssal Sea Dread Drone (~38-54 Hz beating thalassophobia oscillators)
    if (this.dreadGain && this.dreadOsc1 && this.dreadOsc2) {
      this.dreadPhase = (this.dreadPhase || 0) + dt * (0.34 + seaDread * 0.58);
      if (seaDread > 0.15) {
        const dNorm = Math.min(1.0, (seaDread - 0.15) / 0.85);
        const fBase = 39.5 + dNorm * 9.5 + Math.sin(this.dreadPhase) * 3.4;
        const beatHz = 0.72 + dNorm * 1.48;
        this.dreadOsc1.frequency.setTargetAtTime(fBase, t, 0.20);
        this.dreadOsc2.frequency.setTargetAtTime(fBase + beatHz, t, 0.20);
        this.dreadLP.frequency.setTargetAtTime(92 + dNorm * 86, t, 0.22);
        this.dreadGain.gain.setTargetAtTime(dNorm * (underwater ? 0.24 : 0.18), t, 0.24);
      } else {
        this.dreadGain.gain.setTargetAtTime(0.0, t, 0.30);
      }
    }

    const riverProx = Math.max(0, 1.0 - riverDist / 120.0);
    const riverVol = underwater ? 0.11 : (riverProx * riverProx * 0.085);
    this.riverFilter.frequency.setTargetAtTime(underwater ? 320 : (620 + Math.sin(this.windPhase * 3.1) * 140), t, 0.12);
    this.riverGain.gain.setTargetAtTime(riverVol, t, 0.16);

    const inDesert = (biomes.desert > 0.30) && !underwater;
    const wyrmDist = (info && typeof info.sandwormDist === "number") ? info.sandwormDist : 9999;
    const wyrmActive = !!(info && info.sandwormActive);
    const wyrmProx = (wyrmActive && wyrmDist < 380) ? Math.pow(Math.max(0, 1.0 - wyrmDist / 380), 1.45) : 0;

    const sandVol = (inDesert ? (0.022 + biomes.desert * 0.028 * gust) : 0) + wyrmProx * 0.24;
    const sandFreq = 1350 - wyrmProx * 780 + Math.sin(this.windPhase * 5.2) * (90 + wyrmProx * 140);
    this.sandFilter.frequency.setTargetAtTime(Math.max(360, sandFreq), t, 0.12);
    this.sandGain.gain.setTargetAtTime(Math.min(0.28, sandVol), t, 0.14);

    const volcVol = biomes.volcanic > 0.30 ? (biomes.volcanic * 0.075) : 0;
    const wyrmBass = wyrmProx * 0.18;
    const subVol = underwater ? 0.095 : Math.max(volcVol, wyrmBass);
    const subFreq = underwater ? 64 : (wyrmBass > volcVol ? (34 + wyrmProx * 18) : (42 + Math.sin(this.windPhase * 1.8) * 6));
    this.envSubOsc.frequency.setTargetAtTime(subFreq, t, 0.16);
    this.envSubGain.gain.setTargetAtTime(subVol, t, 0.16);

    const inSanctuary = !!(info && info.inSanctuary);
    const threatNear = !!(info && info.threatNear);
    // Birds go DEAD SILENT when a cryptid is stalking nearby or a hurricane/abyssal threat looms!
    if (!underwater && !threatNear && hurrInt < 0.1 && seaDread < 0.2 && (weather === "clear" || weather === "overcast")) {
      if (!(info && info.isNight) && (biomes.taiga > 0.28 || biomes.rust > 0.45 || inSanctuary)) {
        this.birdTimer -= dt;
        if (this.birdTimer <= 0) {
          this.birdTimer = 6.5 + Math.random() * 11.0;
          this._playForestChirp();
        }
      } else if (info && info.isNight && spdKmh < 35 && alt < 95 && biomes.mountains < 0.55) {
        // Gentle night cricket pulse on quiet rural/forest nights!
        this._cricketTimer = (this._cricketTimer || 4.0) - dt;
        if (this._cricketTimer <= 0) {
          this._cricketTimer = 4.2 + Math.random() * 5.8;
          this._playNightCrickets();
        }
      }
    }

    // Random atmospheric eerie cave / hollow metal / distant forest / wind-chime ambience!
    // (Never plays inside Fat Ape's peaceful farm sanctuary!)
    if (!underwater && !inSanctuary) {
      this.eerieTimer -= dt * ((info && info.isNight) ? 1.5 : 0.85);
      if (this.eerieTimer <= 0) {
        this.eerieTimer = 20.0 + Math.random() * 28.0;
        this.playRandomAtmosphericCue(biomes, !!(info && info.isNight));
      }
    }
  },

  // Gentle rhythmic Siberian night crickets (low CPU, filtered sine pulses!)
  _playNightCrickets() {
    if (!this.started || this.muted || this.ambienceEnabled === false) return;
    const t = this.ctx.currentTime;
    const amb = (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    const dest = this.ctx.createStereoPanner ? (() => {
      const p = this.ctx.createStereoPanner();
      p.pan.setValueAtTime((Math.random() - 0.5) * 1.5, t);
      p.connect(this.master);
      return p;
    })() : this.master;
    const chirps = 3 + Math.floor(Math.random() * 3);
    const baseF = 3850 + Math.random() * 480;
    for (let i = 0; i < chirps; i++) {
      const st = t + i * 0.14;
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseF, st);
      osc.frequency.linearRampToValueAtTime(baseF + 140, st + 0.055);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, st);
      g.gain.linearRampToValueAtTime(0.011 * amb, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.085);
      osc.connect(g); g.connect(dest);
      osc.start(st); osc.stop(st + 0.09);
    }
  },

  // Random eerie Minecraft-cave-style ambient cues (some random spooks, some biome atmosphere!)
  playRandomAtmosphericCue(biomes, isNight) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const roll = Math.random();

    if (roll < 0.28) {
      // 1. Hollow Cavernous Metallic Resonance (classic eerie cave sound!)
      const base = 110 + Math.random() * 90;
      const freqs = [base, base * 1.414, base * 1.89];
      freqs.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.82, t + 3.4);
        const flt = this.ctx.createBiquadFilter();
        flt.type = "bandpass"; flt.frequency.value = f * 1.2; flt.Q.value = 6.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0005, t);
        g.gain.linearRampToValueAtTime(0.032 / (idx + 1), t + 0.85);
        g.gain.exponentialRampToValueAtTime(0.0005, t + 3.5);
        osc.connect(flt); flt.connect(g); g.connect(this.master);
        osc.start(t); osc.stop(t + 3.6);
      });
    } else if (roll < 0.54) {
      // 2. Distant Forest Wood-Knock / Hollow Branch Snap
      const knocks = 1 + Math.floor(Math.random() * 2);
      for (let i = 0; i < knocks; i++) {
        const st = t + i * (0.28 + Math.random() * 0.25);
        const osc = this.ctx.createOscillator(); osc.type = "triangle";
        osc.frequency.setValueAtTime(240 + Math.random() * 120, st);
        osc.frequency.exponentialRampToValueAtTime(68, st + 0.14);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.065, st); g.gain.exponentialRampToValueAtTime(0.0008, st + 0.16);
        osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(st); osc.stop(st + 0.18);
      }
    } else if (roll < 0.78) {
      // 3. Ghostly Blowing Canyon Wind-Flute / Whisper
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.Q.value = 11.0;
      const f0 = 380 + Math.random() * 340;
      flt.frequency.setValueAtTime(f0, t);
      flt.frequency.linearRampToValueAtTime(f0 * (Math.random() < 0.5 ? 0.72 : 1.28), t + 2.6);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, t);
      g.gain.linearRampToValueAtTime(0.048, t + 0.9);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 2.8);
      src.connect(flt); flt.connect(g); g.connect(this.master);
      src.start(t); src.stop(t + 2.9);
    } else {
      // 4. Deep Distant Subterranean Groan / Settling Earth
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(58, t); osc.frequency.exponentialRampToValueAtTime(34, t + 2.5);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(isNight ? 0.09 : 0.055, t + 0.6);
      g.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t); osc.stop(t + 2.7);
    }
  },

  // PURPOSEFUL STAGED CRYPTID CUES (Players learn to recognize these without HUD text!)
  playStagedCue(cueType, intensity = 0.5) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const vol = Math.max(0.05, Math.min(1.0, intensity));

    if (cueType === "siren_static") {
      // Noticeably louder haunting broken radio static + twin warbling siren horns cutting through rain & engines!
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1080; flt.Q.value = 2.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24 * vol, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(t); src.stop(t + 1.6);

      // Dual dissonant air-raid siren warble!
      for (const detuneRatio of [1.0, 1.185]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(340 * detuneRatio, t + 0.08);
        osc.frequency.linearRampToValueAtTime(560 * detuneRatio, t + 0.95);
        osc.frequency.linearRampToValueAtTime(300 * detuneRatio, t + 1.95);
        const oflt = this.ctx.createBiquadFilter(); oflt.type = "bandpass"; oflt.frequency.value = 780; oflt.Q.value = 1.6;
        const og = this.ctx.createGain();
        og.gain.setValueAtTime(0.001, t + 0.08);
        og.gain.linearRampToValueAtTime(0.22 * vol, t + 0.55);
        og.gain.exponentialRampToValueAtTime(0.001, t + 2.05);
        osc.connect(oflt); oflt.connect(og); og.connect(this.master);
        osc.start(t + 0.08); osc.stop(t + 2.10);
      }
    } else if (cueType === "sand_tremor") {
      // Faint subterranean rhythmic bass pulse + shifting sand hiss (Sandwyrm closing in!)
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(44, t); osc.frequency.exponentialRampToValueAtTime(28, t + 1.2);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.28 * vol, t + 0.25);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.25);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t); osc.stop(t + 1.3);
    } else if (cueType === "trex_stomp") {
      // Heavy rhythmic Jurassic ground-shaking thud!
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(76, t); osc.frequency.exponentialRampToValueAtTime(24, t + 0.34);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t); osc.stop(t + 0.40);
    } else if (cueType === "frost_chime") {
      // Brittle crystalline ice crackle (Abominable Snowman stalking!)
      [1180, 1480, 960].forEach((f, idx) => {
        const st = t + idx * 0.14;
        const osc = this.ctx.createOscillator(); osc.type = "sine"; osc.frequency.value = f;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st); g.gain.linearRampToValueAtTime(0.04 * vol, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.45);
        osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(st); osc.stop(st + 0.48);
      });
    } else if (cueType === "godzilla_stomp") {
      // Mountain-shaking Kaiju footfall: sub-bass seismic drop + snow/rock crunch + alpine valley echo!
      const echoDest = this.shEchoIn || this.master;
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(68, t); osc.frequency.exponentialRampToValueAtTime(18, t + 0.78);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.005, t);
      g.gain.linearRampToValueAtTime(Math.min(0.95, 0.78 * vol), t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.88);
      osc.connect(g); g.connect(this.weaponBus || this.master); g.connect(echoDest);
      osc.start(t); osc.stop(t + 0.92);
      if (this.noiseBuf) {
        const cr = this.ctx.createBufferSource(); cr.buffer = this.noiseBuf;
        const cf = this.ctx.createBiquadFilter(); cf.type = "lowpass"; cf.frequency.setValueAtTime(420, t); cf.frequency.exponentialRampToValueAtTime(95, t + 0.65);
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(Math.min(0.65, 0.48 * vol), t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
        cr.connect(cf); cf.connect(cg); cg.connect(this.master); cg.connect(echoDest);
        cr.start(t); cr.stop(t + 0.72);
      }
    } else if (cueType === "godzilla_hum") {
      // Deep ominous nuclear-reactor dorsal pulse + Geiger crackle resonating through the snow peaks!
      const echoDest = this.shEchoIn || this.master;
      for (const [f0, f1, amp] of [[54, 72, 0.42], [108, 148, 0.24]]) {
        const osc = this.ctx.createOscillator(); osc.type = "triangle";
        osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + 1.1); osc.frequency.exponentialRampToValueAtTime(f0 * 0.9, t + 2.1);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(amp * vol, t + 0.55); g.gain.exponentialRampToValueAtTime(0.001, t + 2.15);
        osc.connect(g); g.connect(this.master); g.connect(echoDest);
        osc.start(t); osc.stop(t + 2.2);
      }
      // Subtle Geiger radiation clicks
      for (let k = 0; k < 5; k++) {
        const kt = t + 0.15 + k * (0.28 + Math.random() * 0.16);
        const ck = this.ctx.createOscillator(); ck.type = "square"; ck.frequency.value = 2600 + Math.random() * 900;
        const cg = this.ctx.createGain(); cg.gain.setValueAtTime(0.14 * vol, kt); cg.gain.exponentialRampToValueAtTime(0.001, kt + 0.014);
        ck.connect(cg); cg.connect(this.master); ck.start(kt); ck.stop(kt + 0.018);
      }
    } else if (cueType === "yeti_breath") {
      // Deep heavy guttural forest snort/branch crack
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 340;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.16 * vol, t + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(t); src.stop(t + 0.9);
    }
  },

  playGlassShatter() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 5; i++) {
      const st = t + i * 0.028;
      const osc = this.ctx.createOscillator(); osc.type = "triangle";
      osc.frequency.setValueAtTime(1400 + Math.random() * 1100, st);
      osc.frequency.exponentialRampToValueAtTime(520, st + 0.08);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(st); osc.stop(st + 0.10);
    }
  },

  playSheepBleat() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
    osc.frequency.setValueAtTime(320 + Math.random() * 70, t);
    osc.frequency.linearRampToValueAtTime(255, t + 0.42);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 24;
    const lfoG = this.ctx.createGain(); lfoG.gain.value = 26;
    lfo.connect(lfoG); lfoG.connect(osc.frequency);
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 880; flt.Q.value = 2.4;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.11, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); lfo.start(t); osc.stop(t + 0.50); lfo.stop(t + 0.50);
  },

  playFatApeRage() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    // Colossal booming bass thunder + angry horn bellow!
    const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
    osc.frequency.setValueAtTime(135, t); osc.frequency.exponentialRampToValueAtTime(48, t + 1.3);
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 480;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.42, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 1.4);
  },

  _playForestChirp() {
    if (!this.started || this.muted || this.ambienceEnabled === false) return;
    const t = this.ctx.currentTime;
    const amb = (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    const baseOut = this.weaponBus || this.master;
    const dest = this.ctx.createStereoPanner ? (() => {
      const p = this.ctx.createStereoPanner();
      p.pan.setValueAtTime((Math.random() - 0.5) * 1.5, t);
      p.connect(baseOut);
      return p;
    })() : baseOut;
    const base = 1450 + Math.random() * 650;
    const notes = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < notes; i++) {
      const st = t + i * 0.11;
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * (i % 2 === 0 ? 1.24 : 0.88), st + 0.075);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.022 * amb, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.085);
      osc.connect(g); g.connect(dest); osc.start(st); osc.stop(st + 0.09);
    }
  },

  playTireBlowout() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "triangle";
    osc.frequency.setValueAtTime(165, t); osc.frequency.exponentialRampToValueAtTime(34, t + 0.16);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.46, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(og); og.connect(this.master); osc.start(t); osc.stop(t + 0.20);

    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
    flt.frequency.setValueAtTime(1400, t); flt.frequency.exponentialRampToValueAtTime(750, t + 0.85); flt.Q.value = 1.6;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.38, t); ng.gain.exponentialRampToValueAtTime(0.14, t + 0.18);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.92);
    src.connect(flt); flt.connect(ng); ng.connect(this.master); src.start(t); src.stop(t + 0.95);
  },

  // Deep roaring alpine avalanche rumble
  playAvalancheRumble(intensity = 1.0) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const dur = 5.2;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const lp = this.ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(150, t);
    lp.frequency.exponentialRampToValueAtTime(62, t + dur);
    lp.Q.value = 1.6;
    const g = this.ctx.createGain();
    const peak = Math.min(0.55, 0.34 * intensity);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.45);
    g.gain.setValueAtTime(peak * 0.85, t + 2.4);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(lp); lp.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.08);
  },

  playCryptidSound(kind) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    if (kind === "yeti") {
      // Primal echoing Taiga sasquatch howl + chest-thump sub-growl!
      const echoDest = this.shEchoIn || this.master;
      for (const [f0, f1, f2, vol] of [[210, 145, 62, 0.52], [105, 72, 38, 0.48]]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(f1, t + 0.45); osc.frequency.exponentialRampToValueAtTime(f2, t + 1.35);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = f0 * 1.9; flt.Q.value = 2.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(vol, t + 0.14); g.gain.exponentialRampToValueAtTime(0.001, t + 1.42);
        osc.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest); osc.start(t); osc.stop(t + 1.48);
      }
    } else if (kind === "snowman") {
      // Glacier-cracking alpine cryo-shriek + howling blizzard formant + mountain echo!
      const echoDest = this.shEchoIn || this.master;
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.Q.value = 3.8;
        flt.frequency.setValueAtTime(1180, t); flt.frequency.exponentialRampToValueAtTime(340, t + 1.55);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.62, t + 0.16); g.gain.exponentialRampToValueAtTime(0.001, t + 1.65);
        src.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest); src.start(t); src.stop(t + 1.70);
      }
      const iceOsc = this.ctx.createOscillator(); iceOsc.type = "triangle";
      iceOsc.frequency.setValueAtTime(620, t); iceOsc.frequency.exponentialRampToValueAtTime(140, t + 1.35);
      const ig = this.ctx.createGain();
      ig.gain.setValueAtTime(0.01, t); ig.gain.linearRampToValueAtTime(0.42, t + 0.12); ig.gain.exponentialRampToValueAtTime(0.001, t + 1.40);
      iceOsc.connect(ig); ig.connect(this.master); ig.connect(echoDest); iceOsc.start(t); iceOsc.stop(t + 1.45);
    } else if (kind === "sandworm") {
      // Colossal subterranean seismic breach: sub-bass drop + cascading sand roar + grinding chitin rasp!
      const sub = this.ctx.createOscillator(); sub.type = "triangle";
      sub.frequency.setValueAtTime(64, t); sub.frequency.exponentialRampToValueAtTime(22, t + 2.1);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.01, t); sg.gain.linearRampToValueAtTime(0.68, t + 0.18); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      sub.connect(sg); sg.connect(this.weaponBus || this.master); sub.start(t); sub.stop(t + 2.25);

      const rasp = this.ctx.createOscillator(); rasp.type = "sawtooth";
      rasp.frequency.setValueAtTime(118, t); rasp.frequency.exponentialRampToValueAtTime(42, t + 1.6);
      const rf = this.ctx.createBiquadFilter(); rf.type = "bandpass"; rf.frequency.setValueAtTime(240, t); rf.frequency.exponentialRampToValueAtTime(95, t + 1.6); rf.Q.value = 2.4;
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.01, t); rg.gain.linearRampToValueAtTime(0.32, t + 0.12); rg.gain.exponentialRampToValueAtTime(0.001, t + 1.7);
      rasp.connect(rf); rf.connect(rg); rg.connect(this.weaponBus || this.master); rasp.start(t); rasp.stop(t + 1.75);

      if (this.noiseBuf) {
        const sand = this.ctx.createBufferSource(); sand.buffer = this.noiseBuf; sand.loop = true;
        const sf = this.ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.setValueAtTime(780, t); sf.frequency.exponentialRampToValueAtTime(220, t + 2.0); sf.Q.value = 0.9;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.01, t); ng.gain.linearRampToValueAtTime(0.46, t + 0.15); ng.gain.exponentialRampToValueAtTime(0.001, t + 2.1);
        sand.connect(sf); sf.connect(ng); ng.connect(this.master); sand.start(t); sand.stop(t + 2.15);
      }
    } else if (kind === "sirenhead") {
      // BROKEN CHICAGO-SIREN TRITONE SHRIEK + FOREST ECHO!
      const echoDest = this.shEchoIn || this.master;
      for (const [f0, fPeak, fEnd] of [[245, 720, 210], [344, 995, 285]]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(fPeak, t + 0.85);
        osc.frequency.linearRampToValueAtTime(fPeak * 0.93, t + 1.35);
        osc.frequency.exponentialRampToValueAtTime(fEnd, t + 2.45);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1120; flt.Q.value = 1.65;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t);
        g.gain.linearRampToValueAtTime(0.86, t + 0.16);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2.55);
        osc.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest);
        osc.start(t); osc.stop(t + 2.60);
      }
      if (this.noiseBuf) {
        const stat = this.ctx.createBufferSource(); stat.buffer = this.noiseBuf; stat.loop = true;
        const sf = this.ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 1420; sf.Q.value = 2.0;
        const sg = this.ctx.createGain();
        sg.gain.setValueAtTime(0.24, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
        stat.connect(sf); sf.connect(sg); sg.connect(this.master); sg.connect(echoDest); stat.start(t); stat.stop(t + 2.25);
      }
    } else if (kind === "siren_sonic_blast") {
      // OVERLOADED PA MEGAPHONE SHOCKWAVE + EAS SCREECH + SUB-BASS DROP + FOREST ECHO!
      const echoDest = this.shEchoIn || this.master;
      for (const [f0, f1] of [[240, 860], [342, 1210], [92, 36]]) {
        const osc = this.ctx.createOscillator(); osc.type = f0 < 120 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f1, t + 0.38);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.68, t + 2.55);
        const flt = this.ctx.createBiquadFilter(); flt.type = f0 < 120 ? "lowpass" : "bandpass"; flt.frequency.value = f0 < 120 ? 180 : 1280; flt.Q.value = 1.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t);
        g.gain.linearRampToValueAtTime(0.95, t + 0.08);
        g.gain.linearRampToValueAtTime(0.68, t + 1.4);
        g.gain.exponentialRampToValueAtTime(0.001, t + 2.65);
        osc.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest);
        osc.start(t); osc.stop(t + 2.70);
      }
      if (this.noiseBuf) {
        const nsrc = this.ctx.createBufferSource(); nsrc.buffer = this.noiseBuf; nsrc.loop = true;
        const nf = this.ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 1350; nf.Q.value = 1.5;
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.48, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
        nsrc.connect(nf); nf.connect(ng); ng.connect(this.master); ng.connect(echoDest); nsrc.start(t); nsrc.stop(t + 2.25);
      }
      if (this.playSirenHeadAnalogBurst) this.playSirenHeadAnalogBurst("eas_header", 0.95, 0);
    } else if (kind === "moroz_shriek") {
      // MOROZ-WRAITH: Nightmare FM-gargled split-jaw scream + distorted horror clipping + sub-zero ice crack!
      const echoDest = this.shEchoIn || this.master;
      // Analog horror wave-shaper distortion bus
      const shaper = this.ctx.createWaveShaper();
      if (!this._morozCurve) {
        this._morozCurve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
          const x = (i * 2) / 256 - 1;
          this._morozCurve[i] = Math.tanh(x * 4.8);
        }
      }
      shaper.curve = this._morozCurve;
      const shaperOut = this.ctx.createGain();
      shaperOut.gain.setValueAtTime(0.72, t);
      shaper.connect(shaperOut); shaperOut.connect(this.master); shaperOut.connect(echoDest);

      // Ragged 42Hz vocal-cord FM modulator (turns clean oscillators into a tearing, gargling throat!)
      const lfo = this.ctx.createOscillator(); lfo.type = "sawtooth";
      lfo.frequency.setValueAtTime(46, t); lfo.frequency.linearRampToValueAtTime(24, t + 2.1);
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(165, t); lfoGain.gain.exponentialRampToValueAtTime(45, t + 2.1);
      lfo.connect(lfoGain); lfo.start(t); lfo.stop(t + 2.25);

      // Dissonant minor-second / tritone shrieking chords
      for (const [f0, f1, f2, vol] of [[1580, 2520, 380, 0.58], [1495, 2340, 355, 0.52], [720, 1210, 190, 0.48]]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f0, t);
        osc.frequency.exponentialRampToValueAtTime(f1, t + 0.22);
        osc.frequency.linearRampToValueAtTime(f1 * 0.91, t + 0.65);
        osc.frequency.exponentialRampToValueAtTime(f2, t + 2.15);
        lfoGain.connect(osc.frequency);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
        flt.frequency.setValueAtTime(1850, t); flt.frequency.exponentialRampToValueAtTime(620, t + 2.1); flt.Q.value = 2.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(vol, t + 0.05);
        g.gain.setValueAtTime(vol * 0.88, t + 0.85); g.gain.exponentialRampToValueAtTime(0.001, t + 2.25);
        osc.connect(flt); flt.connect(g); g.connect(shaper);
        osc.start(t); osc.stop(t + 2.3);
      }
      // Chest-rattling permafrost crack sub-drop
      const sub = this.ctx.createOscillator(); sub.type = "triangle";
      sub.frequency.setValueAtTime(84, t); sub.frequency.exponentialRampToValueAtTime(22, t + 1.9);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.01, t); sg.gain.linearRampToValueAtTime(0.75, t + 0.06); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.0);
      sub.connect(sg); sg.connect(this.master); sg.connect(echoDest); sub.start(t); sub.stop(t + 2.05);

      // Razor-sharp tearing ice-shatter breath noise
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.Q.value = 3.2;
        flt.frequency.setValueAtTime(3100, t); flt.frequency.exponentialRampToValueAtTime(420, t + 2.1);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.68, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 2.15);
        src.connect(flt); flt.connect(g); g.connect(shaper); src.start(t); src.stop(t + 2.2);
      }
    } else if (kind === "moroz_whisper") {
      // Uncanny ragged stalker breathing + dread sub-drone + warped Soviet numbers-station static
      const echoDest = this.shEchoIn || this.master;
      // Dread 34Hz sub-drone
      const dread = this.ctx.createOscillator(); dread.type = "sine";
      dread.frequency.setValueAtTime(36, t); dread.frequency.linearRampToValueAtTime(29, t + 2.4);
      const dg = this.ctx.createGain();
      dg.gain.setValueAtTime(0.001, t); dg.gain.linearRampToValueAtTime(0.42, t + 0.5); dg.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
      dread.connect(dg); dg.connect(this.master); dread.start(t); dread.stop(t + 2.55);

      // Trembling ragged inhale/exhale right inside the cabin
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.Q.value = 6.5;
        flt.frequency.setValueAtTime(820, t); flt.frequency.linearRampToValueAtTime(1650, t + 0.75);
        flt.frequency.linearRampToValueAtTime(540, t + 1.55); flt.frequency.linearRampToValueAtTime(1280, t + 2.25);
        const trem = this.ctx.createOscillator(); trem.type = "sine"; trem.frequency.value = 11.5;
        const tremG = this.ctx.createGain(); tremG.gain.value = 0.16;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.42, t + 0.45); g.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
        trem.connect(tremG); tremG.connect(g.gain);
        src.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest);
        src.start(t); src.stop(t + 2.45); trem.start(t); trem.stop(t + 2.45);
      }
      // Pitch-warped dissonant numbers-station ghost tones
      for (let i = 0; i < 4; i++) {
        const st = t + i * 0.48;
        const osc = this.ctx.createOscillator(); osc.type = "triangle";
        const fBase = [493, 466, 622, 440][i];
        osc.frequency.setValueAtTime(fBase, st);
        osc.frequency.linearRampToValueAtTime(fBase * 0.94, st + 0.34);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.001, st);
        g.gain.linearRampToValueAtTime(0.22, st + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.38);
        osc.connect(g); g.connect(this.master); g.connect(echoDest); osc.start(st); osc.stop(st + 0.42);
      }
    } else if (kind === "moroz_recoil") {
      // Rabid FM-gargled crystalline hiss when pinned in headlights!
      const echoDest = this.shEchoIn || this.master;
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 58;
      const lg = this.ctx.createGain(); lg.gain.value = 210;
      lfo.connect(lg); lfo.start(t); lfo.stop(t + 0.95);
      for (const f0 of [2150, 2030]) {
        const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f0, t); osc.frequency.exponentialRampToValueAtTime(520, t + 0.85);
        lg.connect(osc.frequency);
        const flt = this.ctx.createBiquadFilter(); flt.type = "highpass"; flt.frequency.value = 820;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.45, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.90);
        osc.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest); osc.start(t); osc.stop(t + 0.95);
      }
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
        const flt = this.ctx.createBiquadFilter(); flt.type = "highpass"; flt.frequency.value = 2200;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.48, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
        src.connect(flt); flt.connect(g); g.connect(this.master); g.connect(echoDest); src.start(t); src.stop(t + 0.7);
      }
    } else if (kind === "borehole_groan") {
      // 12 km deep subterranean metallic scraping & cavern resonance
      const echoDest = this.shEchoIn || this.master;
      const sub = this.ctx.createOscillator(); sub.type = "triangle";
      sub.frequency.setValueAtTime(54, t); sub.frequency.exponentialRampToValueAtTime(29, t + 2.4);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.01, t); sg.gain.linearRampToValueAtTime(0.42, t + 0.4); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
      sub.connect(sg); sg.connect(echoDest); sub.start(t); sub.stop(t + 2.55);
      const metal = this.ctx.createOscillator(); metal.type = "sawtooth";
      metal.frequency.setValueAtTime(310, t); metal.frequency.exponentialRampToValueAtTime(185, t + 2.1);
      const mf = this.ctx.createBiquadFilter(); mf.type = "bandpass"; mf.frequency.value = 340; mf.Q.value = 7.0;
      const mg = this.ctx.createGain();
      mg.gain.setValueAtTime(0.01, t); mg.gain.linearRampToValueAtTime(0.22, t + 0.5); mg.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
      metal.connect(mf); mf.connect(mg); mg.connect(echoDest); metal.start(t); metal.stop(t + 2.25);
    } else if (kind === "uvb76_buzz") {
      // Authentic Cold-War UVB-76 "The Buzzer" shortwave tone!
      const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
      osc.frequency.setValueAtTime(109, t);
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 460; flt.Q.value = 2.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.24, t + 0.03);
      g.gain.setValueAtTime(0.24, t + 0.85); g.gain.exponentialRampToValueAtTime(0.001, t + 0.98);
      osc.connect(flt); flt.connect(g); g.connect(this.master); osc.start(t); osc.stop(t + 1.02);
    } else if (kind === "anomaly_zap") {
      // STALKER electro-gravity anomaly snap + bass thump
      const sub = this.ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(160, t); sub.frequency.exponentialRampToValueAtTime(32, t + 0.45);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.55, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      sub.connect(sg); sg.connect(this.weaponBus || this.master); sub.start(t); sub.stop(t + 0.5);
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
        const flt = this.ctx.createBiquadFilter(); flt.type = "highpass"; flt.frequency.value = 1800;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        src.connect(flt); flt.connect(g); g.connect(this.master); src.start(t); src.stop(t + 0.35);
      }
    } else if (kind === "rad_hound_snarl") {
      // Mutated Site-140 Rad-Stalker pack snarl & raspy howl
      const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
      osc.frequency.setValueAtTime(240 + Math.random() * 80, t);
      osc.frequency.exponentialRampToValueAtTime(115, t + 0.38);
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 520; flt.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.32, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(flt); flt.connect(g); g.connect(this.master); osc.start(t); osc.stop(t + 0.45);
    } else if (kind === "rpg_launch") {
      // Classic RPG-7 "PFFSHH-WHOOSH!" propellant rocket launch
      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.Q.value = 1.4;
        flt.frequency.setValueAtTime(1400, t); flt.frequency.exponentialRampToValueAtTime(280, t + 0.72);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.58, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
        src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master); src.start(t); src.stop(t + 0.80);
      }
      const thump = this.ctx.createOscillator(); thump.type = "triangle";
      thump.frequency.setValueAtTime(140, t); thump.frequency.exponentialRampToValueAtTime(42, t + 0.24);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.55, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      thump.connect(tg); tg.connect(this.weaponBus || this.master); thump.start(t); thump.stop(t + 0.28);
    } else if (kind === "godzilla_atomic_boom") {
      // CINEMA NUCLEAR PULSE: Reactor whine -> 0.08s vacuum silence drop -> colossal 95->18Hz sub-detonation + Geiger EMP!
      const echoDest = this.shEchoIn || this.master;
      const chg = this.ctx.createOscillator(); chg.type = "sawtooth";
      chg.frequency.setValueAtTime(120, t);
      chg.frequency.exponentialRampToValueAtTime(760, t + 0.44);
      const chgF = this.ctx.createBiquadFilter(); chgF.type = "bandpass"; chgF.frequency.value = 920; chgF.Q.value = 2.0;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.01, t); cg.gain.linearRampToValueAtTime(0.62, t + 0.42);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.46); // Abrupt vacuum suck right before boom!
      chg.connect(chgF); chgF.connect(cg); cg.connect(this.master); chg.start(t); chg.stop(t + 0.48);

      // Colossal atomic shockwave detonation at t + 0.52s
      const bt = t + 0.52;
      const boom = this.ctx.createOscillator(); boom.type = "sine";
      boom.frequency.setValueAtTime(98, bt);
      boom.frequency.exponentialRampToValueAtTime(18, bt + 2.35);
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.001, bt);
      bg.gain.linearRampToValueAtTime(1.0, bt + 0.04);
      bg.gain.exponentialRampToValueAtTime(0.001, bt + 2.45);
      boom.connect(bg); bg.connect(this.master); bg.connect(echoDest); boom.start(bt); boom.stop(bt + 2.50);

      // Distorted atomic brass blast
      const br = this.ctx.createOscillator(); br.type = "sawtooth";
      br.frequency.setValueAtTime(112, bt); br.frequency.exponentialRampToValueAtTime(38, bt + 1.9);
      const brF = this.ctx.createBiquadFilter(); brF.type = "lowpass"; brF.frequency.setValueAtTime(720, bt); brF.frequency.exponentialRampToValueAtTime(140, bt + 1.9);
      const brG = this.ctx.createGain();
      brG.gain.setValueAtTime(0.001, bt); brG.gain.linearRampToValueAtTime(0.65, bt + 0.05); brG.gain.exponentialRampToValueAtTime(0.001, bt + 2.0);
      br.connect(brF); brF.connect(brG); brG.connect(this.master); brG.connect(echoDest); br.start(bt); br.stop(bt + 2.05);

      // Radio/Geiger EMP static roar
      if (this.noiseBuf) {
        const emp = this.ctx.createBufferSource(); emp.buffer = this.noiseBuf; emp.loop = true;
        const ef = this.ctx.createBiquadFilter(); ef.type = "bandpass"; ef.frequency.value = 1650; ef.Q.value = 1.2;
        const eg = this.ctx.createGain();
        eg.gain.setValueAtTime(0.001, bt);
        eg.gain.linearRampToValueAtTime(0.58, bt + 0.05);
        eg.gain.exponentialRampToValueAtTime(0.001, bt + 2.15);
        emp.connect(ef); ef.connect(eg); eg.connect(this.master); eg.connect(echoDest); emp.start(bt); emp.stop(bt + 2.2);
      }
    } else if (kind === "trex") {
      // Deep Jurassic T-Rex bellow!
      const osc1 = this.ctx.createOscillator(); osc1.type = "sawtooth";
      osc1.frequency.setValueAtTime(165, t); osc1.frequency.exponentialRampToValueAtTime(52, t + 1.35);
      const osc2 = this.ctx.createOscillator(); osc2.type = "triangle";
      osc2.frequency.setValueAtTime(84, t); osc2.frequency.exponentialRampToValueAtTime(34, t + 1.35);
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 460;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.38, t + 0.14); g.gain.exponentialRampToValueAtTime(0.001, t + 1.40);
      osc1.connect(flt); osc2.connect(flt); flt.connect(g); g.connect(this.master);
      osc1.start(t); osc2.start(t); osc1.stop(t + 1.45); osc2.stop(t + 1.45);
    } else if (kind === "godzilla") {
      // CINEMA TOHO / MONSTERVERSE KAIJU ROAR: Metallic Bowed-String SKREEEONK + Brass Bellow + Sub-Bass + Mountain Echo!
      const echoDest = this.shEchoIn || this.master;

      // 1. ICONIC METALLIC "SKREEE-" BOWED DOUBLE-BASS SHRIEK (0.0s -> 1.55s)
      const shriek = this.ctx.createOscillator(); shriek.type = "sawtooth";
      shriek.frequency.setValueAtTime(1480, t);
      shriek.frequency.exponentialRampToValueAtTime(2280, t + 0.24);
      shriek.frequency.exponentialRampToValueAtTime(840, t + 0.88);
      shriek.frequency.exponentialRampToValueAtTime(310, t + 1.55);
      // Metallic resin-scrape FM modulation!
      const fm = this.ctx.createOscillator(); fm.type = "sine"; fm.frequency.value = 215;
      const fmG = this.ctx.createGain(); fmG.gain.setValueAtTime(280, t); fmG.gain.exponentialRampToValueAtTime(45, t + 1.5);
      fm.connect(fmG); fmG.connect(shriek.frequency);
      const sBP = this.ctx.createBiquadFilter(); sBP.type = "bandpass"; sBP.Q.value = 3.2;
      sBP.frequency.setValueAtTime(1850, t); sBP.frequency.exponentialRampToValueAtTime(620, t + 1.5);
      const sG = this.ctx.createGain();
      sG.gain.setValueAtTime(0.005, t);
      sG.gain.linearRampToValueAtTime(0.72, t + 0.14);
      sG.gain.linearRampToValueAtTime(0.48, t + 0.85);
      sG.gain.exponentialRampToValueAtTime(0.001, t + 1.62);
      shriek.connect(sBP); sBP.connect(sG); sG.connect(this.master); sG.connect(echoDest);
      shriek.start(t); fm.start(t); shriek.stop(t + 1.68); fm.stop(t + 1.68);

      // 2. MONSTERVERSE OVERDRIVEN BRASS-HORN BELLOW (0.20s -> 3.3s)
      for (const [f0, f1, f2, vol] of [[138, 92, 44, 0.56], [142, 95, 46, 0.48], [69, 46, 24, 0.72]]) {
        const osc = this.ctx.createOscillator(); osc.type = f0 < 80 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(f0, t + 0.18);
        osc.frequency.exponentialRampToValueAtTime(f1, t + 1.45);
        osc.frequency.exponentialRampToValueAtTime(f2, t + 3.25);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass";
        lp.frequency.setValueAtTime(f0 < 80 ? 180 : 620, t + 0.18);
        lp.frequency.exponentialRampToValueAtTime(f0 < 80 ? 90 : 210, t + 3.25);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.004, t + 0.18);
        g.gain.linearRampToValueAtTime(vol, t + 0.48);
        g.gain.setValueAtTime(vol * 0.85, t + 1.85);
        g.gain.exponentialRampToValueAtTime(0.001, t + 3.45);
        osc.connect(lp); lp.connect(g); g.connect(this.master); g.connect(echoDest);
        osc.start(t + 0.18); osc.stop(t + 3.52);
      }

      // 3. ROARING VOCAL-TRACT BREATH FORMANT (Raspy chest air sweeping down into valley echo!)
      if (this.noiseBuf) {
        for (const [f0, f1, f2, qVal, vol, delay] of [
          [780, 340, 145, 3.0, 0.68, 0.05],
          [260, 130,  58, 2.2, 0.78, 0.14]
        ]) {
          const st = t + delay;
          const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
          const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = qVal;
          bp.frequency.setValueAtTime(f0, st);
          bp.frequency.exponentialRampToValueAtTime(f1, st + 1.2);
          bp.frequency.exponentialRampToValueAtTime(f2, st + 3.3);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.004, st);
          g.gain.linearRampToValueAtTime(vol, st + 0.25);
          g.gain.setValueAtTime(vol * 0.85, st + 1.75);
          g.gain.exponentialRampToValueAtTime(0.001, st + 3.5);
          src.connect(bp); bp.connect(g); g.connect(this.master); g.connect(echoDest);
          src.start(st); src.stop(st + 3.55);
        }
      }
    } else if (kind === "godzilla_beam_charge") {
      // ICONIC 2014/KOTM SEQUENTIAL DORSAL-FIN CHARGE: 7 accelerating rising WHOOM pulses + turbine + Geiger!
      const echoDest = this.shEchoIn || this.master;
      const pulseTimes = [0.00, 0.42, 0.78, 1.09, 1.35, 1.57, 1.76];
      for (let i = 0; i < pulseTimes.length; i++) {
        const pt = t + pulseTimes[i];
        const frac = i / (pulseTimes.length - 1);
        const fBase = 78 + frac * 420;
        const pOsc = this.ctx.createOscillator(); pOsc.type = "sawtooth";
        pOsc.frequency.setValueAtTime(fBase * 0.85, pt);
        pOsc.frequency.exponentialRampToValueAtTime(fBase * 1.35, pt + 0.22);
        const pF = this.ctx.createBiquadFilter(); pF.type = "bandpass"; pF.frequency.value = fBase * 2.2; pF.Q.value = 2.6;
        const pG = this.ctx.createGain();
        const amp = 0.34 + frac * 0.48;
        pG.gain.setValueAtTime(0.002, pt);
        pG.gain.linearRampToValueAtTime(amp, pt + 0.04);
        pG.gain.exponentialRampToValueAtTime(0.001, pt + 0.32);
        pOsc.connect(pF); pF.connect(pG); pG.connect(this.master); pG.connect(echoDest);
        pOsc.start(pt); pOsc.stop(pt + 0.35);
      }
      // Rising nuclear turbine & sub-bass swell into ignition
      const sub = this.ctx.createOscillator(); sub.type = "sine";
      sub.frequency.setValueAtTime(42, t); sub.frequency.exponentialRampToValueAtTime(148, t + 2.05);
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.01, t); sg.gain.linearRampToValueAtTime(0.76, t + 1.92); sg.gain.exponentialRampToValueAtTime(0.001, t + 2.15);
      sub.connect(sg); sg.connect(this.master); sub.start(t); sub.stop(t + 2.20);
    } else if (kind === "godzilla_beam_fire") {
      // COLOSSAL ATOMIC BREATH TORRENT: Ignition thunderclap + nuclear jet-engine roar + plasma sizzle + echo!
      const echoDest = this.shEchoIn || this.master;
      // 1. Initial plasma ignition sub-clap
      const clap = this.ctx.createOscillator(); clap.type = "sine";
      clap.frequency.setValueAtTime(115, t); clap.frequency.exponentialRampToValueAtTime(22, t + 0.75);
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.98, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      clap.connect(cg); cg.connect(this.master); cg.connect(echoDest); clap.start(t); clap.stop(t + 0.90);

      // 2. Dual-band roaring nuclear plasma jet + white-hot ionizing sizzle
      if (this.noiseBuf) {
        for (const [freq, q, vol] of [[460, 0.75, 0.88], [2150, 1.2, 0.42]]) {
          const nsrc = this.ctx.createBufferSource(); nsrc.buffer = this.noiseBuf; nsrc.loop = true;
          const nf = this.ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = freq; nf.Q.value = q;
          const ng = this.ctx.createGain();
          ng.gain.setValueAtTime(0.01, t); ng.gain.linearRampToValueAtTime(vol, t + 0.08);
          ng.gain.setValueAtTime(vol * 0.88, t + 2.45); ng.gain.exponentialRampToValueAtTime(0.001, t + 3.05);
          nsrc.connect(nf); nf.connect(ng); ng.connect(this.master); ng.connect(echoDest);
          nsrc.start(t); nsrc.stop(t + 3.10);
        }
      }

      // 3. Overdriven nuclear beam core resonance
      for (const [f0, f1, tp, vol] of [[176, 118, "sawtooth", 0.56], [56, 38, "sine", 0.72]]) {
        const osc = this.ctx.createOscillator(); osc.type = tp;
        osc.frequency.setValueAtTime(f0, t); osc.frequency.linearRampToValueAtTime(f1, t + 2.95);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = tp === "sine" ? 120 : 640;
        const hg = this.ctx.createGain();
        hg.gain.setValueAtTime(vol, t); hg.gain.setValueAtTime(vol * 0.86, t + 2.45); hg.gain.exponentialRampToValueAtTime(0.001, t + 3.0);
        osc.connect(lp); lp.connect(hg); hg.connect(this.master); hg.connect(echoDest);
        osc.start(t); osc.stop(t + 3.05);
      }
    } else if (kind === "skinwalker_shriek") {
      for (let v = 0; v < 3; v++) {
        const osc = this.ctx.createOscillator();
        osc.type = v === 0 ? "sawtooth" : "square";
        const fBase = [740, 1180, 1690][v];
        osc.frequency.setValueAtTime(fBase, t);
        osc.frequency.linearRampToValueAtTime(fBase * 1.48, t + 0.35);
        osc.frequency.linearRampToValueAtTime(fBase * 0.62, t + 1.45);
        osc.frequency.linearRampToValueAtTime(fBase * 1.32, t + 2.15);
        osc.frequency.exponentialRampToValueAtTime(fBase * 0.45, t + 2.95);
        const lfo = this.ctx.createOscillator(); lfo.frequency.value = 34 + v * 11;
        const lfoG = this.ctx.createGain(); lfoG.gain.value = 95;
        lfo.connect(lfoG); lfoG.connect(osc.frequency);
        const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = fBase * 1.1; flt.Q.value = 2.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.32, t + 0.08);
        g.gain.setValueAtTime(0.28, t + 2.4); g.gain.exponentialRampToValueAtTime(0.001, t + 3.0);
        osc.connect(flt); flt.connect(g); g.connect(this.master);
        osc.start(t); lfo.start(t); osc.stop(t + 3.02); lfo.stop(t + 3.02);
      }
      const cr = this.ctx.createBufferSource(); cr.buffer = this.noiseBuf;
      const cf = this.ctx.createBiquadFilter(); cf.type = "highpass"; cf.frequency.value = 1800;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.55, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      cr.connect(cf); cf.connect(cg); cg.connect(this.master); cr.start(t); cr.stop(t + 0.40);
    }
  },

  playImpact(strength = 0.5) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime, s = Math.max(0.1, Math.min(1.0, strength));
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(110 * (0.7 + s * 0.45), t); osc.frequency.exponentialRampToValueAtTime(28, t + 0.22);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.38 * s, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t); osc.stop(t + 0.25);

    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 520 + s * 650;
    const ng = this.ctx.createGain(); ng.gain.setValueAtTime(0.24 * s, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    src.connect(flt); flt.connect(ng); ng.connect(this.master); src.start(t); src.stop(t + 0.19);
  },

  // Horrible, visceral multi-layer car crash synthesizer with distinct NPC vs Player car signatures!
  // targetType: "npc" (tin-can crumple + glass + warped/dying horn + steam hiss)
  //           | "player" (brutal heavy steel-on-steel slam + tearing metal scrape + concussion thump)
  playCrash(strength = 0.7, targetType = "npc", opts = null) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const s = Math.max(0.15, Math.min(1.0, Number(strength) || 0.65));
    // Prevent overlapping collision handlers from double-triggering on the same frame
    if (this._lastCrashTime && (t - this._lastCrashTime) < 0.11 && s <= (this._lastCrashStrength || 0) + 0.15) return;
    this._lastCrashTime = t;
    this._lastCrashStrength = s;

    const isPlayer = (targetType === "player");
    const isPolice = !!(opts && opts.isPolice);
    const isHeavy = !!(opts && (opts.isHeavy || opts.isArmored));
    const atten = (opts && typeof opts.distAtten === "number") ? Math.max(0.08, Math.min(1.0, opts.distAtten)) : 1.0;
    const vol = (0.44 + s * 0.56) * atten;
    const pitchJit = 0.92 + Math.random() * 0.16;

    const heavyBus = this.weaponBus || this.master;
    const crispBus = this.mechBus || this.master;

    // ------------------------------------------------------------------------
    // 1. HEAVY CHASSIS SUB-SLAM (Chest-punching steel mass impact)
    // ------------------------------------------------------------------------
    const subOsc = this.ctx.createOscillator();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime((isPlayer || isHeavy ? 138 : 116) * (0.85 + s * 0.3) * pitchJit, t);
    subOsc.frequency.exponentialRampToValueAtTime(isPlayer || isHeavy ? 22 : 28, t + (isPlayer ? 0.34 : 0.25));
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime((isPlayer ? 0.68 : 0.54) * vol, t);
    subG.gain.exponentialRampToValueAtTime(0.001, t + (isPlayer ? 0.36 : 0.28));
    subOsc.connect(subG); subG.connect(heavyBus);
    subOsc.start(t); subOsc.stop(t + 0.38);

    // Distorted mid-low frame crunch (two tons of metal folding)
    const frameOsc = this.ctx.createOscillator();
    frameOsc.type = "sawtooth";
    frameOsc.frequency.setValueAtTime((isPlayer ? 175 : 215) * pitchJit, t);
    frameOsc.frequency.exponentialRampToValueAtTime(38, t + 0.24 + s * 0.14);
    const frameLP = this.ctx.createBiquadFilter();
    frameLP.type = "lowpass";
    frameLP.frequency.setValueAtTime(480 + s * 620, t);
    frameLP.frequency.exponentialRampToValueAtTime(110, t + 0.28 + s * 0.12);
    frameLP.Q.value = 2.2;
    const frameG = this.ctx.createGain();
    frameG.gain.setValueAtTime((isPlayer ? 0.44 : 0.36) * vol, t);
    frameG.gain.exponentialRampToValueAtTime(0.001, t + 0.30 + s * 0.14);
    frameOsc.connect(frameLP); frameLP.connect(frameG); frameG.connect(heavyBus);
    frameOsc.start(t); frameOsc.stop(t + 0.46);

    // ------------------------------------------------------------------------
    // 2. VIOLENT BUCKLING SHEET-METAL CRUMPLE & CLASHING HARMONICS
    // ------------------------------------------------------------------------
    const metalFreqs = isPlayer
      ? [192, 341, 617, 1082]   // Heavier, meaner steel-on-steel demolition crunch
      : [298, 487, 793, 1275];  // Nastier tin-can sedan fender crumple
    const metalDur = (isPlayer ? 0.34 : 0.26) + s * 0.28;
    for (let i = 0; i < metalFreqs.length; i++) {
      const mOsc = this.ctx.createOscillator();
      mOsc.type = (i % 2 === 0) ? "sawtooth" : "square";
      const f0 = metalFreqs[i] * pitchJit * (0.94 + Math.random() * 0.12);
      const st = t + i * 0.011;
      mOsc.frequency.setValueAtTime(f0, st);
      mOsc.frequency.exponentialRampToValueAtTime(f0 * (isPlayer ? 0.42 : 0.34), st + metalDur);

      const mBP = this.ctx.createBiquadFilter();
      mBP.type = "bandpass";
      mBP.frequency.setValueAtTime(f0 * 1.15, st);
      mBP.frequency.exponentialRampToValueAtTime(f0 * 0.52, st + metalDur);
      mBP.Q.value = isPlayer ? 3.2 : 4.0;

      const mG = this.ctx.createGain();
      const peak = ((isPlayer ? 0.22 : 0.19) / (1 + i * 0.28)) * vol;
      mG.gain.setValueAtTime(0.001, st);
      mG.gain.linearRampToValueAtTime(peak, st + 0.009);
      mG.gain.exponentialRampToValueAtTime(0.001, st + metalDur);

      mOsc.connect(mBP); mBP.connect(mG); mG.connect(i < 2 ? heavyBus : crispBus);
      mOsc.start(st); mOsc.stop(st + metalDur + 0.03);
    }

    // Crushing sheet-metal broadband crunch burst (hood / bumper / radiator collapsing)
    const crunchSrc = this.ctx.createBufferSource();
    crunchSrc.buffer = this.noiseBuf;
    const crunchBP = this.ctx.createBiquadFilter();
    crunchBP.type = "bandpass";
    crunchBP.frequency.setValueAtTime(isPlayer ? (920 + s * 950) : (1250 + s * 1150), t);
    crunchBP.frequency.exponentialRampToValueAtTime(isPlayer ? 280 : 420, t + 0.26 + s * 0.22);
    crunchBP.Q.value = 1.15;
    const crunchG = this.ctx.createGain();
    crunchG.gain.setValueAtTime((isPlayer ? 0.62 : 0.55) * vol, t);
    crunchG.gain.exponentialRampToValueAtTime(0.001, t + 0.30 + s * 0.24);
    crunchSrc.connect(crunchBP); crunchBP.connect(crunchG); crunchG.connect(heavyBus);
    crunchSrc.start(t, Math.random() * 0.8);
    crunchSrc.stop(t + 0.34 + s * 0.26);

    // Extra tank/heavy hull steel-bell ring if an armored or heavy rig is involved
    if (isHeavy) {
      const bellFreqs = [148, 312, 548];
      for (let bi = 0; bi < bellFreqs.length; bi++) {
        const bOsc = this.ctx.createOscillator();
        bOsc.type = "triangle";
        bOsc.frequency.setValueAtTime(bellFreqs[bi] * pitchJit, t);
        bOsc.frequency.exponentialRampToValueAtTime(bellFreqs[bi] * 0.88, t + 0.65);
        const bG = this.ctx.createGain();
        bG.gain.setValueAtTime((0.26 / (bi + 1)) * vol, t);
        bG.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
        bOsc.connect(bG); bG.connect(crispBus);
        bOsc.start(t); bOsc.stop(t + 0.66);
      }
    }

    // ------------------------------------------------------------------------
    // 3. SHATTERING HEADLIGHTS & WINDSHIELD GLASS SPRAY (20ms - 650ms)
    // ------------------------------------------------------------------------
    if (s >= 0.24) {
      const shardCount = Math.min(11, Math.max(4, Math.round(3 + s * 8)));
      for (let gi = 0; gi < shardCount; gi++) {
        const st = t + 0.018 + gi * (0.022 + Math.random() * 0.036);
        const dur = 0.045 + Math.random() * 0.085;
        const gSrc = this.ctx.createBufferSource();
        gSrc.buffer = this.noiseBuf;
        const gBP = this.ctx.createBiquadFilter();
        gBP.type = "bandpass";
        gBP.frequency.value = 2500 + Math.random() * 3400;
        gBP.Q.value = 4.2 + Math.random() * 4.5;
        const gGain = this.ctx.createGain();
        const shardVol = (0.24 + Math.random() * 0.16) * vol * (1.0 - gi / (shardCount * 1.45));
        gGain.gain.setValueAtTime(0.001, st);
        gGain.gain.linearRampToValueAtTime(shardVol, st + 0.004);
        gGain.gain.exponentialRampToValueAtTime(0.001, st + dur);
        gSrc.connect(gBP); gBP.connect(gGain); gGain.connect(crispBus);
        gSrc.start(st, Math.random() * 1.2);
        gSrc.stop(st + dur + 0.01);

        // Occasional crystalline glass tinkle ping
        if (gi % 2 === 0) {
          const ping = this.ctx.createOscillator();
          ping.type = "sine";
          ping.frequency.setValueAtTime(3100 + Math.random() * 2400, st);
          const pG = this.ctx.createGain();
          pG.gain.setValueAtTime(shardVol * 0.26, st);
          pG.gain.exponentialRampToValueAtTime(0.001, st + dur * 0.85);
          ping.connect(pG); pG.connect(crispBus);
          ping.start(st); ping.stop(st + dur);
        }
      }
    }

    // ------------------------------------------------------------------------
    // 4. LOOSE BUMPER / EXHAUST / DEBRIS BOUNCING ON ASPHALT (140ms - 820ms)
    // ------------------------------------------------------------------------
    if (s >= 0.35) {
      const bounces = s > 0.7 ? 4 : 2;
      for (let di = 0; di < bounces; di++) {
        const st = t + 0.14 + di * (0.14 + Math.random() * 0.08);
        const dOsc = this.ctx.createOscillator();
        dOsc.type = "triangle";
        const df = (580 + Math.random() * 680) * pitchJit;
        dOsc.frequency.setValueAtTime(df, st);
        dOsc.frequency.exponentialRampToValueAtTime(df * 0.65, st + 0.08);
        const dG = this.ctx.createGain();
        dG.gain.setValueAtTime((0.14 / (di + 1)) * vol, st);
        dG.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
        dOsc.connect(dG); dG.connect(crispBus);
        dOsc.start(st); dOsc.stop(st + 0.10);
      }
    }

    // ------------------------------------------------------------------------
    // 5. DISTINCT TARGET SIGNATURE: NPC CAR vs PLAYER CAR!
    // ------------------------------------------------------------------------
    if (!isPlayer) {
      // NPC CAR SIGNATURE: Warped/panicked horn (or dying police siren yelp) + radiator steam hiss!
      if (isPolice) {
        // Mangled, pitch-warped police siren yelp getting cut off by the impact!
        const yel = this.ctx.createOscillator();
        yel.type = "sawtooth";
        const ySt = t + 0.05;
        const yDur = 0.28 + s * 0.26;
        yel.frequency.setValueAtTime(720 * pitchJit, ySt);
        yel.frequency.linearRampToValueAtTime(1040 * pitchJit, ySt + 0.09);
        yel.frequency.exponentialRampToValueAtTime(360 * pitchJit, ySt + yDur);
        const yBP = this.ctx.createBiquadFilter();
        yBP.type = "bandpass"; yBP.frequency.value = 950; yBP.Q.value = 1.6;
        const yG = this.ctx.createGain();
        yG.gain.setValueAtTime(0.001, ySt);
        yG.gain.linearRampToValueAtTime(0.18 * vol, ySt + 0.02);
        yG.gain.exponentialRampToValueAtTime(0.001, ySt + yDur);
        yel.connect(yBP); yBP.connect(yG); yG.connect(crispBus);
        yel.start(ySt); yel.stop(ySt + yDur + 0.02);
      } else {
        // Iconic pathetic/horrible NPC horn blast — slams steering wheel on impact; jams & sags on heavy wrecks!
        const hSt = t + 0.065;
        const isDyingHorn = (s >= 0.62);
        const hDur = isDyingHorn ? (0.55 + s * 0.35) : (0.20 + s * 0.20);
        const hBase = (305 + Math.random() * 55);
        const hLP = this.ctx.createBiquadFilter();
        hLP.type = "lowpass"; hLP.frequency.value = 1150; hLP.Q.value = 1.8;
        const hG = this.ctx.createGain();
        hG.gain.setValueAtTime(0.001, hSt);
        hG.gain.linearRampToValueAtTime((isDyingHorn ? 0.19 : 0.15) * vol, hSt + 0.018);
        hG.gain.setValueAtTime((isDyingHorn ? 0.16 : 0.12) * vol, hSt + hDur * 0.65);
        hG.gain.exponentialRampToValueAtTime(0.001, hSt + hDur);
        hLP.connect(hG); hG.connect(crispBus);

        const h1 = this.ctx.createOscillator(); h1.type = "sawtooth";
        const h2 = this.ctx.createOscillator(); h2.type = "sawtooth";
        h1.frequency.setValueAtTime(hBase, hSt);
        h2.frequency.setValueAtTime(hBase * 1.245, hSt); // Slightly sour crushed dual-tone horn!
        if (isDyingHorn) {
          // Crushed/jammed horn sags horribly in pitch as electrical shorts out!
          h1.frequency.exponentialRampToValueAtTime(hBase * 0.72, hSt + hDur);
          h2.frequency.exponentialRampToValueAtTime(hBase * 0.89, hSt + hDur);
        }
        h1.connect(hLP); h2.connect(hLP);
        h1.start(hSt); h2.start(hSt);
        h1.stop(hSt + hDur + 0.02); h2.stop(hSt + hDur + 0.02);
      }

      // Crushed radiator pressurized steam hiss on hard NPC wrecks ("PSSSSSSHHH")
      if (s >= 0.55) {
        const stSt = t + 0.16;
        const stDur = 0.65 + s * 0.45;
        const stSrc = this.ctx.createBufferSource();
        stSrc.buffer = this.noiseBuf;
        const stBP = this.ctx.createBiquadFilter();
        stBP.type = "bandpass";
        stBP.frequency.setValueAtTime(2200, stSt);
        stBP.frequency.exponentialRampToValueAtTime(1050, stSt + stDur);
        stBP.Q.value = 1.4;
        const stG = this.ctx.createGain();
        stG.gain.setValueAtTime(0.001, stSt);
        stG.gain.linearRampToValueAtTime(0.18 * vol, stSt + 0.08);
        stG.gain.exponentialRampToValueAtTime(0.001, stSt + stDur);
        stSrc.connect(stBP); stBP.connect(stG); stG.connect(crispBus);
        stSrc.start(stSt, Math.random() * 0.7);
        stSrc.stop(stSt + stDur + 0.02);
      }
    } else {
      // PLAYER CAR SIGNATURE: Brutal double-chassis demolition slam + tearing metal-on-metal scrape + concussion thump!
      const slam2 = this.ctx.createOscillator();
      slam2.type = "sine";
      const s2St = t + 0.036;
      slam2.frequency.setValueAtTime(98 * pitchJit, s2St);
      slam2.frequency.exponentialRampToValueAtTime(20, s2St + 0.32);
      const s2G = this.ctx.createGain();
      s2G.gain.setValueAtTime(0.56 * vol, s2St);
      s2G.gain.exponentialRampToValueAtTime(0.001, s2St + 0.34);
      slam2.connect(s2G); s2G.connect(heavyBus);
      slam2.start(s2St); slam2.stop(s2St + 0.36);

      // Nasty tearing steel-on-steel door/fender scrape groan
      const scrSt = t + 0.04;
      const scrDur = 0.36 + s * 0.36;
      const scrOsc = this.ctx.createOscillator();
      scrOsc.type = "sawtooth";
      scrOsc.frequency.setValueAtTime(490 * pitchJit, scrSt);
      scrOsc.frequency.exponentialRampToValueAtTime(145 * pitchJit, scrSt + scrDur);
      const scrBP = this.ctx.createBiquadFilter();
      scrBP.type = "bandpass";
      scrBP.frequency.setValueAtTime(1350, scrSt);
      scrBP.frequency.exponentialRampToValueAtTime(420, scrSt + scrDur);
      scrBP.Q.value = 3.8;
      const scrG = this.ctx.createGain();
      scrG.gain.setValueAtTime(0.001, scrSt);
      scrG.gain.linearRampToValueAtTime(0.26 * vol, scrSt + 0.03);
      scrG.gain.exponentialRampToValueAtTime(0.001, scrSt + scrDur);
      scrOsc.connect(scrBP); scrBP.connect(scrG); scrG.connect(crispBus);
      scrOsc.start(scrSt); scrOsc.stop(scrSt + scrDur + 0.02);

      // Crisp airbag/chassis snap pop on big player-vs-player rams
      if (s >= 0.50) {
        const popSt = t + 0.015;
        const popSrc = this.ctx.createBufferSource();
        popSrc.buffer = this.noiseBuf;
        const popHP = this.ctx.createBiquadFilter();
        popHP.type = "highpass"; popHP.frequency.value = 700;
        const popG = this.ctx.createGain();
        popG.gain.setValueAtTime(0.45 * vol, popSt);
        popG.gain.exponentialRampToValueAtTime(0.001, popSt + 0.075);
        popSrc.connect(popHP); popHP.connect(popG); popG.connect(heavyBus);
        popSrc.start(popSt, Math.random() * 0.9);
        popSrc.stop(popSt + 0.085);
      }
    }
  },

  playWoodSnap() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 780 + i * 320; flt.Q.value = 2.0;
      const g = this.ctx.createGain(); const st = t + i * 0.06;
      g.gain.setValueAtTime(0.38, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.14);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(st); src.stop(st + 0.16);
    }
  },

  playImpactWrench() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.085;
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1150 + i * 80; flt.Q.value = 2.8;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.18, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.065);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(st); src.stop(st + 0.07);
    }
  },

  playWrench() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator(); osc.type = "triangle"; osc.frequency.setValueAtTime(1100 + i * 160, t + i * 0.09);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.14, t + i * 0.09); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.07);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t + i * 0.09); osc.stop(t + i * 0.09 + 0.08);
    }
  },

  playThunder(distNorm = 0.5) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const d = Math.max(0, Math.min(1, typeof distNorm === "number" ? distNorm : 0.5));
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass";
    const startHz = 360 - d * 240; // Close strike = sharp 360Hz crack; distant = muffled 120Hz roll
    const endHz = 48 - d * 14;
    const dur = 1.9 + d * 1.4;     // Distant thunder rolls longer
    const peakGain = (0.48 - d * 0.24) * (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    flt.frequency.setValueAtTime(startHz, t);
    flt.frequency.exponentialRampToValueAtTime(endHz, t + dur * 0.92);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.008, t);
    g.gain.linearRampToValueAtTime(Math.max(0.06, peakGain), t + (0.04 + d * 0.22));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + dur + 0.05);
  },

  playCash() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator(); osc.type = "sine"; osc.frequency.value = freq;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.15, t + idx * 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.25);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t + idx * 0.08); osc.stop(t + idx * 0.08 + 0.27);
    });
  },

  playAchievementChime(isRankUp = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = isRankUp ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880.0, 1174.66];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator(); osc.type = "triangle"; osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t + idx * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.09 + 0.38);
      osc.connect(g); g.connect(this.master);
      osc.start(t + idx * 0.09); osc.stop(t + idx * 0.09 + 0.40);
    });
  },

  // v22.2 FULL ~95-SECOND MULTI-SECTION PROCEDURAL RADIO STATIONS (Loud, Rich & Evolving!)
  _rTone(freq, type, t, dur, vol, cutHz = 2800, detune = 0) {
    if (!freq || freq <= 0) return;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (detune) osc.detune.setValueAtTime(detune, t);
    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(cutHz, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(flt); flt.connect(g); g.connect(this.radioBus || this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  },

  _rKick(t, vol = 0.24, startHz = 148, endHz = 42, dur = 0.16) {
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + dur * 0.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(this.radioBus || this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  },

  _rSnare(t, vol = 0.14, dur = 0.13, bpHz = 1450) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.setValueAtTime(bpHz, t); bp.Q.value = 1.1;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(bp); bp.connect(g); g.connect(this.radioBus || this.master);
    src.start(t, Math.random() * 0.8, dur + 0.02);
  },

  _rHat(t, vol = 0.06, dur = 0.045) {
    if (!this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = "highpass"; hp.frequency.setValueAtTime(6200, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(hp); hp.connect(g); g.connect(this.radioBus || this.master);
    src.start(t, Math.random() * 0.9, dur + 0.015);
  },

  stepRadioBeat(dt, stationIdx) {
    if (!this.started || this.muted || !stationIdx) return;
    if (this._lastRadioStation !== stationIdx) {
      this._lastRadioStation = stationIdx;
      this._radioStep = 0;
      this._radioAccum = 0;
    }
    this._radioAccum = (this._radioAccum || 0) + dt;
    this._radioStep = this._radioStep || 0;
    const stepDur = stationIdx === 2 ? 0.19 : (stationIdx === 3 ? 0.365 : (stationIdx === 4 ? 0.22 : 0.24));
    if (this._radioAccum < stepDur) return;
    this._radioAccum -= stepDur;
    const rawS = this._radioStep++;
    const t = this.ctx.currentTime;

    if (stationIdx === 1) {
      // ======================================================================
      // STATION 1: OBLAST SYNTH FM — 6-MINUTE (368s / 1,536-Step / 192-Bar) 4-ACT SYNTHWAVE EPIC!
      //   Act I   (Bars   0- 47, Am): Neon Ignition (Intro -> V1 -> Build -> Chorus -> V2 -> Break -> Chorus 2)
      //   Act II  (Bars  48- 95, Dm): Highway Overdrive (Key Shift Dm -> Cyber Bass -> Turbo Theme -> Synth Solo -> Rain Interlude)
      //   Act III (Bars  96-143, Em): Starlight Expressway (Key Shift Em -> Euphoric Drift -> Starlight Anthem -> Harmonized Solo -> Tunnel)
      //   Act IV  (Bars 144-191, Am): Redline Finale (Triumphant Return to Am -> Grand Chorus -> Heroic Solo -> Climax -> Sunset Outro)
      // ======================================================================
      const s = rawS % 1536;
      const bar = Math.floor(s / 8); // 0..191 (192 bars * 8 steps * 0.24s = 368.64s!)
      const beat = s % 8;

      // Helper to transpose any frequency by semitones (Am = 0, Dm = +5, Em = +7)
      const act = (bar < 48) ? 0 : (bar < 96 ? 1 : (bar < 144 ? 2 : 3));
      const actBar = bar % 48; // 0..47 inside each Act
      const semi = (act === 1) ? 5 : (act === 2 ? 7 : 0);
      const tr = Math.pow(2, semi / 12);

      // Two rich 4-bar chord palettes (automatically transposed per Act: Am / Dm / Em!)
      const progA = [
        { b: 110.00, ch: [220.00, 261.63, 329.63], arp: [220, 261.63, 329.63, 440, 329.63, 261.63, 329.63, 440] }, // i
        { b:  87.31, ch: [174.61, 220.00, 261.63], arp: [174.61, 220, 261.63, 349.23, 261.63, 220, 261.63, 349.23] }, // VI
        { b: 130.81, ch: [261.63, 329.63, 392.00], arp: [261.63, 329.63, 392, 523.25, 392, 329.63, 392, 523.25] }, // III
        { b:  98.00, ch: [196.00, 246.94, 293.66], arp: [196, 246.94, 293.66, 392, 293.66, 246.94, 293.66, 392] }  // VII
      ];
      const progB = [
        { b: 146.83, ch: [293.66, 349.23, 440.00], arp: [293.66, 349.23, 440, 587.33, 440, 349.23, 440, 523.25] }, // iv
        { b: 110.00, ch: [220.00, 261.63, 329.63], arp: [220, 261.63, 329.63, 440, 392, 329.63, 261.63, 329.63] }, // i
        { b:  87.31, ch: [174.61, 220.00, 261.63], arp: [174.61, 220, 261.63, 349.23, 329.63, 261.63, 220, 261.63] }, // VI
        { b:  82.41, ch: [164.81, 207.65, 246.94], arp: [164.81, 207.65, 246.94, 329.63, 392, 329.63, 246.94, 207.65] } // V
      ];

      // Section flags across the 192-bar journey
      const isIntro   = (bar < 4);
      const isOutro   = (bar >= 184);
      const isBreak   = (act === 0 && actBar >= 32 && actBar < 36) ||
                        (act === 1 && actBar >= 32 && actBar < 40) ||
                        (act === 2 && actBar >= 32 && actBar < 40);
      const isBuild   = (act === 0 && actBar >= 12 && actBar < 16) ||
                        (act === 1 && actBar >= 40 && actBar < 48) ||
                        (act === 2 && actBar >= 40 && actBar < 48);
      const isSolo    = (act === 1 && actBar >= 16 && actBar < 24) ||
                        (act === 2 && actBar >= 24 && actBar < 32) ||
                        (act === 3 && actBar >= 24 && actBar < 32);
      const isChorus  = (act === 0 && ((actBar >= 16 && actBar < 24) || (actBar >= 36 && actBar < 44))) ||
                        (act === 1 && ((actBar >= 8  && actBar < 16) || (actBar >= 24 && actBar < 32))) ||
                        (act === 2 && (actBar >= 8  && actBar < 24)) ||
                        (act === 3 && ((actBar >= 8  && actBar < 24) || (actBar >= 32 && actBar < 40)));
      const isClimax  = (act === 3 && ((actBar >= 8 && actBar < 24) || (actBar >= 32 && actBar < 40))) ||
                        (act === 0 && actBar >= 36 && actBar < 44);

      const useB = (actBar >= 24 && actBar < 36) || (isChorus && (bar % 8 >= 4));
      const cur = (useB ? progB : progA)[bar % 4];
      const bassBase = cur.b * (act === 2 ? tr * 0.5 : (act === 1 ? tr * 0.5 : 1.0)); // Keep Dm/Em bass deep & chesty!

      // 1. Driving 80s Synthwave Bassline (octave-pumping in Choruses & Act II Overdrive!)
      if (!isBreak || beat % 2 === 0) {
        const octJump = ((isChorus || act === 1 || isClimax) && beat % 2 === 1) ? 2.0 : 1.0;
        const bCut = isBuild ? (420 + ((actBar % 8) * 140)) : (isClimax ? 1150 : (isChorus ? 950 : 620));
        this._rTone(bassBase * octJump, "sawtooth", t, 0.21, isIntro || isOutro ? 0.12 : 0.185, bCut);
      }

      // 2. Lush Juno Pad Chords on beat 0 (and mid-bar swell in Act III/IV!)
      if (beat === 0 || (beat === 4 && (act === 2 || isClimax) && !isOutro)) {
        const padVol = (isChorus || isBreak) ? 0.068 : 0.048;
        const padOct = (act === 2) ? 0.5 : 1.0;
        for (const f of cur.ch) this._rTone(f * tr * padOct, "triangle", t, beat === 0 ? 1.80 : 0.95, padVol, 1550);
      }

      // 3. Shimmering Evolving Arpeggio (pattern varies per Act!)
      if (!isBreak) {
        const arpIdx = (act === 1) ? ((beat * 3) % 8) : ((act === 2) ? (7 - beat) : beat);
        const arpOct = (act === 2) ? 0.5 : 1.0;
        const arpVol = isChorus ? 0.085 : (isOutro ? 0.055 : 0.068);
        this._rTone(cur.arp[arpIdx] * tr * arpOct, (act === 1 ? "sawtooth" : "triangle"), t, 0.19, arpVol, act === 1 ? 1850 : 2250);
      }

      // 4. Punchy 80s Gated Drums (Intro / Full Groove / Build Snare Rolls / Half-Time Breakdown / Climax!)
      if (!isIntro && !isOutro) {
        if (isBreak) {
          if (beat === 0) this._rKick(t, 0.22);
          if (beat === 4) this._rSnare(t, 0.11, 0.18, 1200);
        } else {
          if (beat === 0 || beat === 4 || (isClimax && beat === 6)) this._rKick(t, isClimax ? 0.28 : 0.25);
          if (beat === 2 || beat === 6) this._rSnare(t, 0.16, 0.16, 1550);
          if (isBuild && (actBar % 4 === 3)) this._rSnare(t, 0.13 + (beat / 8) * 0.11, 0.10, 1850);
          if (beat % 2 === 1 || isChorus || isSolo) this._rHat(t, 0.065, 0.04);
        }
      } else if (beat % 2 === 0 && bar < 190) {
        this._rHat(t, 0.04, 0.035);
      }

      // 5. FOUR DISTINCT SYNTHWAVE MELODIES & SOLOS ACROSS THE 6-MINUTE JOURNEY!
      const melAnthem = [
        659.25, 0, 587.33, 523.25, 440.00, 0, 523.25, 587.33,
        659.25, 0, 783.99, 659.25, 587.33, 0, 523.25, 0,
        523.25, 0, 587.33, 659.25, 783.99, 0, 880.00, 783.99,
        659.25, 587.33, 523.25, 440.00, 392.00, 0, 440.00, 0
      ];
      const melOverdrive = [
        440.00, 440.00, 0, 523.25, 587.33, 0, 659.25, 587.33,
        523.25, 0, 440.00, 392.00, 440.00, 0, 329.63, 0,
        349.23, 440.00, 523.25, 0, 659.25, 587.33, 523.25, 440.00,
        493.88, 587.33, 659.25, 0, 587.33, 523.25, 440.00, 0
      ];
      const melStarlight = [
        523.25, 0, 0, 493.88, 440.00, 0, 392.00, 440.00,
        523.25, 0, 659.25, 0, 587.33, 0, 0, 0,
        440.00, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
        493.88, 440.00, 392.00, 0, 329.63, 0, 440.00, 0
      ];
      const melSoloShred = [
        440, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25,
        659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 440,
        349.23, 440, 523.25, 659.25, 587.33, 523.25, 440, 392,
        493.88, 587.33, 659.25, 783.99, 880, 0, 783.99, 659.25
      ];
      const melBridge = [
        440, 0, 0, 523.25, 659.25, 0, 587.33, 0,
        523.25, 0, 440, 0, 392, 0, 329.63, 0,
        349.23, 0, 440, 523.25, 587.33, 0, 659.25, 0,
        587.33, 0, 523.25, 493.88, 440, 0, 0, 0
      ];

      const leadOct = (act === 2) ? 0.5 : (act === 1 ? 0.5 : 1.0);
      if (isSolo) {
        const sn = melSoloShred[s % melSoloShred.length];
        if (sn > 0) {
          this._rTone(sn * tr * leadOct, "sawtooth", t, 0.22, 0.125, 2500, -6);
          if (act >= 2) this._rTone(sn * tr * leadOct * 1.25, "triangle", t, 0.20, 0.065, 2100, 6);
        }
      } else if (isChorus) {
        const srcMel = (act === 1) ? melOverdrive : ((act === 2) ? melStarlight : melAnthem);
        const mn = srcMel[s % srcMel.length];
        if (mn > 0) {
          this._rTone(mn * tr * leadOct, "sawtooth", t, 0.34, 0.12, 2400, -5);
          if (isClimax) this._rTone(mn * tr * leadOct * 1.004, "square", t, 0.30, 0.072, 2200, 6);
        }
      } else if (isBreak) {
        const bn = melBridge[s % melBridge.length];
        if (bn > 0) this._rTone(bn * tr * leadOct, "sine", t, 0.46, 0.115, 2100);
      } else if (!isIntro && !isOutro && (actBar >= 24 || act >= 1) && beat % 2 === 0) {
        const vn = melOverdrive[(s + 8) % melOverdrive.length];
        if (vn > 0) this._rTone(vn * tr * leadOct * 0.5, "square", t, 0.22, 0.075, 1650);
      }

    } else if (stationIdx === 2) {
      // ======================================================================
      // STATION 2: ZOLOTOY HARDBASS 104.5 — 97-Second Slavic Donk Club Banger (512 steps!)
      // Sections: Intro (0-63) | Build 1 (64-127) | DROP 1 (128-255)
      //           Slavic Anthem Breakdown (256-319) | DROP 2 (320-447) | Outro (448-511)
      // ======================================================================
      const s = rawS % 512;
      const bar = Math.floor(s / 8);
      const beat = s % 8;
      const isIntro = (s < 64);
      const isBuild = (s >= 64 && s < 128);
      const isDrop1 = (s >= 128 && s < 256);
      const isBreak = (s >= 256 && s < 320);
      const isDrop2 = (s >= 320 && s < 448);
      const isOutro = (s >= 448);

      // Classic Slavic Minor Donk Bass Notes (D minor: D, Bb, C, A / D, F, G, A)
      const donkSeqA = [146.83, 146.83, 116.54, 116.54, 130.81, 130.81, 110.00, 130.81];
      const donkSeqB = [146.83, 174.61, 164.81, 146.83, 196.00, 174.61, 164.81, 130.81];
      const donkF = ((isDrop2 || bar % 8 >= 4) ? donkSeqB : donkSeqA)[bar % 8];

      // 1. Massive Slavic 4-on-the-floor Kick (even steps)
      if (!isBreak && (beat % 2 === 0)) {
        if (!isBuild || s < 112) {
          this._rKick(t, (isDrop1 || isDrop2) ? 0.30 : 0.22, 162, 42, 0.16);
        }
      }
      // Build-up snare roll!
      if (isBuild) {
        const roll = (s >= 112) ? true : (s >= 96 ? (beat % 2 === 0) : (beat % 4 === 2));
        if (roll) this._rSnare(t, 0.12 + ((s - 64) / 64) * 0.12, 0.09, 1750);
      }

      // 2. ICONIC BOUNCY OFF-BEAT DONK BASS (odd steps!)
      if (!isBreak && (beat % 2 === 1)) {
        const donkVol = (isDrop1 || isDrop2) ? 0.21 : (isIntro ? 0.11 : 0.14);
        const osc = this.ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(donkF * 1.06, t);
        osc.frequency.exponentialRampToValueAtTime(donkF, t + 0.04);
        const flt = this.ctx.createBiquadFilter();
        flt.type = "bandpass";
        flt.frequency.setValueAtTime((isDrop1 || isDrop2) ? 760 : 540, t);
        flt.Q.value = 2.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(donkVol, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.155);
        osc.connect(flt); flt.connect(g); g.connect(this.radioBus || this.master);
        osc.start(t); osc.stop(t + 0.165);
        // Sub layer under the donk so it slaps!
        if (isDrop1 || isDrop2) this._rTone(donkF * 0.5, "sine", t, 0.14, 0.16, 260);
        // Crisp off-beat rave hi-hat
        if (isDrop1 || isDrop2) this._rHat(t, 0.075, 0.055);
      }
      // Clap on beats 2 & 6 during drops
      if ((isDrop1 || isDrop2) && (beat === 2 || beat === 6)) {
        this._rSnare(t, 0.15, 0.11, 2100);
      }

      // 3. Catchy Slavic Rave Lead Synth Riff (Drops + Dramatic Breakdown!)
      const raveRiff1 = [
        293.66, 0, 349.23, 0, 440.00, 392.00, 349.23, 329.63,
        293.66, 0, 261.63, 293.66, 349.23, 0, 329.63, 0,
        293.66, 0, 349.23, 440.00, 523.25, 0, 440.00, 392.00,
        349.23, 329.63, 293.66, 261.63, 293.66, 0, 0, 0
      ];
      const raveRiff2 = [
        587.33, 587.33, 0, 523.25, 440.00, 0, 523.25, 587.33,
        659.25, 0, 587.33, 523.25, 440.00, 0, 349.23, 0,
        466.16, 466.16, 0, 440.00, 392.00, 0, 440.00, 466.16,
        523.25, 440.00, 392.00, 329.63, 293.66, 0, 440.00, 0
      ];
      if (isDrop1 || isBreak) {
        const rn = raveRiff1[s % raveRiff1.length];
        if (rn > 0) this._rTone(rn, "sawtooth", t, 0.17, isBreak ? 0.13 : 0.11, 2300);
        if (isBreak && beat === 0) this._rTone(donkF * 0.5, "triangle", t, 1.35, 0.14, 480);
      } else if (isDrop2) {
        const rn2 = raveRiff2[s % raveRiff2.length];
        if (rn2 > 0) {
          this._rTone(rn2, "sawtooth", t, 0.16, 0.125, 2600, -7);
          this._rTone(rn2 * 0.5, "square", t, 0.15, 0.065, 1600, 7);
        }
      } else if (isIntro && s >= 32) {
        const rnI = raveRiff1[s % raveRiff1.length];
        if (rnI > 0) this._rTone(rnI, "triangle", t, 0.15, 0.075, 1100);
      }

    } else if (stationIdx === 3) {
      // ======================================================================
      // STATION 3: TAIGA NIGHT LO-FI — 93-Second Midnight Jazz Rhodes & Boom-Bap (256 steps!)
      // Sections: Intro (0-31) | Groove A (32-95) | Solo B (96-159) | Breakdown (160-191) | Final Groove (192-255)
      // ======================================================================
      const s = rawS % 256;
      const bar = Math.floor(s / 8); // 32 bars total
      const beat = s % 8;
      const isIntro = (s < 32);
      const isBreak = (s >= 160 && s < 192);
      const isSolo  = ((s >= 96 && s < 160) || (s >= 192));

      // Lush 8-bar Jazz 7th/9th Chord Progressions!
      const jazzProg = [
        { b: 110.00, ch: [220.00, 261.63, 329.63, 392.00] }, // Am7
        { b:  73.42, ch: [174.61, 220.00, 261.63, 329.63] }, // Dm9
        { b:  98.00, ch: [196.00, 246.94, 293.66, 349.23] }, // G7
        { b: 130.81, ch: [246.94, 293.66, 329.63, 392.00] }, // Cmaj9
        { b:  87.31, ch: [174.61, 220.00, 261.63, 329.63] }, // Fmaj7
        { b: 123.47, ch: [220.00, 246.94, 293.66, 349.23] }, // Bm7b5
        { b:  82.41, ch: [164.81, 207.65, 246.94, 293.66] }, // E7
        { b: 110.00, ch: [220.00, 261.63, 329.63, 493.88] }  // Am9
      ];
      const jc = jazzProg[bar % 8];

      // 1. Warm Dusty Electric Piano (Rhodes) Chords
      if (beat === 0 || (beat === 5 && !isIntro && !isBreak)) {
        const cVol = (beat === 0) ? 0.088 : 0.052;
        const cDur = (beat === 0) ? 1.85 : 0.85;
        for (let ci = 0; ci < jc.ch.length; ci++) {
          this._rTone(jc.ch[ci], "sine", t + ci * 0.014, cDur, cVol, 1600);
          this._rTone(jc.ch[ci] * 2.0, "triangle", t + ci * 0.014, cDur * 0.45, cVol * 0.22, 1400);
        }
      }

      // 2. Deep Warm Upright Lo-Fi Bassline
      if (beat === 0 || beat === 3 || (beat === 6 && !isBreak)) {
        const bFreq = (beat === 6) ? jc.b * 1.122 : jc.b;
        this._rTone(bFreq, "triangle", t, 0.65, 0.17, 360);
      }

      // 3. Laid-Back Boom-Bap Lo-Fi Drums
      if (!isIntro && !isBreak) {
        if (beat === 0 || beat === 3 || (bar % 2 === 1 && beat === 5)) this._rKick(t, 0.22, 118, 44, 0.18);
        if (beat === 2 || beat === 6) this._rSnare(t, 0.125, 0.12, 1250);
        this._rHat(t, (beat % 2 === 0) ? 0.05 : 0.032, 0.035);
      }

      // 4. Dreamy Rhodes Bell Solo Melody (Sections B, Breakdown & Final Groove!)
      const lofiSolo = [
        523.25, 0, 659.25, 587.33, 523.25, 0, 440.00, 0,
        392.00, 0, 440.00, 523.25, 587.33, 0, 0, 0,
        659.25, 0, 783.99, 659.25, 587.33, 523.25, 440.00, 0,
        493.88, 0, 440.00, 392.00, 329.63, 0, 0, 0
      ];
      if (isSolo || isBreak) {
        const ln = lofiSolo[s % lofiSolo.length];
        if (ln > 0) this._rTone(ln, "sine", t, 0.62, isBreak ? 0.105 : 0.095, 1900);
      }
    } else if (stationIdx === 4) {
      // ======================================================================
      // STATION 4: OBLAST SYMPHONY 107.7 — 15.5-MINUTE 5-PIECE PUBLIC-DOMAIN CONCERT!
      //   1. Beethoven's "Ode to Joy"           (~4m 56s, 5 rich movements) + 3.5s pause
      //   2. State Anthem of the USSR           (~2m 38s, fanfare + 2 verses + modulated finale) + 3.5s pause
      //   3. Rossini's "William Tell Overture"  (~2m 38s, galloping brass & racing strings) + 3.5s pause
      //   4. "Yankee Doodle" Symphonic March    (~2m 35s, fife, snare, brass band & modulation) + 3.5s pause
      //   5. Tchaikovsky's "1812 Overture"      (~2m 42s, brass victory, carillon bells & cannons) + 3.5s pause
      // ======================================================================
      const PAUSE = 16; // 3.52s concert-hall silence between symphonies
      const T1_END = 1344, T1_P = T1_END + PAUSE;
      const T2_END = T1_P + 720, T2_P = T2_END + PAUSE;
      const T3_END = T2_P + 720, T3_P = T3_END + PAUSE;
      const T4_END = T3_P + 704, T4_P = T4_END + PAUSE;
      const T5_END = T4_P + 736, TOTAL = T5_END + PAUSE;
      const s = rawS % TOTAL;

      const N = {
        G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47, C3: 130.81, Cs3: 138.59, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Gs3: 207.65,
        A3: 220.00, Bb3: 233.08, B3: 246.94, C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Gs4: 415.30,
        A4: 440.00, Bb4: 466.16, B4: 493.88, C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77
      };
      const trSemi = (f, semi) => f > 0 ? f * Math.pow(2, semi / 12) : 0;

      // Rich orchestral brass + strings helper
      const playBrass = (freq, dur, vol, cut = 1750) => {
        if (!freq) return;
        this._rTone(freq, "sawtooth", t, dur, vol, cut);
        this._rTone(freq * 1.0045, "sawtooth", t, dur * 0.96, vol * 0.65, cut * 0.9);
        this._rTone(freq * 0.5, "triangle", t, dur * 1.05, vol * 0.55, 900);
      };
      const playStrings = (freq, dur, vol, cut = 2200) => {
        if (!freq) return;
        this._rTone(freq, "triangle", t, dur, vol, cut);
        this._rTone(freq * 1.003, "sine", t, dur * 1.05, vol * 0.55, cut);
      };
      const playBell = (freq, vol = 0.065) => {
        if (!freq) return;
        this._rTone(freq * 2.0, "sine", t, 0.72, vol, 4200);
        this._rTone(freq * 3.0, "sine", t, 0.45, vol * 0.45, 5200);
      };

      // Silence pause between symphonies
      if ((s >= T1_END && s < T1_P) || (s >= T2_END && s < T2_P) || (s >= T3_END && s < T3_P) || (s >= T4_END && s < T4_P) || s >= T5_END) {
        this.currentSymphonyTrack = "🎻 Intermission...";
        return;
      }

      if (s < T1_END) {
        // ------------------------------------------------------------------
        // TRACK 1: BEETHOVEN'S ODE TO JOY (5 Rich Movements, ~4m 56s!)
        // ------------------------------------------------------------------
        const mvt = s < 192 ? 0 : (s < 384 ? 1 : (s < 640 ? 2 : (s < 896 ? 3 : 4)));
        const mvtNames = ["Ode to Joy • I. Cellos", "Ode to Joy • II. Strings", "Ode to Joy • III. Joyous Brass", "Ode to Joy • IV. Alla Marcia", "Ode to Joy • V. Grand Finale"];
        this.currentSymphonyTrack = "🎻 " + mvtNames[mvt];

        const p = s % 128;
        const odeMel = [
          N.Fs4,0, N.Fs4,0, N.G4,0,  N.A4,0,  N.A4,0,  N.G4,0,  N.Fs4,0, N.E4,0,
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.Fs4,0, 0,N.E4,  N.E4,0,  0,0,
          N.Fs4,0, N.Fs4,0, N.G4,0,  N.A4,0,  N.A4,0,  N.G4,0,  N.Fs4,0, N.E4,0,
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.E4,0,  0,N.D4,  N.D4,0,  0,0,
          N.E4,0,  N.E4,0,  N.Fs4,0, N.D4,0,  N.E4,0,  N.Fs4,N.G4, N.Fs4,0, N.D4,0,
          N.E4,0,  N.Fs4,N.G4, N.Fs4,0, N.E4,0, N.D4,0, N.E4,0,  N.A3,0,  0,0,
          N.Fs4,0, N.Fs4,0, N.G4,0,  N.A4,0,  N.A4,0,  N.G4,0,  N.Fs4,0, N.E4,0,
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.E4,0,  0,N.D4,  N.D4,0,  0,0
        ];
        const odeHarm = [
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.Fs4,0, N.E4,0,  N.D4,0,  N.Cs4,0,
          N.A3,0,  N.A3,0,  N.Cs4,0, N.D4,0,  N.D4,0,  0,N.Cs4, N.Cs4,0, 0,0,
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.Fs4,0, N.E4,0,  N.D4,0,  N.Cs4,0,
          N.A3,0,  N.A3,0,  N.Cs4,0, N.D4,0,  N.Cs4,0, 0,N.A3,  N.A3,0,  0,0,
          N.Cs4,0, N.Cs4,0, N.D4,0,  N.A3,0,  N.Cs4,0, N.D4,N.E4, N.D4,0, N.A3,0,
          N.Cs4,0, N.D4,N.E4, N.D4,0, N.Cs4,0, N.A3,0, N.B3,0,  N.E3,0,  0,0,
          N.D4,0,  N.D4,0,  N.E4,0,  N.Fs4,0, N.Fs4,0, N.E4,0,  N.D4,0,  N.Cs4,0,
          N.A3,0,  N.A3,0,  N.Cs4,0, N.D4,0,  N.Cs4,0, 0,N.A3,  N.A3,0,  0,0
        ];
        const odeChords = [
          { b: N.D3, ch: [N.D4, N.Fs4, N.A4] }, { b: N.A2, ch: [N.Cs4, N.E4, N.A4] },
          { b: N.D3, ch: [N.D4, N.Fs4, N.A4] }, { b: N.A2, ch: [N.Cs4, N.E4, N.A4] },
          { b: N.D3, ch: [N.D4, N.Fs4, N.A4] }, { b: N.A2, ch: [N.Cs4, N.E4, N.A4] },
          { b: N.G3, ch: [N.B3, N.D4, N.G4] },  { b: N.D3, ch: [N.D4, N.Fs4, N.A4] },
          { b: N.A2, ch: [N.Cs4, N.E4, N.A4] }, { b: N.D3, ch: [N.D4, N.Fs4, N.A4] },
          { b: N.A2, ch: [N.Cs4, N.E4, N.A4] }, { b: N.D3, ch: [N.D4, N.Fs4, N.A4] },
          { b: N.D3, ch: [N.D4, N.Fs4, N.A4] }, { b: N.A2, ch: [N.Cs4, N.E4, N.A4] },
          { b: N.A2, ch: [N.Cs4, N.E4, N.A4] }, { b: N.D3, ch: [N.D4, N.Fs4, N.A4] }
        ];
        // Modulate to Bb Major (-4) in Mvt 4 March, and lift +2 (E Major!) in the last 256 steps of Finale!
        const semi = mvt === 3 ? -4 : (s >= 1088 ? 2 : 0);
        const barIdx = Math.floor(p / 8);
        const beat = p % 8;
        const mel = trSemi(odeMel[p], semi);
        const harm = trSemi(odeHarm[p], semi);
        const crd = odeChords[barIdx];

        if (mvt === 0) {
          // Mvt I: Warm low cellos & gentle contrabass
          if (mel) playStrings(mel * 0.5, 0.44, 0.11, 1100);
          if (beat === 0) this._rTone(trSemi(crd.b, semi) * 0.5, "triangle", t, 0.9, 0.12, 320);
        } else if (mvt === 1) {
          // Mvt II: Singing violins + woodwind counter-arpeggio
          if (mel) playStrings(mel, 0.44, 0.095, 2200);
          if (harm) playStrings(harm, 0.42, 0.055, 1600);
          const arpNote = trSemi(crd.ch[beat % 3], semi);
          if (beat % 2 === 1) this._rTone(arpNote * 2.0, "sine", t, 0.24, 0.032, 2600);
          if (beat === 0 || beat === 4) this._rTone(trSemi(crd.b, semi), "triangle", t, 0.72, 0.13, 420);
        } else if (mvt === 2) {
          // Mvt III: Joyous Full Brass & Choir Strings
          if (mel) playBrass(mel, 0.44, 0.088, 1900);
          if (harm) playStrings(harm, 0.44, 0.072, 1800);
          if (beat === 0 || beat === 4) {
            this._rTone(trSemi(crd.b, semi), "triangle", t, 0.78, 0.15, 420);
            for (const cf of crd.ch) this._rTone(trSemi(cf, semi), "triangle", t, 0.80, 0.036, 1300);
            if (beat === 0) this._rKick(t, 0.18, 112, 50, 0.22);
          }
          if (beat === 2 || beat === 6) this._rHat(t, 0.035, 0.045);
        } else if (mvt === 3) {
          // Mvt IV: Alla Marcia! Bouncing military march + piccolo fife + snare!
          if (mel) {
            playBrass(mel, 0.26, 0.082, 1850);
            this._rTone(mel * 2.0, "sine", t, 0.22, 0.045, 3200); // Bright piccolo march doubling!
          }
          if (beat % 2 === 0) this._rTone(trSemi(crd.b, semi), "triangle", t, 0.32, 0.14, 460);
          if (beat === 0 || beat === 4) this._rKick(t, 0.17, 116, 48, 0.18);
          if (beat === 2 || beat === 5 || beat === 6) this._rSnare(t, 0.075, 0.08, 1900);
        } else {
          // Mvt V: Grand Fortissimo Choral Finale (+2 modulation climax!)
          if (mel) {
            playBrass(mel, 0.46, 0.098, 2200);
            playStrings(mel * 2.0, 0.44, 0.052, 2800); // Soaring high violins!
            if (beat === 0 || beat === 4) playBell(mel, 0.042);
          }
          if (harm) playBrass(harm, 0.42, 0.055, 1450);
          if (beat === 0 || beat === 4) {
            this._rTone(trSemi(crd.b, semi), "triangle", t, 0.85, 0.17, 420);
            for (const cf of crd.ch) this._rTone(trSemi(cf, semi), "triangle", t, 0.92, 0.048, 1450);
            this._rKick(t, 0.22, 108, 46, 0.26);
          }
          if (beat === 2 || beat === 6 || (s >= 1088 && beat === 7)) this._rSnare(t, 0.08, 0.09, 1750);
        }

      } else if (s < T2_END) {
        // ------------------------------------------------------------------
        // TRACK 2: STATE ANTHEM OF THE USSR (~2m 38s, Fanfare + 2 Verses + Modulated Finale!)
        // ------------------------------------------------------------------
        const k = s - T1_P;
        this.currentSymphonyTrack = k >= 512 ? "🎺 Soviet Anthem • Grand Finale" : "🎺 State Anthem of the USSR";
        const p = k % 128;
        const semi = k >= 512 ? 2 : 0; // Key-lift to D Major for the final chorus!
        const ussrMel = [
          0,N.G4,  N.C5,0,  0,N.G4,  N.A4,0,   N.B4,0,  0,N.E4,  N.E4,0,  0,0,
          N.A4,0,  0,N.G4,  N.F4,0,  N.G4,0,   0,N.C4,  N.C4,0,  0,0,     0,0,
          N.D4,0,  0,N.D4,  N.E4,0,  N.F4,0,   0,N.F4,  N.G4,0,  N.A4,0,  N.B4,0,
          N.C5,0,  0,0,     N.D5,0,  0,0,      0,0,     N.G4,0,  0,0,     0,0,
          N.E5,0,  0,0,     N.D5,0,  N.C5,0,   N.D5,0,  0,N.B4,  N.G4,0,  0,0,
          N.C5,0,  0,0,     N.B4,0,  N.A4,0,   N.B4,0,  0,N.E4,  N.E4,0,  0,0,
          N.A4,0,  0,N.G4,  N.F4,0,  N.G4,0,   0,N.C4,  N.C4,0,  N.C5,0,  N.B4,0,
          N.A4,0,  N.G4,0,  N.A4,0,  N.B4,0,   N.C5,0,  0,0,     N.C5,0,  0,0
        ];
        const ussrChords = [
          { b: N.C3, ch: [N.C4, N.E4, N.G4] }, { b: N.G3, ch: [N.B3, N.D4, N.G4] },
          { b: N.A2, ch: [N.C4, N.E4, N.A4] }, { b: N.E3, ch: [N.E4, N.G4, N.B4] },
          { b: N.F3, ch: [N.C4, N.F4, N.A4] }, { b: N.C3, ch: [N.C4, N.E4, N.G4] },
          { b: N.D3, ch: [N.D4, N.F4, N.A4] }, { b: N.G3, ch: [N.B3, N.D4, N.G4] }
        ];
        const barIdx = Math.floor(p / 8);
        const beat = p % 8;
        const isChorus = p >= 64;
        const mel = trSemi(ussrMel[p], semi);
        const chord = ussrChords[barIdx % ussrChords.length];
        if (mel) {
          playBrass(mel, 0.50, isChorus ? 0.098 : 0.082, isChorus ? 2100 : 1650);
          if (k >= 256) playStrings(mel * 2.0, 0.46, 0.042, 2600);
        }
        if (beat === 0 || beat === 4) {
          this._rTone(trSemi(chord.b, semi), "triangle", t, 0.85, 0.16, 380);
          if (beat === 0) {
            for (const cf of chord.ch) this._rTone(trSemi(cf, semi), "triangle", t, 1.05, isChorus ? 0.052 : 0.038, 1200);
            this._rKick(t, 0.22, 100, 46, 0.26);
          }
        }
        if (beat === 2 || beat === 6 || (isChorus && beat === 7)) this._rSnare(t, isChorus ? 0.088 : 0.062, 0.085, 1800);

      } else if (s < T3_END) {
        // ------------------------------------------------------------------
        // TRACK 3: ROSSINI'S WILLIAM TELL OVERTURE FINALE (~2m 38s, Galloping Brass!)
        // ------------------------------------------------------------------
        const k = s - T2_P;
        this.currentSymphonyTrack = "🐎 William Tell Overture";
        const p = k % 128;
        const semi = k >= 512 ? 2 : 0;
        const wtMel = [
          // Iconic galloping motif: B3-B3-B3 | B3-B3-E4 | Fs4-Gs4-E4 | B3-B3-B3 | B3-E4-Gs4 | Fs4-Ds4-B3
          N.B3,N.B3,N.B3,0, N.B3,N.B3,N.E4,0,  N.Fs4,0,N.Gs4,0, N.E4,0,N.B3,N.B3,
          N.B3,0,N.B3,N.B3, N.E4,0,N.Gs4,0,    N.Fs4,0,N.Ds4||N.Eb4,0, N.B3,0,N.B3,N.B3,
          N.B3,0,N.B3,N.B3, N.E4,0,N.Fs4,0,    N.Gs4,0,N.E4,0,  N.Gs4,0,N.B4,0,
          N.A4,0,N.Gs4,0,   N.Fs4,0,N.E4,0,    N.Fs4,0,N.E4,0,  N.E4,0,0,0,
          // Racing Strings B-Section!
          N.B4,N.B4,N.B4,0, N.Gs4,0,N.E4,0,    N.A4,N.A4,N.A4,0, N.Fs4,0,N.Eb4,0,
          N.Gs4,N.Gs4,N.Gs4,0, N.E4,0,N.B3,0,  N.Fs4,0,N.Gs4,0,  N.A4,0,N.B4,0,
          N.B4,N.B4,N.B4,0, N.B4,N.B4,N.E5,0,  N.D5,0,N.Cs5,0,   N.B4,0,N.A4,0,
          N.Gs4,0,N.Fs4,0,  N.E4,0,N.Fs4,0,    N.E4,0,N.E4,0,    0,0,0,0
        ];
        const wtBass = [N.E3, N.E3, N.B2, N.E3, N.E3, N.B2, N.A2, N.B2, N.E3, N.B2, N.E3, N.B2, N.E3, N.A2, N.B2, N.E3];
        const barIdx = Math.floor(p / 8);
        const beat = p % 8;
        const mel = trSemi(wtMel[p], semi);
        if (mel) {
          playBrass(mel, 0.22, 0.088, 2150);
          playStrings(mel * 2.0, 0.20, 0.045, 2900);
        }
        if (beat % 2 === 0) this._rTone(trSemi(wtBass[barIdx], semi), "triangle", t, 0.24, 0.14, 480);
        // Classic gallop percussion: da-da-DUM!
        if (beat === 0 || beat === 4) this._rKick(t, 0.18, 122, 50, 0.16);
        if (beat === 2 || beat === 3 || beat === 6 || beat === 7) this._rSnare(t, 0.065, 0.06, 2100);

      } else if (s < T4_END) {
        // ------------------------------------------------------------------
        // TRACK 4: YANKEE DOODLE SYMPHONIC FIFE & DRUM MARCH (~2m 35s!)
        // ------------------------------------------------------------------
        const k = s - T3_P;
        this.currentSymphonyTrack = "🥁 Yankee Doodle March";
        const p = k % 128;
        const semi = k >= 448 ? 2 : 0; // Grand parade modulation up +2!
        const ydMel = [
          // Verse: C C D E | C E D G3 | C C D E | C B3 - -
          N.C5,0, N.C5,0, N.D5,0, N.E5,0,   N.C5,0, N.E5,0, N.D5,0, N.G4,0,
          N.C5,0, N.C5,0, N.D5,0, N.E5,0,   N.C5,0, 0,0,    N.B4,0, 0,0,
          N.C5,0, N.C5,0, N.D5,0, N.E5,0,   N.F5,0, N.E5,0, N.D5,0, N.C5,0,
          N.B4,0, N.G4,0, N.A4,0, N.B4,0,   N.C5,0, 0,0,    N.C5,0, 0,0,
          // Chorus: A . B A | G A B - | G . A G | F E G -
          N.A4,0, 0,N.B4, N.A4,0, N.G4,0,   N.A4,0, N.B4,0, N.C5,0, 0,0,
          N.G4,0, 0,N.A4, N.G4,0, N.F4,0,   N.E4,0, N.G4,0, 0,0,    0,0,
          N.A4,0, 0,N.B4, N.A4,0, N.G4,0,   N.A4,0, N.B4,0, N.C5,0, N.A4,0,
          N.G4,0, N.C5,0, N.B4,0, N.D5,0,   N.C5,0, 0,0,    N.C5,0, 0,0
        ];
        const ydBass = [N.C3, N.G2, N.C3, N.G2, N.C3, N.F3, N.G2, N.C3, N.F3, N.C3, N.G2, N.C3, N.F3, N.C3, N.G2, N.C3];
        const barIdx = Math.floor(p / 8);
        const beat = p % 8;
        const mel = trSemi(ydMel[p], semi);
        if (mel) {
          // Crisp Piccolo Fife lead + Brass band counter-voice!
          this._rTone(mel * 1.0, "sine", t, 0.24, 0.085, 3400);
          this._rTone(mel * 2.0, "triangle", t, 0.20, 0.036, 4000);
          if (k >= 128) playBrass(mel * 0.5, 0.26, 0.072, 1650);
        }
        if (beat === 0 || beat === 4) {
          this._rTone(trSemi(ydBass[barIdx], semi), "triangle", t, 0.34, 0.15, 420);
          this._rKick(t, 0.19, 114, 48, 0.18);
        }
        // Iconic military snare parade cadence
        if (beat === 2 || beat === 5 || beat === 6 || beat === 7) this._rSnare(t, beat === 2 || beat === 6 ? 0.09 : 0.05, 0.07, 2200);

      } else {
        // ------------------------------------------------------------------
        // TRACK 5: TCHAIKOVSKY'S 1812 OVERTURE FINALE (~2m 42s, Bells & Cannons!)
        // ------------------------------------------------------------------
        const k = s - T4_P;
        this.currentSymphonyTrack = "🔔 1812 Overture Finale";
        const p = k % 128;
        const semi = k >= 512 ? 2 : 0;
        const o1812Mel = [
          // Triumphant Brass Victory Fanfare (Eb Major -> F Major!)
          N.Eb4,0, N.G4,0,  N.Bb4,0, 0,0,     N.C5,0,  N.Bb4,0, N.G4,0,  N.Eb4,0,
          N.F4,0,  N.G4,0,  N.Ab4||N.Gs4,0, N.G4,0, N.F4,0, 0,0, N.Bb3,0, 0,0,
          N.Eb4,0, N.G4,0,  N.Bb4,0, N.Eb5,0, N.D5,0,  N.C5,0,  N.Bb4,0, N.G4,0,
          N.F4,0,  N.Bb4,0, N.G4,0,  N.F4,0,  N.Eb4,0, 0,0,     N.Eb4,0, 0,0,
          // Soaring Cathedral Carillon & Cannon Climax!
          N.Bb4,0, N.C5,0,  N.D5,0,  N.Eb5,0, N.Eb5,0, N.D5,0,  N.C5,0,  N.Bb4,0,
          N.G4,0,  N.Bb4,0, N.C5,0,  N.Bb4,0, N.G4,0,  N.F4,0,  N.Eb4,0, 0,0,
          N.Eb5,0, 0,0,     N.D5,0,  N.C5,0,  N.Bb4,0, 0,0,     N.G4,0,  N.Bb4,0,
          N.C5,0,  N.D5,0,  N.Eb5,0, 0,0,     N.Eb5,0, 0,0,     N.Eb5,0, 0,0
        ];
        const o1812Bass = [N.Eb3, N.Eb3, N.Bb2, N.Bb2, N.Eb3, N.C3, N.Bb2, N.Eb3, N.Bb2, N.Eb3, N.C3, N.Bb2, N.Eb3, N.Bb2, N.Bb2, N.Eb3];
        const barIdx = Math.floor(p / 8);
        const beat = p % 8;
        const mel = trSemi(o1812Mel[p], semi);
        if (mel) {
          playBrass(mel, 0.48, 0.095, 2050);
          playStrings(mel * 2.0, 0.44, 0.048, 2700);
        }
        // Shimmering Cathedral Carillon Bells peeling across the finale!
        if (p >= 64 || k >= 256) {
          const bellPool = [N.Eb4, N.G4, N.Bb4, N.Eb5, N.Bb4, N.G4];
          if (beat % 2 === 0) playBell(trSemi(bellPool[(p >> 1) % bellPool.length], semi), 0.055);
        }
        if (beat === 0 || beat === 4) {
          this._rTone(trSemi(o1812Bass[barIdx], semi), "triangle", t, 0.85, 0.17, 380);
          this._rKick(t, 0.24, 96, 40, 0.30);
        }
        // Iconic 1812 Cannon Timpani Booms on climax downbeats!
        if ((p === 64 || p === 80 || p === 96 || p === 112 || p === 120) && k >= 128) {
          this._rKick(t, 0.38, 84, 28, 0.45);
          this._rSnare(t, 0.14, 0.22, 650);
        }
      }
    }
  }
});


Object.assign(KK.AudioEngine.prototype, {
  updateTornadoAudio(intensity = 0, dt = 0.016) {
    if (!this.started || this.muted || !this.torRoarGain || !this.torHowlGain) return;
    const t = this.ctx.currentTime;
    const lvl = Math.max(0, Math.min(1, intensity || 0));
    this._torPhase = (this._torPhase || 0) + (dt || 0.016) * (1.2 + lvl * 2.4);
    this._torLastSeen = performance.now();
    if (lvl <= 0.005) {
      this.torRoarGain.gain.setTargetAtTime(0.0, t, 0.25);
      this.torHowlGain.gain.setTargetAtTime(0.0, t, 0.25);
      return;
    }
    // Continuous freight-train broadband vortex roar + shifting resonant wind shear (ZERO helicopter chop!)
    const surge = 0.80 + 0.20 * Math.sin(this._torPhase * 0.9) + 0.10 * Math.cos(this._torPhase * 2.3);
    this.torRoarLP.frequency.setTargetAtTime(120 + lvl * 260 + Math.sin(this._torPhase * 1.4) * 35, t, 0.14);
    this.torRoarGain.gain.setTargetAtTime(Math.min(0.68, lvl * 0.56 * surge), t, 0.14);
    this.torHowlBP.frequency.setTargetAtTime(340 + lvl * 520 + Math.sin(this._torPhase * 2.1) * 140, t, 0.12);
    this.torHowlBP.Q.setTargetAtTime(2.6 + lvl * 3.4, t, 0.15);
    this.torHowlGain.gain.setTargetAtTime(Math.min(0.32, lvl * 0.26 * surge), t, 0.14);
    // Occasional snapping debris/timber crack when very close to funnel
    this._torCrackCd = (this._torCrackCd || 0) - (dt || 0.016);
    if (lvl > 0.42 && this._torCrackCd <= 0 && this.noiseBuf) {
      this._torCrackCd = 0.35 + Math.random() * 0.85;
      const cSrc = this.ctx.createBufferSource();
      cSrc.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 1100 + Math.random() * 1400; bp.Q.value = 2.2;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(0.001, t);
      cg.gain.linearRampToValueAtTime(lvl * 0.22, t + 0.008);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.08 + Math.random() * 0.07);
      cSrc.connect(bp); bp.connect(cg); cg.connect(this.ambientBus);
      cSrc.start(t, Math.random() * 1.5, 0.18);
    }
  },

  playTornadoRoar(intensity = 0.6) {
    this.updateTornadoAudio(intensity, 0.05);
  },

  playGeigerClick(intensity = 0.5) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const vol = Math.min(0.24, 0.04 + intensity * 0.16);
    const osc = this.ctx.createOscillator();
    osc.type = "square";
    osc.frequency.setValueAtTime(2400 + Math.random() * 1800, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.0065);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.0075);
  },

  playAirRaidSiren() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const dst = this.master;
    for (const det of [1.0, 1.012]) {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220 * det, t);
      osc.frequency.exponentialRampToValueAtTime(640 * det, t + 2.2);
      osc.frequency.setValueAtTime(640 * det, t + 3.0);
      osc.frequency.exponentialRampToValueAtTime(240 * det, t + 5.2);
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.value = 540; bp.Q.value = 1.6;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.5);
      g.gain.setValueAtTime(0.18, t + 4.2);
      g.gain.exponentialRampToValueAtTime(0.001, t + 5.3);
      osc.connect(bp); bp.connect(g); g.connect(dst);
      osc.start(t); osc.stop(t + 5.4);
    }
  }
});
