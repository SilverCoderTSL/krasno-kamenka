// ============================================================================
// js/cryptids/wraith_audio.js — ANOMALY-09: "Plakuchiy" Procedural Horror Audio
// Upgraded: Respects gameAudio.muted, zero orphan AudioContexts, built-in
// DynamicsCompressorNode limiter (zero digital clipping), distance attenuation
// on all sounds, and dossier-faithful 310/329Hz + 920Hz formant Banshee Wail!
// ============================================================================
window.KK = window.KK || {};

KK.PlakuchiyAudio = class PlakuchiyAudio {
  constructor(gameAudio) {
    this.gameAudio = gameAudio || null;
    this.ctx = null;
    this._noiseBuf = null;
    this._limiter = null;
    this._limiterCtx = null;
  }

  _ensureCtx() {
    if (this.gameAudio && this.gameAudio.muted) return null;
    const gCtx = this.gameAudio && this.gameAudio.ctx;
    if (!gCtx) return null; // Never spawn an orphan AudioContext that bypasses game mute/master!
    if (this.ctx !== gCtx) {
      this.ctx = gCtx;
      this._noiseBuf = null;
      this._limiter = null;
    }
    if (this.ctx.state === "suspended") {
      try { this.ctx.resume(); } catch (_) {}
    }
    if (!this._noiseBuf) {
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 2, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this._noiseBuf = buf;
    }
    return this.ctx;
  }

  _dest() {
    if (!this.ctx || !this.gameAudio || this.gameAudio.muted) return null;
    const master = this.gameAudio.master || this.ctx.destination;
    if (!master) return null;
    if (!this._limiter || this._limiterCtx !== this.ctx) {
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 10;
      comp.attack.value = 0.003;
      comp.release.value = 0.14;
      comp.connect(master);
      this._limiter = comp;
      this._limiterCtx = this.ctx;
    }
    return this._limiter;
  }

  playWetThroatBurst(intensity = 0.5, isSob = false, distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.02) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.42, (0.14 + intensity * 0.22) * distAtten);

    // Filtered noise formant (wet ragged inhale/sob)
    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(isSob ? 520 : 340, now);
    bp.frequency.exponentialRampToValueAtTime(isSob ? 260 : 780, now + (isSob ? 0.55 : 0.35));
    bp.Q.value = isSob ? 6.5 : 4.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isSob ? 0.65 : 0.42));

    src.connect(bp); bp.connect(g); g.connect(out);
    src.start(now); src.stop(now + 0.7);

    // Hollow sub-vocal groan
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(isSob ? 168 : 92, now);
    osc.frequency.exponentialRampToValueAtTime(isSob ? 112 : 58, now + 0.45);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.001, now);
    og.gain.linearRampToValueAtTime(vol * 0.36, now + 0.05);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(og); og.connect(out);
    osc.start(now); osc.stop(now + 0.5);
  }

  // Dossier-Faithful Phase 4 Dissonant Dual-Voice Banshee Wail (310 Hz + 329 Hz + 920 Hz Formant)
  playBansheeWail(distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.03) return;
    const now = ctx.currentTime;
    const vol = Math.min(0.32, 0.28 * distAtten);

    const formant = ctx.createBiquadFilter();
    formant.type = "bandpass";
    formant.frequency.setValueAtTime(920, now);
    formant.frequency.exponentialRampToValueAtTime(1180, now + 0.35);
    formant.frequency.exponentialRampToValueAtTime(760, now + 1.15);
    formant.Q.value = 3.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.001, now + 1.25);

    formant.connect(env);
    env.connect(out);

    for (const baseF of [310, 329]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(baseF, now);
      osc.frequency.linearRampToValueAtTime(baseF * 1.18, now + 0.42);
      osc.frequency.exponentialRampToValueAtTime(baseF * 0.78, now + 1.2);
      osc.connect(formant);
      osc.start(now);
      osc.stop(now + 1.28);
    }
  }

  playIgnitionKillSound(distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.02) return;
    const now = ctx.currentTime;
    const att = Math.max(0.15, Math.min(1.0, distAtten));

    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.28 * att, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(g); g.connect(out);
    osc.start(now); osc.stop(now + 0.62);

    const n = ctx.createBufferSource();
    n.buffer = this._noiseBuf;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1400;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.24 * att, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    n.connect(hp); hp.connect(ng); ng.connect(out);
    n.start(now); n.stop(now + 0.25);
  }

  playFingerSnapSound(fingersLeft, distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.02) return;
    const now = ctx.currentTime;
    const att = Math.max(0.15, Math.min(1.0, distAtten));

    const n = ctx.createBufferSource();
    n.buffer = this._noiseBuf;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1800 + (5 - fingersLeft) * 240;
    bp.Q.value = 3.0;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.32 * att, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    n.connect(bp); bp.connect(ng); ng.connect(out);
    n.start(now); n.stop(now + 0.11);

    const sub = ctx.createOscillator();
    sub.type = "sine";
    const startF = Math.max(32, 66 - (5 - fingersLeft) * 6.5);
    sub.frequency.setValueAtTime(startF, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.52);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.34 * att, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    sub.connect(sg); sg.connect(out);
    sub.start(now); sub.stop(now + 0.58);
  }

  playFootfallThud(speedNorm = 0.5, distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.03) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(75 + speedNorm * 35, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(Math.min(0.32, (0.12 + speedNorm * 0.18) * distAtten), now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g); g.connect(out);
    osc.start(now); osc.stop(now + 0.18);
  }

  playJumpscareStinger(distAtten = 1.0) {
    const ctx = this._ensureCtx();
    const out = this._dest();
    if (!ctx || !out || distAtten <= 0.02) return;
    const now = ctx.currentTime;
    const att = Math.max(0.15, Math.min(1.0, distAtten));
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2600, now);
    lp.frequency.exponentialRampToValueAtTime(720, now + 0.68);
    lp.connect(out);
    for (const freq of [185, 277, 587, 830]) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.65);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11 * att, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(g); g.connect(lp);
      osc.start(now); osc.stop(now + 0.70);
    }
  }
};
