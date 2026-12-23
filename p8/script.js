/* ==========================================================================
   DENI — PORTFOLIO INTERACTIVE SCRIPT (Vanilla JS, Zero Dependencies)
   Features:
   - Dark/Light theme toggle (system preference + localStorage)
   - Sticky header, scroll progress bar, active nav scroll-spy, mobile drawer
   - Graceful fallback for missing assets/profile.jpg
   - Typing effect, scroll reveal, animated counters
   - Custom faceted crystal cursor with glowing light trail (desktop only)
   - 3D tilt + specular glare on cards & profile photo (desktop only)
   - 3D perspective-projected faceted crystal + particle canvas in Hero
   - Projects category filter & accessible Project Details modal
   - Copy-to-clipboard helpers & honest mailto: contact form validation
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  const canAnimate = () => !prefersReducedMotion.matches;
  const canUsePointerFX = () => finePointerQuery.matches && !prefersReducedMotion.matches;

  /* ------------------------------------------------------------------------
     1. Project Details Data (Demo Projects)
     ------------------------------------------------------------------------ */
  const PROJECT_DETAILS = {
    'inventory-suite': {
      category: 'Full Stack',
      title: 'StockPulse ERP',
      summary:
        'A multi-warehouse inventory and purchase order web application designed for growing retail teams. Combines a Django REST API backend with a responsive React dashboard and normalized MySQL schema.',
      highlights: [
        'Role-based access control separating Admin, Warehouse Manager, and Viewer views.',
        'Automated low-stock alerts and GST-ready invoice PDF export workflow.',
        'Indexed MySQL ledger queries for instant SKU lookup across 20k+ simulated items.'
      ],
      tech: ['Python', 'Django', 'React', 'MySQL', 'Git'],
      repo: 'https://github.com/example/stockpulse-erp'
    },
    'learn-hub': {
      category: 'Full Stack',
      title: 'StudyForge LMS',
      summary:
        'A cohort-based learning management system featuring topic checklists, timed aptitude quizzes, attendance logs, and student progress dashboards.',
      highlights: [
        'Interactive batch tracking table and CSV attendance summaries for mentors.',
        'Timed MCQ quiz engine with auto-scoring and topic-wise accuracy breakdown.',
        'Clean mobile-first React interface paired with Django authentication.'
      ],
      tech: ['Python', 'Django', 'React', 'MySQL', 'CSS'],
      repo: 'https://github.com/example/studyforge-lms'
    },
    'payflow-api': {
      category: 'Backend',
      title: 'PayLedger API',
      summary:
        'A reliability-focused billing and ledger REST API built with Django REST Framework and MySQL, modeled with strict transactional safety.',
      highlights: [
        'Idempotency keys prevent duplicate invoice or payment webhook processing.',
        'JWT authentication with refresh-token rotation and per-endpoint throttling.',
        'Structured JSON audit trail recording every balance state transition.'
      ],
      tech: ['Python', 'Django', 'MySQL', 'REST API', 'Git'],
      repo: 'https://github.com/example/payledger-api'
    },
    'clinic-desk': {
      category: 'Full Stack',
      title: 'CareQueue Scheduler',
      summary:
        'An appointment booking platform for small clinics that prevents double-bookings, tracks visit history, and streamlines daily front-desk scheduling.',
      highlights: [
        'Real-time MySQL slot locking to prevent concurrent double-booking conflicts.',
        'Dynamic calendar filtering built with vanilla JavaScript and Fetch API.',
        'Accessible form validation and printable appointment summary tickets.'
      ],
      tech: ['Python', 'Django', 'JavaScript', 'MySQL', 'HTML'],
      repo: 'https://github.com/example/carequeue-scheduler'
    },
    'log-sentinel': {
      category: 'Backend',
      title: 'CronWatch CLI',
      summary:
        'A lightweight Python monitoring utility that validates scheduled MySQL backup jobs, compares file checksums, and generates concise health reports.',
      highlights: [
        'Automated SHA-256 verification flags corrupted or truncated SQL dump files.',
        'Configurable retry policies and rotating local log retention.',
        'Clean CLI arguments with structured exit codes for CI/CD scheduling.'
      ],
      tech: ['Python', 'MySQL', 'Git', 'Linux CLI'],
      repo: 'https://github.com/example/cronwatch-cli'
    },
    'aurora-board': {
      category: 'Frontend',
      title: 'SprintGlass UI',
      summary:
        'A responsive Kanban productivity board crafted with React and CSS custom properties, emphasizing keyboard accessibility and fluid micro-interactions.',
      highlights: [
        'Full keyboard task movement and quick-filter shortcuts across columns.',
        'Persistent dark/light theme tokens and glassmorphism elevation layers.',
        'Zero external UI frameworks — lightweight bundle with localStorage sync.'
      ],
      tech: ['React', 'JavaScript', 'HTML', 'CSS', 'Git'],
      repo: 'https://github.com/example/sprintglass-ui'
    }
  };

  /* ------------------------------------------------------------------------
     2. Theme Toggle (System preference on first visit + localStorage)
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'portfolio-theme';
  const themeToggle = document.getElementById('theme-toggle');
  const systemLightQuery = window.matchMedia('(prefers-color-scheme: light)');

  function getSavedTheme() {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function applyTheme(theme, persist = false) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      const isLight = theme === 'light';
      themeToggle.setAttribute('aria-pressed', String(isLight));
      themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark mode' : 'Switch to light mode');
      themeToggle.title = isLight ? 'Switch to dark mode' : 'Switch to light mode';
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        // Ignore storage errors (private browsing, etc.)
      }
    }
    document.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  }

  const initialTheme =
    getSavedTheme() ||
    document.documentElement.getAttribute('data-theme') ||
    (systemLightQuery.matches ? 'light' : 'dark');
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light', true);
    });
  }

  // Follow system theme changes only when the user hasn't set an explicit choice
  systemLightQuery.addEventListener('change', (e) => {
    if (!getSavedTheme()) {
      applyTheme(e.matches ? 'light' : 'dark', false);
    }
  });

  /* ------------------------------------------------------------------------
     3. Graceful Profile Photo Fallback
     ------------------------------------------------------------------------ */
  const profileImg = document.getElementById('profile-photo');
  const profilePlaceholder = document.getElementById('profile-placeholder');

  function showPhotoPlaceholder() {
    if (profileImg) profileImg.hidden = true;
    if (profilePlaceholder) {
      profilePlaceholder.hidden = false;
      profilePlaceholder.setAttribute('aria-hidden', 'false');
    }
  }

  if (profileImg) {
    profileImg.addEventListener('error', showPhotoPlaceholder);
    // Catch already-failed image load if script ran after error event
    if (profileImg.complete && profileImg.naturalWidth === 0) {
      showPhotoPlaceholder();
    }
  }

  /* ------------------------------------------------------------------------
     4. Sticky Header State & Scroll Progress Bar
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const scrollProgress = document.getElementById('scroll-progress');
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (header) header.classList.toggle('scrolled', scrollTop > 16);
    if (scrollProgress) scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    scrollTicking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* ------------------------------------------------------------------------
     5. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = mobileMenu ? Array.from(mobileMenu.querySelectorAll('a')) : [];

  function setMenuOpen(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');

    if (open) {
      mobileMenu.hidden = false;
      requestAnimationFrame(() => mobileMenu.classList.add('open'));
    } else {
      mobileMenu.classList.remove('open');
      window.setTimeout(() => {
        if (menuToggle.getAttribute('aria-expanded') === 'false') {
          mobileMenu.hidden = true;
        }
      }, 220);
    }
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 980 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Active Nav Highlighting (Scroll-Spy)
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));
  const observedSections = Array.from(document.querySelectorAll('main section[id]'));

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const match = link.getAttribute('data-section') === sectionId;
      link.classList.toggle('active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  if ('IntersectionObserver' in window && observedSections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -56% 0px',
        threshold: [0.05, 0.2, 0.45]
      }
    );
    observedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     7. Typing Effect for Roles
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById('typing-role');
  const ROLES = [
    'Python Full Stack Developer',
    'Django Backend Architect',
    'React UI Engineer',
    'MySQL Database Designer'
  ];

  if (typingEl && canAnimate()) {
    let roleIdx = 0;
    let charIdx = ROLES[0].length;
    let deleting = true;
    let typingTimer = null;

    function tickTyping() {
      const current = ROLES[roleIdx];
      let delay = deleting ? 42 : 76;

      if (deleting) {
        charIdx -= 1;
        typingEl.textContent = current.slice(0, charIdx);
        if (charIdx === 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % ROLES.length;
          delay = 340;
        }
      } else {
        charIdx += 1;
        typingEl.textContent = current.slice(0, charIdx);
        if (charIdx === current.length) {
          deleting = true;
          delay = 2100;
        }
      }

      typingTimer = window.setTimeout(tickTyping, delay);
    }

    typingTimer = window.setTimeout(tickTyping, 1800);

    prefersReducedMotion.addEventListener('change', (e) => {
      if (e.matches && typingTimer) {
        window.clearTimeout(typingTimer);
        typingEl.textContent = ROLES[0];
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));

  if (!canAnimate() || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     9. Animated Counters
     ------------------------------------------------------------------------ */
  const counters = Array.from(document.querySelectorAll('.counter'));

  function animateCounter(el) {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    if (!canAnimate()) {
      el.textContent = `${target}${suffix}`;
      return;
    }

    const duration = 1250;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = `${target}${suffix}`;
      }
    }

    el.textContent = `0${suffix}`;
    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if (!canAnimate() || !('IntersectionObserver' in window)) {
      counters.forEach((c) => {
        c.textContent = `${c.dataset.target || 0}${c.dataset.suffix || ''}`;
      });
    } else {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.45 }
      );
      counters.forEach((c) => counterObserver.observe(c));
    }
  }

  /* ------------------------------------------------------------------------
     10. 3D Tilt with Depth & Glare (Disabled on touch & reduced motion)
     ------------------------------------------------------------------------ */
  const tiltElements = Array.from(document.querySelectorAll('[data-tilt]'));

  function initTiltCards() {
    tiltElements.forEach((card) => {
      const maxTilt = Number(card.dataset.tiltMax || 8);
      let rafId = null;
      let latestEvent = null;

      function applyTilt() {
        if (!latestEvent || !canUsePointerFX()) {
          rafId = null;
          return;
        }
        const rect = card.getBoundingClientRect();
        const x = (latestEvent.clientX - rect.left) / rect.width;
        const y = (latestEvent.clientY - rect.top) / rect.height;
        const clampedX = Math.max(0, Math.min(1, x));
        const clampedY = Math.max(0, Math.min(1, y));

        const rotateY = (clampedX - 0.5) * 2 * maxTilt;
        const rotateX = (0.5 - clampedY) * 2 * maxTilt;

        card.style.transition = 'border-color 0.25s ease, box-shadow 0.25s ease';
        card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.018, 1.018, 1.018)`;
        card.style.setProperty('--glare-x', `${(clampedX * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(clampedY * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-opacity', '1');
        rafId = null;
      }

      card.addEventListener('pointermove', (e) => {
        if (!canUsePointerFX() || e.pointerType === 'touch') return;
        latestEvent = e;
        if (!rafId) rafId = requestAnimationFrame(applyTilt);
      });

      card.addEventListener('pointerleave', () => {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        card.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.3s ease, box-shadow 0.3s ease';
        card.style.transform = '';
        card.style.setProperty('--glare-opacity', '0');
      });
    });
  }

  initTiltCards();

  /* ------------------------------------------------------------------------
     11. Custom Crystal Cursor with Light Trail (Desktop fine pointer only)
     ------------------------------------------------------------------------ */
  const cursorEl = document.getElementById('crystal-cursor');
  const trailCanvas = document.getElementById('cursor-trail');
  let cursorCleanup = null;

  function setupCrystalCursor() {
    if (cursorCleanup) {
      cursorCleanup();
      cursorCleanup = null;
    }

    if (!cursorEl || !trailCanvas || !canUsePointerFX()) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const ctx = trailCanvas.getContext('2d');
    if (!ctx) return;

    document.documentElement.classList.add('has-custom-cursor');

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    function resizeTrail() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      trailCanvas.width = Math.floor(width * dpr);
      trailCanvas.height = Math.floor(height * dpr);
      trailCanvas.style.width = `${width}px`;
      trailCanvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeTrail();

    const target = { x: width / 2, y: height / 2 };
    const pos = { x: width / 2, y: height / 2 };
    const trail = [];
    const sparkles = [];
    let isVisible = false;
    let isHovering = false;
    let rafId = null;

    function getAccentRGB() {
      return document.documentElement.getAttribute('data-theme') === 'light'
        ? '2, 132, 199'
        : '56, 189, 248';
    }

    const interactiveSelector = 'a, button, input, textarea, select, summary, [role="button"], .filter-btn, .project-card, .tilt-card';

    function onPointerMove(e) {
      if (e.pointerType === 'touch') return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!isVisible) {
        isVisible = true;
        pos.x = target.x;
        pos.y = target.y;
        cursorEl.classList.add('is-visible');
      }

      const hovered = Boolean(e.target && e.target.closest(interactiveSelector));
      if (hovered !== isHovering) {
        isHovering = hovered;
        cursorEl.classList.toggle('is-hover', hovered);
      }

      trail.push({ x: target.x, y: target.y, life: 1 });
      if (trail.length > 18) trail.shift();

      if (Math.random() < (isHovering ? 0.52 : 0.25)) {
        sparkles.push({
          x: target.x + (Math.random() - 0.5) * 10,
          y: target.y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 0.9,
          vy: (Math.random() - 0.5) * 0.9,
          size: Math.random() * 2.8 + 1.4,
          life: 1
        });
        if (sparkles.length > 26) sparkles.shift();
      }
    }

    function onPointerDown() {
      cursorEl.classList.add('is-down');
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        sparkles.push({
          x: target.x,
          y: target.y,
          vx: Math.cos(angle) * (1.8 + Math.random() * 1.4),
          vy: Math.sin(angle) * (1.8 + Math.random() * 1.4),
          size: 3.2,
          life: 1
        });
      }
    }

    function onPointerUp() {
      cursorEl.classList.remove('is-down');
    }

    function onMouseLeave() {
      isVisible = false;
      cursorEl.classList.remove('is-visible');
    }

    function renderCursor() {
      pos.x += (target.x - pos.x) * 0.28;
      pos.y += (target.y - pos.y) * 0.28;
      cursorEl.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;

      ctx.clearRect(0, 0, width, height);
      const rgb = getAccentRGB();

      // Smooth glowing faceted ribbon trail
      for (let i = 1; i < trail.length; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        curr.life -= 0.048;
        if (curr.life <= 0) continue;

        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.strokeStyle = `rgba(${rgb}, ${(curr.life * (isHovering ? 0.58 : 0.36)).toFixed(3)})`;
        ctx.lineWidth = curr.life * (isHovering ? 4.2 : 2.8);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      while (trail.length && trail[0].life <= 0) trail.shift();

      // Tiny crystal diamond sparkles along the trail
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const s = sparkles[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.032;
        if (s.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        const r = s.size * s.life;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = `rgba(${rgb}, ${(s.life * 0.72).toFixed(3)})`;
        ctx.fillRect(-r / 2, -r / 2, r, r);
        ctx.restore();
      }

      rafId = requestAnimationFrame(renderCursor);
    }

    window.addEventListener('resize', resizeTrail);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = requestAnimationFrame(renderCursor);

    cursorCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeTrail);
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      cursorEl.classList.remove('is-visible', 'is-hover', 'is-down');
      ctx.clearRect(0, 0, width, height);
    };
  }

  setupCrystalCursor();
  finePointerQuery.addEventListener('change', setupCrystalCursor);
  prefersReducedMotion.addEventListener('change', setupCrystalCursor);

  /* ------------------------------------------------------------------------
     12. 3D Animated Crystal & Particle Background (Hero Canvas)
     Zero-dependency perspective-projected icosahedron + shards + particles
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('hero-canvas');

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = document.getElementById('home');
    let dpr = 1;
    let cw = 0;
    let ch = 0;
    let rafId = null;
    let isHeroVisible = true;
    let isTabVisible = !document.hidden;
    let mouseTarget = { x: 0, y: 0 };
    let mouseSmooth = { x: 0, y: 0 };

    // Build icosahedron vertices & triangular faces (golden ratio)
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ];
    const icoVerts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });
    const icoFaces = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];

    // Secondary floating crystal shards (octahedrons)
    const octVerts = [
      [1, 0, 0], [-1, 0, 0], [0, 1.45, 0], [0, -1.45, 0], [0, 0, 1], [0, 0, -1]
    ];
    const octFaces = [
      [0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0],
      [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]
    ];

    const shards = [
      { ox: -0.34, oy: -0.22, oz: 0.4, scale: 34, speedX: 0.005, speedY: 0.008, phase: 0.4 },
      { ox: 0.36, oy: -0.24, oz: -0.3, scale: 26, speedX: -0.006, speedY: 0.007, phase: 2.1 },
      { ox: -0.30, oy: 0.28, oz: -0.2, scale: 22, speedX: 0.007, speedY: -0.005, phase: 3.9 },
      { ox: 0.29, oy: 0.26, oz: 0.5, scale: 30, speedX: -0.004, speedY: -0.007, phase: 5.0 }
    ];

    const particles = Array.from({ length: 48 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 1.4,
      z: Math.random() * 1.8 - 0.9,
      r: Math.random() * 2 + 0.9,
      speed: Math.random() * 0.0005 + 0.00025,
      twinkle: Math.random() * Math.PI * 2
    }));

    function resizeHeroCanvas() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = heroCanvas.offsetWidth || window.innerWidth;
      ch = heroCanvas.offsetHeight || window.innerHeight;
      heroCanvas.width = Math.floor(cw * dpr);
      heroCanvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function rotatePoint([x, y, z], ax, ay) {
      // Rotate Y
      const cy = Math.cos(ay);
      const sy = Math.sin(ay);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      // Rotate X
      const cx = Math.cos(ax);
      const sx = Math.sin(ax);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      return [x1, y2, z2];
    }

    function drawPolyhedron(verts, faces, cx, cy, scale, ax, ay, rgb, isLight, alphaScale = 1) {
      const fov = 5.4;
      const rotated = verts.map((v) => rotatePoint(v, ax, ay));
      const projected = rotated.map(([x, y, z]) => {
        const p = fov / (fov + z + 1.8);
        return { x: cx + x * scale * p, y: cy + y * scale * p, z };
      });

      const sorted = faces
        .map((face) => {
          const avgZ = (rotated[face[0]][2] + rotated[face[1]][2] + rotated[face[2]][2]) / 3;
          // Approximate face normal z for subtle specular shading
          const a = rotated[face[0]];
          const b = rotated[face[1]];
          const c = rotated[face[2]];
          const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
          const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
          const nx = uy * vz - uz * vy;
          const ny = uz * vx - ux * vz;
          const nz = ux * vy - uy * vx;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          const lightDot = Math.max(0, (nx * -0.4 + ny * -0.6 + nz * 0.7) / nLen);
          return { face, avgZ, lightDot };
        })
        .sort((a, b) => a.avgZ - b.avgZ);

      sorted.forEach(({ face, lightDot }) => {
        const p0 = projected[face[0]];
        const p1 = projected[face[1]];
        const p2 = projected[face[2]];
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();

        const fillAlpha = (isLight ? 0.04 + lightDot * 0.08 : 0.03 + lightDot * 0.11) * alphaScale;
        const strokeAlpha = (isLight ? 0.22 + lightDot * 0.18 : 0.18 + lightDot * 0.24) * alphaScale;
        ctx.fillStyle = `rgba(${rgb}, ${fillAlpha.toFixed(3)})`;
        ctx.strokeStyle = `rgba(${rgb}, ${strokeAlpha.toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();
      });

      // Glowing vertices
      projected.forEach((pt) => {
        const depthAlpha = Math.max(0.15, (1 - (pt.z + 1.2) / 2.6)) * alphaScale;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, isLight ? 1.8 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${(depthAlpha * (isLight ? 0.5 : 0.75)).toFixed(3)})`;
        ctx.fill();
      });
    }

    let t = 0;

    function renderHeroFrame() {
      ctx.clearRect(0, 0, cw, ch);
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const rgb = isLight ? '2, 132, 199' : '56, 189, 248';

      mouseSmooth.x += (mouseTarget.x - mouseSmooth.x) * 0.05;
      mouseSmooth.y += (mouseTarget.y - mouseSmooth.y) * 0.05;

      // Ambient floating particles + subtle constellation lines
      const screenPts = [];
      for (const p of particles) {
        if (canAnimate()) {
          p.y -= p.speed;
          if (p.y < -0.78) {
            p.y = 0.78;
            p.x = (Math.random() - 0.5) * 2;
          }
          p.twinkle += 0.018;
        }
        const sx = cw * 0.5 + (p.x + mouseSmooth.x * 0.06 * (p.z + 1)) * cw * 0.52;
        const sy = ch * 0.5 + (p.y + mouseSmooth.y * 0.06 * (p.z + 1)) * ch * 0.56;
        const alpha = (0.18 + Math.sin(p.twinkle) * 0.12) * (isLight ? 0.9 : 1.15);
        screenPts.push({ x: sx, y: sy, alpha });

        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${Math.max(0.08, alpha).toFixed(3)})`;
        ctx.fill();
      }

      // Connect nearby particles lightly
      const maxDist = Math.min(130, cw * 0.14);
      ctx.lineWidth = 0.7;
      for (let i = 0; i < screenPts.length; i++) {
        for (let j = i + 1; j < screenPts.length; j++) {
          const dx = screenPts[i].x - screenPts[j].x;
          const dy = screenPts[i].y - screenPts[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * (isLight ? 0.11 : 0.14);
            ctx.beginPath();
            ctx.moveTo(screenPts[i].x, screenPts[i].y);
            ctx.lineTo(screenPts[j].x, screenPts[j].y);
            ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha.toFixed(3)})`;
            ctx.stroke();
          }
        }
      }

      // Main 3D faceted icosahedron crystal positioned gracefully behind photo area
      const anchorX = cw >= 920 ? cw * 0.72 : cw * 0.5;
      const anchorY = cw >= 920 ? ch * 0.44 : ch * 0.34;
      const mainScale = Math.min(cw, ch) * (cw >= 920 ? 0.34 : 0.28);

      drawPolyhedron(
        icoVerts,
        icoFaces,
        anchorX + mouseSmooth.x * 18,
        anchorY + mouseSmooth.y * 14 + Math.sin(t * 0.8) * 10,
        mainScale,
        t * 0.22 + mouseSmooth.y * 0.35,
        t * 0.31 + mouseSmooth.x * 0.45,
        rgb,
        isLight,
        0.92
      );

      // Orbiting crystal octahedron shards
      shards.forEach((s) => {
        const sx = cw * 0.5 + s.ox * cw + Math.sin(t * 0.6 + s.phase) * 18 + mouseSmooth.x * 14;
        const sy = ch * 0.5 + s.oy * ch + Math.cos(t * 0.7 + s.phase) * 14 + mouseSmooth.y * 10;
        drawPolyhedron(
          octVerts,
          octFaces,
          sx,
          sy,
          s.scale * (cw < 520 ? 0.68 : 1),
          t * (s.speedX * 65) + s.phase,
          t * (s.speedY * 65) + s.phase,
          rgb,
          isLight,
          0.72
        );
      });

      if (canAnimate()) {
        t += 0.012;
      }
    }

    function loopHero() {
      if (!isHeroVisible || !isTabVisible || !canAnimate()) {
        rafId = null;
        return;
      }
      renderHeroFrame();
      rafId = requestAnimationFrame(loopHero);
    }

    function startOrStopHero() {
      if (canAnimate() && isHeroVisible && isTabVisible) {
        if (!rafId) rafId = requestAnimationFrame(loopHero);
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        renderHeroFrame();
      }
    }

    resizeHeroCanvas();
    renderHeroFrame();
    startOrStopHero();

    window.addEventListener('resize', () => {
      resizeHeroCanvas();
      renderHeroFrame();
    });

    if (heroSection && 'IntersectionObserver' in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          startOrStopHero();
        },
        { threshold: 0.02 }
      );
      visObs.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      isTabVisible = !document.hidden;
      startOrStopHero();
    });

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      mouseTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    document.addEventListener('themechange', () => renderHeroFrame());
    prefersReducedMotion.addEventListener('change', startOrStopHero);
  }

  /* ------------------------------------------------------------------------
     13. Projects Category Filter
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const emptyMsg = document.getElementById('empty-filter-msg');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const matches = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !matches);
        if (matches) {
          visibleCount += 1;
          card.classList.add('is-visible');
        }
      });

      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
    });
  });

  /* ------------------------------------------------------------------------
     14. Accessible Project Details Modal
     ------------------------------------------------------------------------ */
  const modal = document.getElementById('project-modal');
  const modalClose = document.getElementById('modal-close');
  const modalDone = document.getElementById('modal-done');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalSummary = document.getElementById('modal-summary');
  const modalHighlights = document.getElementById('modal-highlights');
  const modalTech = document.getElementById('modal-tech');
  const modalRepo = document.getElementById('modal-repo');
  let lastTrigger = null;

  function openProjectModal(projectId, triggerEl) {
    const data = PROJECT_DETAILS[projectId];
    if (!modal || !data) return;

    lastTrigger = triggerEl || document.activeElement;
    modalCategory.textContent = data.category;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalHighlights.innerHTML = data.highlights.map((item) => `<li>${item}</li>`).join('');
    modalTech.innerHTML = data.tech.map((t) => `<span class="chip">${t}</span>`).join('');
    modalRepo.href = data.repo;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeProjectModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('.project-detail-btn').forEach((btn) => {
    btn.addEventListener('click', () => openProjectModal(btn.dataset.project, btn));
  });

  if (modal) {
    modalClose?.addEventListener('click', closeProjectModal);
    modalDone?.addEventListener('click', closeProjectModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') {
        closeProjectModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusable = Array.from(
          modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     15. Copy-to-Clipboard Helpers
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        const orig = btn.textContent;
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        window.setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove('copied');
        }, 1800);
      } catch {
        // Clipboard API may be restricted on file:// origins; select fallback not needed here
        btn.textContent = 'Select';
        window.setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1500);
      }
    });
  });

  /* ------------------------------------------------------------------------
     16. Contact Form Validation + Honest Pre-filled mailto: Launch
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formNotice = document.getElementById('form-notice');
  const formNoticeText = document.getElementById('form-notice-text');
  const mailtoFallback = document.getElementById('mailto-fallback');

  const fields = {
    name: {
      input: document.getElementById('contact-name'),
      error: document.getElementById('error-name'),
      validate: (val) => (val.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).')
    },
    email: {
      input: document.getElementById('contact-email'),
      error: document.getElementById('error-email'),
      validate: (val) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? '' : 'Please enter a valid email address.')
    },
    subject: {
      input: document.getElementById('contact-subject'),
      error: document.getElementById('error-subject'),
      validate: (val) => (val.trim().length >= 3 ? '' : 'Please enter a short subject (at least 3 characters).')
    },
    message: {
      input: document.getElementById('contact-message'),
      error: document.getElementById('error-message'),
      validate: (val) => (val.trim().length >= 10 ? '' : 'Please enter a message of at least 10 characters.')
    }
  };

  function validateField(key) {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  }

  Object.keys(fields).forEach((key) => {
    const input = fields[key].input;
    if (!input) return;
    input.addEventListener('blur', () => validateField(key));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let firstInvalid = null;
      let isValid = true;

      Object.keys(fields).forEach((key) => {
        const ok = validateField(key);
        if (!ok) {
          isValid = false;
          if (!firstInvalid && fields[key].input) firstInvalid = fields[key].input;
        }
      });

      if (!isValid) {
        if (formNotice) formNotice.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = fields.name.input.value.trim();
      const email = fields.email.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const message = fields.message.input.value.trim();

      const body = `Hi Deni,\n\n${message}\n\nBest regards,\n${name}\nReply-to: ${email}`;
      const mailtoUrl = `mailto:deni@email.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (formNotice && formNoticeText && mailtoFallback) {
        formNoticeText.textContent =
          'Your form is valid. Because this portfolio has no backend server, your email app is being opened with a pre-filled draft addressed to deni@email.com. Please review and send it from there.';
        mailtoFallback.href = mailtoUrl;
        formNotice.hidden = false;
      }

      window.location.href = mailtoUrl;
    });
  }
})();
