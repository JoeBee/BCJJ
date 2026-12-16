/* ==========================================================================
   BCJJ.com /stats — Live Dashboard Controller
   Reads anonymous aggregate telemetry from Firebase Firestore (`bcjj-portal`)
   ========================================================================== */

(function () {
  'use strict';

  const APPS = [
    { id: 'joe-beyer-resume', title: "Joe Beyer's Resume", icon: '../assets/icons/joe-beyer-resume.png', contain: false },
    { id: 'hi-marine-invoicing', title: 'Hi Marine Invoicing', icon: '../assets/icons/hi-marine-invoicing.png', contain: false },
    { id: 'jason-pratt-music', title: 'Jason Pratt Music', icon: '../assets/icons/jason-pratt-music.png', contain: false },
    { id: 'starry-fables', title: 'Starry Fables', icon: '../assets/icons/starry-fables.png', contain: false },
    { id: 'spirit-animal-detector', title: 'Spirit Animal Detector', icon: '../assets/icons/spirit-animal-detector.png', contain: false },
    { id: 'history-daily', title: 'History Daily', icon: '../assets/icons/history-daily.png', contain: true },
    { id: 'citizenship-daily', title: 'Citizenship Daily', icon: '../assets/icons/citizenship-daily.png', contain: true },
    { id: 'joes-races', title: "Joe's Races", icon: '../assets/icons/joes-races.png', contain: true }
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
  const leaderboardEl = document.getElementById('appLeaderboard');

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

  function renderDailyChart(dailyRows) {
    if (!dailyChartEl) return;
    if (!dailyRows || dailyRows.length === 0) {
      dailyChartEl.innerHTML =
        '<p class="empty-note">No daily activity recorded yet. Visit the BCJJ.com portal or click an app card to see live data appear immediately.</p>';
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

  function renderLeaderboard(appClicksMap) {
    if (!leaderboardEl) return;
    const clicks = appClicksMap || {};

    const ranked = APPS.map((app) => ({
      ...app,
      count: Number(clicks[app.id] || 0)
    })).sort((a, b) => b.count - a.count);

    const maxCount = Math.max(1, ranked[0] ? ranked[0].count : 1);

    if (ranked[0] && ranked[0].count > 0) {
      kpiTopAppEl.textContent = ranked[0].title;
      kpiTopAppHintEl.textContent = `${formatNumber(ranked[0].count)} portal launch${ranked[0].count === 1 ? '' : 'es'}`;
    } else {
      kpiTopAppEl.textContent = '—';
      kpiTopAppHintEl.textContent = 'Waiting for first app click';
    }

    leaderboardEl.innerHTML = ranked
      .map((app) => {
        const widthPct = app.count > 0 ? Math.max(6, Math.round((app.count / maxCount) * 100)) : 0;
        return `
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
        `;
      })
      .join('');
  }

  async function loadStats() {
    if (!window.BCJJFirebase || typeof window.BCJJFirebase.fetchStats !== 'function') {
      return;
    }

    if (statusTextEl) statusTextEl.textContent = 'Syncing with Firebase…';

    try {
      const { summary, daily } = await window.BCJJFirebase.fetchStats();
      kpiViewsEl.textContent = formatNumber(summary.total_views);
      kpiClicksEl.textContent = formatNumber(summary.total_app_clicks);
      kpiContactsEl.textContent = formatNumber(summary.total_contacts);

      renderDailyChart(daily);
      renderLeaderboard(summary.app_clicks);

      const nowStr = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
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

    if (window.BCJJFirebase) {
      loadStats();
    } else {
      window.addEventListener('bcjj-firebase-ready', loadStats, { once: true });
    }
  }

  init();
})();
