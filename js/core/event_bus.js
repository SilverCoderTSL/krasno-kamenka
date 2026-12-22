// ============================================================================
// KRASNO-KAMENKA — DECOUPLED EVENT BUS (KK.Events)
// Allows gameplay, combat, AI, and vehicle modules to emit semantic events
// without directly mutating KK.Game UI, audio, progression, or FX internals.
// ============================================================================
(function () {
  "use strict";
  const KK = window.KK = window.KK || {};

  class EventBus {
    constructor() {
      this._listeners = new Map();
    }

    on(event, fn) {
      if (!event || typeof fn !== "function") return () => {};
      let set = this._listeners.get(event);
      if (!set) {
        set = new Set();
        this._listeners.set(event, set);
      }
      set.add(fn);
      return () => this.off(event, fn);
    }

    once(event, fn) {
      if (!event || typeof fn !== "function") return () => {};
      const wrap = (payload) => {
        this.off(event, wrap);
        fn(payload);
      };
      return this.on(event, wrap);
    }

    off(event, fn) {
      const set = this._listeners.get(event);
      if (!set) return;
      if (fn) {
        set.delete(fn);
        if (set.size === 0) this._listeners.delete(event);
      } else {
        this._listeners.delete(event);
      }
    }

    emit(event, payload) {
      const set = this._listeners.get(event);
      if (!set || set.size === 0) return 0;
      let called = 0;
      for (const fn of Array.from(set)) {
        try {
          fn(payload);
          called++;
        } catch (err) {
          if (typeof console !== "undefined" && console.warn) {
            console.warn(`[KK.Events] Listener error on "${event}":`, err);
          }
        }
      }
      return called;
    }

    clear(event) {
      if (event) this._listeners.delete(event);
      else this._listeners.clear();
    }
  }

  KK.EventBus = EventBus;
  KK.Events = new EventBus();
})();
