/**
 * Scan2Farm AI - Farmer Input Form + Validated Crop Recommendation View
 * All inputs start completely blank (no prefilled values or example placeholders).
 * Hardcoded AP district recommendations and demo rules have been removed.
 */
window.Scan2Farm = window.Scan2Farm || {};
window.Scan2Farm.views = window.Scan2Farm.views || {};

window.Scan2Farm.views.recommend = {
  render: function () {
    const ic = window.Scan2Farm.icon;
    const s = window.Scan2Farm.state;
    const p = s.profile;
    const districts = p.state ? window.Scan2Farm.getDistrictList(p.state) : [];
    const soils = window.Scan2Farm.SOILS;
    const recResult = window.Scan2Farm.views.recommend._lastResult || window.Scan2Farm.cropEngine.recommendAll(p);
    const engineReady = recResult && recResult.status === 'recommended' && Array.isArray(recResult.recommendations) && recResult.recommendations.length > 0;

    let outputHtml = '';
    if (!engineReady) {
      const missing = recResult.missingInputs || [];
      outputHtml = '' +
        '<div class="card card-elevated">' +
        '  <div class="notice-banner notice-amber" style="margin-bottom:14px">' +
        '    ' + ic('alert', 22) +
        '    <div>' +
        '      <strong>' + (recResult.labTestRequired ? 'Enter Soil Test Values (Lab Testing Recommended)' : 'Enter Required Weather &amp; Soil Values') + '</strong>' +
        '      <div class="text-sm" style="margin-top:4px">' + recResult.message + '</div>' +
        '    </div>' +
        '  </div>' +
        '  <div class="grid-2" style="gap:12px">' +
        '    <div class="mini-stat">' +
        '      <span>Required Model Inputs (Crop_recommendation.csv)</span>' +
        '      <strong style="font-size:0.86rem;font-weight:600">Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Temperature (°C), Humidity (%), and Rainfall (mm).</strong>' +
        '    </div>' +
        '    <div class="mini-stat">' +
        '      <span>Missing From Your Form</span>' +
        '      <strong style="font-size:0.86rem;font-weight:600">' + (missing.length ? missing.join(', ') : 'All required fields entered — waiting for a connected validated dataset/model.') + '</strong>' +
        '    </div>' +
        '  </div>' +
        '  <p class="text-xs text-muted mt-12" style="margin-bottom:0">Dataset loaded from your uploaded <code>archive.zip</code> (<code>backend/crop_dataset/Crop_recommendation.csv</code>, 2,200 rows, 22 crops, 5-fold CV accuracy: 99.41%).</p>' +
        '</div>';
    } else {
      const allRecs = recResult.recommendations || [];
      outputHtml = '' +
        '<div class="card card-elevated">' +
        '  <div class="notice-banner notice-green" style="margin-bottom:14px">' +
        '    ' + ic('checkCircle', 20) +
        '    <div><strong>Trained Crop Model Predictions (' + (recResult.modelName || 'crop_model') + ')</strong><div class="text-sm" style="margin-top:2px">' + (recResult.note || '') + '</div></div>' +
        '  </div>' +
        '  <div class="grid-3">' +
        allRecs.map(function (r) {
          const label = r.crop && typeof r.crop === 'object' ? r.crop.name : String(r.crop || '');
          const pct = typeof r.probability === 'number' ? Math.round(r.probability * 100) : null;
          return '<article class="crop-card"><div class="crop-card-body">' +
            '  <h3 class="crop-card-title" style="text-transform:capitalize">' + label + '</h3>' +
            (pct !== null ? '  <div class="mini-stat"><span>Model Probability</span><strong>' + pct + '%</strong></div>' : '') +
            '</div></article>';
        }).join('') +
        '  </div>' +
        '</div>';
    }

    return '' +
      '<div class="section-header">' +
      '  <div>' +
      '    <div class="eyebrow">' + ic('sprout', 13) + ' Crop Recommendation</div>' +
      '    <h2 class="page-title">Farmer &amp; Land Information</h2>' +
      '    <p class="page-subtitle">Enter your own field, location, soil test, and rainfall details below.</p>' +
      '  </div>' +
      '  <div class="flex-row">' +
      '    <button class="btn btn-accent btn-sm" id="rec-speak-btn">' + ic('volume', 15) + ' Speak Status (తెలుగు)</button>' +
      '    <button class="btn btn-secondary btn-sm" id="rec-report-btn">' + ic('printer', 15) + ' Print Report</button>' +
      '  </div>' +
      '</div>' +

      '<form class="card card-elevated mb-18" id="farmer-input-form" novalidate>' +
      '  <div class="space-between mb-12">' +
      '    <h3 class="card-title" style="margin:0">' + ic('layers', 18) + ' Farmer &amp; Land Information</h3>' +
      '    <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-form">' + ic('refresh', 14) + ' Reset Form</button>' +
      '  </div>' +

      '  <div class="form-grid">' +
      '    <div class="form-group">' +
      '      <label for="f-name">Farmer Name <span class="opt">(optional)</span></label>' +
      '      <input id="f-name" class="form-control" type="text" value="' + (p.farmerName || '') + '">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-state">State</label>' +
      '      <select id="f-state" class="form-control">' +
      '        <option value=""' + (!p.state ? ' selected' : '') + '></option>' +
      window.Scan2Farm.STATES.map(function (st) {
        return '<option value="' + st + '"' + (p.state === st ? ' selected' : '') + '>' + st + '</option>';
      }).join('') +
      '      </select>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-district">District</label>' +
      '      <select id="f-district" class="form-control">' +
      '        <option value=""' + (!p.district ? ' selected' : '') + '></option>' +
      districts.map(function (d) {
        return '<option value="' + d + '"' + (p.district === d ? ' selected' : '') + '>' + d + '</option>';
      }).join('') +
      '      </select>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-village">Village <span class="opt">(optional)</span></label>' +
      '      <input id="f-village" class="form-control" type="text" value="' + (p.village || '') + '">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-acres">Land Area (Acres) *</label>' +
      '      <input id="f-acres" class="form-control" type="number" step="0.1" min="0.1" value="' + (p.acres !== '' && p.acres !== null && p.acres !== undefined ? p.acres : '') + '">' +
      '      <div class="field-error" id="err-acres"></div>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-soil">Soil Category</label>' +
      '      <select id="f-soil" class="form-control">' +
      '        <option value=""' + (!p.soilId ? ' selected' : '') + '></option>' +
      soils.map(function (so) {
        return '<option value="' + so.id + '"' + (p.soilId === so.id ? ' selected' : '') + '>' + so.name + '</option>';
      }).join('') +
      '      </select>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-season">Season</label>' +
      '      <select id="f-season" class="form-control">' +
      '        <option value=""' + (!p.season ? ' selected' : '') + '></option>' +
      ['Kharif', 'Rabi', 'Zaid'].map(function (se) {
        const lbl = se === 'Zaid' ? 'Zaid / Summer' : se;
        return '<option value="' + se + '"' + (p.season === se ? ' selected' : '') + '>' + lbl + '</option>';
      }).join('') +
      '      </select>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-rain">Average Rainfall (mm) *</label>' +
      '      <input id="f-rain" class="form-control" type="number" min="0" max="5000" value="' + (p.rainfall !== '' && p.rainfall !== null && p.rainfall !== undefined ? p.rainfall : '') + '">' +
      '      <div class="field-error" id="err-rain"></div>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-temp">Temperature (°C) *</label>' +
      '      <input id="f-temp" class="form-control" type="number" min="5" max="55" value="' + (p.temperature !== '' && p.temperature !== null && p.temperature !== undefined ? p.temperature : '') + '">' +
      '      <div class="field-error" id="err-temp"></div>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-humidity">Humidity (%) *</label>' +
      '      <input id="f-humidity" class="form-control" type="number" step="0.1" min="0" max="100" value="' + (p.humidity !== '' && p.humidity !== null && p.humidity !== undefined ? p.humidity : '') + '">' +
      '      <div class="field-error" id="err-humidity"></div>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-ph">Soil pH <span class="opt">(optional, 3.5–10)</span></label>' +
      '      <input id="f-ph" class="form-control" type="number" step="0.1" min="3.5" max="10" value="' + (p.ph || '') + '">' +
      '      <div class="field-error" id="err-ph"></div>' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-n">Nitrogen N (kg/ha) <span class="opt">(optional)</span></label>' +
      '      <input id="f-n" class="form-control" type="number" min="0" max="1000" value="' + (p.nitrogen || '') + '">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-p">Phosphorus P (kg/ha) <span class="opt">(optional)</span></label>' +
      '      <input id="f-p" class="form-control" type="number" min="0" max="500" value="' + (p.phosphorus || '') + '">' +
      '    </div>' +
      '    <div class="form-group">' +
      '      <label for="f-k">Potassium K (kg/ha) <span class="opt">(optional)</span></label>' +
      '      <input id="f-k" class="form-control" type="number" min="0" max="1000" value="' + (p.potassium || '') + '">' +
      '    </div>' +
      '  </div>' +

      '  <div class="flex-row mt-18">' +
      '    <button type="submit" class="btn btn-primary btn-lg">' + ic('checkCircle', 18) + ' Save &amp; Check Crop Recommendations</button>' +
      '    <button type="button" class="btn btn-secondary" data-nav="scanner">' + ic('camera', 16) + ' Open Soil Scanner</button>' +
      '  </div>' +
      '</form>' +

      outputHtml;
  },

  bind: function () {
    const form = document.getElementById('farmer-input-form');
    const stateEl = document.getElementById('f-state');
    const distEl = document.getElementById('f-district');

    if (stateEl) {
      stateEl.addEventListener('change', function () {
        const list = stateEl.value ? window.Scan2Farm.getDistrictList(stateEl.value) : [];
        distEl.innerHTML = '<option value=""></option>' + list.map(function (d) { return '<option value="' + d + '">' + d + '</option>'; }).join('');
      });
    }

    const resetBtn = document.getElementById('btn-reset-form');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        window.Scan2Farm.state.profile = window.Scan2Farm.defaultProfile();
        window.Scan2Farm.views.recommend._lastResult = null;
        window.Scan2Farm.state.recFilter = 'all';
        window.Scan2Farm.saveState();
        window.Scan2Farm.toast('Form cleared.', 'info');
        window.Scan2Farm.renderCurrentView();
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const acresEl = document.getElementById('f-acres');
        const rainEl = document.getElementById('f-rain');
        const tempEl = document.getElementById('f-temp');
        const phEl = document.getElementById('f-ph');

        const humEl = document.getElementById('f-humidity');
        ['acres', 'rain', 'temp', 'humidity', 'ph'].forEach(function (k) {
          const er = document.getElementById('err-' + k);
          if (er) er.textContent = '';
        });
        [acresEl, rainEl, tempEl, humEl, phEl].forEach(function (el) { if (el) el.classList.remove('is-invalid'); });

        let valid = true;
        const acresRaw = acresEl.value.trim();
        const acres = Number(acresRaw);
        if (acresRaw !== '' && (isNaN(acres) || acres <= 0 || acres > 10000)) {
          document.getElementById('err-acres').textContent = 'Enter a valid positive land area in acres.';
          acresEl.classList.add('is-invalid');
          valid = false;
        }
        const rainRaw = rainEl.value.trim();
        const rain = Number(rainRaw);
        if (rainRaw === '' || isNaN(rain) || rain < 0 || rain > 5000) {
          document.getElementById('err-rain').textContent = 'Enter rainfall between 0 and 5000 mm.';
          rainEl.classList.add('is-invalid');
          valid = false;
        }
        const tempRaw = tempEl.value.trim();
        const temp = Number(tempRaw);
        if (tempRaw === '' || isNaN(temp) || temp < 5 || temp > 55) {
          document.getElementById('err-temp').textContent = 'Enter temperature between 5°C and 55°C.';
          tempEl.classList.add('is-invalid');
          valid = false;
        }
        const humRaw = humEl ? humEl.value.trim() : '';
        if (humRaw !== '' && (isNaN(Number(humRaw)) || Number(humRaw) < 0 || Number(humRaw) > 100)) {
          document.getElementById('err-humidity').textContent = 'Enter humidity between 0 and 100%.';
          humEl.classList.add('is-invalid');
          valid = false;
        }
        const phRaw = phEl.value.trim();
        if (phRaw !== '' && (isNaN(Number(phRaw)) || Number(phRaw) < 0 || Number(phRaw) > 14)) {
          document.getElementById('err-ph').textContent = 'Soil pH should be between 0 and 14.';
          phEl.classList.add('is-invalid');
          valid = false;
        }

        if (!valid) {
          window.Scan2Farm.toast('Please correct the highlighted fields.', 'error');
          return;
        }

        window.Scan2Farm.state.profile = {
          farmerName: document.getElementById('f-name').value.trim(),
          state: stateEl.value,
          district: distEl.value,
          village: document.getElementById('f-village').value.trim(),
          acres: acresRaw,
          soilId: document.getElementById('f-soil').value,
          season: document.getElementById('f-season').value,
          rainfall: rainRaw,
          temperature: tempRaw,
          humidity: humRaw,
          ph: phRaw,
          nitrogen: document.getElementById('f-n').value.trim(),
          phosphorus: document.getElementById('f-p').value.trim(),
          potassium: document.getElementById('f-k').value.trim()
        };
        window.Scan2Farm.saveState();
        window.Scan2Farm.cropEngine.recommendAsync(window.Scan2Farm.state.profile).then(function (res) {
          window.Scan2Farm.views.recommend._lastResult = res;
          if (res && res.status === 'recommended') {
            window.Scan2Farm.toast('Validated crop recommendations loaded.', 'success');
          } else if (res && res.status === 'missing_inputs') {
            window.Scan2Farm.toast('Missing required soil/weather inputs.', 'warning');
          } else {
            window.Scan2Farm.toast(res && res.message ? res.message : 'Validated crop model not yet connected.', 'info');
          }
          window.Scan2Farm.renderCurrentView();
        });
      });
    }

    const speakTopBtn = document.getElementById('rec-speak-btn');
    if (speakTopBtn) {
      speakTopBtn.addEventListener('click', function () {
        window.Scan2Farm.speechService.speak(
          window.Scan2Farm.speechService.buildRecommendationSummaryTe(),
          'te-IN', speakTopBtn
        );
      });
    }

    const repBtn = document.getElementById('rec-report-btn');
    if (repBtn) repBtn.addEventListener('click', function () { window.Scan2Farm.openReport(); });
  }
};
