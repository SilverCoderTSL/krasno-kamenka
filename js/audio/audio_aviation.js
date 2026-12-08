// ============================================================================
// js/audio/audio_aviation.js — Aircraft & Helicopter Engine/Rotor Synth, Flyovers, Radar, Missiles, Flares & Parachutes
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AudioEngine.prototype, {
  // ==========================================================================
  // v19.0 AVIATION AUDIO ENGINE:
  // Ã¢â‚¬Â¢ Comfortable muffled cabin prop/turbine hum for the pilot (NEVER ear-splitting!)
  // Ã¢â‚¬Â¢ THUNDEROUS external Doppler-shifted jet/afterburner flyover roar for bystanders!
  // Ã¢â‚¬Â¢ Gear hydraulics, flare pop, stall beep, aircraft cannon & achievement fanfare!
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
    planeLP.connect(this.compressor);

    // Gentle symmetric warm-saturation curves (smooth analog thickness, ZERO harsh square-wave scraping!)
    const satCurve = new Float32Array(256);
    const satNorm = Math.tanh(1.45);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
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

    // Dedicated 4-second Turbulent Brown-Noise Jet Exhaust Buffer (Smooth deep airflow, ZERO spiky grit!)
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

    // 2. JET EXHAUST DEEP SUB-BASS RUMBLE (Clean, chest-filling 35–155 Hz jet thunder!)
    const jetSubNoise = ctx.createBufferSource(); jetSubNoise.buffer = jetRumbleBuf; jetSubNoise.loop = true;
    const jetSubFlt   = ctx.createBiquadFilter(); jetSubFlt.type = "lowpass"; jetSubFlt.frequency.value = 130; jetSubFlt.Q.value = 0.85;
    const jetSubDrive = ctx.createGain(); jetSubDrive.gain.value = 2.4;
    const jetSubShelf = ctx.createBiquadFilter(); jetSubShelf.type = "lowshelf"; jetSubShelf.frequency.value = 68; jetSubShelf.gain.value = 8.5;
    const jetSubSat   = ctx.createWaveShaper(); jetSubSat.curve = satCurve;
    const jetSubGain  = ctx.createGain(); jetSubGain.gain.value = 0.0;
    jetSubNoise.connect(jetSubFlt); jetSubFlt.connect(jetSubDrive); jetSubDrive.connect(jetSubShelf); jetSubShelf.connect(jetSubSat); jetSubSat.connect(jetSubGain); jetSubGain.connect(planeBus);
    jetSubNoise.start();

    // 2B. ULTRA-DEEP TURBINE CORE SUB-HARMONIC PRESSURE (26–62 Hz felt rumble, pure smooth sine/triangle!)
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
    this._planeWasAB = false;
    this._planeNodes = {
      planeBus, planeNotch, planeLP,
      propOsc, propHarm, propSub, propFlt, propChop, bpfLfo, bpfDepth, propGain,
      heliNoise, heliFlt, heliChop, heliLfo, heliLfoD, heliSub, heliGain,
      jetSubNoise, jetSubFlt, jetSubDrive, jetSubShelf, jetSubGain,
      jetCoreOsc, jetCoreSub, jetCoreLP, jetCoreGain,
      jetNoise, jetFlt, jetDrive, jetGain, jetChurnLfo,
      turbOsc, turbOsc2, turbFlt, turbGain,
      abNoise, abFlt, abGain,
      windNoise, windFlt, windGain,
      flyNoise, flyFlt, flySub, flySubFlt, flyGain, flyPan
    };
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
      src.connect(flt); flt.connect(ng); ng.connect(dst); src.start(t); src.stop(t + 0.50);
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

    if (!plane || this.muted) {
      n.propGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0, t, 0.12);
      n.jetSubGain.gain.setTargetAtTime(0, t, 0.12);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0, t, 0.12);
      n.jetGain.gain.setTargetAtTime(0, t, 0.12);
      n.turbGain.gain.setTargetAtTime(0, t, 0.12);
      n.abGain.gain.setTargetAtTime(0, t, 0.12);
      n.windGain.gain.setTargetAtTime(0, t, 0.12);
      this._planeWasAB = false;
      return;
    }

    const sp = plane.spec || {};
    const thr = Math.max(0, Math.min(1.2, plane.throttle || 0));
    const spdKmh = plane.speedKmh || 0;
    const spdNorm = Math.min(1.35, spdKmh / Math.max(200, sp.maxKmh || 400));
    const isCockpit = (camMode === 1);
    const cabinAtten = isCockpit ? 0.58 : 1.0;
    const cutoffMult = isCockpit ? 0.55 : 1.0;

    // Keep planeBus synced to master/engine volume & warm cockpit lowpass
    const busVol = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.05;
    n.planeBus.gain.setTargetAtTime(busVol, t, 0.05);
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
      const bpf = (isCoax ? 6.8 : 5.4) + spN * (isCoax ? 7.2 : 5.8) + spdNorm * 1.4;
      if (n.heliGain) {
        n.heliLfo.frequency.setTargetAtTime(bpf, t, 0.07);
        n.heliLfoD.gain.setTargetAtTime(0.36 + spN * 0.14, t, 0.08);
        n.heliSub.frequency.setTargetAtTime(30 + spN * 16 + spdNorm * 4, t, 0.08);
        n.heliFlt.frequency.setTargetAtTime((120 + spN * 95 + spdNorm * 40) * cutoffMult, t, 0.08);
        n.heliGain.gain.setTargetAtTime((0.36 + spN * 0.42) * cabinAtten, t, 0.08);
      }
      // Smooth warm turboshaft exhaust rumble
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(1.8, t, 0.10);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(6.0, t, 0.10);
      n.jetSubFlt.frequency.setTargetAtTime((85 + spN * 65) * cutoffMult, t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.18 + spN * 0.24) * cabinAtten, t, 0.08);
      // Gentle low-mid turboshaft hum (420–680 Hz pure sine, never piercing!)
      const shaftFreq = 420 + spN * 240;
      n.turbOsc.frequency.setTargetAtTime(shaftFreq, t, 0.10);
      n.turbOsc2.frequency.setTargetAtTime(shaftFreq * 1.5, t, 0.10);
      n.turbFlt.frequency.setTargetAtTime(shaftFreq, t, 0.10);
      n.turbGain.gain.setTargetAtTime((0.008 + spN * 0.010) * cabinAtten, t, 0.10);
      // Soft downwash air
      n.windFlt.frequency.setTargetAtTime((240 + spN * 180 + spdNorm * 160) * cutoffMult, t, 0.10);
      n.windGain.gain.setTargetAtTime((0.04 + spN * 0.09 + spdNorm * 0.08) * cabinAtten, t, 0.10);
      this._planeWasAB = false;
    } else if (sp.engineType === "prop") {
      // Smooth, warm radial/piston prop plane hum (ZERO metallic sawtooth buzz!)
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      const baseFreq = 30 + spN * 52 + spdNorm * 10;
      n.propOsc.frequency.setTargetAtTime(baseFreq, t, 0.07);
      n.propHarm.frequency.setTargetAtTime(baseFreq * 1.5, t, 0.07);
      n.propSub.frequency.setTargetAtTime(baseFreq * 0.5, t, 0.07);
      n.bpfLfo.frequency.setTargetAtTime(12 + spN * 22 + spdNorm * 4, t, 0.07);
      n.bpfDepth.gain.setTargetAtTime(0.16 - spN * 0.05, t, 0.08);
      n.propFlt.frequency.setTargetAtTime((165 + spN * 210) * cutoffMult, t, 0.07);
      n.propGain.gain.setTargetAtTime((0.20 + spN * 0.24) * cabinAtten, t, 0.08);
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(1.5, t, 0.10);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(5.0, t, 0.10);
      n.jetSubFlt.frequency.setTargetAtTime((95 + spN * 75) * cutoffMult, t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.16 + spN * 0.22) * cabinAtten, t, 0.08);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0, t, 0.1);
      n.jetGain.gain.setTargetAtTime(0, t, 0.1);
      n.turbGain.gain.setTargetAtTime(0, t, 0.1);
      n.abGain.gain.setTargetAtTime(0, t, 0.1);
      n.windFlt.frequency.setTargetAtTime((300 + spdNorm * 380) * cutoffMult, t, 0.1);
      n.windGain.gain.setTargetAtTime((0.03 + spdNorm * 0.11) * cabinAtten, t, 0.1);
      this._planeWasAB = false;
    } else if (sp.engineType !== "afterburner") {
      // STANDARD JETS & HEAVY CARGO TRANSPORTS (Il-76, An-225, civil jets):
      // Silky, smooth turbofan airflow + warm low-end hum — ZERO metallic clipping or crackle!
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);
      n.abGain.gain.setTargetAtTime(0.0, t, 0.10);
      this._planeWasAB = false;

      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(1.65, t, 0.10);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(6.0, t, 0.10);
      n.jetSubFlt.frequency.setTargetAtTime((78 + spN * 76) * (isCockpit ? 0.85 : 1.0), t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.32 + spN * 0.48) * cabinAtten, t, 0.08);

      if (n.jetCoreOsc && n.jetCoreSub && n.jetCoreGain) {
        const coreF = 32 + spN * 20;
        n.jetCoreOsc.frequency.setTargetAtTime(coreF, t, 0.09);
        n.jetCoreSub.frequency.setTargetAtTime(coreF * 0.65, t, 0.09);
        n.jetCoreLP.frequency.setTargetAtTime((75 + spN * 50) * (isCockpit ? 0.85 : 1.0), t, 0.09);
        n.jetCoreGain.gain.setTargetAtTime((0.14 + spN * 0.22) * cabinAtten, t, 0.09);
      }

      if (n.jetDrive) n.jetDrive.gain.setTargetAtTime(1.15, t, 0.10);
      n.jetFlt.frequency.setTargetAtTime((175 + spN * 210 + spdNorm * 75) * cutoffMult, t, 0.08);
      n.jetGain.gain.setTargetAtTime((0.18 + spN * 0.34) * cabinAtten, t, 0.08);
      if (n.jetChurnLfo) n.jetChurnLfo.frequency.setTargetAtTime(3.8 + spN * 3.5, t, 0.12);

      // Clean, gentle turbofan hum (warm & smooth, never piercing)
      const whineFreq = 680 + spN * 720;
      n.turbOsc.frequency.setTargetAtTime(whineFreq, t, 0.10);
      n.turbOsc2.frequency.setTargetAtTime(whineFreq * 1.5, t, 0.10);
      n.turbFlt.frequency.setTargetAtTime(whineFreq, t, 0.10);
      const whineEnv = (0.014 + spN * 0.012) * Math.max(0.25, 1.0 - spdNorm * 0.55) * (isCockpit ? 0.55 : 0.85);
      n.turbGain.gain.setTargetAtTime(whineEnv, t, 0.10);

      n.windFlt.frequency.setTargetAtTime((240 + spdNorm * 280) * cutoffMult, t, 0.10);
      n.windGain.gain.setTargetAtTime((0.02 + spdNorm * 0.08) * cabinAtten, t, 0.10);
    } else {
      // FIGHTER JETS (Afterburner): Deep, chest-filling jet rumble + rich warm afterburner thunder!
      if (n.heliGain) n.heliGain.gain.setTargetAtTime(0.0, t, 0.08);
      const isAB = (thr > 0.86);
      if (isAB && !this._planeWasAB) this._playAfterburnerIgnite(isCockpit);
      this._planeWasAB = isAB;

      // COMPLETELY MUTE prop oscillators on jets
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);

      // 1. Deep Jet Sub-Rumble (Clean chest-shaking thrust thunder, zero metallic brickwalling!)
      if (n.jetSubDrive) n.jetSubDrive.gain.setTargetAtTime(isAB ? 2.85 : 2.35, t, 0.08);
      if (n.jetSubShelf) n.jetSubShelf.gain.setTargetAtTime(isAB ? 10.5 : 8.5, t, 0.08);
      n.jetSubFlt.frequency.setTargetAtTime((86 + spN * 88 + (isAB ? 58 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.07);
      n.jetSubGain.gain.setTargetAtTime((0.46 + spN * 0.72 + (isAB ? 0.42 : 0)) * cabinAtten, t, 0.07);

      // 1B. Deep Turbine Core Sub-Harmonic Pressure (pure felt sub-bass!)
      if (n.jetCoreOsc && n.jetCoreSub && n.jetCoreGain) {
        const coreF = 34 + spN * 26 + (isAB ? 9 : 0);
        n.jetCoreOsc.frequency.setTargetAtTime(coreF, t, 0.08);
        n.jetCoreSub.frequency.setTargetAtTime(coreF * 0.65, t, 0.08);
        n.jetCoreLP.frequency.setTargetAtTime((82 + spN * 62 + (isAB ? 42 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.08);
        n.jetCoreGain.gain.setTargetAtTime((0.24 + spN * 0.34 + (isAB ? 0.24 : 0)) * cabinAtten, t, 0.08);
      }

      // 2. Turbulent Jet-Pipe Cavity Roar (Warm rippling exhaust roar!)
      if (n.jetDrive) n.jetDrive.gain.setTargetAtTime(isAB ? 1.85 : 1.50, t, 0.08);
      n.jetFlt.frequency.setTargetAtTime((150 + spN * 220 + spdNorm * 75 + (isAB ? 130 : 0)) * cutoffMult, t, 0.07);
      n.jetGain.gain.setTargetAtTime((0.22 + spN * 0.38 + (isAB ? 0.26 : 0)) * cabinAtten, t, 0.07);
      if (n.jetChurnLfo) {
        n.jetChurnLfo.frequency.setTargetAtTime(4.8 + spN * 5.5 + (isAB ? 3.5 : 0), t, 0.1);
      }

      // 3. Subtle Compressor Spool Whisper (Low idle only, vanishes under thrust!)
      const whineFreq = 1050 + spN * 1150;
      n.turbOsc.frequency.setTargetAtTime(whineFreq, t, 0.09);
      n.turbOsc2.frequency.setTargetAtTime(whineFreq * 1.995, t, 0.09);
      n.turbFlt.frequency.setTargetAtTime(Math.min(3200, whineFreq * 1.05), t, 0.09);
      const lowIdleMask = Math.max(0.06, 1.0 - spN * 0.78) * Math.max(0.12, 1.0 - spdNorm * 0.78);
      const whineEnv = (0.012 + spN * 0.006) * lowIdleMask * (isAB ? 0.10 : 1.0) * (isCockpit ? 0.55 : 0.85);
      n.turbGain.gain.setTargetAtTime(whineEnv, t, 0.10);

      // 4. Deep Smooth Afterburner Thunder Roar (Turbulent brown roar — zero metallic crackle!)
      const highThrust = Math.max(0, (spN - 0.65) / 0.35);
      n.abFlt.frequency.setTargetAtTime((360 + spN * 260 + spdNorm * 180 + (isAB ? 220 : 0)) * cutoffMult, t, 0.07);
      const abLvl = isAB
        ? (isCockpit ? 0.42 : 0.68)
        : (highThrust * highThrust * (isCockpit ? 0.12 : 0.20));
      n.abGain.gain.setTargetAtTime(abLvl, t, isAB ? 0.06 : 0.12);

      // 5. Minimal Warm Airframe Slipstream
      const transonic = spdKmh > 950 ? Math.min(1, (spdKmh - 950) / 350) : 0;
      n.windFlt.frequency.setTargetAtTime((220 + spdNorm * 280 + transonic * 220) * cutoffMult, t, 0.08);
      n.windGain.gain.setTargetAtTime((0.004 + spdNorm * 0.020 + transonic * 0.045) * cabinAtten, t, 0.08);
    }
  },

  // THUNDEROUS EXTERNAL FLYOVER DOPPLER ROAR for bystanders near any passing plane!
  updateRemotePlaneFlyovers(planesList, listenerPos, listenerRight, dt = 0.016) {
    if (!this.started) return;
    this._ensurePlaneNodes();
    const n = this._planeNodes;
    if (!n || this.muted || !planesList || planesList.length === 0) {
      if (n) n.flyGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.15);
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
      const isJet = p.engineType !== "prop";
      const score = (1.0 - dist / maxHearDist) * (isJet ? 1.7 : 1.0) * (0.4 + Math.min(1.5, spd / 120));
      if (score > bestScore) { bestScore = score; best = { p, dx, dy, dz, dist, spd, isJet }; }
    }

    const t = this.ctx.currentTime;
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
    const gainVal = Math.min(0.92, prox * spdFactor * (best.isJet ? 0.96 : 0.56));
    // Air absorbs high frequencies over distance, leaving deep thunderous rumble from miles away!
    const airLP = Math.max(0.26, 1.0 - distFrac * 0.78);

    n.flyFlt.frequency.setTargetAtTime((best.isJet ? 620 : 280) * doppler * airLP, t, 0.06);
    n.flySub.frequency.setTargetAtTime((best.isJet ? 68 : 48) * doppler, t, 0.06);
    n.flySubFlt.frequency.setTargetAtTime((best.isJet ? 260 : 155) * doppler * (0.55 + airLP * 0.45), t, 0.06);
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
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.48);
  },

  playFlarePop() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1650; flt.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master);
    src.start(t); src.stop(t + 0.18);
  },

  playStallBeep() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "square"; osc.frequency.value = 880;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.055, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.10);
  },

  playRadarCycle() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(1180, t);
    osc.frequency.exponentialRampToValueAtTime(1640, t + 0.055);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.065, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(g); g.connect(this.master);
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
    osc.connect(flt); flt.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.12);
  },

  playMissileLaunch(isAam = true) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass";
    flt.frequency.setValueAtTime(isAam ? 1400 : 880, t);
    flt.frequency.exponentialRampToValueAtTime(isAam ? 380 : 240, t + 0.65);
    flt.Q.value = 0.85;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
    src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master);
    src.start(t); src.stop(t + 0.74);
  },

  playRwrWarning() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let k = 0; k < 2; k++) {
      const osc = this.ctx.createOscillator(); osc.type = "square";
      osc.frequency.setValueAtTime(k === 0 ? 1520 : 2040, t + k * 0.08);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.075, t + k * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, t + k * 0.08 + 0.07);
      osc.connect(g); g.connect(this.master);
      osc.start(t + k * 0.08); osc.stop(t + k * 0.08 + 0.075);
    }
  },

  playFlakBurst(intensity = 0.6) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const jit = 0.92 + Math.random() * 0.16;
    const v = Math.min(0.55, 0.42 * intensity);
    const out = this.gunBus || this.weaponBus || this.master;

    // 1. Sharp shrapnel detonation snap
    const snap = this._spawnWeaponNoise(t, 0.055, true, jit);
    if (snap) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1850 * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(v * 0.92, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
      snap.connect(hp); hp.connect(g); g.connect(out);
    }
    // 2. Concussive air-burst woof
    const src = this._spawnWeaponNoise(t + 0.004, 0.34, false, jit);
    if (src) {
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass";
      flt.frequency.setValueAtTime(1150 * jit, t + 0.004);
      flt.frequency.exponentialRampToValueAtTime(135, t + 0.30);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(v, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      src.connect(flt); flt.connect(g); g.connect(out);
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
    src.start(t); src.stop(t + 0.50);
    const thump = this.ctx.createOscillator(); thump.type = "sine";
    thump.frequency.setValueAtTime(125, t); thump.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.28, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    thump.connect(tg); tg.connect(this.master);
    thump.start(t); thump.stop(t + 0.19);
  }
});
