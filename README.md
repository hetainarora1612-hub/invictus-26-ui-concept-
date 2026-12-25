# INVICTUS '26 — DTU (Standalone Portfolio Concept Prototype)

> **Unofficial Portfolio Concept Prototype** — Built by **Hetain Arora** for Web Development Application.  
> **Demo Mode Only:** Zero real registrations, zero external backend, zero Supabase calls, and zero API keys required.

Pure high-tech, zero-ad, zero-paywall futuristic web platform concept for **Invictus '26 — Delhi Technological University (DTU)** (*"Technology, Threaded in Tradition"*), Feb 27 – Mar 1, 2026.

## Standalone Client-Side Architecture
- `index.html` — Semantic HTML5, `noindex, nofollow` meta tag, strict standalone CSP, top & footer unofficial concept disclaimer bars, Three.js + DOMPurify + QRCode.js CDN imports, custom circuit-lotus emblem SVG, and the 3D live stroke-by-stroke `"INVICTUS '26"` laser pen-write stage.
- `styles.css` — Deep Obsidian Navy (`#030712`), Electric Cyan (`#00F0FF`), Royal Cobalt (`#1D4ED8`), Crisp Pearl White (`#F8FAFC`), PCB overlays, HUD corner brackets, glass panels, 3D holo-pass sheen, and glowing Instant Demo Login styling.
- `three-scene.js` — Interactive 60fps Three.js DTU Clock Tower / Main Gate Arch, orbiting Drones / RoboWars Bot / Cyber-Shields, undulating DTU cyber-terrain grid, and synchronized hero laser spark emitter.
- `events-data.js` — All 65 authentic Invictus '26 events across 6 domains plus `EventsIndex` (O(1) hash-map & inverted index), Pro-Nites, Campus Zones, R&D Showcase, Sponsors, Technical Council Leadership, and leaderboard seed.
- `config.js` — Standalone demo configuration (no backend credentials or API keys).
- `app.js` — 100% client-side UI controller: any-entry Signup/Login + **1-Click Instant Demo Login**, 3D Holographic Delegate Pass (`INV26-DTU-XXXX` / `INV26-DTU-2026` + QR code), `localStorage`-backed registrations & leaderboard, Campus Blueprint Explorer, local intent-matching **INVICTUS-AI** drawer, DOMPurify sanitization, and `#/council-studio` preview console.
- `_headers` — Production HTTP security headers (standalone CSP, `X-Frame-Options: DENY`, `nosniff`, HSTS).

## Quick Start (Local)
Serve the folder with any static server (e.g. VS Code Live Server or Python):
```powershell
python -m http.server 8080
```
Then open `http://localhost:8080`.

> **Note on Backend Files:** All live Supabase scripts, CDN imports, WebSocket subscriptions, and Edge Function calls have been removed from the frontend so this build runs 100% standalone and error-free on any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages). The legacy `supabase/` folder is unused by this standalone prototype.

## Visual Preview

Captured in headless Microsoft Edge at 1440 x 900.

### Intro
![Invictus intro](screenshots/01-intro.png)

### Home
![Invictus hero](screenshots/02-hero.png)

### Events
![Events and contests](screenshots/03-events.png)

### Delegate Pass
![Delegate pass after Instant Demo Login](screenshots/04-delegate-pass.png)

### Campus Map
![DTU campus map](screenshots/05-campus-map.png)
