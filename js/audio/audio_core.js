// ============================================================================
// js/audio/audio_core.js — AudioEngine Core, WebAudio Context, Master Safety Limiter & Channel Mix Bus
// ============================================================================
window.KK = window.KK || {};

KK.AudioEngine = class AudioEngine {
  constructor() {
    this.ctx = null;
    this.started = false;
    this.remoteVoices = new Map();
    this.muted = false;
    this.volume = 0.60;
    this.engineVol = 0.85;
    this.radioVol = 1.00;
    this.weaponVol = 0.90;
    this.ambientVol = 0.85;
    try {
      const savedMix = JSON.parse(localStorage.getItem("kk_audio_mix_v1") || "null");
      if (savedMix && typeof savedMix === "object") {
        if (typeof savedMix.volume === "number") this.volume = Math.max(0, Math.min(1, savedMix.volume));
        if (typeof savedMix.engineVol === "number") this.engineVol = Math.max(0, Math.min(1, savedMix.engineVol));
        if (typeof savedMix.radioVol === "number") this.radioVol = Math.max(0, Math.min(1.5, savedMix.radioVol));
        if (typeof savedMix.weaponVol === "number") this.weaponVol = Math.max(0, Math.min(1, savedMix.weaponVol));
        if (typeof savedMix.ambientVol === "number") this.ambientVol = Math.max(0, Math.min(1, savedMix.ambientVol));
      }
    } catch (_) {}
    this.prevThrottle = 0;
    this.prevBoost = 0;
    this.lastEngId = null;
    this.flutterCooldown = 0;
    this.overrunBurbleCd = 0;
    this.limiterPhase = 0;
    this.combDriftPhase = Math.random() * 100;
    this.coolTickTimer = 0.6;
    this.suspThumpCd = 0;
    this.prevGearAudio = 1;
    this.prevHandbrakeAudio = false;
    this.inCockpitAudio = false;
    this.birdTimer = 3.5;
    this.eerieTimer = 14.0;
    this.windPhase = 0;
    this.dreadPhase = 0;
    this.isUnderwater = false;
  }

  _makeWarmSaturation(amount = 6) {
    if (!this._satCurveCache) this._satCurveCache = new Map();
    const key = "w_" + amount;
    let curve = this._satCurveCache.get(key);
    if (curve) return curve;
    const n = 256;
    curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      // Soft analog tanh saturation — adds warm harmonics without harsh digital buzzing!
      curve[i] = Math.tanh(x * (1.0 + amount * 0.14));
    }
    this._satCurveCache.set(key, curve);
    return curve;
  }

  _makeAsymmetricSaturation(amount = 8, asym = 0.28) {
    if (!this._satCurveCache) this._satCurveCache = new Map();
    const key = "a_" + amount + "_" + asym;
    let curve = this._satCurveCache.get(key);
    if (curve) return curve;
    const n = 512;
    curve = new Float32Array(n);
    const drive = 1.0 + amount * 0.17;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / (n - 1) - 1;
      // Asymmetric exhaust pulse compression: blends rich even (2nd/4th) + odd harmonics for throaty chest-punch!
      const shaped = x + asym * (x * x - 0.32);
      curve[i] = Math.tanh(shaped * drive);
    }
    this._satCurveCache.set(key, curve);
    return curve;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.started = true;

    // ------------------------------------------------------------------------
    // HEADPHONE-SAFE MASTER BUS (Harshness Scoop + Warm Ceiling + Limiter)
    // Guarantees NOTHING is ever ear-splitting or fatiguing on headphones!
    // ------------------------------------------------------------------------
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume * 0.58;

    // Scoop out the fatiguing 2.8kHz–4.5kHz ear-piercing band
    this.masterNotch = this.ctx.createBiquadFilter();
    this.masterNotch.type = "peaking";
    this.masterNotch.frequency.value = 3400;
    this.masterNotch.Q.value = 1.0;
    this.masterNotch.gain.value = -7.5;

    // Warm smooth high-cut ceiling so high-frequency whine is impossible
    this.masterLP = this.ctx.createBiquadFilter();
    this.masterLP.type = "lowpass";
    this.masterLP.frequency.value = 3200;
    this.masterLP.Q.value = 0.65;

    // Soft dynamics compressor / limiter
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.008;
    this.compressor.release.value = 0.16;

    this.master.connect(this.masterNotch);
    this.masterNotch.connect(this.masterLP);
    this.masterLP.connect(this.compressor);
    this.compressor.connect(this.ctx.destination);

    // v22.5 HIGH-HEADROOM WEAPON FX BUS (Preserves violent transient crest factor + air snap up to 13.5kHz!)
    this.weaponBus = this.ctx.createGain();
    this.weaponBus.gain.value = this.muted ? 0 : this.volume * this.weaponVol * 0.86;

    // Gentle asymmetric analog clipper — adds warm ballistic punch WITHOUT brickwalling transients flat
    this.weaponSat = this.ctx.createWaveShaper();
    {
      const curve = new Float32Array(512);
      for (let i = 0; i < 512; i++) {
        const x = (i * 2) / 511 - 1;
        curve[i] = Math.tanh(x * 1.18 + 0.08 * x * x) / Math.tanh(1.26);
      }
      this.weaponSat.curve = curve;
      this.weaponSat.oversample = "2x";
    }
    // Shared asymmetric combustion grit curve for per-shot propellant bark (0 per-shot array alloc!)
    this._weaponGritCurve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      this._weaponGritCurve[i] = Math.tanh(x * 3.1 + 0.24 * x * x);
    }

    this.weaponLP = this.ctx.createBiquadFilter();
    this.weaponLP.type = "lowpass";
    this.weaponLP.frequency.value = 13500;
    this.weaponLP.Q.value = 0.5;

    // Dedicated fast weapon limiter so rapid bursts punch cleanly without pumping the engine/radio mix
    this.weaponComp = this.ctx.createDynamicsCompressor();
    this.weaponComp.threshold.value = -9;
    this.weaponComp.knee.value = 10;
    this.weaponComp.ratio.value = 4.5;
    this.weaponComp.attack.value = 0.004;
    this.weaponComp.release.value = 0.11;

    this.weaponBus.connect(this.weaponSat);
    this.weaponSat.connect(this.weaponLP);
    this.weaponLP.connect(this.weaponComp);
    this.weaponComp.connect(this.compressor);

    // Dry mechanical weapon bus (bolt clicks, autoloaders, bullet cracks — NO outdoor valley echo!)
    this.weaponDryBus = this.ctx.createGain();
    this.weaponDryBus.gain.value = this.muted ? 0 : this.volume * this.weaponVol * 0.92;
    this.weaponDryLP = this.ctx.createBiquadFilter();
    this.weaponDryLP.type = "lowpass";
    this.weaponDryLP.frequency.value = 13500;
    this.weaponDryLP.Q.value = 0.5;
    this.weaponDryBus.connect(this.weaponDryLP);
    this.weaponDryLP.connect(this.weaponComp);

    // DEDICATED BALLISTIC GUN BUS (ONLY actual guns/cannons/autocannons/flak feed the outdoor valley echo!
    // Non-gun SFX on weaponBus like cash chimes, wrenches, crashes & sheep stay 100% dry!)
    this.gunBus = this.ctx.createGain();
    this.gunBus.gain.value = 1.0;
    this.gunBus.connect(this.weaponBus);

    // Pre-built shared distance-band air-absorption buses (ZERO per-shot BiquadFilterNode allocations or fan-in leaks!)
    const makeDistBus = (freq) => {
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = freq;
      lp.Q.value = 0.55;
      lp.connect(this.gunBus);
      return lp;
    };
    this.gunBusMid = makeDistBus(5600);
    this.gunBusFar = makeDistBus(2400);
    this.gunBusDistant = makeDistBus(1150);

    // Global combat voice budget & auto-resume watchdog
    this._combatVoiceCount = 0;
    this._combatSfxLastMs = Object.create(null);
    const tryResume = () => {
      if (this.ctx && (this.ctx.state === "suspended" || this.ctx.state === "interrupted")) {
        this.ctx.resume().catch(() => {});
      }
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => { if (!document.hidden) tryResume(); });
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pointerdown", tryResume, { passive: true });
      window.addEventListener("keydown", tryResume, { passive: true });
    }

    // PROCEDURAL STEREO OUTDOOR BALLISTIC VALLEY ECHO (fed POST-weaponComp so heavy combat stays booming without pinning master compressor!)
    this.weaponEchoIn = this.ctx.createGain();
    this.weaponEchoIn.gain.value = this.muted ? 0 : this.volume * this.weaponVol * 0.58;
    this.weaponComp.connect(this.weaponEchoIn);

    this.weaponReverbLP = this.ctx.createBiquadFilter();
    this.weaponReverbLP.type = "lowpass";
    this.weaponReverbLP.frequency.value = 2400;
    this.weaponReverbLP.Q.value = 0.55;

    this.weaponReverbHP = this.ctx.createBiquadFilter();
    this.weaponReverbHP.type = "highpass";
    this.weaponReverbHP.frequency.value = 70;

    this.weaponReverbGain = this.ctx.createGain();
    this.weaponReverbGain.gain.value = 0.74;

    if (typeof this.ctx.createConvolver === "function") {
      this.weaponReverb = this.ctx.createConvolver();
      const sr = this.ctx.sampleRate;
      const irDur = 2.2;
      const irLen = Math.floor(sr * irDur);
      const irBuf = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const outCh = irBuf.getChannelData(ch);
        let lpState = 0;
        // Distinct L/R outdoor terrain reflections (treeline, hills, distant valley walls — 110ms..860ms)
        const taps = ch === 0
          ? [[0.115, 0.36], [0.225, 0.34], [0.385, 0.29], [0.590, 0.23], [0.840, 0.17]]
          : [[0.145, 0.36], [0.275, 0.34], [0.455, 0.28], [0.670, 0.22], [0.920, 0.16]];
        for (const [tSec, amp] of taps) {
          const idx = Math.floor(tSec * sr);
          const smLen = Math.floor(0.040 * sr);
          let tLp = 0;
          const tAlpha = Math.max(0.08, 0.28 - tSec * 0.20);
          for (let k = 0; k < smLen && idx + k < irLen; k++) {
            const env = Math.sin((k / smLen) * Math.PI) * amp;
            tLp += tAlpha * ((Math.random() * 2 - 1) - tLp);
            outCh[idx + k] += tLp * env * 1.32;
          }
        }
        const preDelay = Math.floor(0.085 * sr);
        for (let i = preDelay; i < irLen; i++) {
          const tSec = (i - preDelay) / sr;
          const envIn = Math.min(1.0, tSec / 0.13);
          const decay = envIn * (Math.exp(-tSec * 1.35) * 0.55 + Math.exp(-tSec * 0.78) * 0.45);
          const undulate = 0.80 + 0.20 * Math.sin(tSec * (ch === 0 ? 8.4 : 7.1) + ch * 1.9);
          const raw = (Math.random() * 2 - 1);
          const alpha = Math.max(0.048, 0.26 * Math.exp(-tSec * 0.88));
          lpState += alpha * (raw - lpState);
          outCh[i] += (lpState / Math.sqrt(alpha)) * decay * undulate * 0.26;
        }
      }
      this.weaponReverb.buffer = irBuf;
      this.weaponEchoIn.connect(this.weaponReverb);
      this.weaponReverb.connect(this.weaponReverbHP);
      this.weaponReverbHP.connect(this.weaponReverbLP);
      this.weaponReverbLP.connect(this.weaponReverbGain);
      this.weaponReverbGain.connect(this.compressor);
    } else {
      const wDelL = this.ctx.createDelay(1.5); wDelL.delayTime.value = 0.18;
      const wDelR = this.ctx.createDelay(1.5); wDelR.delayTime.value = 0.34;
      this.weaponEchoIn.connect(wDelL); this.weaponEchoIn.connect(wDelR);
      wDelL.connect(this.weaponReverbLP); wDelR.connect(this.weaponReverbLP);
      this.weaponReverbLP.connect(this.weaponReverbGain);
      this.weaponReverbGain.connect(this.compressor);
    }

    // v22.2 DEDICATED HI-FI RADIO MUSIC BUS (Bypasses 3.2kHz engine LP & scales independently with radioVol!)
    this.radioBus = this.ctx.createGain();
    this.radioBus.gain.value = this.muted ? 0 : this.volume * this.radioVol * 0.78;
    this.radioLP = this.ctx.createBiquadFilter();
    this.radioLP.type = "lowpass";
    this.radioLP.frequency.value = 9500;
    this.radioLP.Q.value = 0.5;
    this.radioBus.connect(this.radioLP);
    this.radioLP.connect(this.compressor);

    // Pre-generate smooth white noise buffer (2s) + sparse high-crest ballistic crackle buffer (2s)
    const bufLen = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    this.crackleBuf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const cData = this.crackleBuf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const r = Math.random();
      // High-crest stochastic spikes + grit for supersonic muzzle snap & crackling atmospheric thunder
      cData[i] = r > 0.965 ? (Math.random() > 0.5 ? 1.0 : -1.0) * (0.65 + Math.random() * 0.35)
               : (Math.random() * 2 - 1) * 0.22;
    }

    // ------------------------------------------------------------------------
    // v8.0 DEDICATED HI-RES ENGINE BUS (Bypasses 3.2kHz master muffle so V10/V12
    // metallic harmonics, exhaust grit & blower whines breathe cleanly while staying headphone-safe!)
    // ------------------------------------------------------------------------
    this.engineBus = this.ctx.createGain();
    this.engineBus.gain.value = this.muted ? 0 : this.volume * this.engineVol * 0.68;

    this.engineNotch = this.ctx.createBiquadFilter();
    this.engineNotch.type = "peaking";
    this.engineNotch.frequency.value = 3650;
    this.engineNotch.Q.value = 1.15;
    this.engineNotch.gain.value = -3.4;

    this.engineLP = this.ctx.createBiquadFilter();
    this.engineLP.type = "lowpass";
    this.engineLP.frequency.value = 5400;
    this.engineLP.Q.value = 0.62;

    this.cabinRes = this.ctx.createBiquadFilter();
    this.cabinRes.type = "peaking";
    this.cabinRes.frequency.value = 148;
    this.cabinRes.Q.value = 1.55;
    this.cabinRes.gain.value = 0.0;

    this.engineBus.connect(this.engineNotch);
    this.engineNotch.connect(this.engineLP);
    this.engineLP.connect(this.cabinRes);
    this.cabinRes.connect(this.compressor);

    // DEDICATED CABIN / CHASSIS MECHANICAL BUS (Bypasses 3.2kHz masterLP so gear shifts,
    // handbrake ratchets, suspension thumps & hot-metal cooling ticks cut cleanly above the engine!)
    this.mechBus = this.ctx.createGain();
    this.mechBus.gain.value = this.muted ? 0 : this.volume * 1.15;
    this.mechLP = this.ctx.createBiquadFilter();
    this.mechLP.type = "lowpass";
    this.mechLP.frequency.value = 7200;
    this.mechLP.Q.value = 0.55;
    this.mechBus.connect(this.mechLP);
    this.mechLP.connect(this.compressor);

    // Dedicated Turbocharger Bus: follows BOTH master volume and engineVol (fixes unmutable turbo!)
    this.turboBus = this.ctx.createGain();
    this.turboBus.gain.value = this.muted ? 0 : this.volume * this.engineVol * 1.15;
    this.turboBus.connect(this.mechLP);

    // ------------------------------------------------------------------------
    // v8.0 DUAL-TAP STEREO EXHAUST ECHO / TUNNEL & CANYON REVERB BUS (0 GC!)
    // ------------------------------------------------------------------------
    this.exhaustEchoSend = this.ctx.createGain();
    this.exhaustEchoSend.gain.value = 0.0;

    this.echoPreHP = this.ctx.createBiquadFilter();
    this.echoPreHP.type = "highpass";
    this.echoPreHP.frequency.value = 165;

    this.echoLP = this.ctx.createBiquadFilter();
    this.echoLP.type = "lowpass";
    this.echoLP.frequency.value = 1850;
    this.echoLP.Q.value = 0.7;

    this.echoDelayL = this.ctx.createDelay(0.5);
    this.echoDelayL.delayTime.value = 0.088;
    this.echoDelayR = this.ctx.createDelay(0.5);
    this.echoDelayR.delayTime.value = 0.148;

    this.echoFbL = this.ctx.createGain();
    this.echoFbL.gain.value = 0.24;
    this.echoFbR = this.ctx.createGain();
    this.echoFbR.gain.value = 0.24;

    this.echoReturn = this.ctx.createGain();
    this.echoReturn.gain.value = 0.56;

    this.exhaustEchoSend.connect(this.echoPreHP);
    this.echoPreHP.connect(this.echoLP);
    this.echoLP.connect(this.echoDelayL);
    this.echoLP.connect(this.echoDelayR);
    this.echoDelayL.connect(this.echoFbL); this.echoFbL.connect(this.echoDelayR);
    this.echoDelayR.connect(this.echoFbR); this.echoFbR.connect(this.echoDelayL);

    if (typeof this.ctx.createStereoPanner === "function") {
      this.echoPanL = this.ctx.createStereoPanner(); this.echoPanL.pan.value = -0.58;
      this.echoPanR = this.ctx.createStereoPanner(); this.echoPanR.pan.value =  0.58;
      this.echoDelayL.connect(this.echoPanL); this.echoPanL.connect(this.echoReturn);
      this.echoDelayR.connect(this.echoPanR); this.echoPanR.connect(this.echoReturn);
    } else {
      this.echoDelayL.connect(this.echoReturn);
      this.echoDelayR.connect(this.echoReturn);
    }
    this.echoReturn.connect(this.engineBus);

    // ------------------------------------------------------------------------
    // WARM MULTI-LAYER ENGINE SYNTH (Sub + Body + Growl + Character Overtone
    //   + FM Combustion Grit + Dual Exhaust Formants + Diesel Clatter + Gearbox/Fan/Blower)
    // ------------------------------------------------------------------------
    this.subOsc = this.ctx.createOscillator();
    this.subOsc.type = "sine";
    this.bodyOsc = this.ctx.createOscillator();
    this.bodyOsc.type = "triangle";
    this.growlOsc = this.ctx.createOscillator();
    this.growlOsc.type = "sawtooth";
    this.overtoneOsc = this.ctx.createOscillator();
    this.overtoneOsc.type = "sawtooth";
    // Detuned Twin Cylinder-Bank Oscillator (organic multi-bank phase beating & depth!)
    this.bankOsc = this.ctx.createOscillator();
    this.bankOsc.type = "sawtooth";

    this.subGain = this.ctx.createGain(); this.subGain.gain.value = 0.52;
    this.bodyGain = this.ctx.createGain(); this.bodyGain.gain.value = 0.42;
    this.growlGain = this.ctx.createGain(); this.growlGain.gain.value = 0.28;
    this.overtoneGain = this.ctx.createGain(); this.overtoneGain.gain.value = 0.18;
    this.bankGain = this.ctx.createGain(); this.bankGain.gain.value = 0.24;

    // Layer 1 Grit: Band-limited Noise -> Micro-FM Combustion Irregularity on body & growl!
    this.gritSrc = this.ctx.createBufferSource();
    this.gritSrc.buffer = this.noiseBuf;
    this.gritSrc.loop = true;
    this.gritBP = this.ctx.createBiquadFilter();
    this.gritBP.type = "bandpass";
    this.gritBP.frequency.value = 88;
    this.gritBP.Q.value = 1.15;
    this.gritDepth = this.ctx.createGain();
    this.gritDepth.gain.value = 0.0;
    this.gritSrc.connect(this.gritBP);
    this.gritBP.connect(this.gritDepth);
    this.gritDepth.connect(this.bodyOsc.frequency);
    this.gritDepth.connect(this.growlOsc.frequency);
    this.gritSrc.start();

    // Pre-build custom PeriodicWave harmonic profiles once (0 GC at runtime!)
    if (typeof this._initEngineWaves === "function") this._initEngineWaves();

    // Throttle-driven pre-shaper saturation drive (smooth at cruise, snarling bark at WOT!)
    this.engDrive = this.ctx.createGain();
    this.engDrive.gain.value = 0.62;

    this.engShaper = this.ctx.createWaveShaper();
    this.engShaper.curve = this._makeWarmSaturation(5);
    this.engShaper.oversample = "2x";

    this.engFilter = this.ctx.createBiquadFilter();
    this.engFilter.type = "lowpass";
    this.engFilter.frequency.value = 340;
    this.engFilter.Q.value = 1.4;

    // Dual Resonant Exhaust Pipe / Header Collector Formant EQs!
    this.engFormant = this.ctx.createBiquadFilter();
    this.engFormant.type = "peaking";
    this.engFormant.frequency.value = 480;
    this.engFormant.Q.value = 1.8;
    this.engFormant.gain.value = 6.0;

    this.engFormant2 = this.ctx.createBiquadFilter();
    this.engFormant2.type = "peaking";
    this.engFormant2.frequency.value = 1350;
    this.engFormant2.Q.value = 2.0;
    this.engFormant2.gain.value = 3.0;

    // Baritone Exhaust Throat & Chest-Punch Resonance (swells violently with throttle load!)
    this.throatEQ = this.ctx.createBiquadFilter();
    this.throatEQ.type = "peaking";
    this.throatEQ.frequency.value = 155;
    this.throatEQ.Q.value = 1.45;
    this.throatEQ.gain.value = 4.0;

    // Rhythmic cylinder firing / lope / Boxer UEL / V8 burble amplitude modulator
    this.pulseNode = this.ctx.createGain();
    this.pulseNode.gain.value = 1.0;
    this.wobbleOsc = this.ctx.createOscillator();
    this.wobbleOsc.type = "sine";
    this.wobbleOsc.frequency.value = 10;
    this.wobbleDepth = this.ctx.createGain();
    this.wobbleDepth.gain.value = 0.0;
    this.wobbleOsc.connect(this.wobbleDepth);
    this.wobbleDepth.connect(this.pulseNode.gain);
    this.wobbleOsc.start();

    this.engGain = this.ctx.createGain();
    this.engGain.gain.value = 0.0;

    this.subOsc.connect(this.subGain); this.subGain.connect(this.engDrive);
    this.bodyOsc.connect(this.bodyGain); this.bodyGain.connect(this.engDrive);
    this.growlOsc.connect(this.growlGain); this.growlGain.connect(this.engDrive);
    this.overtoneOsc.connect(this.overtoneGain); this.overtoneGain.connect(this.engDrive);
    this.bankOsc.connect(this.bankGain); this.bankGain.connect(this.engDrive);
    this.engDrive.connect(this.engShaper);
    this.engShaper.connect(this.engFilter);
    this.engFilter.connect(this.engFormant);
    this.engFormant.connect(this.engFormant2);
    this.engFormant2.connect(this.throatEQ);
    this.throatEQ.connect(this.pulseNode);
    this.pulseNode.connect(this.engGain);

    // Tuned Steel Exhaust-Pipe Acoustic Tube Comb Resonator (4.5-11ms standing wave depth!)
    this.pipeDelay = this.ctx.createDelay(0.04);
    this.pipeDelay.delayTime.value = 0.0072;
    this.pipeFb = this.ctx.createGain();
    this.pipeFb.gain.value = 0.42;
    this.pipeLP = this.ctx.createBiquadFilter();
    this.pipeLP.type = "lowpass";
    this.pipeLP.frequency.value = 1350;
    this.pipeWet = this.ctx.createGain();
    this.pipeWet.gain.value = 0.44;
    this.engGain.connect(this.pipeDelay);
    this.pipeDelay.connect(this.pipeLP);
    this.pipeLP.connect(this.pipeFb);
    this.pipeFb.connect(this.pipeDelay);
    this.pipeLP.connect(this.pipeWet);
    this.pipeWet.connect(this.engineBus);
    this.pipeWet.connect(this.exhaustEchoSend);

    // Short 45ms Procedural Steel Exhaust / Muffler Cabinet IR Convolver (kills sterile synth buzz, 0 GC!)
    if (typeof this.ctx.createConvolver === "function") {
      const cabSr = this.ctx.sampleRate;
      const cabLen = Math.max(256, Math.floor(cabSr * 0.045));
      const cabBuf = this.ctx.createBuffer(1, cabLen, cabSr);
      const cabData = cabBuf.getChannelData(0);
      let cabLp = 0;
      for (let i = 0; i < cabLen; i++) {
        const tSec = i / cabSr;
        const decay = Math.exp(-tSec * 72.0);
        // Subtle muffler chamber early reflections at ~3.5ms, 8.5ms, 15ms
        const chamber = (i === Math.floor(cabSr * 0.0035) ? 0.34 : 0)
                      + (i === Math.floor(cabSr * 0.0085) ? -0.24 : 0)
                      + (i === Math.floor(cabSr * 0.0150) ? 0.16 : 0);
        const raw = (Math.random() * 2 - 1) * decay * 0.65 + chamber;
        cabLp += 0.24 * (raw - cabLp);
        cabData[i] = cabLp;
      }
      cabData[0] = 0.62;
      this.exhaustCab = this.ctx.createConvolver();
      this.exhaustCab.buffer = cabBuf;
      this.exhaustCabWet = this.ctx.createGain();
      this.exhaustCabWet.gain.value = 0.42;
      this.engGain.connect(this.exhaustCab);
      this.exhaustCab.connect(this.exhaustCabWet);
      this.exhaustCabWet.connect(this.engineBus);
      this.exhaustCabWet.connect(this.exhaustEchoSend);
    }

    this.engGain.connect(this.engineBus);
    this.engGain.connect(this.exhaustEchoSend);

    // Firing-Order Pulsed Turbulent Exhaust Gas Rasp Layer (breaks sterile synth smoothness!)
    this.exhaustRaspSrc = this.ctx.createBufferSource();
    this.exhaustRaspSrc.buffer = this.noiseBuf;
    this.exhaustRaspSrc.loop = true;
    this.exhaustRaspBP = this.ctx.createBiquadFilter();
    this.exhaustRaspBP.type = "bandpass";
    this.exhaustRaspBP.frequency.value = 340;
    this.exhaustRaspBP.Q.value = 1.35;
    this.exhaustRaspAmp = this.ctx.createGain();
    this.exhaustRaspAmp.gain.value = 0.55;
    this.exhaustRaspLfo = this.ctx.createOscillator();
    this.exhaustRaspLfo.type = "sawtooth";
    this.exhaustRaspLfo.frequency.value = 34;
    this.exhaustRaspLfoDepth = this.ctx.createGain();
    this.exhaustRaspLfoDepth.gain.value = 0.45;
    this.exhaustRaspLfo.connect(this.exhaustRaspLfoDepth);
    this.exhaustRaspLfoDepth.connect(this.exhaustRaspAmp.gain);
    this.exhaustRaspGain = this.ctx.createGain();
    this.exhaustRaspGain.gain.value = 0.0;
    this.exhaustRaspSrc.connect(this.exhaustRaspBP);
    this.exhaustRaspBP.connect(this.exhaustRaspAmp);
    this.exhaustRaspAmp.connect(this.exhaustRaspGain);
    this.exhaustRaspGain.connect(this.engineBus);
    this.exhaustRaspGain.connect(this.exhaustEchoSend);
    this.exhaustRaspSrc.start();
    this.exhaustRaspLfo.start();

    this.subOsc.start();
    this.bodyOsc.start();
    this.growlOsc.start();
    this.overtoneOsc.start();
    this.bankOsc.start();

    // Mechanical Diesel Injection Clatter / Pushrod Valvetrain / Timing-Chain Tick Layer
    this.clatterSrc = this.ctx.createBufferSource();
    this.clatterSrc.buffer = this.noiseBuf;
    this.clatterSrc.loop = true;
    this.clatterBP = this.ctx.createBiquadFilter();
    this.clatterBP.type = "bandpass";
    this.clatterBP.frequency.value = 1650;
    this.clatterBP.Q.value = 2.6;
    this.clatterPulse = this.ctx.createGain();
    this.clatterPulse.gain.value = 0.55;
    this.clatterLfo = this.ctx.createOscillator();
    this.clatterLfo.type = "square";
    this.clatterLfo.frequency.value = 22;
    this.clatterLfoDepth = this.ctx.createGain();
    this.clatterLfoDepth.gain.value = 0.45;
    this.clatterLfo.connect(this.clatterLfoDepth);
    this.clatterLfoDepth.connect(this.clatterPulse.gain);
    this.clatterGain = this.ctx.createGain();
    this.clatterGain.gain.value = 0.0;
    this.clatterSrc.connect(this.clatterBP);
    this.clatterBP.connect(this.clatterPulse);
    this.clatterPulse.connect(this.clatterGain);
    this.clatterGain.connect(this.engineBus);
    this.clatterSrc.start();
    this.clatterLfo.start();
    this.exhaustPopCd = 0;

    // Mechanical Intake & Exhaust Air Rasp
    this.intakeSrc = this.ctx.createBufferSource();
    this.intakeSrc.buffer = this.noiseBuf;
    this.intakeSrc.loop = true;
    this.intakeFilter = this.ctx.createBiquadFilter();
    this.intakeFilter.type = "bandpass";
    this.intakeFilter.frequency.value = 420;
    this.intakeFilter.Q.value = 1.4;
    this.intakeGain = this.ctx.createGain();
    this.intakeGain.gain.value = 0.0;
    this.intakeSrc.connect(this.intakeFilter);
    this.intakeFilter.connect(this.intakeGain);
    this.intakeGain.connect(this.engineBus);
    this.intakeSrc.start();

    // Mechanical Gearbox / Portal-Hub / Straight-Cut Transaxle Whine Layer (0 GC!)
    this.gearWhineOsc = this.ctx.createOscillator();
    this.gearWhineOsc.type = "triangle";
    this.gearWhineOsc.frequency.value = 420;
    this.gearWhineBP = this.ctx.createBiquadFilter();
    this.gearWhineBP.type = "bandpass";
    this.gearWhineBP.frequency.value = 720;
    this.gearWhineBP.Q.value = 2.4;
    this.gearWhineGain = this.ctx.createGain();
    this.gearWhineGain.gain.value = 0.0;
    this.gearWhineOsc.connect(this.gearWhineBP);
    this.gearWhineBP.connect(this.gearWhineGain);
    this.gearWhineGain.connect(this.engineBus);
    this.gearWhineOsc.start();

    // Dedicated Roots Supercharger / Hybrid E-Transaxle / Centrifugal Blower Voice!
    this.superchargerOsc = this.ctx.createOscillator();
    this.superchargerOsc.type = "triangle";
    this.superchargerOsc.frequency.value = 640;
    this.superchargerOsc2 = this.ctx.createOscillator();
    this.superchargerOsc2.type = "sine";
    this.superchargerOsc2.frequency.value = 1280;
    this.superchargerBP = this.ctx.createBiquadFilter();
    this.superchargerBP.type = "bandpass";
    this.superchargerBP.frequency.value = 1150;
    this.superchargerBP.Q.value = 1.9;
    this.superchargerGain = this.ctx.createGain();
    this.superchargerGain.gain.value = 0.0;
    this.superchargerOsc.connect(this.superchargerBP);
    this.superchargerOsc2.connect(this.superchargerBP);
    this.superchargerBP.connect(this.superchargerGain);
    this.superchargerGain.connect(this.engineBus);
    this.superchargerOsc.start();
    this.superchargerOsc2.start();

    // Engine-Driven Viscous Cooling Fan Whoosh (Patrol Y61 TB48, LC100, Coaster Bus & Heavy Trucks!)
    this.fanNoiseSrc = this.ctx.createBufferSource();
    this.fanNoiseSrc.buffer = this.noiseBuf;
    this.fanNoiseSrc.loop = true;
    this.fanBP = this.ctx.createBiquadFilter();
    this.fanBP.type = "bandpass";
    this.fanBP.frequency.value = 520;
    this.fanBP.Q.value = 1.15;
    this.fanGain = this.ctx.createGain();
    this.fanGain.gain.value = 0.0;
    this.fanNoiseSrc.connect(this.fanBP);
    this.fanBP.connect(this.fanGain);
    this.fanGain.connect(this.engineBus);
    this.fanNoiseSrc.start();

    // IMMERSIVE TURBO SPOOL (Crisp Compressor Whistle + Intake Air-Rush routed to mechBus!)
    this.turboAirSrc = this.ctx.createBufferSource();
    this.turboAirSrc.buffer = this.noiseBuf;
    this.turboAirSrc.loop = true;
    this.turboAirFilter = this.ctx.createBiquadFilter();
    this.turboAirFilter.type = "bandpass";
    this.turboAirFilter.frequency.value = 1350;
    this.turboAirFilter.Q.value = 2.2;
    this.turboAirGain = this.ctx.createGain();
    this.turboAirGain.gain.value = 0.0;
    this.turboAirSrc.connect(this.turboAirFilter);
    this.turboAirFilter.connect(this.turboAirGain);
    this.turboAirGain.connect(this.turboBus || this.engineBus);
    this.turboAirSrc.start();

    this.turboHumOsc = this.ctx.createOscillator();
    this.turboHumOsc.type = "sine";
    this.turboHumOsc.frequency.value = 1150;
    this.turboHumOsc2 = this.ctx.createOscillator();
    this.turboHumOsc2.type = "triangle";
    this.turboHumOsc2.frequency.value = 2310;
    this.turboHumOsc2Gain = this.ctx.createGain();
    this.turboHumOsc2Gain.gain.value = 0.36;
    this.turboHumBP = this.ctx.createBiquadFilter();
    this.turboHumBP.type = "bandpass";
    this.turboHumBP.frequency.value = 2100;
    this.turboHumBP.Q.value = 1.45;
    this.turboHumGain = this.ctx.createGain();
    this.turboHumGain.gain.value = 0.0;
    this.turboHumOsc.connect(this.turboHumBP);
    this.turboHumOsc2.connect(this.turboHumOsc2Gain);
    this.turboHumOsc2Gain.connect(this.turboHumBP);
    this.turboHumBP.connect(this.turboHumGain);
    this.turboHumGain.connect(this.turboBus || this.engineBus);
    this.turboHumGain.connect(this.exhaustEchoSend);
    this.turboHumOsc.start();
    this.turboHumOsc2.start();

    // Parked Hot-Car Electric Radiator After-Run Cooling Fan (0 GC!)
    this.afterFanOsc = this.ctx.createOscillator();
    this.afterFanOsc.type = "triangle";
    this.afterFanOsc.frequency.value = 112;
    this.afterFanOscG = this.ctx.createGain();
    this.afterFanOscG.gain.value = 0.35;
    this.afterFanNoise = this.ctx.createBufferSource();
    this.afterFanNoise.buffer = this.noiseBuf;
    this.afterFanNoise.loop = true;
    this.afterFanBP = this.ctx.createBiquadFilter();
    this.afterFanBP.type = "bandpass";
    this.afterFanBP.frequency.value = 380;
    this.afterFanBP.Q.value = 1.6;
    this.afterFanGain = this.ctx.createGain();
    this.afterFanGain.gain.value = 0.0;
    this.afterFanOsc.connect(this.afterFanOscG);
    this.afterFanOscG.connect(this.afterFanGain);
    this.afterFanNoise.connect(this.afterFanBP);
    this.afterFanBP.connect(this.afterFanGain);
    this.afterFanGain.connect(this.master);
    this.afterFanOsc.start();
    this.afterFanNoise.start();

    // Subtle Hot Brake Pad Squeal Layer (0 GC!)
    this.brakeSquealOsc = this.ctx.createOscillator();
    this.brakeSquealOsc.type = "sine";
    this.brakeSquealOsc.frequency.value = 2180;
    this.brakeSquealBP = this.ctx.createBiquadFilter();
    this.brakeSquealBP.type = "bandpass";
    this.brakeSquealBP.frequency.value = 2200;
    this.brakeSquealBP.Q.value = 6.5;
    this.brakeSquealGain = this.ctx.createGain();
    this.brakeSquealGain.gain.value = 0.0;
    this.brakeSquealOsc.connect(this.brakeSquealBP);
    this.brakeSquealBP.connect(this.brakeSquealGain);
    this.brakeSquealGain.connect(this.engineBus);
    this.brakeSquealOsc.start();

    // Horn (warm dual-tone)
    this.hornOsc1 = this.ctx.createOscillator(); this.hornOsc2 = this.ctx.createOscillator();
    this.hornOsc1.type = "sawtooth"; this.hornOsc2.type = "sawtooth";
    this.hornOsc1.frequency.value = 310; this.hornOsc2.frequency.value = 388;
    this.hornFilter = this.ctx.createBiquadFilter(); this.hornFilter.type = "lowpass"; this.hornFilter.frequency.value = 950;
    this.hornGain = this.ctx.createGain(); this.hornGain.gain.value = 0.0;
    this.hornOsc1.connect(this.hornFilter); this.hornOsc2.connect(this.hornFilter);
    this.hornFilter.connect(this.hornGain); this.hornGain.connect(this.master);
    this.hornOsc1.start(); this.hornOsc2.start();

    // ------------------------------------------------------------------------
    // v15.2 DEDICATED PROCEDURAL MARINE ENGINE, HOVERCRAFT FAN & NAVAL FOGHORN SYNTH!
    this.boatOsc1 = this.ctx.createOscillator(); this.boatOsc1.type = "sawtooth"; this.boatOsc1.frequency.value = 65;
    this.boatOsc2 = this.ctx.createOscillator(); this.boatOsc2.type = "triangle"; this.boatOsc2.frequency.value = 130;
    this.boatFilt = this.ctx.createBiquadFilter(); this.boatFilt.type = "lowpass"; this.boatFilt.frequency.value = 340;
    this.boatGain = this.ctx.createGain(); this.boatGain.gain.value = 0.0;
    this.boatOsc1.connect(this.boatFilt); this.boatOsc2.connect(this.boatFilt);
    this.boatFilt.connect(this.boatGain); this.boatGain.connect(this.master);
    this.boatOsc1.start(); this.boatOsc2.start();

    this.boatNoiseSrc = this.ctx.createBufferSource(); this.boatNoiseSrc.buffer = this.noiseBuf; this.boatNoiseSrc.loop = true;
    this.boatNoiseFilt = this.ctx.createBiquadFilter(); this.boatNoiseFilt.type = "bandpass"; this.boatNoiseFilt.frequency.value = 260; this.boatNoiseFilt.Q.value = 0.85;
    this.boatNoiseGain = this.ctx.createGain(); this.boatNoiseGain.gain.value = 0.0;
    this.boatNoiseSrc.connect(this.boatNoiseFilt); this.boatNoiseFilt.connect(this.boatNoiseGain); this.boatNoiseGain.connect(this.master);
    this.boatNoiseSrc.start();

    this.fogOsc1 = this.ctx.createOscillator(); this.fogOsc1.type = "sawtooth"; this.fogOsc1.frequency.value = 78;
    this.fogOsc2 = this.ctx.createOscillator(); this.fogOsc2.type = "triangle"; this.fogOsc2.frequency.value = 117;
    this.fogFilt = this.ctx.createBiquadFilter(); this.fogFilt.type = "lowpass"; this.fogFilt.frequency.value = 360;
    this.fogGain = this.ctx.createGain(); this.fogGain.gain.value = 0.0;
    this.fogOsc1.connect(this.fogFilt); this.fogOsc2.connect(this.fogFilt);
    this.fogFilt.connect(this.fogGain); this.fogGain.connect(this.master);
    this.fogOsc1.start(); this.fogOsc2.start();

    // v14.1P DEDICATED DEEP V16 TANK DIESEL MONSTER SYNTH (MDV-16 1,600 HP!)
    // ------------------------------------------------------------------------
    this.v16Sub = this.ctx.createOscillator(); this.v16Sub.type = "sine"; this.v16Sub.frequency.value = 30;
    this.v16Growl = this.ctx.createOscillator(); this.v16Growl.type = "sawtooth"; this.v16Growl.frequency.value = 60;
    this.v16Harm = this.ctx.createOscillator(); this.v16Harm.type = "triangle"; this.v16Harm.frequency.value = 90;

    this.v16SubG = this.ctx.createGain(); this.v16SubG.gain.value = 1.05;
    this.v16GrowlG = this.ctx.createGain(); this.v16GrowlG.gain.value = 0.68;
    this.v16HarmG = this.ctx.createGain(); this.v16HarmG.gain.value = 0.36;

    this.v16Shaper = this.ctx.createWaveShaper();
    this.v16Shaper.curve = this._makeWarmSaturation(14);
    this.v16LP = this.ctx.createBiquadFilter();
    this.v16LP.type = "lowpass"; this.v16LP.frequency.value = 210; this.v16LP.Q.value = 2.2;

    this.v16MasterG = this.ctx.createGain(); this.v16MasterG.gain.value = 0.0;
    this.v16Sub.connect(this.v16SubG); this.v16SubG.connect(this.v16MasterG);
    this.v16Growl.connect(this.v16GrowlG); this.v16GrowlG.connect(this.v16Shaper);
    this.v16Harm.connect(this.v16HarmG); this.v16HarmG.connect(this.v16Shaper);
    this.v16Shaper.connect(this.v16LP); this.v16LP.connect(this.v16MasterG);
    this.v16MasterG.connect(this.engineBus);
    this.v16MasterG.connect(this.exhaustEchoSend);
    this.v16Sub.start(); this.v16Growl.start(); this.v16Harm.start();

    this.v16Noise = this.ctx.createBufferSource(); this.v16Noise.buffer = this.noiseBuf; this.v16Noise.loop = true;
    this.v16NoiseBP = this.ctx.createBiquadFilter(); this.v16NoiseBP.type = "bandpass"; this.v16NoiseBP.frequency.value = 175; this.v16NoiseBP.Q.value = 0.9;
    this.v16NoiseG = this.ctx.createGain(); this.v16NoiseG.gain.value = 0.0;
    this.v16Noise.connect(this.v16NoiseBP); this.v16NoiseBP.connect(this.v16NoiseG); this.v16NoiseG.connect(this.engineBus);
    this.v16Noise.start();

    // ------------------------------------------------------------------------
    // v14.3.1 ROARING IMPERIUM DREADNOUGHT WAR-HORN (Aggressive Snarling Brass
    // + 26Hz Gravelly Growl LFO + Throaty Roar Formant + Pressurized Blast!)
    // ------------------------------------------------------------------------
    this.dhSub   = this.ctx.createOscillator(); this.dhSub.type   = "sine";     this.dhSub.frequency.value   = 55.00;  // A1 tectonic sub
    this.dhRoot  = this.ctx.createOscillator(); this.dhRoot.type  = "sawtooth"; this.dhRoot.frequency.value  = 110.00; // A2 snarling brass root
    this.dhGrowl = this.ctx.createOscillator(); this.dhGrowl.type = "sawtooth"; this.dhGrowl.frequency.value = 108.15; // Detuned twin for roaring chorus
    this.dhFifth = this.ctx.createOscillator(); this.dhFifth.type = "sawtooth"; this.dhFifth.frequency.value = 164.81; // E3 power fifth
    this.dhDark  = this.ctx.createOscillator(); this.dhDark.type  = "sawtooth"; this.dhDark.frequency.value  = 233.08; // Bb3 menacing tension

    // 26 Hz gravelly roar LFO modulating brass bell cutoff for an angry roaring snarl!
    this.dhRoarLfo = this.ctx.createOscillator(); this.dhRoarLfo.type = "sine"; this.dhRoarLfo.frequency.value = 26.0;
    this.dhRoarDepth = this.ctx.createGain(); this.dhRoarDepth.gain.value = 240;

    this.dhBrassBus = this.ctx.createGain(); this.dhBrassBus.gain.value = 0.62;
    this.dhShaper = this.ctx.createWaveShaper(); this.dhShaper.curve = this._makeWarmSaturation(16);
    this.dhBell = this.ctx.createBiquadFilter(); this.dhBell.type = "lowpass"; this.dhBell.frequency.value = 980; this.dhBell.Q.value = 3.2;
    this.dhFormant = this.ctx.createBiquadFilter(); this.dhFormant.type = "peaking"; this.dhFormant.frequency.value = 420; this.dhFormant.Q.value = 1.8; this.dhFormant.gain.value = 8.5;

    // Throaty pressurized roar noise layer
    this.dhAir = this.ctx.createBufferSource(); this.dhAir.buffer = this.noiseBuf; this.dhAir.loop = true;
    this.dhAirBP = this.ctx.createBiquadFilter(); this.dhAirBP.type = "bandpass"; this.dhAirBP.frequency.value = 460; this.dhAirBP.Q.value = 1.25;
    this.dhAirG = this.ctx.createGain(); this.dhAirG.gain.value = 0.44;

    this.dhMasterG = this.ctx.createGain(); this.dhMasterG.gain.value = 0.0;

    const dhSubG = this.ctx.createGain(); dhSubG.gain.value = 0.82;
    const dhRootG = this.ctx.createGain(); dhRootG.gain.value = 0.62;
    const dhGrowlG = this.ctx.createGain(); dhGrowlG.gain.value = 0.56;
    const dhFifthG = this.ctx.createGain(); dhFifthG.gain.value = 0.46;
    const dhDarkG = this.ctx.createGain(); dhDarkG.gain.value = 0.34;

    this.dhSub.connect(dhSubG); dhSubG.connect(this.dhMasterG);
    this.dhRoot.connect(dhRootG); dhRootG.connect(this.dhBrassBus);
    this.dhGrowl.connect(dhGrowlG); dhGrowlG.connect(this.dhBrassBus);
    this.dhFifth.connect(dhFifthG); dhFifthG.connect(this.dhBrassBus);
    this.dhDark.connect(dhDarkG); dhDarkG.connect(this.dhBrassBus);
    this.dhRoarLfo.connect(this.dhRoarDepth); this.dhRoarDepth.connect(this.dhBell.frequency);

    this.dhBrassBus.connect(this.dhShaper);
    this.dhShaper.connect(this.dhBell);
    this.dhBell.connect(this.dhFormant);
    this.dhFormant.connect(this.dhMasterG);
    this.dhAir.connect(this.dhAirBP); this.dhAirBP.connect(this.dhAirG); this.dhAirG.connect(this.dhMasterG);
    this.dhMasterG.connect(this.master);

    this.dhSub.start(); this.dhRoot.start(); this.dhGrowl.start(); this.dhFifth.start(); this.dhDark.start(); this.dhRoarLfo.start(); this.dhAir.start();

    // Dedicated Ambient Bus (scales continuous wind, river, sand, hurricane & sea dread with ambientVol!)
    this.ambientBus = this.ctx.createGain();
    this.ambientBus.gain.value = this.muted ? 0 : this.ambientVol;
    this.ambientBus.connect(this.master);

    // Ambient Rain
    this.rainSrc = this.ctx.createBufferSource();
    this.rainSrc.buffer = this.noiseBuf;
    this.rainSrc.loop = true;
    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = "bandpass";
    this.rainFilter.frequency.value = 900;
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0.0;
    this.rainSrc.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.master);
    this.rainSrc.start();

    // v11.5 AMBIENT WIND, RIVER WATER BABBLE, VOLCANIC HUM & UNDERWATER!
    this.windSrc = this.ctx.createBufferSource();
    this.windSrc.buffer = this.noiseBuf; this.windSrc.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = "bandpass"; this.windFilter.frequency.value = 340; this.windFilter.Q.value = 1.8;
    this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0.0;
    this.windSrc.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.ambientBus);
    this.windSrc.start();

    this.riverSrc = this.ctx.createBufferSource();
    this.riverSrc.buffer = this.noiseBuf; this.riverSrc.loop = true;
    this.riverFilter = this.ctx.createBiquadFilter();
    this.riverFilter.type = "bandpass"; this.riverFilter.frequency.value = 680; this.riverFilter.Q.value = 0.9;
    this.riverGain = this.ctx.createGain(); this.riverGain.gain.value = 0.0;
    this.riverSrc.connect(this.riverFilter); this.riverFilter.connect(this.riverGain); this.riverGain.connect(this.ambientBus);
    this.riverSrc.start();

    this.envSubOsc = this.ctx.createOscillator();
    this.envSubOsc.type = "sine"; this.envSubOsc.frequency.value = 54;
    this.envSubGain = this.ctx.createGain(); this.envSubGain.gain.value = 0.0;
    this.envSubOsc.connect(this.envSubGain); this.envSubGain.connect(this.ambientBus);
    this.envSubOsc.start();

    this.sandSrc = this.ctx.createBufferSource();
    this.sandSrc.buffer = this.noiseBuf; this.sandSrc.loop = true;
    this.sandFilter = this.ctx.createBiquadFilter();
    this.sandFilter.type = "bandpass"; this.sandFilter.frequency.value = 1150; this.sandFilter.Q.value = 1.1;
    this.sandGain = this.ctx.createGain(); this.sandGain.gain.value = 0.0;
    this.sandSrc.connect(this.sandFilter); this.sandFilter.connect(this.sandGain); this.sandGain.connect(this.ambientBus);
    this.sandSrc.start();

    // HURRICANE HOWL & SUB-BASS PRESSURE RUMBLE
    this.hurrWindSrc = this.ctx.createBufferSource();
    this.hurrWindSrc.buffer = this.noiseBuf; this.hurrWindSrc.loop = true;
    this.hurrWindBP = this.ctx.createBiquadFilter();
    this.hurrWindBP.type = "bandpass"; this.hurrWindBP.frequency.value = 380; this.hurrWindBP.Q.value = 2.4;
    this.hurrWindGain = this.ctx.createGain(); this.hurrWindGain.gain.value = 0.0;
    this.hurrWindSrc.connect(this.hurrWindBP); this.hurrWindBP.connect(this.hurrWindGain); this.hurrWindGain.connect(this.ambientBus);
    this.hurrWindSrc.start();

    this.hurrSubSrc = this.ctx.createBufferSource();
    this.hurrSubSrc.buffer = this.noiseBuf; this.hurrSubSrc.loop = true;
    this.hurrSubLP = this.ctx.createBiquadFilter();
    this.hurrSubLP.type = "lowpass"; this.hurrSubLP.frequency.value = 110; this.hurrSubLP.Q.value = 1.4;
    this.hurrSubGain = this.ctx.createGain(); this.hurrSubGain.gain.value = 0.0;
    this.hurrSubSrc.connect(this.hurrSubLP); this.hurrSubLP.connect(this.hurrSubGain); this.hurrSubGain.connect(this.ambientBus);
    this.hurrSubSrc.start();

    // v32.2 HURRICANE SCREAMING GALE SHRIEK LAYER (eerie whistling wind-shear overtones)
    this.hurrShriekSrc = this.ctx.createBufferSource();
    this.hurrShriekSrc.buffer = this.noiseBuf; this.hurrShriekSrc.loop = true;
    this.hurrShriekBP = this.ctx.createBiquadFilter();
    this.hurrShriekBP.type = "bandpass"; this.hurrShriekBP.frequency.value = 880; this.hurrShriekBP.Q.value = 6.5;
    this.hurrShriekGain = this.ctx.createGain(); this.hurrShriekGain.gain.value = 0.0;
    this.hurrShriekSrc.connect(this.hurrShriekBP); this.hurrShriekBP.connect(this.hurrShriekGain); this.hurrShriekGain.connect(this.ambientBus);
    this.hurrShriekSrc.start();

    // v32.2 CONTINUOUS TORNADO FREIGHT-TRAIN VORTEX BUS (Zero helicopter chopping!)
    this.torRoarSrc = this.ctx.createBufferSource();
    this.torRoarSrc.buffer = this.noiseBuf; this.torRoarSrc.loop = true;
    this.torRoarLP = this.ctx.createBiquadFilter();
    this.torRoarLP.type = "lowpass"; this.torRoarLP.frequency.value = 190; this.torRoarLP.Q.value = 1.1;
    this.torRoarGain = this.ctx.createGain(); this.torRoarGain.gain.value = 0.0;
    this.torRoarSrc.connect(this.torRoarLP); this.torRoarLP.connect(this.torRoarGain); this.torRoarGain.connect(this.ambientBus);
    this.torRoarSrc.start();

    this.torHowlSrc = this.ctx.createBufferSource();
    this.torHowlSrc.buffer = this.noiseBuf; this.torHowlSrc.loop = true;
    this.torHowlBP = this.ctx.createBiquadFilter();
    this.torHowlBP.type = "bandpass"; this.torHowlBP.frequency.value = 540; this.torHowlBP.Q.value = 3.8;
    this.torHowlGain = this.ctx.createGain(); this.torHowlGain.gain.value = 0.0;
    this.torHowlSrc.connect(this.torHowlBP); this.torHowlBP.connect(this.torHowlGain); this.torHowlGain.connect(this.ambientBus);
    this.torHowlSrc.start();

    // ABYSSAL SEA DREAD DRONE (38-54 Hz beating thalassophobia sub-oscillators)
    this.dreadOsc1 = this.ctx.createOscillator();
    this.dreadOsc1.type = "sine"; this.dreadOsc1.frequency.value = 41.0;
    this.dreadOsc2 = this.ctx.createOscillator();
    this.dreadOsc2.type = "triangle"; this.dreadOsc2.frequency.value = 42.3;
    this.dreadLP = this.ctx.createBiquadFilter();
    this.dreadLP.type = "lowpass"; this.dreadLP.frequency.value = 115; this.dreadLP.Q.value = 1.2;
    this.dreadGain = this.ctx.createGain(); this.dreadGain.gain.value = 0.0;
    this.dreadOsc1.connect(this.dreadLP);
    this.dreadOsc2.connect(this.dreadLP);
    this.dreadLP.connect(this.dreadGain);
    this.dreadGain.connect(this.ambientBus);
    this.dreadOsc1.start();
    this.dreadOsc2.start();

    // 5. CONTINUOUS SIREN HEAD ANALOG-HORROR MEGAPHONE + STEREO FOREST ECHO NETWORK!
    this.shPhase = 0;
    this.shBurstCd = 3.5;
    this.shOscA = this.ctx.createOscillator(); this.shOscA.type = "sawtooth"; this.shOscA.frequency.value = 340;
    this.shOscB = this.ctx.createOscillator(); this.shOscB.type = "sawtooth"; this.shOscB.frequency.value = 478;
    this.shSub  = this.ctx.createOscillator(); this.shSub.type  = "triangle"; this.shSub.frequency.value  = 95;
    this.shStatic = this.ctx.createBufferSource(); this.shStatic.buffer = this.noiseBuf; this.shStatic.loop = true;

    // Hard asymmetrical blown-out 1970s PA loudspeaker distortion!
    this.shShaper = this.ctx.createWaveShaper();
    const shCurve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      shCurve[i] = Math.tanh(x * 7.2 + 0.22 * x * x);
    }
    this.shShaper.curve = shCurve;

    this.shBand = this.ctx.createBiquadFilter();
    this.shBand.type = "bandpass"; this.shBand.frequency.value = 920; this.shBand.Q.value = 1.45;
    this.shHornPeak = this.ctx.createBiquadFilter();
    this.shHornPeak.type = "peaking"; this.shHornPeak.frequency.value = 1280; this.shHornPeak.Q.value = 2.4; this.shHornPeak.gain.value = 6.5;
    this.shLow = this.ctx.createBiquadFilter();
    this.shLow.type = "lowpass"; this.shLow.frequency.value = 1900;

    this.shGain = this.ctx.createGain(); this.shGain.gain.value = 0.0;
    this.shStatGain = this.ctx.createGain(); this.shStatGain.gain.value = 0.0;
    this.shStatFlt = this.ctx.createBiquadFilter(); this.shStatFlt.type = "bandpass"; this.shStatFlt.frequency.value = 1350; this.shStatFlt.Q.value = 2.1;

    // Stereo left/right directional panner + cavernous Taiga forest echo delay network!
    this.shPanner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    this.shEchoIn = this.ctx.createGain(); this.shEchoIn.gain.value = 1.0;

    this.shEchoL = this.ctx.createDelay(1.2); this.shEchoL.delayTime.value = 0.34;
    this.shEchoR = this.ctx.createDelay(1.2); this.shEchoR.delayTime.value = 0.53;
    this.shEchoFltL = this.ctx.createBiquadFilter(); this.shEchoFltL.type = "lowpass"; this.shEchoFltL.frequency.value = 940;
    this.shEchoFltR = this.ctx.createBiquadFilter(); this.shEchoFltR.type = "lowpass"; this.shEchoFltR.frequency.value = 820;
    this.shEchoFbL = this.ctx.createGain(); this.shEchoFbL.gain.value = 0.42;
    this.shEchoFbR = this.ctx.createGain(); this.shEchoFbR.gain.value = 0.40;
    this.shEchoWet = this.ctx.createGain(); this.shEchoWet.gain.value = 0.56;
    const shPanL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    const shPanR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (shPanL) shPanL.pan.value = -0.68;
    if (shPanR) shPanR.pan.value =  0.68;

    this.shOscA.connect(this.shShaper);
    this.shOscB.connect(this.shShaper);
    this.shSub.connect(this.shShaper);
    this.shShaper.connect(this.shBand);
    this.shBand.connect(this.shHornPeak);
    this.shHornPeak.connect(this.shLow);
    this.shLow.connect(this.shGain);

    this.shStatic.connect(this.shStatFlt);
    this.shStatFlt.connect(this.shStatGain);

    // Dry directional path -> master, AND wet send -> cavernous stereo forest echo!
    if (this.shPanner) {
      this.shGain.connect(this.shPanner);
      this.shStatGain.connect(this.shPanner);
      this.shPanner.connect(this.master);
      this.shPanner.connect(this.shEchoIn);
    } else {
      this.shGain.connect(this.master);
      this.shStatGain.connect(this.master);
      this.shGain.connect(this.shEchoIn);
      this.shStatGain.connect(this.shEchoIn);
    }

    // Ping-pong dark forest canyon echo loop
    this.shEchoIn.connect(this.shEchoL);
    this.shEchoIn.connect(this.shEchoR);
    this.shEchoL.connect(this.shEchoFltL);
    this.shEchoR.connect(this.shEchoFltR);
    this.shEchoFltL.connect(this.shEchoFbL); this.shEchoFbL.connect(this.shEchoR);
    this.shEchoFltR.connect(this.shEchoFbR); this.shEchoFbR.connect(this.shEchoL);
    if (shPanL && shPanR) {
      this.shEchoFltL.connect(shPanL); shPanL.connect(this.shEchoWet);
      this.shEchoFltR.connect(shPanR); shPanR.connect(this.shEchoWet);
    } else {
      this.shEchoFltL.connect(this.shEchoWet);
      this.shEchoFltR.connect(this.shEchoWet);
    }
    this.shEchoWet.connect(this.master);

    this.shOscA.start(); this.shOscB.start(); this.shSub.start(); this.shStatic.start();
  }

  // v18.0.1 White-noise buffer helper for all cannon, autocannon, clang, whistle & cook-off synths!
  _noiseBuffer(dur = 0.5) {
    if (!this.ctx) return null;
    const len = Math.max(256, Math.floor(this.ctx.sampleRate * Math.max(0.05, dur)));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _saveAudioMix() {
    try {
      localStorage.setItem("kk_audio_mix_v1", JSON.stringify({
        volume: +this.volume.toFixed(2),
        engineVol: +this.engineVol.toFixed(2),
        radioVol: +this.radioVol.toFixed(2),
        weaponVol: +this.weaponVol.toFixed(2),
        ambientVol: +this.ambientVol.toFixed(2)
      }));
    } catch (_) {}
  }

  _applyBusVolumes() {
    if (!this.started || !this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume * 0.58, t, 0.04);
    if (this.engineBus) this.engineBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.engineVol * 0.68, t, 0.04);
    if (this.weaponBus) this.weaponBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.weaponVol * 0.86, t, 0.04);
    if (this.weaponDryBus) this.weaponDryBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.weaponVol * 0.92, t, 0.04);
    if (this.weaponEchoIn) this.weaponEchoIn.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.weaponVol * 0.58, t, 0.04);
    if (this.radioBus) this.radioBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.radioVol * 0.78, t, 0.04);
    if (this.mechBus) this.mechBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * 1.15, t, 0.04);
    if (this.turboBus) this.turboBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.engineVol * 1.15, t, 0.04);
    if (this.ambientBus) this.ambientBus.gain.setTargetAtTime(this.muted ? 0 : this.ambientVol, t, 0.04);
    if (this._planeNodes && this._planeNodes.planeBus) this._planeNodes.planeBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.engineVol * 1.05, t, 0.04);
  }

  _disconnectOnEnd(src, nodes) {
    if (!src) return;
    src.onended = () => {
      try { src.disconnect(); } catch (_) {}
      if (nodes) {
        for (let i = 0; i < nodes.length; i++) {
          try { if (nodes[i]) nodes[i].disconnect(); } catch (_) {}
        }
      }
      src.onended = null;
    };
  }

  _acquireCombatVoice(key, minGapMs = 25, durMs = 160, priority = false) {
    if (!this.started || !this.ctx || this.muted || this.ctx.state !== "running") return false;
    const nowMs = performance.now();
    if (!this._combatSfxLastMs) this._combatSfxLastMs = Object.create(null);
    if (minGapMs > 0 && nowMs - (this._combatSfxLastMs[key] || 0) < minGapMs) return false;
    const cap = priority ? 96 : 64;
    if ((this._combatVoiceCount || 0) >= cap) return false;
    this._combatSfxLastMs[key] = nowMs;
    this._combatVoiceCount = (this._combatVoiceCount || 0) + 1;
    setTimeout(() => { this._combatVoiceCount = Math.max(0, (this._combatVoiceCount || 1) - 1); }, Math.max(60, Math.min(600, durMs)));
    return true;
  }

  setVolume(val) {
    const v = Number(val);
    if (!Number.isFinite(v)) return;
    this.volume = Math.max(0, Math.min(1.0, v));
    this._applyBusVolumes();
    this._saveAudioMix();
  }

  setChannelVolume(channel, val) {
    const v = Number(val);
    if (!isFinite(v)) return;
    if (channel === "master") this.volume = Math.max(0, Math.min(1.0, v));
    else if (channel === "engine") this.engineVol = Math.max(0, Math.min(1.0, v));
    else if (channel === "radio") this.radioVol = Math.max(0, Math.min(1.5, v));
    else if (channel === "weapons") this.weaponVol = Math.max(0, Math.min(1.0, v));
    else if (channel === "ambient") this.ambientVol = Math.max(0, Math.min(1.0, v));
    this._applyBusVolumes();
    this._saveAudioMix();
  }

  resetAudioMix() {
    this.volume = 0.60;
    this.engineVol = 0.85;
    this.radioVol = 1.00;
    this.weaponVol = 0.90;
    this.ambientVol = 0.85;
    this._applyBusVolumes();
    this._saveAudioMix();
  }
};
