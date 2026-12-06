// ============================================================================
// KRASNO-KAMENKA — MODULAR VEHICLE BUILDER REGISTRY
// ============================================================================
window.KK = window.KK || {};
KK.VehicleBuilder = KK.VehicleBuilder || {};
KK.VehicleBuilder._carBuilders = KK.VehicleBuilder._carBuilders || {};

KK.VehicleBuilder.registerCar = function(ids, builderFn) {
  const list = Array.isArray(ids) ? ids : [ids];
  for (const id of list) {
    KK.VehicleBuilder._carBuilders[id] = builderFn;
  }
};
