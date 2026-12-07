// ============================================================================
// js/audio.js (v7) ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Warm, Headphone-Safe 13-Engine Synth, Low-Pitch Turbine
// Breath, Crisp "STUTUTUTU" BOV Flutter & Master Safety Limiter!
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
      const x = (i * 2) / n - 1;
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
    this.master.gain.value = this.volume * 0.58;

    // Scoop out the fatiguing 2.8kHzÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“4.5kHz ear-piercing band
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

    // PROCEDURAL STEREO OUTDOOR BALLISTIC VALLEY ECHO (85ms pre-delay + treeline/ridge slaps + 2.8s rolling canyon thunder!)
    this.weaponEchoIn = this.ctx.createGain();
    this.weaponEchoIn.gain.value = this.muted ? 0 : this.volume * this.weaponVol * 0.72;
    this.gunBus.connect(this.weaponEchoIn);

    this.weaponReverbLP = this.ctx.createBiquadFilter();
    this.weaponReverbLP.type = "lowpass";
    this.weaponReverbLP.frequency.value = 2400;
    this.weaponReverbLP.Q.value = 0.55;

    this.weaponReverbHP = this.ctx.createBiquadFilter();
    this.weaponReverbHP.type = "highpass";
    this.weaponReverbHP.frequency.value = 65;

    this.weaponReverbGain = this.ctx.createGain();
    this.weaponReverbGain.gain.value = 0.85;

    if (typeof this.ctx.createConvolver === "function") {
      this.weaponReverb = this.ctx.createConvolver();
      const sr = this.ctx.sampleRate;
      const irDur = 2.8;
      const irLen = Math.floor(sr * irDur);
      const irBuf = this.ctx.createBuffer(2, irLen, sr);
      for (let ch = 0; ch < 2; ch++) {
        const outCh = irBuf.getChannelData(ch);
        let lpState = 0;
        // Distinct L/R outdoor terrain reflections (treeline, hills, distant valley walls — 110ms..860ms)
        const taps = ch === 0
          ? [[0.115, 0.36], [0.225, 0.34], [0.385, 0.30], [0.590, 0.25], [0.860, 0.19]]
          : [[0.145, 0.36], [0.275, 0.34], [0.455, 0.29], [0.680, 0.24], [0.960, 0.18]];
        for (const [tSec, amp] of taps) {
          const idx = Math.floor(tSec * sr);
          // Smeared 42ms outdoor reflection burst (lowpassed so it sounds like terrain, not metallic clicks)
          const smLen = Math.floor(0.042 * sr);
          let tLp = 0;
          const tAlpha = Math.max(0.08, 0.28 - tSec * 0.20);
          for (let k = 0; k < smLen && idx + k < irLen; k++) {
            const env = Math.sin((k / smLen) * Math.PI) * amp;
            tLp += tAlpha * ((Math.random() * 2 - 1) - tLp);
            outCh[idx + k] += tLp * env * 1.35;
          }
        }
        // Diffused rolling outdoor valley tail (starts after 85ms pre-delay so dry crack stays razor-sharp!)
        const preDelay = Math.floor(0.085 * sr);
        for (let i = preDelay; i < irLen; i++) {
          const tSec = (i - preDelay) / sr;
          // Energy-balanced outdoor decay that genuinely rolls out to 2.5s+
          const envIn = Math.min(1.0, tSec / 0.14);
          const decay = envIn * (Math.exp(-tSec * 1.15) * 0.55 + Math.exp(-tSec * 0.58) * 0.45);
          const undulate = 0.80 + 0.20 * Math.sin(tSec * (ch === 0 ? 8.4 : 7.1) + ch * 1.9);
          const raw = (Math.random() * 2 - 1);
          const alpha = Math.max(0.045, 0.26 * Math.exp(-tSec * 0.85));
          lpState += alpha * (raw - lpState);
          // Compensate 1-pole LP attenuation by 1/sqrt(alpha) so late valley rumble stays audible!
          outCh[i] += (lpState / Math.sqrt(alpha)) * decay * undulate * 0.28;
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
    this._initEngineWaves();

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
    this.windSrc.connect(this.windFilter); this.windFilter.connect(this.windGain); this.windGain.connect(this.master);
    this.windSrc.start();

    this.riverSrc = this.ctx.createBufferSource();
    this.riverSrc.buffer = this.noiseBuf; this.riverSrc.loop = true;
    this.riverFilter = this.ctx.createBiquadFilter();
    this.riverFilter.type = "bandpass"; this.riverFilter.frequency.value = 680; this.riverFilter.Q.value = 0.9;
    this.riverGain = this.ctx.createGain(); this.riverGain.gain.value = 0.0;
    this.riverSrc.connect(this.riverFilter); this.riverFilter.connect(this.riverGain); this.riverGain.connect(this.master);
    this.riverSrc.start();

    this.envSubOsc = this.ctx.createOscillator();
    this.envSubOsc.type = "sine"; this.envSubOsc.frequency.value = 54;
    this.envSubGain = this.ctx.createGain(); this.envSubGain.gain.value = 0.0;
    this.envSubOsc.connect(this.envSubGain); this.envSubGain.connect(this.master);
    this.envSubOsc.start();

    this.sandSrc = this.ctx.createBufferSource();
    this.sandSrc.buffer = this.noiseBuf; this.sandSrc.loop = true;
    this.sandFilter = this.ctx.createBiquadFilter();
    this.sandFilter.type = "bandpass"; this.sandFilter.frequency.value = 1150; this.sandFilter.Q.value = 1.1;
    this.sandGain = this.ctx.createGain(); this.sandGain.gain.value = 0.0;
    this.sandSrc.connect(this.sandFilter); this.sandFilter.connect(this.sandGain); this.sandGain.connect(this.master);
    this.sandSrc.start();

    // HURRICANE HOWL & SUB-BASS PRESSURE RUMBLE
    this.hurrWindSrc = this.ctx.createBufferSource();
    this.hurrWindSrc.buffer = this.noiseBuf; this.hurrWindSrc.loop = true;
    this.hurrWindBP = this.ctx.createBiquadFilter();
    this.hurrWindBP.type = "bandpass"; this.hurrWindBP.frequency.value = 380; this.hurrWindBP.Q.value = 2.4;
    this.hurrWindGain = this.ctx.createGain(); this.hurrWindGain.gain.value = 0.0;
    this.hurrWindSrc.connect(this.hurrWindBP); this.hurrWindBP.connect(this.hurrWindGain); this.hurrWindGain.connect(this.master);
    this.hurrWindSrc.start();

    this.hurrSubSrc = this.ctx.createBufferSource();
    this.hurrSubSrc.buffer = this.noiseBuf; this.hurrSubSrc.loop = true;
    this.hurrSubLP = this.ctx.createBiquadFilter();
    this.hurrSubLP.type = "lowpass"; this.hurrSubLP.frequency.value = 110; this.hurrSubLP.Q.value = 1.4;
    this.hurrSubGain = this.ctx.createGain(); this.hurrSubGain.gain.value = 0.0;
    this.hurrSubSrc.connect(this.hurrSubLP); this.hurrSubLP.connect(this.hurrSubGain); this.hurrSubGain.connect(this.master);
    this.hurrSubSrc.start();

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
    this.dreadGain.connect(this.master);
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
      const x = (i * 2) / 256 - 1;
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
  }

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

  // Zero-GC randomized noise source (unique slice on every shot — eliminates robotic machine-gun comb filtering!)
  _spawnWeaponNoise(startTime, dur, useCrackle = false, rate = 1.0) {
    const buf = (useCrackle && this.crackleBuf) ? this.crackleBuf : this.noiseBuf;
    if (!buf) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    if (rate !== 1.0) src.playbackRate.value = rate;
    src.start(startTime, Math.random() * 1.45, Math.max(0.02, dur));
    return src;
  }

  // Distance attenuation + atmospheric high-frequency air-absorption filter for weapons
  _weaponDistanceOut(distMeters = 0, maxDist = 720, refDist = 42) {
    const d = Math.max(0, Number(distMeters) || 0);
    if (d >= maxDist) return null;
    const baseOut = this.gunBus || this.weaponBus || this.master;
    const atten = (1.0 / (1.0 + Math.pow(d / refDist, 1.12))) * Math.max(0, 1.0 - Math.pow(d / maxDist, 3.0));
    if (atten < 0.015) return null;
    const closeFrac = Math.max(0, 1.0 - d / (refDist * 1.4));
    if (d <= 8) return { node: baseOut, atten, closeFrac };
    const airLP = this.ctx.createBiquadFilter();
    airLP.type = "lowpass";
    // Realistic air absorption: 13kHz up close -> ~1.1kHz at far range
    const frac = Math.min(1.0, d / maxDist);
    airLP.frequency.value = Math.max(950, 13000 * Math.pow(0.085, frac));
    airLP.Q.value = 0.55;
    airLP.connect(baseOut);
    return { node: airLP, atten, closeFrac };
  }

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
      osc.start(startTime); osc.stop(startTime + dur + 0.015);
    }
  }

  // v22.5 LAYERED HEAVY MG & AUTOCANNON SYNTH (7.62mm / 12.7mm / 14.5mm / 23mm / 30mm / 40mm)
  // Distinct acoustic identity per caliber class with per-shot jitter & zero-GC randomized noise!
  playKPVTShot(caliberMm = 14.5, distMeters = 0) {
    if (!this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const cal = Math.max(7.0, Math.min(45, caliberMm || 14.5));
    // Dispatch 40mm AutoKanone and 23mm Shilka to their dedicated voices if invoked via playKPVTShot
    if (cal >= 36) { this.play40mmAutoKanone(distMeters); return; }
    if (cal >= 21 && cal <= 26) { this.playShilka23mm(distMeters); return; }

    const is30 = cal >= 26;
    const isLightCoax = cal < 10.5;
    const dOut = this._weaponDistanceOut(distMeters, is30 ? 900 : 680, is30 ? 55 : 38);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const jit = 0.94 + Math.random() * 0.12;
    const ampJit = 0.92 + Math.random() * 0.16;
    const scale = Math.pow(cal / 14.5, 0.44);
    const vol = Math.min(1.05, (is30 ? 0.88 : (isLightCoax ? 0.56 : 0.74)) * scale) * dOut.atten * ampJit;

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
    }

    // 2. Saturated propellant muzzle bark (asymmetric grit — tears the air instead of smooth white noise)
    const barkDur = (is30 ? 0.175 : (isLightCoax ? 0.082 : 0.125)) * (0.94 + Math.random() * 0.12);
    const barkSrc = this._spawnWeaponNoise(now + 0.003, barkDur + 0.02, false, 0.92 + Math.random() * 0.16);
    if (barkSrc) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime((is30 ? 1420 : (isLightCoax ? 2250 : 1850)) * jit, now + 0.003);
      bp.frequency.exponentialRampToValueAtTime(is30 ? 220 : (isLightCoax ? 440 : 310), now + barkDur);
      bp.Q.value = is30 ? 0.78 : 0.68;
      const sh = this.ctx.createWaveShaper();
      if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * (is30 ? 0.92 : 0.80), now + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, now + barkDur);
      barkSrc.connect(bp); bp.connect(sh); sh.connect(g); g.connect(dOut.node);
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
  }

  // v22.6 THUNDEROUS TANK CANNON BELLOW ("KRAK-BWOOOOOOM!" — 105mm / 125mm / 140mm ETC / 155mm!)
  // Band-compensated RMS balance: crisp muzzle edge -> MASSIVE sustained 70-420Hz cannon bellow -> tectonic sub -> steel breech ring -> rolling thunder!
  playTank125mmBlast(caliberMm = 125, distMeters = 0, isEtc = false) {
    if (!this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const dOut = this._weaponDistanceOut(distMeters, 1350, 105);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const cal = Math.max(90, Math.min(160, caliberMm || 125));
    const cScale = Math.pow(cal / 125.0, 0.72);
    const jit = 0.96 + Math.random() * 0.08;
    const peak = Math.min(1.18, 0.96 * cScale) * dOut.atten;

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
      if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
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
      if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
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
  }

  // v22.6 HEAVY INDUSTRIAL T-72 AZ CAROUSEL AUTOLOADER (Cast-Steel Breech Slams, Hydraulic Gear Grind, Chain Rammer & Hull Thuds!)
  playTankAutoloader() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const dry = this.weaponDryBus || this.master;

    // Heavy cast-steel mechanical impact (hull thud + metallic crunch + cold inharmonic iron ring — ZERO Tetris pitch sweeps!)
    const steelSlam = (offset, weight = 1.0, bright = 1.0) => {
      const st = t + offset;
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
    const rT = t + 6.26;
    this._playSteelPartials(dry, rT, [[1480, 0.42, 0.025], [2950, 0.28, 0.018]], 0.22);
  }

  playSmokePop() {
    if (!this.started || this.muted) return;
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
  }

  playThermalClick() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    // Crisp military FLIR / NVG optic power-on whine!
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(620, t); osc.frequency.exponentialRampToValueAtTime(2150, t + 0.28);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.30);
    osc.connect(g); g.connect(this.weaponDryBus || this.master); osc.start(t); osc.stop(t + 0.32);
  }

  // UVB-76 "THE BUZZER" ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Faint Soviet Military Shortwave Numbers-Station Signal (< 3,000 m of Secret Camp!)
  // Mostly masked by a running engine; kill ignition [I] to triangulate hot/cold by ear!
  // ICONIC SOVIET BM-21 "GRAD" / KATYUSHA SCREECHING 122mm ROCKET LAUNCH!
  // v14.3.2 LOUD, SCARY, NATURAL BM-21 GRAD 122mm ROCKET LAUNCH ("Stalin's Organ" Tearing Roar + Tube Ignition!)
  playKatyushaRocket() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const jit = (Math.random() - 0.5) * 0.14;

    // 1. Violent steel launch-tube ignition pressure THUMP!
    const thump = this.ctx.createOscillator(); thump.type = "sine";
    thump.frequency.setValueAtTime(112 * (1 + jit), t);
    thump.frequency.exponentialRampToValueAtTime(24, t + 0.24);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.85, t); tg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    thump.connect(tg); tg.connect(this.master); thump.start(t); thump.stop(t + 0.30);

    // 2. Massive tearing solid-fuel rocket exhaust roar (heavy saturated noise sweeping through metallic tube resonance!)
    const roar = this.ctx.createBufferSource(); roar.buffer = this.noiseBuf; roar.loop = true;
    const rShaper = this.ctx.createWaveShaper(); rShaper.curve = this._makeWarmSaturation(10);
    const rBand = this.ctx.createBiquadFilter(); rBand.type = "bandpass"; rBand.Q.value = 0.72;
    rBand.frequency.setValueAtTime(420, t);
    rBand.frequency.exponentialRampToValueAtTime(1850 * (1 + jit), t + 0.16);
    rBand.frequency.exponentialRampToValueAtTime(340, t + 1.55);
    const rg = this.ctx.createGain();
    rg.gain.setValueAtTime(0.02, t);
    rg.gain.linearRampToValueAtTime(0.95, t + 0.045);
    rg.gain.setValueAtTime(0.82, t + 0.38);
    rg.gain.exponentialRampToValueAtTime(0.001, t + 1.62);
    roar.connect(rBand); rBand.connect(rShaper); rShaper.connect(rg); rg.connect(this.master);
    roar.start(t); roar.stop(t + 1.68);

    // 3. Signature eerie BM-21 / Katyusha metallic rail-shriek (organic dual-formant air scream, NOT a laser!)
    const scream = this.ctx.createBufferSource(); scream.buffer = this.noiseBuf; scream.loop = true;
    const sBP = this.ctx.createBiquadFilter(); sBP.type = "bandpass"; sBP.Q.value = 5.2;
    sBP.frequency.setValueAtTime(780 * (1 + jit), t);
    sBP.frequency.exponentialRampToValueAtTime(1380 * (1 + jit), t + 0.20);
    sBP.frequency.exponentialRampToValueAtTime(520, t + 1.25);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.01, t);
    sg.gain.linearRampToValueAtTime(0.62, t + 0.07);
    sg.gain.exponentialRampToValueAtTime(0.001, t + 1.32);
    scream.connect(sBP); sBP.connect(sg); sg.connect(this.master);
    scream.start(t); scream.stop(t + 1.36);

    // 4. Low supersonic air-rip body wave
    const lowAir = this.ctx.createBufferSource(); lowAir.buffer = this.noiseBuf; lowAir.loop = true;
    const lLP = this.ctx.createBiquadFilter(); lLP.type = "lowpass"; lLP.frequency.value = 260;
    const lg = this.ctx.createGain();
    lg.gain.setValueAtTime(0.74, t); lg.gain.exponentialRampToValueAtTime(0.001, t + 1.45);
    lowAir.connect(lLP); lLP.connect(lg); lg.connect(this.master);
    lowAir.start(t); lowAir.stop(t + 1.50);
  }

  // v14.3.2 DEVASTATING 122mm GRAD ARTILLERY DETONATION + ROLLING VALLEY THUNDER ECHO!
  playArtilleryExplosion(distFactor = 1.0) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const v = Math.max(0.14, Math.min(1.0, distFactor));

    // Supersonic detonation whip-crack
    const cr = this.ctx.createBufferSource(); cr.buffer = this.noiseBuf;
    const cf = this.ctx.createBiquadFilter(); cf.type = "highpass"; cf.frequency.value = 1100;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.85 * v, t); cg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    cr.connect(cf); cf.connect(cg); cg.connect(this.master); cr.start(t); cr.stop(t + 0.18);

    // Tectonic 122mm HE sub-bass shockwave
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(88, t); sub.frequency.exponentialRampToValueAtTime(15, t + 1.35);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.96 * v, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    sub.connect(sg); sg.connect(this.master); sub.start(t); sub.stop(t + 1.60);

    // Primary blast roar + delayed rolling mountain echo
    for (const [del, f0, f1, dur, vol] of [[0.0, 2200, 120, 1.95, 0.92 * v], [0.42, 620, 80, 2.25, 0.42 * v]]) {
      const st = t + del;
      const roar = this.ctx.createBufferSource(); roar.buffer = this.noiseBuf;
      const rf = this.ctx.createBiquadFilter(); rf.type = "lowpass";
      rf.frequency.setValueAtTime(f0, st); rf.frequency.exponentialRampToValueAtTime(f1, st + dur);
      const rg = this.ctx.createGain();
      rg.gain.setValueAtTime(0.01, st); rg.gain.linearRampToValueAtTime(vol, st + 0.03);
      rg.gain.exponentialRampToValueAtTime(0.001, st + dur + 0.08);
      roar.connect(rf); rf.connect(rg); rg.connect(this.master); roar.start(st); roar.stop(st + dur + 0.12);
    }
  }

  // v22.5 QUAD-23mm SHILKA ZSU-23-4 AUTOCANNON (Staggered Dual-Barrel Ripping Bark + High-ROF Rotary Feed Chatter!)
  playShilka23mm(distMeters = 0) {
    if (!this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const dOut = this._weaponDistanceOut(distMeters, 880, 52);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const vol = 0.78 * dOut.atten * (0.93 + Math.random() * 0.14);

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
      }

      // 2. Aggressive saturated 23mm muzzle-brake bark
      const bk = this._spawnWeaponNoise(st + 0.002, 0.125, false, jit);
      if (bk) {
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(1920 * jit, st + 0.002);
        bp.frequency.exponentialRampToValueAtTime(340, st + 0.11);
        bp.Q.value = 0.88;
        const sh = this.ctx.createWaveShaper();
        if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(vol * 0.78 * bScale, st + 0.002);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.115);
        bk.connect(bp); bp.connect(sh); sh.connect(g); g.connect(dOut.node);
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
  }

  // v22.5 140mm SCHRECKENSFURST ETC CANNON (Electro-Thermal-Chemical Hyper-Velocity Crack + Tectonic Blast!)
  play140mmEtcBlast(distMeters = 0) {
    this.playTank125mmBlast(144, distMeters, true);
  }

  // v22.6 140mm SCHRECKENSFURST HYDRAULIC BUSTLE AUTOLOADER (Pneumatic Blowdown, High-Pressure Servo Rail, Colossal Wedge Slam & ETC Capacitor Whine!)
  playLinearAutoloader() {
    if (!this.started || this.muted || !this.noiseBuf) return;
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
  }

  // v22.5 HEAVY 40mm BOFORS/RHEINMETALL AUTOKANONE (Hollow Booming "THOOM-CLANG!" + Iron Breech Slam + Casing Ring!)
  play40mmAutoKanone(distMeters = 0) {
    if (!this.ctx || !this.master || this.muted || !this.noiseBuf) return;
    const dOut = this._weaponDistanceOut(distMeters, 1050, 68);
    if (!dOut) return;

    const now = this.ctx.currentTime;
    const jit = 0.95 + Math.random() * 0.10;
    const vol = 0.94 * dOut.atten * (0.94 + Math.random() * 0.12);

    // 1. Crisp 40mm muzzle-brake edge (restrained so the hollow 40mm cannon boom dominates!)
    const cr = this._spawnWeaponNoise(now, 0.042, true, jit);
    if (cr) {
      const hp = this.ctx.createBiquadFilter(); hp.type = "highpass";
      hp.frequency.value = 1850 * jit;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 0.56, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.034);
      cr.connect(hp); hp.connect(g); g.connect(dOut.node);
    }

    // 2. Deep hollow 40mm barrel-tube bellow (makeup-boosted low-mid punch + saturated propellant roar)
    const bk = this._spawnWeaponNoise(now + 0.003, 0.34, false, jit);
    if (bk) {
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(760 * jit, now + 0.003);
      bp.frequency.exponentialRampToValueAtTime(145, now + 0.30);
      bp.Q.value = 0.85;
      const drive = this.ctx.createGain(); drive.gain.value = 2.8;
      const sh = this.ctx.createWaveShaper();
      if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol * 1.05, now + 0.003);
      g.gain.setValueAtTime(vol * 0.82, now + 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      bk.connect(bp); bp.connect(drive); drive.connect(sh); sh.connect(g); g.connect(dOut.node);
    }

    // 3. Heavy chest-punching 40mm "THOOM!" low-end
    const sub = this.ctx.createOscillator(); sub.type = "sawtooth";
    sub.frequency.setValueAtTime(118 * jit, now + 0.005);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 280; lp.Q.value = 1.4;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.001, now + 0.004);
    sg.gain.linearRampToValueAtTime(vol * 1.04, now + 0.014);
    sg.gain.setValueAtTime(vol * 0.80, now + 0.065);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.30);
    sub.connect(lp); lp.connect(sg); sg.connect(dOut.node);
    sub.start(now + 0.004); sub.stop(now + 0.32);

    // 4. Signature heavy forged-iron breech slam + spent 40mm brass shell ring (dry bus!)
    if (dOut.closeFrac > 0.14) {
      const dry = this.weaponDryBus || this.master;
      const mT = now + 0.026;
      const slam = this._spawnWeaponNoise(mT, 0.045, true, jit);
      if (slam) {
        const mbp = this.ctx.createBiquadFilter(); mbp.type = "bandpass";
        mbp.frequency.value = 1420 * jit; mbp.Q.value = 2.6;
        const mg = this.ctx.createGain();
        mg.gain.setValueAtTime(vol * dOut.closeFrac * 0.44, mT);
        mg.gain.exponentialRampToValueAtTime(0.001, mT + 0.042);
        slam.connect(mbp); mbp.connect(mg); mg.connect(dry);
      }
      this._playSteelPartials(
        dry,
        mT,
        [[515, 0.54, 0.14], [912, 0.36, 0.095], [1740, 0.24, 0.068]],
        vol * dOut.closeFrac * 0.38
      );
    }
  }

  // v17.8.4 CALIBER-SCALED METALLIC ARMOR CLANG / RICOCHET WHINE!
  playArmorClang(caliberMm = 125, isRicochet = false) {
    if (!this.ctx || !this.master || this.muted) return;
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
  }

  // v17.9 LASER WARNING RECEIVER (LWR) SHRILL BEEP!
  playLwrBeep() {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    for (let k = 0; k < 2; k++) {
      const osc = this.ctx.createOscillator(); osc.type = "square";
      osc.frequency.setValueAtTime(2480, now + k * 0.11);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, now + k * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + k * 0.11 + 0.075);
      osc.connect(g); g.connect(this.weaponBus || this.master);
      osc.start(now + k * 0.11); osc.stop(now + k * 0.11 + 0.08);
    }
  }

  // v17.9 2-SECOND CONCUSSION EAR-RINGING (NO SCREEN FLASH ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 100% EPILEPSY-SAFE!)
  playConcussionMuffle() {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    // Real 2-second muffled-hearing lowpass sweep on masterLP (zero screen flash ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â epilepsy-safe!)
    if (this.masterLP) {
      this.masterLP.frequency.cancelScheduledValues(now);
      this.masterLP.frequency.setValueAtTime(3200, now);
      this.masterLP.frequency.exponentialRampToValueAtTime(380, now + 0.08);
      this.masterLP.frequency.exponentialRampToValueAtTime(3200, now + 2.05);
    }
    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(3850, now);
    osc.frequency.exponentialRampToValueAtTime(3420, now + 2.0);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.15, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    osc.connect(g); g.connect(this.weaponBus || this.master);
    osc.start(now); osc.stop(now + 2.05);
  }

  // v17.9 SUBTLE TURRET TRAVERSE HYDRAULIC/ELECTRIC WHINE (GRINDS IF RING DAMAGED!)
  playTurretWhineTick(damaged = false) {
    if (!this.ctx || !this.master || this.muted) return;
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
  }

  // v17.9 BLOW-OUT PANEL / AMMO COOK-OFF VERTICAL FLAME JET ROAR (3.5s)
  playCookoffJet() {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this._spawnWeaponNoise(now, 3.2, false, 1.0);
    if (!src) return;
    const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 620; bp.Q.value = 0.65;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.68, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, now + 3.15);
    src.connect(bp); bp.connect(g); g.connect(this.master);
  }

  // v17.8.4 INCOMING ARTILLERY / TANK SHELL DOPPLER WHISTLE!
  playShellWhistle(caliberMm = 125) {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const cal = Math.max(75, Math.min(460, caliberMm || 125));
    const dur = Math.min(0.95, 0.48 + (cal / 460) * 0.38);
    const startHz = Math.max(900, 1950 - cal * 2.2);
    const endHz = Math.max(240, startHz * 0.28);

    const osc = this.ctx.createOscillator(); osc.type = "sine";
    osc.frequency.setValueAtTime(startHz, now);
    osc.frequency.exponentialRampToValueAtTime(endHz, now + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.28, now + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(this.weaponBus || this.master);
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
      nSrc.connect(bp); bp.connect(ng); ng.connect(this.master);
    }
  }


  playGeigerClick(intensity = 0.6) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const hp = this.ctx.createBiquadFilter(); hp.type = "bandpass"; hp.frequency.value = 3400 + Math.random() * 1800; hp.Q.value = 2.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28 * Math.max(0.2, Math.min(1.0, intensity)), t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.014);
    src.connect(hp); hp.connect(g); g.connect(this.master);
    src.start(t); src.stop(t + 0.018);
  }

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
  }

  setNavalHorn(active, isBigShip = true) {
    if (!this.started || this.muted || !this.fogGain) return;
    const t = this.ctx.currentTime;
    this.fogOsc1.frequency.setTargetAtTime(isBigShip ? 76 : 278, t, 0.03);
    this.fogOsc2.frequency.setTargetAtTime(isBigShip ? 114 : 348, t, 0.03);
    this.fogFilt.frequency.setTargetAtTime(isBigShip ? 320 : 980, t, 0.04);
    this.fogGain.gain.setTargetAtTime(active ? (isBigShip ? 0.51 : 0.30) : 0.0, t, active ? 0.06 : 0.24);
  }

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
  }

  playRampHydraulics() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(420, t + 0.55); bp.Q.value = 2.0;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.58);
    src.connect(bp); bp.connect(g); g.connect(this.master); src.start(t); src.stop(t + 0.60);
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  playMolotovIgnite() {
    if (!this.started || this.muted) return;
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
  }

  playGasStationExplosion() {
    if (!this.started || this.muted) return;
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
  }

  playApsIntercept() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator(); o.type = "square";
    o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.15);

    // Crisp airburst counter-charge snap
    const snap = this.ctx.createBufferSource(); snap.buffer = this.noiseBuf;
    const sf = this.ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 1850; sf.Q.value = 1.4;
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.38, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    snap.connect(sf); sf.connect(sg); sg.connect(this.master); snap.start(t); snap.stop(t + 0.18);
  }

  playArmorRicochet(intensity = 0.8) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const s = Math.max(0.2, Math.min(1.0, Number(intensity) || 0.8));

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
    ping1.connect(pg); ping2.connect(pg); pg.connect(this.master);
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
    whine.connect(wf); wf.connect(wg); wg.connect(this.master);
    whine.start(t + 0.01); lfo.start(t + 0.01);
    whine.stop(t + 0.52); lfo.stop(t + 0.52);

    // 3. Sharp spark graze snap
    const sp = this.ctx.createBufferSource(); sp.buffer = this.noiseBuf;
    const spf = this.ctx.createBiquadFilter(); spf.type = "highpass"; spf.frequency.value = 3100;
    const spg = this.ctx.createGain();
    spg.gain.setValueAtTime(0.26 * s, t); spg.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    sp.connect(spf); spf.connect(spg); spg.connect(this.master); sp.start(t); sp.stop(t + 0.10);
  }

  playEraDetonation() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Sharp snappy reactive explosive CRACK!
    const crack = this.ctx.createBufferSource(); crack.buffer = this.noiseBuf;
    const cf = this.ctx.createBiquadFilter(); cf.type = "bandpass";
    cf.frequency.setValueAtTime(2100, t); cf.frequency.exponentialRampToValueAtTime(290, t + 0.25);
    cf.Q.value = 0.9;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(0.01, t);
    cg.gain.linearRampToValueAtTime(0.76, t + 0.005);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    crack.connect(cf); cf.connect(cg); cg.connect(this.master); crack.start(t); crack.stop(t + 0.30);

    // 2. Concussive punchy low-mid blast thump
    const sub = this.ctx.createOscillator(); sub.type = "sine";
    sub.frequency.setValueAtTime(195, t); sub.frequency.exponentialRampToValueAtTime(36, t + 0.24);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.62, t); sg.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    sub.connect(sg); sg.connect(this.master); sub.start(t); sub.stop(t + 0.28);

    // 3. Flyer-plate heavy metallic CLANG!
    for (const [f0, f1, amp] of [[760, 690, 0.26], [1215, 1120, 0.18]]) {
      const m = this.ctx.createOscillator(); m.type = "triangle";
      m.frequency.setValueAtTime(f0, t + 0.008); m.frequency.exponentialRampToValueAtTime(f1, t + 0.36);
      const mf = this.ctx.createBiquadFilter(); mf.type = "bandpass"; mf.frequency.value = f0; mf.Q.value = 3.2;
      const mg = this.ctx.createGain();
      mg.gain.setValueAtTime(0.001, t + 0.006);
      mg.gain.linearRampToValueAtTime(amp, t + 0.018);
      mg.gain.exponentialRampToValueAtTime(0.001, t + 0.40);
      m.connect(mf); mf.connect(mg); mg.connect(this.master);
      m.start(t + 0.006); m.stop(t + 0.42);
    }
  }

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
  }

  playCameraShutter() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    n.connect(f); f.connect(g); g.connect(this.master); n.start(t); n.stop(t + 0.06);
  }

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
  }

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
  }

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
  }

  // v18.3 EERIE COLOSSAL MECHA VICTORY HORN (Modeled on 140A4's A1/A2/E3/Bb3 horn, pitched cavernous & haunting!)
  playMechaVictoryHorn(prox = 0.85) {
    if (!this.ctx || !this.master || this.muted || prox <= 0.02) return;
    const out = this.weaponBus || this.master;
    const now = this.ctx.currentTime;
    const dur = 4.6;
    const v = Math.min(1.25, 0.42 + prox * 0.85);
    // Exact 140A4 SchreckensfÃƒÆ’Ã‚Â¼rst chord intervals (sub A, root A, detuned growl, fifth E, eerie dark Bb) lowered 20% for colossal 68m scale!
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
  }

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
  }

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
  }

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
  }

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
  }

  // v18.1 ZOLOTOY METROPOLIS URBAN AMBIENCE (Muffled Disco Beat, Crowd Chatter & City Horns!)
  updateCityAmbience(dt, cityProx = 0) {
    if (!this.ctx || !this.master || this.muted || cityProx <= 0.02) return;
    const now = this.ctx.currentTime;
    const prox = Math.max(0, Math.min(1, cityProx));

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
  }

  // v18.5 OSTROV TROPIKA LAYERED TROPICAL SOUNDSCAPE (Cicadas & Tree Frogs, Stilt Waves,
  // Chugging Fishing-Boat Diesels, Faint Gamelan Pentatonic Chimes & Volcanic Sub-Bass Rumble!)
  updateTropicalAmbience(dt, tropProx = 0, isNight = false, volcanoProx = 0, harborProx = 0, villageProx = 0) {
    if (!this.ctx || !this.master || this.muted || tropProx <= 0.02) return;
    const now = this.ctx.currentTime;
    const prox = Math.max(0, Math.min(1, tropProx));

    // 1. Cicada & Tree-Frog Dusk/Night Chorus!
    this._tropCicadaCd = (this._tropCicadaCd || 0.35) - dt;
    if (this._tropCicadaCd <= 0) {
      this._tropCicadaCd = (isNight ? 0.32 : 0.95) + Math.random() * (isNight ? 0.45 : 1.1);
      const cicOsc = this.ctx.createOscillator();
      cicOsc.type = "triangle";
      const baseF = isNight ? (3900 + Math.random() * 1400) : (4400 + Math.random() * 900);
      cicOsc.frequency.setValueAtTime(baseF, now);
      cicOsc.frequency.setValueAtTime(baseF * 1.04, now + 0.09);
      cicOsc.frequency.setValueAtTime(baseF * 0.98, now + 0.18);
      const g = this.ctx.createGain();
      const vol = (isNight ? 0.028 : 0.014) * prox;
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
      cicOsc.connect(g); g.connect(this.master);
      cicOsc.start(now); cicOsc.stop(now + 0.30);

      // Rhythmic tropical tree-frog chirp at dusk/night!
      if (isNight && Math.random() < 0.45) {
        const fOsc = this.ctx.createOscillator(); fOsc.type = "sine";
        fOsc.frequency.setValueAtTime(620 + Math.random() * 240, now + 0.05);
        fOsc.frequency.exponentialRampToValueAtTime(1180 + Math.random() * 200, now + 0.16);
        const fg = this.ctx.createGain();
        fg.gain.setValueAtTime(0.0005, now + 0.05);
        fg.gain.linearRampToValueAtTime(0.026 * prox, now + 0.09);
        fg.gain.exponentialRampToValueAtTime(0.0005, now + 0.20);
        fOsc.connect(fg); fg.connect(this.master);
        fOsc.start(now + 0.05); fOsc.stop(now + 0.22);
      }
    }

    // 2. Faint Gamelan-Style Metallic Pentatonic Chimes drifting from Village Plazas!
    if (villageProx > 0.05) {
      this._tropGamelanCd = (this._tropGamelanCd || 1.2) - dt;
      if (this._tropGamelanCd <= 0) {
        this._tropGamelanCd = 0.65 + Math.random() * 1.15;
        // Tropikan Slendro pentatonic metallophone ratios!
        const slendro = [293.66, 330.0, 392.0, 440.0, 523.25, 587.33, 659.25];
        const f = slendro[Math.floor(Math.random() * slendro.length)];
        for (const [mult, amp] of [[1.0, 1.0], [2.76, 0.28]]) {
          const mOsc = this.ctx.createOscillator(); mOsc.type = "sine";
          mOsc.frequency.setValueAtTime(f * mult, now);
          const mg = this.ctx.createGain();
          mg.gain.setValueAtTime(0.032 * villageProx * amp, now);
          mg.gain.exponentialRampToValueAtTime(0.0004, now + (mult === 1 ? 1.45 : 0.45));
          mOsc.connect(mg); mg.connect(this.master);
          mOsc.start(now); mOsc.stop(now + 1.5);
        }
      }
    }

    // 3. Harbor Wooden Fishing-Boat Single-Cylinder Diesel Chug & Stilt Wave Slap!
    if (harborProx > 0.05) {
      this._tropBoatChugCd = (this._tropBoatChugCd || 0.22) - dt;
      if (this._tropBoatChugCd <= 0) {
        this._tropBoatChugCd = 0.19;
        const bOsc = this.ctx.createOscillator(); bOsc.type = "sawtooth";
        bOsc.frequency.setValueAtTime(64, now); bOsc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
        const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 190;
        const bg = this.ctx.createGain();
        bg.gain.setValueAtTime(0.030 * harborProx, now);
        bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
        bOsc.connect(lp); lp.connect(bg); bg.connect(this.master);
        bOsc.start(now); bOsc.stop(now + 0.12);
      }
      this._tropWaveCd = (this._tropWaveCd || 1.8) - dt;
      if (this._tropWaveCd <= 0) {
        this._tropWaveCd = 2.2 + Math.random() * 2.0;
        const wSrc = this._spawnWeaponNoise(now, 0.75, false, 1.0);
        if (wSrc) {
          const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 380; bp.Q.value = 1.4;
          const wg = this.ctx.createGain();
          wg.gain.setValueAtTime(0.0005, now);
          wg.gain.linearRampToValueAtTime(0.040 * harborProx, now + 0.22);
          wg.gain.exponentialRampToValueAtTime(0.0005, now + 0.72);
          wSrc.connect(bp); bp.connect(wg); wg.connect(this.master);
        }
      }
    }

    // 4. Deep Volcanic Sub-Bass Rumble near Gunung Api & Danau Merah!
    if (volcanoProx > 0.05) {
      this._tropVolcCd = (this._tropVolcCd || 1.4) - dt;
      if (this._tropVolcCd <= 0) {
        this._tropVolcCd = 1.6 + Math.random() * 1.4;
        const vOsc = this.ctx.createOscillator(); vOsc.type = "triangle";
        vOsc.frequency.setValueAtTime(34 + Math.random() * 12, now);
        vOsc.frequency.linearRampToValueAtTime(26, now + 1.35);
        const vlp = this.ctx.createBiquadFilter(); vlp.type = "lowpass"; vlp.frequency.value = 88;
        const vg = this.ctx.createGain();
        vg.gain.setValueAtTime(0.0008, now);
        vg.gain.linearRampToValueAtTime(0.075 * volcanoProx, now + 0.45);
        vg.gain.exponentialRampToValueAtTime(0.0008, now + 1.45);
        vOsc.connect(vlp); vlp.connect(vg); vg.connect(this.master);
        vOsc.start(now); vOsc.stop(now + 1.5);
      }
    }
  }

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
    this.masterLP.frequency.setTargetAtTime(masterCut, t, 0.10);

    const alt = Math.max(0, (info && info.altitude) || 0);
    const spdKmh = (info && info.speedKmh) || 0;
    const weather = (info && info.weather) || "clear";
    const biomes = (info && info.biomes) || { mountains: 0, taiga: 0, desert: 0, volcanic: 0, rust: 1 };
    const riverDist = (info && typeof info.riverDist === "number") ? info.riverDist : 999;

    let windBase = 0.022 + Math.min(0.06, alt / 3200) + Math.min(0.045, spdKmh / 2200);
    if (weather === "hurricane") windBase += 0.105;
    else if (weather === "storm") windBase += 0.075;
    else if (weather === "snow" || weather === "rain") windBase += 0.032;
    if (biomes.desert > 0.45) windBase += 0.024;
    const hurrEff = info && info.hurricaneEffect;
    const hurrInt = Math.max(0, Math.min(1, (info && typeof info.hurricaneIntensity === "number")
      ? info.hurricaneIntensity : ((hurrEff && hurrEff.active) ? (hurrEff.intensity || 0) : 0)));
    const inEye = !!((info && info.inEye) || (hurrEff && hurrEff.active && hurrEff.inEye));
    const seaDread = Math.max(0, Math.min(1, (info && typeof info.seaDread === "number") ? info.seaDread : 0));

    if (inEye) windBase = 0.012;
    if (underwater) windBase = 0.008;

    const windFreq = 240 + Math.min(340, alt * 0.8 + spdKmh * 1.4) + Math.sin(this.windPhase * 1.3) * 65;
    this.windFilter.frequency.setTargetAtTime(windFreq, t, 0.15);
    this.windGain.gain.setTargetAtTime(Math.min(0.16, windBase * gust), t, 0.18);

    // Layer 1: Hurricane Roar (howling cyclonic wind + sub-bass eyewall pressure rumble; eerie hush inside Eye!)
    if (this.hurrWindGain && this.hurrSubGain) {
      if (inEye) {
        this.hurrWindBP.frequency.setTargetAtTime(195, t, 0.25);
        this.hurrWindBP.Q.setTargetAtTime(1.4, t, 0.25);
        this.hurrWindGain.gain.setTargetAtTime(0.018, t, 0.28);
        this.hurrSubLP.frequency.setTargetAtTime(75, t, 0.25);
        this.hurrSubGain.gain.setTargetAtTime(0.032, t, 0.28);
        if (this.rainGain) this.rainGain.gain.setTargetAtTime(0.012, t, 0.30);
      } else if (hurrInt > 0.01 || weather === "hurricane") {
        const hLvl = Math.max(hurrInt, weather === "hurricane" ? 0.55 : 0);
        const howlFreq = 250 + hLvl * 430 + Math.sin(this.windPhase * 2.15) * (88 * hLvl) + Math.sin(this.windPhase * 5.2) * (34 * hLvl);
        this.hurrWindBP.frequency.setTargetAtTime(underwater ? 155 : howlFreq, t, 0.14);
        this.hurrWindBP.Q.setTargetAtTime(1.8 + hLvl * 2.1, t, 0.18);
        this.hurrWindGain.gain.setTargetAtTime((underwater ? 0.04 : 0.23) * hLvl * (0.78 + 0.22 * gust), t, 0.18);
        this.hurrSubLP.frequency.setTargetAtTime(82 + hLvl * 92, t, 0.18);
        this.hurrSubGain.gain.setTargetAtTime((underwater ? 0.09 : 0.22) * hLvl, t, 0.20);
      } else {
        this.hurrWindGain.gain.setTargetAtTime(0.0, t, 0.25);
        this.hurrSubGain.gain.setTargetAtTime(0.0, t, 0.25);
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
  }

  // Gentle rhythmic Siberian night crickets (low CPU, filtered sine pulses!)
  _playNightCrickets() {
    if (!this.started || this.muted || this.ambienceEnabled === false) return;
    const t = this.ctx.currentTime;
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
      g.gain.linearRampToValueAtTime(0.011, st + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, st + 0.085);
      osc.connect(g); g.connect(this.master);
      osc.start(st); osc.stop(st + 0.09);
    }
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  _playForestChirp() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const base = 1450 + Math.random() * 650;
    const notes = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < notes; i++) {
      const st = t + i * 0.11;
      const osc = this.ctx.createOscillator(); osc.type = "sine";
      osc.frequency.setValueAtTime(base, st);
      osc.frequency.exponentialRampToValueAtTime(base * (i % 2 === 0 ? 1.24 : 0.88), st + 0.075);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0005, st);
      g.gain.linearRampToValueAtTime(0.022, st + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0005, st + 0.085);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(st); osc.stop(st + 0.09);
    }
  }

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
    if (this.weaponEchoIn) this.weaponEchoIn.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.weaponVol * 0.72, t, 0.04);
    if (this.radioBus) this.radioBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.radioVol * 0.78, t, 0.04);
    if (this.mechBus) this.mechBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * 1.15, t, 0.04);
    if (this.turboBus) this.turboBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.engineVol * 1.15, t, 0.04);
    if (this._planeNodes && this._planeNodes.planeBus) this._planeNodes.planeBus.gain.setTargetAtTime(this.muted ? 0 : this.volume * this.engineVol * 1.15, t, 0.04);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1.0, val));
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

  // ============================================================================
  // v8.0 BESPOKE FLEET ENGINE PERSONALITIES (24+ Distinct Engines & Chassis!)
  // Includes Dual Exhaust Formants, FM Combustion Grit, Gearbox/Portal Whine,
  // Viscous Cooling Fan Roar, Supercharger/Hybrid Inverter & Exhaust Echo Send!
  // ============================================================================
  _getEngineCharacter(engSpec, vehicleId = "") {
    const id = (engSpec && engSpec.id) || "";
    const vid = vehicleId || "";
    const isDiesel = !!(engSpec && engSpec.fuelType === "diesel");

    // 1. Lamborghini HuracÃƒÂ¡n EVO 5.2L NA V10 (`toro_v10`)
    if (id === "toro_v10") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.25, overtoneMult: 2.502,
        subLvl: 0.96, bodyLvl: 0.72, growlLvl: 0.60, overtoneLvl: 0.38,
        formantBase: 320, formantSpan: 700, formantQ: 2.3, formantDb: 11.5,
        formant2Base: 1280, formant2Span: 1100, formant2Q: 2.4, formant2Db: 7.5,
        filterBase: 260, filterMax: 3450, filterQ: 1.8,
        wobbleWave: "sine", wobbleHz: 8.5, wobbleAmt: 0.16,
        gritAmt: 11.0, gritHighBoost: 18.0, gritHz: 110,
        clatterLvl: 0.018, clatterHz: 2400, gearWhine: 0.024, gearPitch: 1.35, fanLvl: 0.0,
        warmth: 13, airLvl: 0.14, popChance: 0.96, popDeep: true, echoSend: 0.95,
        gainBoost: 1.36, highRpmRoar: 0.72
      };
    }
    // 2. Lamborghini Aventador SVJ 6.5L NA V12 (`toro_v12`)
    if (id === "toro_v12") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 3.008,
        subLvl: 1.04, bodyLvl: 0.78, growlLvl: 0.66, overtoneLvl: 0.42,
        formantBase: 360, formantSpan: 820, formantQ: 2.5, formantDb: 12.5,
        formant2Base: 1520, formant2Span: 1350, formant2Q: 2.7, formant2Db: 8.8,
        filterBase: 280, filterMax: 3850, filterQ: 1.9,
        wobbleWave: "sine", wobbleHz: 5.8, wobbleAmt: 0.10,
        gritAmt: 9.0, gritHighBoost: 22.0, gritHz: 125,
        clatterLvl: 0.020, clatterHz: 2600, gearWhine: 0.032, gearPitch: 1.48, fanLvl: 0.0,
        warmth: 15, airLvl: 0.16, popChance: 1.0, popDeep: true, echoSend: 1.00,
        gainBoost: 1.45, highRpmRoar: 0.86
      };
    }
    // 3. 2026 Toyota GR GT 4.0L Hot-Vee TT V8 Hybrid (`toyota_g40e`)
    if (id === "toyota_g40e" || (engSpec && engSpec.isHybridV8)) {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.253, overtoneMult: 2.505,
        subLvl: 1.02, bodyLvl: 0.74, growlLvl: 0.62, overtoneLvl: 0.36,
        formantBase: 240, formantSpan: 720, formantQ: 2.3, formantDb: 12.0,
        formant2Base: 1080, formant2Span: 950, formant2Q: 2.1, formant2Db: 6.5,
        filterBase: 225, filterMax: 3350, filterQ: 1.9,
        wobbleWave: "sine", wobbleHz: 10.5, wobbleAmt: 0.26,
        gritAmt: 16.0, gritHighBoost: 14.0, gritHz: 95,
        clatterLvl: 0.014, clatterHz: 2200, gearWhine: 0.028, gearPitch: 1.28, fanLvl: 0.0,
        warmth: 15, airLvl: 0.145, popChance: 0.98, popDeep: true, echoSend: 0.88,
        gainBoost: 1.38, highRpmRoar: 0.74, isHybridV8: true
      };
    }
    // 4. 1991 Honda NSX Type-R 3.0L DOHC VTEC V6 (`hokura_c30a`)
    if (id === "hokura_c30a" || (engSpec && engSpec.isVtec)) {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.008,
        subLvl: 0.68, bodyLvl: 0.62, growlLvl: 0.48, overtoneLvl: 0.26,
        formantBase: 360, formantSpan: 760, formantQ: 2.4, formantDb: 10.2,
        formant2Base: 1320, formant2Span: 1180, formant2Q: 2.5, formant2Db: 6.5,
        filterBase: 250, filterMax: 3450, filterQ: 1.8,
        wobbleWave: "sine", wobbleHz: 4.2, wobbleAmt: 0.07,
        gritAmt: 7.5, gritHighBoost: 16.0, gritHz: 115,
        clatterLvl: 0.015, clatterHz: 2500, gearWhine: 0.016, gearPitch: 1.22, fanLvl: 0.0,
        warmth: 10, airLvl: 0.13, popChance: 0.88, popDeep: false, echoSend: 0.82,
        gainBoost: 1.18, highRpmRoar: 0.42, isVtec: true, vtecRpm: 5800
      };
    }
    // 5. Porsche 992 GT3 / Dakar Flat-6 (`porsche_f6_tt`)
    if (id === "porsche_f6_tt") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 3.006,
        subLvl: 0.40, bodyLvl: 0.56, growlLvl: 0.48, overtoneLvl: 0.36,
        formantBase: 640, formantSpan: 860, formantQ: 2.3, formantDb: 9.5,
        formant2Base: 1620, formant2Span: 1100, formant2Q: 2.5, formant2Db: 7.8,
        filterBase: 340, filterMax: 3650, filterQ: 1.9,
        wobbleWave: "triangle", wobbleHz: 13.5, wobbleAmt: 0.22,
        gritAmt: 11.5, gritHighBoost: 15.0, gritHz: 120,
        clatterLvl: 0.022, clatterHz: 2450, gearWhine: 0.022, gearPitch: 1.32, fanLvl: 0.0,
        warmth: 9, airLvl: 0.095, popChance: 0.88, popDeep: false, echoSend: 0.85,
        gainBoost: 1.18, highRpmRoar: 0.48
      };
    }
    // 6. Nissan GT-R R35 NISMO VR38DETT (`nissan_vr38`)
    if (id === "nissan_vr38") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.495, overtoneMult: 2.502,
        subLvl: 0.62, bodyLvl: 0.54, growlLvl: 0.44, overtoneLvl: 0.26,
        formantBase: 420, formantSpan: 680, formantQ: 2.2, formantDb: 9.5,
        formant2Base: 1250, formant2Span: 950, formant2Q: 2.2, formant2Db: 6.8,
        filterBase: 280, filterMax: 3350, filterQ: 1.8,
        wobbleWave: "sine", wobbleHz: 5.5, wobbleAmt: 0.14,
        gritAmt: 14.0, gritHighBoost: 12.0, gritHz: 105,
        clatterLvl: 0.012, clatterHz: 2100, gearWhine: 0.036, gearPitch: 1.42, fanLvl: 0.0,
        warmth: 11, airLvl: 0.105, popChance: 0.94, popDeep: true, echoSend: 0.86,
        gainBoost: 1.24, highRpmRoar: 0.46
      };
    }
    // 7. Subaru Impreza WRX STI EJ257 (`subaru_ej257`)
    if (id === "subaru_ej257" || (engSpec && engSpec.isBoxer)) {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "square", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 0.75, growlMult: 1.008, overtoneMult: 1.50,
        subLvl: 0.72, bodyLvl: 0.52, growlLvl: 0.34, overtoneLvl: 0.24,
        formantBase: 190, formantSpan: 360, formantQ: 2.4, formantDb: 10.5,
        formant2Base: 860, formant2Span: 640, formant2Q: 1.9, formant2Db: 5.0,
        filterBase: 230, filterMax: 2550, filterQ: 1.6,
        wobbleWave: "sine", wobbleHz: 11.5, wobbleAmt: 0.46,
        gritAmt: 18.0, gritHighBoost: 10.0, gritHz: 82,
        clatterLvl: 0.016, clatterHz: 1850, gearWhine: 0.030, gearPitch: 1.25, fanLvl: 0.0,
        warmth: 12, airLvl: 0.085, popChance: 0.86, popDeep: true, echoSend: 0.72,
        gainBoost: 1.16, highRpmRoar: 0.26
      };
    }
    // 8. Mitsubishi Lancer Evo IX 4G63T (`mitsu_4g63t`)
    if (id === "mitsu_4g63t") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 2.005, overtoneMult: 3.00,
        subLvl: 0.44, bodyLvl: 0.56, growlLvl: 0.46, overtoneLvl: 0.25,
        formantBase: 540, formantSpan: 760, formantQ: 2.0, formantDb: 8.8,
        formant2Base: 1380, formant2Span: 860, formant2Q: 2.0, formant2Db: 6.0,
        filterBase: 310, filterMax: 3150, filterQ: 1.6,
        wobbleWave: "sine", wobbleHz: 0, wobbleAmt: 0,
        gritAmt: 15.0, gritHighBoost: 12.0, gritHz: 100,
        clatterLvl: 0.014, clatterHz: 2050, gearWhine: 0.028, gearPitch: 1.26, fanLvl: 0.0,
        warmth: 10, airLvl: 0.11, popChance: 0.94, popDeep: false, echoSend: 0.74,
        gainBoost: 1.16, highRpmRoar: 0.34
      };
    }
    // 9. Toyota 2JZ-GTE Twin-Turbo I6 (`toyota_2jz`)
    if (id === "toyota_2jz") {
      return {
        subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.75, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.995,
        subLvl: 0.48, bodyLvl: 0.58, growlLvl: 0.45, overtoneLvl: 0.30,
        formantBase: 500, formantSpan: 740, formantQ: 2.5, formantDb: 9.2,
        formant2Base: 1450, formant2Span: 1020, formant2Q: 2.4, formant2Db: 6.5,
        filterBase: 290, filterMax: 3450, filterQ: 1.7,
        wobbleWave: "sine", wobbleHz: 0, wobbleAmt: 0,
        gritAmt: 6.5, gritHighBoost: 10.0, gritHz: 115,
        clatterLvl: 0.0, clatterHz: 1900, gearWhine: 0.014, gearPitch: 1.18, fanLvl: 0.0,
        warmth: 9, airLvl: 0.095, popChance: 0.88, popDeep: false, echoSend: 0.80,
        gainBoost: 1.18, highRpmRoar: 0.42
      };
    }
    // 10. Nissan Patrol Y61 Super Safari 4.8L TB48DE (`nissan_tb48` Ã¢â‚¬â€ SPLIT FROM JEEP!)
    if (id === "nissan_tb48") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.992,
        subLvl: 0.68, bodyLvl: 0.56, growlLvl: 0.44, overtoneLvl: 0.28,
        formantBase: 390, formantSpan: 600, formantQ: 2.2, formantDb: 9.2,
        formant2Base: 1180, formant2Span: 860, formant2Q: 2.0, formant2Db: 6.2,
        filterBase: 250, filterMax: 2950, filterQ: 1.6,
        wobbleWave: "sine", wobbleHz: 4.5, wobbleAmt: 0.12,
        gritAmt: 14.5, gritHighBoost: 14.0, gritHz: 94,
        clatterLvl: 0.014, clatterHz: 1850, gearWhine: 0.018, gearPitch: 1.05, fanLvl: 0.072,
        warmth: 11, airLvl: 0.10, popChance: 0.72, popDeep: true, echoSend: 0.82,
        gainBoost: 1.22, highRpmRoar: 0.40
      };
    }
    // 11. Jeep Wrangler Rubicon 3.6L Pentastar V6 (`jeep_36v6` Ã¢â‚¬â€ SPLIT FROM PATROL!)
    if (id === "jeep_36v6") {
      return {
        subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.012,
        subLvl: 0.58, bodyLvl: 0.50, growlLvl: 0.36, overtoneLvl: 0.20,
        formantBase: 330, formantSpan: 510, formantQ: 1.9, formantDb: 8.0,
        formant2Base: 980, formant2Span: 650, formant2Q: 1.7, formant2Db: 4.2,
        filterBase: 225, filterMax: 2350, filterQ: 1.5,
        wobbleWave: "sine", wobbleHz: 5.8, wobbleAmt: 0.15,
        gritAmt: 11.0, gritHighBoost: 8.0, gritHz: 88,
        clatterLvl: 0.012, clatterHz: 1800, gearWhine: 0.022, gearPitch: 0.96, fanLvl: 0.032,
        warmth: 8, airLvl: 0.075, popChance: 0.28, popDeep: true, echoSend: 0.46,
        gainBoost: 1.06, highRpmRoar: 0.14
      };
    }
    // 12. Range Rover L405 4.4L Supercharged AJ-V8 (`rover_ajv8`)
    if (id === "rover_ajv8") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.016, overtoneMult: 1.25,
        subLvl: 0.76, bodyLvl: 0.50, growlLvl: 0.46, overtoneLvl: 0.30,
        formantBase: 205, formantSpan: 390, formantQ: 2.0, formantDb: 9.5,
        formant2Base: 820, formant2Span: 580, formant2Q: 1.8, formant2Db: 4.5,
        filterBase: 220, filterMax: 2250, filterQ: 1.5,
        wobbleWave: "sine", wobbleHz: 7.2, wobbleAmt: 0.30,
        gritAmt: 10.5, gritHighBoost: 9.0, gritHz: 85,
        clatterLvl: 0.0, clatterHz: 1650, gearWhine: 0.010, gearPitch: 1.10, fanLvl: 0.022,
        warmth: 11, airLvl: 0.075, popChance: 0.68, popDeep: true, echoSend: 0.58,
        scWhine: 1.15, gainBoost: 1.15, highRpmRoar: 0.24
      };
    }
    // 13. Land Cruiser 100 Frontier GXR 4.5L V8 (`toyota_1vd` Ã¢â‚¬â€ SPLIT FROM HUMVEE/KAMAZ!)
    if (id === "toyota_1vd") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "triangle",
        subMult: 0.496, bodyMult: 1.00, growlMult: 1.014, overtoneMult: 1.25,
        subLvl: 0.78, bodyLvl: 0.48, growlLvl: 0.38, overtoneLvl: 0.22,
        formantBase: 195, formantSpan: 320, formantQ: 2.1, formantDb: 9.2,
        formant2Base: 760, formant2Span: 480, formant2Q: 1.8, formant2Db: 4.0,
        filterBase: 185, filterMax: 1650, filterQ: 1.5,
        wobbleWave: "sine", wobbleHz: 8.8, wobbleAmt: 0.26,
        gritAmt: 13.5, gritHighBoost: 6.0, gritHz: 78,
        clatterLvl: 0.048, clatterHz: 1680, gearWhine: 0.014, gearPitch: 0.92, fanLvl: 0.055,
        warmth: 11, airLvl: 0.075, popChance: 0.0, popDeep: true, echoSend: 0.50,
        gainBoost: 1.12, highRpmRoar: 0.14
      };
    }
    // 14. Hilux N70 & Fortuner 2.8L 1GD-FTV VNT Turbo-Diesel (`toyota_1gd`)
    if (id === "toyota_1gd") {
      const isHilux = (vid === "hilux");
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, overtoneMult: 1.50,
        subLvl: 0.64, bodyLvl: 0.46, growlLvl: 0.32, overtoneLvl: 0.18,
        formantBase: isHilux ? 225 : 205, formantSpan: 340, formantQ: 2.0, formantDb: isHilux ? 8.8 : 7.8,
        formant2Base: 980, formant2Span: 560, formant2Q: 1.9, formant2Db: isHilux ? 4.8 : 3.2,
        filterBase: 195, filterMax: isHilux ? 1680 : 1480, filterQ: 1.5,
        wobbleWave: "triangle", wobbleHz: 11.8, wobbleAmt: 0.24,
        gritAmt: isHilux ? 14.0 : 10.5, gritHighBoost: 5.0, gritHz: 84,
        clatterLvl: 0.082, clatterHz: 1780, gearWhine: isHilux ? 0.016 : 0.010, gearPitch: 0.95, fanLvl: 0.036,
        warmth: 10, airLvl: 0.072, popChance: 0.0, popDeep: true, echoSend: isHilux ? 0.38 : 0.28,
        gainBoost: 1.06, highRpmRoar: 0.10
      };
    }
    // 15. 1968 UAZ-452 Bukhanka 2.4L Carb OHV I4 (`umz_24` Ã¢â‚¬â€ MAXIMUM VINTAGE GRIT!)
    if (id === "umz_24") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "square", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 0.990, growlMult: 1.975, overtoneMult: 1.495,
        subLvl: 0.64, bodyLvl: 0.50, growlLvl: 0.32, overtoneLvl: 0.22,
        formantBase: 285, formantSpan: 360, formantQ: 2.7, formantDb: 9.8,
        formant2Base: 960, formant2Span: 480, formant2Q: 2.4, formant2Db: 5.8,
        filterBase: 195, filterMax: 1580, filterQ: 1.7,
        wobbleWave: "triangle", wobbleHz: 8.2, wobbleAmt: 0.44,
        gritAmt: 26.0, gritHighBoost: 14.0, gritHz: 68,
        clatterLvl: 0.078, clatterHz: 1520, gearWhine: 0.044, gearPitch: 0.88, fanLvl: 0.040,
        warmth: 12, airLvl: 0.078, popChance: 0.34, popDeep: true, echoSend: 0.42,
        gainBoost: 1.08, highRpmRoar: 0.12
      };
    }
    // 16. Dacia Sandero 0.9L TCe 3-Cylinder (`renault_09t`)
    if (id === "renault_09t") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "sawtooth",
        subMult: 0.75, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.25,
        subLvl: 0.42, bodyLvl: 0.52, growlLvl: 0.36, overtoneLvl: 0.24,
        formantBase: 480, formantSpan: 600, formantQ: 2.2, formantDb: 8.0,
        formant2Base: 1240, formant2Span: 620, formant2Q: 1.8, formant2Db: 3.5,
        filterBase: 270, filterMax: 2150, filterQ: 1.6,
        wobbleWave: "triangle", wobbleHz: 16.8, wobbleAmt: 0.38,
        gritAmt: 11.0, gritHighBoost: 6.0, gritHz: 96,
        clatterLvl: 0.028, clatterHz: 2150, gearWhine: 0.012, gearPitch: 1.08, fanLvl: 0.0,
        warmth: 6, airLvl: 0.055, popChance: 0.0, popDeep: false, echoSend: 0.18,
        gainBoost: 0.96, highRpmRoar: 0.06
      };
    }
    // 17. Suzuki Jimny JB74 1.5L K15B (`suzuki_k15b`)
    if (id === "suzuki_k15b") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, overtoneMult: 3.01,
        subLvl: 0.36, bodyLvl: 0.52, growlLvl: 0.38, overtoneLvl: 0.26,
        formantBase: 610, formantSpan: 720, formantQ: 1.9, formantDb: 7.8,
        formant2Base: 1480, formant2Span: 760, formant2Q: 1.9, formant2Db: 4.2,
        filterBase: 300, filterMax: 2550, filterQ: 1.5,
        wobbleWave: "sine", wobbleHz: 0, wobbleAmt: 0,
        gritAmt: 8.5, gritHighBoost: 9.0, gritHz: 108,
        clatterLvl: 0.020, clatterHz: 2250, gearWhine: 0.020, gearPitch: 1.12, fanLvl: 0.014,
        warmth: 6, airLvl: 0.072, popChance: 0.0, popDeep: false, echoSend: 0.24,
        gainBoost: 0.98, highRpmRoar: 0.12
      };
    }
    // 18. Toyota Mega Cruiser BXD20 4.1L 15B-FTE (`toyota_15b` Ã¢â‚¬â€ LOUD PORTAL-HUB WHINE!)
    if (id === "toyota_15b") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.97, overtoneMult: 1.49,
        subLvl: 0.74, bodyLvl: 0.48, growlLvl: 0.34, overtoneLvl: 0.20,
        formantBase: 185, formantSpan: 280, formantQ: 2.2, formantDb: 9.2,
        formant2Base: 880, formant2Span: 500, formant2Q: 2.0, formant2Db: 4.5,
        filterBase: 165, filterMax: 1320, filterQ: 1.6,
        wobbleWave: "triangle", wobbleHz: 10.6, wobbleAmt: 0.34,
        gritAmt: 20.0, gritHighBoost: 6.0, gritHz: 72,
        clatterLvl: 0.105, clatterHz: 1540, gearWhine: 0.056, gearPitch: 0.92, fanLvl: 0.058,
        warmth: 12, airLvl: 0.085, popChance: 0.0, popDeep: true, echoSend: 0.50,
        gainBoost: 1.12, highRpmRoar: 0.12
      };
    }
    // 19. Toyota Coaster B50 4.2L 1HZ / 1HD-T Bus Diesel (`toyota_1hz_bus`, `toyota_1hz`)
    if (id === "toyota_1hz_bus" || id === "toyota_1hz") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.25,
        subLvl: 0.68, bodyLvl: 0.46, growlLvl: 0.32, overtoneLvl: 0.18,
        formantBase: 235, formantSpan: 320, formantQ: 2.0, formantDb: 8.5,
        formant2Base: 860, formant2Span: 440, formant2Q: 1.7, formant2Db: 3.5,
        filterBase: 180, filterMax: 1350, filterQ: 1.5,
        wobbleWave: "sine", wobbleHz: 6.5, wobbleAmt: 0.18,
        gritAmt: 14.0, gritHighBoost: 5.0, gritHz: 76,
        clatterLvl: 0.085, clatterHz: 1640, gearWhine: 0.022, gearPitch: 0.86, fanLvl: 0.068,
        warmth: 10, airLvl: 0.072, popChance: 0.0, popDeep: true, echoSend: 0.34,
        gainBoost: 1.08, highRpmRoar: 0.08
      };
    }
    // 20. Mitsubishi Delica 2.5L 4D56T IDI Turbo-Diesel (`mitsu_4d56`)
    if (id === "mitsu_4d56") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, overtoneMult: 1.50,
        subLvl: 0.62, bodyLvl: 0.46, growlLvl: 0.32, overtoneLvl: 0.18,
        formantBase: 220, formantSpan: 310, formantQ: 2.1, formantDb: 8.5,
        formant2Base: 1040, formant2Span: 520, formant2Q: 2.0, formant2Db: 4.6,
        filterBase: 190, filterMax: 1480, filterQ: 1.5,
        wobbleWave: "triangle", wobbleHz: 12.2, wobbleAmt: 0.30,
        gritAmt: 18.0, gritHighBoost: 7.0, gritHz: 82,
        clatterLvl: 0.105, clatterHz: 1840, gearWhine: 0.020, gearPitch: 0.94, fanLvl: 0.038,
        warmth: 10, airLvl: 0.078, popChance: 0.0, popDeep: true, echoSend: 0.34,
        gainBoost: 1.04, highRpmRoar: 0.08
      };
    }
    // 21. Heavy Military V8 Diesels (Humvee 6.5L Detroit, KamAZ-740, BTR-80 7403)
    if (id === "detroit_65v8" || id === "kamaz_740" || id === "kamaz_7403") {
      const isHeavy = (id === "kamaz_740" || id === "kamaz_7403");
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "square",
        subMult: 0.495, bodyMult: 1.00, growlMult: 1.018, overtoneMult: 1.25,
        subLvl: 0.82, bodyLvl: 0.48, growlLvl: 0.38, overtoneLvl: 0.22,
        formantBase: isHeavy ? 148 : 180, formantSpan: 260, formantQ: 2.2, formantDb: 9.8,
        formant2Base: 720, formant2Span: 420, formant2Q: 1.9, formant2Db: 4.5,
        filterBase: isHeavy ? 140 : 170, filterMax: isHeavy ? 1020 : 1240, filterQ: 1.6,
        wobbleWave: "triangle", wobbleHz: isHeavy ? 9.5 : 11.2, wobbleAmt: 0.38,
        gritAmt: isHeavy ? 22.0 : 19.0, gritHighBoost: 6.0, gritHz: 68,
        clatterLvl: isHeavy ? 0.12 : 0.10, clatterHz: isHeavy ? 1380 : 1580,
        gearWhine: isHeavy ? 0.038 : 0.024, gearPitch: 0.82, fanLvl: isHeavy ? 0.080 : 0.052,
        warmth: 13, airLvl: 0.085, popChance: 0.0, popDeep: true, echoSend: isHeavy ? 0.62 : 0.54,
        gainBoost: 1.18, highRpmRoar: 0.16
      };
    }
    // 22. Giant 38.8L Soviet Tank V12 Diesels (MAZ-537 D12A & T-72B V-84MS) + Cat C13
    if (id === "d12a_v12" || id === "v84ms_v12" || id === "cat_c13_711") {
      const isV84 = (id === "v84ms_v12");
      return {
        subWave: "sawtooth", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.01,
        subLvl: 0.88, bodyLvl: 0.56, growlLvl: 0.40, overtoneLvl: 0.24,
        formantBase: 140, formantSpan: 280, formantQ: 2.3, formantDb: 10.5,
        formant2Base: 680, formant2Span: 450, formant2Q: 2.0, formant2Db: 5.0,
        filterBase: 135, filterMax: 1120, filterQ: 1.8,
        wobbleWave: "sine", wobbleHz: 7.5, wobbleAmt: 0.28,
        gritAmt: 22.0, gritHighBoost: 8.0, gritHz: 64,
        clatterLvl: 0.125, clatterHz: 1280, gearWhine: 0.042, gearPitch: 0.78, fanLvl: 0.085,
        warmth: 14, airLvl: 0.105, popChance: 0.0, popDeep: true, echoSend: 0.72,
        scWhine: isV84 ? 0.95 : 0.0, gainBoost: 1.26, highRpmRoar: 0.22
      };
    }
    // 23. Agricultural Tractor & Remaining Utility Diesels (`deutz_71`, `pindad_215_td`, etc.)
    if (isDiesel) {
      const isTractor = (id === "deutz_71");
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "triangle", overtoneWave: "square",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.98, overtoneMult: 1.49,
        subLvl: 0.70, bodyLvl: 0.46, growlLvl: 0.32, overtoneLvl: 0.18,
        formantBase: isTractor ? 160 : 210, formantSpan: 280, formantQ: 2.1, formantDb: 8.8,
        formant2Base: 820, formant2Span: 420, formant2Q: 1.8, formant2Db: 4.0,
        filterBase: isTractor ? 145 : 185, filterMax: isTractor ? 980 : 1280, filterQ: 1.5,
        wobbleWave: "triangle", wobbleHz: isTractor ? 9.2 : 11.5, wobbleAmt: isTractor ? 0.42 : 0.28,
        gritAmt: isTractor ? 24.0 : 16.0, gritHighBoost: 5.0, gritHz: 70,
        clatterLvl: isTractor ? 0.13 : 0.092, clatterHz: isTractor ? 1400 : 1680,
        gearWhine: isTractor ? 0.032 : 0.022, gearPitch: 0.85, fanLvl: 0.048,
        warmth: 11, airLvl: 0.070, popChance: 0.0, popDeep: true, echoSend: 0.44,
        gainBoost: 1.08, highRpmRoar: 0.10
      };
    }
    const sp = (engSpec && engSpec.soundProfile) || {};
    return {
      subWave: sp.subWave || "sine", bodyWave: sp.bodyWave || "triangle", growlWave: sp.growlWave || "sawtooth", overtoneWave: "triangle",
      subMult: sp.subMult || 0.5, bodyMult: sp.bodyMult || 1.0, growlMult: sp.growlMult || 1.5, overtoneMult: 2.0,
      subLvl: sp.subLvl || 0.54, bodyLvl: sp.bodyLvl || 0.44, growlLvl: sp.growlLvl || 0.30, overtoneLvl: 0.18,
      formantBase: 360, formantSpan: 480, formantQ: 1.8, formantDb: 7.0,
      formant2Base: 1100, formant2Span: 600, formant2Q: 1.6, formant2Db: 3.0,
      filterBase: sp.filterBase || 200, filterMax: Math.max(1500, (sp.filterMax || 950) * 1.6), filterQ: 1.4,
      wobbleWave: "sine", wobbleHz: sp.wobbleHz || 0, wobbleAmt: (sp.wobbleAmt || 0) * 1.5,
      gritAmt: 8.0, gritHighBoost: 6.0, gritHz: 92,
      clatterLvl: 0.0, clatterHz: 1600, gearWhine: 0.012, gearPitch: 1.0, fanLvl: 0.0,
      warmth: sp.warmth || 7, airLvl: sp.airLvl || 0.06, popChance: 0.0, popDeep: false, echoSend: 0.30,
      gainBoost: 1.0, highRpmRoar: 0.10
    };
  }

  // v8.0 UPGRADED EXHAUST OVERRUN CRACKLE / BURBLE (Punchy Sub-Thump + Sharp Crackle -> Routed into Echo Bus!)
  playExhaustPop(intensity = 0.7, isDeep = false) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const count = 1 + Math.floor(Math.random() * 3);
    const outBus = this.engineBus || this.master;
    for (let i = 0; i < count; i++) {
      const dtOff = i * (0.055 + Math.random() * 0.072);
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime((isDeep ? 280 : 620) + Math.random() * 480, t + dtOff);
      bp.Q.value = 1.5;
      const g = this.ctx.createGain();
      const v = Math.min(0.32, (0.12 + Math.random() * 0.14) * intensity);
      g.gain.setValueAtTime(0.0001, t + dtOff);
      g.gain.linearRampToValueAtTime(v, t + dtOff + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dtOff + 0.088);
      src.connect(bp); bp.connect(g); g.connect(outBus);
      if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend);
      src.start(t + dtOff, Math.random() * 1.2, 0.11);

      const th = this.ctx.createOscillator();
      th.type = "sine";
      th.frequency.setValueAtTime((isDeep ? 115 : 165) + Math.random() * 35, t + dtOff);
      th.frequency.exponentialRampToValueAtTime(isDeep ? 42 : 68, t + dtOff + 0.075);
      const tg = this.ctx.createGain();
      tg.gain.setValueAtTime(0.0001, t + dtOff);
      tg.gain.linearRampToValueAtTime(v * (isDeep ? 0.85 : 0.55), t + dtOff + 0.005);
      tg.gain.exponentialRampToValueAtTime(0.0008, t + dtOff + 0.085);
      th.connect(tg); tg.connect(outBus);
      if (this.exhaustEchoSend) tg.connect(this.exhaustEchoSend);
      th.start(t + dtOff); th.stop(t + dtOff + 0.095);
    }
  }

  _initEngineWaves() {
    this._engWaves = {};
    if (!this.ctx || typeof this.ctx.createPeriodicWave !== "function") return;
    const build = (harmonics, phaseSkew = 0) => {
      const len = harmonics.length + 1;
      const real = new Float32Array(len);
      const imag = new Float32Array(len);
      for (let i = 0; i < harmonics.length; i++) {
        const amp = harmonics[i];
        const ph = phaseSkew * (i + 1);
        imag[i + 1] = amp * Math.cos(ph);
        real[i + 1] = amp * Math.sin(ph);
      }
      return this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    };
    // Bespoke harmonic spectra (replaces uniform sawtooth/square buzz with authentic firing-order overtones)
    this._engWaves.v8_crossplane = build([1.00, 0.72, 0.44, 0.56, 0.34, 0.20, 0.16, 0.11, 0.07, 0.04], 0.18);
    this._engWaves.v10_exotic    = build([0.88, 0.54, 0.76, 0.38, 0.62, 0.28, 0.40, 0.22, 0.16, 0.12, 0.08], 0.08);
    this._engWaves.i6_v12_howl   = build([1.00, 0.48, 0.78, 0.26, 0.42, 0.54, 0.20, 0.18, 0.24, 0.10, 0.08], 0.05);
    this._engWaves.flat6_gt3     = build([0.82, 0.52, 0.74, 0.40, 0.50, 0.46, 0.34, 0.22, 0.16, 0.11], 0.12);
    this._engWaves.boxer_uel     = build([1.00, 0.86, 0.42, 0.48, 0.22, 0.24, 0.12, 0.09, 0.05], 0.42);
    this._engWaves.i4_sport      = build([1.00, 0.68, 0.46, 0.34, 0.22, 0.15, 0.10, 0.07, 0.04], 0.10);
    this._engWaves.diesel_knock  = build([1.00, 0.58, 0.30, 0.28, 0.42, 0.46, 0.36, 0.26, 0.16, 0.09], 0.24);
  }

  _resolveEngineWaveKey(engSpec, ch) {
    const id = (engSpec && engSpec.id) || "";
    if (id === "toro_v10") return "v10_exotic";
    if (id === "toro_v12" || id === "toyota_2jz" || id === "nissan_tb48" || id === "hokura_c30a" || id === "nissan_vr38" || id === "d12a_v12" || id === "v84ms_v12" || id === "cat_c13_711") return "i6_v12_howl";
    if (id === "porsche_f6_tt") return "flat6_gt3";
    if (id === "subaru_ej257" || (engSpec && engSpec.isBoxer)) return "boxer_uel";
    if (id === "rover_ajv8" || id === "toyota_1vd" || id === "toyota_g40e" || (engSpec && engSpec.isHybridV8) || id === "detroit_65v8" || id === "kamaz_740" || id === "kamaz_7403") return "v8_crossplane";
    if (engSpec && engSpec.fuelType === "diesel") return "diesel_knock";
    return "i4_sport";
  }

  _applyEngineVoice(engSpec, vehicleId = "") {
    if (!engSpec || !this.started) return;
    const voiceKey = engSpec.id + "|" + (vehicleId || "");
    if (this.lastEngId === voiceKey) return;
    this.lastEngId = voiceKey;
    const ch = this._getEngineCharacter(engSpec, vehicleId);
    this._curEngChar = ch;
    this.subOsc.type = ch.subWave;
    const waveKey = this._resolveEngineWaveKey(engSpec, ch);
    const customWave = this._engWaves && this._engWaves[waveKey];
    if (customWave && typeof this.bodyOsc.setPeriodicWave === "function") {
      this.bodyOsc.setPeriodicWave(customWave);
      this.growlOsc.setPeriodicWave(customWave);
      if (this.bankOsc) this.bankOsc.setPeriodicWave(customWave);
    } else {
      this.bodyOsc.type = ch.bodyWave;
      this.growlOsc.type = ch.growlWave;
      if (this.bankOsc) this.bankOsc.type = ch.bodyWave;
    }
    if (this.overtoneOsc) this.overtoneOsc.type = ch.overtoneWave;
    if (this.wobbleOsc) this.wobbleOsc.type = ch.wobbleWave || "sine";
    this.subGain.gain.value = ch.subLvl;
    this.bodyGain.gain.value = ch.bodyLvl;
    this.growlGain.gain.value = ch.growlLvl;
    if (this.overtoneGain) this.overtoneGain.gain.value = ch.overtoneLvl;
    const asymAmt = (ch.popDeep || (engSpec && engSpec.fuelType === "diesel") || ch.warmth >= 11) ? 0.34 : 0.24;
    this.engShaper.curve = this._makeAsymmetricSaturation(ch.warmth, asymAmt);
    this.engFilter.Q.value = ch.filterQ || 1.5;
    if (this.engFormant) {
      this.engFormant.Q.value = ch.formantQ || 2.0;
      this.engFormant.gain.value = ch.formantDb || 8.0;
    }
    if (this.engFormant2) {
      this.engFormant2.Q.value = ch.formant2Q || 2.0;
      this.engFormant2.gain.value = ch.formant2Db || 4.0;
    }
    if (this.throatEQ) {
      const deepEngine = !!(ch.popDeep || (engSpec && engSpec.fuelType === "diesel") || (ch.formantBase && ch.formantBase < 260));
      this.throatEQ.frequency.value = deepEngine ? 128 : 178;
      this.throatEQ.Q.value = deepEngine ? 1.45 : 1.35;
    }
    if (this.clatterBP) this.clatterBP.frequency.value = ch.clatterHz || 1600;
    if (this.gritBP) this.gritBP.frequency.value = ch.gritHz || 90;
  }

  updateEngine(rpm, throttle, boostPsi, engSpec, running, onFoot, weather, hasTwinTurboUpgrade = false, isTracked = false, speedKmh = 0, dt = 0.016, envOpts = null) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const distToCar = (envOpts && typeof envOpts.distToCar === "number") ? envOpts.distToCar : (onFoot ? 10 : 0);
    const volScale = onFoot
      ? Math.max(0.0, Math.min(0.88, Math.pow(Math.max(0, 1.0 - distToCar / 52.0), 1.45) * 0.85))
      : 1.0;
    const vehicleId = (envOpts && envOpts.vehicleId) ? envOpts.vehicleId : "";
    const inCockpit = !!(envOpts && envOpts.inCockpitCam && !onFoot);
    const envEcho = (envOpts && typeof envOpts.envEcho === "number") ? Math.max(0, Math.min(1, envOpts.envEcho)) : 0.16;
    const atLimiter = !!(envOpts && envOpts.atLimiter);
    const isMisfire = !!(envOpts && envOpts.misfire);

    if (this.flutterCooldown > 0) this.flutterCooldown = Math.max(0, this.flutterCooldown - dt);
    if (this.exhaustPopCd > 0) this.exhaustPopCd = Math.max(0, this.exhaustPopCd - dt);
    if (this.overrunBurbleCd > 0) this.overrunBurbleCd = Math.max(0, this.overrunBurbleCd - dt);
    if (this.suspThumpCd > 0) this.suspThumpCd = Math.max(0, this.suspThumpCd - dt);

    if (this.engineLP && this.cabinRes) {
      this.inCockpitAudio = inCockpit;
      this.engineLP.frequency.setTargetAtTime(inCockpit ? 920 : 5800, t, 0.08);
      this.cabinRes.gain.setTargetAtTime(inCockpit ? 6.5 : 0.0, t, 0.08);
      if (this.masterLP && !this.isUnderwater) {
        this.masterLP.frequency.setTargetAtTime(inCockpit ? 760 : 3200, t, 0.09);
      }
      if (this.mechLP) {
        this.mechLP.frequency.setTargetAtTime(inCockpit ? 1850 : 7200, t, 0.08);
      }
      if (this.weaponLP) {
        this.weaponLP.frequency.setTargetAtTime(inCockpit ? 1550 : 13500, t, 0.08);
      }
      if (this.weaponDryLP) {
        this.weaponDryLP.frequency.setTargetAtTime(inCockpit ? 2400 : 13500, t, 0.08);
      }
    }

    if (running && engSpec) {
      this._applyEngineVoice(engSpec, vehicleId);
      const ch = this._curEngChar || this._getEngineCharacter(engSpec, vehicleId);

      // Organic cycle-to-cycle combustion variability (breaks static electronic oscillator rigidity!)
      this.combDriftPhase += dt * (4.8 + throttle * 6.5);
      const rpmNorm = Math.min(1.08, Math.max(0, (rpm - engSpec.idleRpm) / Math.max(1500, engSpec.redlineRpm - engSpec.idleRpm)));
      const idleLope = (1.0 - Math.min(1.0, rpmNorm * 1.6));
      const gritFactor = Math.min(1.8, (ch.gritAmt || 10) / 12.0);
      const pitchJitter = 1.0 + (
        Math.sin(this.combDriftPhase * 1.7) * 0.0045
        + Math.sin(this.combDriftPhase * 4.3) * 0.0032
        + Math.cos(this.combDriftPhase * 9.1) * 0.0018
      ) * gritFactor * (0.45 + idleLope * 0.95);
      const pressureWander = 1.0 + (
        Math.sin(this.combDriftPhase * 2.3) * 0.045
        + Math.cos(this.combDriftPhase * 5.9) * 0.030
      ) * (0.4 + idleLope * 0.8);

      const baseHz = Math.max(22, Math.min(340, (rpm / 60) * 1.24 * (engSpec.basePitch || 0.85))) * pitchJitter;
      const vtecKick = (ch.isVtec && rpm >= ((ch.vtecRpm || 5800) - 150))
        ? Math.max(0, Math.min(1, (rpm - ((ch.vtecRpm || 5800) - 150)) / 320))
        : 0;

      // Torque load: flooring the throttle at low/mid RPM creates maximum throaty exhaust lug & bark!
      const torqueLoad = throttle * (0.52 + 0.48 * Math.max(0, 1.0 - rpmNorm * 0.55));
      const isOverrun = (throttle < 0.08 && rpmNorm > 0.20 && speedKmh > 10);

      this.subOsc.frequency.setTargetAtTime(baseHz * ch.subMult, t, 0.022);
      this.bodyOsc.frequency.setTargetAtTime(baseHz * ch.bodyMult, t, 0.022);
      this.growlOsc.frequency.setTargetAtTime(baseHz * ch.growlMult, t, 0.022);
      if (this.bankOsc && this.bankGain) {
        // Slightly detuned second cylinder bank creates warm multi-cylinder beating & acoustic depth!
        const bankDetune = 1.0075 + Math.sin(this.combDriftPhase * 1.3) * 0.0035;
        this.bankOsc.frequency.setTargetAtTime(baseHz * ch.bodyMult * bankDetune, t, 0.026);
        this.bankGain.gain.setTargetAtTime(ch.bodyLvl * (0.42 + torqueLoad * 0.34), t, 0.04);
      }
      // Dynamic load-reactive harmonic balance (punchier sub + growl when flooring gas, warmer & less buzzy at cruise)
      this.subGain.gain.setTargetAtTime(ch.subLvl * (0.86 + torqueLoad * 0.54) * pressureWander, t, 0.035);
      this.bodyGain.gain.setTargetAtTime(ch.bodyLvl * (0.72 + throttle * 0.42 + (isOverrun ? 0.14 : 0)) * pressureWander, t, 0.035);
      this.growlGain.gain.setTargetAtTime(ch.growlLvl * (0.52 + throttle * 0.64 + rpmNorm * 0.24), t, 0.035);
      if (this.overtoneOsc) {
        this.overtoneOsc.frequency.setTargetAtTime(baseHz * (ch.overtoneMult + vtecKick * 0.49), t, 0.024);
        this.overtoneGain.gain.setTargetAtTime(ch.overtoneLvl * (0.34 + rpmNorm * 0.68 + throttle * 0.55 + vtecKick * 1.15), t, 0.035);
      }

      // Throttle-driven pre-shaper saturation drive (smooth at cruise, raw harmonic bark under WOT load!)
      const preDrive = 0.50 + torqueLoad * 1.38 + rpmNorm * 0.24 + (isOverrun ? 0.22 : 0);
      if (this.engDrive) {
        this.engDrive.gain.setTargetAtTime(preDrive, t, 0.032);
      }
      const driveGainComp = 1.0 / (0.76 + preDrive * 0.24);

      // Tuned Steel Exhaust-Pipe Acoustic Tube Comb Resonator + 45ms Exhaust Cabinet IR!
      if (this.pipeDelay && this.pipeFb && this.pipeLP && this.pipeWet) {
        const deepPipe = !!(ch.popDeep || (engSpec && engSpec.fuelType === "diesel") || (ch.formantBase && ch.formantBase < 260));
        const baseDelay = deepPipe ? 0.0092 : 0.0058;
        const pipeT = Math.max(0.0038, baseDelay - rpmNorm * 0.0020 + Math.sin(this.combDriftPhase * 0.9) * 0.00025);
        this.pipeDelay.delayTime.setTargetAtTime(pipeT, t, 0.05);
        this.pipeFb.gain.setTargetAtTime(0.34 + throttle * 0.13 + (isOverrun ? 0.11 : 0), t, 0.05);
        this.pipeLP.frequency.setTargetAtTime(deepPipe ? (880 + rpmNorm * 720) : (1250 + rpmNorm * 1150), t, 0.05);
        const pipeScale = this.exhaustCabWet ? 0.68 : 1.0;
        this.pipeWet.gain.setTargetAtTime((0.36 + torqueLoad * 0.24 + (isOverrun ? 0.18 : 0)) * pipeScale * (inCockpit ? 0.72 : 1.0), t, 0.05);
      }
      if (this.exhaustCabWet) {
        const cabWet = (0.36 + torqueLoad * 0.16 + (isOverrun ? 0.14 : 0)) * (inCockpit ? 0.76 : 1.0);
        this.exhaustCabWet.gain.setTargetAtTime(cabWet, t, 0.05);
      }

      if (this.throatEQ) {
        const throatDb = 2.0 + torqueLoad * 7.8 + (isOverrun ? 3.2 : 0.0) + (inCockpit ? 1.8 : 0.0);
        this.throatEQ.gain.setTargetAtTime(Math.min(12.5, throatDb), t, 0.045);
      }

      if (this.gritDepth) {
        const gAmt = ((ch.gritAmt || 8.0) * (0.58 + throttle * 0.85) + (ch.gritHighBoost || 6.0) * Math.pow(rpmNorm, 1.45)) * (0.68 + 0.32 * (baseHz / 110));
        this.gritDepth.gain.setTargetAtTime(Math.min(52, gAmt), t, 0.04);
      }

      // Firing-order pulsed turbulent exhaust gas rasp (organic throatiness & tailpipe spit!)
      if (this.exhaustRaspGain && this.exhaustRaspBP && this.exhaustRaspLfo) {
        const fireHz = Math.max(16, Math.min(165, baseHz * (0.72 + 0.28 * (ch.bodyMult || 1.0))));
        this.exhaustRaspLfo.frequency.setTargetAtTime(fireHz, t, 0.035);
        this.exhaustRaspBP.frequency.setTargetAtTime(Math.min(1950, 230 + rpmNorm * 820 + throttle * 440 + vtecKick * 280), t, 0.045);
        this.exhaustRaspBP.Q.setTargetAtTime(isOverrun ? 2.2 : (1.15 + (1 - throttle) * 0.45), t, 0.05);
        const raspBase = (ch.popDeep ? 0.145 : 0.115) * (ch.gainBoost || 1.0);
        const raspLvl = raspBase * (0.18 + torqueLoad * 0.92 + rpmNorm * 0.38 + (isOverrun ? 0.24 : 0)) * (inCockpit ? 0.62 : 1.0) * volScale;
        this.exhaustRaspGain.gain.setTargetAtTime(Math.min(0.28, raspLvl), t, 0.04);
      }

      const fBase = ch.filterBase;
      const fMax = ch.filterMax;
      // Expressive load-reactive cutoff: flooring gas rips the exhaust open; off-throttle closes into a hollow decel rumble
      const cutFreq = fBase
        + Math.pow(rpmNorm, 1.08) * (fMax - fBase) * 0.62
        + throttle * (fMax - fBase) * 0.46
        - (isOverrun ? (fMax - fBase) * 0.14 : 0)
        + vtecKick * 720;
      this.engFilter.frequency.setTargetAtTime(Math.max(120, Math.min(4600, cutFreq)), t, 0.035);
      if (this.engFormant) {
        const fmHz = ch.formantBase + rpmNorm * ch.formantSpan + throttle * 150 + vtecKick * 320;
        this.engFormant.frequency.setTargetAtTime(Math.min(2600, fmHz), t, 0.04);
        this.engFormant.Q.setTargetAtTime((ch.formantQ || 2.0) + (isOverrun ? 0.95 : 0.0), t, 0.06);
      }
      if (this.engFormant2) {
        const fm2Hz = (ch.formant2Base || 1100) + rpmNorm * (ch.formant2Span || 700) + throttle * 185 + vtecKick * 420;
        this.engFormant2.frequency.setTargetAtTime(Math.min(3600, fm2Hz), t, 0.04);
      }

      // Crisp ECU rev-limiter fuel-cut stutter ("BAP-BAP-BAP!") + worn-plug misfire stumble
      const limiterNow = atLimiter || (rpmNorm >= 0.978 && throttle > 0.45);
      let limiterMult = 1.0;
      if (limiterNow) {
        this.limiterPhase += dt * 19.5;
        const cutWindow = (this.limiterPhase % 1.0) < 0.34;
        limiterMult = cutWindow ? 0.24 : 1.14;
        if (cutWindow && this.exhaustPopCd <= 0 && !onFoot && (ch.popChance || 0) > 0.2) {
          this.playExhaustPop(0.85, !!ch.popDeep);
          this.exhaustPopCd = 0.14;
        }
      } else {
        this.limiterPhase = 0;
      }
      const misfireMult = isMisfire ? 0.38 : 1.0;

      const highRoarBoost = (ch.highRpmRoar || 0) * Math.pow(Math.max(0, rpmNorm - 0.22) / 0.78, 1.32) * (0.45 + 0.55 * throttle) + vtecKick * 0.36;
      const gainBoost = (ch.gainBoost || 1.0) + highRoarBoost;
      const cockpitEngDamp = inCockpit ? 0.56 : 1.0;
      this.engGain.gain.setTargetAtTime((0.17 + throttle * 0.17 + rpmNorm * 0.09) * gainBoost * driveGainComp * volScale * cockpitEngDamp * limiterMult * misfireMult, t, limiterNow ? 0.008 : 0.035);

      if (this.exhaustEchoSend && this.echoDelayL && this.echoDelayR && this.echoFbL && this.echoFbR) {
        const engEcho = (ch.echoSend !== undefined) ? ch.echoSend : 0.40;
        const revPresence = 0.45 + throttle * 0.48 + rpmNorm * 0.36;
        const cockpitDamp = inCockpit ? 0.52 : 1.0;
        const sendLvl = Math.min(0.62, engEcho * (0.14 + envEcho * 0.56) * revPresence * cockpitDamp * volScale);
        this.exhaustEchoSend.gain.setTargetAtTime(sendLvl, t, 0.09);

        const isTunnel = envEcho >= 0.65;
        const isCity   = envEcho >= 0.28 && envEcho < 0.65;
        const dL = isTunnel ? 0.072 : (isCity ? 0.050 : 0.096);
        const dR = isTunnel ? 0.136 : (isCity ? 0.094 : 0.168);
        const fb = Math.min(0.42, isTunnel ? 0.40 : (isCity ? 0.30 : 0.21));
        this.echoDelayL.delayTime.setTargetAtTime(dL, t, 0.18);
        this.echoDelayR.delayTime.setTargetAtTime(dR, t, 0.18);
        this.echoFbL.gain.setTargetAtTime(fb, t, 0.12);
        this.echoFbR.gain.setTargetAtTime(fb, t, 0.12);
        if (this.echoLP) this.echoLP.frequency.setTargetAtTime(isTunnel ? 2350 : (isCity ? 1850 : 1450), t, 0.12);
      }

      if (ch.wobbleHz > 0 && ch.wobbleAmt > 0) {
        // Lock firing-order lope directly to crankshaft RPM (eliminates artificial tremolo!)
        const crankHz = Math.max(8, rpm / 60);
        const lopeOrder = (engSpec.id === "subaru_ej257" || engSpec.isBoxer)
          ? 1.0
          : (engSpec.id === "renault_09t" ? 0.75 : 0.5);
        this.wobbleOsc.frequency.setTargetAtTime(Math.min(95, crankHz * lopeOrder), t, 0.035);
        // Taper individual pulse separation smoothly as RPM climbs into a continuous roar
        const lopeTaper = Math.max(0.18, 1.0 - rpmNorm * 0.72) * (1.0 + idleLope * 0.22);
        this.wobbleDepth.gain.setTargetAtTime(Math.min(0.55, ch.wobbleAmt * lopeTaper), t, 0.045);
      } else {
        this.wobbleDepth.gain.setTargetAtTime(0.0, t, 0.07);
      }

      if (this.clatterGain) {
        if (ch.clatterLvl > 0) {
          this.clatterLfo.frequency.setTargetAtTime(14 + rpmNorm * 46, t, 0.05);
          const clVol = ch.clatterLvl * (0.88 - rpmNorm * 0.30 + throttle * 0.34) * volScale;
          this.clatterGain.gain.setTargetAtTime(Math.max(0, clVol), t, 0.05);
        } else {
          this.clatterGain.gain.setTargetAtTime(0.0, t, 0.08);
        }
      }

      if (this.gearWhineGain && this.gearWhineOsc && this.gearWhineBP) {
        const gwAmt = ch.gearWhine || 0;
        if (gwAmt > 0) {
          const spdFactor = Math.min(1.0, Math.abs(speedKmh) / 110);
          const revDrive = Math.max(spdFactor, rpmNorm * 0.55);
          const gwHz = (240 + revDrive * 920) * (ch.gearPitch || 1.0);
          this.gearWhineOsc.frequency.setTargetAtTime(gwHz, t, 0.045);
          this.gearWhineBP.frequency.setTargetAtTime(gwHz * 1.25, t, 0.05);
          const cabBoost = inCockpit ? 1.55 : 1.0;
          this.gearWhineGain.gain.setTargetAtTime(gwAmt * (0.20 + revDrive * 0.85) * (0.55 + throttle * 0.45) * cabBoost * volScale, t, 0.05);
        } else {
          this.gearWhineGain.gain.setTargetAtTime(0.0, t, 0.08);
        }
      }

      if (this.fanGain && this.fanBP) {
        const fAmt = ch.fanLvl || 0;
        if (fAmt > 0) {
          this.fanBP.frequency.setTargetAtTime(340 + rpmNorm * 580 + throttle * 160, t, 0.06);
          this.fanGain.gain.setTargetAtTime(fAmt * (0.30 + rpmNorm * 0.78 + throttle * 0.35) * volScale, t, 0.06);
        } else {
          this.fanGain.gain.setTargetAtTime(0.0, t, 0.08);
        }
      }

      const airFreq = 300 + rpmNorm * 920 + throttle * 380;
      this.intakeFilter.frequency.setTargetAtTime(airFreq, t, 0.045);
      this.intakeGain.gain.setTargetAtTime(ch.airLvl * (0.24 + throttle * 1.08) * (0.38 + rpmNorm * 0.65) * volScale, t, 0.045);

      const isTT = !!(engSpec.isTwinTurbo || hasTwinTurboUpgrade);
      if (ch.isHybridV8 && this.superchargerOsc && this.superchargerGain) {
        const eHz = 440 + rpmNorm * 1380 + throttle * 240;
        this.superchargerOsc.frequency.setTargetAtTime(eHz, t, 0.04);
        if (this.superchargerOsc2) this.superchargerOsc2.frequency.setTargetAtTime(eHz * 2.004, t, 0.04);
        if (this.superchargerBP) this.superchargerBP.frequency.setTargetAtTime(eHz * 1.4, t, 0.05);
        this.superchargerGain.gain.setTargetAtTime((0.014 + throttle * 0.042 * (0.35 + rpmNorm * 0.65)) * volScale, t, 0.05);
      } else if ((engSpec.isSupercharged || (ch.scWhine && ch.scWhine > 0)) && this.superchargerOsc && this.superchargerGain) {
        const scMult = ch.scWhine || 1.0;
        const scHz = 480 + rpmNorm * 1120 + throttle * 140;
        this.superchargerOsc.frequency.setTargetAtTime(scHz, t, 0.04);
        if (this.superchargerOsc2) this.superchargerOsc2.frequency.setTargetAtTime(scHz * 2.008, t, 0.04);
        if (this.superchargerBP) this.superchargerBP.frequency.setTargetAtTime(scHz * 1.35, t, 0.05);
        this.superchargerGain.gain.setTargetAtTime((0.018 + throttle * 0.068 * (0.25 + rpmNorm * 0.85)) * scMult * volScale, t, 0.05);
      } else if (this.superchargerGain) {
        this.superchargerGain.gain.setTargetAtTime(0.0, t, 0.08);
      }

      if (engSpec.id === "mdv16_diesel" && this.v16MasterG) {
        const v16Fund = 26 + rpmNorm * 56;
        this.v16Sub.frequency.setTargetAtTime(v16Fund, t, 0.04);
        this.v16Growl.frequency.setTargetAtTime(v16Fund * 2.0, t, 0.04);
        this.v16Harm.frequency.setTargetAtTime(v16Fund * 3.01, t, 0.04);
        this.v16LP.frequency.setTargetAtTime(155 + rpmNorm * 285 + throttle * 195, t, 0.05);
        this.v16MasterG.gain.setTargetAtTime((0.30 + throttle * 0.24 + rpmNorm * 0.12) * volScale, t, 0.05);

        this.v16NoiseBP.frequency.setTargetAtTime(135 + rpmNorm * 270 + throttle * 150, t, 0.05);
        this.v16NoiseG.gain.setTargetAtTime((0.10 + throttle * 0.18 + rpmNorm * 0.08) * volScale, t, 0.05);

        this.engGain.gain.setTargetAtTime((0.07 + throttle * 0.06) * volScale, t, 0.05);
        const tHz = 240 + rpmNorm * 320 + Math.max(0, boostPsi) * 6.5;
        this.turboHumOsc.frequency.setTargetAtTime(tHz, t, 0.05);
        if (this.turboHumOsc2) this.turboHumOsc2.frequency.setTargetAtTime(tHz * 2.012, t, 0.05);
        if (this.turboHumBP) this.turboHumBP.frequency.setTargetAtTime(tHz * 1.45, t, 0.06);
        this.turboHumGain.gain.setTargetAtTime((0.018 + throttle * 0.045 * rpmNorm) * volScale, t, 0.06);
        this.turboAirFilter.frequency.setTargetAtTime(340 + rpmNorm * 420, t, 0.05);
        this.turboAirGain.gain.setTargetAtTime((0.036 + throttle * 0.082) * volScale, t, 0.05);
      } else {
        if (this.v16MasterG) {
          this.v16MasterG.gain.setTargetAtTime(0.0, t, 0.08);
          this.v16NoiseG.gain.setTargetAtTime(0.0, t, 0.08);
        }
        if (boostPsi > 0.8) {
          const bNorm = Math.min(1.0, boostPsi / 20);
          // Balanced compressor whistle (~33% quieter continuous intake/spool so stututu flutter shines!)
          const spoolHz = 1050 + Math.pow(bNorm, 0.78) * 2150 + rpmNorm * 450;
          this.turboAirFilter.frequency.setTargetAtTime(1150 + bNorm * 1950, t, 0.04);
          this.turboAirGain.gain.setTargetAtTime(bNorm * (isTT ? 0.175 : 0.125) * (0.42 + throttle * 0.58) * volScale, t, 0.04);
          this.turboHumOsc.frequency.setTargetAtTime(spoolHz, t, 0.04);
          if (this.turboHumOsc2) this.turboHumOsc2.frequency.setTargetAtTime(spoolHz * 2.012, t, 0.04);
          if (this.turboHumBP) this.turboHumBP.frequency.setTargetAtTime(Math.min(5400, spoolHz * 1.48), t, 0.045);
          this.turboHumGain.gain.setTargetAtTime(Math.pow(bNorm, 0.92) * (isTT ? 0.115 : 0.082) * (0.55 + throttle * 0.45) * volScale, t, 0.04);
        } else {
          this.turboAirGain.gain.setTargetAtTime(0.0, t, 0.08);
          this.turboHumGain.gain.setTargetAtTime(0.0, t, 0.08);
        }
      }

      if (this.prevThrottle > 0.36 && throttle < 0.18 && this.prevBoost > 4.2 && this.flutterCooldown <= 0) {
        this.playTurboFlutter(isTT, this.prevBoost);
        this.flutterCooldown = 0.38;
      } else if (this.prevThrottle > 0.20 && throttle < 0.14 && this.prevBoost > 1.8 && this.prevBoost <= 4.2 && this.flutterCooldown <= 0) {
        this.playTurboBovPsshh(this.prevBoost);
        this.flutterCooldown = 0.32;
      }
      if (ch.popChance > 0 && this.prevThrottle > 0.45 && throttle < 0.16 && rpmNorm > 0.34 && this.exhaustPopCd <= 0 && !onFoot) {
        if (Math.random() < ch.popChance) {
          this.playExhaustPop(0.62 + rpmNorm * 0.46, !!ch.popDeep);
        }
        this.exhaustPopCd = 0.46;
      } else if (isOverrun && (ch.popChance || 0) >= 0.45 && rpmNorm > 0.28 && this.overrunBurbleCd <= 0 && !onFoot) {
        // Subtle sustained coasting overrun burble / crackle on sporty & high-displacement engines!
        if (Math.random() < ch.popChance * 0.65) {
          this.playExhaustPop(0.28 + rpmNorm * 0.24, !!ch.popDeep);
        }
        this.overrunBurbleCd = 0.28 + Math.random() * 0.34;
      }
      if (isTracked && speedKmh > 2.5 && Math.random() < Math.min(0.45, dt * (speedKmh * 0.45))) {
        const cl = this.ctx.createOscillator(); cl.type = "triangle";
        cl.frequency.setValueAtTime(140 + Math.random() * 110 + speedKmh * 2.2, t);
        cl.frequency.exponentialRampToValueAtTime(58, t + 0.045);
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(Math.min(0.11, 0.03 + speedKmh * 0.0014), t);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        cl.connect(cg); cg.connect(this.master); cl.start(t); cl.stop(t + 0.055);
      }
      this.prevThrottle = throttle;
      this.prevBoost = boostPsi;
    } else {
      this.engGain.gain.setTargetAtTime(0, t, 0.10);
      if (this.engDrive) this.engDrive.gain.setTargetAtTime(0.55, t, 0.10);
      if (this.exhaustRaspGain) this.exhaustRaspGain.gain.setTargetAtTime(0, t, 0.09);
      if (this.exhaustEchoSend) this.exhaustEchoSend.gain.setTargetAtTime(0, t, 0.12);
      if (this.gritDepth) this.gritDepth.gain.setTargetAtTime(0, t, 0.08);
      if (this.clatterGain) this.clatterGain.gain.setTargetAtTime(0, t, 0.08);
      if (this.gearWhineGain) this.gearWhineGain.gain.setTargetAtTime(0, t, 0.08);
      if (this.superchargerGain) this.superchargerGain.gain.setTargetAtTime(0, t, 0.08);
      if (this.fanGain) this.fanGain.gain.setTargetAtTime(0, t, 0.08);
      if (this.v16MasterG) { this.v16MasterG.gain.setTargetAtTime(0, t, 0.10); this.v16NoiseG.gain.setTargetAtTime(0, t, 0.10); }
      this.intakeGain.gain.setTargetAtTime(0, t, 0.10);
      this.turboAirGain.gain.setTargetAtTime(0, t, 0.10);
      this.turboHumGain.gain.setTargetAtTime(0, t, 0.10);
    }

    // Subtle hot brake pad squeal when braking warm/hot rotors at low-mid speed
    if (this.brakeSquealGain && this.brakeSquealOsc) {
      const braking = !!(envOpts && envOpts.braking);
      const bHeat = (envOpts && typeof envOpts.brakeHeat === "number") ? envOpts.brakeHeat : 0;
      if (braking && !onFoot && bHeat > 0.24 && speedKmh > 5 && speedKmh < 78) {
        const sqSpd = Math.sin(Math.min(1, (speedKmh - 5) / 55) * Math.PI);
        const sqVol = Math.min(0.032, (bHeat - 0.24) * 0.048 * sqSpd);
        this.brakeSquealOsc.frequency.setTargetAtTime(2080 + bHeat * 420 + (speedKmh * 3.5), t, 0.06);
        this.brakeSquealGain.gain.setTargetAtTime(sqVol, t, 0.05);
      } else {
        this.brakeSquealGain.gain.setTargetAtTime(0.0, t, 0.06);
      }
    }

    // Parked / Hot-Engine Mechanical Afterlife (Silence immediately while flying a plane!)
    if (this.inPlane || (envOpts && envOpts.inPlane)) {
      if (this.afterFanGain) this.afterFanGain.gain.setTargetAtTime(0.0, t, 0.08);
    } else {
      this._updateParkedCarAfterlife(dt, running, onFoot, envOpts);
    }

    const ambScale = (this.ambientVol !== undefined ? this.ambientVol : 1.0);
    const rainVol = ((weather === "hurricane") ? 0.18 : ((weather === "storm") ? 0.13 : (weather === "rain" ? 0.07 : 0.0))) * ambScale;
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(rainVol, t, 0.35);
  }

  setHorn(active, isHeavyTruck = false, isSchreckensfurst = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    if (isSchreckensfurst && this.dhMasterG) {
      this.hornGain.gain.setTargetAtTime(0.0, t, 0.02);
      // Aggressive roaring brass bell swell & crisp roar attack!
      this.dhBell.frequency.setTargetAtTime(active ? 1220 : 340, t, active ? 0.09 : 0.34);
      this.dhMasterG.gain.setTargetAtTime(active ? 0.96 : 0.0, t, active ? 0.07 : 0.32);
    } else {
      if (this.dhMasterG) this.dhMasterG.gain.setTargetAtTime(0.0, t, 0.15);
      this.hornOsc1.frequency.setTargetAtTime(isHeavyTruck ? 148 : 310, t, 0.02);
      this.hornOsc2.frequency.setTargetAtTime(isHeavyTruck ? 186 : 388, t, 0.02);
      this.hornFilter.frequency.setTargetAtTime(950, t, 0.03);
      this.hornGain.gain.setTargetAtTime(active ? 0.33 : 0.0, t, 0.02);
    }
  }

  // ==========================================================================
  // v14.1P 3D STEREO PROXIMITY ENGINE & HORN AUDIO FOR ALL ONLINE LAN PLAYERS!
  // ==========================================================================
  _createRemoteVoice() {
    const sub = this.ctx.createOscillator(); sub.type = "sine"; sub.frequency.value = 40;
    const body = this.ctx.createOscillator(); body.type = "sawtooth"; body.frequency.value = 80;
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 260; flt.Q.value = 1.4;
    const g = this.ctx.createGain(); g.gain.value = 0.0;

    const h1 = this.ctx.createOscillator(); h1.type = "triangle"; h1.frequency.value = 116.54;
    const h2 = this.ctx.createOscillator(); h2.type = "sawtooth"; h2.frequency.value = 174.61;
    const hFlt = this.ctx.createBiquadFilter(); hFlt.type = "lowpass"; hFlt.frequency.value = 620;
    const hG = this.ctx.createGain(); hG.gain.value = 0.0;

    let panner = null;
    if (typeof this.ctx.createStereoPanner === "function") {
      panner = this.ctx.createStereoPanner();
      panner.pan.value = 0;
      g.connect(panner);
      hG.connect(panner);
      panner.connect(this.master);
    } else {
      g.connect(this.master);
      hG.connect(this.master);
    }

    const subG = this.ctx.createGain(); subG.gain.value = 0.68;
    const bodyG = this.ctx.createGain(); bodyG.gain.value = 0.46;
    const harm = this.ctx.createOscillator(); harm.type = "triangle"; harm.frequency.value = 160;
    const harmG = this.ctx.createGain(); harmG.gain.value = 0.24;
    sub.connect(subG); subG.connect(flt);
    body.connect(bodyG); bodyG.connect(flt);
    harm.connect(harmG); harmG.connect(flt);
    flt.connect(g);

    h1.connect(hFlt); h2.connect(hFlt); hFlt.connect(hG);
    sub.start(); body.start(); harm.start(); h1.start(); h2.start();
    return { sub, body, harm, harmG, flt, g, h1, h2, hFlt, hG, panner };
  }

  _disposeRemoteVoice(v) {
    try {
      v.sub.stop(); v.body.stop(); if (v.harm) v.harm.stop(); v.h1.stop(); v.h2.stop();
      v.g.disconnect(); v.hG.disconnect();
      if (v.panner) v.panner.disconnect();
    } catch (e) {}
  }

  updateRemoteEngines(remotePlayersMap, listenerPos, listenerRight, npcTrafficList = null) {
    if (!this.started) return;
    const t = this.ctx.currentTime;
    const activeIds = new Set();

    const applyCarVoice = (voiceKey, gx, gy, gz, vehicleId, engineId, rpmIn, vx, vz, throttleIn, engOn, hornActive, isNpc) => {
      const dx = (gx || 0) - listenerPos.x;
      const dy = (gy || 0) - listenerPos.y;
      const dz = (gz || 0) - listenerPos.z;
      const dist = Math.hypot(dx, dy, dz);
      const spec = (KK.VEHICLES && KK.VEHICLES[vehicleId]) || (KK.VEHICLES && KK.VEHICLES.uaz452) || { stockEngineId: "umz_24" };
      const isTank = !!(spec.isTracked || vehicleId === "pzkpfw_140a4" || vehicleId === "t72" || vehicleId === "shilka" || vehicleId === "bm21");
      const isSuper = /v12|v10|flat6|vr38|gt3|nsx|toroferro|oregga/i.test((engineId || spec.stockEngineId || "") + " " + (vehicleId || ""));
      const maxDist = isNpc ? 88 : (isTank ? 220 : (isSuper ? 185 : 145));

      if (dist > maxDist || (!engOn && !hornActive)) return;
      activeIds.add(voiceKey);

      let v = this.remoteVoices.get(voiceKey);
      if (!v && this.remoteVoices.size < 10) {
        v = this._createRemoteVoice();
        this.remoteVoices.set(voiceKey, v);
      }
      if (!v) return;

      if (v.panner && listenerRight && dist > 0.5) {
        const pan = Math.max(-0.92, Math.min(0.92, (dx * listenerRight.x + dz * listenerRight.z) / dist));
        v.panner.pan.setTargetAtTime(pan, t, 0.08);
      }

      const atten = Math.pow(Math.max(0, 1.0 - dist / maxDist), 1.65);
      const eng = (KK.ENGINES && KK.ENGINES[engineId || spec.stockEngineId]) || (KK.ENGINES && KK.ENGINES.umz_24) || { idleRpm: 750, redlineRpm: 5800, basePitch: 0.85, layout: "I4" };
      const spd = Math.hypot(vx || 0, vz || 0);
      const rpm = Math.max(eng.idleRpm || 700, rpmIn || ((eng.idleRpm || 750) + spd * 145));
      const rpmNorm = Math.min(1.08, Math.max(0, (rpm - (eng.idleRpm || 750)) / Math.max(1200, (eng.redlineRpm || 5800) - (eng.idleRpm || 750))));
      const thr = throttleIn || Math.min(1.0, spd / 28);

      if (engOn) {
        const lay = String(eng.layout || "").toLowerCase();
        const is140 = (vehicleId === "pzkpfw_140a4");
        const isDiesel = /diesel|td|d12|v84|kamaz|detroit|deutz/i.test(lay + " " + (eng.id || ""));
        const isV12 = /v12|w12/i.test(lay) && !isDiesel && !isTank;
        const isV10 = /v10/i.test(lay);
        const isFlat6 = /flat-?6|boxer/i.test(lay);
        const isV8 = /v8/i.test(lay) && !isDiesel;

        let baseHz = Math.max(24, Math.min(260, (rpm / 60) * 1.15 * (eng.basePitch || 0.85)));
        let harmMult = 2.0, harmLvl = 0.20, fltBase = 240, fltSpan = 460;

        if (is140) {
          baseHz = 26 + rpmNorm * 56; harmMult = 3.0; harmLvl = 0.34; fltBase = 175; fltSpan = 420;
        } else if (isV12) {
          baseHz = 42 + rpmNorm * 165; harmMult = 3.0; harmLvl = 0.42; fltBase = 480; fltSpan = 1250;
        } else if (isV10) {
          baseHz = 38 + rpmNorm * 148; harmMult = 2.5; harmLvl = 0.38; fltBase = 420; fltSpan = 1080;
        } else if (isFlat6) {
          baseHz = 36 + rpmNorm * 142; harmMult = 2.25; harmLvl = 0.36; fltBase = 380; fltSpan = 980;
        } else if (isV8) {
          baseHz = 28 + rpmNorm * 98; harmMult = 1.5; harmLvl = 0.32; fltBase = 240; fltSpan = 640;
        } else if (isDiesel || isTank) {
          baseHz = 22 + rpmNorm * 58; harmMult = 2.0; harmLvl = 0.28; fltBase = 165; fltSpan = 360;
        }

        v.sub.frequency.setTargetAtTime(is140 ? baseHz : baseHz * 0.5, t, 0.06);
        v.body.frequency.setTargetAtTime(is140 ? baseHz * 2.0 : baseHz, t, 0.06);
        if (v.harm) {
          v.harm.frequency.setTargetAtTime(baseHz * harmMult, t, 0.06);
          v.harmG.gain.setTargetAtTime(harmLvl * (0.65 + thr * 0.55), t, 0.06);
        }
        v.flt.frequency.setTargetAtTime(fltBase + rpmNorm * fltSpan + thr * 220, t, 0.07);
        const volBase = isNpc ? 0.13 : (is140 ? 0.38 : (isTank ? 0.30 : (isSuper ? 0.26 : 0.22)));
        v.g.gain.setTargetAtTime(atten * volBase * (0.62 + thr * 0.45 + rpmNorm * 0.25), t, 0.08);
      } else {
        v.g.gain.setTargetAtTime(0.0, t, 0.12);
      }

      if (hornActive) {
        const is140 = (vehicleId === "pzkpfw_140a4");
        const isHvy = (vehicleId === "kamaz" || vehicleId === "maz537" || vehicleId === "bm21" || isTank);
        const isSport = isSuper || /evo|wrx|skyline|gt|nsx/i.test(vehicleId || "");
        const f1 = is140 ? 116.54 : (isHvy ? 142 : (isSport ? 420 : 310));
        const f2 = is140 ? 174.61 : (isHvy ? 178 : (isSport ? 528 : 388));
        v.h1.frequency.setTargetAtTime(f1, t, 0.04);
        v.h2.frequency.setTargetAtTime(f2, t, 0.04);
        v.hFlt.frequency.setTargetAtTime(is140 ? 580 : (isHvy ? 720 : 1080), t, 0.05);
        v.hG.gain.setTargetAtTime(atten * (is140 ? 0.66 : (isHvy ? 0.46 : 0.36)), t, 0.08);
      } else {
        v.hG.gain.setTargetAtTime(0.0, t, 0.18);
      }
    };

    if (!this.muted) {
      if (remotePlayersMap) {
        for (const [pid, rp] of remotePlayersMap.entries()) {
          applyCarVoice("p:" + pid, rp.gx, rp.gy, rp.gz, rp.vehicleId, rp.engineId, rp.rpm, rp.vx, rp.vz, rp.throttle, rp.engOn, rp.hornActive, false);
        }
      }
      // Also voice the closest 3 active NPC traffic / police cars so road traffic sounds alive!
      if (npcTrafficList && npcTrafficList.length > 0) {
        let nearNpcs = [];
        for (let i = 0; i < npcTrafficList.length; i++) {
          const c = npcTrafficList[i];
          if (!c || c.destroyed || c.isStranded) continue;
          const d2 = (c.gx - listenerPos.x) ** 2 + (c.gz - listenerPos.z) ** 2;
          if (d2 < 88 * 88) nearNpcs.push({ c, d2, idx: i });
        }
        if (nearNpcs.length > 3) { nearNpcs.sort((a, b) => a.d2 - b.d2); nearNpcs.length = 3; }
        for (let i = 0; i < nearNpcs.length; i++) {
          const c = nearNpcs[i].c;
          const spd = Math.abs(c.speed || 0);
          const vx = Math.sin(c.yaw || 0) * spd, vz = Math.cos(c.yaw || 0) * spd;
          const vId = c.isPolice ? (c.policeType === "savanna" ? "toroferro_v10" : "uaz452") : (c.vehicleId || "lada_niva");
          applyCarVoice("npc:" + (c.id || nearNpcs[i].idx), c.gx, c.gy || listenerPos.y, c.gz, vId, null, 0, vx, vz, Math.min(1, spd / 26), spd > 0.4 || c.isPolice, !!(c.hornTimer && c.hornTimer > 0), true);
        }
      }
    }

    for (const [vk, v] of this.remoteVoices.entries()) {
      if (!activeIds.has(vk)) {
        const isStillPeer = vk.startsWith("p:") && remotePlayersMap && remotePlayersMap.has(vk.slice(2));
        if (!isStillPeer) {
          this._disposeRemoteVoice(v);
          this.remoteVoices.delete(vk);
        } else {
          v.g.gain.setTargetAtTime(0.0, t, 0.12);
          v.hG.gain.setTargetAtTime(0.0, t, 0.12);
        }
      }
    }
  }

  // Soft pneumatic partial-lift BOV "psshh" (complements full-boost STUTUTU flutter!)
  playTurboBovPsshh(boostPsi = 4) {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const amp = Math.min(0.38, 0.14 + (boostPsi / 10) * 0.18);
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(2650, t);
    bp.frequency.exponentialRampToValueAtTime(920, t + 0.22);
    bp.Q.value = 1.75;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    src.connect(bp); bp.connect(g);
    g.connect(this.turboBus || this.engineBus || this.master);
    if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend);
    src.start(t, Math.random() * 1.2, 0.26);
  }

  // Crisp, punchy, unmistakable STUTUTUTU compressor surge flutter!
  playTurboFlutter(isTT = false, boostPsi = 14) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const pulses = isTT ? 7 : 5;
    const intensity = Math.min(1.35, 0.85 + (boostPsi / 20) * 0.5);
    const baseVol = (isTT ? 0.54 : 0.44) * intensity;

    for (let i = 0; i < pulses; i++) {
      const st = t + i * (isTT ? 0.058 : 0.068);
      const decay = Math.pow(0.84, i);

      // Warm mid-range air chop ("stu-tu-tu-tu") — tuned around 950–1550 Hz so it's punchy & NEVER harsh!
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime((isTT ? 2150 : 1780) - i * 125, st);
      flt.Q.value = 3.2;

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(baseVol * decay, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.056);

      src.connect(flt);
      flt.connect(g);
      g.connect(this.turboBus || this.engineBus || this.master);
      if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend);
      src.start(st);
      src.stop(st + 0.062);

      // Subtle low-mid air valve pop body underneath the first 4 chops
      if (i < 4) {
        const pop = this.ctx.createOscillator();
        pop.type = "triangle";
        pop.frequency.setValueAtTime(420 - i * 36, st);
        pop.frequency.exponentialRampToValueAtTime(160, st + 0.045);
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.11 * decay, st);
        pg.gain.exponentialRampToValueAtTime(0.001, st + 0.048);
        pop.connect(pg);
        pg.connect(this.turboBus || this.engineBus || this.master);
        pop.start(st);
        pop.stop(st + 0.052);
      }
    }
  }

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
  }

  // v16.1 Surface-Aware Tire Slip Audio (1 Pooled Bandpass Filter ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â 0 GC!)
  updateTireSlip(slip, speedKmh, surface = "tarmac") {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    if (!this._slipGain) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf; src.loop = true;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.value = 1350; flt.Q.value = 3.2;
      const gn = this.ctx.createGain();
      gn.gain.value = 0.0;
      src.connect(flt); flt.connect(gn); gn.connect(this.master);
      src.start();
      this._slipFilter = flt; this._slipGain = gn;
    }
    const now = this.ctx.currentTime;
    if (speedKmh < 6) {
      this._slipGain.gain.setTargetAtTime(0.0, now, 0.06);
      return;
    }
    const surf = surface || "asphalt";
    const isHard = (surf === "asphalt" || surf === "race_tarmac" || surf === "tarmac" || surf === "concrete");
    const isSlipping = (slip >= 0.20 && speedKmh >= 12);
    let freq, qVal, vol;
    if (isSlipping) {
      freq = surf === "mud" ? 310 : (surf === "gravel" || surf === "shale" || surf === "dirt" ? 680 : (surf === "snow" ? 460 : 1520));
      qVal = isHard ? 5.2 : 1.6;
      vol  = Math.min(0.24, (slip - 0.16) * 0.28 * Math.min(1.0, speedKmh / 48));
    } else {
      const spdFrac = Math.min(1.0, speedKmh / 75);
      if (surf === "mud") { freq = 260; qVal = 1.2; vol = 0.12 * spdFrac; }
      else if (surf === "gravel" || surf === "shale" || surf === "dirt" || surf === "sand") { freq = 620; qVal = 1.1; vol = 0.11 * spdFrac; }
      else if (surf === "snow") { freq = 390; qVal = 1.4; vol = 0.08 * spdFrac; }
      else { freq = 190; qVal = 0.9; vol = 0.032 * spdFrac; }
    }
    this._slipFilter.frequency.setTargetAtTime(freq, now, 0.05);
    this._slipFilter.Q.setTargetAtTime(qVal, now, 0.05);
    this._slipGain.gain.setTargetAtTime(vol, now, 0.04);
  }

  playBackfire() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const pops = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pops; i++) {
      const st = t + i * (0.065 + Math.random() * 0.05);
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 520 + Math.random() * 240;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.36, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
      src.connect(flt); flt.connect(g); g.connect(this.engineBus || this.master); if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend); src.start(st); src.stop(st + 0.10);
    }
  }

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
  }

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
  }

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
  }

  playWoodSnap() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 780 + i * 320; flt.Q.value = 2.0;
      const g = this.ctx.createGain(); const st = t + i * 0.06;
      g.gain.setValueAtTime(0.38, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.14);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(st); src.stop(st + 0.16);
    }
  }

  playImpactWrench() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const st = t + i * 0.085;
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1150 + i * 80; flt.Q.value = 2.8;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.18, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.065);
      src.connect(flt); flt.connect(g); g.connect(this.master); src.start(st); src.stop(st + 0.07);
    }
  }

  playWrench() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator(); osc.type = "triangle"; osc.frequency.setValueAtTime(1100 + i * 160, t + i * 0.09);
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.14, t + i * 0.09); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.09 + 0.07);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t + i * 0.09); osc.stop(t + i * 0.09 + 0.08);
    }
  }

  playThunder() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass";
    flt.frequency.setValueAtTime(150, t); flt.frequency.exponentialRampToValueAtTime(42, t + 1.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, t); g.gain.linearRampToValueAtTime(0.40, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 1.9);
    src.connect(flt); flt.connect(g); g.connect(this.master); src.start(t); src.stop(t + 1.95);
  }

  playCash() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator(); osc.type = "sine"; osc.frequency.value = freq;
      const g = this.ctx.createGain(); g.gain.setValueAtTime(0.15, t + idx * 0.08); g.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.25);
      osc.connect(g); g.connect(this.weaponBus || this.master); osc.start(t + idx * 0.08); osc.stop(t + idx * 0.08 + 0.27);
    });
  }

  // ==========================================================================
  // v19.0 AVIATION AUDIO ENGINE:
  // Ã¢â‚¬Â¢ Comfortable muffled cabin prop/turbine hum for the pilot (NEVER ear-splitting!)
  // Ã¢â‚¬Â¢ THUNDEROUS external Doppler-shifted jet/afterburner flyover roar for bystanders!
  // Ã¢â‚¬Â¢ Gear hydraulics, flare pop, stall beep, aircraft cannon & achievement fanfare!
  // ==========================================================================
  _ensurePlaneNodes() {
    if (this._planeNodes || !this.started) return;
    const ctx = this.ctx;

    // Dedicated Aircraft Bus (bypasses 3.2kHz masterLP so turbine whine & AB crackle breathe!)
    const planeBus = ctx.createGain();
    planeBus.gain.value = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.15;
    const planeLP = ctx.createBiquadFilter();
    planeLP.type = "lowpass";
    planeLP.frequency.value = 7800;
    planeLP.Q.value = 0.55;
    planeBus.connect(planeLP);
    planeLP.connect(this.compressor);

    const satCurve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 256 - 1;
      satCurve[i] = Math.tanh(x * 3.2);
    }
    // Asymmetric jet-exhaust saturation for heavy, tearing afterburner roar
    const abCurve = new Float32Array(512);
    for (let i = 0; i < 512; i++) {
      const x = (i * 2) / 511 - 1;
      abCurve[i] = Math.tanh(x * 4.5 + 0.30 * x * x);
    }

    // 1. RADIAL / PROPELLER ENGINE STACK (ONLY active for prop planes!)
    const propOsc  = ctx.createOscillator(); propOsc.type  = "sawtooth"; propOsc.frequency.value = 48;
    const propHarm = ctx.createOscillator(); propHarm.type = "sawtooth"; propHarm.frequency.value = 72.5;
    const propSub  = ctx.createOscillator(); propSub.type  = "triangle"; propSub.frequency.value = 24;
    const propSat  = ctx.createWaveShaper(); propSat.curve = satCurve;
    const propFlt  = ctx.createBiquadFilter(); propFlt.type = "lowpass"; propFlt.frequency.value = 280; propFlt.Q.value = 1.4;
    const propChop = ctx.createGain(); propChop.gain.value = 0.78;
    const bpfLfo   = ctx.createOscillator(); bpfLfo.type = "sine"; bpfLfo.frequency.value = 22;
    const bpfDepth = ctx.createGain(); bpfDepth.gain.value = 0.22;
    bpfLfo.connect(bpfDepth); bpfDepth.connect(propChop.gain);
    const propGain = ctx.createGain(); propGain.gain.value = 0.0;
    propOsc.connect(propSat); propHarm.connect(propSat); propSub.connect(propFlt);
    propSat.connect(propFlt); propFlt.connect(propChop); propChop.connect(propGain); propGain.connect(planeBus);
    propOsc.start(); propHarm.start(); propSub.start(); bpfLfo.start();

    // Dedicated 4-second Turbulent Brown-Noise Jet Exhaust Buffer (ZERO white-noise fan hiss!)
    const sr = ctx.sampleRate || 44100;
    const jLen = sr * 4;
    const jetRumbleBuf = ctx.createBuffer(1, jLen, sr);
    const jData = jetRumbleBuf.getChannelData(0);
    let brown = 0, brown2 = 0;
    for (let i = 0; i < jLen; i++) {
      const w = Math.random() * 2 - 1;
      brown = (brown + 0.032 * w) / 1.032;
      brown2 = (brown2 + 0.11 * w) / 1.11;
      // Seamless loop cross-modulating slow exhaust churn (3.5 Hz, 7.25 Hz, 11.75 Hz)
      const ph = (i / jLen) * Math.PI * 2;
      const churn = 0.72 + 0.16 * Math.sin(ph * 14) + 0.12 * Math.sin(ph * 29 + 1.3) + 0.08 * Math.sin(ph * 47 + 2.6);
      jData[i] = Math.max(-1, Math.min(1, (brown * 3.8 + brown2 * 1.15) * churn));
    }

    // 2. JET EXHAUST MASSIVE SUB-BASS RUMBLE (Chest-rattling 30–145 Hz jet thunder!)
    const jetSubNoise = ctx.createBufferSource(); jetSubNoise.buffer = jetRumbleBuf; jetSubNoise.loop = true;
    const jetSubFlt   = ctx.createBiquadFilter(); jetSubFlt.type = "lowpass"; jetSubFlt.frequency.value = 125; jetSubFlt.Q.value = 1.1;
    const jetSubDrive = ctx.createGain(); jetSubDrive.gain.value = 8.5;
    const jetSubShelf = ctx.createBiquadFilter(); jetSubShelf.type = "lowshelf"; jetSubShelf.frequency.value = 72; jetSubShelf.gain.value = 16.5;
    const jetSubSat   = ctx.createWaveShaper(); jetSubSat.curve = abCurve;
    const jetSubGain  = ctx.createGain(); jetSubGain.gain.value = 0.0;
    jetSubNoise.connect(jetSubFlt); jetSubFlt.connect(jetSubDrive); jetSubDrive.connect(jetSubShelf); jetSubShelf.connect(jetSubSat); jetSubSat.connect(jetSubGain); jetSubGain.connect(planeBus);
    jetSubNoise.start();

    // 2B. ULTRA-DEEP TURBINE CORE SUB-HARMONIC PRESSURE (26–58 Hz felt rumble, never buzzy!)
    const jetCoreOsc  = ctx.createOscillator(); jetCoreOsc.type = "triangle"; jetCoreOsc.frequency.value = 38;
    const jetCoreSub  = ctx.createOscillator(); jetCoreSub.type = "sine"; jetCoreSub.frequency.value = 26;
    const jetCoreLP   = ctx.createBiquadFilter(); jetCoreLP.type = "lowpass"; jetCoreLP.frequency.value = 92; jetCoreLP.Q.value = 0.85;
    const jetCoreSat  = ctx.createWaveShaper(); jetCoreSat.curve = satCurve;
    const jetCoreGain = ctx.createGain(); jetCoreGain.gain.value = 0.0;
    jetCoreOsc.connect(jetCoreLP); jetCoreSub.connect(jetCoreLP);
    jetCoreLP.connect(jetCoreSat); jetCoreSat.connect(jetCoreGain); jetCoreGain.connect(planeBus);
    jetCoreOsc.start(); jetCoreSub.start();

    // 3. JET PIPE CAVITY ROAR (Warm low-passed turbulent roar with organic churn — NO fan hiss!)
    const jetNoise = ctx.createBufferSource(); jetNoise.buffer = jetRumbleBuf; jetNoise.loop = true;
    jetNoise.playbackRate.value = 1.18;
    const jetFlt   = ctx.createBiquadFilter(); jetFlt.type = "lowpass"; jetFlt.frequency.value = 280; jetFlt.Q.value = 0.9;
    const jetDrive = ctx.createGain(); jetDrive.gain.value = 4.2;
    const jetSat   = ctx.createWaveShaper(); jetSat.curve = abCurve;
    const jetChurn = ctx.createGain(); jetChurn.gain.value = 0.85;
    const jetChurnLfo = ctx.createOscillator(); jetChurnLfo.type = "sine"; jetChurnLfo.frequency.value = 6.5;
    const jetChurnDepth = ctx.createGain(); jetChurnDepth.gain.value = 0.18;
    jetChurnLfo.connect(jetChurnDepth); jetChurnDepth.connect(jetChurn.gain);
    const jetGain  = ctx.createGain(); jetGain.gain.value = 0.0;
    jetNoise.connect(jetFlt); jetFlt.connect(jetDrive); jetDrive.connect(jetSat); jetSat.connect(jetChurn); jetChurn.connect(jetGain); jetGain.connect(planeBus);
    jetNoise.start(); jetChurnLfo.start();

    // 4. BARE-MINIMUM COMPRESSOR SPOOL WHISPER (Strictly subdued so it never sounds like a fan!)
    const turbOsc   = ctx.createOscillator(); turbOsc.type  = "sine"; turbOsc.frequency.value = 1350;
    const turbOsc2  = ctx.createOscillator(); turbOsc2.type = "sine"; turbOsc2.frequency.value = 2705;
    const turbOsc2G = ctx.createGain(); turbOsc2G.gain.value = 0.18;
    const turbFlt   = ctx.createBiquadFilter(); turbFlt.type = "bandpass"; turbFlt.frequency.value = 1900; turbFlt.Q.value = 4.0;
    const turbGain  = ctx.createGain(); turbGain.gain.value = 0.0;
    turbOsc.connect(turbFlt);
    turbOsc2.connect(turbOsc2G); turbOsc2G.connect(turbFlt);
    turbFlt.connect(turbGain); turbGain.connect(planeBus);
    turbOsc.start(); turbOsc2.start();

    // 5. STOCHASTIC JET TEAR & AFTERBURNER SHOCK-DIAMOND CRACKLE (Iconic ripping-sky jet roar!)
    const abNoise = ctx.createBufferSource(); abNoise.buffer = this.crackleBuf || jetRumbleBuf; abNoise.loop = true;
    const abHP    = ctx.createBiquadFilter(); abHP.type = "highpass"; abHP.frequency.value = 48;
    const abFlt   = ctx.createBiquadFilter(); abFlt.type = "lowpass"; abFlt.frequency.value = 820; abFlt.Q.value = 0.85;
    const abDrive = ctx.createGain(); abDrive.gain.value = 4.4;
    const abSat   = ctx.createWaveShaper(); abSat.curve = abCurve;
    const abGain  = ctx.createGain(); abGain.gain.value = 0.0;
    abNoise.connect(abHP); abHP.connect(abFlt); abFlt.connect(abDrive); abDrive.connect(abSat); abSat.connect(abGain); abGain.connect(planeBus);
    abNoise.start();

    // 6. MINIMAL AERODYNAMIC SLIPSTREAM (Low-passed so it never mimics a fan)
    const windNoise = ctx.createBufferSource(); windNoise.buffer = jetRumbleBuf; windNoise.loop = true;
    const windFlt   = ctx.createBiquadFilter(); windFlt.type = "lowpass"; windFlt.frequency.value = 420; windFlt.Q.value = 0.55;
    const windGain  = ctx.createGain(); windGain.gain.value = 0.0;
    windNoise.connect(windFlt); windFlt.connect(windGain); windGain.connect(planeBus);
    windNoise.start();

    // 7. External / Bystander THUNDEROUS Doppler Flyover Jet Rumble!
    const flyNoise = ctx.createBufferSource(); flyNoise.buffer = jetRumbleBuf; flyNoise.loop = true;
    const flyFlt = ctx.createBiquadFilter(); flyFlt.type = "lowpass"; flyFlt.frequency.value = 340; flyFlt.Q.value = 0.75;
    const flySub = ctx.createOscillator(); flySub.type = "triangle"; flySub.frequency.value = 52;
    const flySubFlt = ctx.createBiquadFilter(); flySubFlt.type = "lowpass"; flySubFlt.frequency.value = 140;
    const flyGain = ctx.createGain(); flyGain.gain.value = 0.0;
    const flyPan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    flyNoise.connect(flyFlt); flyFlt.connect(flyGain);
    flySub.connect(flySubFlt); flySubFlt.connect(flyGain);
    if (flyPan) { flyGain.connect(flyPan); flyPan.connect(planeBus); }
    else { flyGain.connect(planeBus); }
    flyNoise.start(); flySub.start();

    this._planeSpool = 0.15;
    this._planeWasAB = false;
    this._planeNodes = {
      planeBus, planeLP,
      propOsc, propHarm, propSub, propFlt, propChop, bpfLfo, bpfDepth, propGain,
      jetSubNoise, jetSubFlt, jetSubGain,
      jetCoreOsc, jetCoreSub, jetCoreLP, jetCoreGain,
      jetNoise, jetFlt, jetGain, jetChurnLfo,
      turbOsc, turbOsc2, turbFlt, turbGain,
      abNoise, abFlt, abGain,
      windNoise, windFlt, windGain,
      flyNoise, flyFlt, flySub, flySubFlt, flyGain, flyPan
    };
  }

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
  }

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

    // Keep planeBus synced to master/engine volume & cockpit lowpass
    const busVol = this.muted ? 0 : this.volume * (this.engineVol !== undefined ? this.engineVol : 0.85) * 1.15;
    n.planeBus.gain.setTargetAtTime(busVol, t, 0.05);
    n.planeLP.frequency.setTargetAtTime(isCockpit ? 3800 : 7800, t, 0.08);

    // Realistic turbine / prop spool inertia
    const targetSpool = Math.max(0.15, thr);
    const spoolRate = (targetSpool > this._planeSpool) ? 1.45 : 0.72;
    this._planeSpool += (targetSpool - this._planeSpool) * Math.min(1, dt * spoolRate);
    const spN = this._planeSpool;

    if (sp.engineType === "prop") {
      const baseFreq = 26 + spN * 64 + spdNorm * 14;
      n.propOsc.frequency.setTargetAtTime(baseFreq, t, 0.06);
      n.propHarm.frequency.setTargetAtTime(baseFreq * 1.505, t, 0.06);
      n.propSub.frequency.setTargetAtTime(baseFreq * 0.5, t, 0.06);
      n.bpfLfo.frequency.setTargetAtTime(14 + spN * 30 + spdNorm * 6, t, 0.06);
      n.bpfDepth.gain.setTargetAtTime(0.28 - spN * 0.08, t, 0.08);
      n.propFlt.frequency.setTargetAtTime((195 + spN * 380) * cutoffMult, t, 0.06);
      n.propGain.gain.setTargetAtTime((0.22 + spN * 0.28) * cabinAtten, t, 0.07);
      n.jetSubFlt.frequency.setTargetAtTime(115 + spN * 90, t, 0.08);
      n.jetSubGain.gain.setTargetAtTime((0.20 + spN * 0.30) * cabinAtten, t, 0.08);
      if (n.jetCoreGain) n.jetCoreGain.gain.setTargetAtTime(0, t, 0.1);
      n.jetGain.gain.setTargetAtTime(0, t, 0.1);
      n.turbGain.gain.setTargetAtTime(0, t, 0.1);
      n.abGain.gain.setTargetAtTime(0, t, 0.1);
      n.windFlt.frequency.setTargetAtTime((420 + spdNorm * 650) * cutoffMult, t, 0.1);
      n.windGain.gain.setTargetAtTime((0.03 + spdNorm * 0.14) * cabinAtten, t, 0.1);
      this._planeWasAB = false;
    } else {
      const isFighter = (sp.engineType === "afterburner");
      const isAB = (isFighter && thr > 0.86);
      if (isAB && !this._planeWasAB) this._playAfterburnerIgnite(isCockpit);
      this._planeWasAB = isAB;

      // COMPLETELY MUTE prop oscillators on jets
      n.propGain.gain.setTargetAtTime(0.0, t, 0.08);

      // 1. Massive Deep Jet Sub-Rumble (Chest-shaking thrust thunder!)
      n.jetSubFlt.frequency.setTargetAtTime((82 + spN * 95 + (isAB ? 68 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.07);
      n.jetSubGain.gain.setTargetAtTime((0.52 + spN * 0.92 + (isAB ? 0.58 : 0)) * cabinAtten, t, 0.07);

      // 1B. Deep Turbine Core Sub-Harmonic Pressure (felt sub-bass, never buzzy!)
      if (n.jetCoreOsc && n.jetCoreSub && n.jetCoreGain) {
        const coreF = (isFighter ? 34 : 30) + spN * (isFighter ? 28 : 22) + (isAB ? 10 : 0);
        n.jetCoreOsc.frequency.setTargetAtTime(coreF, t, 0.08);
        n.jetCoreSub.frequency.setTargetAtTime(coreF * 0.65, t, 0.08);
        n.jetCoreLP.frequency.setTargetAtTime((80 + spN * 65 + (isAB ? 45 : 0)) * (isCockpit ? 0.85 : 1.0), t, 0.08);
        n.jetCoreGain.gain.setTargetAtTime((0.24 + spN * 0.36 + (isAB ? 0.26 : 0)) * cabinAtten, t, 0.08);
      }

      // 2. Turbulent Jet-Pipe Cavity Roar (Deep rippling exhaust roar, ZERO fan hiss!)
      n.jetFlt.frequency.setTargetAtTime((145 + spN * 230 + spdNorm * 85 + (isAB ? 155 : 0)) * cutoffMult, t, 0.07);
      n.jetGain.gain.setTargetAtTime((0.22 + spN * 0.44 + (isAB ? 0.30 : 0)) * cabinAtten, t, 0.07);
      if (n.jetChurnLfo) {
        n.jetChurnLfo.frequency.setTargetAtTime(4.8 + spN * 6.5 + (isAB ? 4.0 : 0), t, 0.1);
      }

      // 3. Bare-Minimum Compressor Spool Whisper (Only faintly audible at low idle, vanishes under thrust!)
      const whineFreq = (isFighter ? 1320 : 1120) + spN * (isFighter ? 1650 : 1150);
      n.turbOsc.frequency.setTargetAtTime(whineFreq, t, 0.09);
      n.turbOsc2.frequency.setTargetAtTime(whineFreq * 1.995, t, 0.09);
      n.turbFlt.frequency.setTargetAtTime(Math.min(4000, whineFreq * 1.08), t, 0.09);
      const lowIdleMask = Math.max(0.08, 1.0 - spN * 0.72) * Math.max(0.15, 1.0 - spdNorm * 0.75);
      const whineEnv = (0.014 + spN * 0.008) * lowIdleMask * (isAB ? 0.15 : 1.0) * (isCockpit ? 0.65 : 1.0);
      n.turbGain.gain.setTargetAtTime(whineEnv, t, 0.10);

      // 4. Tearing Jet Exhaust Crackle & Afterburner Shock-Diamond Roar (engages progressively above 62% throttle, roars in AB!)
      const highThrustTear = Math.max(0, (spN - 0.60) / 0.40);
      n.abFlt.frequency.setTargetAtTime((520 + spN * 360 + spdNorm * 320 + (isAB ? 340 : 0)) * cutoffMult, t, 0.06);
      const abLvl = isAB
        ? (isCockpit ? 0.48 : 0.82)
        : (highThrustTear * highThrustTear * (isCockpit ? 0.16 : 0.28));
      n.abGain.gain.setTargetAtTime(abLvl, t, isAB ? 0.05 : 0.12);

      // 5. Bare-Minimum Airframe Wind (no fan sound!)
      const transonic = spdKmh > 950 ? Math.min(1, (spdKmh - 950) / 350) : 0;
      n.windFlt.frequency.setTargetAtTime((240 + spdNorm * 320 + transonic * 280) * cutoffMult, t, 0.08);
      n.windGain.gain.setTargetAtTime((0.004 + spdNorm * 0.022 + transonic * 0.055) * cabinAtten, t, 0.08);
    }
  }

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
  }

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
  }

  playFlarePop() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = 1650; flt.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(flt); flt.connect(g); g.connect(this.weaponBus || this.master);
    src.start(t); src.stop(t + 0.18);
  }

  playStallBeep() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator(); osc.type = "square"; osc.frequency.value = 880;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.055, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + 0.10);
  }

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
  }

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
  }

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
  }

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
  }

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
  }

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
  }

  playGunMechClick(stage = "bolt_open") {
    if (!this.started || this.muted) return;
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
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(cfg.f0, t);
    osc.frequency.exponentialRampToValueAtTime(cfg.f1, t + cfg.dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(cfg.vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + cfg.dur);
    osc.connect(g); g.connect(this.weaponDryBus || this.master);
    osc.start(t); osc.stop(t + cfg.dur + 0.01);
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
      const flt = this.ctx.createBiquadFilter(); flt.type = "bandpass"; flt.frequency.value = cfg.f0 * 1.15; flt.Q.value = 3.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(cfg.vol * 0.7, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + cfg.noise);
      src.connect(flt); flt.connect(ng); ng.connect(this.weaponDryBus || this.master);
      src.start(t, Math.random() * 1.4, cfg.noise + 0.01);
    }
  }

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

  // v20.0 AUTHENTIC SOVIET MILITSIYA / GAI DUAL-TONE HI-LO & YELP SIREN (w/ Doppler & Megaphone Horn Resonance!)
  playMilitiaSirenPulse(intensity = 0.5, doppler = 1.0, yelpMode = false) {
    if (!this.started || this.muted || intensity <= 0.04) return;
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
  }

  // v22.5 WEAPON-PROFILED BALLISTIC GUNFIRE (Makarov, AK-74M, SS2, Mosin, SVD, TOZ-34, PKM & Heavy MGs!)
  // Zero-GC randomized noise offsets + per-shot jitter + distance air-absorption + dry mechanical action!
  playRealisticGunshot(calMm = 7.62, distMeters = 0, weaponId = null) {
    if (!this.started || this.muted || !this.noiseBuf) return;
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

    // 1. Instantaneous supersonic muzzle whip-crack (0ms — razor transient using crackle buffer!)
    const whip = this._spawnWeaponNoise(t, p.whipDur + 0.015, true, jit);
    if (whip) {
      const wf = this.ctx.createBiquadFilter(); wf.type = "highpass";
      wf.frequency.value = p.whipHz * jit;
      const wg = this.ctx.createGain();
      wg.gain.setValueAtTime(vol * p.whipGain, t);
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
      if (this._weaponGritCurve) sh.curve = this._weaponGritCurve;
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
  }

  // v22.5 SUPERSONIC BULLET WHIZ / N-WAVE CRACK (Routed to weaponDryBus so 3.2kHz masterLP doesn't muffle it!)
  playBulletCrack(veryClose = false) {
    if (!this.started || this.muted || !this.noiseBuf) return;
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
  }

  playTinnitusRing(strength = 0.8) {
    if (!this.started || this.muted) return;
    const now = performance.now();
    if (this._tinnitusCdUntil && now < this._tinnitusCdUntil) return;
    this._tinnitusCdUntil = now + 2600;
    const t = this.ctx.currentTime;
    const dur = 2.6 + Math.min(2.2, strength * 2.0);
    // Headphone-safe realistic high-frequency ear ringing (4.6 kHz subtle sine!)
    const osc = this.ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(4650, t);
    osc.frequency.linearRampToValueAtTime(4480, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(Math.min(0.065, 0.055 * strength), t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  playWastedSting() {
    if (!this.started || this.muted) return;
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
  }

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
  }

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
  }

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
  }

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
  }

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
      // STATION 1: OBLAST SYNTH FM Ã¢â‚¬â€ 6-MINUTE (368s / 1,536-Step / 192-Bar) 4-ACT SYNTHWAVE EPIC!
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
      // STATION 2: ZOLOTOY HARDBASS 104.5 Ã¢â‚¬â€ 97-Second Slavic Donk Club Banger (512 steps!)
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
      // STATION 3: TAIGA NIGHT LO-FI Ã¢â‚¬â€ 93-Second Midnight Jazz Rhodes & Boom-Bap (256 steps!)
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
      // STATION 4: OBLAST SYMPHONY 107.7 Ã¢â‚¬â€ 15.5-MINUTE 5-PIECE PUBLIC-DOMAIN CONCERT!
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

  // Crisp compressed-air tire blowout POP + rapid rubber hiss (when tires are shot out or spike-stripped!)
  playTirePop() {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    // 1. Sub-bass rubber blowout thump
    const osc = this.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(195, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.14);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.38, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(og); og.connect(this.master);
    osc.start(t); osc.stop(t + 0.17);

    // 2. Sharp pressurized air blowout crack + hissing deflate tail
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2400, t);
      bp.frequency.exponentialRampToValueAtTime(950, t + 0.42);
      bp.Q.value = 1.1;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.42, t);
      ng.gain.exponentialRampToValueAtTime(0.09, t + 0.08);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.46);
      src.connect(bp); bp.connect(ng); ng.connect(this.master);
      src.start(t); src.stop(t + 0.48);
    }
  }

  // ============================================================================
  // BEAST-CLASS ENGINE IGNITION STARTER, COLD-START BARK & SHUTDOWN SHUDDER!
  // Archetypes: exotic (V10/V12/F6/VTEC/VR38), muscle (V8/Boxer/2JZ/TB48),
  // heavy_diesel (Tanks/KamAZ/Humvee/MegaCruiser), vintage (Bukhanka), compact
  // ============================================================================
  _classifyStarterArchetype(engSpec, isDiesel = false) {
    const id = (engSpec && engSpec.id) || "";
    if (id === "toro_v12" || id === "toro_v10" || id === "porsche_f6_tt" || id === "hokura_c30a" || id === "nissan_vr38" || id === "toyota_g40e") {
      return "exotic";
    }
    if (id === "rover_ajv8" || id === "subaru_ej257" || id === "toyota_2jz" || id === "nissan_tb48" || id === "mitsu_4g63t") {
      return "muscle";
    }
    if (id === "mdv16_diesel" || id === "d12a_v12" || id === "v84ms_v12" || id === "cat_c13_711" || id === "kamaz_740" || id === "kamaz_7403" || id === "detroit_65v8" || id === "toyota_15b" || id === "deutz_71") {
      return "heavy_diesel";
    }
    if (id === "umz_24") return "vintage";
    return isDiesel ? "diesel" : "compact";
  }

  playEngineStarter(durationSec = 0.80, isDiesel = false, engSpec = null, vehicleId = "", coolantTemp = 65) {
    if (!this.started || this.muted) return;
    const t0 = this.ctx.currentTime;
    const arch = this._classifyStarterArchetype(engSpec, isDiesel);
    const dur = Math.max(0.50, Math.min(1.55, durationSec || (arch === "heavy_diesel" ? 1.15 : (arch === "exotic" ? 0.68 : 0.82))));
    const outEng = this.engineBus || this.master;
    const isCold = (typeof coolantTemp === "number" && coolantTemp < 58);

    // 1. Ignition relay / starter solenoid mechanical CLACK + brief fuel-pump prime hum
    const clickOsc = this.ctx.createOscillator();
    clickOsc.type = "square";
    clickOsc.frequency.setValueAtTime(arch === "heavy_diesel" ? 950 : 1650, t0);
    clickOsc.frequency.exponentialRampToValueAtTime(240, t0 + 0.026);
    const clickG = this.ctx.createGain();
    clickG.gain.setValueAtTime(0.18, t0);
    clickG.gain.exponentialRampToValueAtTime(0.001, t0 + 0.032);
    clickOsc.connect(clickG); clickG.connect(this.master);
    clickOsc.start(t0); clickOsc.stop(t0 + 0.038);

    if (arch === "exotic" || arch === "muscle") {
      const fp = this.ctx.createOscillator();
      fp.type = "sine";
      fp.frequency.setValueAtTime(arch === "exotic" ? 540 : 420, t0);
      fp.frequency.linearRampToValueAtTime(arch === "exotic" ? 590 : 450, t0 + 0.12);
      const fpg = this.ctx.createGain();
      fpg.gain.setValueAtTime(0.001, t0);
      fpg.gain.linearRampToValueAtTime(0.032, t0 + 0.025);
      fpg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.13);
      fp.connect(fpg); fpg.connect(this.master);
      fp.start(t0); fp.stop(t0 + 0.14);
    }

    // 2. Archetype-specific starter-motor cranking strokes (gear-reduction whine + compression lugs!)
    const strokes = arch === "heavy_diesel" ? 6 : (arch === "vintage" ? 5 : (arch === "exotic" ? 5 : (isDiesel ? 5 : 4)));
    const crankSpan = dur * 0.80;
    const strokeDur = crankSpan / strokes;
    const baseWhine = arch === "exotic" ? 410 : (arch === "heavy_diesel" ? 168 : (arch === "vintage" ? 210 : (arch === "muscle" ? 295 : (isDiesel ? 225 : 275))));
    const baseCompHz = arch === "heavy_diesel" ? 54 : (arch === "muscle" ? 72 : (arch === "exotic" ? 96 : (arch === "vintage" ? 68 : 84)));

    for (let i = 0; i < strokes; i++) {
      // Slight vintage/heavy unevenness on first crank strokes
      const jitter = (arch === "vintage" || arch === "heavy_diesel") ? (i === 0 ? 0.02 : (Math.random() - 0.5) * 0.016) : 0;
      const ts = t0 + 0.045 + i * strokeDur + jitter;
      const accel = 1.0 + (i / strokes) * 0.14; // Starter spins faster as oil pressure builds

      // Planetary gear-reduction starter pinion whine
      const wh = this.ctx.createOscillator();
      wh.type = (arch === "exotic") ? "triangle" : "sawtooth";
      wh.frequency.setValueAtTime(baseWhine * accel, ts);
      wh.frequency.linearRampToValueAtTime(baseWhine * 0.78 * accel, ts + strokeDur * 0.44);
      wh.frequency.linearRampToValueAtTime(baseWhine * 1.12 * accel, ts + strokeDur * 0.92);
      const wf = this.ctx.createBiquadFilter();
      wf.type = "bandpass";
      wf.frequency.value = arch === "exotic" ? 1150 : (arch === "heavy_diesel" ? 440 : 690);
      wf.Q.value = arch === "exotic" ? 2.8 : 2.1;
      const wg = this.ctx.createGain();
      wg.gain.setValueAtTime(0.001, ts);
      wg.gain.linearRampToValueAtTime(arch === "exotic" ? 0.13 : 0.15, ts + strokeDur * 0.22);
      wg.gain.exponentialRampToValueAtTime(0.025, ts + strokeDur * 0.95);
      wh.connect(wf); wf.connect(wg); wg.connect(outEng);
      wh.start(ts); wh.stop(ts + strokeDur + 0.01);

      // Cylinder compression lug thump (heavy chest-felt chug!)
      const ch = this.ctx.createOscillator();
      ch.type = (arch === "heavy_diesel" || arch === "muscle") ? "sawtooth" : "triangle";
      ch.frequency.setValueAtTime(baseCompHz * accel, ts);
      ch.frequency.exponentialRampToValueAtTime(Math.max(26, baseCompHz * 0.44), ts + strokeDur * 0.78);
      const chLP = this.ctx.createBiquadFilter();
      chLP.type = "lowpass"; chLP.frequency.value = arch === "heavy_diesel" ? 210 : 320;
      const cg = this.ctx.createGain();
      cg.gain.setValueAtTime(arch === "heavy_diesel" ? 0.34 : (arch === "muscle" ? 0.28 : 0.22), ts);
      cg.gain.exponentialRampToValueAtTime(0.001, ts + strokeDur * 0.86);
      ch.connect(chLP); chLP.connect(cg); cg.connect(outEng);
      ch.start(ts); ch.stop(ts + strokeDur * 0.90);

      // Heavy diesel / vintage metallic ring-gear & compression puff
      if ((arch === "heavy_diesel" || arch === "vintage") && this.noiseBuf) {
        const pn = this.ctx.createBufferSource(); pn.buffer = this.noiseBuf;
        const pbp = this.ctx.createBiquadFilter(); pbp.type = "bandpass"; pbp.frequency.value = arch === "heavy_diesel" ? 320 : 480; pbp.Q.value = 1.6;
        const pg = this.ctx.createGain();
        pg.gain.setValueAtTime(0.001, ts);
        pg.gain.linearRampToValueAtTime(0.11, ts + 0.02);
        pg.gain.exponentialRampToValueAtTime(0.001, ts + strokeDur * 0.72);
        pn.connect(pbp); pbp.connect(pg); pg.connect(outEng);
        pn.start(ts, Math.random() * 1.1, strokeDur * 0.78);
      }
    }

    // 3. AWAKENING THE BEAST — Multi-Layered Cold-Start Ignition Flare & Exhaust Bark!
    const tCatch = t0 + dur * 0.84;
    const isBeast = (arch === "exotic" || arch === "muscle" || arch === "heavy_diesel");
    const flareDur = arch === "exotic" ? 0.72 : (arch === "heavy_diesel" ? 0.92 : (arch === "muscle" ? 0.68 : 0.44));
    const coldBoost = isCold ? 1.18 : 1.0;

    // 3a. Sub-bass chest-punch ignition shockwave
    const subB = this.ctx.createOscillator();
    subB.type = "sine";
    const subStart = arch === "heavy_diesel" ? 42 : (arch === "muscle" ? 56 : (arch === "exotic" ? 72 : 66));
    const subPeak  = arch === "heavy_diesel" ? 68 : (arch === "muscle" ? 112 : (arch === "exotic" ? 162 : 108));
    subB.frequency.setValueAtTime(subStart, tCatch);
    subB.frequency.exponentialRampToValueAtTime(subPeak, tCatch + 0.11);
    subB.frequency.exponentialRampToValueAtTime(subStart * 0.88, tCatch + flareDur);
    const subBG = this.ctx.createGain();
    subBG.gain.setValueAtTime(0.001, tCatch);
    subBG.gain.linearRampToValueAtTime((isBeast ? 0.46 : 0.28) * coldBoost, tCatch + 0.032);
    subBG.gain.exponentialRampToValueAtTime(0.001, tCatch + flareDur);
    subB.connect(subBG); subBG.connect(outEng);
    if (this.exhaustEchoSend && isBeast) subBG.connect(this.exhaustEchoSend);
    subB.start(tCatch); subB.stop(tCatch + flareDur + 0.03);

    // 3b. Dual-oscillator saturated exhaust flare chord (roars up then settles into idle!)
    const bark1 = this.ctx.createOscillator();
    const bark2 = this.ctx.createOscillator();
    bark1.type = "sawtooth";
    bark2.type = (arch === "exotic") ? "sawtooth" : "triangle";
    const b1Start = arch === "exotic" ? 118 : (arch === "heavy_diesel" ? 52 : (arch === "muscle" ? 74 : 84));
    const b1Peak  = arch === "exotic" ? 295 : (arch === "heavy_diesel" ? 96 : (arch === "muscle" ? 168 : 148));
    const b1End   = arch === "exotic" ? 102 : (arch === "heavy_diesel" ? 46 : (arch === "muscle" ? 64 : 72));
    const harmRatio = arch === "exotic" ? 1.503 : (arch === "muscle" ? 1.252 : 1.50);

    bark1.frequency.setValueAtTime(b1Start, tCatch);
    bark1.frequency.exponentialRampToValueAtTime(b1Peak, tCatch + 0.12);
    bark1.frequency.exponentialRampToValueAtTime(b1End, tCatch + flareDur);
    bark2.frequency.setValueAtTime(b1Start * harmRatio, tCatch);
    bark2.frequency.exponentialRampToValueAtTime(b1Peak * harmRatio, tCatch + 0.12);
    bark2.frequency.exponentialRampToValueAtTime(b1End * harmRatio, tCatch + flareDur);

    const bShaper = this.ctx.createWaveShaper();
    bShaper.curve = this._makeAsymmetricSaturation(isBeast ? 13 : 7, 0.34);
    const bf = this.ctx.createBiquadFilter();
    bf.type = "lowpass";
    bf.Q.value = isBeast ? 2.4 : 1.5;
    bf.frequency.setValueAtTime(arch === "exotic" ? 2600 : (arch === "muscle" ? 1650 : (arch === "heavy_diesel" ? 780 : 880)), tCatch + 0.02);
    bf.frequency.exponentialRampToValueAtTime(arch === "exotic" ? 520 : 260, tCatch + flareDur);

    const bg = this.ctx.createGain();
    bg.gain.setValueAtTime(0.001, tCatch);
    bg.gain.linearRampToValueAtTime((arch === "exotic" ? 0.42 : (isBeast ? 0.38 : 0.24)) * coldBoost, tCatch + 0.045);
    bg.gain.exponentialRampToValueAtTime(0.001, tCatch + flareDur);

    bark1.connect(bShaper); bark2.connect(bShaper);
    bShaper.connect(bf); bf.connect(bg); bg.connect(outEng);
    if (this.exhaustEchoSend) bg.connect(this.exhaustEchoSend);
    bark1.start(tCatch); bark2.start(tCatch);
    bark1.stop(tCatch + flareDur + 0.03); bark2.stop(tCatch + flareDur + 0.03);

    // 3c. Explosive tailpipe exhaust gas blast noise on ignition catch!
    if (this.noiseBuf) {
      const blast = this.ctx.createBufferSource();
      blast.buffer = this.noiseBuf;
      const blastBP = this.ctx.createBiquadFilter();
      blastBP.type = "bandpass";
      blastBP.frequency.setValueAtTime(arch === "exotic" ? 860 : (arch === "heavy_diesel" ? 260 : 460), tCatch);
      blastBP.frequency.exponentialRampToValueAtTime(190, tCatch + flareDur * 0.85);
      blastBP.Q.value = 1.1;
      const blastG = this.ctx.createGain();
      blastG.gain.setValueAtTime(0.001, tCatch);
      blastG.gain.linearRampToValueAtTime((isBeast ? 0.34 : 0.16) * coldBoost, tCatch + 0.03);
      blastG.gain.exponentialRampToValueAtTime(0.001, tCatch + flareDur * 0.88);
      blast.connect(blastBP); blastBP.connect(blastG); blastG.connect(outEng);
      if (this.exhaustEchoSend) blastG.connect(this.exhaustEchoSend);
      blast.start(tCatch, Math.random() * 0.9, flareDur * 0.92);
    }

    // 3d. Heavy diesel staggered cylinder cough-catch + injection clatter burst
    if (arch === "heavy_diesel" || arch === "diesel") {
      for (let k = 0; k < 3; k++) {
        const tc = tCatch - 0.12 + k * 0.075;
        if (tc < t0) continue;
        const cl = this.ctx.createBufferSource(); cl.buffer = this.noiseBuf;
        const cbp = this.ctx.createBiquadFilter(); cbp.type = "bandpass"; cbp.frequency.value = 1480 + k * 140; cbp.Q.value = 2.6;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.001, tc);
        cg.gain.linearRampToValueAtTime(0.14, tc + 0.008);
        cg.gain.exponentialRampToValueAtTime(0.001, tc + 0.055);
        cl.connect(cbp); cbp.connect(cg); cg.connect(outEng);
        cl.start(tc, Math.random() * 1.1, 0.065);
      }
    }
  }

  // Realistic Ignition-OFF Compression Shudder, Flywheel Spin-Down & Relay Click!
  playEngineShutdown(engSpec = null, vehicleId = "") {
    if (!this.started || this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const isDiesel = !!(engSpec && engSpec.fuelType === "diesel");
    const arch = this._classifyStarterArchetype(engSpec, isDiesel);
    const outEng = this.engineBus || this.master;

    // 1. Key-off ignition relay click
    const clk = this.ctx.createOscillator();
    clk.type = "square";
    clk.frequency.setValueAtTime(1180, t0);
    clk.frequency.exponentialRampToValueAtTime(260, t0 + 0.018);
    const clkg = this.ctx.createGain();
    clkg.gain.setValueAtTime(0.11, t0);
    clkg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.022);
    clk.connect(clkg); clkg.connect(this.master);
    clk.start(t0); clk.stop(t0 + 0.025);

    // 2. Decelerating compression shudder ("chug... chug... thump")
    const chugs = (arch === "heavy_diesel" || arch === "vintage") ? 4 : 3;
    let cursor = t0 + 0.03;
    for (let i = 0; i < chugs; i++) {
      const gap = 0.075 + i * 0.045;
      const decay = Math.pow(0.74, i);
      const osc = this.ctx.createOscillator();
      osc.type = isDiesel ? "sawtooth" : "triangle";
      const startF = (arch === "heavy_diesel" ? 66 : (arch === "exotic" ? 105 : 82)) * (1.0 - i * 0.16);
      osc.frequency.setValueAtTime(startF, cursor);
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, startF * 0.45), cursor + gap * 0.9);
      const lp = this.ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = isDiesel ? 280 : 340;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, cursor);
      g.gain.linearRampToValueAtTime((isDiesel ? 0.26 : 0.18) * decay, cursor + 0.014);
      g.gain.exponentialRampToValueAtTime(0.001, cursor + gap * 0.95);
      osc.connect(lp); lp.connect(g); g.connect(outEng);
      osc.start(cursor); osc.stop(cursor + gap);
      cursor += gap;
    }

    // 3. Brief intake/belt vacuum sigh spin-down
    if (this.noiseBuf) {
      const sigh = this.ctx.createBufferSource(); sigh.buffer = this.noiseBuf;
      const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
      bp.frequency.setValueAtTime(620, t0 + 0.04);
      bp.frequency.exponentialRampToValueAtTime(160, t0 + 0.48);
      bp.Q.value = 1.6;
      const sg = this.ctx.createGain();
      sg.gain.setValueAtTime(0.001, t0 + 0.04);
      sg.gain.linearRampToValueAtTime(0.075, t0 + 0.09);
      sg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.50);
      sigh.connect(bp); bp.connect(sg); sg.connect(outEng);
      sigh.start(t0 + 0.04, Math.random() * 1.1, 0.52);
    }
  }

  // ============================================================================
  // PARKED HOT-CAR AFTERLIFE: Thermal Exhaust/Manifold/Brake Metal Cooling Ticks
  // ("tink... tink-tink... ping") + Electric Radiator After-Run Cooling Fan!
  // ============================================================================
  _playMetalCoolingTick(heatFrac = 0.5, distAtten = 1.0) {
    if (!this.started || this.muted || !this.ctx || distAtten <= 0.03) return;
    const t = this.ctx.currentTime;
    // Choose a hot metallic component resonance (exhaust header, catalytic converter shield, turbo housing, brake rotor)
    const profiles = [
      { f1: 2420, f2: 4380, dur: 0.044, gain: 0.115 }, // thin stainless heatshield "tink"
      { f1: 3180, f2: 5260, dur: 0.034, gain: 0.100 }, // catalytic converter crisp "tick"
      { f1: 1840, f2: 3420, dur: 0.058, gain: 0.125 }, // cast iron exhaust manifold "ping"
      { f1: 2790, f2: 4820, dur: 0.040, gain: 0.105 }, // hot brake rotor / caliper "tink"
    ];
    const p = profiles[Math.floor(Math.random() * profiles.length)];
    const jitter = 0.90 + Math.random() * 0.22;
    const vol = p.gain * (0.55 + heatFrac * 0.65) * distAtten * (this.ambientVol !== undefined ? Math.max(0.55, this.ambientVol) : 1.0);

    // Route through mechBus (bypasses 3.2kHz masterLP) so metallic ticks stay crystal-clear & audible!
    const dest = this.mechBus || this.compressor || this.master;

    const o1 = this.ctx.createOscillator(); o1.type = "sine";
    o1.frequency.setValueAtTime(p.f1 * jitter, t);
    const o2 = this.ctx.createOscillator(); o2.type = "sine";
    o2.frequency.setValueAtTime(p.f2 * jitter, t);

    const g1 = this.ctx.createGain();
    g1.gain.setValueAtTime(0.0001, t);
    g1.gain.linearRampToValueAtTime(vol, t + 0.0014);
    g1.gain.exponentialRampToValueAtTime(0.0001, t + p.dur);

    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(vol * 0.58, t + 0.0011);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + p.dur * 0.72);

    o1.connect(g1); g1.connect(dest);
    o2.connect(g2); g2.connect(dest);
    o1.start(t); o2.start(t);
    o1.stop(t + p.dur + 0.005); o2.stop(t + p.dur * 0.75 + 0.005);
  }

  _updateParkedCarAfterlife(dt, running, onFoot, envOpts) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const egt = (envOpts && typeof envOpts.egtTemp === "number") ? envOpts.egtTemp : 45;
    const coolant = (envOpts && typeof envOpts.coolantTemp === "number") ? envOpts.coolantTemp : 32;
    const brakeHeat = (envOpts && typeof envOpts.brakeHeat === "number") ? envOpts.brakeHeat : 0;
    const dist = (envOpts && typeof envOpts.distToCar === "number") ? envOpts.distToCar : (onFoot ? 10 : 0);
    const inCockpit = !!(envOpts && envOpts.inCockpitCam && !onFoot);

    // Distance falloff (audible up to ~18m when standing near your parked car, softer inside closed cockpit)
    const distAtten = onFoot
      ? Math.max(0, Math.pow(Math.max(0, 1.0 - dist / 18.0), 1.5))
      : (inCockpit ? 0.42 : 0.92);

    // 1. Electric Radiator After-Run Fan (runs softly when engine is OFF and coolant is hot > 86°C)
    if (this.afterFanGain && this.afterFanOsc && this.afterFanBP) {
      if (!running && coolant > 86 && distAtten > 0.04) {
        const fanFrac = Math.min(1.0, (coolant - 86) / 26);
        this.afterFanOsc.frequency.setTargetAtTime(92 + fanFrac * 44, t, 0.25);
        this.afterFanBP.frequency.setTargetAtTime(320 + fanFrac * 220, t, 0.25);
        this.afterFanGain.gain.setTargetAtTime((0.024 + fanFrac * 0.048) * distAtten, t, 0.35);
      } else {
        this.afterFanGain.gain.setTargetAtTime(0.0, t, 0.45);
      }
    }

    // 2. Thermal Metal Exhaust/Manifold/Brake Cooling Ticks ("tink... tink-tink... ping")
    // Audible whenever the engine is OFF (or very softly while idling stationary & hot)
    const egtHeat = Math.max(0, Math.min(1.0, (egt - 68) / 360));
    const totalHeat = Math.max(egtHeat, brakeHeat * 0.85);
    if (!running && totalHeat > 0.04 && distAtten > 0.04) {
      this.coolTickTimer -= dt;
      if (this.coolTickTimer <= 0) {
        this._playMetalCoolingTick(totalHeat, distAtten);
        // Occasional quick double-tick ("tink-tink") when metal is very hot!
        if (totalHeat > 0.35 && Math.random() < 0.32) {
          setTimeout(() => {
            if (this.started && !this.muted) this._playMetalCoolingTick(totalHeat * 0.85, distAtten * 0.85);
          }, 85 + Math.random() * 140);
        }
        // Hotter metal ticks faster (~0.45–1.3s); cooler metal spaces out to sparse atmospheric pings (~2.2–6.0s)
        const minGap = 0.38 + (1.0 - totalHeat) * 2.1;
        const maxGap = 1.25 + (1.0 - totalHeat) * 4.4;
        this.coolTickTimer = minGap + Math.random() * (maxGap - minGap);
      }
    } else if (running) {
      this.coolTickTimer = 0.55 + Math.random() * 0.65;
    }
  }

  // ============================================================================
  // MECHANICAL DRIVING GLUE: Gear Shifts, Suspension Thumps, Handbrake Ratchet!
  // Routed via mechBus (loud & crisp above engine, extra clear in Cockpit Cam!)
  // ============================================================================
  playGearShift(fromGear, toGear, throttle = 0.5, engSpec = null, vehicleId = "") {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const outMech = this.mechBus || this.master;
    const outEng = this.engineBus || this.master;
    const cabBoost = this.inCockpitAudio ? 1.38 : 1.0;
    const isDiesel = !!(engSpec && engSpec.fuelType === "diesel");
    const arch = this._classifyStarterArchetype(engSpec, isDiesel);
    const isUp = toGear > fromGear;
    const isSport = (arch === "exotic" || arch === "muscle");
    const isHeavy = (arch === "heavy_diesel" || arch === "vintage");

    // 1. Punchy mechanical gearbox synchro/lever CLUNK + driveline thump
    const clunk = this.ctx.createOscillator();
    clunk.type = "triangle";
    clunk.frequency.setValueAtTime(isHeavy ? 145 : (isSport ? 235 : 185), t);
    clunk.frequency.exponentialRampToValueAtTime(isHeavy ? 38 : 54, t + 0.085);
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime((isHeavy ? 0.52 : (isSport ? 0.34 : 0.36)) * cabBoost, t);
    cg.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
    clunk.connect(cg); cg.connect(outMech);
    clunk.start(t); clunk.stop(t + 0.10);

    // Crisp metallic shift-gate linkage click-clack (2-stage gate throw!)
    if (this.noiseBuf) {
      for (const [off, fHz, amp] of [[0.0, isHeavy ? 860 : 1650, isHeavy ? 0.28 : 0.20], [0.038, isHeavy ? 620 : 1220, isHeavy ? 0.24 : 0.16]]) {
        const lk = this.ctx.createBufferSource(); lk.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.value = fHz; bp.Q.value = 2.6;
        const lg = this.ctx.createGain();
        lg.gain.setValueAtTime(amp * cabBoost, t + off);
        lg.gain.exponentialRampToValueAtTime(0.001, t + off + 0.042);
        lk.connect(bp); bp.connect(lg); lg.connect(outMech);
        lk.start(t + off, Math.random() * 1.1, 0.05);
      }
    }

    // 2. Sporty DCT/Sequential Upshift Exhaust BRAP under hard throttle!
    if (isUp && isSport && throttle > 0.52) {
      const brap = this.ctx.createOscillator();
      brap.type = "sawtooth";
      brap.frequency.setValueAtTime(arch === "exotic" ? 195 : 132, t + 0.01);
      brap.frequency.exponentialRampToValueAtTime(arch === "exotic" ? 96 : 64, t + 0.13);
      const blp = this.ctx.createBiquadFilter(); blp.type = "lowpass"; blp.frequency.value = arch === "exotic" ? 1650 : 1050;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.001, t + 0.01);
      bg.gain.linearRampToValueAtTime(0.36 * Math.min(1.0, throttle), t + 0.025);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      brap.connect(blp); blp.connect(bg); bg.connect(outEng);
      if (this.exhaustEchoSend) bg.connect(this.exhaustEchoSend);
      brap.start(t + 0.01); brap.stop(t + 0.15);
    }
    // 3. Crisp downshift rev-match bark on sporty cars
    if (!isUp && toGear > 0 && isSport) {
      this.playExhaustPop(0.55, arch === "muscle");
    }
  }

  playSuspensionThump(intensity = 0.5, isHeavy = false) {
    if (!this.started || this.muted || !this.ctx || this.suspThumpCd > 0) return;
    this.suspThumpCd = 0.10;
    const t = this.ctx.currentTime;
    const outMech = this.mechBus || this.master;
    const cabBoost = this.inCockpitAudio ? 1.45 : 1.08;
    const imp = Math.max(0.22, Math.min(1.0, intensity));

    // Deep chest-felt rubber tire & shock absorber compression thump
    const th = this.ctx.createOscillator();
    th.type = "sine";
    th.frequency.setValueAtTime(isHeavy ? 82 : 108, t);
    th.frequency.exponentialRampToValueAtTime(isHeavy ? 26 : 34, t + 0.14);
    const tg = this.ctx.createGain();
    tg.gain.setValueAtTime(0.001, t);
    tg.gain.linearRampToValueAtTime((isHeavy ? 0.58 : 0.44) * imp * cabBoost, t + 0.010);
    tg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    th.connect(tg); tg.connect(outMech);
    th.start(t); th.stop(t + 0.17);

    // Secondary chassis/subframe low-mid knock + spring/bushing creak
    if (this.noiseBuf) {
      const nk = this.ctx.createBufferSource(); nk.buffer = this.noiseBuf;
      const nbp = this.ctx.createBiquadFilter(); nbp.type = "bandpass";
      nbp.frequency.setValueAtTime(isHeavy ? 185 : 240, t);
      nbp.Q.value = 1.4;
      const nkg = this.ctx.createGain();
      nkg.gain.setValueAtTime(0.001, t);
      nkg.gain.linearRampToValueAtTime(0.24 * imp * cabBoost, t + 0.008);
      nkg.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      nk.connect(nbp); nbp.connect(nkg); nkg.connect(outMech);
      nk.start(t, Math.random() * 1.0, 0.12);

      if (imp > 0.34) {
        const cr = this.ctx.createBufferSource(); cr.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.setValueAtTime(460 + Math.random() * 240, t);
        bp.Q.value = 3.2;
        const cg = this.ctx.createGain();
        cg.gain.setValueAtTime(0.001, t + 0.01);
        cg.gain.linearRampToValueAtTime(0.14 * imp * cabBoost, t + 0.038);
        cg.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
        cr.connect(bp); bp.connect(cg); cg.connect(outMech);
        cr.start(t + 0.01, Math.random() * 1.0, 0.19);
      }
    }
  }

  playHandbrake(engaged = true) {
    if (!this.started || this.muted || !this.ctx) return;
    const t0 = this.ctx.currentTime;
    const outMech = this.mechBus || this.master;
    const cabBoost = this.inCockpitAudio ? 1.42 : 1.05;
    if (engaged) {
      // Iconic loud mechanical steel ratchet zip ("KRRRRK!")
      const teeth = 6;
      for (let i = 0; i < teeth; i++) {
        const ts = t0 + i * 0.020;
        const o = this.ctx.createOscillator();
        o.type = "square";
        o.frequency.setValueAtTime(1780 + i * 125, ts);
        o.frequency.exponentialRampToValueAtTime(580, ts + 0.014);
        const bp = this.ctx.createBiquadFilter(); bp.type = "bandpass";
        bp.frequency.value = 2100 + i * 100; bp.Q.value = 2.0;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.24 * cabBoost, ts);
        g.gain.exponentialRampToValueAtTime(0.001, ts + 0.017);
        o.connect(bp); bp.connect(g); g.connect(outMech);
        o.start(ts); o.stop(ts + 0.020);
      }
    } else {
      // Crisp handbrake release button clack + cable thump
      const o = this.ctx.createOscillator();
      o.type = "triangle";
      o.frequency.setValueAtTime(580, t0);
      o.frequency.exponentialRampToValueAtTime(130, t0 + 0.055);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.32 * cabBoost, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.062);
      o.connect(g); g.connect(outMech);
      o.start(t0); o.stop(t0 + 0.068);
    }
  }

  // Zero-GC 3-Voice Spatialized Per-Vehicle NPC Engine Audio (Uses real vehicle engine profiles!)
  _ensureNpcVoices(t) {
    if (this._npcVoices) return this._npcVoices;
    this._npcVoices = [];
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = "sawtooth"; osc.frequency.setValueAtTime(72, t);
      const harm = this.ctx.createOscillator();
      harm.type = "sawtooth"; harm.frequency.setValueAtTime(144, t);
      const sub = this.ctx.createOscillator();
      sub.type = "triangle"; sub.frequency.setValueAtTime(38, t);
      const harmG = this.ctx.createGain();
      harmG.gain.setValueAtTime(0.45, t);
      const subG = this.ctx.createGain();
      subG.gain.setValueAtTime(0.55, t);
      const lp = this.ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.setValueAtTime(520, t); lp.Q.value = 1.6;
      const bp = this.ctx.createBiquadFilter();
      bp.type = "peaking"; bp.frequency.setValueAtTime(420, t); bp.Q.value = 1.4; bp.gain.setValueAtTime(4.5, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      const panner = (typeof this.ctx.createStereoPanner === "function") ? this.ctx.createStereoPanner() : null;

      osc.connect(lp);
      harm.connect(harmG); harmG.connect(lp);
      sub.connect(subG); subG.connect(lp);
      lp.connect(bp);
      if (panner) {
        bp.connect(panner);
        panner.connect(g);
      } else {
        bp.connect(g);
      }
      g.connect(this.engineBus || this.compressor || this.master);
      osc.start(t); harm.start(t); sub.start(t);
      this._npcVoices.push({ osc, harm, sub, harmG, subG, lp, bp, panner, gain: g, lastVid: null });
    }
    return this._npcVoices;
  }

  updateNpcTrafficAudio(sourcesOrDist, listenerYawOrSpd = 0, legacySport = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    const voices = this._ensureNpcVoices(t);

    // Backward-compatible wrapper if called with (dist, spd, isSport)
    let list = null;
    let listenerYaw = 0;
    if (Array.isArray(sourcesOrDist)) {
      list = sourcesOrDist;
      listenerYaw = listenerYawOrSpd || 0;
    } else if (Number.isFinite(sourcesOrDist) && sourcesOrDist < 88) {
      list = [{ dist: sourcesOrDist, spd: listenerYawOrSpd || 0, vid: legacySport ? "gtr_r35" : "hilux", dx: 0, dz: sourcesOrDist }];
    }

    const cosY = Math.cos(listenerYaw), sinY = Math.sin(listenerYaw);
    for (let i = 0; i < voices.length; i++) {
      const v = voices[i];
      const src = (list && i < list.length) ? list[i] : null;
      if (!src || !Number.isFinite(src.dist) || src.dist >= 88) {
        v.gain.gain.setTargetAtTime(0.0001, t, 0.12);
        continue;
      }

      const vid = src.vid || null;
      const vehSpec = (vid && KK.VEHICLES && KK.VEHICLES[vid]) ? KK.VEHICLES[vid] : null;
      const engId = src.engId || (vehSpec ? vehSpec.stockEngineId : null);
      const engSpec = (engId && KK.ENGINES && KK.ENGINES[engId]) ? KK.ENGINES[engId] : null;
      const ch = (this._getEngineCharacter && engSpec) ? this._getEngineCharacter(engSpec, vid) : null;

      // Apply vehicle-specific oscillator waveforms when slot switches vehicle type
      if (v.lastVid !== vid) {
        v.lastVid = vid;
        const w1 = (ch && ch.bodyWave) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.bodyWave) || "sawtooth";
        const w2 = (ch && ch.growlWave) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.growlWave) || "sawtooth";
        const wSub = (ch && ch.subWave) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.subWave) || "triangle";
        if (v.osc.type !== w1) v.osc.type = w1;
        if (v.harm.type !== w2) v.harm.type = w2;
        if (v.sub.type !== wSub) v.sub.type = wSub;
      }

      const spd = Math.max(0, Math.abs(src.spd || 0));
      const idleRpm = (engSpec && engSpec.idleRpm) || 750;
      const redline = (engSpec && engSpec.redlineRpm) || 6200;
      const isDiesel = !!(engSpec && engSpec.fuelType === "diesel");
      // Virtual gear cadence so passing NPC cars rev & shift realistically!
      const gearStep = isDiesel ? 8.5 : (redline >= 7500 ? 13.5 : 10.5);
      const gearFrac = spd < 1.2 ? 0 : ((spd % gearStep) / gearStep);
      const rpmNorm = Math.min(1.0, Math.max(0.04, (spd < 1.2 ? 0.06 : (0.24 + gearFrac * 0.56 + Math.min(0.25, spd / 55)))));
      const estRpm = idleRpm + rpmNorm * (redline - idleRpm);

      // Derive fundamental frequency from actual engine character + cylinder/pitch profile
      const pitchScale = (ch && ch.pitchScale) || (redline >= 8000 ? 1.38 : (isDiesel ? 0.64 : 1.0));
      const bodyMult = (engSpec && engSpec.soundProfile && engSpec.soundProfile.bodyMult) || (isDiesel ? 0.72 : 1.0);
      const growlMult = (engSpec && engSpec.soundProfile && engSpec.soundProfile.growlMult) || (redline >= 7500 ? 2.02 : 1.52);
      const subMult = (engSpec && engSpec.soundProfile && engSpec.soundProfile.subMult) || 0.5;

      const baseHz = Math.max(28, Math.min(440, (estRpm / 60) * 1.35 * pitchScale * bodyMult));
      const harmHz = Math.min(980, baseHz * growlMult);
      const subHz = Math.max(22, Math.min(220, baseHz * subMult));

      const prox = Math.max(0, 1.0 - src.dist / 88.0);
      const spdBoost = 0.42 + Math.min(1.0, spd / 24.0) * 0.58;
      const volScale = (redline >= 7800 ? 0.34 : (isDiesel ? 0.30 : 0.24));
      const vol = Math.pow(prox, 1.45) * spdBoost * volScale;

      v.osc.frequency.setTargetAtTime(baseHz, t, 0.055);
      v.harm.frequency.setTargetAtTime(harmHz, t, 0.055);
      v.sub.frequency.setTargetAtTime(subHz, t, 0.055);

      const lpTarget = isDiesel
        ? (260 + prox * 620 + rpmNorm * 320)
        : (redline >= 7500 ? (620 + prox * 1850 + rpmNorm * 950) : (360 + prox * 980 + rpmNorm * 520));
      v.lp.frequency.setTargetAtTime(lpTarget, t, 0.055);
      const formantHz = (ch && ch.formantFreq) || (isDiesel ? 220 : (redline >= 7500 ? 680 : 390));
      v.bp.frequency.setTargetAtTime(formantHz + rpmNorm * 240, t, 0.06);
      v.harmG.gain.setTargetAtTime(redline >= 7500 ? 0.58 : (isDiesel ? 0.34 : 0.44), t, 0.06);
      v.subG.gain.setTargetAtTime(isDiesel ? 0.78 : 0.48, t, 0.06);

      if (v.panner && src.dist > 0.5) {
        // Right-hand vector projection for stereo panning
        const rightProj = ((src.dx || 0) * (-cosY) + (src.dz || 0) * sinY) / src.dist;
        v.panner.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, rightProj)), t, 0.06);
      }
      v.gain.gain.setTargetAtTime(vol, t, 0.055);
    }
  }
};
