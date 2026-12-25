/* ============================================================================
   INVICTUS '26 — Standalone Portfolio Concept Configuration
   This build runs 100% client-side in the browser with zero external backend,
   zero Supabase calls, and zero API keys. All demo state (session, event
   registrations, leaderboard standings, and council studio edits) is stored
   locally in localStorage.
   ============================================================================ */

window.INVICTUS_CONFIG = Object.freeze({
  FEST_NAME: "INVICTUS '26",
  INSTITUTION: "Delhi Technological University (DTU)",
  DATES_LABEL: "FEB 27 – MAR 1, 2026",
  MODE: "STANDALONE_DEMO",
  ALLOW_DEMO_ADMIN_PREVIEW: true,
  DEMO_DELEGATE: Object.freeze({
    id: "demo-aarav-2026",
    name: "Aarav Sharma",
    college: "Delhi Technological University",
    email: "aarav.sharma@dtu.ac.in",
    passId: "INV26-DTU-2026",
    role: "delegate",
    isDemo: true,
    defaultEvents: Object.freeze(["ehax-ctf-2026", "robowars"]),
  }),
});
