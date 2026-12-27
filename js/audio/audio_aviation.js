// ============================================================================
// js/audio/audio_aviation.js — Aircraft & Helicopter Engine/Rotor Synth, Flyovers, Radar, Missiles, Flares & Parachutes
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AudioEngine.prototype, {
  // Safe random buffer start offset (uses shared _noiseOffset if loaded from audio_engines.js)
  _aviNoiseOffset(dur = 0.25) {
    if (typeof this._noiseOffset === "function") return this._noiseOffset(dur);
    if (!this.noiseBuf || !this.noiseBuf.duration) return 0;
    const maxOff = Math.max(0, this.noiseBuf.duration - Math.max(0.05, dur) - 0.02);
    return maxOff > 0 ? Math.random() * maxOff : 0;
  },

  // ==========================================================================
  // v19.1 AVIATION AUDIO ENGINE:
  // • Comfortable muffled cabin prop/turbine hum for the pilot (NEVER ear-splitting!)
  // • THUNDEROUS external Doppler-shifted jet/afterburner flyover roar for bystanders!
  // • Per-class jet character (Heavy Turbofan vs. Twin/Single Fighter) + crisp cockpit avionics!
  // ==========================================================================
  _ensurePlaneNodes() {
    if (this._planeNodes || !this.started) return;
    const ctx = this.ctx;

    // Dedicated Aircraft Bus with gentle harshness scoop & warm ceiling (ZERO grating metal!)
    const planeBus = ctx.createGain();
    planeBus.gain.value = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.05;
    const planeNotch = ctx.createBiquadFilter();
    planeNotch.type = "peaking";
    planeNotch.frequency.value = 3200;
    planeNotch.Q.value = 0.9;
    planeNotch.gain.value = -6.0;
    const planeLP = ctx.createBiquadFilter();
    planeLP.type = "lowpass";
    planeLP.frequency.value = 4600;
    planeLP.Q.value = 0.55;
    planeBus.connect(planeNotch);
    planeNotch.connect(planeLP);
    planeLP.connect(this.compressor || this.master);

    // Gentle symmetric warm-saturation curves (smooth analog thickness, ZERO harsh square-wave scraping!)
    const satCurve = new Float32Array(256);
    const satNorm = Math.tanh(1.45);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      satCurve[i] = Math.tanh(x * 1.45) / satNorm;
    }
    const abCurve = new Float32Array(512);
    const abNorm = Math.tanh(1.85);
    for (let i = 0; i < 512; i++) {
      const x = (i * 2) / 511 - 1;
      abCurve[i] = Math.tanh(x * 1.85) / abNorm;
    }

    // 1. SMOOTH RADIAL / PROPELLER ENGINE STACK (Warm triangle/sine harmonics — ZERO harsh sawtooth buzz!)
    const propOsc  = ctx.createOscillator(); propOsc.type  = "triangle"; propOsc.frequency.value = 48;
    if (typeof ctx.createPeriodicWave === "function" && !this._radialPulseWave) {
      // Richer 9-cylinder radial firing harmonics (rolls off cleanly, zero harsh buzz)
      const nH = 16;
      const real = new Float32Array(nH);
      const imag = new Float32Array(nH);
      for (let h = 1; h < nH; h++) {
        imag[h] = (1.0 / Math.pow(h, 1.15)) * (h % 2 === 0 ? 0.55 : 1.0);
      }
      this._radialPulseWave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    }
    if (this._radialPulseWave && typeof propOsc.setPeriodicWave === "function") {
      propOsc.setPeriodicWave(this._radialPulseWave);
    }
    const propHarm = ctx.createOscillator(); propHarm.type = "sine";     propHarm.frequency.value = 72;
    const propHarmG = ctx.createGain(); propHarmG.gain.value = 0.42;
    const propSub  = ctx.createOscillator(); propSub.type  = "sine";     propSub.frequency.value = 24;
    const propSat  = ctx.createWaveShaper(); propSat.curve = satCurve;
    const propFlt  = ctx.createBiquadFilter(); propFlt.type = "lowpass"; propFlt.frequency.value = 240; propFlt.Q.value = 0.85;
    const propChop = ctx.createGain(); propChop.gain.value = 0.86;
    const bpfLfo   = ctx.createOscillator(); bpfLfo.type = "sine"; bpfLfo.frequency.value = 18;
    const bpfDepth = ctx.createGain(); bpfDepth.gain.value = 0.14;
    bpfLfo.connect(bpfDepth); bpfDepth.connect(propChop.gain);
    const propGain = ctx.createGain(); propGain.gain.value = 0.0;
    propOsc.connect(propSat);
    propHarm.connect(propHarmG); propHarmG.connect(propSat);
    propSub.connect(propFlt);
    propSat.connect(propFlt); propFlt.connect(propChop); propChop.connect(propGain); propGain.connect(planeBus);
    propOsc.start(); propHarm.start(); propSub.start(); bpfLfo.start();

    // Dedicated 4-second Seamless Turbulent Brown-Noise Jet Exhaust Buffer (Click-free wrap crossfade!)
    const sr = ctx.sampleRate || 44100;
    const jLen = sr * 4;
    const jetRumbleBuf = ctx.createBuffer(1, jLen, sr);
    const jData = jetRumbleBuf.getChannelData(0);
    let brown = 0, brown2 = 0;
    for (let i = 0; i < jLen; i++) {
      const w = Math.random() * 2 - 1;
      brown = (brown + 0.028 * w) / 1.028;
      brown2 = (brown2 + 0.095 * w) / 1.095;
      // Seamless loop cross-modulating slow exhaust churn (3.5 Hz, 7.25 Hz, 11.75 Hz)
      const ph = (i / jLen) * Math.PI * 2;
      const churn = 0.78 + 0.12 * Math.sin(ph * 14) + 0.08 * Math.sin(ph * 29 + 1.3) + 0.05 * Math.sin(ph * 47 + 2.6);
      jData[i] = Math.max(-1, Math.min(1, (brown * 3.4 + brown2 * 0.95) * churn));
    }
    // 50ms wrap-around crossfade so looping never clicks at the 4-second seam
    const xfade = Math.min(2205, Math.floor(jLen * 0.05));
    for (let i = 0; i < xfade; i++) {
      const a = i / xfade;
      const tailIdx = jLen - xfade + i;
      jData[tailIdx] = jData[tailIdx] * (1 - a) + jData[i] * a;
    }

    // 2. JET EXHAUST DEEP SUB-BASS RUMBLE (Clean, chest-filling 35–155 Hz jet thunder!)
    const jetSubNoise = ctx.createBufferSource(); jetSubNoise.buffer = jetRumbleBuf; jetSubNoise.loop = true;
    const jetSubFlt   = ctx.createBiquadFilter(); jetSubFlt.type = "lowpass"; jetSubFlt.frequency.value = 130; jetSubFlt.Q.value = 0.85;
    const jetSubDrive = ctx.createGain(); jetSubDrive.gain.value = 2.4;
    const jetSubShelf = ctx.createBiquadFilter(); jetSubShelf.type = "lowshelf"; jetSubShelf.frequency.value = 68; jetSubShelf.gain.value = 8.5;
    const jetSubSat   = ctx.createWaveShaper(); jetSubSat.curve = satCurve;
    const jetSubGain  = ctx.createGain(); jetSubGain.gain.value = 0.0;
    jetSubNoise.connect(jetSubFlt); jetSubFlt.connect(jetSubDrive); jetSubDrive.connect(jetSubShelf); jetSubShelf.connect(jetSubSat); jetSubSat.connect(jetSubGain); jetSubGain.connect(planeBus);
    jetSubNoise.start();

    // 2B. ULTRA-DEEP TURBINE CORE SUB-HARMONIC PRESSURE (26–62 Hz felt rumble, pure smooth sine!)
    const jetCoreOsc  = ctx.createOscillator(); jetCoreOsc.type = "sine"; jetCoreOsc.frequency.value = 38;
    const jetCoreSub  = ctx.createOscillator(); jetCoreSub.type = "sine"; jetCoreSub.frequency.value = 26;
    const jetCoreLP   = ctx.createBiquadFilter(); jetCoreLP.type = "lowpass"; jetCoreLP.frequency.value = 95; jetCoreLP.Q.value = 0.7;
    const jetCoreGain = ctx.createGain(); jetCoreGain.gain.value = 0.0;
    jetCoreOsc.connect(jetCoreLP); jetCoreSub.connect(jetCoreLP);
    jetCoreLP.connect(jetCoreGain); jetCoreGain.connect(planeBus);
    jetCoreOsc.start(); jetCoreSub.start();

    // 3. JET PIPE CAVITY ROAR (Smooth, rich turbulent exhaust roar — clean for standard jets, deeper for fighters!)
    const jetNoise = ctx.createBufferSource(); jetNoise.buffer = jetRumbleBuf; jetNoise.loop = true;
    jetNoise.playbackRate.value = 1.15;
    const jetFlt   = ctx.createBiquadFilter(); jetFlt.type = "lowpass"; jetFlt.frequency.value = 260; jetFlt.Q.value = 0.75;
    const jetDrive = ctx.createGain(); jetDrive.gain.value = 1.55;
    const jetSat   = ctx.createWaveShaper(); jetSat.curve = satCurve;
    const jetChurn = ctx.createGain(); jetChurn.gain.value = 0.90;
    const jetChurnLfo = ctx.createOscillator(); jetChurnLfo.type = "sine"; jetChurnLfo.frequency.value = 5.5;
    const jetChurnDepth = ctx.createGain(); jetChurnDepth.gain.value = 0.11;
    jetChurnLfo.connect(jetChurnDepth); jetChurnDepth.connect(jetChurn.gain);
    const jetGain  = ctx.createGain(); jetGain.gain.value = 0.0;
    jetNoise.connect(jetFlt); jetFlt.connect(jetDrive); jetDrive.connect(jetSat); jetSat.connect(jetChurn); jetChurn.connect(jetGain); jetGain.connect(planeBus);
    jetNoise.start(); jetChurnLfo.start();

    // 4. SUBTLE COMPRESSOR SPOOL HUM (Clean pure sine whisper at low idle, never piercing!)
    const turbOsc   = ctx.createOscillator(); turbOsc.type  = "sine"; turbOsc.frequency.value = 1150;
    const turbOsc2  = ctx.createOscillator(); turbOsc2.type = "sine"; turbOsc2.frequency.value = 2300;
    const turbOsc2G = ctx.createGain(); turbOsc2G.gain.value = 0.12;
    const turbFlt   = ctx.createBiquadFilter(); turbFlt.type = "bandpass"; turbFlt.frequency.value = 1400; turbFlt.Q.value = 3.2;
    const turbGain  = ctx.createGain(); turbGain.gain.value = 0.0;
    turbOsc.connect(turbFlt);
    turbOsc2.connect(turbOsc2G); turbOsc2G.connect(turbFlt);
    turbFlt.connect(turbGain); turbGain.connect(planeBus);
    turbOsc.start(); turbOsc2.start();

    // 5. FIGHTER AFTERBURNER THUNDER ROAR (Smooth turbulent jet roar — NO gunfire crackleBuf metal scrape!)
    const abNoise = ctx.createBufferSource(); abNoise.buffer = jetRumbleBuf; abNoise.loop = true;
    abNoise.playbackRate.value = 1.48;
    const abHP    = ctx.createBiquadFilter(); abHP.type = "highpass"; abHP.frequency.value = 55;
    const abFlt   = ctx.createBiquadFilter(); abFlt.type = "lowpass"; abFlt.frequency.value = 560; abFlt.Q.value = 0.75;
    const abDrive = ctx.createGain(); abDrive.gain.value = 1.9;
    const abSat   = ctx.createWaveShaper(); abSat.curve = abCurve;
    const abGain  = ctx.createGain(); abGain.gain.value = 0.0;
    abNoise.connect(abHP); abHP.connect(abFlt); abFlt.connect(abDrive); abDrive.connect(abSat); abSat.connect(abGain); abGain.connect(planeBus);
    abNoise.start();

    // 6. SMOOTH AERODYNAMIC SLIPSTREAM (Warm low-passed airflow)
    const windNoise = ctx.createBufferSource(); windNoise.buffer = jetRumbleBuf; windNoise.loop = true;
    const windFlt   = ctx.createBiquadFilter(); windFlt.type = "lowpass"; windFlt.frequency.value = 380; windFlt.Q.value = 0.55;
    const windGain  = ctx.createGain(); windGain.gain.value = 0.0;
    windNoise.connect(windFlt); windFlt.connect(windGain); windGain.connect(planeBus);
    windNoise.start();

    // 6B. Speed-reactive propeller disc wash (airier than brown-noise sub, still below harshness scoop)
    const propWashNoise = ctx.createBufferSource(); propWashNoise.buffer = jetRumbleBuf; propWashNoise.loop = true;
    propWashNoise.playbackRate.value = 1.65;
    const propWashHP = ctx.createBiquadFilter(); propWashHP.type = "highpass"; propWashHP.frequency.value = 260;
    const propWashLP = ctx.createBiquadFilter(); propWashLP.type = "lowpass"; propWashLP.frequency.value = 1150; propWashLP.Q.value = 0.6;
    const propWashGain = ctx.createGain(); propWashGain.gain.value = 0.0;
    propWashNoise.connect(propWashHP); propWashHP.connect(propWashLP); propWashLP.connect(propWashGain); propWashGain.connect(planeBus);
    propWashNoise.start();

    // 7. External / Bystander THUNDEROUS Doppler Flyover Jet Rumble!
    const flyNoise = ctx.createBufferSource(); flyNoise.buffer = jetRumbleBuf; flyNoise.loop = true;
    const flyFlt = ctx.createBiquadFilter(); flyFlt.type = "lowpass"; flyFlt.frequency.value = 340; flyFlt.Q.value = 0.75;
    const flySub = ctx.createOscillator(); flySub.type = "sine"; flySub.frequency.value = 52;
    const flySubFlt = ctx.createBiquadFilter(); flySubFlt.type = "lowpass"; flySubFlt.frequency.value = 140;
    const flyGain = ctx.createGain(); flyGain.gain.value = 0.0;
    const flyPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    flyNoise.connect(flyFlt); flyFlt.connect(flyGain);
    flySub.connect(flySubFlt); flySubFlt.connect(flyGain);
    if (flyPan) { flyGain.connect(flyPan); flyPan.connect(planeBus); }
    else { flyGain.connect(planeBus); }
    flyNoise.start(); flySub.start();

    // 1B. DEDICATED WARM HELICOPTER ROTOR BLADE-SLAP ("Wop-Wop-Wop") & SUB-BASS THUMP (ZERO harsh sawtooth buzz!)
    const heliNoise = ctx.createBufferSource(); heliNoise.buffer = jetRumbleBuf; heliNoise.loop = true;
    const heliFlt   = ctx.createBiquadFilter(); heliFlt.type = "lowpass"; heliFlt.frequency.value = 165; heliFlt.Q.value = 0.85;
    const heliChop  = ctx.createGain(); heliChop.gain.value = 0.62;
    const heliLfo   = ctx.createOscillator(); heliLfo.type = "sine"; heliLfo.frequency.value = 7.5;
    if (typeof ctx.createPeriodicWave === "function" && !this._heliSlapWave) {
      // Asymmetric pressure spike (blade-vortex slap) rather than a flat symmetric sine swell
      const nH = 12;
      const real = new Float32Array(nH);
      const imag = new Float32Array(nH);
      for (let h = 1; h < nH; h++) {
        imag[h] = 1.0 / Math.pow(h, 1.35);
        real[h] = (h % 2 === 0 ? 0.35 : -0.25) / h;
      }
      this._heliSlapWave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    }
    if (this._heliSlapWave && typeof heliLfo.setPeriodicWave === "function") {
      heliLfo.setPeriodicWave(this._heliSlapWave);
    }
    // Tail-rotor buzz (muted on coaxial airframes like Ka-52)
    const tailRotorOsc = ctx.createOscillator(); tailRotorOsc.type = "triangle"; tailRotorOsc.frequency.value = 185;
    const tailRotorFlt = ctx.createBiquadFilter(); tailRotorFlt.type = "bandpass"; tailRotorFlt.frequency.value = 420; tailRotorFlt.Q.value = 2.4;
    const tailRotorGain = ctx.createGain(); tailRotorGain.gain.value = 0.0;
    tailRotorOsc.connect(tailRotorFlt); tailRotorFlt.connect(tailRotorGain); tailRotorGain.connect(planeBus);
    tailRotorOsc.start();
    const heliLfoD  = ctx.createGain(); heliLfoD.gain.value = 0.38;
    heliLfo.connect(heliLfoD); heliLfoD.connect(heliChop.gain);
    const heliSub   = ctx.createOscillator(); heliSub.type = "sine"; heliSub.frequency.value = 36;
    const heliSubG  = ctx.createGain(); heliSubG.gain.value = 0.32;
    const heliGain  = ctx.createGain(); heliGain.gain.value = 0.0;
    heliNoise.connect(heliFlt); heliFlt.connect(heliChop); heliChop.connect(heliGain);
    heliSub.connect(heliSubG); heliSubG.connect(heliChop);
    heliGain.connect(planeBus);
    heliNoise.start(); heliLfo.start(); heliSub.start();

    this._planeSpool = 0.15;
    this._propPrevThr = 0;
    this._propBarkCd = 0;
    this._planeWasAB = false;
    this._planeNodes = {
      planeBus, planeNotch, planeLP,
      propOsc, propHarm, propSub, propFlt, propChop, bpfLfo, bpfDepth, propGain,
      heliNoise, heliFlt, heliChop, heliLfo, heliLfoD, heliSub, heliGain,
      tailRotorOsc, tailRotorFlt, tailRotorGain,
      jetSubNoise, jetSubFlt, jetSubDrive, jetSubShelf, jetSubGain,
      jetCoreOsc, jetCoreSub, jetCoreLP, jetCoreGain,
      jetNoise, jetFlt, jetDrive, jetGain, jetChurnLfo,
      turbOsc, turbOsc2, turbFlt, turbGain,
      abNoise, abFlt, abGain,
      windNoise, windFlt, windGain,
      propWashGain,
      flyNoise, flyFlt, flySub, flySubFlt, flyGain, flyPan
    };
  },

  _playPropExhaustBark(intensity = 0.5, isCockpit = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const dst = (this._planeNodes && this._planeNodes.planeBus) || this.engineBus || this.master;
    const att = (isCockpit ? 0.42 : 0.85) * Math.max(0.15, Math.min(1.0, intensity));

    const thump = this.ctx.createOscillator();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(92, t);
    thump.frequency.exponentialRampToValueAtTime(34, t + 0.11);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.001, t);
    tg.gain.linearRampToValueAtTime(0.24 * att, t + 0.012);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    thump.connect(tg); tg.connect(dst);
    thump.start(t); thump.stop(t + 0.14);

    if (this.noiseBuf) {
      const srcN = this.ctx.createBufferSource();
      srcN.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(640, t);
      bp.frequency.exponentialRampToValueAtTime(210, t + 0.12);
      bp.Q.value = 0.9;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, t);
      ng.gain.linearRampToValueAtTime(0.22 * att, t + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      srcN.connect(bp); bp.connect(ng); ng.connect(dst);
      srcN.start(t, this._aviNoiseOffset(0.16), 0.16);
    }
  },

  _playAfterburnerIgnite(isCockpit = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const att = isCockpit ? 0.62 : 1.0;
    const dst = (this._planeNodes && this._planeNodes.planeBus) || this.engineBus || this.master;
    const boom = this.ctx.createOscillator(); boom.type = "triangle";
    boom.frequency.setValueAtTime(105, t); boom.frequency.exponentialRampToValueAtTime(28, t + 0.42);
    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.01, t); bg.gain.linearRampToValueAtTime(0.55 * att, t + 0.03); bg.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    boom.connect(bg); bg.connect(dst); boom.start(t); boom.stop(t + 0.48);
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.setValueAtTime(480, t); flt.frequency.exponentialRampToValueAtTime(125, t + 0.45); flt.Q.value = 0.7;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.01, t); ng.gain.linearRampToValueAtTime(0.40 * att, t + 0.025); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      src.connect(flt); flt.connect(ng); ng.connect(dst);
      src.start(t, this._aviNoiseOffset(0.50), 0.50);
    }
  },

  updatePlaneEngine(plane, camMode = 0, dt = 0.016) {
    if (!this.started) return;
    this._ensurePlaneNodes();
    const n = this._planeNodes;
    if (!n) return;
    const t = this.ctx.currentTime;

    // Track flight state so car cooling fan/ticks stay muted while flying!
    this.inPlane = !!plane;

    // Always keep planeBus volume synced even when on foot (so external flyovers work after unmute/volume change)
    const busVol = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.05;
    n.planeBus.gain.setTargetAtTime(busVol, t, 0.05);

    if (!plane || this.muted) {
      n.planeLP.frequency.setTargetAtTime(4600, t, 0.08);
      n.propGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.tailRotorGain) n.tailRotorGain.gain.setTargetAtTime(0, t, 0.12);
      n.jetSubGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0, t, 0.12);
      n.jetGain.gain.setTargetAtTime(0, t, 0.12);
      n.turbGain.gain.setTargetAtTime(0, t, 0.12);
      n.abGain.gain.setTargetAtTime(0, t, 0.12);
      n.windGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.propWashGain) n.propWashGain.gain.setTargetAtTime(0, t, 0.12);

      if (!plane) {
        this._planeSpool = 0.15;
        this._propPrevThr = 0;
      }
      return;
    }

    const sp = plane.spec || {};
    const thr = Math.max(0, Math.min(1.2, plane.throttle || 0));
    const spdKmh = plane.speedKmh || 0;
    const spdNorm = Math.min(1.35, spdKmh / Math.max(200, sp.maxKmh || 400));
    const isCockpit = (camMode === 1);
    const cabinAtten = isCockpit ? 0.58 : 1.0;
    const cutoffMult = isCockpit ? 0.55 : 1.0;

    n.planeLP.frequency.setTargetAtTime(isCockpit ? 2400 : 4600, t, 0.08);

    // Realistic turbine / prop spool inertia
    const targetSpool = Math.max(0.15, thr);
    const spoolRate = (targetSpool > this._planeSpool) ? 1.45 : 0.72;
    this._planeSpool += (targetSpool - this._planeSpool) * Math.min(1, dt * spoolRate);
    const spN = this._planeSpool;

    if (sp.isHelicopter) {
      // Dedicated warm, deep, pleasant turboshaft + main-rotor blade-slap ("whup-whup-whup") — ZERO grating sawtooth!
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0.0, t, 0.10);
      n.jetGain.gain.setTargetAtTime(0.0, t, 0.10);
      n.abGain.gain.setTargetAtTime(0.0, t, 0.10);

      const isCoax = !!sp.isCoaxial;
      const vy = plane.vy || 0;
      const collectiveLoad = Math.max(0, Math.min(1, (thr - spN * 0.55) * 1.8 + Math.max(0, vy / 22) * 0.45));
      const bviDescent = Math.max(0, Math.min(1, (-vy - 2.0) / 14.0)) * Math.max(0, 1.0 - spdNorm * 0.7);
      const bpf = (isCoax ? 7.4 : 5.5) + spN * (isCoax ? 6.4 : 5.1) + spdNorm * 1.2 + collectiveLoad * 0.6;
      if (n.heliGain) {
        n.heliLfo.frequency.setTargetAtTime(bpf, t, 0.06);
        n.heliLfoD.gain.setTargetAtTime((0.40 + spN * 0.14 + bviDescent * 0.16) * (isCockpit ? 0.78 : 1.05), t, 0.07);
        n.heliSub.frequency.setTargetAtTime(32 + spN * 14 + spdNorm * 4 + collectiveLoad * 4, t, 0.07);
        n.heliFlt.frequency.setTargetAtTime((165 + spN * 125 + spdNorm * 65 + bviDescent * 95) * (isCockpit ? 0.68 : 1.05), t, 0.07);
        n.heliGain.gain.setTargetAtTime((0.48 + spN * 0.42 + collectiveLoad * 0.16 + bviDescent * 0.14) * (isCockpit ? 0.64 : 1.02), t, 0.07);
      }
      // Tail-rotor buzz (single-rotor Mi-8/Mi-24/UH-60 only; coaxial Ka-52 stays clean)
      if (n.tailRotorGain) {
        if (isCoax) {
          n.tailRotorGain.gain.setTargetAtTime(0.0, t, 0.08);
        } else {
          const trHz = bpf * 4.4;
          n.tailRotorOsc.frequency.setTargetAtTime(trHz, t, 0.07);
          n.tailRotorFlt.frequency.setTargetAtTime(Math.min(1400, trHz * 2.1), t, 0.08);
          n.tailRotorGain.gain.setTargetAtTime((0.012 + spN * 0.018 + collectiveLoad * 0.010) * (isCockpit ? 0.45 : 0.95), t, 0.08);
        }
      }
      // Turboshaft exhaust groan rises with torque/collective demand
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(1.9 + collectiveLoad * 0.65, t, 0.09);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(6.6 + collectiveLoad * 2.4, t, 0.09);
      n.jetSubFlt.frequency.setTargetAtTime((92 + spN * 68 + collectiveLoad * 26) * cutoffMult, t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.22 + spN * 0.26 + collectiveLoad * 0.14) * cabinAtten, t, 0.08);
      // Governed turboshaft & gearbox whine (tighter pitch band than raw throttle sweeps)
      const shaftFreq = 560 + spN * 125 + collectiveLoad * 35;
      n.turbOsc.frequency.setTargetAtTime(shaftFreq, t, 0.09);
      n.turbOsc2.frequency.setTargetAtTime(shaftFreq * 1.5, t, 0.09);
      n.turbFlt.frequency.setTargetAtTime(shaftFreq, t, 0.09);
      n.turbGain.gain.setTargetAtTime((0.016 + spN * 0.014 + collectiveLoad * 0.012) * (isCockpit ? 0.85 : 0.95), t, 0.09);
      // Soft downwash air
      n.windFlt.frequency.setTargetAtTime((240 + spN * 180 + spdNorm * 160) * cutoffMult, t, 0.10);
      n.windGain.gain.setTargetAtTime((0.04 + spN * 0.09 + spdNorm * 0.08) * cabinAtten, t, 0.10);
      if (n.propWashGain) n.propWashGain.gain.setTargetAtTime(0, t, 0.10);
      this._planeWasAB = false;
    } else if (sp.engineType === "prop") {
      // Punchy radial firing cadence + slipstream so An-2 feels alive instead of a dull hum
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      if (n.tailRotorGain) n.tailRotorGain.gain.setTargetAtTime(0, t, 0.08);
      const load = Math.max(0, Math.min(1, thr - spN * 0.6));
      const baseFreq = 28 + spN * 54 + spdNorm * 12 + load * 7;
      const chopHz = (11 + spN * 24 + spdNorm * 6) * (isCockpit ? 0.85 : 1.0);
      n.propOsc.frequency.setTargetAtTime(baseFreq, t, 0.055);
      n.propHarm.frequency.setTargetAtTime(baseFreq * 2.0, t, 0.055);
      n.propSub.frequency.setTargetAtTime(baseFreq * 0.5, t, 0.055);
      n.bpfLfo.frequency.setTargetAtTime(chopHz, t, 0.055);
      n.bpfDepth.gain.setTargetAtTime((isCockpit ? 0.24 : 0.34) + load * 0.06, t, 0.06);
      n.propFlt.Q.value = 1.35;
      n.propFlt.frequency.setTargetAtTime((340 + spN * 580 + load * 220) * cutoffMult, t, 0.06);
      n.propGain.gain.setTargetAtTime((0.30 + spN * 0.30 + load * 0.08) * cabinAtten, t, 0.065);
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(1.2, t, 0.10);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(3.2, t, 0.10);
      n.jetSubFlt.frequency.setTargetAtTime((72 + spN * 55) * cutoffMult, t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.06 + spN * 0.10) * cabinAtten, t, 0.08);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0, t, 0.1);
      n.jetGain.gain.setTargetAtTime(0, t, 0.1);
      const shaftHz = 340 + spN * 260;
      n.turbOsc.frequency.setTargetAtTime(shaftHz, t, 0.10);
      n.turbOsc2.frequency.setTargetAtTime(shaftHz * 1.5, t, 0.10);
      n.turbFlt.frequency.setTargetAtTime(shaftHz, t, 0.10);
      n.turbGain.gain.setTargetAtTime((isCockpit ? 0.004 : 0.012) * spN, t, 0.10);
      n.abGain.gain.setTargetAtTime(0, t, 0.1);
      const diveBoost = Math.max(0, -(plane.vy || 0) / 35);
      n.windFlt.frequency.setTargetAtTime((480 + spdNorm * 850 + diveBoost * 320) * cutoffMult, t, 0.08);
      n.windGain.gain.setTargetAtTime((0.08 + spdNorm * 0.24 + diveBoost * 0.08) * cabinAtten, t, 0.08);
      this._planeWasAB = false;
    } else if (sp.engineType !== "afterburner") {
      // STANDARD JETS & HEAVY CARGO TRANSPORTS (Il-76, An-225, civil jets):
      // Differentiated by aircraft mass/engine count: Heavy high-bypass turbofans get deeper core + N1 fan groan!
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      if (n.tailRotorGain) n.tailRotorGain.gain.setTargetAtTime(0, t, 0.08);
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);
      n.abGain.gain.setTargetAtTime(0.0, t, 0.10);
      this._planeWasAB = false;

      const spTag = String((sp.id || "") + " " + (sp.name || "")).toLowerCase();
      const isHeavyCargo = !!(sp.isHeavy || (sp.engines && sp.engines >= 4) || /an225|an-225|il76|il-76|c17|c-17|b52|b-52|cargo|heavy|airliner/i.test(spTag));

      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(isHeavyCargo ? 1.95 : 1.60, t, 0.10);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(isHeavyCargo ? 7.8 : 5.8, t, 0.10);
      n.jetSubFlt.frequency.setTargetAtTime(((isHeavyCargo ? 68 : 82) + spN * (isHeavyCargo ? 72 : 78)) * (isCockpit ? 0.85 : 1.0), t, 0.08);
      n.jetSubGain.gain.setTargetAtTime(((isHeavyCargo ? 0.38 : 0.30) + spN * (isHeavyCargo ? 0.54 : 0.46)) * cabinAtten, t, 0.08);

      if (n.jetCoreOsc && n.jetCoreSub && n.jetCoreGain) {
        const coreF = (isHeavyCargo ? 26 : 34) + spN * (isHeavyCargo ? 18 : 22);
        n.jetCoreOsc.frequency.setTargetAtTime(coreF, t, 0.09);
        n.jetCoreSub.frequency.setTargetAtTime(coreF * 0.65, t, 0.09);
        n.jetCoreLP.frequency.setTargetAtTime(((isHeavyCargo ? 68 : 78) + spN * 50) * (isCockpit ? 0.85 : 1.0), t, 0.09);
        n.jetCoreGain.gain.setTargetAtTime(((isHeavyCargo ? 0.20 : 0.13) + spN * (isHeavyCargo ? 0.28 : 0.20)) * cabinAtten, t, 0.09);
      }

      if (n.jetDrive) n.jetDrive.gain.setTargetAtTime(isHeavyCargo ? 1.28 : 1.12, t, 0.10);
      n.jetFlt.frequency.setTargetAtTime(((isHeavyCargo ? 155 : 185) + spN * 210 + spdNorm * 75) * cutoffMult, t, 0.08);
      n.jetGain.gain.setTargetAtTime((0.18 + spN * 0.34) * cabinAtten, t, 0.08);
      if (n.jetChurnLfo) n.jetChurnLfo.frequency.setTargetAtTime((isHeavyCargo ? 3.1 : 4.0) + spN * 3.4, t, 0.12);

      // High-bypass N1 fan hum (deeper & slightly fuller on heavy transports, cleaner/higher on light jets)
      const whineFreq = isHeavyCargo ? (460 + spN * 480) : (720 + spN * 760);
      n.turbOsc.frequency.setTargetAtTime(whineFreq, t, 0.10);
      n.turbOsc2.frequency.setTargetAtTime(whineFreq * (isHeavyCargo ? 1.33 : 1.5), t, 0.10);
      n.turbFlt.frequency.setTargetAtTime(whineFreq, t, 0.10);
      const whineEnv = ((isHeavyCargo ? 0.022 : 0.014) + spN * (isHeavyCargo ? 0.018 : 0.012)) * Math.max(0.28, 1.0 - spdNorm * 0.50) * (isCockpit ? 0.58 : 0.85);
      n.turbGain.gain.setTargetAtTime(whineEnv, t, 0.10);

      n.windFlt.frequency.setTargetAtTime((240 + spdNorm * 280) * cutoffMult, t, 0.10);
      n.windGain.gain.setTargetAtTime((0.02 + spdNorm * 0.08) * cabinAtten, t, 0.10);
      if (n.propWashGain) n.propWashGain.gain.setTargetAtTime(0, t, 0.10);
    } else {
      // FIGHTER JETS (Afterburner): Deep, chest-filling jet rumble + ripping warm afterburner thunder!
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      if (n.tailRotorGain) n.tailRotorGain.gain.setTargetAtTime(0, t, 0.08);
      const isAB = (thr > 0.86);
      if (isAB && !this._planeWasAB) this._playAfterburnerIgnite(isCockpit);
      this._planeWasAB = isAB;

      const spTag = String((sp.id || "") + " " + (sp.name || "")).toLowerCase();
      const isTwin = !!(sp.engines === 2 || /su27|su-27|su30|su33|su35|su57|mig29|mig-29|mig31|f14|f-14|f15|f-15|f18|f-18|f22|f-22|typhoon|rafale/i.test(spTag));

      // COMPLETELY MUTE prop oscillators on jets
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);

      // 1. Deep Jet Sub-Rumble (Clean chest-shaking thrust thunder, zero metallic brickwalling!)
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(isAB ? 2.85 : 2.35, t, 0.08);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(isAB ? (isTwin ? 11.2 : 10.2) : 8.5, t, 0.08);
      n.jetSubFlt.frequency.setTargetAtTime((86 + spN * 88 + (isAB ? 62 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.07);
      n.jetSubGain.gain.setTargetAtTime((0.46 + spN * 0.72 + (isAB ? 0.44 : 0)) * (isTwin ? 1.06 : 0.98) * cabinAtten, t, 0.07);

      // 1B. Deep Turbine Core Sub-Harmonic Pressure (twin-engine slightly deeper & fuller than single-engine)
      if (n.jetCoreOsc && n.jetCoreSub && n.jetCoreGain) {
        const coreF = (isTwin ? 32 : 37) + spN * 26 + (isAB ? 9 : 0);
        n.jetCoreOsc.frequency.setTargetAtTime(coreF, t, 0.08);
        n.jetCoreSub.frequency.setTargetAtTime(coreF * (isTwin ? 0.62 : 0.68), t, 0.08);
        n.jetCoreLP.frequency.setTargetAtTime((82 + spN * 62 + (isAB ? 42 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.08);
        n.jetCoreGain.gain.setTargetAtTime((0.24 + spN * 0.34 + (isAB ? 0.24 : 0)) * cabinAtten, t, 0.08);
      }

      // 2. Turbulent Jet-Pipe Cavity Roar (Warm rippling exhaust roar!)
      if (n.jetDrive) n.jetDrive.gain.setTargetAtTime(isAB ? 1.85 : 1.50, t, 0.08);
      n.jetFlt.frequency.setTargetAtTime((155 + spN * 235 + spdNorm * 85 + (isAB ? 150 : 0)) * cutoffMult, t, 0.07);
      n.jetGain.gain.setTargetAtTime((0.22 + spN * 0.38 + (isAB ? 0.26 : 0)) * cabinAtten, t, 0.07);
      if (n.jetChurnLfo) {
        n.jetChurnLfo.frequency.setTargetAtTime((isTwin ? 4.4 : 5.2) + spN * 5.5 + (isAB ? 3.5 : 0), t, 0.1);
      }

      // 3. Subtle Compressor Spool Whisper (Low idle & spool-up, vanishes under full thrust!)
      const whineFreq = (isTwin ? 980 : 1140) + spN * 1180;
      n.turbOsc.frequency.setTargetAtTime(whineFreq, t, 0.09);
      n.turbOsc2.frequency.setTargetAtTime(whineFreq * 1.995, t, 0.09);
      n.turbFlt.frequency.setTargetAtTime(Math.min(3200, whineFreq * 1.05), t, 0.09);
      const lowIdleMask = Math.max(0.06, 1.0 - spN * 0.78) * Math.max(0.12, 1.0 - spdNorm * 0.78);
      const whineEnv = (0.014 + spN * 0.008) * lowIdleMask * (isAB ? 0.10 : 1.0) * (isCockpit ? 0.55 : 0.85);
      n.turbGain.gain.setTargetAtTime(whineEnv, t, 0.10);

      // 4. Deep Ripping Afterburner Thunder Roar (Wider shock-cell presence, zero metallic crackle!)
      const highThrust = Math.max(0, (spN - 0.65) / 0.35);
      n.abFlt.frequency.setTargetAtTime((420 + spN * 340 + spdNorm * 220 + (isAB ? 340 : 0)) * cutoffMult, t, 0.07);
      const abLvl = isAB
        ? (isCockpit ? 0.44 : 0.72)
        : (highThrust * highThrust * (isCockpit ? 0.12 : 0.20));
      n.abGain.gain.setTargetAtTime(abLvl, t, isAB ? 0.06 : 0.12);

      // 5. Minimal Warm Airframe Slipstream
      const transonic = spdKmh > 950 ? Math.min(1, (spdKmh - 950) / 350) : 0;
      n.windFlt.frequency.setTargetAtTime((220 + spdNorm * 280 + transonic * 220) * cutoffMult, t, 0.08);
      n.windGain.gain.setTargetAtTime((0.004 + spdNorm * 0.020 + transonic * 0.045) * cabinAtten, t, 0.08);
      if (n.propWashGain) n.propWashGain.gain.setTargetAtTime(0, t, 0.10);
    }
  },

  // THUNDEROUS EXTERNAL FLYOVER DOPPLER ROAR for bystanders near any passing plane!
  updateRemotePlaneFlyovers(planesList, listenerPos, listenerRight, dt = 0.016) {
    if (!this.started) return;
    this._ensurePlaneNodes();
    const n = this._planeNodes;
    const t = this.ctx.currentTime;
    if (!n) return;

    // Keep planeBus gain synced even when player is on foot
    const busVol = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.05;
    n.planeBus.gain.setTargetAtTime(busVol, t, 0.05);

    if (this.muted || !planesList || planesList.length === 0) {
      n.flyGain.gain.setTargetAtTime(0, t, 0.15);
      return;
    }

    let best = null, bestScore = 0;
    const maxHearDist = 3800; // Hear jet/plane rumble from over 2.3 miles away!
    for (let i = 0; i < planesList.length; i++) {
      const p = planesList[i];
      if (!p) continue;
      const dx = (p.gx || 0) - listenerPos.x;
      const dy = (p.gy || 0) - listenerPos.y;
      const dz = (p.gz || 0) - listenerPos.z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist > maxHearDist) continue;
      const spd = Math.hypot(p.vx || 0, p.vy || 0, p.vz || 0);
      const isHeli = !!(p.isHelicopter || (p.spec && p.spec.isHelicopter));
      const isJet = !isHeli && p.engineType !== "prop";
      const score = (1.0 - dist / maxHearDist) * (isJet ? 1.7 : (isHeli ? 1.15 : 1.0)) * (0.4 + Math.min(1.5, spd / 120));
      if (score > bestScore) { bestScore = score; best = { p, dx, dy, dz, dist, spd, isJet, isHeli }; }
    }

    if (!best) {
      n.flyGain.gain.setTargetAtTime(0, t, 0.15);
      return;
    }

    // Real Doppler shift + atmospheric distance low-pass (miles away = deep thunderous rumble, close = full jet roar!)
    const dist = Math.max(8, best.dist);
    const ux = best.dx / dist, uy = best.dy / dist, uz = best.dz / dist;
    const radialVel = (best.p.vx || 0) * ux + (best.p.vy || 0) * uy + (best.p.vz || 0) * uz;
    const doppler = Math.max(0.58, Math.min(1.55, 340 / Math.max(120, 340 + radialVel * 0.95)));
    const distFrac = Math.min(1.0, dist / maxHearDist);
    const prox = Math.pow(Math.max(0, 1.0 - distFrac), 1.35);
    const spdFactor = Math.min(1.45, 0.45 + best.spd / 135);
    const gainVal = Math.min(0.92, prox * spdFactor * (best.isJet ? 0.96 : (best.isHeli ? 0.64 : 0.56)));
    // Air absorbs high frequencies over distance, leaving deep thunderous rumble from miles away!
    const airLP = Math.max(0.26, 1.0 - distFrac * 0.78);

    const baseFlt = best.isJet ? 680 : (best.isHeli ? 195 : 280);
    const baseSub = best.isJet ? 68 : (best.isHeli ? 36 : 48);
    n.flyNoise.playbackRate.setTargetAtTime(Math.max(0.65, Math.min(1.45, 0.72 + doppler * 0.32)), t, 0.08);
    n.flyFlt.frequency.setTargetAtTime(baseFlt * doppler * airLP, t, 0.06);
    n.flySub.frequency.setTargetAtTime(baseSub * doppler, t, 0.06);
    n.flySubFlt.frequency.setTargetAtTime((best.isJet ? 260 : (best.isHeli ? 120 : 155)) * doppler * (0.55 + airLP * 0.45), t, 0.06);
    n.flyGain.gain.setTargetAtTime(gainVal, t, 0.06);
    if (n.flyPan && listenerRight) {
      const pan = Math.max(-0.92, Math.min(0.92, ux * listenerRight.x + uz * listenerRight.z));
      n.flyPan.pan.setTargetAtTime(pan, t, 0.06);
    }
  },

  playLandingGear(extending = true) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "sawtooth";
    osc.frequency.setValueAtTime(extending ? 160 : 240, t);
    osc.frequency.linearRampToValueAtTime(extending ? 95 : 310, t + 0.42);
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 420;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
    osc.connect(flt); flt.connect(g); g.connect(this.mechBus || this.master);
    osc.start(t); osc.stop(t + 0.48);
  },

  playFlarePop() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1650; flt.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master);
    src.start(t, this._aviNoiseOffset(0.18), 0.18);
  },

  playStallBeep() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const dst = this.mechBus || this.compressor || this.master;
    for (const freq of [680, 1020]) {
      const osc = this.ctx.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = freq;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = freq; flt.Q.value = 3.0;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.055, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(flt); flt.connect(g); g.connect(dst);
      osc.start(t); osc.stop(t + 0.15);
    }
  },

  // v32.7.0 SIDEWINDER / R-60 CONTINUOUS WARBLING IR SEEKER GROWL!
  updateSeekerGrowl(active, locked = false, lockFrac = 0) {
    if (!this.started || !this.ctx || this.muted) {
      if (this._seekerGain) this._seekerGain.gain.setTargetAtTime(0.0, this.ctx ? this.ctx.currentTime : 0, 0.04);
      return;
    }
    const t = this.ctx.currentTime;
    if (!active) {
      if (this._seekerGain) this._seekerGain.gain.setTargetAtTime(0.0, t, 0.05);
      return;
    }
    if (!this._seekerOsc) {
      const dst = this.mechBus || this.compressor || this.master;
      const osc = this.ctx.createOscillator(); osc.type = "sawtooth"; osc.frequency.value = 440;
      const lfo = this.ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 18;
      const lfoG = this.ctx.createGain(); lfoG.gain.value = 48;
      lfo.connect(lfoG); lfoG.connect(osc.frequency);
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 520; bp.Q.value = 3.2;
      const g = this.ctx.createGain(); g.gain.value = 0.0;
      osc.connect(bp); bp.connect(g); g.connect(dst);
      osc.start(t); lfo.start(t);
      this._seekerOsc = osc; this._seekerLfo = lfo; this._seekerLfoG = lfoG;
      this._seekerBp = bp; this._seekerGain = g;
    }
    const tgtFreq = locked ? 1240 : (430 + lockFrac * 240);
    const tgtWarble = locked ? 34 : (17 + lockFrac * 8);
    this._seekerOsc.frequency.setTargetAtTime(tgtFreq, t, 0.035);
    this._seekerBp.frequency.setTargetAtTime(tgtFreq * 1.05, t, 0.035);
    this._seekerLfo.frequency.setTargetAtTime(tgtWarble, t, 0.035);
    this._seekerLfoG.gain.setTargetAtTime(locked ? 95 : 42, t, 0.035);
    this._seekerGain.gain.setTargetAtTime(locked ? 0.058 : 0.030, t, 0.04);
  },

  playGStrain(intensity = 0.5) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
    flt.frequency.setValueAtTime(340, t); flt.Q.value = 2.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.075 * Math.min(1, intensity), t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    src.connect(flt); flt.connect(g); g.connect(this.mechBus || this.master);
    src.start(t, this._aviNoiseOffset(0.38), 0.38);
  },

  playOverspeedFlutter(intensity = 0.5) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 220 + intensity * 180;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11 * intensity, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(lp); lp.connect(g); g.connect(this.mechBus || this.master);
    src.start(t, this._aviNoiseOffset(0.16), 0.16);
  },

  playRadarCycle() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(1180, t);
    osc.frequency.exponentialRampToValueAtTime(1640, t + 0.055);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.065, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(g); g.connect(this.mechBus || this.compressor || this.master);
    osc.start(t); osc.stop(t + 0.08);
  },

  playRadarLockTone(locked = true) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = locked ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(locked ? 1920 : 940, t);
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = locked ? 1920 : 940; flt.Q.value = 4.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(locked ? 0.048 : 0.032, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + (locked ? 0.11 : 0.06));
    osc.connect(flt); flt.connect(g); g.connect(this.mechBus || this.compressor || this.master);
    osc.start(t); osc.stop(t + 0.12);
  },

  playMissileLaunch(isAam = true) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    if (this._acquireCombatVoice && !this._acquireCombatVoice("msl_launch", 32, 240, true)) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
    flt.frequency.setValueAtTime(isAam ? 1400 : 880, t);
    flt.frequency.exponentialRampToValueAtTime(isAam ? 380 : 240, t + 0.65);
    flt.Q.value = 0.85;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master);
    if (this._disconnectOnEnd) this._disconnectOnEnd(src, [flt, g]);
    src.start(t, this._aviNoiseOffset(0.74), 0.74);
  },

  playRwrWarning(urgency = 0.5) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const dst = this.mechBus || this.compressor || this.master;
    const u = Math.max(0, Math.min(1, Number.isFinite(Number(urgency)) ? Number(urgency) : 0.5));
    const baseHz = 1320 + u * 680;
    const highHz = 1780 + u * 860;
    const stepT = 0.085 - u * 0.032;
    for (let k = 0; k < 2; k++) {
      const osc = this.ctx.createOscillator(); osc.type = "square";
      osc.frequency.setValueAtTime(k === 0 ? baseHz : highHz, t + k * stepT);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.068 + u * 0.038, t + k * stepT);
      g.gain.exponentialRampToValueAtTime(0.001, t + k * stepT + 0.062);
      osc.connect(g); g.connect(dst);
      if (this._disconnectOnEnd) this._disconnectOnEnd(osc, [g]);
      osc.start(t + k * stepT); osc.stop(t + k * stepT + 0.066);
    }
  },

  playFlakBurst(intensity = 0.6) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const safeInt = Number.isFinite(Number(intensity)) ? Math.max(0.08, Number(intensity)) : 0.6;
    if (this._acquireCombatVoice && !this._acquireCombatVoice("flak_burst", 35, 220, safeInt > 0.65)) return;
    const t = this.ctx.currentTime;
    const jit = 0.88 + Math.random() * 0.24;
    const v = Math.max(0.04, Math.min(0.72, 0.56 * safeInt));
    const out = this.gunBus || this.weaponBus || this.master;

    // 1. Deep terrifying 88mm/100mm AA cannon shockwave thump (#49)
    const sub = this.ctx.createOscillator(); sub.type = "triangle";
    sub.frequency.setValueAtTime(118 * jit, t);
    sub.frequency.exponentialRampToValueAtTime(36, t + 0.24);
    const subG = this.ctx.createGain();
    subG.gain.setValueAtTime(v * 0.85, t);
    subG.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    sub.connect(subG); subG.connect(out);
    if (this._disconnectOnEnd) this._disconnectOnEnd(sub, [subG]);
    sub.start(t); sub.stop(t + 0.30);

    // 2. Sharp metallic shrapnel airburst crack
    const snap = this._spawnWeaponNoise(t, 0.08, true, jit);
    if (snap) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1650 * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(v * 1.05, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      snap.connect(hp); hp.connect(g); g.connect(out);
      if (this._disconnectOnEnd) this._disconnectOnEnd(snap, [hp, g]);
    }
    // 3. Heavy concussive air-burst roar + echoing sky tail
    const src = this._spawnWeaponNoise(t + 0.006, 0.62, false, jit);
    if (src) {
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass";
      flt.frequency.setValueAtTime(1450 * jit, t + 0.006);
      flt.frequency.exponentialRampToValueAtTime(95, t + 0.58);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(v * 1.1, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.60);
      src.connect(flt); flt.connect(g); g.connect(out);
      if (this._disconnectOnEnd) this._disconnectOnEnd(src, [flt, g]);
    }
  },

  playParachutePop() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    // Crisp fabric snap + billowing air whoosh!
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
    flt.frequency.setValueAtTime(520, t);
    flt.frequency.exponentialRampToValueAtTime(160, t + 0.42);
    flt.Q.value = 0.7;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.02, t);
    g.gain.linearRampToValueAtTime(0.36, t + 0.045);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t, this._aviNoiseOffset(0.50), 0.50);
    const thump = this.ctx.createOscillator(); thump.type = "sine";
    thump.frequency.setValueAtTime(125, t); thump.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.28, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    thump.connect(tg); tg.connect(this.master);
    thump.start(t); thump.stop(t + 0.19);
  }
});
