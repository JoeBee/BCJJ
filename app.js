/* ==========================================================================
   BCJJ.com — Portal Application Logic (Plain Vanilla JavaScript)
   ========================================================================== */

(function () {
  'use strict';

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
      icon: 'assets/icons/joe-beyer-resume.png',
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
      id: 'jason-pratt-music',
      title: 'Jason Pratt Music',
      subtitle: 'Official Musician Website',
      url: 'https://jasonprattmusic.com/',
      hostLabel: 'jasonprattmusic.com',
      icon: 'assets/icons/jason-pratt-music.png',
      iconAlt: 'Jason Pratt performing live on guitar',
      mediaClass: 'card-media--stage',
      category: 'creative',
      featured: false,
      description:
        'Official site for Boston & Westford musician Jason Pratt featuring upcoming shows, live YouTube performances, hosted MP3 audio samples, booking info, and offline PWA support.',
      tags: ['Vanilla JS', 'Audio & Video', 'PWA']
    },
    {
      id: 'spirit-animal-detector',
      title: 'Spirit Animal Detector',
      subtitle: "Interactive Kids' Photo & Drawing PWA",
      url: 'https://joebee.github.io/SpiritAnimalApp/',
      hostLabel: 'joebee.github.io/SpiritAnimalApp',
      icon: 'assets/icons/spirit-animal-detector.png',
      iconAlt: 'Spirit Animal Detector cat icon',
      mediaClass: 'card-media--spirit',
      category: 'creative',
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
    }
  ];

  const appGrid = document.getElementById('appGrid');
  const filterBar = document.getElementById('filterBar');
  const splashEl = document.getElementById('splash');
  const replaySplashBtn = document.getElementById('replaySplash');
  const themeToggleBtn = document.getElementById('themeToggle');
  const watermarkInner = document.getElementById('watermarkInner');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let splashTimers = [];
  let activeFilter = 'all';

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
    });
  }

  function updateMetaThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    meta.setAttribute('content', isLight ? '#f3f1ec' : '#0b0d11');
  }

  /* ---------- Fast, Stylish Splash Screen ---------- */
  function clearSplashTimers() {
    splashTimers.forEach((id) => window.clearTimeout(id));
    splashTimers = [];
  }

  function dismissSplash() {
    if (!splashEl || splashEl.classList.contains('is-leaving') || splashEl.classList.contains('is-hidden')) {
      return;
    }
    clearSplashTimers();
    splashEl.classList.add('is-leaving');
    document.body.classList.remove('splash-active');
    document.body.classList.add('is-ready');

    const hideDelay = prefersReducedMotion ? 260 : 580;
    splashTimers.push(
      window.setTimeout(() => {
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
    splashEl.classList.remove('is-leaving', 'is-hidden');
    document.body.classList.add('splash-active');

    // Restart CSS animations cleanly when replaying
    const animatedEls = splashEl.querySelectorAll('.splash-logo, .splash-sheen, .splash-bar-fill, .splash-kicker');
    animatedEls.forEach((el) => {
      el.style.animation = 'none';
      void el.offsetWidth; // trigger reflow
      el.style.animation = '';
    });

    // Quick, crisp hold (~0.98s) before stylish split-shutter reveal
    const displayDuration = prefersReducedMotion ? 320 : 980;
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

  /* ---------- Render Application Portal Grid ---------- */
  function createArrowIcon() {
    return (
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg>'
    );
  }

  function renderApps(filter) {
    const items =
      filter === 'all'
        ? APPLICATIONS
        : APPLICATIONS.filter((app) => app.category === filter);

    appGrid.classList.toggle('is-filtered', filter !== 'all');
    appGrid.innerHTML = '';

    const fragment = document.createDocumentFragment();

    items.forEach((app, idx) => {
      const card = document.createElement('a');
      card.className = 'app-card' + (app.featured && filter === 'all' ? ' app-card--featured' : '');
      card.href = app.url;
      card.target = '_blank';
      card.rel = 'noopener noreferrer';
      card.style.setProperty('--delay', `${idx * 55}ms`);
      card.setAttribute('aria-label', `${app.title} — ${app.subtitle} (opens in new tab)`);

      const numberBadge = String(APPLICATIONS.indexOf(app) + 1).padStart(2, '0');
      const tagsMarkup = app.tags.map((t) => `<span class="tag">${t}</span>`).join('');

      card.innerHTML = `
        <div class="card-media ${app.mediaClass}">
          <span class="card-index">${numberBadge}</span>
          <img src="${app.icon}" alt="${app.iconAlt}" loading="${idx < 3 ? 'eager' : 'lazy'}" decoding="async">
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

      // Interactive pointer spotlight glow
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });

      fragment.appendChild(card);
    });

    appGrid.appendChild(fragment);
  }

  /* ---------- Category Filter Pills ---------- */
  function initFilters() {
    if (!filterBar) return;

    filterBar.addEventListener('click', (event) => {
      const btn = event.target.closest('.filter-pill');
      if (!btn) return;

      const nextFilter = btn.getAttribute('data-filter') || 'all';
      if (nextFilter === activeFilter) return;

      activeFilter = nextFilter;
      filterBar.querySelectorAll('.filter-pill').forEach((pill) => {
        pill.classList.toggle('is-active', pill === btn);
      });

      renderApps(activeFilter);
    });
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

  /* ---------- Boot ---------- */
  initTheme();
  renderApps(activeFilter);
  initFilters();
  initWatermarkParallax();
  initSplash();
})();
