/* ==========================================================================
   MIHIR RANA — V4: TRUE 3D SPATIAL GALLERY ENGINE
   Z-Axis Warp Tunnel · 3D Rotating Project Cylinder · 3D Draggable Tech Globe
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Toast */
  const toastEl = document.getElementById('sp-toast');
  let toastT = null;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-show'), 2300);
  };

  /* ------------------------------------------------------------------------
     1. TRUE 3D Z-AXIS WARP TUNNEL & STARFIELD ENGINE
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('sp-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.floor(W * DPR);
      canvas.height = Math.floor(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    // 3D Star/Dust Field
    const STAR_COUNT = 260;
    const DEPTH = 2200;
    const stars = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 2400,
      y: (Math.random() - 0.5) * 1600,
      z: Math.random() * DEPTH,
      size: Math.random() * 1.9 + 0.5,
      gold: i % 4 === 0,
      blue: i % 4 === 1
    }));

    // 3D Architectural Portal Rings
    const RING_COUNT = 14;
    const RING_SPACING = 210;
    const RING_TOTAL = RING_COUNT * RING_SPACING;
    const rings = Array.from({ length: RING_COUNT }, (_, i) => ({
      z: i * RING_SPACING + 120,
      twist: i * 0.35,
      gold: i % 2 === 0
    }));

    let mouseX = 0, mouseY = 0, sMouseX = 0, sMouseY = 0;
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / Math.max(1, W) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(1, H) - 0.5) * 2;
    }, { passive: true });

    let lastScroll = window.scrollY;
    let camZ = 0;
    let smoothVel = 0;
    let time = 0;

    const frame = () => {
      const sy = window.scrollY;
      const scrollDelta = sy - lastScroll;
      lastScroll = sy;

      // Combine gentle cruise + real scroll-driven forward camera flight
      const targetVel = reduced ? 0 : (scrollDelta * 1.45 + 1.15);
      smoothVel += (targetVel - smoothVel) * 0.1;
      camZ += smoothVel;
      time += reduced ? 0 : 0.008;

      sMouseX += (mouseX - sMouseX) * 0.06;
      sMouseY += (mouseY - sMouseY) * 0.06;

      // Rich deep space gradient background
      const bgGrad = ctx.createRadialGradient(
        W * (0.5 + sMouseX * 0.08),
        H * (0.48 + sMouseY * 0.08),
        30,
        W * 0.5, H * 0.5, Math.max(W, H) * 0.85
      );
      bgGrad.addColorStop(0, '#0f1322');
      bgGrad.addColorStop(0.42, '#07080f');
      bgGrad.addColorStop(1, '#020205');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle golden/sapphire nebula glow at vanishing point
      const vpX = W * 0.5 - sMouseX * 90;
      const vpY = H * 0.48 - sMouseY * 64;
      const neb = ctx.createRadialGradient(vpX, vpY, 0, vpX, vpY, Math.min(W, H) * 0.55);
      neb.addColorStop(0, 'rgba(240, 198, 116, 0.09)');
      neb.addColorStop(0.45, 'rgba(91, 157, 255, 0.06)');
      neb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, W, H);

      const fov = 560;

      // Draw 3D Tunnel Portal Rings (rounded octagon/circle luxury rings)
      rings.forEach((ring) => {
        let rz = ((ring.z - camZ) % RING_TOTAL + RING_TOTAL) % RING_TOTAL;
        if (rz < 60) return;
        const scale = fov / rz;
        const rad = Math.min(W, H) * 0.68 * scale;
        const alpha = Math.min(0.42, Math.max(0, (1 - rz / RING_TOTAL) * 0.55 * Math.min(1, rz / 260)));

        ctx.save();
        ctx.translate(vpX + Math.sin(time + ring.twist) * 18 * scale, vpY + Math.cos(time * 0.8 + ring.twist) * 12 * scale);
        ctx.rotate(ring.twist + time * 0.14 + sy * 0.00025);

        ctx.beginPath();
        const sides = 64;
        for (let i = 0; i <= sides; i++) {
          const a = (i / sides) * Math.PI * 2;
          // subtle organic elliptical warp
          const rx = rad * (1 + Math.sin(a * 2) * 0.06);
          const ry = rad * (0.76 + Math.cos(a * 2) * 0.04);
          const x = Math.cos(a) * rx;
          const y = Math.sin(a) * ry;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = ring.gold
          ? `rgba(240, 198, 116, ${alpha.toFixed(3)})`
          : `rgba(91, 157, 255, ${(alpha * 0.85).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.7, Math.min(2.4, scale * 1.1));
        ctx.stroke();
        ctx.restore();
      });

      // Draw 3D Stars with scroll-velocity warp streaks
      const streakFactor = Math.min(38, Math.abs(smoothVel) * 2.2);
      stars.forEach((s) => {
        s.z -= smoothVel * 1.35;
        if (s.z < 20) s.z += DEPTH;
        if (s.z > DEPTH) s.z -= DEPTH;

        const scale = fov / s.z;
        const x = vpX + s.x * scale;
        const y = vpY + s.y * scale;
        if (x < -40 || x > W + 40 || y < -40 || y > H + 40) return;

        const alpha = Math.min(0.95, Math.max(0.05, (1 - s.z / DEPTH)));
        const r = Math.max(0.6, s.size * scale * 0.85);
        const col = s.gold ? `240,198,116` : s.blue ? `91,157,255` : `250,249,246`;

        if (streakFactor > 4) {
          const prevScale = fov / (s.z + streakFactor * 4.2);
          const px = vpX + s.x * prevScale;
          const py = vpY + s.y * prevScale;
          ctx.strokeStyle = `rgba(${col}, ${(alpha * 0.65).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.7, r * 0.75);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(x, y);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${col}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     2. DEPTH METER + DOCK SCROLLSPY + 3D MONOLITH + Z-AXIS FLY-IN PANELS
     ------------------------------------------------------------------------ */
  const depthFill = document.getElementById('sp-depth-fill');
  const depthText = document.getElementById('sp-depth-text');
  const monolith = document.getElementById('sp-monolith');
  const flyEls = Array.from(document.querySelectorAll('[data-fly]'));
  const dockLinks = Array.from(document.querySelectorAll('.sp-dock-link'));
  const spySections = dockLinks.map((l) => document.querySelector(l.getAttribute('href'))).filter(Boolean);

  let mRotX = 0, mRotY = 0, tRotX = 0, tRotY = 0;
  if (monolith && fine && !reduced) {
    monolith.addEventListener('pointermove', (e) => {
      const r = monolith.getBoundingClientRect();
      tRotY = ((e.clientX - r.left) / r.width - 0.5) * 20;
      tRotX = (0.5 - (e.clientY - r.top) / r.height) * 20;
    });
    monolith.addEventListener('pointerleave', () => { tRotX = 0; tRotY = 0; });
  }

  const dock = document.querySelector('.sp-dock');
  let lastDockId = '';

  const updateDockOverflow = () => {
    if (!dock) return;
    dock.classList.toggle('has-overflow', dock.scrollWidth > dock.clientWidth + 4);
  };
  window.addEventListener('resize', updateDockOverflow, { passive: true });
  updateDockOverflow();

  const updateSpatial = () => {
    const sy = window.scrollY;
    const vh = Math.max(1, window.innerHeight);
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const prog = Math.min(1, Math.max(0, sy / max));
    const isMobile = window.innerWidth <= 900;

    if (depthFill) depthFill.style.transform = `scaleY(${prog.toFixed(3)})`;
    if (depthText) depthText.textContent = `Z ${String(Math.round(prog * 999)).padStart(3, '0')}M`;

    // ScrollSpy + auto-scroll active pill into view on mobile dock
    const probe = sy + vh * 0.36;
    let cur = spySections[0]?.id || 'home';
    for (const s of spySections) if (s.offsetTop <= probe) cur = s.id;
    dockLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${cur}`));
    if (cur !== lastDockId && dock && dock.scrollWidth > dock.clientWidth + 4) {
      lastDockId = cur;
      const actLink = dockLinks.find((l) => l.classList.contains('active'));
      if (actLink) {
        const left = actLink.offsetLeft - dock.clientWidth / 2 + actLink.offsetWidth / 2;
        dock.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
    }

    if (reduced) return;

    // Monolith floating + hover tilt + scroll lift (subtler on mobile)
    if (monolith) {
      mRotX += (tRotX - mRotX) * 0.1;
      mRotY += (tRotY - mRotY) * 0.1;
      const hp = Math.min(1.2, sy / (vh * 0.9));
      if (isMobile) {
        monolith.style.transform = `perspective(1200px) translate3d(0, ${(hp * 16).toFixed(1)}px, 0) scale(${(1 - hp * 0.03).toFixed(3)})`;
      } else {
        monolith.style.transform =
          `perspective(1400px) translate3d(0, ${(hp * 48).toFixed(1)}px, ${(-hp * 120).toFixed(1)}px) ` +
          `rotateX(${(mRotX + hp * 14).toFixed(2)}deg) rotateY(${(mRotY - hp * 12).toFixed(2)}deg) scale(${(1 - hp * 0.08).toFixed(3)})`;
      }
    }

    // Z-axis fly-through depth on desktop; keep crisp full-width aligned cards on mobile!
    if (isMobile) {
      flyEls.forEach((el) => {
        el.style.transform = '';
        el.style.opacity = '';
      });
    } else {
      flyEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const center = (r.top + r.height * 0.5 - vh * 0.5) / (vh * 0.78);
        const c = Math.max(-1, Math.min(1, center));
        const absC = Math.abs(c);
        const tz = -absC * 110;
        const rx = -c * 12;
        const sc = 1 - absC * 0.07;
        const op = Math.max(0.32, 1 - absC * 0.55);
        el.style.transform = `perspective(1300px) translate3d(0, ${(c * 18).toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
      });
    }

    requestAnimationFrame(updateSpatial);
  };
  requestAnimationFrame(updateSpatial);

  /* Animated KPI Counters */
  const counters = document.querySelectorAll('[data-counter]');
  const cObs = new IntersectionObserver((ents, obs) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const target = parseInt(el.getAttribute('data-counter'), 10);
      if (reduced || Number.isNaN(target)) { obs.unobserve(el); return; }
      const st = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - st) / 1400);
        el.textContent = String(Math.round((1 - Math.pow(2, -10 * t)) * target));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.3 });
  counters.forEach((c) => cObs.observe(c));

  /* ------------------------------------------------------------------------
     3. TRUE 3D ROTATING PROJECT CYLINDER (#works)
     ------------------------------------------------------------------------ */
  const cylScene = document.getElementById('sp-cyl-scene');
  const cylRing = document.getElementById('sp-cyl-ring');
  const cylFaces = Array.from(document.querySelectorAll('.sp-cyl-face'));
  const cylCounter = document.getElementById('sp-cyl-counter');
  let cylAngle = 0;
  let cylIndex = 0;

  const layoutCylinder = () => {
    if (!cylRing || !cylFaces.length) return;
    const n = cylFaces.length;
    const isMob = window.innerWidth <= 640;
    const cardW = isMob ? Math.min(320, window.innerWidth * 0.84) : Math.min(400, window.innerWidth * 0.84);
    const radius = Math.max(isMob ? 260 : 300, Math.round((cardW / 2) / Math.tan(Math.PI / n) + (isMob ? 18 : 34)));
    const step = 360 / n;
    cylFaces.forEach((face, i) => {
      face.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`;
      const rawDist = Math.abs(i - cylIndex);
      const dist = Math.min(rawDist, n - rawDist);
      face.classList.toggle('is-front', dist === 0);
      if (isMob) {
        face.style.filter = dist === 0 ? 'brightness(1)' : 'brightness(0.45)';
        face.style.opacity = dist === 0 ? '1' : '0';
        face.style.pointerEvents = dist === 0 ? 'auto' : 'none';
      } else {
        face.style.filter = dist === 0 ? 'brightness(1)' : dist === 1 ? 'brightness(0.68)' : 'brightness(0.38)';
        face.style.opacity = dist <= 1 ? '1' : dist === 2 ? '0.62' : '0.28';
        face.style.pointerEvents = dist <= 1 ? 'auto' : 'none';
      }
    });
    cylRing.style.transform = `translateZ(-${radius}px) rotateY(${cylAngle}deg)`;
    if (cylCounter) {
      cylCounter.textContent = `${String(cylIndex + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    }
  };
  window.addEventListener('resize', layoutCylinder, { passive: true });
  layoutCylinder();

  const spinCyl = (dir) => {
    const n = cylFaces.length;
    cylIndex = (cylIndex + dir + n) % n;
    cylAngle -= dir * (360 / n);
    layoutCylinder();
  };
  document.getElementById('sp-cyl-prev')?.addEventListener('click', () => spinCyl(-1));
  document.getElementById('sp-cyl-next')?.addEventListener('click', () => spinCyl(1));

  // Click side card to spin it straight to front
  cylFaces.forEach((face, i) => {
    face.addEventListener('click', (e) => {
      if (e.target.closest('a, button, [data-lightbox-src]')) return;
      const n = cylFaces.length;
      if (i === cylIndex) return;
      let diff = i - cylIndex;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      spinCyl(diff);
    });
  });

  // Drag to spin cylinder
  if (cylScene) {
    let dragging = false, startX = 0;
    cylScene.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a, button, [data-lightbox-src]')) return;
      dragging = true; startX = e.clientX;
    });
    window.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 40) spinCyl(dx > 0 ? -1 : 1);
    });
  }

  /* ------------------------------------------------------------------------
     4. TRUE INTERACTIVE 3D FIBONACCI TECH GLOBE (ALL 17 TECHNOLOGIES!)
     ------------------------------------------------------------------------ */
  const globeWrap = document.getElementById('sp-globe-wrap');
  const hudIcon = document.getElementById('sp-hud-icon');
  const hudIconWrap = document.getElementById('sp-hud-icon-wrap');
  const hudName = document.getElementById('sp-hud-name');
  const hudDesc = document.getElementById('sp-hud-desc');
  const pillsWrap = document.getElementById('sp-tech-pills');

  const techs = [
    { name: 'NextJS', img: 'asset/images/section/NextJS Logo.svg', ring: true, desc: 'Server-side rendering full-stack React for SEO-friendly apps' },
    { name: 'ReactJS', img: 'asset/images/section/ReactJS Logo.svg', desc: 'Component-driven UIs, state management & reusable design systems' },
    { name: 'Laravel', img: 'asset/images/section/Laravel Logo.svg', desc: 'Modern PHP APIs, background Jobs & queues and rapid backend development' },
    { name: 'Wordpress', img: 'asset/images/section/wordpress.svg', desc: 'Powerful CMS platform for dynamic websites, custom themes, plugins, and seamless content management' },
    { name: 'NodeJS', img: 'asset/images/section/NodeJS Logo.svg', desc: 'Event-driven JS servers, non-blocking I/O & real-time services' },
    { name: 'Python', img: 'asset/images/section/Python Logo.svg', desc: 'Scripting, automation, data processing & backend services' },
    { name: 'React Native', img: 'asset/images/section/React Native Logo.svg', desc: 'JS-based native mobile apps & shared UI code' },
    { name: 'MySQL', img: 'asset/images/section/MySQL Logo.svg', desc: 'ACID-compliant relational storage, replication & tuning' },
    { name: 'PostgreSQL', img: 'asset/images/section/PostgreSQL Logo.svg', desc: 'Advanced SQL, extensions, indexing and analytic capabilities' },
    { name: 'MongoDB', img: 'asset/images/section/MongoDB Logo.svg', desc: 'Flexible document DB for rapid iteration' },
    { name: 'OpenAI API', img: 'asset/images/section/OpenAI Logo.svg', desc: 'Generative models for chat, summarization and workflows automation' },
    { name: 'REST APIs', img: 'asset/images/section/REST API Logo.svg', desc: 'Well-scoped & versioned REST endpoints and secure authentication' },
    { name: 'WebSockets', img: 'asset/images/section/WebSocket Logo.svg', desc: 'Low-latency bi-directional channels for real-time communication & events' },
    { name: 'Docker', img: 'asset/images/section/Docker Logo.svg', desc: 'Containerized builds for reproducible environments' },
    { name: 'Kubernetes', img: 'asset/images/section/Kubernetes Logo.svg', desc: 'Container orchestration, scaling, rolling updates & service mesh' },
    { name: 'AWS', img: 'asset/images/section/AWS Logo.svg', desc: 'Scalable cloud infra, managed services and operational tooling' },
    { name: 'DigitalOcean', img: 'asset/images/section/DigitalOcean Logo.svg', desc: 'Simple VPS & managed apps for cost-effective hosting' }
  ];

  if (globeWrap) {
    const nodes = [];
    const pills = [];
    const N = techs.length;
    const golden = Math.PI * (3 - Math.sqrt(5));

    const selectTech = (idx) => {
      const t = techs[idx];
      if (!t) return;
      if (hudIcon) { hudIcon.src = t.img; hudIcon.alt = t.name; }
      if (hudIconWrap) hudIconWrap.classList.toggle('is-ring', Boolean(t.ring));
      if (hudName) hudName.textContent = t.name;
      if (hudDesc) hudDesc.textContent = t.desc;
      nodes.forEach((n, i) => n.el.classList.toggle('is-selected', i === idx));
      pills.forEach((p, i) => p.classList.toggle('is-active', i === idx));
    };

    techs.forEach((t, i) => {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `sp-globe-node${t.ring ? ' is-ring' : ''}`;
      el.setAttribute('aria-label', t.name);
      el.innerHTML = `<img src="${t.img}" alt="${t.name}">`;
      el.addEventListener('pointerenter', () => selectTech(i));
      el.addEventListener('click', () => selectTech(i));
      globeWrap.appendChild(el);
      nodes.push({ el, x: Math.cos(theta) * rad, y, z: Math.sin(theta) * rad });

      if (pillsWrap) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'sp-tech-pill';
        pill.textContent = t.name;
        pill.addEventListener('click', () => selectTech(i));
        pillsWrap.appendChild(pill);
        pills.push(pill);
      }
    });

    selectTech(0);

    let gRx = 0.25, gRy = 0;
    let velX = 0.0022, velY = 0.0055;
    let gDrag = false, lx = 0, ly = 0;

    globeWrap.addEventListener('pointerdown', (e) => {
      gDrag = true; lx = e.clientX; ly = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!gDrag) return;
      const dx = e.clientX - lx;
      const dy = e.clientY - ly;
      lx = e.clientX; ly = e.clientY;
      velY = dx * 0.007;
      velX = dy * 0.007;
      gRy += velY;
      gRx += velX;
    }, { passive: true });
    window.addEventListener('pointerup', () => { gDrag = false; });

    const spinGlobe = () => {
      if (!gDrag && !reduced) {
        gRy += velY;
        gRx += velX;
        // smoothly settle to gentle ambient drift
        velY += (0.0052 - velY) * 0.02;
        velX += (0.0014 - velX) * 0.02;
      }

      const R = window.innerWidth < 540 ? 122 : 206;
      const cx = Math.cos(gRx), sx = Math.sin(gRx);
      const cy = Math.cos(gRy), sy = Math.sin(gRy);

      nodes.forEach((n) => {
        // Rotate Y then X
        const x1 = n.x * cy - n.z * sy;
        const z1 = n.x * sy + n.z * cy;
        const y2 = n.y * cx - z1 * sx;
        const z2 = n.y * sx + z1 * cx;

        const persp = 620 / (620 - z2 * R);
        const px = x1 * R * persp;
        const py = y2 * R * persp;
        const sc = Math.max(0.58, Math.min(1.18, persp * 0.9));
        const op = Math.max(0.18, Math.min(1, (z2 + 1.05) / 1.95));

        n.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;
        n.el.style.opacity = op.toFixed(3);
        n.el.style.zIndex = String(Math.round((z2 + 1) * 50));
      });

      requestAnimationFrame(spinGlobe);
    };
    requestAnimationFrame(spinGlobe);
  }

  /* Interactive 3D Holographic Service Console */
  const srvTabs = Array.from(document.querySelectorAll('.sp-srv-tab'));
  const srvPanes = Array.from(document.querySelectorAll('.sp-srv-pane'));
  const srvStage = document.getElementById('sp-srv-stage');

  const setService = (idx) => {
    srvTabs.forEach((t, i) => {
      const act = i === idx;
      t.classList.toggle('is-active', act);
      t.setAttribute('aria-selected', act ? 'true' : 'false');
    });
    srvPanes.forEach((p, i) => p.classList.toggle('is-active', i === idx));
  };

  srvTabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => setService(idx));
    tab.addEventListener('pointerenter', () => {
      if (window.innerWidth > 960) setService(idx);
    });
  });

  if (srvStage && fine && !reduced) {
    srvStage.addEventListener('pointermove', (e) => {
      const r = srvStage.getBoundingClientRect();
      const rx = (0.5 - (e.clientY - r.top) / r.height) * 8;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
      srvStage.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    srvStage.addEventListener('pointerleave', () => {
      srvStage.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    });
  }

  /* ------------------------------------------------------------------------
     5. TESTIMONIALS, FAQS, LIGHTBOX, COPY, FORMSPREE
     ------------------------------------------------------------------------ */
  const qBox = document.getElementById('sp-quote-box');
  if (qBox) {
    const sl = Array.from(qBox.querySelectorAll('.sp-quote-sl'));
    const dots = Array.from(qBox.querySelectorAll('.sp-q-dot'));
    let cur = 0, qT = null;
    const go = (i) => {
      cur = (i + sl.length) % sl.length;
      sl.forEach((s, idx) => s.classList.toggle('is-active', idx === cur));
      dots.forEach((d, idx) => { d.classList.remove('is-active'); void d.offsetWidth; d.classList.toggle('is-active', idx === cur); });
      clearTimeout(qT);
      if (!reduced) qT = setTimeout(() => go(cur + 1), 6000);
    };
    document.getElementById('sp-q-prev')?.addEventListener('click', () => go(cur - 1));
    document.getElementById('sp-q-next')?.addEventListener('click', () => go(cur + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    if (!reduced) qT = setTimeout(() => go(cur + 1), 6000);
  }

  const faqItems = Array.from(document.querySelectorAll('.sp-faq-item'));
  faqItems.forEach((item) => {
    item.querySelector('.sp-faq-btn')?.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      faqItems.forEach((o) => { o.classList.remove('is-open'); o.querySelector('.sp-faq-btn')?.setAttribute('aria-expanded', 'false'); });
      if (!open) { item.classList.add('is-open'); item.querySelector('.sp-faq-btn')?.setAttribute('aria-expanded', 'true'); }
    });
  });

  const lb = document.getElementById('sp-lb');
  const lbImg = document.getElementById('sp-lb-img');
  const lbCap = document.getElementById('sp-lb-cap');
  const lbSt = document.getElementById('sp-lb-stage');
  const closeLb = () => { lb?.classList.remove('is-open'); document.body.classList.remove('lock'); };
  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault(); e.stopPropagation();
      if (!lb || !lbImg) return;
      lbImg.src = el.getAttribute('data-lightbox-src') || '';
      if (lbCap) lbCap.textContent = el.getAttribute('data-lightbox-title') || '';
      lbSt?.classList.toggle('light', el.getAttribute('data-lightbox-theme') === 'light');
      lb.classList.add('is-open');
      document.body.classList.add('lock');
    });
  });
  document.getElementById('sp-lb-close')?.addEventListener('click', closeLb);
  document.getElementById('sp-lb-bg')?.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });

  document.querySelectorAll('[data-copy-email]').forEach((b) => {
    b.addEventListener('click', async () => {
      const em = b.getAttribute('data-copy-email') || '';
      try { await navigator.clipboard.writeText(em); } catch {
        const ta = document.createElement('textarea'); ta.value = em;
        document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      }
      toast('Email copied to clipboard');
    });
  });

  const form = document.getElementById('form-contact');
  const msg = document.getElementById('responseMsg');
  if (form && msg) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const sb = form.querySelector('button[type="submit"]');
      msg.classList.remove('is-error');
      msg.textContent = 'Sending...';
      if (sb) sb.disabled = true;
      try {
        const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (res.ok) { msg.textContent = '✅ Message sent successfully!'; toast('Message sent!'); form.reset(); }
        else { msg.classList.add('is-error'); msg.textContent = '❌ Something went wrong. Please try again.'; }
      } catch {
        msg.classList.add('is-error'); msg.textContent = '❌ Something went wrong. Please try again.';
      } finally {
        if (sb) sb.disabled = false;
      }
    });
  }
})();
