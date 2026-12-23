/* ==========================================================================
   BCJJ.com — Portal Application Logic (Plain Vanilla JavaScript)
   ========================================================================== */

(function () {
  'use strict';

  /**
   * BCJJ.com Portal Configuration
   * Backed by Firebase Spark (free tier):
   *  - Project: BCJJ (bcjj-portal)
   *  - Contact Form: Cloud Firestore collection `bcjj_contact_messages` (via firebase-contact.js)
   *  - Analytics: Google Analytics 4 (`G-MTY1YGSY4Y`)
   */
  const BCJJ_CONFIG = {
    appName: 'BCJJ.com',
    firebaseProjectId: 'bcjj-portal',
    gaMeasurementId: 'G-MTY1YGSY4Y'
  };

  function trackBcjjEvent(eventName, params) {
    if (typeof window.gtag !== 'function') return;
    window.gtag('event', eventName, Object.assign({ app_name: BCJJ_CONFIG.appName }, params || {}));
  }

  /**
   * Applications synced from Joseph Beyer's LinkedIn Featured section,
   * using local copies of the exact LinkedIn Featured icons.
   */
  const APPLICATIONS = [
    {
      id: 'joe-beyer-resume',
      title: "Joe Beyer's Resume",
      subtitle: 'Interactive Portfolio & AI Chatbot',
      url: 'https://joebeyerresume.web.app/',
      hostLabel: 'joebeyerresume.web.app',
      icon: 'assets/icons/joe-beyer-resume.jpg?v=4',
      iconAlt: "Joe Beyer's Resume icon",
      mediaClass: 'card-media--portrait',
      category: 'work',
      featured: true,
      description:
        'Interactive resume and portfolio with a grounded RAG Q&A chatbot powered by Cloud Firestore cosine-similarity search, Google Gemini API, and a downloadable PDF resume.',
      tags: ['Gemini / RAG', 'Angular 21', 'Firestore']
    },
    {
      id: 'hi-marine-invoicing',
      title: 'Hi Marine Invoicing',
      subtitle: 'Vessel Provisioning & Invoicing',
      url: 'https://himarine-invoicing.web.app',
      hostLabel: 'himarine-invoicing.web.app',
      icon: 'assets/icons/hi-marine-invoicing.png',
      iconAlt: 'Hi Marine Invoicing cargo vessel icon',
      mediaClass: 'card-media--marine',
      category: 'work',
      featured: false,
      description:
        'Production maritime provisioning web app supporting captain RFQ quotes, multi-tab supplier pricing, split/combined vessel invoicing with IMO auto-fill, and .xlsm workbooks.',
      tags: ['Angular 21', 'ExcelJS', 'Cloud Functions']
    },
    {
      id: 'vessel-tracker-auto',
      title: 'Vessel Tracker Auto',
      subtitle: 'Automated AIS Data Monitor & Dashboard',
      url: 'https://joebee.github.io/VesselTrackerDashboard/',
      hostLabel: 'joebee.github.io/VesselTrackerDashboard',
      icon: 'assets/icons/vessel-tracker-auto.svg',
      iconAlt: 'Vessel Tracker Auto anchor icon',
      mediaClass: 'card-media--vessel',
      category: 'work',
      featured: false,
      description:
        'Automated maritime AIS data monitor and web dashboard scheduled via GitHub Actions in New York time. Fetches vessel positions from the VesselTracker API, applies port/date exclusions and destination normalization, syncs snapshots to Google Sheets, and supports CSV filtering and on-demand runs.',
      tags: ['Node.js', 'GitHub Actions', 'Google Sheets']
    },
    {
      id: 'jason-pratt-music',
      title: 'Jason Pratt Music',
      subtitle: 'Official Musician Website',
      url: 'https://jasonprattmusic.com/',
      hostLabel: 'jasonprattmusic.com',
      icon: 'assets/icons/jason-pratt-music.png',
      iconAlt: 'Jason Pratt performing live on guitar',
      mediaClass: 'card-media--stage',
      category: 'work',
      featured: false,
      description:
        'Official site for Boston & Westford musician Jason Pratt featuring upcoming shows, live YouTube performances, hosted MP3 audio samples, booking info, and offline PWA support.',
      tags: ['Vanilla JS', 'Audio & Video', 'PWA']
    },
    {
      id: 'starry-fables',
      title: 'Starry Fables',
      subtitle: 'Live Night Sky & Constellation Stories PWA',
      url: 'https://joebee.github.io/StarryFables/',
      hostLabel: 'joebee.github.io/StarryFables',
      icon: 'assets/icons/starry-fables.png',
      iconAlt: 'Starry Fables crescent moon and golden constellations over a lake',
      mediaClass: 'card-media--starry',
      category: 'quizzes',
      featured: false,
      description:
        'All-ages offline astronomy PWA that computes real-time star positions via phone compass and GPS, reveals all 88 official IAU constellations with one tap, and narrates ancient sky fables via Web Speech with red night-vision mode and optional AR camera overlay.',
      tags: ['Vanilla JS', '88 Constellations', 'Offline PWA']
    },
    {
      id: 'spirit-animal-detector',
      title: 'Spirit Animal Detector',
      subtitle: "Interactive Kids' Photo & Drawing PWA",
      url: 'https://joebee.github.io/SpiritAnimalApp/',
      hostLabel: 'joebee.github.io/SpiritAnimalApp',
      icon: 'assets/icons/spirit-animal-detector.png?v=2',
      iconAlt: 'Spirit Animal Detector cat icon',
      mediaClass: 'card-media--spirit',
      category: 'quizzes',
      featured: false,
      description:
        'Privacy-first kids PWA where 18 hand-sketched spirit animals draw themselves over your photo—complete with 18 languages, Web Audio sounds, spoken names, and QR share cards.',
      tags: ['Vanilla JS', 'Web Audio', '18 Languages']
    },
    {
      id: 'history-daily',
      title: 'History Daily',
      subtitle: 'Daily History Trivia Quiz',
      url: 'https://history-daily.com/',
      hostLabel: 'history-daily.com',
      icon: 'assets/icons/history-daily.png',
      iconAlt: 'History Daily scroll and quill icon',
      mediaClass: 'card-media--parchment',
      category: 'quizzes',
      featured: false,
      description:
        'Installable daily history trivia PWA delivering 5 fresh questions each day with Gemini-powered partial-credit grading, rich explanations, dark/light mode, and scorecard sharing.',
      tags: ['Gemini API', 'Angular 17', 'Daily Trivia']
    },
    {
      id: 'citizenship-daily',
      title: 'Citizenship Daily',
      subtitle: 'Daily US Citizenship Quiz',
      url: 'https://citizenship-daily-ef3e3.web.app/',
      hostLabel: 'citizenship-daily-ef3e3.web.app',
      icon: 'assets/icons/citizenship-daily.png',
      iconAlt: 'Citizenship Daily US flag icon',
      mediaClass: 'card-media--flag',
      category: 'quizzes',
      featured: false,
      description:
        'Daily US Citizenship quiz (5 shared questions every day at midnight via scheduled Firebase Cloud Functions) with streaks, score statistics, dark mode, and shareable results.',
      tags: ['Angular 20', 'Cloud Functions', 'Streaks']
    },
    {
      id: 'joes-races',
      title: "Joe's Races",
      subtitle: 'Running & Marathon Archive',
      url: 'https://joebee.github.io/Races/',
      hostLabel: 'joebee.github.io/Races',
      icon: 'assets/icons/joes-races.png',
      iconAlt: "Joe's Races runner icon",
      mediaClass: 'card-media--runner',
      category: 'creative',
      featured: false,
      description:
        'Zero-dependency offline PWA archiving 250 running events (including 242 marathons and ultras) with sortable columns, live search, video links, and a swipe-friendly photo lightbox.',
      tags: ['Vanilla JS', '250 Events', 'Offline PWA']
    },
    {
      id: 'market-metric',
      title: 'Market Metric',
      subtitle: 'Quantitative Stock & Fund Prediction PWA',
      url: 'https://joebee.github.io/MarketMetric/',
      hostLabel: 'joebee.github.io/MarketMetric',
      icon: 'assets/icons/market-metric.svg',
      iconAlt: 'Market Metric ascending chart line icon',
      mediaClass: 'card-media--market',
      category: 'creative',
      featured: false,
      description:
        'Stock and fund prediction PWA featuring Top 5 Picks across short-, medium-, and long-term horizons, instant search to score any ticker, plain-English risk and metric breakdowns, and immutable Prediction History tracked against major market benchmarks—powered by 15 backtested indicators and walk-forward modeling.',
      tags: ['React 18 / TS', 'Walk-Forward ML', 'Offline PWA']
    }
  ];

  const appSections = document.getElementById('appSections');
  const splashEl = document.getElementById('splash');
  const splashCanvas = document.getElementById('splashWaveCanvas');
  const replaySplashBtn = document.getElementById('replaySplash');
  const themeToggleBtn = document.getElementById('themeToggle');
  const installAppBtn = document.getElementById('installAppBtn');
  const watermarkInner = document.getElementById('watermarkInner');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let splashTimers = [];
  let splashRafId = null;
  let splashDissolveStart = null;

  const SECTIONS = [
    { id: 'work', label: 'Professional', defaultOpen: true },
    { id: 'quizzes', label: 'Apps & Games', defaultOpen: true },
    { id: 'creative', label: 'Hobbies', defaultOpen: true }
  ];

  /* ---------- Theme Management ---------- */
  function initTheme() {
    const saved = localStorage.getItem('bcjj-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    updateMetaThemeColor();

    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('bcjj-theme', next);
      updateMetaThemeColor();
      trackBcjjEvent('bcjj_theme_toggle', { theme: next });
    });
  }

  function updateMetaThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    meta.setAttribute('content', isLight ? '#eef3fa' : '#071121');
  }

  /* ---------- Deep-Navy Rainbow Wave Dissolve Splash Screen ---------- */
  function clearSplashTimers() {
    splashTimers.forEach((id) => window.clearTimeout(id));
    splashTimers = [];
    if (splashRafId !== null) {
      window.cancelAnimationFrame(splashRafId);
      splashRafId = null;
    }
  }

  function startSplashCanvas(dissolveDurationMs) {
    if (!splashCanvas || prefersReducedMotion) return;

    const ctx = splashCanvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      splashCanvas.width = Math.max(1, Math.floor(w * dpr));
      splashCanvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const startTime = performance.now();
    let canvasReadyAdded = false;

    // Rich rainbow spectrum tuned to glow against deep midnight navy
    const rainbowStops = [
      [0.0, 'rgba(244, 63, 94, 0.52)'],    // coral rose
      [0.18, 'rgba(251, 146, 60, 0.48)'],  // warm amber
      [0.36, 'rgba(250, 204, 21, 0.44)'],  // gold
      [0.54, 'rgba(52, 211, 153, 0.46)'],  // emerald
      [0.72, 'rgba(56, 189, 248, 0.52)'],  // cyan
      [0.88, 'rgba(129, 140, 248, 0.52)'], // indigo
      [1.0, 'rgba(192, 132, 252, 0.50)']   // violet
    ];

    const renderFrame = (now) => {
      if (!splashEl || splashEl.classList.contains('is-hidden')) {
        splashRafId = null;
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      if (splashCanvas.width < Math.floor(w) || splashCanvas.height < Math.floor(h)) {
        resize();
      }

      const elapsed = (now - startTime) / 1000;
      let dissolveP = 0;
      if (splashDissolveStart !== null) {
        dissolveP = Math.min(1, Math.max(0, (now - splashDissolveStart) / dissolveDurationMs));
      }
      // Smooth ease-in-out cubic for the wave dissolve
      const easeP =
        dissolveP < 0.5
          ? 4 * dissolveP * dissolveP * dissolveP
          : 1 - Math.pow(-2 * dissolveP + 2, 3) / 2;

      ctx.clearRect(0, 0, w, h);

      // 1. Deep midnight-navy base matching the home screen (#071121)
      ctx.globalCompositeOperation = 'source-over';
      const baseGrad = ctx.createLinearGradient(0, 0, w, h);
      baseGrad.addColorStop(0, '#040a17');
      baseGrad.addColorStop(0.5, '#071226');
      baseGrad.addColorStop(1, '#040b18');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Layered undulating rainbow aurora ribbons flowing horizontally across deep navy
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const ribbonCount = 3;
      for (let r = 0; r < ribbonCount; r++) {
        const yBase = h * (0.28 + r * 0.22);
        const amp = h * (0.065 + r * 0.018);
        const speed = 1.65 + r * 0.35;
        const phase = elapsed * speed + r * 2.1;
        const thickness = h * (0.2 + r * 0.04);

        const grad = ctx.createLinearGradient(
          -w * 0.2 + Math.sin(elapsed * 0.9 + r) * w * 0.18,
          yBase - thickness,
          w * 1.2 + Math.cos(elapsed * 0.8 + r) * w * 0.15,
          yBase + thickness
        );
        rainbowStops.forEach(([pos, col]) => grad.addColorStop(pos, col));

        ctx.beginPath();
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * w;
          const nx = (i / steps) * Math.PI * 2.2;
          const y =
            yBase +
            Math.sin(nx + phase) * amp +
            Math.cos(nx * 0.55 - phase * 0.7) * (amp * 0.45);
          if (i === 0) ctx.moveTo(x, y - thickness * 0.5);
          else ctx.lineTo(x, y - thickness * 0.5);
        }
        for (let i = steps; i >= 0; i--) {
          const x = (i / steps) * w;
          const nx = (i / steps) * Math.PI * 2.2;
          const y =
            yBase +
            Math.sin(nx + phase) * amp +
            Math.cos(nx * 0.55 - phase * 0.7) * (amp * 0.45);
          ctx.lineTo(x, y + thickness * 0.5);
        }
        ctx.closePath();
        ctx.filter = 'blur(42px)';
        ctx.globalAlpha = (0.42 - r * 0.06) * (1 - easeP * 0.35);
        ctx.fillStyle = grad;
        ctx.fill();
      }
      ctx.restore();

      // 3. During dissolve: waving rainbow frontier sweeps left-to-right, erasing the splash into the live main page
      if (dissolveP > 0) {
        const waveFrontX = -w * 0.22 + easeP * (w * 1.52);
        const feather = w * 0.36;
        const waveAmp = Math.min(72, w * 0.06);

        // Erase dissolved region (left of the waving frontier) smoothly with soft feathered edge
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        const eraseGrad = ctx.createLinearGradient(
          waveFrontX - feather,
          0,
          waveFrontX + feather * 0.45,
          0
        );
        eraseGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
        eraseGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.85)');
        eraseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(-w * 0.3, -20);
        const vSteps = 26;
        for (let i = 0; i <= vSteps; i++) {
          const y = (i / vSteps) * (h + 40) - 20;
          const ny = (i / vSteps) * Math.PI * 2.6;
          const x =
            waveFrontX +
            Math.sin(ny + elapsed * 3.8) * waveAmp +
            Math.cos(ny * 0.6 - elapsed * 2.4) * (waveAmp * 0.4);
          ctx.lineTo(x + feather * 0.45, y);
        }
        ctx.lineTo(-w * 0.3, h + 20);
        ctx.closePath();
        ctx.fillStyle = eraseGrad;
        ctx.fill();

        // Final global dissolve fade so zero residual tint remains at the end
        if (easeP > 0.65) {
          const tailAlpha = (easeP - 0.65) / 0.35;
          ctx.fillStyle = `rgba(0, 0, 0, ${tailAlpha})`;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();

        // Luminous glowing rainbow wave crest shimmering along the dissolving frontier
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const crestFade = Math.sin(Math.min(1, easeP) * Math.PI);
        const crestGrad = ctx.createLinearGradient(0, 0, 0, h);
        crestGrad.addColorStop(0.0, 'rgba(244, 63, 94, 0.72)');
        crestGrad.addColorStop(0.2, 'rgba(251, 146, 60, 0.72)');
        crestGrad.addColorStop(0.4, 'rgba(250, 204, 21, 0.68)');
        crestGrad.addColorStop(0.6, 'rgba(52, 211, 153, 0.72)');
        crestGrad.addColorStop(0.8, 'rgba(56, 189, 248, 0.76)');
        crestGrad.addColorStop(1.0, 'rgba(167, 139, 250, 0.76)');

        ctx.beginPath();
        for (let i = 0; i <= vSteps; i++) {
          const y = (i / vSteps) * (h + 40) - 20;
          const ny = (i / vSteps) * Math.PI * 2.6;
          const x =
            waveFrontX +
            Math.sin(ny + elapsed * 3.8) * waveAmp +
            Math.cos(ny * 0.6 - elapsed * 2.4) * (waveAmp * 0.4);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = crestGrad;
        ctx.lineWidth = Math.max(42, w * 0.055);
        ctx.lineCap = 'round';
        ctx.filter = 'blur(26px)';
        ctx.globalAlpha = 0.65 * crestFade;
        ctx.stroke();
        ctx.restore();
      }

      if (!canvasReadyAdded) {
        canvasReadyAdded = true;
        splashEl.classList.add('is-canvas-ready');
      }

      if (dissolveP < 1) {
        splashRafId = window.requestAnimationFrame(renderFrame);
      } else {
        ctx.clearRect(0, 0, w, h);
        splashRafId = null;
      }
    };

    renderFrame(startTime);
  }

  function dismissSplash() {
    if (!splashEl || splashEl.classList.contains('is-leaving') || splashEl.classList.contains('is-hidden')) {
      return;
    }
    // Clear scheduled auto-dismiss timer, keep canvas RAF running for the wave dissolve
    splashTimers.forEach((id) => window.clearTimeout(id));
    splashTimers = [];

    splashDissolveStart = performance.now();
    splashEl.classList.add('is-leaving');
    document.body.classList.remove('splash-active');
    document.body.classList.add('is-ready');

    const hideDelay = prefersReducedMotion ? 360 : 1750;
    splashTimers.push(
      window.setTimeout(() => {
        if (splashRafId !== null) {
          window.cancelAnimationFrame(splashRafId);
          splashRafId = null;
        }
        splashEl.classList.add('is-hidden');
      }, hideDelay)
    );
  }

  function runSplash() {
    if (!splashEl) {
      document.body.classList.remove('splash-active');
      document.body.classList.add('is-ready');
      return;
    }

    clearSplashTimers();
    splashDissolveStart = null;
    const isReplay = splashEl.classList.contains('is-playing');
    splashEl.classList.remove('is-leaving', 'is-hidden', 'is-canvas-ready');
    document.body.classList.add('splash-active');

    // Start (or cleanly restart on replay) SVG animations in sync with the canvas
    if (isReplay) {
      splashEl.classList.remove('is-playing');
      void splashEl.offsetWidth;
    }

    const dissolveDuration = 1650;
    startSplashCanvas(dissolveDuration);
    splashEl.classList.add('is-playing');

    // Hold ~1.55s while BCJJ draws over deep navy & rainbow waves, then sweep-dissolve into main portal
    const displayDuration = prefersReducedMotion ? 400 : 1550;
    splashTimers.push(window.setTimeout(dismissSplash, displayDuration));
  }

  function initSplash() {
    if (!splashEl) return;

    splashEl.addEventListener('click', dismissSplash);
    window.addEventListener('keydown', (e) => {
      if ((e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') && !splashEl.classList.contains('is-hidden')) {
        e.preventDefault();
        dismissSplash();
      }
    });

    if (replaySplashBtn) {
      replaySplashBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        runSplash();
      });
    }

    runSplash();
  }

  /* ---------- Render Application Expander Sections ---------- */
  function createArrowIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>'
    );
  }

  function createChevronIcon() {
    return (
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M6 9l6 6 6-6"/></svg>'
    );
  }

  function createAppCard(app, idx, isAllSection) {
    const card = document.createElement('a');
    card.className = 'app-card' + (app.featured && isAllSection ? ' app-card--featured' : '');
    card.href = app.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.style.setProperty('--delay', `${idx * 55}ms`);
    card.setAttribute('aria-label', `${app.title} — ${app.subtitle} (opens in new tab)`);

    const tagsMarkup = app.tags.map((t) => `<span class="tag">${t}</span>`).join('');
    const underConstructionMarkup = app.underConstruction
      ? `<div class="card-construction-sign" aria-label="Under Construction">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <span>Under Construction</span>
        </div>`
      : '';

    card.innerHTML = `
      <div class="card-media ${app.mediaClass}">
        <img src="${app.icon}" alt="${app.iconAlt}" loading="${idx < 3 ? 'eager' : 'lazy'}" decoding="async">
        ${underConstructionMarkup}
      </div>
      <div class="card-body">
        <div class="card-top">
          <div class="card-titles">
            <h2 class="card-title">${app.title}</h2>
            <p class="card-subtitle">${app.subtitle}</p>
          </div>
          <span class="card-arrow" aria-hidden="true">${createArrowIcon()}</span>
        </div>
        <p class="card-desc">${app.description}</p>
        <div class="card-footer">
          <div class="card-tags">${tagsMarkup}</div>
          <span class="card-host">${app.hostLabel}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      trackBcjjEvent('bcjj_app_click', {
        app_id: app.id,
        app_title: app.title,
        app_category: app.category,
        destination_url: app.url
      });
      if (window.BCJJFirebase && typeof window.BCJJFirebase.recordAppClick === 'function') {
        window.BCJJFirebase.recordAppClick(app.id);
      }
    });

    // Interactive pointer spotlight glow
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });

    return card;
  }

  function setPanelOpen(panel, trigger, content, isOpen) {
    panel.classList.toggle('is-open', isOpen);
    trigger.setAttribute('aria-expanded', String(isOpen));
    content.setAttribute('aria-hidden', String(!isOpen));
    content.inert = !isOpen;
  }

  function renderSections() {
    if (!appSections) return;
    appSections.innerHTML = '';

    const fragment = document.createDocumentFragment();

    SECTIONS.forEach((section) => {
      const items =
        section.id === 'all'
          ? APPLICATIONS
          : APPLICATIONS.filter((app) => app.category === section.id);

      const panel = document.createElement('section');
      panel.className = 'expander-panel';
      panel.dataset.section = section.id;

      const triggerId = `section-trigger-${section.id}`;
      const contentId = `section-panel-${section.id}`;

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = triggerId;
      trigger.className = 'expander-trigger';
      trigger.setAttribute('aria-controls', contentId);
      trigger.innerHTML = `
        <span class="expander-title-group">
          <span class="expander-accent-dot" aria-hidden="true"></span>
          <span class="expander-title">${section.label}</span>
        </span>
        <span class="expander-chevron" aria-hidden="true">${createChevronIcon()}</span>
      `;

      const content = document.createElement('div');
      content.id = contentId;
      content.className = 'expander-content';
      content.setAttribute('role', 'region');
      content.setAttribute('aria-labelledby', triggerId);

      const inner = document.createElement('div');
      inner.className = 'expander-inner';

      const grid = document.createElement('div');
      grid.className = 'app-grid' + (section.id !== 'all' ? ' is-filtered' : '');

      items.forEach((app, idx) => {
        grid.appendChild(createAppCard(app, idx, section.id === 'all'));
      });

      inner.appendChild(grid);
      content.appendChild(inner);
      panel.appendChild(trigger);
      panel.appendChild(content);

      setPanelOpen(panel, trigger, content, section.defaultOpen);

      trigger.addEventListener('click', () => {
        const nextOpen = !panel.classList.contains('is-open');
        setPanelOpen(panel, trigger, content, nextOpen);
        if (nextOpen) {
          trackBcjjEvent('bcjj_filter_select', { category: section.id });
          if (window.BCJJFirebase && typeof window.BCJJFirebase.recordFilterClick === 'function') {
            window.BCJJFirebase.recordFilterClick(section.id);
          }
        }
      });

      fragment.appendChild(panel);
    });

    appSections.appendChild(fragment);
  }

  /* ---------- Subtle Parallax on Monumental Stencil Watermark ---------- */
  function initWatermarkParallax() {
    if (!watermarkInner || prefersReducedMotion) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        const shift = Math.min(y * 0.08, 90);
        watermarkInner.style.transform = `rotate(-7deg) translate3d(0, ${-shift}px, 0)`;
        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- BCJJ.com Contact Form ---------- */
  function initContactForm() {
    const form = document.getElementById('bcjj-contact-form');
    if (!form) return;

    const emailInput = document.getElementById('bcjj-contact-email');
    const subjectInput = document.getElementById('bcjj-contact-subject');
    const commentsInput = document.getElementById('bcjj-contact-comments');
    const prefixedSubjectInput = document.getElementById('bcjj-contact-prefixed-subject');
    const submitBtn = document.getElementById('bcjj-contact-submit');
    const statusEl = document.getElementById('bcjj-contact-status');
    const honeypotInput = form.querySelector('input[name="_gotcha"]');

    const setStatus = (message, kind) => {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.classList.remove('is-success', 'is-error');
      if (kind === 'success') statusEl.classList.add('is-success');
      if (kind === 'error') statusEl.classList.add('is-error');
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      // Silently ignore bot submissions caught by honeypot
      if (honeypotInput && honeypotInput.value.trim() !== '') {
        form.reset();
        setStatus('Thank you for reaching out to BCJJ.com.', 'success');
        return;
      }

      const email = emailInput ? emailInput.value.trim() : '';
      const subject = subjectInput ? subjectInput.value.trim() : '';
      const comments = commentsInput ? commentsInput.value.trim() : '';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setStatus('Please enter a valid email address.', 'error');
        if (emailInput) emailInput.focus();
        return;
      }

      if (!subject) {
        setStatus('Please enter a subject for your message.', 'error');
        if (subjectInput) subjectInput.focus();
        return;
      }

      if (!comments) {
        setStatus('Please enter your comments before sending.', 'error');
        if (commentsInput) commentsInput.focus();
        return;
      }

      const tracedSubject = `[${BCJJ_CONFIG.appName}] ${subject}`;
      if (prefixedSubjectInput) {
        prefixedSubjectInput.value = tracedSubject;
      }

      if (!window.BCJJFirebase || typeof window.BCJJFirebase.submitContactMessage !== 'function') {
        setStatus('Connecting to BCJJ.com messaging service — please try again in a second.', 'error');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      setStatus('Sending your message to BCJJ.com…', '');

      try {
        await window.BCJJFirebase.submitContactMessage({
          email,
          subject,
          tracedSubject,
          comments,
          pageUrl: window.location.href
        });

        form.reset();
        setStatus('Message sent! Thank you for contacting BCJJ.com.', 'success');
        trackBcjjEvent('bcjj_contact_submit', { method: 'firestore', status: 'success' });
      } catch (_err) {
        setStatus('Could not send your message right now. Please try again in a moment.', 'error');
        trackBcjjEvent('bcjj_contact_submit', { method: 'firestore', status: 'error' });
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  /* ---------- PWA Service Worker & Install Prompt ---------- */
  function initPWA() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    if (!installAppBtn) return;

    let deferredPrompt = null;

    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installAppBtn.hidden = false;
    });

    installAppBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } finally {
        deferredPrompt = null;
        installAppBtn.hidden = true;
      }
    });

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      installAppBtn.hidden = true;
    });
  }

  /* ---------- Record Live Portal Page View ---------- */
  function initPageViewTracking() {
    const record = () => {
      if (window.BCJJFirebase && typeof window.BCJJFirebase.recordPageView === 'function') {
        window.BCJJFirebase.recordPageView();
      }
    };
    if (window.BCJJFirebase) {
      record();
    } else {
      window.addEventListener('bcjj-firebase-ready', record, { once: true });
    }
  }

  /* ---------- Boot ---------- */
  initTheme();
  renderSections();
  initWatermarkParallax();
  initSplash();
  initContactForm();
  initPageViewTracking();
  initPWA();
})();
