// ============================================================================
// KRASNO-KAMENKA — INPUT CONTEXT ROUTER (KK.InputRouter)
// Routes keyboard actions by active gameplay domain ("modal", "plane", "boat",
// "foot", "tank", "car", "global") so domain controllers can register bindings
// independently without colliding inside a monolithic keydown switch.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  class InputRouter {
    constructor() {
      this._contexts = new Map();
    }

    resolveContext(game) {
      if (!game) return "global";
      if (game.ui && game.ui.activeModal) return "modal";
      if (game.planes && game.planes.activePlane) return "plane";
      if (game.boats && game.boats.activeBoat) return "boat";
      if (game.onFoot) return "foot";
      const spec = game.vehicle && game.vehicle.spec;
      const caps = (spec && KK.getVehicleCaps) ? KK.getVehicleCaps(spec) : null;
      if (caps && (caps.isTank || caps.hasTurret)) return "tank";
      return "car";
    }

    register(context, code, handler) {
      if (!context || !code || typeof handler !== "function") return () => {};
      let map = this._contexts.get(context);
      if (!map) {
        map = new Map();
        this._contexts.set(context, map);
      }
      let list = map.get(code);
      if (!list) {
        list = [];
        map.set(code, list);
      }
      list.push(handler);
      return () => {
        const idx = list.indexOf(handler);
        if (idx !== -1) list.splice(idx, 1);
      };
    }

    dispatch(event, game) {
      if (!event || !event.code) return false;
      const ctx = this.resolveContext(game);
      const order = ctx === "modal" ? ["modal"] : [ctx, "global"];
      for (let i = 0; i < order.length; i++) {
        const map = this._contexts.get(order[i]);
        if (!map) continue;
        const list = map.get(event.code);
        if (!list || list.length === 0) continue;
        for (let j = 0; j < list.length; j++) {
          try {
            if (list[j](event, game, ctx) === true) return true;
          } catch (err) {
            if (typeof console !== "undefined" && console.warn) {
              console.warn(`[KK.InputRouter] Handler error (${order[i]}:${event.code}):`, err);
            }
          }
        }
      }
      return false;
    }

    clear(context) {
      if (context) this._contexts.delete(context);
      else this._contexts.clear();
    }
  }

  KK.InputRouter = InputRouter;
})();
