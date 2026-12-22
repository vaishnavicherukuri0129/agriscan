/**
 * Scan2Farm AI - Weather-Based Alerts View
 * Demo scenarios + optional live Open-Meteo API sync
 */
window.Scan2Farm = window.Scan2Farm || {};
window.Scan2Farm.views = window.Scan2Farm.views || {};

window.Scan2Farm.views.weather = {
  render: function () {
    const ic = window.Scan2Farm.icon;
    const s = window.Scan2Farm.state;
    const p = s.profile;
    const w = window.Scan2Farm.weatherService.getData(p, s.weatherScenario, s.liveWeather);

    const scenarios = [
      { id: 'normal', label: 'Normal (Demo)' },
      { id: 'heavy_rain', label: 'Heavy Rainfall' },
      { id: 'heatwave', label: 'High Temperature' },
      { id: 'low_rain', label: 'Low Rainfall' }
    ];

    return '' +
      '<div class="section-header">' +
      '  <div>' +
      '    <div class="eyebrow">' + ic('cloudRain', 13) + ' Weather &amp; Field Advisories</div>' +
      '    <h2 class="page-title">Weather-Based Alerts</h2>' +
      '    <p class="page-subtitle">Actionable alerts tailored to your soil and weather conditions in ' + w.district + '.</p>' +
      '  </div>' +
      '  <div class="flex-row">' +
      '    <button class="btn btn-primary btn-sm" id="btn-fetch-live-weather">' + ic('globe', 15) + ' Fetch Live Weather (Open-Meteo)</button>' +
      '    <button class="btn btn-accent btn-sm" id="btn-speak-weather-te">' + ic('volume', 15) + ' Read Alerts in Telugu</button>' +
      '  </div>' +
      '</div>' +

      '<div class="weather-hero">' +
      '  <div>' +
      '    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">' +
      '      <span class="badge ' + (w.source === 'live' ? 'badge-live' : 'badge-demo') + '">' + w.sourceLabel + '</span>' +
      '      <span style="font-size:0.86rem;color:#dcfce7">' + ic('mapPin', 14) + ' ' + w.district + ' • ' + w.region + '</span>' +
      '    </div>' +
      '    <div class="weather-temp">' + w.temp + '°C</div>' +
      '    <div style="font-size:1.05rem;font-weight:600;margin-top:6px">' + w.condition + '</div>' +
      '    <div style="font-size:0.88rem;color:#dcfce7">' + w.conditionTe + '</div>' +
      '  </div>' +
      '  <div class="grid-3" style="gap:12px;min-width:290px">' +
      '    <div style="background:rgba(255,255,255,0.14);border-radius:14px;padding:14px;text-align:center">' +
      '      ' + ic('cloudRain', 22) + '<div style="font-size:1.28rem;font-weight:800;margin-top:4px">' + w.rainfallMm + ' mm</div><div style="font-size:0.74rem;opacity:0.85">Rainfall</div>' +
      '    </div>' +
      '    <div style="background:rgba(255,255,255,0.14);border-radius:14px;padding:14px;text-align:center">' +
      '      ' + ic('droplet', 22) + '<div style="font-size:1.28rem;font-weight:800;margin-top:4px">' + w.humidity + '%</div><div style="font-size:0.74rem;opacity:0.85">Humidity</div>' +
      '    </div>' +
      '    <div style="background:rgba(255,255,255,0.14);border-radius:14px;padding:14px;text-align:center">' +
      '      ' + ic('wind', 22) + '<div style="font-size:1.28rem;font-weight:800;margin-top:4px">' + w.windKmh + ' km/h</div><div style="font-size:0.74rem;opacity:0.85">Wind</div>' +
      '    </div>' +
      '  </div>' +
      '</div>' +

      '<div class="card mb-18">' +
      '  <div class="space-between">' +
      '    <div>' +
      '      <strong style="color:var(--primary-ink)">Simulate Weather Scenarios (Hackathon Demo)</strong>' +
      '      <div class="text-xs text-muted">Switch scenarios to preview how Scan2Farm AI adapts alerts and Telugu voice guidance.</div>' +
      '    </div>' +
      '    <div class="filter-tabs" style="margin:0">' +
      scenarios.map(function (sc) {
        return '<button class="tab-btn ' + (s.weatherScenario === sc.id ? 'active' : '') + '" data-w-scenario="' + sc.id + '">' + sc.label + '</button>';
      }).join('') +
      '    </div>' +
      '  </div>' +
      '</div>' +

      '<h3 class="card-title mb-12">' + ic('alert', 19) + ' Active Weather-Based Farming Alerts</h3>' +
      w.alerts.map(function (a) {
        return '<div class="alert-card ' + a.severity + '">' +
          '  <div class="alert-icon">' + ic(a.icon, 21) + '</div>' +
          '  <div style="flex:1">' +
          '    <strong style="font-size:1rem;color:var(--text)">' + a.title + '</strong>' +
          '    <div style="font-size:0.83rem;font-weight:700;color:var(--earth);margin-top:2px">' + a.titleTe + '</div>' +
          '    <p class="text-sm" style="margin:6px 0 4px">' + a.message + '</p>' +
          '    <p class="text-sm text-muted" style="margin:0">' + a.messageTe + '</p>' +
          '  </div>' +
          '  <button class="btn btn-soft btn-sm" style="align-self:center" data-speak-alert="' + encodeURIComponent(a.titleTe + '. ' + a.messageTe) + '">' + ic('volume', 15) + '</button>' +
          '</div>';
      }).join('') +

      '<div class="notice-banner notice-blue mt-18">' +
      '  ' + ic('info', 18) +
      '  <div><strong>Weather Source Transparency:</strong> By default, sample demonstration weather profiles are displayed so the prototype works completely offline. Clicking <em>Fetch Live Weather (Open-Meteo)</em> calls the free keyless Open-Meteo endpoint for ' + w.district + ' when internet is available.</div>' +
      '</div>';
  },

  bind: function () {
    document.querySelectorAll('[data-w-scenario]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Scan2Farm.state.weatherScenario = btn.dataset.wScenario;
        window.Scan2Farm.saveState();
        window.Scan2Farm.renderCurrentView();
      });
    });

    const liveBtn = document.getElementById('btn-fetch-live-weather');
    if (liveBtn) {
      liveBtn.addEventListener('click', async function () {
        liveBtn.disabled = true;
        liveBtn.innerHTML = window.Scan2Farm.icon('refresh', 15) + ' Fetching...';
        try {
          const live = await window.Scan2Farm.weatherService.fetchLive(window.Scan2Farm.state.profile);
          window.Scan2Farm.state.liveWeather = live;
          window.Scan2Farm.state.weatherScenario = 'live';
          window.Scan2Farm.state.profile.temperature = live.temp;
          window.Scan2Farm.saveState();
          window.Scan2Farm.toast('Fetched live weather for ' + live.district + ' (' + live.temp + '°C)!', 'success');
          window.Scan2Farm.renderCurrentView();
        } catch (err) {
          window.Scan2Farm.toast('Live weather unavailable offline — staying on Demonstration Weather Data.', 'warning');
          liveBtn.disabled = false;
          liveBtn.innerHTML = window.Scan2Farm.icon('globe', 15) + ' Fetch Live Weather (Open-Meteo)';
        }
      });
    }

    const speakAll = document.getElementById('btn-speak-weather-te');
    if (speakAll) {
      speakAll.addEventListener('click', function () {
        const w = window.Scan2Farm.weatherService.getData(
          window.Scan2Farm.state.profile,
          window.Scan2Farm.state.weatherScenario,
          window.Scan2Farm.state.liveWeather
        );
        const msg = w.district + ' ప్రాంతంలో ఉష్ణోగ్రత ' + w.temp + ' డిగ్రీలు. ' +
          w.alerts.map(function (a) { return a.titleTe + '. ' + a.messageTe; }).join(' ');
        window.Scan2Farm.speechService.speak(msg, 'te-IN', speakAll);
      });
    }

    document.querySelectorAll('[data-speak-alert]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.Scan2Farm.speechService.speak(decodeURIComponent(btn.dataset.speakAlert), 'te-IN', btn);
      });
    });
  }
};
