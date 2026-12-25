/* ============================================================================
   INVICTUS '26 — DTU | Complete Dataset (64 Events) & O(1) Inverted Index
   Domains:
     1. Cybersecurity & Coding
     2. Robotics, Electronics & Hardware
     3. AI, Hackathons & UI/UX Design
     4. Civil, Mechanical & Applied Sciences
     5. Strategy, Management & Game Theory
     6. Quizzes, Gaming & Informal
   ============================================================================ */

(function () {
  'use strict';

  const DOMAINS = [
    'Cybersecurity & Coding',
    'Robotics, Electronics & Hardware',
    'AI, Hackathons & UI/UX Design',
    'Civil, Mechanical & Applied Sciences',
    'Strategy, Management & Game Theory',
    'Quizzes, Gaming & Informal',
  ];

  // Raw compact event definitions -> expanded into rich records
  const RAW_EVENTS = [
    // 1. Cybersecurity & Coding (14 events)
    ['ehax-ctf-2026', 'EHAX CTF 2026', 0, 'EHAX DTU', 'SPS 9–12', 'Day 1', '10:00 AM', '1–4', '₹50,000', 'Flagship Jeopardy-style Capture The Flag covering web exploitation, binary pwn, forensics, and reverse engineering.'],
    ['capture-the-real-flag', 'Capture the Real Flag', 0, 'CyberSec Cell', 'Academic Block', 'Day 2', '11:00 AM', '1–3', '₹20,000', 'Physical-meets-digital red-team hunt blending network intrusion puzzles with on-campus beacon clues.'],
    ['codelocks-igts', 'Codelocks (IGTS DTU)', 0, 'IGTS DTU', 'SPS 9–12', 'Day 1', '02:00 PM', '1–2', '₹12,000', 'Algorithmic lockout duel where contestants unlock logic vaults under strict time pressure.'],
    ['bits', 'BITS', 0, 'CodeChef DTU', 'SPS 9–12', 'Day 2', '09:30 AM', '1', '₹15,000', 'Bit-manipulation and low-level competitive programming sprint with live leaderboard freezes.'],
    ['code-or-die', 'Code Or Die', 0, 'Technical Council', 'Academic Block', 'Day 1', '04:00 PM', '1', '₹10,000', 'Knockout coding arena where the bottom percentile is eliminated after every escalating problem round.'],
    ['coderush', 'CodeRush', 0, 'DTU Coders', 'SPS 9–12', 'Day 2', '02:00 PM', '1–2', '₹18,000', 'Fast-paced ICPC-style team contest rewarding clean complexity and zero-penalty submissions.'],
    ['codecrunch', 'Codecrunch', 0, 'CSI DTU', 'Academic Block', 'Day 3', '10:00 AM', '1–2', '₹12,000', 'Optimize brute-force codebases under tight memory and millisecond runtime ceilings.'],
    ['code-kaze', 'Code Kaze', 0, 'Coding Ninjas DTU', 'SPS 9–12', 'Day 1', '12:30 PM', '1', '₹15,000', 'High-intensity algorithmic championship featuring graph theory, DP, and greedy showdowns.'],
    ['codeyog', 'CodeYog', 0, 'ACM DTU', 'Academic Block', 'Day 2', '01:00 PM', '2', '₹10,000', 'Pair-programming relay testing debugging composure, clean architecture, and DSA mastery.'],
    ['error-404', 'Error 404', 0, 'IEEE DTU', 'Academic Block', 'Day 1', '03:00 PM', '1–2', '₹8,000', 'Hunt subtle race conditions, broken pointers, and logic bugs across polyglot source files.'],
    ['reverse-engineering', 'Reverse Engineering', 0, 'EHAX DTU', 'SPS 9–12', 'Day 3', '11:30 AM', '1–2', '₹16,000', 'Disassemble obfuscated binaries and reconstruct hidden license checks using static and dynamic analysis.'],
    ['cryptoforge', 'CryptoForge', 0, 'EHAX DTU', 'Academic Block', 'Day 2', '04:00 PM', '1–3', '₹14,000', 'Break classical ciphers, lattice assumptions, and flawed RSA/AES implementations.'],
    ['decyber', 'Decyber', 0, 'CyberSec Cell', 'SPS 9–12', 'Day 3', '09:30 AM', '1–2', '₹10,000', 'OSINT, steganography, and packet-capture triage sprint modeled on real SOC incidents.'],
    ['keyspace', 'Keyspace', 0, 'Algorand Club', 'Academic Block', 'Day 2', '03:30 PM', '1–3', '₹12,000', 'Zero-knowledge proofs, cryptographic hash puzzles, and smart-contract auditing challenge.'],

    // 2. Robotics, Electronics & Hardware (11 events)
    ['robowars', 'RoboWars', 1, 'DTU Robotics', 'DTU Sports Complex', 'Day 2', '10:00 AM', '2–6', '₹1,20,000', 'DTU’s iconic steel-caged combat arena where heavyweight and middleweight battlebots collide.'],
    ['roborace', 'Roborace', 1, 'DTU Robotics', 'DTU Sports Complex', 'Day 1', '11:00 AM', '2–4', '₹35,000', 'High-speed all-terrain obstacle circuit testing torque, suspension, and wireless responsiveness.'],
    ['robo-soccer', 'Robo Soccer', 1, 'SRM/DTU Bots', 'DTU Sports Complex', 'Day 2', '02:30 PM', '2–4', '₹25,000', '2v2 tactical robotic football tournament combining striker precision with nimble defense.'],
    ['micromouse', 'Micromouse', 1, 'IEEE DTU', 'SPS 9–12', 'Day 1', '01:00 PM', '1–3', '₹22,000', 'Autonomous miniature bots map an unknown 16x16 maze using flood-fill and race to the center.'],
    ['line-following-robot', 'Line Following Robot', 1, 'DTU Robotics', 'Academic Block', 'Day 3', '10:00 AM', '1–3', '₹18,000', 'PID-tuned autonomous bots sprint across sharp hairpins, intersections, and inverted tracks.'],
    ['quidditch-drone-racing', 'Quidditch: Drone Racing', 1, 'Digimation x DTU Aero', 'DTU Sports Complex', 'Day 3', '02:00 PM', '1–3', '₹45,000', 'FPV quadcopter pilots thread glowing aerial hoops at blistering speed in the Sports Complex.'],
    ['short-circuit', 'Short Circuit', 1, 'ECE Society', 'Academic Block', 'Day 1', '02:00 PM', '1–2', '₹10,000', 'Hands-on breadboard debugging and analog/digital circuit synthesis against the clock.'],
    ['doped', 'Doped', 1, 'Semicon DTU', 'Academic Block', 'Day 2', '11:30 AM', '1–2', '₹12,000', 'VLSI, MOSFET, and semiconductor device design competition with live SPICE simulation.'],
    ['techloop', 'TechLoop', 1, 'IEEE DTU', 'Academic Block', 'Day 3', '01:00 PM', '2–3', '₹15,000', 'Embedded systems & IoT sprint using microcontrollers, sensors, and real-time telemetry.'],
    ['hvac-blitz', 'HVAC Blitz', 1, 'ASHRAE DTU', 'Academic Block', 'Day 2', '10:30 AM', '2–3', '₹10,000', 'Rapid thermal-load optimization and sustainable smart-building cooling challenge.'],
    ['autovate', 'Autovate', 1, 'SAE DTU', 'DTU Sports Complex', 'Day 1', '03:00 PM', '2–4', '₹25,000', 'EV powertrain, telemetry, and next-gen autonomous mobility prototyping showcase.'],

    // 3. AI, Hackathons & UI/UX Design (8 events)
    ['biohackathon-2', 'BioHackathon 2.0', 2, 'Biotech Society', 'SPS 9–12', 'Day 1', '09:00 AM', '2–4', '₹40,000', '24-hour interdisciplinary hackathon fusing computational biology, diagnostics, and AI modeling.'],
    ['digithon-2026', 'Digithon 2026', 2, 'Technical Council', 'SPS 9–12', 'Day 1', '10:00 AM', '2–4', '₹60,000', 'Invictus flagship 24-hour product & full-stack hackathon addressing campus and civic tech.'],
    ['hack-the-happiness', 'Hack the Happiness', 2, 'AI Club DTU', 'Academic Block', 'Day 2', '10:00 AM', '2–4', '₹25,000', 'Human-centered AI sprint building assistive wellness, accessibility, and civic delight tools.'],
    ['heistgpt', 'HeistGPT - The Agentic Escape', 2, 'AI Club DTU', 'SPS 9–12', 'Day 2', '01:30 PM', '1–3', '₹30,000', 'Craft prompt injections, guardrails, and autonomous agent workflows to escape a simulated vault.'],
    ['ilux', 'ILUX', 2, 'Design Society DTU', 'Academic Block', 'Day 1', '01:00 PM', '1–2', '₹18,000', 'Flagship UI/UX and futuristic interface designathon judged on craft, usability, and systems thinking.'],
    ['ai-vs-humans', "AI vs Humans: Who's Getting Fired First?", 2, 'Technical Council', 'OAT', 'Day 2', '03:00 PM', '1–2', '₹12,000', 'Live prompt-off and creative showdown pitting student specialists against frontier AI workflows.'],
    ['neuro-knockout', 'Neuro Knockout', 2, 'ML Collective DTU', 'SPS 9–12', 'Day 3', '10:30 AM', '1–3', '₹20,000', 'Head-to-head ML modeling tournament on noisy real-world telemetry datasets.'],
    ['astrosim', 'AstroSim', 2, 'Astronomy Club DTU', 'Academic Block', 'Day 3', '01:30 PM', '1–3', '₹15,000', 'Simulate orbital trajectories, exoplanet light curves, and gravitational slingshots.'],

    // 4. Civil, Mechanical & Applied Sciences (9 events)
    ['launchcraft', 'Launchcraft', 3, 'DTU Rocketry', 'DTU Sports Complex', 'Day 1', '09:30 AM', '2–4', '₹30,000', 'Design, stabilize, and launch water/compressed-air rockets aiming for maximum altitude and recovery.'],
    ['bridge-o-mania', 'Bridge-O-Mania', 3, 'ASCE DTU', 'Academic Block', 'Day 1', '12:00 PM', '2–4', '₹18,000', 'Construct high-efficiency popsicle-stick truss bridges and test them to structural failure.'],
    ['cad-battle', 'CAD Battle', 3, 'ASME DTU', 'Academic Block', 'Day 2', '10:00 AM', '1–2', '₹15,000', 'High-speed 3D parametric modeling showdown under strict geometric tolerance specs.'],
    ['seismic', 'SeismiC', 3, 'ICE DTU', 'Academic Block', 'Day 2', '01:30 PM', '2–4', '₹16,000', 'Engineer earthquake-resistant tower models subjected to escalating shake-table frequencies.'],
    ['surveyors-chase', "Surveyor's Chase", 3, 'Civil Society DTU', 'OAT', 'Day 1', '02:30 PM', '2–3', '₹10,000', 'Precision campus navigation and terrain leveling race using classic and digital surveying tools.'],
    ['celestial-capsule-crash', 'Celestial Capsule Crash', 3, 'DTU Aero', 'DTU Sports Complex', 'Day 3', '11:00 AM', '2–3', '₹14,000', 'Drop-test engineered lander capsules from height while keeping the fragile payload intact.'],
    ['pressure-pulse', 'Pressure Pulse', 3, 'ChemTech DTU', 'Academic Block', 'Day 2', '03:00 PM', '2–3', '₹12,000', 'Fluid-dynamics and pneumatic energy conversion challenge built around minimal leakage.'],
    ['the-great-separation', 'The Great Separation', 3, 'AIChE DTU', 'Academic Block', 'Day 3', '10:00 AM', '2–3', '₹12,000', 'Design an optimal multi-stage chemical separation process maximizing purity and yield.'],
    ['macgyver-challenge', 'MacGyver Challenge', 3, 'Technical Council', 'OAT', 'Day 3', '12:30 PM', '2–4', '₹15,000', 'Build a working engineering contraption on the spot using only a mystery box of scrap parts.'],

    // 5. Strategy, Management & Game Theory (12 events)
    ['the-black-ops', "Manifest '26: THE BLACK OPS", 4, 'Manifest DTU', 'SPS 9–12', 'Day 1', '11:30 AM', '2–3', '₹20,000', 'Covert corporate strategy and competitive intelligence simulation with hidden information rounds.'],
    ['stratedge', "Manifest '26: Stratedge", 4, 'Manifest DTU', 'Academic Block', 'Day 2', '10:00 AM', '2–3', '₹18,000', 'Flagship business strategy case challenge demanding sharp market entry and GTM roadmaps.'],
    ['crisis-catalyst', "Manifest '26: Crisis Catalyst", 4, 'Manifest DTU', 'SPS 9–12', 'Day 3', '11:00 AM', '2–3', '₹16,000', 'Navigate cascading PR, supply-chain, and regulatory meltdowns in a live war-room simulation.'],
    ['grand-nashify', 'Grand Nashify (IGTS DTU)', 4, 'IGTS DTU', 'Academic Block', 'Day 1', '01:30 PM', '1–2', '₹6,000', 'Classic game-theory battleground testing Nash equilibrium intuition, bluffing, and payoff optimization.'],
    ['stratezenith', 'Stratezenith (IGTS DTU)', 4, 'IGTS DTU', 'SPS 9–12', 'Day 2', '02:30 PM', '1–2', '₹6,000', 'Multi-agent strategic bidding and coalition showdown curated by the Indian Game Theory Society DTU.'],
    ['casequest-qubo', 'CaseQuest DTU x Qubo', 4, '180DC DTU x Qubo', 'SPS 9–12', 'Day 1', '02:30 PM', '2–4', '₹30,000', 'Solve a live connected-hardware and smart-home growth case co-authored with Qubo.'],
    ['ma-stratege', 'M&A Stratège', 4, 'Finance Club DTU', 'Academic Block', 'Day 2', '12:00 PM', '2–3', '₹15,000', 'Valuate acquisition targets, structure synergies, and defend your merger thesis before judges.'],
    ['pitchfork', 'PitchFork', 4, 'E-Cell DTU', 'OAT', 'Day 2', '01:00 PM', '1–4', '₹25,000', 'High-stakes startup pitch arena where student founders face rapid-fire investor Q&A.'],
    ['ecopreneurs', 'Ecopreneurs', 4, 'Enactus DTU', 'Academic Block', 'Day 3', '10:30 AM', '2–4', '₹15,000', 'Craft scalable social and green enterprise models solving urban sustainability problems.'],
    ['mock-stocks', 'Mock Stocks', 4, 'Finance Club DTU', 'SPS 9–12', 'Day 1', '03:30 PM', '1–2', '₹12,000', 'Simulated trading floor reacting in real time to breaking macro news and earnings shocks.'],
    ['nifty-nexus', 'Nifty Nexus', 4, 'Quant Society DTU', 'Academic Block', 'Day 2', '04:00 PM', '1–2', '₹14,000', 'Equity derivatives, hedging, and portfolio risk-management competition across volatile sessions.'],
    ['financial-cricket', 'Financial Cricket', 4, 'Finance Club DTU', 'OAT', 'Day 3', '02:00 PM', '2–3', '₹10,000', 'Strategic auction game fusing IPL franchise drafting with capital allocation discipline.'],
    ['ignite', 'IGNITE', 4, 'Technical Council', 'OAT', 'Day 1', '04:30 PM', '1–3', '₹15,000', 'Innovation ideathon turning bold campus concepts into crisp, executable prototypes.'],

    // 6. Quizzes, Gaming & Informal (10 events)
    ['chess-warfare', 'Chess Warfare', 5, 'DTU Chess x Chess.com', 'Academic Block', 'Day 1', '10:30 AM', '1', '₹12,000', 'Rapid and blitz Swiss tournament powered by Chess.com with nail-biting knockout finals.'],
    ['ps5-fiesta', 'PS5 Fiesta', 5, 'Gaming Society DTU', 'DTU Sports Complex', 'Day 2', '12:00 PM', '1–2', '₹15,000', 'Console esports arena featuring EA FC, Tekken, and Rocket League championship brackets.'],
    ['debatathon', 'Debatathon', 5, 'DTU Debating Soc', 'SPS 9–12', 'Day 1', '01:00 PM', '2', '₹10,000', 'Tech-policy and AI-ethics parliamentary debate pitting sharp rhetoric against hard evidence.'],
    ['lab-rats-quiz-4', 'Lab Rats Quiz 4.0', 5, 'Quiz Club DTU', 'Academic Block', 'Day 2', '11:00 AM', '2–3', '₹8,000', 'DTU’s signature sci-tech, pop-science, and engineering trivia showdown.'],
    ['jeopardy-eng', 'Jeopardy: Engineering Edition', 5, 'Quiz Club DTU', 'SPS 9–12', 'Day 3', '12:00 PM', '2–3', '₹8,000', 'Risk-reward buzzer board spanning algorithms, physics, spaceflight, and tech history.'],
    ['guessapalooza', 'Guessapalooza', 5, 'Informal Cell', 'OAT', 'Day 1', '03:30 PM', '2–3', '₹6,000', 'Visual clue guessing, Fermi estimation, and chaotic rapid-fire rounds at the OAT.'],
    ['squid-games', 'Squid Games - Think or Sink', 5, 'Technical Council', 'OAT', 'Day 2', '04:00 PM', '1–2', '₹12,000', 'Elimination-style campus survival games blending logic puzzles with steady nerves.'],
    ['jenga-snag', 'Jenga Snag', 5, 'Informal Cell', 'OAT', 'Day 3', '01:00 PM', '1–2', '₹4,000', 'Precision giant-Jenga duels with twist cards and sudden-death timers.'],
    ['chill-o-mania', 'Chill-O-Mania', 5, 'Informal Cell', 'OAT', 'Day 3', '03:00 PM', '1–4', '₹5,000', 'Relaxed mini-games zone with arcade sprints, reflex booths, and sponsor goodies.'],
    ['treasure-hunt', 'Treasure Hunt', 5, 'Technical Council', 'Academic Block', 'Day 3', '09:30 AM', '2–4', '₹15,000', 'Campus-wide cryptic cipher chase linking DTU landmarks, QR terminals, and hidden keys.'],
  ];

  const DATE_MAP = {
    'Day 1': 'Feb 27, 2026',
    'Day 2': 'Feb 28, 2026',
    'Day 3': 'Mar 1, 2026',
  };

  const EVENTS = RAW_EVENTS.map((row, idx) => {
    const [id, title, domainIdx, society, venue, day, time, teamSize, prize, description] = row;
    const domain = DOMAINS[domainIdx];
    return {
      id,
      index: idx + 1,
      title,
      domain,
      society,
      venue,
      day,
      date: DATE_MAP[day],
      time,
      teamSize,
      prize,
      mode: venue === 'DTU Sports Complex' || venue === 'OAT' ? 'Offline Arena' : 'Offline Campus',
      description,
      rules: [
        `Valid college ID and Invictus '26 Delegate Pass (INV26-DTU-XXXX) are mandatory for check-in at ${venue}.`,
        `Team size strictly enforced: ${teamSize} participant(s) per squad.`,
        'Bring fully charged laptops/hardware kits if required; power strips are provided in SPS & AB rooms.',
        'Zero tolerance for plagiarism, unauthorized automation, or unsportsmanlike conduct. Judges’ decisions are final.',
      ],
    };
  });

  /* -------------------------------------------------------------------------
     O(1) HASH-MAP & INVERTED INDEX FOR SUB-MILLISECOND FILTERING
     ------------------------------------------------------------------------- */
  class EventsIndex {
    constructor(events) {
      this.events = events;
      this.byId = new Map();
      this.byDomain = new Map();
      this.byVenue = new Map();
      this.byDay = new Map();
      this.tokenIndex = new Map(); // normalized token -> Set of event ids
      this.rebuild(events);
    }

    tokenize(text) {
      return String(text || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length >= 2);
    }

    rebuild(events) {
      this.events = events;
      this.byId.clear();
      this.byDomain.clear();
      this.byVenue.clear();
      this.byDay.clear();
      this.tokenIndex.clear();

      for (const ev of events) {
        this.byId.set(ev.id, ev);

        if (!this.byDomain.has(ev.domain)) this.byDomain.set(ev.domain, new Set());
        this.byDomain.get(ev.domain).add(ev.id);

        if (!this.byVenue.has(ev.venue)) this.byVenue.set(ev.venue, new Set());
        this.byVenue.get(ev.venue).add(ev.id);

        if (!this.byDay.has(ev.day)) this.byDay.set(ev.day, new Set());
        this.byDay.get(ev.day).add(ev.id);

        // Index exact tokens + short prefixes for instant prefix lookup
        const tokens = this.tokenize(
          `${ev.title} ${ev.domain} ${ev.society} ${ev.venue} ${ev.day} ${ev.description} ${ev.teamSize}`
        );
        for (const tok of tokens) {
          this.addToken(tok, ev.id);
          const maxPref = Math.min(tok.length, 6);
          for (let len = 2; len < maxPref; len++) {
            this.addToken(tok.slice(0, len), ev.id);
          }
        }
      }
    }

    addToken(token, id) {
      let bucket = this.tokenIndex.get(token);
      if (!bucket) {
        bucket = new Set();
        this.tokenIndex.set(token, bucket);
      }
      bucket.add(id);
    }

    getById(id) {
      return this.byId.get(id) || null;
    }

    query({ domain = 'ALL', venue = 'ALL', teamMode = 'ALL', keyword = '' } = {}) {
      const t0 = performance.now();
      let candidateIds = null;

      // Intersect O(1) Hash Sets
      if (domain !== 'ALL') {
        const set = this.byDomain.get(domain);
        candidateIds = set ? new Set(set) : new Set();
      }
      if (venue !== 'ALL') {
        const set = this.byVenue.get(venue) || new Set();
        candidateIds = candidateIds
          ? new Set([...candidateIds].filter((id) => set.has(id)))
          : new Set(set);
      }

      const tokens = this.tokenize(keyword);
      for (const tok of tokens) {
        const bucket = this.tokenIndex.get(tok);
        if (!bucket) {
          candidateIds = new Set();
          break;
        }
        candidateIds = candidateIds
          ? new Set([...candidateIds].filter((id) => bucket.has(id)))
          : new Set(bucket);
      }

      let results = candidateIds
        ? [...candidateIds].map((id) => this.byId.get(id)).filter(Boolean)
        : [...this.events];

      if (teamMode !== 'ALL') {
        results = results.filter((ev) => {
          const s = ev.teamSize;
          if (teamMode === 'SOLO') return s === '1' || s.startsWith('1–');
          if (teamMode === 'DUO') return s.includes('2');
          if (teamMode === 'SQUAD') return s.includes('3') || s.includes('4') || s.includes('6');
          return true;
        });
      }

      const elapsedMs = performance.now() - t0;
      return { results, elapsedMs };
    }
  }

  /* -------------------------------------------------------------------------
     PRO-NITES, CAMPUS ZONES, R&D, SPONSORS, COUNCIL & LEADERBOARD SEED
     ------------------------------------------------------------------------- */
  const PRO_NITES = [
    {
      id: 'pn-comedy',
      day: 'Day 2 • Feb 28, 2026',
      time: '5:00 PM IST',
      venue: 'Open Air Theatre (OAT)',
      title: 'Stand-up Comedy Night',
      artist: 'Chirag Panjwani',
      desc: 'Crowd-work chaos, sharp engineering humor, and packed-OAT laughs under the DTU night sky.',
    },
    {
      id: 'pn-music',
      day: 'Day 3 • Mar 1, 2026',
      time: '6:00 PM IST',
      venue: 'Open Air Theatre (OAT)',
      title: 'Live Music Night',
      artist: 'Rahgir',
      desc: 'Soulful acoustic storytelling and electric crowd sing-alongs headlining the closing evening.',
    },
    {
      id: 'pn-drones',
      day: 'Day 3 • Mar 1, 2026',
      time: '7:30 PM IST',
      venue: 'DTU Sports Complex',
      title: 'Closing Aerial Drone Light Show',
      artist: 'Invictus x Digimation Flights',
      desc: 'Synchronized illuminated drone formations painting DTU & Invictus ’26 emblems across the sky.',
    },
  ];

  const CAMPUS_ZONES = [
    {
      id: 'gate',
      name: 'Main Entrance Gate & Bawana Road',
      code: 'ZONE-01 // ENTRY & CHECK-IN',
      capacity: 'Registration Hub',
      walkTime: '0 min (Origin)',
      directions: 'Primary entrance off Main Bawana Road, Shahbad Daulatpur, Rohini. Present your QR Delegate Pass (INV26-DTU-XXXX) here for wristbands.',
      highlights: ['Delegate Pass Minting & QR Desk', 'Visitor Helpdesk & Baggage Tagging', 'Freedo Rentals Mobility Dock', 'Shuttle & E-Rickshaw Bay'],
      matchVenues: ['Main Gate'],
    },
    {
      id: 'admin',
      name: 'Administrative Block & Technical Council HQ',
      code: 'ZONE-02 // COMMAND HQ',
      capacity: 'Core Secretariat',
      walkTime: '3 min straight from Main Gate',
      directions: 'Central avenue facing the DTU Clock Tower lawn. Houses the Technical Council War Room, Faculty Coordinators, and Press Desk.',
      highlights: ['Technical Council Command Room (TC-01)', 'Sponsor & Partner Lounge', 'Arbitration & Rulebook Desk', 'Lost & Found / Medical Station'],
      matchVenues: ['Admin Block'],
    },
    {
      id: 'oat',
      name: 'Open Air Theatre (OAT)',
      code: 'ZONE-03 // AMPHITHEATRE',
      capacity: '4,500+',
      walkTime: '4 min from Main Gate (left lawns)',
      directions: 'Iconic stepped outdoor amphitheatre nestled beside the central lawns—heart of Invictus evenings and Pro-Nites.',
      highlights: ['Feb 28 (5:00 PM): Chirag Panjwani Stand-up', 'Mar 1 (6:00 PM): Rahgir Live Music', 'PitchFork', 'IGNITE', 'Squid Games'],
      matchVenues: ['OAT'],
    },
    {
      id: 'sports',
      name: 'DTU Sports Complex & Cricket Ground',
      code: 'ZONE-04 // MEGA ARENA',
      capacity: '6,000+',
      walkTime: '7 min east via Stadium Road',
      directions: 'Expansive east campus athletic grounds hosting heavyweight robotics cages, aerial drone tracks, and the closing light show.',
      highlights: ['Mar 1 (7:30 PM): Closing Aerial Drone Light Show', 'RoboWars Heavyweight Cage', 'Quidditch: Drone Racing', 'Roborace', 'Launchcraft', 'PS5 Fiesta'],
      matchVenues: ['DTU Sports Complex'],
    },
    {
      id: 'sps',
      name: 'Pragya Bhawan / SPS 1–12 (Lecture Halls)',
      code: 'ZONE-05 // COMPUTE HUB',
      capacity: '1,400+',
      walkTime: '5 min north along Central Spine',
      directions: 'Tiered air-conditioned lecture hall complex with high-speed power/LAN strips—headquarters for CTFs, coding, and strategy finals.',
      highlights: ['EHAX CTF 2026', 'Codelocks (IGTS DTU)', 'BITS', 'CodeRush', 'Manifest ’26: THE BLACK OPS', 'Lab Rats Quiz 4.0'],
      matchVenues: ['SPS 9–12'],
    },
    {
      id: 'academic',
      name: 'Academic Blocks (CS, Mech, ECE & EE Depts)',
      code: 'ZONE-06 // LABS & R&D',
      capacity: '2,200+',
      walkTime: '6 min behind Central Clock Tower',
      directions: 'Interconnected engineering wings housing the Computer Centre, Robotics Lab, CAD suites, and department maker spaces.',
      highlights: ['BioHackathon 2.0', 'Digithon 2026', 'Short Circuit', 'CAD Battle', 'ILUX UI/UX', 'DTU Student R&D Showcase'],
      matchVenues: ['Academic Block'],
    },
    {
      id: 'auditorium',
      name: 'B.R. Ambedkar Auditorium & Knowledge Park',
      code: 'ZONE-07 // KEYNOTES',
      capacity: '1,100+',
      walkTime: '4 min west of Administrative Block',
      directions: 'Premier indoor auditorium & plaza hosting opening ceremonies, founder panels, case finals, and industry keynotes.',
      highlights: ['Inaugural Ceremony & Keynotes', 'CaseQuest DTU x Qubo Finals', 'PitchFork Final Jury', 'AI vs Humans Panel'],
      matchVenues: ['OAT', 'SPS 9–12'],
    },
  ];

  const LEGACY_TIMELINE = [
    {
      year: '1941',
      title: 'Delhi Polytechnic Founded',
      desc: 'Established at Kashmiri Gate as India’s pioneering hub for applied engineering, architecture, and technical education.',
    },
    {
      year: '1963',
      title: 'Delhi College of Engineering (DCE)',
      desc: 'Evolved into DCE, shaping generations of scientists, founders, and national engineering leaders across North India.',
    },
    {
      year: '2009',
      title: 'Delhi Technological University (DTU)',
      desc: 'Reconstituted at the sprawling 164-acre Shahbad Daulatpur, Rohini campus with world-class labs and 20+ technical societies.',
    },
    {
      year: '2026',
      title: "INVICTUS '26 — Technology, Threaded in Tradition",
      desc: 'Over 11,465+ registrations, 65+ flagship events, Pro-Nites, and an Aerial Drone Light Show honoring 85 years of engineering heritage.',
    },
  ];

  const FLAGSHIP_PILLARS = [
    {
      badge: 'FLAGSHIP // 24H BUILD',
      title: 'Hackathons & AI',
      metric: '₹1,50,000+ Prizes',
      desc: 'BioHackathon 2.0, Digithon 2026, and HeistGPT agentic escape challenges built for high-velocity teams.',
      domain: 'AI, Hackathons & UI/UX Design',
    },
    {
      badge: 'COMBAT // HEAVY METAL',
      title: 'RoboWars & Drones',
      metric: 'Sports Complex Arena',
      desc: 'Steel-caged battlebots, high-torque Roborace tracks, and FPV Quidditch: Drone Racing finals.',
      domain: 'Robotics, Electronics & Hardware',
    },
    {
      badge: 'OFFENSIVE // CYBERSEC',
      title: 'EHAX CTF 2026',
      metric: '₹50,000 Prize Pool',
      desc: 'Web exploitation, binary pwn, reverse engineering, cryptography, and live SOC triage sprints.',
      domain: 'Cybersecurity & Coding',
    },
    {
      badge: 'STRATEGY // GAME THEORY',
      title: 'Manifest & IGTS',
      metric: 'Corporate War-Rooms',
      desc: 'THE BLACK OPS, Stratezenith, Grand Nashify, CaseQuest DTU x Qubo, and live Mock Stocks.',
      domain: 'Strategy, Management & Game Theory',
    },
  ];

  const DTU_SOCIETIES = [
    'IGTS DTU',
    'EHAX',
    'IEEE DTU',
    'ASME DTU',
    'SAE DTU',
    'IET DTU',
    'CSI DTU',
    'ACM DTU',
    'DTU Robotics',
    'CodeChef DTU',
    'AI Club DTU',
    'Manifest DTU',
    'ASCE DTU',
    'E-Cell DTU',
    'Enactus DTU',
    'DTU Aero',
    'Finance Club DTU',
    'Quant Society DTU',
    'Quiz Club DTU',
    'Design Society DTU',
    'Innoveve',
    'Biotech Society',
  ];

  const RND_SHOWCASE = [
    {
      tag: 'AUTONOMOUS MOBILITY // DTU ROVER',
      title: 'Ares-IV Planetary Rover',
      team: 'DTU Mars Rover & Robotics Lab',
      desc: '6-wheel rocker-bogie chassis with ROS 2 LiDAR SLAM, stereo depth perception, and a 5-DOF sample-collection arm built in-house.',
    },
    {
      tag: 'AERIAL SYSTEMS // SWARM UAV',
      title: 'Vayu-X Autonomous Drone',
      team: 'DTU Aero & Digimation Cohort',
      desc: 'Carbon-fiber FPV quadcopter equipped with optical-flow stabilization, LED telemetry rings, and synchronized swarm choreography.',
    },
    {
      tag: 'BIOTECH + AI // BIOHACKATHON',
      title: 'PulseGrid Rapid Bio-Sensor',
      team: 'BioHackathon 2.0 Finalists',
      desc: 'Low-cost microfluidic diagnostic strip paired with an edge-AI vision classifier for real-time field screening.',
    },
    {
      tag: 'AGENTIC AI // HEISTGPT',
      title: 'Sentinel Multi-Agent Firewall',
      team: 'AI Club DTU',
      desc: 'Red-teaming sandbox defending LLM tool-call pipelines against indirect prompt injection and privilege escalation.',
    },
  ];

  const SPONSORS = [
    ['Airflow Pvt Ltd', 'Title / Tech'],
    ['Unstop', 'Platform'],
    ['CodeChef', 'Coding'],
    ['Chess.com', 'Chess Arena'],
    ['Mitutoyo', 'Precision'],
    ['Algorand', 'Web3'],
    ['Digimation Flights', 'Drone Show'],
    ['Spazor', 'Hardware'],
    ['Siddharth Greases', 'Industrial'],
    ['CESS Dynamics', 'Engineering'],
    ['Duality', 'AI / Sim'],
    ['Engineered Packaging', 'Logistics'],
    ['Farmley', 'Snacking'],
    ['Lotte Pepero', 'Refreshment'],
    ['91 Culture', 'Apparel'],
    ['HELL Energy', 'Energy'],
    ['Elemen Squad', 'Creative'],
    ['Groove Nexus', 'Media'],
    ['Freedo Rentals', 'Mobility'],
  ];

  const COUNCIL_LEADERSHIP = [
    { name: 'Aditya Tiwari', role: 'General Technical Secretary', initials: 'AT' },
    { name: 'Shashwat Jha', role: 'Treasurer', initials: 'SJ' },
    { name: 'Abhishek Kumar Jangid', role: 'Joint Treasurer', initials: 'AK' },
    { name: 'Trilokendra Singh', role: 'Joint Treasurer', initials: 'TS' },
    { name: 'Shraddha Singh', role: 'Joint Technical Secretary', initials: 'SS' },
    { name: 'Hitesh Mehta', role: 'Joint Technical Secretary', initials: 'HM' },
    { name: 'Soumya Garg', role: 'Joint Technical Secretary', initials: 'SG' },
  ];

  const INITIAL_LEADERBOARD = [
    { id: 'lb-1', rank: 1, participant: 'EHAX DTU', event: 'EHAX CTF 2026', points: 2840, trend: '▲ +120' },
    { id: 'lb-2', rank: 2, participant: 'DTU Robotics', event: 'RoboWars', points: 2610, trend: '▲ +95' },
    { id: 'lb-3', rank: 3, participant: 'IGTS DTU', event: 'Stratezenith', points: 2430, trend: '▲ +60' },
    { id: 'lb-4', rank: 4, participant: 'AI Club DTU', event: 'HeistGPT', points: 2295, trend: '▲ +80' },
    { id: 'lb-5', rank: 5, participant: 'Manifest DTU', event: 'THE BLACK OPS', points: 2140, trend: '▲ +40' },
    { id: 'lb-6', rank: 6, participant: 'IEEE DTU', event: 'Micromouse', points: 1985, trend: '—' },
    { id: 'lb-7', rank: 7, participant: 'ACM DTU', event: 'CodeRush', points: 1860, trend: '▲ +55' },
    { id: 'lb-8', rank: 8, participant: 'Biotech Society', event: 'BioHackathon 2.0', points: 1790, trend: '▲ +30' },
  ];

  window.INVICTUS_DATA = {
    DOMAINS,
    EVENTS,
    PRO_NITES,
    CAMPUS_ZONES,
    LEGACY_TIMELINE,
    FLAGSHIP_PILLARS,
    DTU_SOCIETIES,
    RND_SHOWCASE,
    SPONSORS,
    COUNCIL_LEADERSHIP,
    INITIAL_LEADERBOARD,
    EventsIndex,
  };
})();
