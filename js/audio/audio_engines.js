// ============================================================================
// js/audio/audio_engines.js — Ground Vehicle Engine Synthesis, Turbo/BOV, Starters, Tires, Gears & NPC Traffic Audio
// ============================================================================
window.KK = window.KK || {};

Object.assign(KK.AudioEngine.prototype, {
  // Safe random buffer start offset so short noise buffers never clip or play silently
  _noiseOffset(dur = 0.25) {
    if (!this.noiseBuf || !this.noiseBuf.duration) return 0;
    const maxOff = Math.max(0, this.noiseBuf.duration - Math.max(0.05, dur) - 0.02);
    return maxOff > 0 ? Math.random() * maxOff : 0;
  },

  // ============================================================================
  // v8.1 BESPOKE FLEET ENGINE PERSONALITIES (24+ Distinct Engines & Chassis!)
  // Includes Dual Exhaust Formants, FM Combustion Grit, Gearbox/Portal Whine,
  // Viscous Cooling Fan Roar, Supercharger/Hybrid Inverter & Exhaust Echo Send!
  // ============================================================================
  _getEngineCharacter(engSpec, vehicleId = "") {
    const id = (engSpec && engSpec.id) || "";
    const vid = vehicleId || "";
    const isDiesel = !!(engSpec && engSpec.fuelType === "diesel");

    // 1. Lamborghini Huracán EVO 5.2L NA V10 (`toro_v10`)
    if (id === "toro_v10") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.25, overtoneMult: 2.502,
        subLvl: 0.72, bodyLvl: 0.74, growlLvl: 0.64, overtoneLvl: 0.40,
        formantBase: 345, formantSpan: 780, formantQ: 2.4, formantDb: 11.8,
        formant2Base: 1380, formant2Span: 1200, formant2Q: 2.6, formant2Db: 9.0,
        filterBase: 280, filterMax: 4400, filterQ: 1.9,
        wobbleWave: "sine", wobbleHz: 8.5, wobbleAmt: 0.16,
        gritAmt: 9.5, gritHighBoost: 14.0, gritHz: 110,
        clatterLvl: 0.018, clatterHz: 2400, gearWhine: 0.024, gearPitch: 1.35, fanLvl: 0.0,
        warmth: 13, airLvl: 0.14, popChance: 0.96, popDeep: true, echoSend: 0.95,
        gainBoost: 1.36, highRpmRoar: 0.76
      };
    }
    // 1B. 2015 Dagger Adder VX-1 GTS 8.4L OHV 90° Odd-Fire Side-Pipe V10 (`dagger_v10_84`)
    if (id === "dagger_v10_84") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.252, overtoneMult: 2.506,
        subLvl: 1.08, bodyLvl: 0.78, growlLvl: 0.68, overtoneLvl: 0.28,
        formantBase: 205, formantSpan: 580, formantQ: 2.2, formantDb: 13.0,
        formant2Base: 880, formant2Span: 860, formant2Q: 2.2, formant2Db: 7.6,
        filterBase: 210, filterMax: 2800, filterQ: 1.8,
        wobbleWave: "sine", wobbleHz: 11.5, wobbleAmt: 0.30,
        gritAmt: 18.5, gritHighBoost: 20.0, gritHz: 92,
        clatterLvl: 0.022, clatterHz: 2150, gearWhine: 0.022, gearPitch: 1.18, fanLvl: 0.0,
        warmth: 16, airLvl: 0.155, popChance: 1.0, popDeep: true, echoSend: 0.96,
        gainBoost: 1.48, highRpmRoar: 0.80
      };
    }
    // 2. Lamborghini Aventador SVJ 6.5L NA V12 (`toro_v12`)
    if (id === "toro_v12") {
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 3.008,
        subLvl: 0.66, bodyLvl: 0.78, growlLvl: 0.68, overtoneLvl: 0.44,
        formantBase: 390, formantSpan: 920, formantQ: 2.6, formantDb: 12.2,
        formant2Base: 1750, formant2Span: 1450, formant2Q: 2.8, formant2Db: 9.6,
        filterBase: 310, filterMax: 4900, filterQ: 2.0,
        wobbleWave: "sine", wobbleHz: 5.8, wobbleAmt: 0.10,
        gritAmt: 7.5, gritHighBoost: 11.0, gritHz: 125,
        clatterLvl: 0.020, clatterHz: 2600, gearWhine: 0.032, gearPitch: 1.48, fanLvl: 0.0,
        warmth: 14, airLvl: 0.16, popChance: 1.0, popDeep: true, echoSend: 1.00,
        gainBoost: 1.45, highRpmRoar: 0.90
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
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.495, overtoneMult: 2.502,
        subLvl: 0.74, bodyLvl: 0.60, growlLvl: 0.48, overtoneLvl: 0.30,
        formantBase: 320, formantSpan: 720, formantQ: 2.3, formantDb: 10.5,
        formant2Base: 1180, formant2Span: 980, formant2Q: 2.3, formant2Db: 7.4,
        filterBase: 265, filterMax: 3400, filterQ: 1.85,
        wobbleWave: "sine", wobbleHz: 5.5, wobbleAmt: 0.14,
        gritAmt: 14.5, gritHighBoost: 13.0, gritHz: 102,
        clatterLvl: 0.012, clatterHz: 2100, gearWhine: 0.044, gearPitch: 1.44, fanLvl: 0.0,
        warmth: 12, airLvl: 0.11, popChance: 0.94, popDeep: true, echoSend: 0.88,
        gainBoost: 1.26, highRpmRoar: 0.50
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
    // 10. Nissan Patrol Y61 Super Safari 4.8L TB48DE (`nissan_tb48` — SPLIT FROM JEEP!)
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
    // 11. Jeep Wrangler Rubicon 3.6L Pentastar V6 (`jeep_36v6` — SPLIT FROM PATROL!)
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
    // 13. Land Cruiser 100 Frontier GXR 4.5L V8 (`toyota_1vd` — SPLIT FROM HUMVEE/KAMAZ!)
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
    // 15. 1968 UAZ-452 Bukhanka 2.4L Carb OHV I4 (`umz_24` — MAXIMUM VINTAGE GRIT!)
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
    // 18. Toyota Mega Cruiser BXD20 4.1L 15B-FTE (`toyota_15b` — LOUD PORTAL-HUB WHINE!)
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
    // 22B. ValFord & Bowline Bespoke Voices (Punchier American V8s: Corsair SS, Stallion GT, Silvano 1500, V-150)
    if (id === "bowline_62v8") {
      const isCoupe = (vid === "corsair_ss");
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: isCoupe ? 1.504 : 1.016, overtoneMult: isCoupe ? 2.504 : 1.50,
        subLvl: isCoupe ? 1.02 : 1.06, bodyLvl: isCoupe ? 0.82 : 0.68, growlLvl: isCoupe ? 0.70 : 0.54, overtoneLvl: isCoupe ? 0.44 : 0.30,
        formantBase: isCoupe ? 265 : 180, formantSpan: isCoupe ? 760 : 410, formantQ: isCoupe ? 2.5 : 2.2, formantDb: isCoupe ? 13.4 : 11.4,
        formant2Base: isCoupe ? 1120 : 760, formant2Span: isCoupe ? 1080 : 560, formant2Q: 2.2, formant2Db: isCoupe ? 8.8 : 5.6,
        filterBase: isCoupe ? 235 : 175, filterMax: isCoupe ? 3950 : 2050, filterQ: isCoupe ? 1.95 : 1.65,
        wobbleWave: "sine", wobbleHz: isCoupe ? 10.2 : 8.8, wobbleAmt: isCoupe ? 0.42 : 0.35,
        gritAmt: isCoupe ? 22.0 : 18.5, gritHighBoost: isCoupe ? 17.5 : 9.5, gritHz: isCoupe ? 88 : 74,
        clatterLvl: isCoupe ? 0.016 : 0.028, clatterHz: 1850, gearWhine: isCoupe ? 0.024 : 0.018, gearPitch: isCoupe ? 1.20 : 0.96, fanLvl: isCoupe ? 0.018 : 0.068,
        warmth: isCoupe ? 16 : 14, airLvl: isCoupe ? 0.15 : 0.10, popChance: isCoupe ? 0.96 : 0.32, popDeep: true, echoSend: isCoupe ? 0.95 : 0.64,
        gainBoost: isCoupe ? 1.52 : 1.34, highRpmRoar: isCoupe ? 0.82 : 0.28
      };
    }
    if (id === "valford_50v8") {
      const isCoupe = (vid === "stallion_gt");
      return {
        subWave: "sine", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: isCoupe ? 1.502 : 1.015, overtoneMult: isCoupe ? 2.998 : 1.50,
        subLvl: isCoupe ? 0.92 : 0.96, bodyLvl: isCoupe ? 0.80 : 0.66, growlLvl: isCoupe ? 0.68 : 0.52, overtoneLvl: isCoupe ? 0.48 : 0.28,
        formantBase: isCoupe ? 320 : 195, formantSpan: isCoupe ? 880 : 440, formantQ: isCoupe ? 2.5 : 2.1, formantDb: isCoupe ? 13.0 : 11.0,
        formant2Base: isCoupe ? 1340 : 820, formant2Span: isCoupe ? 1240 : 580, formant2Q: 2.3, formant2Db: isCoupe ? 9.4 : 5.2,
        filterBase: isCoupe ? 265 : 185, filterMax: isCoupe ? 4500 : 2180, filterQ: isCoupe ? 1.9 : 1.6,
        wobbleWave: "sine", wobbleHz: isCoupe ? 8.2 : 8.2, wobbleAmt: isCoupe ? 0.30 : 0.30,
        gritAmt: isCoupe ? 17.5 : 16.0, gritHighBoost: isCoupe ? 19.5 : 10.0, gritHz: isCoupe ? 98 : 78,
        clatterLvl: 0.014, clatterHz: 2050, gearWhine: isCoupe ? 0.022 : 0.016, gearPitch: isCoupe ? 1.24 : 0.98, fanLvl: isCoupe ? 0.0 : 0.058,
        warmth: isCoupe ? 15 : 13, airLvl: isCoupe ? 0.14 : 0.095, popChance: isCoupe ? 0.95 : 0.28, popDeep: true, echoSend: isCoupe ? 0.94 : 0.60,
        gainBoost: isCoupe ? 1.48 : 1.30, highRpmRoar: isCoupe ? 0.90 : 0.26
      };
    }
    if (id === "valford_35tt") {
      return {
        subWave: "sine", bodyWave: "triangle", growlWave: "sawtooth", overtoneWave: "sawtooth",
        subMult: 0.50, bodyMult: 1.00, growlMult: 1.50, overtoneMult: 2.50,
        subLvl: 0.62, bodyLvl: 0.56, growlLvl: 0.44, overtoneLvl: 0.28,
        formantBase: 360, formantSpan: 640, formantQ: 2.2, formantDb: 9.6,
        formant2Base: 1220, formant2Span: 860, formant2Q: 2.1, formant2Db: 5.8,
        filterBase: 250, filterMax: 3150, filterQ: 1.7,
        wobbleWave: "sine", wobbleHz: 5.5, wobbleAmt: 0.12,
        gritAmt: 11.0, gritHighBoost: 11.0, gritHz: 98,
        clatterLvl: 0.010, clatterHz: 1950, gearWhine: 0.016, gearPitch: 1.15, fanLvl: 0.018,
        warmth: 10, airLvl: 0.105, popChance: 0.65, popDeep: false, echoSend: 0.62,
        gainBoost: 1.14, highRpmRoar: 0.34
      };
    }
    if (id === "bowline_20t") {
      return {
        subWave: "triangle", bodyWave: "sawtooth", growlWave: "sawtooth", overtoneWave: "triangle",
        subMult: 0.50, bodyMult: 1.00, growlMult: 2.00, overtoneMult: 3.00,
        subLvl: 0.44, bodyLvl: 0.56, growlLvl: 0.42, overtoneLvl: 0.26,
        formantBase: 460, formantSpan: 720, formantQ: 2.0, formantDb: 8.6,
        formant2Base: 1340, formant2Span: 820, formant2Q: 1.9, formant2Db: 4.8,
        filterBase: 285, filterMax: 2950, filterQ: 1.6,
        wobbleWave: "sine", wobbleHz: 0, wobbleAmt: 0,
        gritAmt: 10.5, gritHighBoost: 10.5, gritHz: 102,
        clatterLvl: 0.014, clatterHz: 2100, gearWhine: 0.015, gearPitch: 1.14, fanLvl: 0.012,
        warmth: 9, airLvl: 0.095, popChance: 0.55, popDeep: false, echoSend: 0.45,
        gainBoost: 1.08, highRpmRoar: 0.24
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
  },

  // v8.1 UPGRADED EXHAUST OVERRUN CRACKLE / BURBLE (Punchy Sub-Thump + Sharp Crackle -> Routed into Echo Bus!)
  playExhaustPop(intensity = 0.7, isDeep = false) {
    if (!this.started || this.muted || !this.ctx) return;
    const t = this.ctx.currentTime;
    const count = 1 + Math.floor(Math.random() * 3);
    const outBus = this.engineBus || this.master;
    for (let i = 0; i < count; i++) {
      const dtOff = i * (0.055 + Math.random() * 0.072);
      const v = Math.min(0.32, (0.12 + Math.random() * 0.14) * intensity);

      if (this.noiseBuf) {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime((isDeep ? 280 : 620) + Math.random() * 480, t + dtOff);
        bp.Q.value = 1.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t + dtOff);
        g.gain.linearRampToValueAtTime(v, t + dtOff + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0008, t + dtOff + 0.088);
        src.connect(bp); bp.connect(g); g.connect(outBus);
        if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend);
        src.start(t + dtOff, this._noiseOffset(0.11), 0.11);
      }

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
  },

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
    this._engWaves.v10_viper     = build([1.00, 0.78, 0.72, 0.44, 0.74, 0.34, 0.46, 0.26, 0.20, 0.15, 0.10], 0.22);
    this._engWaves.v6_tt_gtr     = build([1.00, 0.66, 0.84, 0.34, 0.52, 0.38, 0.28, 0.18, 0.14, 0.08], 0.16);
    this._engWaves.i6_v12_howl   = build([1.00, 0.48, 0.78, 0.26, 0.42, 0.54, 0.20, 0.18, 0.24, 0.10, 0.08], 0.05);
    this._engWaves.flat6_gt3     = build([0.82, 0.52, 0.74, 0.40, 0.50, 0.46, 0.34, 0.22, 0.16, 0.11], 0.12);
    this._engWaves.boxer_uel     = build([1.00, 0.86, 0.42, 0.48, 0.22, 0.24, 0.12, 0.09, 0.05], 0.42);
    this._engWaves.i4_sport      = build([1.00, 0.68, 0.46, 0.34, 0.22, 0.15, 0.10, 0.07, 0.04], 0.10);
    this._engWaves.diesel_knock  = build([1.00, 0.58, 0.30, 0.28, 0.42, 0.46, 0.36, 0.26, 0.16, 0.09], 0.24);
  },

  _resolveEngineWaveKey(engSpec, ch = null) {
    const id = (engSpec && engSpec.id) || "";
    if (id === "toro_v10") return "v10_exotic";
    if (id === "dagger_v10_84") return "v10_viper";
    if (id === "nissan_vr38" || id === "valford_35tt") return "v6_tt_gtr";
    if (id === "toro_v12" || id === "toyota_2jz" || id === "nissan_tb48" || id === "hokura_c30a" || id === "d12a_v12" || id === "v84ms_v12" || id === "cat_c13_711") return "i6_v12_howl";
    if (id === "porsche_f6_tt") return "flat6_gt3";
    if (id === "subaru_ej257" || (engSpec && engSpec.isBoxer) || (ch && ch.wobbleAmt >= 0.44)) return "boxer_uel";
    if (id === "rover_ajv8" || id === "toyota_1vd" || id === "toyota_g40e" || id === "valford_50v8" || id === "bowline_62v8" || (engSpec && engSpec.isHybridV8) || id === "detroit_65v8" || id === "kamaz_740" || id === "kamaz_7403") return "v8_crossplane";
    if (engSpec && engSpec.fuelType === "diesel") return "diesel_knock";
    return "i4_sport";
  },

  _applyEngineVoice(engSpec, vehicleId = "") {
    if (!engSpec || !this.started || !this.ctx) return;
    const voiceKey = engSpec.id + "|" + (vehicleId || "");
    if (this.lastEngId === voiceKey) return;
    this.lastEngId = voiceKey;
    const ch = this._getEngineCharacter(engSpec, vehicleId);
    this._curEngChar = ch;
    const t = this.ctx.currentTime;

    const setParam = (param, val) => {
      if (!param) return;
      param.cancelScheduledValues(t);
      param.setValueAtTime(val, t);
    };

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

    setParam(this.subGain.gain, ch.subLvl);
    setParam(this.bodyGain.gain, ch.bodyLvl);
    setParam(this.growlGain.gain, ch.growlLvl);
    if (this.overtoneGain) setParam(this.overtoneGain.gain, ch.overtoneLvl);

    const asymAmt = (ch.popDeep || (engSpec && engSpec.fuelType === "diesel") || ch.warmth >= 11) ? 0.34 : 0.24;
    this.engShaper.curve = this._makeAsymmetricSaturation(ch.warmth, asymAmt);
    setParam(this.engFilter.Q, ch.filterQ || 1.5);
    if (this.engFormant) {
      setParam(this.engFormant.Q, ch.formantQ || 2.0);
      setParam(this.engFormant.gain, ch.formantDb || 8.0);
    }
    if (this.engFormant2) {
      setParam(this.engFormant2.Q, ch.formant2Q || 2.0);
      setParam(this.engFormant2.gain, ch.formant2Db || 4.0);
    }
    if (this.throatEQ) {
      const deepEngine = !!(ch.popDeep || (engSpec && engSpec.fuelType === "diesel") || (ch.formantBase && ch.formantBase < 260));
      setParam(this.throatEQ.frequency, deepEngine ? 128 : 178);
      setParam(this.throatEQ.Q, deepEngine ? 1.45 : 1.35);
    }
    if (this.clatterBP) setParam(this.clatterBP.frequency, ch.clatterHz || 1600);
    if (this.gritBP) setParam(this.gritBP.frequency, ch.gritHz || 90);
  },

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
      if (this.masterLP && !this.isUnderwater && !(this._concussionUntil && t < this._concussionUntil)) {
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
      this.engFilter.frequency.setTargetAtTime(Math.max(120, Math.min(5400, cutFreq)), t, 0.035);
      if (this.engFormant) {
        const fmHz = ch.formantBase + rpmNorm * ch.formantSpan + throttle * 150 + vtecKick * 320;
        this.engFormant.frequency.setTargetAtTime(Math.min(2800, fmHz), t, 0.04);
        this.engFormant.Q.setTargetAtTime((ch.formantQ || 2.0) + (isOverrun ? 0.95 : 0.0), t, 0.06);
      }
      if (this.engFormant2) {
        const fm2Hz = (ch.formant2Base || 1100) + rpmNorm * (ch.formant2Span || 700) + throttle * 185 + vtecKick * 420;
        this.engFormant2.frequency.setTargetAtTime(Math.min(4400, fm2Hz), t, 0.04);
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

      const isMdv16 = (engSpec.id === "mdv16_diesel" && !!this.v16MasterG);
      if (!isMdv16) {
        const highRoarBoost = (ch.highRpmRoar || 0) * Math.pow(Math.max(0, rpmNorm - 0.22) / 0.78, 1.32) * (0.45 + 0.55 * throttle) + vtecKick * 0.36;
        const gainBoost = (ch.gainBoost || 1.0) + highRoarBoost;
        const cockpitEngDamp = inCockpit ? 0.56 : 1.0;
        this.engGain.gain.setTargetAtTime((0.17 + throttle * 0.17 + rpmNorm * 0.09) * gainBoost * driveGainComp * volScale * cockpitEngDamp * limiterMult * misfireMult, t, limiterNow ? 0.008 : 0.035);
      }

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

      if (isMdv16) {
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
      // Tracked vehicles already have smooth continuous track rumble/gearing; removed random triangle click chirps.
      this.prevThrottle = throttle;
      this.prevBoost = boostPsi;
    } else {
      this.prevThrottle = 0;
      this.prevBoost = 0;
      this.limiterPhase = 0;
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
    const wState = (window.__GAME__ && window.__GAME__.weather && window.__GAME__.weather.state) || null;
    const rainInt = wState ? Math.max(0, Math.min(1, wState.rainIntensity || 0))
      : ((weather === "hurricane") ? 1.0 : ((weather === "storm") ? 0.85 : (weather === "rain" ? 0.5 : 0.0)));
    const rainVol = (rainInt * (weather === "hurricane" ? 0.18 : 0.14)) * ambScale;
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(rainVol, t, 0.35);
  },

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
  },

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
  },

  _disposeRemoteVoice(v) {
    try {
      v.sub.stop(); v.body.stop(); if (v.harm) v.harm.stop(); v.h1.stop(); v.h2.stop();
      v.g.disconnect(); v.hG.disconnect();
      if (v.panner) v.panner.disconnect();
    } catch (e) {}
  },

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
      // Fallback NPC voicing if updateNpcTrafficAudio() is not actively driving the dedicated zero-GC NPC pool
      const npcPoolActive = (typeof this._lastNpcAudioTime === "number" && (t - this._lastNpcAudioTime) < 0.25);
      if (!npcPoolActive && npcTrafficList && npcTrafficList.length > 0) {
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
  },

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
    src.start(t, this._noiseOffset(0.26), 0.26);
  },

  // Crisp, punchy, unmistakable STUTUTUTU compressor surge flutter!
  playTurboFlutter(isTT = false, boostPsi = 14) {
    if (!this.started || this.muted || !this.noiseBuf) return;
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
      src.start(st, this._noiseOffset(0.062), 0.062);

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
  },

  // v16.1 Surface-Aware Tire Slip Audio (1 Pooled Bandpass Filter — 0 GC!)
  updateTireSlip(slip, speedKmh, surface = "tarmac") {
    if (!this.started || !this.ctx || !this.master || !this.noiseBuf) return;
    const now = this.ctx.currentTime;
    if (this.muted) {
      if (this._slipGain) this._slipGain.gain.setTargetAtTime(0.0, now, 0.05);
      return;
    }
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
  },

  playBackfire() {
    if (!this.started || this.muted || !this.noiseBuf) return;
    const t = this.ctx.currentTime;
    const pops = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pops; i++) {
      const st = t + i * (0.065 + Math.random() * 0.05);
      const src = this.ctx.createBufferSource(); src.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter(); flt.type = "lowpass"; flt.frequency.value = 520 + Math.random() * 240;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.36, st); g.gain.exponentialRampToValueAtTime(0.001, st + 0.09);
      src.connect(flt); flt.connect(g); g.connect(this.engineBus || this.master);
      if (this.exhaustEchoSend) g.connect(this.exhaustEchoSend);
      src.start(st, this._noiseOffset(0.10), 0.10);
    }
  },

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
      src.start(t, this._noiseOffset(0.48), 0.48);
    }
  },

  // ============================================================================
  // BEAST-CLASS ENGINE IGNITION STARTER, COLD-START BARK & SHUTDOWN SHUDDER!
  // Archetypes: exotic (V10/V12/F6/VTEC/VR38), muscle (V8/Boxer/2JZ/TB48),
  // heavy_diesel (Tanks/KamAZ/Humvee/MegaCruiser), vintage (Bukhanka), compact
  // ============================================================================
  _classifyStarterArchetype(engSpec, isDiesel = false) {
    const id = (engSpec && engSpec.id) || "";
    if (id === "toro_v12" || id === "toro_v10" || id === "dagger_v10_84" || id === "porsche_f6_tt" || id === "hokura_c30a" || id === "nissan_vr38" || id === "toyota_g40e") {
      return "exotic";
    }
    if (id === "rover_ajv8" || id === "valford_50v8" || id === "bowline_62v8" || id === "valford_35tt" || id === "subaru_ej257" || id === "toyota_2jz" || id === "nissan_tb48" || id === "mitsu_4g63t") {
      return "muscle";
    }
    if (id === "mdv16_diesel" || id === "d12a_v12" || id === "v84ms_v12" || id === "cat_c13_711" || id === "kamaz_740" || id === "kamaz_7403" || id === "detroit_65v8" || id === "toyota_15b" || id === "deutz_71") {
      return "heavy_diesel";
    }
    if (id === "umz_24") return "vintage";
    return isDiesel ? "diesel" : "compact";
  },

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
        const puffDur = strokeDur * 0.78;
        pn.start(ts, this._noiseOffset(puffDur), puffDur);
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
      const blastDur = flareDur * 0.92;
      blast.start(tCatch, this._noiseOffset(blastDur), blastDur);
    }

    // 3d. Heavy diesel staggered cylinder cough-catch + injection clatter burst
    if ((arch === "heavy_diesel" || arch === "diesel") && this.noiseBuf) {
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
        cl.start(tc, this._noiseOffset(0.065), 0.065);
      }
    }
  },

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
      sigh.start(t0 + 0.04, this._noiseOffset(0.52), 0.52);
    }
  },

  // ============================================================================
  // PARKED HOT-CAR AFTERLIFE: Thermal Exhaust/Manifold/Brake Metal Cooling Ticks
  // ("tink... tink-tink... ping") + Electric Radiator After-Run Cooling Fan!
  // ============================================================================
  _playMetalCoolingTick(heatFrac = 0.5, distAtten = 1.0, delaySec = 0) {
    if (!this.started || this.muted || !this.ctx || distAtten <= 0.03) return;
    const t = this.ctx.currentTime + Math.max(0, delaySec);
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
  },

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
        this._playMetalCoolingTick(totalHeat, distAtten, 0);
        // Occasional quick double-tick ("tink-tink") scheduled directly on Web Audio clock
        if (totalHeat > 0.35 && Math.random() < 0.32) {
          this._playMetalCoolingTick(totalHeat * 0.85, distAtten * 0.85, 0.085 + Math.random() * 0.14);
        }
        // Hotter metal ticks faster (~0.45–1.3s); cooler metal spaces out to sparse atmospheric pings (~2.2–6.0s)
        const minGap = 0.38 + (1.0 - totalHeat) * 2.1;
        const maxGap = 1.25 + (1.0 - totalHeat) * 4.4;
        this.coolTickTimer = minGap + Math.random() * (maxGap - minGap);
      }
    } else if (running) {
      this.coolTickTimer = 0.55 + Math.random() * 0.65;
    }
  },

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
        lk.start(t + off, this._noiseOffset(0.05), 0.05);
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
  },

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
      nk.start(t, this._noiseOffset(0.12), 0.12);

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
        cr.start(t + 0.01, this._noiseOffset(0.19), 0.19);
      }
    }
  },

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
  },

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
      this._npcVoices.push({ osc, harm, sub, harmG, subG, lp, bp, panner, gain: g, lastVoiceKey: null });
    }
    return this._npcVoices;
  },

  updateNpcTrafficAudio(sourcesOrDist, listenerYawOrSpd = 0, legacySport = false) {
    if (!this.started || this.muted) return;
    const t = this.ctx.currentTime;
    this._lastNpcAudioTime = t;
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

      // Apply vehicle-specific oscillator waveforms when slot switches vehicle/engine type
      const voiceKey = (engId || "") + "|" + (vid || "");
      if (v.lastVoiceKey !== voiceKey) {
        v.lastVoiceKey = voiceKey;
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

      // Derive fundamental frequency from actual bespoke engine character + cylinder/pitch profile
      const basePitch = (engSpec && engSpec.basePitch) || (redline >= 8000 ? 1.12 : (isDiesel ? 0.68 : 0.88));
      const bodyMult = (ch && ch.bodyMult) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.bodyMult) || 1.0;
      const growlMult = (ch && ch.growlMult) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.growlMult) || (redline >= 7500 ? 2.02 : 1.52);
      const subMult = (ch && ch.subMult) || (engSpec && engSpec.soundProfile && engSpec.soundProfile.subMult) || 0.5;

      const baseHz = Math.max(24, Math.min(380, (estRpm / 60) * 1.24 * basePitch * bodyMult));
      const harmHz = Math.min(980, baseHz * growlMult);
      const subHz = Math.max(20, Math.min(200, baseHz * subMult));

      const prox = Math.max(0, 1.0 - src.dist / 88.0);
      const spdBoost = 0.42 + Math.min(1.0, spd / 24.0) * 0.58;
      const volScale = (redline >= 7800 ? 0.34 : (isDiesel ? 0.30 : 0.24));
      const vol = Math.pow(prox, 1.45) * spdBoost * volScale;

      v.osc.frequency.setTargetAtTime(baseHz, t, 0.055);
      v.harm.frequency.setTargetAtTime(harmHz, t, 0.055);
      v.sub.frequency.setTargetAtTime(subHz, t, 0.055);

      const fBase = (ch && ch.filterBase) || (isDiesel ? 180 : (redline >= 7500 ? 320 : 240));
      const fMax = (ch && ch.filterMax) || (isDiesel ? 1300 : (redline >= 7500 ? 3400 : 2200));
      const lpTarget = Math.min(4200, fBase + prox * (fMax - fBase) * 0.55 + rpmNorm * (fMax - fBase) * 0.45);
      v.lp.frequency.setTargetAtTime(lpTarget, t, 0.055);

      const formantBase = (ch && ch.formantBase) || (isDiesel ? 220 : (redline >= 7500 ? 520 : 360));
      const formantSpan = (ch && ch.formantSpan) || 480;
      v.bp.frequency.setTargetAtTime(Math.min(2600, formantBase + rpmNorm * formantSpan * 0.65), t, 0.06);
      v.harmG.gain.setTargetAtTime((ch && ch.growlLvl) ? ch.growlLvl : (redline >= 7500 ? 0.58 : (isDiesel ? 0.34 : 0.44)), t, 0.06);
      v.subG.gain.setTargetAtTime((ch && ch.subLvl) ? Math.min(0.85, ch.subLvl * 0.85) : (isDiesel ? 0.78 : 0.48), t, 0.06);

      if (v.panner && src.dist > 0.5) {
        // Right-hand vector projection for stereo panning
        const rightProj = ((src.dx || 0) * (-cosY) + (src.dz || 0) * sinY) / src.dist;
        v.panner.pan.setTargetAtTime(Math.max(-0.85, Math.min(0.85, rightProj)), t, 0.06);
      }
      v.gain.gain.setTargetAtTime(vol, t, 0.055);
    }
  }
});
