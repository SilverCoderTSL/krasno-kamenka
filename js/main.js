// ============================================================================
// KRASNO-KAMENKA — APPLICATION ENTRY POINT
// Core modules live in js/core/*.js
// ============================================================================
window.addEventListener("DOMContentLoaded", () => {
  const game = new KK.Game();
  game._initAsync().catch((err) => {
    console.error("[KK Boot Error]", err);
    const stg = document.getElementById("kk-boot-stage");
    if (stg) stg.textContent = "Boot error: " + (err && err.message ? err.message : String(err));
  });
});
