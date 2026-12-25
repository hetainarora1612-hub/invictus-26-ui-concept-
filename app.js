/* ============================================================================
   INVICTUS '26 — DTU | Standalone Multi-View SPA Controller (Demo Mode)
   Views: home | events | schedule | campus | council | pass | council-studio
   - 100% client-side localStorage persistence (zero external backend calls)
   - Domain Hub Selector & Airy Paginated Techfest Poster Cards (9 / page)
   - Realistic 7-Landmark DTU Architectural Map with Zoom Controls
   - Any-Entry Auth + 1-Click Instant Demo Login + 3D Holographic QR Pass
   - Local Leaderboard, Local INVICTUS-AI Navigator & Council Studio Preview
   ============================================================================ */

(function () {
  'use strict';

  const CFG = window.INVICTUS_CONFIG || {};
  const DATA = window.INVICTUS_DATA;
  const StorageKeys = {
    USER: 'inv26_user',
    REGS: 'inv26_registrations',
    LB: 'inv26_leaderboard',
    EVENTS_CUSTOM: 'inv26_custom_events',
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeSetHTML(el, html) {
    if (!el) return;
    if (window.DOMPurify && typeof window.DOMPurify.sanitize === 'function') {
      el.innerHTML = window.DOMPurify.sanitize(html, { USE_PROFILES: { html: true, svg: true } });
    } else {
      el.textContent = String(html).replace(/<[^>]+>/g, '');
    }
  }

  function toast(message, type = 'info') {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const node = document.createElement('div');
    node.className = `toast ${type}`;
    node.textContent = message;
    stack.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transform = 'translateX(16px)';
      setTimeout(() => node.remove(), 220);
    }, 3400);
  }

  const DEMO_DELEGATE = CFG.DEMO_DELEGATE || {
    id: 'demo-aarav-2026',
    name: 'Aarav Sharma',
    college: 'Delhi Technological University',
    email: 'aarav.sharma@dtu.ac.in',
    passId: 'INV26-DTU-2026',
    role: 'delegate',
    isDemo: true,
    defaultEvents: ['ehax-ctf-2026', 'robowars'],
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      /* ignore quota errors */
    }
  }

  const customEvents = loadJSON(StorageKeys.EVENTS_CUSTOM, []);
  const allEvents = [...DATA.EVENTS, ...customEvents];
  const eventsIndex = new DATA.EventsIndex(allEvents);

  const EVENTS_PER_PAGE = 9;
  const VALID_VIEWS = new Set(['home', 'events', 'schedule', 'campus', 'council', 'pass']);

  const state = {
    route: 'home',
    user: loadJSON(StorageKeys.USER, null),
    registrations: new Set(loadJSON(StorageKeys.REGS, ['ehax-ctf-2026', 'robowars'])),
    leaderboard: loadJSON(StorageKeys.LB, [...DATA.INITIAL_LEADERBOARD]),
    filter: { domain: 'ALL', venue: 'ALL', teamMode: 'ALL', keyword: '' },
    eventPage: 1,
    scheduleDay: 'Day 1',
    activeZoneId: 'oat',
    mapZoom: 1,
    pendingOtpEmail: '',
    demoOtpCode: '',
  };

  function generatePassId(email) {
    let hash = 0;
    const s = String(email || 'invictus');
    for (let i = 0; i < s.length; i++) {
      hash = (hash * 31 + s.charCodeAt(i)) % 9000;
    }
    return `INV26-DTU-${1000 + Math.abs(hash)}`;
  }

  /* -------------------------------------------------------------------------
     1. MULTI-VIEW SPA ROUTER & ADAPTIVE 3D DIMMING
     ------------------------------------------------------------------------- */
  function updateBgDimState() {
    const shouldDim = state.route !== 'home' || window.scrollY > 280;
    document.body.classList.toggle('bg-dimmed', shouldDim);
  }

  function navigateTo(route, { updateHash = true } = {}) {
    const isStudio = route === 'council-studio';
    const target = isStudio ? 'council-studio' : VALID_VIEWS.has(route) ? route : 'home';
    state.route = target;

    const mainView = document.getElementById('main-platform');
    const studioView = document.getElementById('council-studio-view');

    if (isStudio) {
      mainView?.classList.add('hidden');
      studioView?.classList.remove('hidden');
      renderCouncilStudio();
    } else {
      studioView?.classList.add('hidden');
      mainView?.classList.remove('hidden');
      document.querySelectorAll('.spa-view').forEach((el) => {
        el.classList.toggle('hidden', el.dataset.view !== target);
      });
    }

    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.dataset.route === target);
    });

    if (updateHash) {
      const nextHash = `#/${target}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    updateBgDimState();
  }

  function parseRouteFromLocation() {
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim();
    if (rawHash === 'council-studio' || window.location.pathname.endsWith('/council-studio')) {
      return 'council-studio';
    }
    return VALID_VIEWS.has(rawHash) ? rawHash : 'home';
  }

  function initNavAndRouter() {
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.getElementById('nav-links');
    if (mobileBtn && navLinks) {
      mobileBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
    }

    document.querySelectorAll('[data-route]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateTo(el.dataset.route);
        navLinks?.classList.remove('open');
      });
    });

    const authBtn = document.getElementById('nav-auth-btn');
    if (authBtn) {
      authBtn.addEventListener('click', () => {
        navigateTo('pass');
        if (!state.user) openAuthModal();
      });
    }

    document.getElementById('hero-pass-btn')?.addEventListener('click', () => {
      navigateTo('pass');
      if (!state.user) openAuthModal();
    });

    window.addEventListener('hashchange', () => {
      navigateTo(parseRouteFromLocation(), { updateHash: false });
    });
    window.addEventListener('scroll', updateBgDimState, { passive: true });

    navigateTo(parseRouteFromLocation(), { updateHash: false });
  }

  /* -------------------------------------------------------------------------
     2. HOME VIEW: PILLARS, DTU LEGACY, PRO-NITES & SPONSORS MARQUEE
     ------------------------------------------------------------------------- */
  function renderHomeHighlights() {
    const pillarsEl = document.getElementById('pillars-grid');
    if (pillarsEl) {
      safeSetHTML(
        pillarsEl,
        DATA.FLAGSHIP_PILLARS.map(
          (p) => `
        <article class="pillar-card" data-pillar-domain="${esc(p.domain)}" tabindex="0">
          <div class="pillar-top">
            <span class="telemetry-tag">${esc(p.badge)}</span>
            <span class="pillar-metric">${esc(p.metric)}</span>
          </div>
          <h3 class="pillar-title">${esc(p.title)}</h3>
          <p class="pillar-desc">${esc(p.desc)}</p>
          <span class="pillar-cta">Explore ${esc(p.domain)} &rarr;</span>
        </article>`
        ).join('')
      );
      pillarsEl.querySelectorAll('[data-pillar-domain]').forEach((card) => {
        const go = () => {
          state.filter.domain = card.dataset.pillarDomain;
          state.eventPage = 1;
          renderDomainHubs();
          renderEventsGrid();
          navigateTo('events');
        };
        card.addEventListener('click', go);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            go();
          }
        });
      });
    }

    const legacyMarkup = DATA.LEGACY_TIMELINE.map(
      (item) => `
      <article class="legacy-step">
        <div class="legacy-year">${esc(item.year)}</div>
        <div class="legacy-title">${esc(item.title)}</div>
        <p class="legacy-desc">${esc(item.desc)}</p>
      </article>`
    ).join('');
    safeSetHTML(document.getElementById('home-legacy-timeline'), legacyMarkup);
    safeSetHTML(document.getElementById('council-legacy-timeline'), legacyMarkup);

    const marqueeTrack = document.getElementById('sponsors-marquee-track');
    if (marqueeTrack) {
      const items = [...DATA.SPONSORS, ...DATA.SPONSORS]
        .map(([name, tier]) => `<div class="marquee-item">${esc(name)}<span>${esc(tier)}</span></div>`)
        .join('');
      safeSetHTML(marqueeTrack, items);
    }
  }

  /* -------------------------------------------------------------------------
     3. EVENTS & CONTESTS: DOMAIN HUBS + POSTER CARDS (9 PER PAGE)
     ------------------------------------------------------------------------- */
  const DOMAIN_PALETTES = {
    'Cybersecurity & Coding': ['#0c2246', '#00F0FF', 'M0 60 L60 20 L140 50 L240 15 L360 55 L420 25'],
    'Robotics, Electronics & Hardware': ['#1a1e3b', '#F59E0B', 'M0 40 H90 L120 15 H220 L250 65 H360 L420 35'],
    'AI, Hackathons & UI/UX Design': ['#0c1c44', '#38BDF8', 'M20 70 Q120 10 220 45 T420 20'],
    'Civil, Mechanical & Applied Sciences': ['#13243f', '#FBBF24', 'M0 70 L70 20 L140 70 L210 20 L280 70 L350 20 L420 70'],
    'Strategy, Management & Game Theory': ['#171a38', '#F59E0B', 'M0 65 L90 50 L170 30 L260 40 L340 18 L420 10'],
    'Quizzes, Gaming & Informal': ['#102042', '#00F0FF', 'M0 40 L60 15 L120 65 L180 15 L240 65 L300 15 L360 65 L420 30'],
  };

  function renderDomainHubs() {
    const wrap = document.getElementById('domain-hub-grid');
    if (!wrap) return;
    const hubs = ['ALL', ...DATA.DOMAINS];
    safeSetHTML(
      wrap,
      hubs
        .map((dom) => {
          const count = dom === 'ALL' ? allEvents.length : allEvents.filter((e) => e.domain === dom).length;
          return `
        <button type="button" class="domain-hub-card ${state.filter.domain === dom ? 'active' : ''}" data-domain="${esc(dom)}">
          <span class="domain-hub-count">${count} CONTESTS</span>
          <span class="domain-hub-name">${dom === 'ALL' ? 'All Domains (Full Roster)' : esc(dom)}</span>
        </button>`;
        })
        .join('')
    );
    wrap.querySelectorAll('.domain-hub-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.filter.domain = btn.dataset.domain;
        state.eventPage = 1;
        renderDomainHubs();
        renderEventsGrid();
      });
    });
  }

  function renderEventsGrid() {
    const grid = document.getElementById('events-grid');
    const telemetry = document.getElementById('search-telemetry-text');
    const pagination = document.getElementById('events-pagination');
    if (!grid) return;

    const { results, elapsedMs } = eventsIndex.query(state.filter);
    const totalPages = Math.max(1, Math.ceil(results.length / EVENTS_PER_PAGE));
    if (state.eventPage > totalPages) state.eventPage = totalPages;

    const startIdx = (state.eventPage - 1) * EVENTS_PER_PAGE;
    const pageItems = results.slice(startIdx, startIdx + EVENTS_PER_PAGE);

    if (telemetry) {
      safeSetHTML(
        telemetry,
        `Showing <strong>${pageItems.length}</strong> of <strong>${results.length}</strong> matching contests &bull; Page <strong>${state.eventPage}/${totalPages}</strong> &bull; Query: <strong>${elapsedMs.toFixed(2)} ms</strong>`
      );
    }

    if (pageItems.length === 0) {
      safeSetHTML(
        grid,
        `<div class="empty-state glass-panel">No contests matched your filters. Try clearing keywords or switching domains.</div>`
      );
      if (pagination) pagination.innerHTML = '';
      return;
    }

    safeSetHTML(
      grid,
      pageItems
        .map((ev) => {
          const isReg = state.registrations.has(ev.id);
          const [bg, stroke, path] = DOMAIN_PALETTES[ev.domain] || ['#0c2246', '#00F0FF', 'M0 40 H420'];
          return `
        <article class="poster-card">
          <div class="poster-banner" style="background:linear-gradient(135deg, ${bg}, #040814);">
            <svg viewBox="0 0 420 82" preserveAspectRatio="none" aria-hidden="true">
              <path d="${path}" stroke="${stroke}" stroke-width="2" fill="none"/>
              <circle cx="360" cy="40" r="24" stroke="${stroke}" stroke-width="1" fill="none" opacity="0.45"/>
            </svg>
            <span class="poster-society-badge">${esc(ev.society)}</span>
            <span class="poster-prize-pill">${esc(ev.prize)}</span>
          </div>
          <div class="poster-body">
            <div>
              <h3 class="poster-title">${esc(ev.title)}</h3>
              <p class="poster-desc">${esc(ev.description)}</p>
            </div>
            <div>
              <div class="poster-tags" style="margin-bottom:16px;">
                <span class="poster-tag">${esc(ev.day)} &bull; ${esc(ev.time)}</span>
                <span class="poster-tag">${esc(ev.venue)}</span>
                <span class="poster-tag">Team: ${esc(ev.teamSize)}</span>
              </div>
              <button type="button" class="btn ${isReg ? 'btn-ghost' : 'btn-primary'} btn-sm" style="width:100%;" data-rulebook="${esc(ev.id)}">
                ${isReg ? '✓ Registered — View Rulebook' : '[ View Rulebook & Register ]'}
              </button>
            </div>
          </div>
        </article>`;
        })
        .join('')
    );

    grid.querySelectorAll('[data-rulebook]').forEach((btn) =>
      btn.addEventListener('click', () => openEventModal(btn.dataset.rulebook))
    );

    if (pagination) {
      if (totalPages <= 1) {
        pagination.innerHTML = '';
      } else {
        safeSetHTML(
          pagination,
          `
          <button type="button" class="btn btn-ghost btn-sm" id="pg-prev" ${state.eventPage === 1 ? 'disabled' : ''}>← Prev</button>
          <span class="text-muted">Page <strong class="text-cyan">${state.eventPage}</strong> of <strong>${totalPages}</strong></span>
          <button type="button" class="btn btn-ghost btn-sm" id="pg-next" ${state.eventPage === totalPages ? 'disabled' : ''}>Next →</button>
        `
        );
        document.getElementById('pg-prev')?.addEventListener('click', () => {
          if (state.eventPage > 1) {
            state.eventPage -= 1;
            renderEventsGrid();
            window.scrollTo({ top: 180, behavior: 'smooth' });
          }
        });
        document.getElementById('pg-next')?.addEventListener('click', () => {
          if (state.eventPage < totalPages) {
            state.eventPage += 1;
            renderEventsGrid();
            window.scrollTo({ top: 180, behavior: 'smooth' });
          }
        });
      }
    }
  }

  function initEventFilters() {
    const searchInput = document.getElementById('event-search');
    const venueSelect = document.getElementById('venue-filter');
    const teamSelect = document.getElementById('team-filter');
    const resetBtn = document.getElementById('reset-filters-btn');

    searchInput?.addEventListener('input', (e) => {
      state.filter.keyword = e.target.value;
      state.eventPage = 1;
      renderEventsGrid();
    });
    venueSelect?.addEventListener('change', (e) => {
      state.filter.venue = e.target.value;
      state.eventPage = 1;
      renderEventsGrid();
    });
    teamSelect?.addEventListener('change', (e) => {
      state.filter.teamMode = e.target.value;
      state.eventPage = 1;
      renderEventsGrid();
    });
    resetBtn?.addEventListener('click', () => {
      state.filter = { domain: 'ALL', venue: 'ALL', teamMode: 'ALL', keyword: '' };
      state.eventPage = 1;
      if (searchInput) searchInput.value = '';
      if (venueSelect) venueSelect.value = 'ALL';
      if (teamSelect) teamSelect.value = 'ALL';
      renderDomainHubs();
      renderEventsGrid();
    });

    renderDomainHubs();
    renderEventsGrid();
  }

  /* -------------------------------------------------------------------------
     4. EVENT RULEBOOK MODAL & REGISTRATION
     ------------------------------------------------------------------------- */
  function openEventModal(eventId) {
    const ev = eventsIndex.getById(eventId);
    if (!ev) return;
    const modal = document.getElementById('event-modal');
    const body = document.getElementById('event-modal-body');
    const isReg = state.registrations.has(ev.id);

    safeSetHTML(
      body,
      `
      <span class="gold-tag">${esc(ev.domain)} // ${esc(ev.society)}</span>
      <h2 class="section-title" style="margin-top:12px;font-size:1.55rem;">${esc(ev.title)}</h2>
      <p style="color:#CBD5E1;margin-top:8px;">${esc(ev.description)}</p>
      <div class="event-meta" style="margin:16px 0;">
        <span>DATE: <strong>${esc(ev.date)} (${esc(ev.day)})</strong></span>
        <span>TIME: <strong>${esc(ev.time)}</strong></span>
        <span>VENUE: <strong>${esc(ev.venue)}</strong></span>
        <span>PRIZE POOL: <strong style="color:#F59E0B;">${esc(ev.prize)}</strong></span>
        <span>TEAM SIZE: <strong>${esc(ev.teamSize)}</strong></span>
        <span>MODE: <strong>${esc(ev.mode)}</strong></span>
      </div>
      <h4 class="mono text-cyan" style="font-size:0.78rem;letter-spacing:0.1em;text-transform:uppercase;">Protocol &amp; Rulebook</h4>
      <ul class="rule-list">
        ${ev.rules.map((r) => `<li>${esc(r)}</li>`).join('')}
      </ul>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" id="modal-reg-btn" class="btn ${isReg ? 'btn-danger' : 'btn-primary'}">
          ${isReg ? 'Cancel Registration' : '1-Click Register'}
        </button>
        <button type="button" class="btn btn-secondary" id="modal-close-secondary">Close</button>
      </div>
    `
    );
    modal.classList.remove('hidden');
    document.getElementById('modal-reg-btn')?.addEventListener('click', () => {
      toggleRegistration(ev.id);
      openEventModal(ev.id);
    });
    document.getElementById('modal-close-secondary')?.addEventListener('click', () =>
      modal.classList.add('hidden')
    );
  }

  function toggleRegistration(eventId) {
    const ev = eventsIndex.getById(eventId);
    if (!ev) return;

    if (state.registrations.has(eventId)) {
      state.registrations.delete(eventId);
      toast(`Removed registration for ${ev.title}.`);
    } else {
      state.registrations.add(eventId);
      toast(`Registered for ${ev.title}! Added to Delegate Pass.`, 'success');
    }
    saveJSON(StorageKeys.REGS, [...state.registrations]);
    renderEventsGrid();
    renderDelegatePass();
  }

  /* -------------------------------------------------------------------------
     5. AUTH & 3D HOLOGRAPHIC DELEGATE PASS
     ------------------------------------------------------------------------- */
  function updateNavAuthLabel() {
    const btn = document.getElementById('nav-auth-btn');
    if (btn) btn.textContent = state.user ? `PASS: ${state.user.passId}` : 'SIGN IN / PASS';
  }

  function renderDelegatePass() {
    updateNavAuthLabel();
    const activeUser = state.user || {
      name: 'Guest Innovator',
      college: 'Delhi Technological University',
      passId: 'INV26-DTU-DEMO',
      role: 'delegate',
      isDemo: true,
    };
    const setTxt = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };
    setTxt('pass-holder-name', activeUser.name);
    setTxt('pass-holder-college', activeUser.college);
    setTxt('pass-holder-id', activeUser.passId);
    setTxt(
      'pass-status-chip',
      state.user ? (activeUser.role === 'council_admin' ? 'COUNCIL ADMIN' : 'VERIFIED DELEGATE') : 'PREVIEW MODE'
    );
    document.getElementById('pass-signout-btn')?.classList.toggle('hidden', !state.user);

    const qrBox = document.getElementById('pass-qr-box');
    if (qrBox) {
      qrBox.innerHTML = '';
      if (window.QRCode) {
        new window.QRCode(qrBox, {
          text: JSON.stringify({ fest: 'INVICTUS26-DTU', passId: activeUser.passId, events: state.registrations.size }),
          width: 72,
          height: 72,
          colorDark: '#02040A',
          colorLight: '#FFFFFF',
          correctLevel: window.QRCode.CorrectLevel.M,
        });
      }
    }

    const regEvents = [...state.registrations].map((id) => eventsIndex.getById(id)).filter(Boolean);
    setTxt('pass-reg-count', String(regEvents.length));

    const regList = document.getElementById('pass-registered-list');
    if (regList) {
      safeSetHTML(
        regList,
        regEvents.length === 0
          ? `<div class="text-muted mono" style="font-size:0.78rem;">No events registered yet. Browse Events &amp; Contests to add one!</div>`
          : regEvents
              .map(
                (ev) => `
            <div class="registered-item">
              <div>
                <strong>${esc(ev.title)}</strong>
                <div class="registered-item-meta">${esc(ev.day)} • ${esc(ev.time)} • ${esc(ev.venue)}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-unreg="${esc(ev.id)}">Remove</button>
            </div>`
              )
              .join('')
      );
      regList.querySelectorAll('[data-unreg]').forEach((b) =>
        b.addEventListener('click', () => toggleRegistration(b.dataset.unreg))
      );
    }
  }

  function initHoloTilt() {
    const pass = document.getElementById('holo-pass');
    if (!pass) return;

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let mx = 50;
    let my = 50;
    let rafRunning = false;

    function tick() {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      pass.style.transform = `rotateX(${curX.toFixed(2)}deg) rotateY(${curY.toFixed(2)}deg)`;
      pass.style.setProperty('--mouse-x', `${mx.toFixed(1)}%`);
      pass.style.setProperty('--mouse-y', `${my.toFixed(1)}%`);

      if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
        requestAnimationFrame(tick);
      } else {
        rafRunning = false;
      }
    }

    function kick() {
      if (!rafRunning) {
        rafRunning = true;
        requestAnimationFrame(tick);
      }
    }

    pass.addEventListener('mousemove', (e) => {
      const rect = pass.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      mx = px * 100;
      my = py * 100;
      targetY = (px - 0.5) * 36; // +/- 18deg
      targetX = (0.5 - py) * 36; // +/- 18deg
      kick();
    });

    pass.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      mx = 50;
      my = 50;
      kick();
    });
  }

  /* -------------------------------------------------------------------------
     FULL-SCREEN INTERACTIVE SCI-FI CURSOR ENGINE
     - Tapered Plasma / Laser Ribbon Trail (Cyan -> Royal Blue -> Gold)
     - 120+ Interactive Quantum Constellation Nodes with 220px Gravity Web
     - Multi-Ring Shockwave Pulse on Click + Magnetic UI Buttons
     ------------------------------------------------------------------------- */
  function initTechCursorFX() {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const coords = document.getElementById('cursor-coords');
    const canvas = document.getElementById('cursor-trail-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let W = window.innerWidth;
    let H = window.innerHeight;
    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Quantum constellation nodes (paired with 240+ WebGL particles for 360+ total field)
    const NODE_COUNT = 120;
    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.4 + (i % 3) * 0.65,
      gold: i % 6 === 0,
    }));

    const mouse = { x: -999, y: -999, active: false };
    const ribbon = [];
    const MAX_RIBBON = 26;
    let sparks = [];
    let shockwaves = [];

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;

        ribbon.push({ x: mouse.x, y: mouse.y, life: 1 });
        if (ribbon.length > MAX_RIBBON) ribbon.shift();

        if (Math.random() > 0.35) {
          sparks.push({
            x: mouse.x,
            y: mouse.y,
            vx: (Math.random() - 0.5) * 2.1,
            vy: (Math.random() - 0.5) * 2.1 - 0.35,
            life: 1,
            size: 1.2 + Math.random() * 1.9,
            gold: Math.random() > 0.72,
          });
        }

        if (coords) {
          coords.textContent = `X:${String(mouse.x).padStart(4, '0')} // Y:${String(mouse.y).padStart(4, '0')}`;
        }
      },
      { passive: true }
    );

    window.addEventListener('mouseleave', () => {
      mouse.active = false;
    });

    window.addEventListener(
      'click',
      (e) => {
        shockwaves.push({ x: e.clientX, y: e.clientY, r: 8, life: 1 });
        // Push nearby nodes radially
        for (const n of nodes) {
          const dx = n.x - e.clientX;
          const dy = n.y - e.clientY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0 && dist < 240) {
            const push = (1 - dist / 240) * 5.2;
            n.vx += (dx / dist) * push;
            n.vy += (dy / dist) * push;
          }
        }
      },
      { passive: true }
    );

    // Subtle Magnetic UI Buttons
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    const GRAVITY_RADIUS = 220;

    function loop() {
      ctx.clearRect(0, 0, W, H);
      const dimmed = document.body.classList.contains('bg-dimmed');
      const webAlphaScale = dimmed ? 0.52 : 1;

      // 1. Update & gravitate constellation nodes
      const nearMouse = [];
      for (const n of nodes) {
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < GRAVITY_RADIUS && dist > 1) {
            const pull = (1 - dist / GRAVITY_RADIUS) * 0.045;
            n.vx += (dx / dist) * pull;
            n.vy += (dy / dist) * pull;
            nearMouse.push({ node: n, dist });
          }
        }

        // Gentle damping & drift
        n.vx *= 0.985;
        n.vy *= 0.985;
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0) n.x = W;
        if (n.x > W) n.x = 0;
        if (n.y < 0) n.y = H;
        if (n.y > H) n.y = 0;

        // Draw node
        const near = mouse.active && Math.hypot(mouse.x - n.x, mouse.y - n.y) < GRAVITY_RADIUS;
        ctx.beginPath();
        ctx.arc(n.x, n.y, near ? n.r * 1.65 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = n.gold
          ? `rgba(224, 242, 254, ${(near ? 0.94 : 0.44) * webAlphaScale})`
          : `rgba(0, 240, 255, ${(near ? 0.92 : 0.36) * webAlphaScale})`;
        ctx.fill();
      }

      // 2. Dynamic energy web + triangular filaments near cursor
      if (mouse.active && nearMouse.length > 0) {
        nearMouse.sort((a, b) => a.dist - b.dist);
        const cap = Math.min(nearMouse.length, 14);
        for (let i = 0; i < cap; i++) {
          const a = nearMouse[i];
          const alpha = (1 - a.dist / GRAVITY_RADIUS) * 0.65 * webAlphaScale;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(a.node.x, a.node.y);
          ctx.strokeStyle = a.node.gold
            ? `rgba(56, 189, 248, ${alpha})`
            : `rgba(0, 240, 255, ${alpha})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Triangular links between neighboring nodes
          if (i + 1 < cap) {
            const b = nearMouse[i + 1];
            const nd = Math.hypot(a.node.x - b.node.x, a.node.y - b.node.y);
            if (nd < 150) {
              ctx.beginPath();
              ctx.moveTo(a.node.x, a.node.y);
              ctx.lineTo(b.node.x, b.node.y);
              ctx.strokeStyle = `rgba(37, 99, 235, ${alpha * 0.72})`;
              ctx.lineWidth = 0.85;
              ctx.stroke();
            }
          }
        }
      }

      // 3. Tapered Multi-Color Plasma / Laser Ribbon Trail (Cyan -> Blue -> Gold)
      if (ribbon.length > 2) {
        for (let i = 1; i < ribbon.length; i++) {
          const p0 = ribbon[i - 1];
          const p1 = ribbon[i];
          const ratio = i / ribbon.length;
          p1.life -= 0.042;
          const alpha = Math.max(0, ratio * p1.life * 0.9);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = ratio * 6.5;
          if (ratio > 0.68) {
            ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          } else if (ratio > 0.34) {
            ctx.strokeStyle = `rgba(37, 99, 235, ${alpha})`;
          } else {
            ctx.strokeStyle = `rgba(224, 242, 254, ${alpha * 0.78})`;
          }
          ctx.stroke();
        }
        while (ribbon.length > 0 && ribbon[0].life <= 0.03) ribbon.shift();
      }

      // 4. Dissolving Ember Sparks
      const nextS = [];
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.03;
        if (s.life > 0.03) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
          ctx.fillStyle = s.gold
            ? `rgba(224, 242, 254, ${s.life})`
            : `rgba(0, 240, 255, ${s.life})`;
          ctx.fill();
          nextS.push(s);
        }
      }
      sparks = nextS;

      // 5. Multi-Ring Holographic Shockwave Pulses on Click
      const nextSW = [];
      for (const sw of shockwaves) {
        sw.r += 4.6;
        sw.life -= 0.028;
        if (sw.life > 0.02) {
          ctx.beginPath();
          ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 240, 255, ${sw.life * 0.72})`;
          ctx.lineWidth = 2.0;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(sw.x, sw.y, Math.max(2, sw.r * 0.68), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(56, 189, 248, ${sw.life * 0.55})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          nextSW.push(sw);
        }
      }
      shockwaves = nextSW;

      requestAnimationFrame(loop);
    }

    loop();
  }

  function openAuthModal() {
    document.getElementById('auth-modal')?.classList.remove('hidden');
  }

  function performInstantDemoLogin() {
    state.user = {
      id: DEMO_DELEGATE.id,
      name: DEMO_DELEGATE.name,
      college: DEMO_DELEGATE.college,
      email: DEMO_DELEGATE.email,
      passId: DEMO_DELEGATE.passId,
      role: 'delegate',
      isDemo: true,
    };
    const defaults = Array.isArray(DEMO_DELEGATE.defaultEvents)
      ? DEMO_DELEGATE.defaultEvents
      : ['ehax-ctf-2026', 'robowars'];
    state.registrations = new Set([...state.registrations, ...defaults]);
    if (state.registrations.size === 0) {
      defaults.forEach((id) => state.registrations.add(id));
    }
    saveJSON(StorageKeys.USER, state.user);
    saveJSON(StorageKeys.REGS, [...state.registrations]);
    document.getElementById('auth-modal')?.classList.add('hidden');
    renderDelegatePass();
    renderEventsGrid();
    if (state.route !== 'pass') navigateTo('pass');
    toast(`Demo Pass unlocked: ${state.user.name} (${state.user.passId})`, 'success');
  }

  function initAuthModal() {
    const modal = document.getElementById('auth-modal');
    const tabPw = document.getElementById('tab-password');
    const tabOtp = document.getElementById('tab-otp');
    const formPw = document.getElementById('form-password-auth');
    const formOtp = document.getElementById('form-otp-auth');
    const authHint = document.getElementById('auth-mode-hint');

    if (authHint) {
      authHint.textContent =
        'Standalone Demo Mode: Enter any name, email & password (or any 6-digit OTP) — or click Instant Demo Login below.';
    }

    tabPw?.addEventListener('click', () => {
      tabPw.className = 'btn btn-primary btn-sm';
      tabOtp.className = 'btn btn-ghost btn-sm';
      formPw.classList.remove('hidden');
      formOtp.classList.add('hidden');
    });
    tabOtp?.addEventListener('click', () => {
      tabOtp.className = 'btn btn-primary btn-sm';
      tabPw.className = 'btn btn-ghost btn-sm';
      formOtp.classList.remove('hidden');
      formPw.classList.add('hidden');
    });

    formPw?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('auth-name').value.trim() || 'Guest Innovator';
      const college = document.getElementById('auth-college').value.trim() || 'Delhi Technological University';
      const email = document.getElementById('auth-email').value.trim().toLowerCase() || `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@dtu.demo`;
      state.user = {
        id: `demo-${Date.now()}`,
        name,
        college,
        email,
        passId: generatePassId(`${email}-${name}`),
        role: 'delegate',
        isDemo: true,
      };
      saveJSON(StorageKeys.USER, state.user);
      modal.classList.add('hidden');
      renderDelegatePass();
      toast(`Delegate Pass minted: ${state.user.passId}`, 'success');
    });

    document.getElementById('send-otp-btn')?.addEventListener('click', () => {
      const rawEmail = document.getElementById('otp-email').value.trim().toLowerCase();
      state.pendingOtpEmail = rawEmail || 'delegate@dtu.demo';
      state.demoOtpCode = String(Math.floor(100000 + Math.random() * 900000));
      document.getElementById('otp-code').value = state.demoOtpCode;
      document.getElementById('otp-step-2').classList.remove('hidden');
      toast(`Demo 6-digit OTP ready: ${state.demoOtpCode} (any 6 digits accepted)`, 'success');
    });

    document.getElementById('verify-otp-btn')?.addEventListener('click', () => {
      const code = document.getElementById('otp-code').value.trim();
      const name = document.getElementById('otp-name').value.trim() || 'DTU Delegate';
      const college = document.getElementById('otp-college').value.trim() || 'Delhi Technological University';
      const email = state.pendingOtpEmail || document.getElementById('otp-email').value.trim().toLowerCase() || 'delegate@dtu.demo';
      if (code && !/^\d{6}$/.test(code)) {
        toast('Demo OTP accepts any 6 digits (or leave blank to continue).', 'error');
        return;
      }
      state.user = {
        id: `demo-otp-${Date.now()}`,
        name,
        college,
        email,
        passId: generatePassId(`${email}-${name}`),
        role: 'delegate',
        isDemo: true,
      };
      saveJSON(StorageKeys.USER, state.user);
      modal.classList.add('hidden');
      renderDelegatePass();
      toast(`Demo OTP accepted! Pass ID: ${state.user.passId}`, 'success');
    });

    document.getElementById('modal-instant-demo-btn')?.addEventListener('click', performInstantDemoLogin);
    document.getElementById('pass-instant-demo-btn')?.addEventListener('click', performInstantDemoLogin);
    document.getElementById('pass-open-auth-btn')?.addEventListener('click', openAuthModal);
    document.getElementById('pass-signout-btn')?.addEventListener('click', () => {
      state.user = null;
      localStorage.removeItem(StorageKeys.USER);
      renderDelegatePass();
      toast('Signed out of local demo session.');
    });
  }

  /* -------------------------------------------------------------------------
     6. SCHEDULE, PRO-NITES & LOCAL LEADERBOARD
     ------------------------------------------------------------------------- */
  function renderLeaderboard() {
    const tbody = document.getElementById('leaderboard-tbody');
    if (!tbody) return;
    const sorted = [...state.leaderboard].sort((a, b) => b.points - a.points);
    safeSetHTML(
      tbody,
      sorted
        .map((row, idx) => {
          const rank = idx + 1;
          return `
        <tr>
          <td><span class="rank-badge ${rank <= 3 ? `rank-${rank}` : ''}">${rank}</span></td>
          <td><strong style="color:#FFFFFF;">${esc(row.participant)}</strong></td>
          <td class="text-muted">${esc(row.event)}</td>
          <td class="text-gold"><strong>${Number(row.points).toLocaleString()}</strong></td>
          <td style="color:#34d399;">${esc(row.trend || '—')}</td>
        </tr>`;
        })
        .join('')
    );
  }

  function initLocalLeaderboard() {
    const liveLabel = document.getElementById('lb-live-label');
    if (liveLabel) liveLabel.textContent = 'LOCAL DEMO FEED';
    renderLeaderboard();
  }

  function renderProNitesAndSchedule() {
    const pnMarkup = DATA.PRO_NITES.map(
      (pn) => `
      <article class="pronite-card glass-panel hud-frame">
        <div class="hud-corners"></div>
        <div class="pronite-time">${esc(pn.day)} • ${esc(pn.time)}</div>
        <h3 class="pronite-title">${esc(pn.title)}</h3>
        <div class="mono text-gold" style="font-size:0.78rem;margin-bottom:6px;">${esc(pn.artist)} @ ${esc(pn.venue)}</div>
        <p class="pronite-sub">${esc(pn.desc)}</p>
      </article>`
    ).join('');
    safeSetHTML(document.getElementById('pronites-strip'), pnMarkup);
    safeSetHTML(document.getElementById('home-pronites-strip'), pnMarkup);

    const tabs = document.querySelectorAll('[data-sched-day]');
    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scheduleDay = btn.dataset.schedDay;
        tabs.forEach((t) => {
          t.className = t.dataset.schedDay === state.scheduleDay ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm';
        });
        renderTimeline();
      });
    });
    renderTimeline();
  }

  function renderTimeline() {
    const list = document.getElementById('schedule-timeline');
    if (!list) return;
    const dayEvents = allEvents.filter((e) => e.day === state.scheduleDay);
    safeSetHTML(
      list,
      dayEvents
        .map(
          (e) => `
      <div class="timeline-item">
        <div class="timeline-time">${esc(e.time)}</div>
        <div>
          <div class="timeline-name">${esc(e.title)}</div>
          <div class="timeline-venue">${esc(e.venue)} • ${esc(e.society)} • <span style="color:#F59E0B;">${esc(e.prize)}</span></div>
        </div>
      </div>`
        )
        .join('')
    );
  }

  /* -------------------------------------------------------------------------
     7. REALISTIC 7-LANDMARK DTU CAMPUS ARCHITECTURAL MAP
     ------------------------------------------------------------------------- */
  function renderCampusZone(zoneId) {
    state.activeZoneId = zoneId;
    const zone = DATA.CAMPUS_ZONES.find((z) => z.id === zoneId) || DATA.CAMPUS_ZONES[0];
    document.querySelectorAll('.zone-node').forEach((n) =>
      n.classList.toggle('active', n.dataset.zone === zone.id)
    );
    const panel = document.getElementById('campus-zone-detail');
    if (!panel) return;
    safeSetHTML(
      panel,
      `
      <span class="gold-tag">${esc(zone.code)}</span>
      <h3 class="section-title" style="font-size:1.4rem;">${esc(zone.name)}</h3>
      <div class="zone-stat-row">
        <span class="telemetry-badge">CAPACITY: <strong>${esc(zone.capacity)}</strong></span>
        <span class="telemetry-badge">WALK: <strong style="color:#F59E0B;">${esc(zone.walkTime || '3–7 min')}</strong></span>
      </div>
      <p style="color:#CBD5E1;font-size:0.9rem;line-height:1.6;"><strong>Directions:</strong> ${esc(zone.directions)}</p>
      <div>
        <div class="mono text-cyan" style="font-size:0.72rem;margin-bottom:8px;letter-spacing:0.1em;">LIVE EVENT ROSTER &amp; FACILITIES</div>
        <ul class="rule-list" style="margin:0;">
          ${zone.highlights.map((h) => `<li>${esc(h)}</li>`).join('')}
        </ul>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="zone-jump-events">Browse Contests at This Landmark →</button>
    `
    );
    document.getElementById('zone-jump-events')?.addEventListener('click', () => {
      const targetVenue = (zone.matchVenues && zone.matchVenues[0]) || 'ALL';
      state.filter.venue = ['SPS 9–12', 'Academic Block', 'DTU Sports Complex', 'OAT'].includes(targetVenue)
        ? targetVenue
        : 'ALL';
      const sel = document.getElementById('venue-filter');
      if (sel) sel.value = state.filter.venue;
      state.eventPage = 1;
      renderEventsGrid();
      navigateTo('events');
    });
  }

  function initCampusExplorer() {
    document.querySelectorAll('.zone-node').forEach((node) => {
      node.addEventListener('click', () => renderCampusZone(node.dataset.zone));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderCampusZone(node.dataset.zone);
        }
      });
    });

    const svg = document.getElementById('dtu-campus-svg');
    const applyZoom = () => {
      if (svg) svg.style.transform = `scale(${state.mapZoom})`;
    };
    document.getElementById('map-zoom-in')?.addEventListener('click', () => {
      state.mapZoom = Math.min(1.6, +(state.mapZoom + 0.15).toFixed(2));
      applyZoom();
    });
    document.getElementById('map-zoom-out')?.addEventListener('click', () => {
      state.mapZoom = Math.max(0.85, +(state.mapZoom - 0.15).toFixed(2));
      applyZoom();
    });
    document.getElementById('map-zoom-reset')?.addEventListener('click', () => {
      state.mapZoom = 1;
      applyZoom();
    });

    renderCampusZone('oat');
  }

  /* -------------------------------------------------------------------------
     8. COUNCIL, 20+ SOCIETIES, R&D SHOWCASE & SPONSORS
     ------------------------------------------------------------------------- */
  function renderStaticDirectories() {
    safeSetHTML(
      document.getElementById('council-grid'),
      DATA.COUNCIL_LEADERSHIP.map(
        (m) => `
      <div class="council-card glass-panel hud-frame">
        <div class="hud-corners"></div>
        <div class="council-avatar">${esc(m.initials)}</div>
        <div>
          <div class="council-name">${esc(m.name)}</div>
          <div class="council-role">${esc(m.role)}</div>
        </div>
      </div>`
      ).join('')
    );

    safeSetHTML(
      document.getElementById('societies-strip'),
      DATA.DTU_SOCIETIES.map((soc) => `<span class="society-chip">${esc(soc)}</span>`).join('')
    );

    safeSetHTML(
      document.getElementById('rnd-grid'),
      DATA.RND_SHOWCASE.map(
        (item) => `
      <article class="rnd-card glass-panel hud-frame">
        <div class="hud-corners"></div>
        <span class="rnd-tag">${esc(item.tag)}</span>
        <h3 class="rnd-title">${esc(item.title)}</h3>
        <div class="mono text-gold" style="font-size:0.72rem;">${esc(item.team)}</div>
        <p class="rnd-desc">${esc(item.desc)}</p>
      </article>`
      ).join('')
    );

    safeSetHTML(
      document.getElementById('sponsors-grid'),
      DATA.SPONSORS.map(
        ([name, tier]) => `
      <div class="sponsor-tile glass-panel">
        <span>${esc(name)}</span>
        <span class="sponsor-tier" style="color:#F59E0B;">${esc(tier)}</span>
      </div>`
      ).join('')
    );
  }

  /* -------------------------------------------------------------------------
     9. INVICTUS-AI ASSISTANT
     ------------------------------------------------------------------------- */
  function initAiAssistant() {
    const fab = document.getElementById('ai-fab');
    const drawer = document.getElementById('ai-drawer');
    const msgs = document.getElementById('ai-messages');
    const input = document.getElementById('ai-input');
    if (!fab || !drawer) return;

    fab.addEventListener('click', () => drawer.classList.toggle('hidden'));
    document.getElementById('ai-close-btn')?.addEventListener('click', () => drawer.classList.add('hidden'));

    function appendMsg(role, text) {
      const div = document.createElement('div');
      div.className = `ai-msg ${role}`;
      safeSetHTML(div, esc(text).replace(/\n/g, '<br>'));
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    }

    function localReply(prompt) {
      const q = prompt.toLowerCase();
      if (q.includes('pro-nite') || q.includes('rahgir') || q.includes('chirag') || q.includes('drone')) {
        return 'Pro-Nites Schedule:\n• Feb 28, 5:00 PM @ OAT: Chirag Panjwani Stand-up\n• Mar 1, 6:00 PM @ OAT: Rahgir Live Music\n• Mar 1, 7:30 PM @ Sports Complex: Closing Aerial Drone Light Show';
      }
      if (q.includes('pass') || q.includes('login') || q.includes('register') || q.includes('demo')) {
        return 'Delegate Pass (Demo Mode):\n• Open "SIGN IN / PASS" in the navbar.\n• Enter any name/email/password, use any 6-digit OTP, or click Instant Demo Login (Aarav Sharma • INV26-DTU-2026).';
      }
      if (q.includes('day 1') || q.includes('feb 27')) {
        const d1 = allEvents.filter((e) => e.day === 'Day 1').slice(0, 5);
        return 'Top Day 1 (Feb 27) Picks:\n' + d1.map((e) => `• ${e.time} — ${e.title} (${e.venue})`).join('\n');
      }
      if (q.includes('day 2') || q.includes('feb 28')) {
        const d2 = allEvents.filter((e) => e.day === 'Day 2').slice(0, 5);
        return 'Top Day 2 (Feb 28) Picks:\n' + d2.map((e) => `• ${e.time} — ${e.title} (${e.venue})`).join('\n');
      }
      if (q.includes('day 3') || q.includes('mar 1')) {
        const d3 = allEvents.filter((e) => e.day === 'Day 3').slice(0, 5);
        return 'Top Day 3 (Mar 1) Picks:\n' + d3.map((e) => `• ${e.time} — ${e.title} (${e.venue})`).join('\n');
      }
      const cleaned = prompt.replace(/[^a-zA-Z0-9\s]/g, ' ').trim();
      let { results } = eventsIndex.query({ keyword: cleaned });
      if (results.length === 0) {
        const tokens = cleaned.split(/\s+/).filter((w) => w.length >= 3 && !['and', 'the', 'for', 'with', 'events', 'event', 'show'].includes(w.toLowerCase()));
        const seen = new Set();
        results = [];
        for (const tok of tokens) {
          for (const ev of eventsIndex.query({ keyword: tok }).results) {
            if (!seen.has(ev.id)) {
              seen.add(ev.id);
              results.push(ev);
            }
          }
        }
      }
      if (results.length > 0) {
        return `Found ${results.length} match${results.length === 1 ? '' : 'es'} in local EventsIndex:\n` + results.slice(0, 4).map((e) => `• ${e.title} (${e.day}, ${e.time} @ ${e.venue}, ${e.prize})`).join('\n');
      }
      return `Searching ${allEvents.length} events locally — try asking about 'CTF', 'RoboWars', 'IGTS', 'Hackathon', 'Day 1', 'Day 2', 'Day 3', 'Pro-Nites', or 'Delegate Pass'!`;
    }

    function askAi(prompt) {
      appendMsg('user', prompt);
      setTimeout(() => appendMsg('bot', localReply(prompt)), 180);
    }

    document.getElementById('ai-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      askAi(val);
    });
    document.querySelectorAll('.ai-chip').forEach((chip) => {
      chip.addEventListener('click', () => askAi(chip.dataset.prompt));
    });
  }

  /* -------------------------------------------------------------------------
     10. COUNCIL ADMIN STUDIO PREVIEW (#/council-studio) — LOCALSTORAGE ONLY
     ------------------------------------------------------------------------- */
  function renderCouncilStudio() {
    const container = document.getElementById('studio-content');
    if (!container) return;
    const isAdmin =
      (state.user && state.user.role === 'council_admin') ||
      CFG.ALLOW_DEMO_ADMIN_PREVIEW !== false;

    if (!isAdmin) {
      safeSetHTML(
        container,
        `<div class="glass-panel panel-box hud-frame" style="max-width:560px;margin:40px auto;text-align:center;">
          <div class="hud-corners"></div>
          <span class="telemetry-tag" style="border-color:#ff3b6b;color:#ff7a9e;">ACCESS DENIED // DEMO LOCK</span>
          <h2 class="section-title" style="margin:14px 0;">Council Admin Required</h2>
          <p class="text-muted">Studio preview is disabled in this configuration.</p>
          <a href="#/home" class="btn btn-secondary" style="margin-top:16px;">Return Home</a>
        </div>`
      );
      return;
    }

    safeSetHTML(
      container,
      `<div class="studio-grid">
        <div class="glass-panel panel-box hud-frame">
          <div class="hud-corners"></div>
          <h3 class="panel-title">Update Live Leaderboard</h3>
          <form id="studio-lb-form" class="form-stack" style="margin-top:12px;">
            <label class="form-label">Team / Society<input id="st-lb-name" class="input-field" placeholder="e.g. EHAX DTU" required></label>
            <label class="form-label">Event<input id="st-lb-event" class="input-field" placeholder="e.g. EHAX CTF 2026" required></label>
            <label class="form-label">Points<input id="st-lb-points" type="number" min="0" max="99999" class="input-field" placeholder="3000" required></label>
            <button type="submit" class="btn btn-primary">Push Score Update</button>
          </form>
        </div>
        <div class="glass-panel panel-box hud-frame">
          <div class="hud-corners"></div>
          <h3 class="panel-title">Platform Telemetry</h3>
          <div class="event-meta" style="margin-top:12px;">
            <span>TOTAL CONTESTS: <strong>${allEvents.length}</strong></span>
            <span>REGISTRATIONS: <strong>11,465+</strong></span>
            <span>PASS REGS: <strong>${state.registrations.size}</strong></span>
            <span>STORAGE: <strong>LOCALSTORAGE DEMO</strong></span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
            <a href="#/home" class="btn btn-secondary btn-sm">← Exit Council Studio</a>
            <button type="button" id="studio-reset-btn" class="btn btn-danger btn-sm">Reset Local Demo Data</button>
          </div>
        </div>
      </div>`
    );

    document.getElementById('studio-lb-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const participant = document.getElementById('st-lb-name').value.trim();
      const eventName = document.getElementById('st-lb-event').value.trim();
      const points = Number(document.getElementById('st-lb-points').value);
      if (!participant || !eventName || Number.isNaN(points)) return;
      const existing = state.leaderboard.find((r) => r.participant.toLowerCase() === participant.toLowerCase());
      if (existing) {
        const diff = points - existing.points;
        existing.points = points;
        existing.event = eventName;
        existing.trend = diff >= 0 ? `▲ +${diff}` : `▼ ${diff}`;
      } else {
        state.leaderboard.push({ id: `lb-${Date.now()}`, participant, event: eventName, points, trend: 'NEW' });
      }
      saveJSON(StorageKeys.LB, state.leaderboard);
      renderLeaderboard();
      toast(`Leaderboard updated locally: ${participant} → ${points} pts`, 'success');
      e.target.reset();
    });

    document.getElementById('studio-reset-btn')?.addEventListener('click', () => {
      Object.values(StorageKeys).forEach((k) => localStorage.removeItem(k));
      state.user = null;
      state.registrations = new Set(DEMO_DELEGATE.defaultEvents || ['ehax-ctf-2026', 'robowars']);
      state.leaderboard = [...DATA.INITIAL_LEADERBOARD];
      renderDelegatePass();
      renderEventsGrid();
      renderLeaderboard();
      renderCouncilStudio();
      toast('Local demo data reset to defaults.');
    });
  }

  function initModalsBackdropClose() {
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.dataset.closeModal)?.classList.add('hidden');
      });
    });
  }

  /* -------------------------------------------------------------------------
     11. FUTURISTIC SPACESHIP & 120+ SWARM-DRONE LASER INTRO
     Phase 1 (0.0s - 1.5s): Tech-Cruiser warp-in & 120-drone deployment
     Phase 2 (1.5s - 4.0s): Laser sparkle beams etch "INVICTUS '26"
     Phase 3 (4.0s - 6.0s): Official Technical Council Holographic HUD
     ------------------------------------------------------------------------- */
  function initSpaceshipSwarmIntro() {
    const stage = document.getElementById('intro-stage');
    const canvas = document.getElementById('intro-swarm-canvas');
    const emblemSvg = document.getElementById('intro-emblem-svg');
    const revealRect = document.getElementById('intro-reveal-rect');
    const lotus = document.getElementById('intro-lotus');
    const inviteCard = document.getElementById('intro-invite-card');
    const skipBtn = document.getElementById('intro-skip-btn');
    const enterBtn = document.getElementById('intro-enter-btn');
    const navReplayBtn = document.getElementById('nav-replay-intro-btn');
    const footReplayBtn = document.getElementById('replay-intro-btn');
    if (!stage || !canvas || !revealRect) return;

    const ctx = canvas.getContext('2d');
    let W = window.innerWidth;
    let H = window.innerHeight;
    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W;
      canvas.height = H;
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let drones = [];
    let sparks = [];
    let ionTrail = [];
    let rafId = null;
    let autoTimer = null;
    let dismissed = false;

    function spawnDrones(originX, originY, embRect) {
      drones = Array.from({ length: 120 }, (_, i) => {
        const angle = (i / 120) * Math.PI * 2;
        const spread = 140 + Math.random() * 240;
        const targetX = embRect.left + (i / 120) * embRect.width;
        const targetY =
          embRect.top +
          embRect.height * (i % 2 === 0 ? -0.18 - Math.random() * 0.4 : 1.18 + Math.random() * 0.4);
        return {
          x: originX + (Math.random() - 0.5) * 40,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * (2.5 + Math.random() * 4.5),
          vy: Math.sin(angle) * (1.8 + Math.random() * 3.5),
          tx: targetX,
          ty: targetY,
          size: 1.6 + (i % 3) * 0.7,
          hueWhite: i % 4 === 0,
          spread,
        };
      });
    }

    function drawSpaceship(x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      // Engine glow plume
      const grad = ctx.createLinearGradient(-72, 0, 0, 0);
      grad.addColorStop(0, 'rgba(37, 99, 235, 0)');
      grad.addColorStop(0.6, 'rgba(0, 240, 255, 0.55)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
      ctx.beginPath();
      ctx.moveTo(-72, 0);
      ctx.lineTo(-14, -7);
      ctx.lineTo(-14, 7);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Sleek Delta Tech-Cruiser Hull
      ctx.beginPath();
      ctx.moveTo(32, 0);
      ctx.lineTo(-16, -15);
      ctx.lineTo(-24, -6);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-24, 6);
      ctx.lineTo(-16, 15);
      ctx.closePath();
      ctx.fillStyle = '#07142e';
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();

      // Cockpit canopy
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(-2, -4);
      ctx.lineTo(-2, 4);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      ctx.restore();
    }

    function emitSparks(x, y, count = 4) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 1.4 + Math.random() * 4.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 1,
          size: 1.2 + Math.random() * 2.1,
          white: Math.random() > 0.45,
        });
      }
    }

    function dismissIntro() {
      if (dismissed) return;
      dismissed = true;
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      stage.classList.add('dismissed');
    }

    function startIntro() {
      dismissed = false;
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      drones = [];
      sparks = [];
      ionTrail = [];
      revealRect.setAttribute('width', '0');
      lotus?.classList.remove('revealed');
      inviteCard?.classList.remove('revealed');
      stage.classList.remove('dismissed');

      const t0 = performance.now();
      let deployed = false;
      let invited = false;

      function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
      }

      function tick(now) {
        if (dismissed) return;
        const elapsed = (now - t0) / 1000;
        const syncProgress = Math.min(100, Math.round(elapsed / 4 * 100));
        const syncLabel = document.getElementById('intro-sync-label');
        const syncFill = document.getElementById('intro-sync-fill');
        if (syncLabel) syncLabel.textContent = '[ SWARM FORMATION // DTU TECHNICAL COUNCIL: ' + syncProgress + '% ]';
        if (syncFill) syncFill.style.width = syncProgress + '%';

        const embRect = emblemSvg.getBoundingClientRect();

        ctx.clearRect(0, 0, W, H);

        // Phase 1: Spaceship Warp-In & Deploy 120+ Drones (0.0s - 1.5s)
        if (elapsed < 1.8) {
          const p = Math.min(1, elapsed / 1.5);
          const ep = easeOutCubic(p);
          const sx = -80 + (W + 160) * ep;
          const sy = H * 0.62 - H * 0.36 * ep;
          const angle = Math.atan2(-H * 0.36, W + 160);

          ionTrail.push({ x: sx, y: sy, life: 1 });
          if (ionTrail.length > 34) ionTrail.shift();

          for (let i = 1; i < ionTrail.length; i++) {
            const a = ionTrail[i - 1];
            const b = ionTrail[i];
            const ratio = i / ionTrail.length;
            b.life -= 0.032;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineWidth = ratio * 8;
            ctx.strokeStyle =
              ratio > 0.65
                ? `rgba(0, 240, 255, ${Math.max(0, ratio * b.life * 0.85)})`
                : `rgba(37, 99, 235, ${Math.max(0, ratio * b.life * 0.7)})`;
            ctx.stroke();
          }

          drawSpaceship(sx, sy, angle);

          if (!deployed && elapsed > 0.55) {
            deployed = true;
            spawnDrones(sx, sy, embRect);
            emitSparks(sx, sy, 22);
          }
        }

        // Phase 2: Drones form & fire synchronized laser sparkle beams (1.5s - 4.0s)
        if (drones.length > 0) {
          const formProgress = Math.max(0, Math.min(1, (elapsed - 1.45) / 2.45));
          const etchX = embRect.left + embRect.width * formProgress;

          if (elapsed >= 1.45 && elapsed < 4.1) {
            revealRect.setAttribute('width', String(Math.round(formProgress * 1120)));
            lotus?.classList.add('revealed');
          }

          for (let i = 0; i < drones.length; i++) {
            const d = drones[i];
            if (elapsed > 1.15) {
              // Steer smoothly into formation
              d.x += (d.tx - d.x) * 0.085;
              d.y += (d.ty - d.y) * 0.085;
            } else {
              d.x += d.vx;
              d.y += d.vy;
              d.vx *= 0.96;
              d.vy *= 0.96;
            }

            // Draw micro-drone dot
            ctx.beginPath();
            ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
            ctx.fillStyle = d.hueWhite ? '#FFFFFF' : '#00F0FF';
            ctx.shadowColor = '#00F0FF';
            ctx.shadowBlur = 8;
            ctx.fill();

            // Synchronized laser beams welding the active sweep front
            if (elapsed >= 1.45 && elapsed < 3.95 && i % 6 === 0 && Math.abs(d.tx - etchX) < 190) {
              ctx.beginPath();
              ctx.moveTo(d.x, d.y);
              ctx.lineTo(etchX, embRect.top + embRect.height * 0.5);
              ctx.strokeStyle = i % 12 === 0 ? 'rgba(255,255,255,0.68)' : 'rgba(0,240,255,0.52)';
              ctx.lineWidth = 1.25;
              ctx.stroke();
            }
          }
          ctx.shadowBlur = 0;

          if (elapsed >= 1.45 && elapsed < 3.95) {
            emitSparks(etchX, embRect.top + embRect.height * 0.5 + (Math.random() - 0.5) * 44, 5);
          }
        }

        // Phase 3: Holographic Invitation HUD Reveal (4.0s+)
        if (elapsed >= 4.0) {
          revealRect.setAttribute('width', '1120');
          lotus?.classList.add('revealed');
          if (!invited) {
            invited = true;
            emitSparks(embRect.left + embRect.width * 0.5, embRect.top + embRect.height * 0.5, 26);
            inviteCard?.classList.add('revealed');
            autoTimer = setTimeout(dismissIntro, 3200);
          }
        }

        // Render sparks
        const nextS = [];
        for (const s of sparks) {
          s.x += s.vx;
          s.y += s.vy;
          s.life -= 0.032;
          if (s.life > 0.03) {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * s.life, 0, Math.PI * 2);
            ctx.fillStyle = s.white
              ? `rgba(255, 255, 255, ${s.life})`
              : `rgba(0, 240, 255, ${s.life})`;
            ctx.fill();
            nextS.push(s);
          }
        }
        sparks = nextS;

        if (elapsed < 7.6 || sparks.length > 0) {
          rafId = requestAnimationFrame(tick);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    skipBtn?.addEventListener('click', dismissIntro);
    enterBtn?.addEventListener('click', dismissIntro);
    navReplayBtn?.addEventListener('click', startIntro);
    footReplayBtn?.addEventListener('click', startIntro);

    startIntro();
  }

  function boot() {
    renderHomeHighlights();
    initEventFilters();
    initHoloTilt();
    initTechCursorFX();
    initAuthModal();
    renderDelegatePass();
    initLocalLeaderboard();
    renderProNitesAndSchedule();
    initCampusExplorer();
    renderStaticDirectories();
    initAiAssistant();
    initModalsBackdropClose();
    initNavAndRouter();
    initSpaceshipSwarmIntro();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
