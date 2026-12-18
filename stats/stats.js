/* ==========================================================================
   BCJJ.com /stats — Live Dashboard Controller
   Reads anonymous aggregate telemetry from Firebase Firestore (`bcjj-portal`).
   Private GA4 & Firebase Console cards are rendered ONLY after verified owner
   Google Sign-In (joebeyer3@gmail.com).
   ========================================================================== */

(function () {
  'use strict';

  const PORTAL_ENTRY = {
    id: 'bcjj-portal',
    title: 'BCJJ.com',
    icon: '../assets/icon-192.png',
    contain: false
  };

  const APPS = [
    { id: 'joe-beyer-resume', title: "Joe Beyer's Resume", icon: '../assets/icons/joe-beyer-resume.jpg?v=3', contain: false },
    { id: 'hi-marine-invoicing', title: 'Hi Marine Invoicing', icon: '../assets/icons/hi-marine-invoicing.png', contain: false },
    { id: 'jason-pratt-music', title: 'Jason Pratt Music', icon: '../assets/icons/jason-pratt-music.png', contain: false },
    { id: 'starry-fables', title: 'Starry Fables', icon: '../assets/icons/starry-fables.png', contain: false },
    { id: 'spirit-animal-detector', title: 'Spirit Animal Detector', icon: '../assets/icons/spirit-animal-detector.png', contain: false },
    { id: 'history-daily', title: 'History Daily', icon: '../assets/icons/history-daily.png', contain: true },
    { id: 'citizenship-daily', title: 'Citizenship Daily', icon: '../assets/icons/citizenship-daily.png', contain: true },
    { id: 'joes-races', title: "Joe's Races", icon: '../assets/icons/joes-races.png', contain: true },
    { id: 'market-metric', title: 'Market Metric', icon: '../assets/icons/market-metric.svg', contain: false }
  ];

  const OWNER_CONSOLES = [
    {
      badge: 'GA4 LIVE',
      title: 'Realtime Visitors',
      desc: 'See live users on BCJJ.com right now, active locations, devices, and real-time click events.',
      cta: 'Open GA4 Realtime ↗',
      url: 'https://analytics.google.com/analytics/web/#/a421155390p570524256/realtime/overview'
    },
    {
      badge: 'GA4 REPORTS',
      title: 'Full Traffic & Events',
      desc: 'Explore acquisition sources, countries, demographics, and custom <code>bcjj_*</code> event breakdowns (<code>G-MTY1YGSY4Y</code>).',
      cta: 'Open GA4 Reports ↗',
      url: 'https://analytics.google.com/analytics/web/#/a421155390p570524256/reports/reportinghub'
    },
    {
      badge: 'FIRESTORE',
      title: 'Contact Form Inbox',
      desc: 'Read private messages submitted via the BCJJ.com Contact form (<code>bcjj_contact_messages</code>).',
      cta: 'Open Contact Messages ↗',
      url: 'https://console.firebase.google.com/project/bcjj-portal/firestore/databases/-default-/data/~2Fbcjj_contact_messages'
    },
    {
      badge: 'FIREBASE',
      title: 'BCJJ Firebase Console',
      desc: 'Manage project <code>bcjj-portal</code>, Firestore security rules, Cloud Functions, and billing.',
      cta: 'Open Firebase Console ↗',
      url: 'https://console.firebase.google.com/project/bcjj-portal/overview'
    }
  ];

  const themeToggleBtn = document.getElementById('themeToggle');
  const refreshBtn = document.getElementById('refreshStatsBtn');
  const statusTextEl = document.getElementById('statsStatusText');
  const kpiViewsEl = document.getElementById('kpiViews');
  const kpiClicksEl = document.getElementById('kpiClicks');
  const kpiContactsEl = document.getElementById('kpiContacts');
  const kpiTopAppEl = document.getElementById('kpiTopApp');
  const kpiTopAppHintEl = document.getElementById('kpiTopAppHint');
  const dailyChartEl = document.getElementById('dailyChart');
  const dailyChartTitleEl = document.getElementById('dailyChartTitle');
  const dailyChartSubEl = document.getElementById('dailyChartSub');
  const dailyChartLegendEl = document.getElementById('dailyChartLegend');
  const clearAppFilterBtn = document.getElementById('clearAppFilterBtn');
  const leaderboardEl = document.getElementById('appLeaderboard');

  const ownerSectionEl = document.getElementById('ownerConsolesSection');
  const ownerGridEl = document.getElementById('ownerConsoleGrid');
  const ownerEmailLabelEl = document.getElementById('ownerEmailLabel');
  const ownerSignInBtn = document.getElementById('ownerSignInBtn');
  const ownerSignOutBtn = document.getElementById('ownerSignOutBtn');
  const ownerAuthNoticeEl = document.getElementById('ownerAuthNotice');

  let cachedSummary = {};
  let cachedDaily = [];
  let selectedAppId = null;

  function initTheme() {
    const saved = localStorage.getItem('bcjj-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
    if (!themeToggleBtn) return;
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'dark';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('bcjj-theme', next);
    });
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString();
  }

  function formatShortDate(isoDay) {
    if (!isoDay || isoDay.length < 10) return isoDay || '';
    const [, m, d] = isoDay.split('-');
    return `${Number(m)}/${Number(d)}`;
  }

  function formatMonthDay(isoDay) {
    if (!isoDay || isoDay.length < 10) return isoDay || '';
    const [y, m, d] = isoDay.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }

  function getAppDailyHistory(appId, dailyRows) {
    const history = [];
    (dailyRows || []).forEach((row) => {
      const count =
        appId === PORTAL_ENTRY.id
          ? Number(row.views || 0)
          : Number((row.by_app && row.by_app[appId]) || 0);
      if (count > 0) {
        history.push({ date: row.date, count });
      }
    });
    return history.reverse(); // most recent day first
  }

  function renderOwnerConsoles(isOwner, email) {
    if (!ownerSectionEl || !ownerGridEl) return;

    if (!isOwner) {
      ownerSectionEl.hidden = true;
      ownerGridEl.innerHTML = '';
      if (ownerEmailLabelEl) ownerEmailLabelEl.textContent = '';
      if (ownerSignInBtn) ownerSignInBtn.hidden = false;
      return;
    }

    ownerGridEl.innerHTML = OWNER_CONSOLES.map(
      (item) => `
        <a
          class="console-card"
          href="${item.url}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="console-badge">${item.badge}</span>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <span class="console-cta">${item.cta}</span>
        </a>
      `
    ).join('');

    if (ownerEmailLabelEl) ownerEmailLabelEl.textContent = email || '';
    ownerSectionEl.hidden = false;
    if (ownerSignInBtn) ownerSignInBtn.hidden = true;
    if (ownerAuthNoticeEl) ownerAuthNoticeEl.textContent = '';
  }

  function initOwnerAuth() {
    if (!window.BCJJFirebase || typeof window.BCJJFirebase.onOwnerAuthChanged !== 'function') {
      return;
    }

    window.BCJJFirebase.onOwnerAuthChanged(({ isOwner, email, denied }) => {
      renderOwnerConsoles(isOwner, email);
      if (denied && ownerAuthNoticeEl) {
        ownerAuthNoticeEl.textContent = 'Owner tools are restricted to the site owner account.';
      }
    });

    if (ownerSignInBtn) {
      ownerSignInBtn.addEventListener('click', async () => {
        if (ownerAuthNoticeEl) ownerAuthNoticeEl.textContent = '';
        try {
          await window.BCJJFirebase.signInOwner();
        } catch (err) {
          if (!ownerAuthNoticeEl) return;
          if (err && err.message === 'NOT_OWNER') {
            ownerAuthNoticeEl.textContent = 'Owner tools are restricted to the site owner account.';
          } else if (err && err.code !== 'auth/popup-closed-by-user') {
            ownerAuthNoticeEl.textContent = 'Sign-in did not complete. Please try again.';
          }
        }
      });
    }

    if (ownerSignOutBtn) {
      ownerSignOutBtn.addEventListener('click', async () => {
        await window.BCJJFirebase.signOutOwner().catch(() => {});
        renderOwnerConsoles(false, null);
      });
    }
  }

  function renderDailyChart(dailyRows) {
    if (!dailyChartEl) return;

    const selectedApp =
      selectedAppId === PORTAL_ENTRY.id
        ? PORTAL_ENTRY
        : selectedAppId
          ? APPS.find((a) => a.id === selectedAppId)
          : null;
    const isPortalSelected = Boolean(selectedApp && selectedApp.id === PORTAL_ENTRY.id);

    if (dailyChartTitleEl) {
      dailyChartTitleEl.textContent = selectedApp
        ? `${selectedApp.title} — ${isPortalSelected ? 'Daily Views' : 'Daily Launches'}`
        : 'Daily Activity (Last 14 Days)';
    }
    if (dailyChartSubEl) {
      dailyChartSubEl.textContent = selectedApp
        ? isPortalSelected
          ? 'Days visitors opened BCJJ.com'
          : 'Days this application was launched from BCJJ.com'
        : 'Portal sessions vs. application launches';
    }
    if (clearAppFilterBtn) {
      clearAppFilterBtn.hidden = !selectedApp;
    }
    if (dailyChartLegendEl) {
      dailyChartLegendEl.innerHTML = selectedApp
        ? isPortalSelected
          ? '<span class="legend-item"><i class="swatch swatch--views"></i>Views</span>'
          : '<span class="legend-item"><i class="swatch swatch--clicks"></i>Launches</span>'
        : '<span class="legend-item"><i class="swatch swatch--views"></i>Views</span>' +
          '<span class="legend-item"><i class="swatch swatch--clicks"></i>App Clicks</span>';
    }

    if (!dailyRows || dailyRows.length === 0) {
      dailyChartEl.innerHTML =
        '<p class="empty-note">No daily activity recorded yet. Visit the BCJJ.com portal or click an app card to see live data appear immediately.</p>';
      return;
    }

    if (selectedApp) {
      const appDaily = dailyRows.map((row) => ({
        date: row.date,
        count: isPortalSelected
          ? Number(row.views || 0)
          : Number((row.by_app && row.by_app[selectedApp.id]) || 0)
      }));
      const totalTracked = appDaily.reduce((sum, r) => sum + r.count, 0);

      if (totalTracked === 0) {
        dailyChartEl.innerHTML =
          `<p class="empty-note">No per-day ${isPortalSelected ? 'views' : 'launch dates'} recorded yet for ${selectedApp.title}. Daily dates are tracked automatically on every new ${isPortalSelected ? 'visit' : 'launch'}.</p>`;
        return;
      }

      const maxVal = Math.max(1, ...appDaily.map((r) => r.count));
      const barClass = isPortalSelected ? 'bar--views' : 'bar--clicks';
      const unitLabel = isPortalSelected ? 'view' : 'launch';
      const unitPlural = isPortalSelected ? 'views' : 'launches';
      dailyChartEl.innerHTML = appDaily
        .map((row) => {
          const pct = row.count > 0 ? Math.max(8, Math.round((row.count / maxVal) * 100)) : 4;
          return `
            <div class="chart-col" title="${row.date}: ${row.count} ${row.count === 1 ? unitLabel : unitPlural}">
              <span class="chart-count">${row.count}</span>
              <div class="chart-bars">
                <div class="bar ${barClass}" style="height:${pct}%;opacity:${row.count > 0 ? 1 : 0.25}"></div>
              </div>
              <span class="chart-date">${formatShortDate(row.date)}</span>
            </div>
          `;
        })
        .join('');
      return;
    }

    const maxVal = Math.max(
      1,
      ...dailyRows.map((row) => Math.max(Number(row.views || 0), Number(row.app_clicks || 0)))
    );

    dailyChartEl.innerHTML = dailyRows
      .map((row) => {
        const views = Number(row.views || 0);
        const clicks = Number(row.app_clicks || 0);
        const vPct = Math.max(4, Math.round((views / maxVal) * 100));
        const cPct = Math.max(4, Math.round((clicks / maxVal) * 100));
        return `
          <div class="chart-col" title="${row.date}: ${views} views, ${clicks} app clicks">
            <span class="chart-count">${views}/${clicks}</span>
            <div class="chart-bars">
              <div class="bar bar--views" style="height:${vPct}%"></div>
              <div class="bar bar--clicks" style="height:${cPct}%"></div>
            </div>
            <span class="chart-date">${formatShortDate(row.date)}</span>
          </div>
        `;
      })
      .join('');
  }

  function renderLeaderboard(appClicksMap, dailyRows) {
    if (!leaderboardEl) return;
    const clicks = appClicksMap || {};

    const portalRow = {
      ...PORTAL_ENTRY,
      count: Number(cachedSummary.total_views || 0),
      days: getAppDailyHistory(PORTAL_ENTRY.id, dailyRows)
    };

    const ranked = APPS.map((app) => ({
      ...app,
      count: Number(clicks[app.id] || 0),
      days: getAppDailyHistory(app.id, dailyRows)
    })).sort((a, b) => b.count - a.count);

    const rows = [portalRow, ...ranked];
    const maxCount = Math.max(1, portalRow.count, ranked[0] ? ranked[0].count : 1);

    if (ranked[0] && ranked[0].count > 0) {
      kpiTopAppEl.textContent = ranked[0].title;
      kpiTopAppHintEl.textContent = `${formatNumber(ranked[0].count)} portal launch${ranked[0].count === 1 ? '' : 'es'}`;
    } else {
      kpiTopAppEl.textContent = '—';
      kpiTopAppHintEl.textContent = 'Waiting for first app click';
    }

    leaderboardEl.innerHTML = rows
      .map((app) => {
        const widthPct = app.count > 0 ? Math.max(6, Math.round((app.count / maxCount) * 100)) : 0;
        const isSelected = selectedAppId === app.id;
        let daysMarkup = '';

        if (app.days.length > 0) {
          const shown = isSelected ? app.days : app.days.slice(0, 3);
          const chips = shown
            .map(
              (entry) =>
                `<span class="lb-day-chip">${formatMonthDay(entry.date)} <strong>${entry.count}</strong></span>`
            )
            .join('');
          const moreCount = !isSelected && app.days.length > 3 ? app.days.length - 3 : 0;
          const moreChip = moreCount > 0 ? `<span class="lb-day-chip">+${moreCount} more</span>` : '';
          daysMarkup = `<div class="lb-days">${chips}${moreChip}</div>`;
        } else if (isSelected) {
          daysMarkup =
            app.count > 0
              ? '<div class="lb-days"><span class="lb-day-empty">Recorded before per-day tracking was enabled; new clicks will show dates here.</span></div>'
              : '<div class="lb-days"><span class="lb-day-empty">No launches recorded yet.</span></div>';
        }

        return `
          <div class="lb-item${isSelected ? ' is-selected' : ''}" data-app-id="${app.id}" role="button" tabindex="0" aria-pressed="${isSelected}">
            <div class="lb-row">
              <img class="lb-icon${app.contain ? ' lb-icon--contain' : ''}" src="${app.icon}" alt="" loading="eager">
              <div class="lb-main">
                <span class="lb-name">${app.title}</span>
                <div class="lb-track">
                  <div class="lb-fill" style="width:${widthPct}%"></div>
                </div>
              </div>
              <span class="lb-val">${formatNumber(app.count)}</span>
            </div>
            ${daysMarkup}
          </div>
        `;
      })
      .join('');
  }

  function handleAppSelect(appId) {
    selectedAppId = selectedAppId === appId ? null : appId;
    renderDailyChart(cachedDaily);
    renderLeaderboard(cachedSummary.app_clicks, cachedDaily);
  }

  async function loadStats() {
    if (!window.BCJJFirebase || typeof window.BCJJFirebase.fetchStats !== 'function') {
      return;
    }

    if (statusTextEl) statusTextEl.textContent = 'Syncing with Firebase…';

    try {
      const { summary, daily } = await window.BCJJFirebase.fetchStats();
      cachedSummary = summary || {};
      cachedDaily = daily || [];

      kpiViewsEl.textContent = formatNumber(cachedSummary.total_views);
      kpiClicksEl.textContent = formatNumber(cachedSummary.total_app_clicks);
      kpiContactsEl.textContent = formatNumber(cachedSummary.total_contacts);

      renderDailyChart(cachedDaily);
      renderLeaderboard(cachedSummary.app_clicks, cachedDaily);

      const nowStr = new Date().toLocaleString([], {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
      if (statusTextEl) statusTextEl.textContent = `Live · synced ${nowStr}`;
    } catch (_err) {
      if (statusTextEl) statusTextEl.textContent = 'Could not load Firestore stats';
    }
  }

  function init() {
    initTheme();
    if (refreshBtn) {
      refreshBtn.addEventListener('click', loadStats);
    }
    if (clearAppFilterBtn) {
      clearAppFilterBtn.addEventListener('click', () => {
        selectedAppId = null;
        renderDailyChart(cachedDaily);
        renderLeaderboard(cachedSummary.app_clicks, cachedDaily);
      });
    }
    if (leaderboardEl) {
      leaderboardEl.addEventListener('click', (event) => {
        const item = event.target.closest('.lb-item');
        if (!item) return;
        handleAppSelect(item.getAttribute('data-app-id'));
      });
      leaderboardEl.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const item = event.target.closest('.lb-item');
        if (!item) return;
        event.preventDefault();
        handleAppSelect(item.getAttribute('data-app-id'));
      });
    }

    const onReady = () => {
      initOwnerAuth();
      loadStats();
    };

    if (window.BCJJFirebase) {
      onReady();
    } else {
      window.addEventListener('bcjj-firebase-ready', onReady, { once: true });
    }
  }

  init();
})();
