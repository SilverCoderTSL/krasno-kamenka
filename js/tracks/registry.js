// ============================================================================
// KRASNO-KAMENKA — MODULAR RACETRACK REGISTRY
// ============================================================================
window.KK = window.KK || {};
KK.SMOOTH_TARMAC_ZONES = KK.SMOOTH_TARMAC_ZONES || [];
KK.TrackRegistry = {
  tracks: {},
  register(trackDef) {
    if (!trackDef || !trackDef.id) return;
    this.tracks[trackDef.id] = trackDef;
    const idx = KK.SMOOTH_TARMAC_ZONES.findIndex(z => z.id === trackDef.id);
    if (idx >= 0) KK.SMOOTH_TARMAC_ZONES[idx] = trackDef;
    else KK.SMOOTH_TARMAC_ZONES.push(trackDef);
  },
  get(id) {
    return this.tracks[id] || KK.SMOOTH_TARMAC_ZONES.find(z => z.id === id) || null;
  },
  getAll() {
    return KK.SMOOTH_TARMAC_ZONES;
  }
};
