/* ============================================================================
   INVICTUS '26 — DTU | Volumetric 3D WebGL Engine & Live Laser Pen-Write
   - Always runs at full 60fps 3D fidelity
   - Volumetric DTU Clock Tower & Main Gate Monument + Vertical Spire Beam
   - Orbiting Quadcopter Drones (4 spinning rotors + downward scanner cones)
   - Detailed RoboWars Combat Bot (armored chassis, glowing wheels, spinner)
   - Floating 3D Circuit-Cubes, Cyber-Shields & Horizon DTU Skyline
   - Fixed, rapid 2.4s sequential stroke-by-stroke "INVICTUS '26" laser writer
   ============================================================================ */

(function () {
  'use strict';

  const CYAN = 0x00f0ff;
  const COBALT = 0x2563eb;
  const GOLD = 0x38bdf8;
  const WHITE = 0xffffff;

  /* -------------------------------------------------------------------------
     1. VOLUMETRIC THREE.JS DTU & INVICTUS '26 BACKGROUND SCENE
     ------------------------------------------------------------------------- */
  function initBackgroundScene() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas || typeof window.THREE === 'undefined') return;

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (_) {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x030816, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040b1f, 0.0145);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 5.2, 23);

    /* --- DRAMATIC MULTI-POINT VOLUMETRIC LIGHTING --- */
    const ambient = new THREE.AmbientLight(0x1e3a8a, 1.1);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(CYAN, 4.2, 68);
    keyLight.position.set(0, 12, 8);
    scene.add(keyLight);

    const rimLeft = new THREE.PointLight(COBALT, 3.6, 60);
    rimLeft.position.set(-14, 7, -4);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0x38bdf8, 2.8, 55);
    rimRight.position.set(14, 5, 2);
    scene.add(rimRight);

    /* --- SHARED MATERIALS --- */
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x07152e,
      metalness: 0.78,
      roughness: 0.28,
      transparent: true,
      opacity: 0.84,
      emissive: 0x04122b,
      emissiveIntensity: 0.65,
    });
    const hullGlowMat = new THREE.MeshStandardMaterial({
      color: 0x0b2554,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.9,
      emissive: 0x004e7a,
      emissiveIntensity: 0.8,
    });
    const cyanEdgeMat = new THREE.LineBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0.88,
    });
    const whiteEdgeMat = new THREE.LineBasicMaterial({
      color: WHITE,
      transparent: true,
      opacity: 0.78,
    });
    const cobaltEdgeMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.68,
    });

    function solidWithEdges(geo, meshMat, edgeMat) {
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(geo, meshMat);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
      g.add(mesh, edges);
      return g;
    }

    /* --- CENTERPIECE: VOLUMETRIC DTU CLOCK TOWER & MAIN GATE (Framed cleanly off-center) --- */
    const towerGroup = new THREE.Group();
    towerGroup.position.set(10.5, -3.2, -16);
    towerGroup.scale.setScalar(0.92);
    scene.add(towerGroup);

    // Base plinth tiers
    const plinthBase = solidWithEdges(new THREE.BoxGeometry(8.2, 0.75, 5.2), hullMat, cobaltEdgeMat);
    plinthBase.position.y = 0.375;
    const plinthTop = solidWithEdges(new THREE.BoxGeometry(6.8, 0.6, 4.1), hullGlowMat, cyanEdgeMat);
    plinthTop.position.y = 1.05;
    towerGroup.add(plinthBase, plinthTop);

    // Twin Main Gate Pillars
    const leftPillar = solidWithEdges(new THREE.BoxGeometry(1.25, 4.9, 1.45), hullMat, cyanEdgeMat);
    leftPillar.position.set(-2.45, 3.6, 0);
    const rightPillar = solidWithEdges(new THREE.BoxGeometry(1.25, 4.9, 1.45), hullMat, cyanEdgeMat);
    rightPillar.position.set(2.45, 3.6, 0);
    towerGroup.add(leftPillar, rightPillar);

    // Arch span across Main Gate
    const archGeo = new THREE.TorusGeometry(2.2, 0.34, 8, 28, Math.PI);
    const arch = solidWithEdges(archGeo, hullGlowMat, cyanEdgeMat);
    arch.position.set(0, 3.85, 0);
    towerGroup.add(arch);

    // Clock Tower central shaft
    const shaft = solidWithEdges(new THREE.BoxGeometry(2.75, 5.6, 2.75), hullMat, cyanEdgeMat);
    shaft.position.y = 6.9;
    towerGroup.add(shaft);

    // Glowing vertical corner strips on tower
    const stripGeo = new THREE.BoxGeometry(0.1, 5.7, 0.1);
    const stripMat = new THREE.MeshBasicMaterial({ color: CYAN });
    [
      [1.39, 1.39],
      [-1.39, 1.39],
      [1.39, -1.39],
      [-1.39, -1.39],
    ].forEach(([x, z]) => {
      const s = new THREE.Mesh(stripGeo, stripMat);
      s.position.set(x, 6.9, z);
      towerGroup.add(s);
    });

    // Belfry & Spire
    const belfry = solidWithEdges(new THREE.BoxGeometry(2.05, 2.2, 2.05), hullGlowMat, whiteEdgeMat);
    belfry.position.y = 10.7;
    towerGroup.add(belfry);

    const spire = solidWithEdges(new THREE.ConeGeometry(1.65, 3.9, 4), hullGlowMat, cyanEdgeMat);
    spire.position.y = 13.7;
    spire.rotation.y = Math.PI / 4;
    towerGroup.add(spire);

    // Volumetric Vertical Light Beam shooting upward from spire
    const beamGeo = new THREE.CylinderGeometry(0.12, 1.35, 34, 24, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const spireBeam = new THREE.Mesh(beamGeo, beamMat);
    spireBeam.position.y = 26.5;
    towerGroup.add(spireBeam);

    const beamCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.28, 36, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: WHITE,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    beamCore.position.y = 27.5;
    towerGroup.add(beamCore);

    // Glowing holographic clock faces + animated hands
    const clockFaceMat = new THREE.MeshBasicMaterial({
      color: CYAN,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.72,
    });
    const clockFront = new THREE.Mesh(new THREE.RingGeometry(0.58, 0.92, 32), clockFaceMat);
    clockFront.position.set(0, 8.2, 1.42);
    const clockBack = clockFront.clone();
    clockBack.position.z = -1.42;
    const handGeo = new THREE.BoxGeometry(0.07, 0.56, 0.05);
    handGeo.translate(0, 0.24, 0);
    const clockHand = new THREE.Mesh(handGeo, new THREE.MeshBasicMaterial({ color: WHITE }));
    clockHand.position.set(0, 8.2, 1.45);
    towerGroup.add(clockFront, clockBack, clockHand);

    // Counter-rotating holographic rings & mandala lattice
    const mandalaGroup = new THREE.Group();
    mandalaGroup.position.set(0, 6.8, 0);
    towerGroup.add(mandalaGroup);

    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(6.4, 0.06, 10, 84),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.7 })
    );
    ring1.rotation.x = Math.PI / 2.55;
    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(8.1, 0.055, 10, 96),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.48 })
    );
    ring2.rotation.x = -Math.PI / 2.2;
    ring2.rotation.y = Math.PI / 7;
    const ring3 = new THREE.Mesh(
      new THREE.TorusGeometry(4.9, 0.05, 8, 64),
      new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.35 })
    );
    ring3.rotation.x = Math.PI / 2;
    mandalaGroup.add(ring1, ring2, ring3);

    /* --- 2 DISTINCT, WELL-SPACED ORBITING MODELS (NO CLUTTER BEHIND HERO TEXT) --- */
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(10.5, 2.2, -16);
    scene.add(orbitGroup);

    // 1. Quadcopter Drone with gold/cyan beacons & soft downward scanner cone
    function createDrone() {
      const g = new THREE.Group();
      const body = solidWithEdges(new THREE.BoxGeometry(1.15, 0.34, 1.15), hullGlowMat, cyanEdgeMat);
      g.add(body);

      const coreLed = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 12, 12),
        new THREE.MeshBasicMaterial({ color: GOLD })
      );
      coreLed.position.y = -0.22;
      g.add(coreLed);

      // Downward cyan volumetric scanner cone
      const coneGeo = new THREE.ConeGeometry(1.85, 5.2, 24, 1, true);
      const coneMat = new THREE.MeshBasicMaterial({
        color: CYAN,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const scanner = new THREE.Mesh(coneGeo, coneMat);
      scanner.position.y = -2.85;
      g.add(scanner);

      const rotors = [];
      const offsets = [
        [1.05, 0.18, 1.05],
        [-1.05, 0.18, 1.05],
        [1.05, 0.18, -1.05],
        [-1.05, 0.18, -1.05],
      ];
      offsets.forEach(([x, y, z], idx) => {
        const arm = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(x, y - 0.12, z),
          ]),
          whiteEdgeMat
        );
        g.add(arm);
        const rotor = new THREE.Group();
        rotor.position.set(x, y, z);
        const blade = new THREE.Mesh(
          new THREE.BoxGeometry(0.86, 0.04, 0.11),
          new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? CYAN : GOLD })
        );
        const guard = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.03, 6, 18),
          new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.55 })
        );
        guard.rotation.x = Math.PI / 2;
        rotor.add(blade, guard);
        g.add(rotor);
        rotors.push(rotor);
      });
      g.userData.rotors = rotors;
      return g;
    }

    const droneA = createDrone();
    const droneLeft = createDrone();
    droneLeft.scale.setScalar(0.82);
    orbitGroup.add(droneA);
    scene.add(droneLeft);

    /* --- OVERHEAD ORBITAL QUANTUM RING / DYSON-STYLE TECH HALO --- */
    const haloGroup = new THREE.Group();
    haloGroup.position.set(0, 14.5, -24);
    haloGroup.rotation.x = Math.PI / 2.25;
    scene.add(haloGroup);

    const haloOuter = new THREE.Mesh(
      new THREE.TorusGeometry(21, 0.14, 10, 128),
      new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.42 })
    );
    const haloMid = new THREE.Mesh(
      new THREE.TorusGeometry(18.2, 0.09, 8, 96),
      new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.38 })
    );
    const haloArc = new THREE.Mesh(
      new THREE.TorusGeometry(23.5, 0.18, 8, 64, Math.PI * 0.85),
      new THREE.MeshBasicMaterial({ color: COBALT, transparent: true, opacity: 0.55 })
    );
    haloGroup.add(haloOuter, haloMid, haloArc);

    /* --- 360° FUTURISTIC DTU CYBER-SKYLINE & VERTICAL SKY-BEAMS --- */
    const skylineGroup = new THREE.Group();
    skylineGroup.position.set(0, -4.5, -26);
    scene.add(skylineGroup);
    const skyTowerMat = new THREE.MeshStandardMaterial({
      color: 0x07132c,
      emissive: 0x0c2452,
      emissiveIntensity: 0.55,
      metalness: 0.72,
      roughness: 0.4,
      transparent: true,
      opacity: 0.82,
    });
    const skyBeamGeo = new THREE.CylinderGeometry(0.08, 0.35, 34, 10, 1, true);
    for (let i = -9; i <= 9; i++) {
      if (Math.abs(i) < 2) continue; // keep center clear for hero text
      const w = 2.1 + (Math.abs(i * 11) % 3) * 0.75;
      const h = 4.5 + ((Math.abs(i * 5 + 3) % 6) * 2.1);
      const d = 2.1 + (Math.abs(i) % 2) * 1.1;
      const angle = (i / 10) * Math.PI * 0.46;
      const x = Math.sin(angle) * 32;
      const z = -Math.cos(angle) * 14 + 6;
      const tower = solidWithEdges(
        new THREE.BoxGeometry(w, h, d),
        skyTowerMat,
        Math.abs(i) % 3 === 0 ? new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.42 }) : cobaltEdgeMat
      );
      tower.position.set(x, h / 2 - 1.2, z);
      skylineGroup.add(tower);

      if (Math.abs(i) === 4 || Math.abs(i) === 7) {
        const sBeam = new THREE.Mesh(
          skyBeamGeo,
          new THREE.MeshBasicMaterial({
            color: Math.abs(i) === 4 ? CYAN : GOLD,
            transparent: true,
            opacity: 0.11,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        sBeam.position.set(x, h + 15.5, z);
        skylineGroup.add(sBeam);
      }
    }

    /* --- HIGH-SPEED CYBER DATA STREAMS / TRON LIGHT STREAKS --- */
    const streaks = [];
    const streakGeo = new THREE.BoxGeometry(0.12, 0.08, 4.8);
    for (let i = 0; i < 24; i++) {
      const isGold = i % 5 === 0;
      const mat = new THREE.MeshBasicMaterial({
        color: isGold ? GOLD : CYAN,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const st = new THREE.Mesh(streakGeo, mat);
      const laneX = (i % 2 === 0 ? -1 : 1) * (4 + (i % 10) * 3.1);
      st.position.set(laneX, -4.1, -Math.random() * 55);
      st.userData = { speed: 0.28 + Math.random() * 0.45, dir: i % 2 === 0 ? 1 : -1 };
      scene.add(st);
      streaks.push(st);
    }

    // 2. Detailed RoboWars Combat Bot silhouette (armored hull, gold weapon spinner)
    const rover = new THREE.Group();
    const chassis = solidWithEdges(new THREE.BoxGeometry(1.8, 0.62, 1.28), hullGlowMat, cyanEdgeMat);
    const wedge = solidWithEdges(new THREE.ConeGeometry(0.75, 0.95, 3), hullMat, whiteEdgeMat);
    wedge.rotation.z = -Math.PI / 2;
    wedge.position.set(1.32, -0.06, 0);

    const wheels = [];
    [
      [-0.65, -0.22, 0.78],
      [0.55, -0.22, 0.78],
      [-0.65, -0.22, -0.78],
      [0.55, -0.22, -0.78],
    ].forEach(([x, y, z]) => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16),
        new THREE.MeshBasicMaterial({ color: GOLD, wireframe: true })
      );
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, y, z);
      rover.add(wheel);
      wheels.push(wheel);
    });

    const weaponSpinner = new THREE.Group();
    weaponSpinner.position.set(0.1, 0.48, 0);
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.09, 6),
      new THREE.MeshStandardMaterial({
        color: GOLD,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    weaponSpinner.add(disc);
    rover.add(chassis, wedge, weaponSpinner);
    orbitGroup.add(rover);

    /* --- Subtle distant terrain grid (lower opacity so UI pops) --- */
    const gridGeo = new THREE.PlaneGeometry(130, 100, 48, 36);
    gridGeo.rotateX(-Math.PI / 2);
    const terrain = new THREE.Mesh(
      gridGeo,
      new THREE.MeshBasicMaterial({
        color: 0x1e40af,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      })
    );
    terrain.position.set(0, -4.5, -18);
    scene.add(terrain);
    const basePositions = Float32Array.from(gridGeo.attributes.position.array);

    /* --- SLOW, SPACIOUS DEPTH PARTICLE DUST (Pearl, Cyan, Gold) --- */
    const particleCount = 240;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    const cCyan = new THREE.Color(CYAN);
    const cWhite = new THREE.Color(WHITE);
    const cGold = new THREE.Color(GOLD);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 74;
      pPositions[i * 3 + 1] = Math.random() * 34 - 5;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 52 - 12;
      pSpeeds[i] = 0.008 + Math.random() * 0.02;
      const r = Math.random();
      const c = r > 0.82 ? cGold : r > 0.42 ? cCyan : cWhite;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.15,
        vertexColors: true,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    scene.add(particles);

    /* --- MOUSE & SCROLL PARALLAX --- */
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProgress = 0;

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      },
      { passive: true }
    );
    window.addEventListener(
      'scroll',
      () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      },
      { passive: true }
    );
    window.addEventListener(
      'resize',
      () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      },
      { passive: true }
    );

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      mouse.x += (mouse.tx - mouse.x) * 0.055;
      mouse.y += (mouse.ty - mouse.y) * 0.055;

      camera.position.x = mouse.x * 3.1;
      camera.position.y = 5.2 + mouse.y * 1.5 - scrollProgress * 1.4;
      camera.position.z = 23 - scrollProgress * 7.0;
      camera.lookAt(0, 2.8 - scrollProgress * 1.2, -8);

      // Adaptive lower-right corner shift when viewing inner sections / scrolled
      const isDimmed = document.body.classList.contains('bg-dimmed');
      const targetTowerX = isDimmed ? 15.5 : 10.5;
      const targetTowerY = isDimmed ? -5.8 : -3.2;
      towerGroup.position.x += (targetTowerX - towerGroup.position.x) * 0.04;
      towerGroup.position.y += (targetTowerY - towerGroup.position.y) * 0.04;
      orbitGroup.position.x = towerGroup.position.x;
      orbitGroup.position.y = towerGroup.position.y + 5.2;

      // Rotate DTU Clock Tower & rings
      towerGroup.rotation.y = Math.sin(t * 0.18) * 0.36 + mouse.x * 0.15;
      clockHand.rotation.z = -t * 0.6;
      mandalaGroup.rotation.y = t * 0.18;
      ring1.rotation.z = t * 0.28;
      ring2.rotation.z = -t * 0.22;
      ring3.rotation.z = t * 0.4;
      beamMat.opacity = 0.12 + Math.sin(t * 2.2) * 0.04;

      // Orbit right flank Drone + left flank Drone
      const da = t * 0.42;
      droneA.position.set(Math.cos(da) * 9.8, 5.6 + Math.sin(t * 1.7) * 0.65, Math.sin(da) * 6.8);
      droneA.rotation.y = -da;
      droneA.userData.rotors.forEach((r) => (r.rotation.y += 0.52));

      const dl = -t * 0.36 + 1.4;
      droneLeft.position.set(-13.5 + Math.cos(dl) * 4.2, 4.2 + Math.sin(t * 1.5) * 1.1, -12 + Math.sin(dl) * 3.6);
      droneLeft.rotation.y = dl;
      droneLeft.userData.rotors.forEach((r) => (r.rotation.y -= 0.54));

      // Rotate Overhead Dyson Orbital Quantum Ring
      haloOuter.rotation.z = t * 0.08;
      haloMid.rotation.z = -t * 0.14;
      haloArc.rotation.z = t * 0.11;

      // Animate High-Speed Tron Data Streams along grid roads
      for (const st of streaks) {
        st.position.z += st.userData.speed * st.userData.dir;
        if (st.position.z > 14) st.position.z = -52;
        if (st.position.z < -52) st.position.z = 14;
      }

      // Orbit 1 RoboWars Bot + spinning gold weapon + wheels
      const ra = t * 0.28 + 1.0;
      rover.position.set(Math.cos(ra) * 8.6, -4.1 + Math.sin(t * 2.8) * 0.05, Math.sin(ra) * 6.2);
      rover.rotation.y = -ra + Math.PI / 2;
      weaponSpinner.rotation.y += 0.24;
      wheels.forEach((w) => (w.rotation.z -= 0.14));

      // Undulating cyber-terrain wave
      const posAttr = gridGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < arr.length; i += 3) {
        const x = basePositions[i];
        const z = basePositions[i + 2];
        arr[i + 1] =
          Math.sin(x * 0.15 + t * 0.9) * 0.5 +
          Math.cos(z * 0.17 + t * 0.75) * 0.44;
      }
      posAttr.needsUpdate = true;

      // Upward data-stream particles
      const pa = pGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        pa[i * 3 + 1] += pSpeeds[i];
        if (pa[i * 3 + 1] > 28) pa[i * 3 + 1] = -4;
      }
      pGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    animate();
  }

  /* -------------------------------------------------------------------------
     2. FIXED & UPGRADED "INVICTUS '26" 3D LASER-WRITING ANIMATION (2.4s)
     - Draws EVERY letter smoothly left-to-right (I -> N -> V -> ... -> '26)
     - Multi-layer extruded cobalt + cyan bloom + crisp white core filament
     - Never stalls on "I", hides progress readout upon completion
     ------------------------------------------------------------------------- */
  function initHeroPenWrite() {
    const svg = document.getElementById('hero-write-svg');
    const sparkCanvas = document.getElementById('hero-spark-canvas');
    const tiltWrap = document.getElementById('hero-write-tilt');
    const controlsBar = document.getElementById('hero-write-controls');
    const progressFill = document.getElementById('write-progress-fill');
    const statusLabel = document.getElementById('write-status-label');
    const overview = document.getElementById('hero-overview');
    const replayBtn = document.getElementById('replay-write-btn');

    if (!svg) return;

    const mainPaths = Array.from(svg.querySelectorAll('.hero-stroke-main'));
    const glowPaths = Array.from(svg.querySelectorAll('.hero-stroke-glow'));
    const corePaths = Array.from(svg.querySelectorAll('.hero-stroke-core'));
    const extrudePaths = Array.from(svg.querySelectorAll('.hero-stroke-extrude'));
    const laserTip = document.getElementById('laser-tip-group');

    // Compute reliable per-path lengths (with fallback so zero path can stall)
    const lengths = mainPaths.map((p) => {
      try {
        const len = p.getTotalLength();
        return Number.isFinite(len) && len > 0 ? len : 200;
      } catch (_) {
        return 200;
      }
    });

    const strokeCount = mainPaths.length;
    let rafId = null;

    function setLayerOffset(list, index, len, offset) {
      const el = list[index];
      if (!el) return;
      el.style.strokeDasharray = `${len} ${len}`;
      el.style.strokeDashoffset = `${offset}`;
    }

    function resetAll() {
      for (let i = 0; i < strokeCount; i++) {
        const L = lengths[i];
        setLayerOffset(mainPaths, i, L, L);
        setLayerOffset(glowPaths, i, L, L);
        setLayerOffset(corePaths, i, L, L);
        setLayerOffset(extrudePaths, i, L, L);
      }
      if (progressFill) progressFill.style.width = '0%';
      if (statusLabel) statusLabel.textContent = '[LASER.WRITING // 0%]';
      if (controlsBar) controlsBar.classList.remove('complete');
      if (tiltWrap) tiltWrap.classList.remove('pulse-active');
      if (laserTip) laserTip.setAttribute('opacity', '1');
    }

    function lockComplete() {
      for (let i = 0; i < strokeCount; i++) {
        const L = lengths[i];
        setLayerOffset(mainPaths, i, L, 0);
        setLayerOffset(glowPaths, i, L, 0);
        setLayerOffset(corePaths, i, L, 0);
        setLayerOffset(extrudePaths, i, L, 0);
      }
      if (laserTip) laserTip.setAttribute('opacity', '0');
      if (progressFill) progressFill.style.width = '100%';
      if (statusLabel) statusLabel.textContent = '[SYS.RENDERED // 100%]';
      if (controlsBar) controlsBar.classList.add('complete');
      if (tiltWrap) tiltWrap.classList.add('pulse-active');
      if (overview) overview.classList.add('revealed');
    }

    // Spark emitter setup (guarded safely)
    const ctx = sparkCanvas ? sparkCanvas.getContext('2d') : null;
    let sparks = [];

    function resizeSparkCanvas() {
      if (!sparkCanvas) return;
      const rect = sparkCanvas.getBoundingClientRect();
      sparkCanvas.width = Math.max(10, Math.floor(rect.width));
      sparkCanvas.height = Math.max(10, Math.floor(rect.height));
    }
    resizeSparkCanvas();
    window.addEventListener('resize', resizeSparkCanvas, { passive: true });

    function spawnSparks(svgX, svgY) {
      if (!ctx || !sparkCanvas) return;
      try {
        const vb = svg.viewBox.baseVal;
        const svgRect = svg.getBoundingClientRect();
        const canvasRect = sparkCanvas.getBoundingClientRect();
        if (!vb.width || !svgRect.width || !canvasRect.width) return;

        const px = svgRect.left - canvasRect.left + (svgX / vb.width) * svgRect.width;
        const py = svgRect.top - canvasRect.top + (svgY / vb.height) * svgRect.height;

        for (let i = 0; i < 4; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 1.4 + Math.random() * 4.2;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.7,
            life: 1,
            decay: 0.035 + Math.random() * 0.045,
            size: 1.5 + Math.random() * 2.4,
            white: Math.random() > 0.4,
          });
        }
      } catch (_) {
        /* never interrupt laser write */
      }
    }

    function updateSparks() {
      if (!ctx || !sparkCanvas) return;
      ctx.clearRect(0, 0, sparkCanvas.width, sparkCanvas.height);
      const next = [];
      for (const s of sparks) {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.life -= s.decay;
        const r = s.size * s.life;
        if (s.life > 0.03 && r > 0.1) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
          ctx.fillStyle = s.white
            ? `rgba(255, 255, 255, ${s.life})`
            : `rgba(0, 240, 255, ${s.life})`;
          ctx.shadowColor = '#00F0FF';
          ctx.shadowBlur = 10;
          ctx.fill();
          next.push(s);
        }
      }
      sparks = next;
    }

    const durationMs = 2350; // rapid, crisp 2.35s sweep across all letters

    function play() {
      if (rafId) cancelAnimationFrame(rafId);
      sparks = [];
      resetAll();
      // Reveal hero overview quickly so first fold always feels full and balanced
      if (overview) overview.classList.add('revealed');

      const start = performance.now();

      function frame(now) {
        const rawT = Math.min(1, (now - start) / durationMs);
        // Smooth sequential sweep mapped evenly per letter
        const floatIdx = rawT * strokeCount;
        let tipPoint = null;

        for (let i = 0; i < strokeCount; i++) {
          const L = lengths[i];
          const localProgress = Math.max(0, Math.min(1, floatIdx - i));
          const offset = L * (1 - localProgress);

          setLayerOffset(mainPaths, i, L, offset);
          setLayerOffset(glowPaths, i, L, offset);
          setLayerOffset(corePaths, i, L, offset);
          setLayerOffset(extrudePaths, i, L, offset);

          if (localProgress > 0 && localProgress < 1) {
            try {
              tipPoint = mainPaths[i].getPointAtLength(L * localProgress);
            } catch (_) {
              tipPoint = null;
            }
          }
        }

        const pct = Math.round(rawT * 100);
        if (progressFill) progressFill.style.width = `${pct}%`;
        if (statusLabel) statusLabel.textContent = `[LASER.WRITING // ${pct}%]`;

        if (tipPoint && laserTip && rawT < 1) {
          laserTip.setAttribute('transform', `translate(${tipPoint.x}, ${tipPoint.y})`);
          spawnSparks(tipPoint.x, tipPoint.y);
        }

        updateSparks();

        if (rawT < 1) {
          rafId = requestAnimationFrame(frame);
        } else {
          lockComplete();
          function drain() {
            updateSparks();
            if (sparks.length > 0) {
              rafId = requestAnimationFrame(drain);
            } else {
              rafId = null;
            }
          }
          rafId = requestAnimationFrame(drain);
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    // Mouse 3D tilt parallax on title
    if (tiltWrap) {
      window.addEventListener(
        'mousemove',
        (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          tiltWrap.style.transform = `rotateX(${11 - ny * 5}deg) rotateY(${nx * 6}deg) translateZ(20px)`;
        },
        { passive: true }
      );
    }

    if (replayBtn) replayBtn.addEventListener('click', play);

    play();
  }

  // Perspective-projected launchpad for the intro. All coordinates are in world space.
  function initIntroLaunchpad() {
    const canvas = document.getElementById('intro-launchpad-canvas');
    const stage = document.getElementById('intro-stage');
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let w = 0, h = 0, frameId = 0;
    const particles = Array.from({ length: 85 }, (_, i) => ({
      x: Math.sin(i * 127.1) * 8,
      z: Math.cos(i * 79.7) * 5,
      phase: (i * 0.6180339) % 1
    }));
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(now) {
      frameId = 0;
      if (stage.classList.contains('dismissed') || document.hidden) return;
      const t = reduced.matches ? 0 : now * 0.001;
      ctx.clearRect(0, 0, w, h);
      const horizon = h * 0.59;
      function project(x, y, z) {
        const scale = Math.min(w / 15, h / 7) * 12 / (12 + z);
        return [w / 2 + x * scale, horizon + (3.2 - y) * scale * 0.42];
      }
      function line(points, color, width = 1) {
        ctx.beginPath();
        points.forEach((p, i) => {
          const q = project(p[0], p[1], p[2]);
          if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
        });
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      }
      for (let x = -30; x <= 30; x++)
        line([[x,0,-5],[x,0,36]], 'rgba(0,190,255,0.20)');
      for (let z = -5; z <= 36; z += 1.5)
        line([[-30,0,z],[30,0,z]], 'rgba(0,190,255,0.20)');
      function ring(radius, color, width, y) {
        const pts = [];
        for (let i = 0; i <= 64; i++) {
          const a = i / 64 * Math.PI * 2;
          pts.push([Math.cos(a)*radius, y, Math.sin(a)*radius*0.62]);
        }
        line(pts, color, width);
      }
      ctx.save();
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 12;
      ring(5.1, 'rgba(0,240,255,0.8)', 2, 0.16);
      ring(4.7, 'rgba(56,189,248,0.6)', 1, 0.16);
      ring(3.7, 'rgba(0,240,255,0.6)', 1.5, 0.16);
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * Math.PI * 2 + t * 0.04;
        line([[Math.cos(a)*4.1,0.17,Math.sin(a)*2.54],
          [Math.cos(a)*4.55,0.17,Math.sin(a)*2.82]], 'rgba(125,250,255,0.8)', 2);
      }
      for (const x of [-7, -5.8, 5.8, 7]) {
        const bottom = project(x, 0, 2);
        const top = project(x, 5 + Math.sin(t * 0.8 + x) * 0.3, 2);
        const grad = ctx.createLinearGradient(0, top[1], 0, bottom[1]);
        grad.addColorStop(0, 'rgba(0,240,255,0)');
        grad.addColorStop(1, 'rgba(0,240,255,0.65)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(...bottom); ctx.lineTo(...top); ctx.stroke();
      }
      for (const p of particles) {
        const life = (p.phase + t * 0.13) % 1;
        const q = project(p.x, life * 4, p.z);
        ctx.fillStyle = 'rgba(135,250,255,' + (Math.sin(life*Math.PI)*0.7) + ')';
        ctx.fillRect(q[0], q[1], 2, 2);
      }
      ctx.restore();
      if (!reduced.matches) frameId = requestAnimationFrame(draw);
    }
    function restart() {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(draw);
    }
    resize();
    window.addEventListener('resize', () => { resize(); restart(); }, { passive: true });
    document.addEventListener('visibilitychange', restart);
    reduced.addEventListener('change', restart);
    new MutationObserver(restart).observe(stage, { attributes: true, attributeFilter: ['class'] });
    restart();
  }

  function boot() {
    initBackgroundScene();
    initHeroPenWrite();
    initIntroLaunchpad();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
