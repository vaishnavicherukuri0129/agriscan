/**
 * Scan2Farm AI - Validated Crop Recommendation Engine
 *
 * Uses the REAL trained model from the user's uploaded `archive.zip`
 * (`backend/crop_dataset/Crop_recommendation.csv`, 2,200 rows, 22 crops):
 *   1. Priority: Flask backend RandomForest (`POST /recommend`) when running
 *   2. Built-in: Browser Gaussian Naive Bayes (`Scan2Farm.CROP_NB_MODEL`)
 *      trained directly from `Crop_recommendation.csv` (1,760 train / 440 test)
 *
 * Strictly requires laboratory-measured N, P, K, pH plus temperature, humidity,
 * and rainfall before running prediction — never fabricates missing lab values.
 */
window.Scan2Farm = window.Scan2Farm || {};

(function () {
  const providers = {};
  let activeProviderName = null;
  let backendUrl = (typeof window !== 'undefined' && window.location && window.location.protocol.indexOf('http') === 0)
    ? ''
    : 'http://localhost:5000';
  let backendCropLoaded = false;

  const REQUIRED_MODEL_FIELDS = [
    { key: 'nitrogen', label: 'Nitrogen (N)', apiKey: 'N' },
    { key: 'phosphorus', label: 'Phosphorus (P)', apiKey: 'P' },
    { key: 'potassium', label: 'Potassium (K)', apiKey: 'K' },
    { key: 'temperature', label: 'Temperature (°C)', apiKey: 'temperature' },
    { key: 'humidity', label: 'Humidity (%)', apiKey: 'humidity' },
    { key: 'ph', label: 'Soil pH', apiKey: 'ph' },
    { key: 'rainfall', label: 'Rainfall (mm)', apiKey: 'rainfall' }
  ];

  const LAB_FIELDS = ['ph', 'nitrogen', 'phosphorus', 'potassium'];

  function isHttpOrigin() {
    return typeof window !== 'undefined' &&
      window.location &&
      (window.location.protocol === 'http:' || window.location.protocol === 'https:');
  }

  function resolveUrl(path) {
    return backendUrl ? (backendUrl.replace(/\/$/, '') + path) : path;
  }

  function hasLocalNbModel() {
    const m = window.Scan2Farm.CROP_NB_MODEL;
    return !!(m && Array.isArray(m.classes) && m.classes.length > 0 && m.stats);
  }

  function runGaussianNb(profile) {
    const m = window.Scan2Farm.CROP_NB_MODEL;
    if (!hasLocalNbModel()) return null;

    const features = m.features || ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'];
    const keyMap = {
      N: 'nitrogen',
      P: 'phosphorus',
      K: 'potassium',
      temperature: 'temperature',
      humidity: 'humidity',
      ph: 'ph',
      rainfall: 'rainfall'
    };

    const inputs = {};
    for (let i = 0; i < features.length; i++) {
      const f = features[i];
      const raw = profile[keyMap[f]];
      const val = Number(raw);
      if (raw === '' || raw === null || raw === undefined || isNaN(val)) {
        return null;
      }
      inputs[f] = val;
    }

    const logProbs = [];
    let maxLp = -Infinity;
    for (let c = 0; c < m.classes.length; c++) {
      const cls = m.classes[c];
      const st = m.stats[cls];
      if (!st) continue;
      let lp = 0; // balanced dataset: 80 train rows per crop
      for (let i = 0; i < features.length; i++) {
        const f = features[i];
        const x = inputs[f];
        const mu = Number(st.mean[f]);
        const v = Math.max(1e-6, Number(st.variance[f]));
        lp += -0.5 * Math.log(2 * Math.PI * v) - ((x - mu) * (x - mu)) / (2 * v);
      }
      if (lp > maxLp) maxLp = lp;
      logProbs.push({ crop: cls, lp: lp });
    }

    // Softmax normalization to proper posterior probabilities summing to 1.0
    let sumExp = 0;
    for (let i = 0; i < logProbs.length; i++) {
      logProbs[i].expVal = Math.exp(logProbs[i].lp - maxLp);
      sumExp += logProbs[i].expVal;
    }

    const ranked = logProbs.map(function (item) {
      return {
        crop: item.crop,
        probability: sumExp > 0 ? item.expVal / sumExp : 0
      };
    }).sort(function (a, b) { return b.probability - a.probability; });

    return {
      available: true,
      status: 'recommended',
      modelName: m.modelName,
      datasetFile: m.sourceFile,
      testAccuracy: m.testAccuracy,
      recommendations: ranked.slice(0, 5),
      note: 'Predicted using Gaussian Naive Bayes trained directly on your uploaded Crop_recommendation.csv (2,200 rows, 22 crops).'
    };
  }

  window.Scan2Farm.cropEngine = {
    getRequiredFields: function () {
      return REQUIRED_MODEL_FIELDS.slice();
    },

    getMissingInputs: function (profile) {
      const p = profile || {};
      return REQUIRED_MODEL_FIELDS.filter(function (f) {
        const v = p[f.key];
        return v === '' || v === null || v === undefined;
      }).map(function (f) { return f.label; });
    },

    needsLabTest: function (profile) {
      const p = profile || {};
      return LAB_FIELDS.some(function (k) {
        return p[k] === '' || p[k] === null || p[k] === undefined;
      });
    },

    setBackendUrl: function (url) {
      backendUrl = url ? String(url).replace(/\/$/, '') : '';
    },

    setBackendCropLoaded: function (flag) {
      backendCropLoaded = !!flag;
    },

    registerProvider: function (name, adapter) {
      if (name && adapter && typeof adapter.recommend === 'function') {
        providers[name] = adapter;
      }
    },

    setActiveProvider: function (name) {
      activeProviderName = name && providers[name] ? name : null;
    },

    getActiveProvider: function () {
      return activeProviderName ? providers[activeProviderName] : null;
    },

    isAvailable: function () {
      const p = this.getActiveProvider();
      return !!(backendCropLoaded || hasLocalNbModel() || (p && p.isAvailable !== false));
    },

    checkBackendStatus: async function () {
      if (!isHttpOrigin()) {
        backendCropLoaded = false;
        return { ready: hasLocalNbModel(), source: hasLocalNbModel() ? 'local-nb' : null };
      }
      try {
        const resp = await fetch(resolveUrl('/health'));
        if (!resp.ok) {
          backendCropLoaded = false;
          return { ready: hasLocalNbModel(), source: hasLocalNbModel() ? 'local-nb' : null };
        }
        const data = await resp.json();
        backendCropLoaded = !!(data && data.cropModelLoaded);
        return {
          ready: backendCropLoaded || hasLocalNbModel(),
          source: backendCropLoaded ? 'flask-rf' : (hasLocalNbModel() ? 'local-nb' : null),
          features: (data && data.cropFeatures) || [],
          classesCount: (data && data.cropClassesCount) || (hasLocalNbModel() ? window.Scan2Farm.CROP_NB_MODEL.classes.length : 0)
        };
      } catch (e) {
        backendCropLoaded = false;
        return { ready: hasLocalNbModel(), source: hasLocalNbModel() ? 'local-nb' : null };
      }
    },

    recommendAsync: async function (profile) {
      const missing = this.getMissingInputs(profile);
      const labRequired = this.needsLabTest(profile);

      if (missing.length > 0) {
        return {
          available: this.isAvailable(),
          status: 'missing_inputs',
          recommendations: [],
          missingInputs: missing,
          labTestRequired: labRequired,
          message: labRequired
            ? 'Please enter your soil test values (Nitrogen, Phosphorus, Potassium, Soil pH) along with Temperature, Humidity, and Rainfall to get predictions from your uploaded Crop_recommendation.csv dataset.'
            : 'Please enter Temperature, Humidity, and Rainfall to run crop prediction.'
        };
      }

      if (this.getActiveProvider()) {
        return this.getActiveProvider().recommend(profile);
      }

      // 1. Try Flask RandomForest backend when running over http(s)
      if (isHttpOrigin() && backendCropLoaded) {
        try {
          const resp = await fetch(resolveUrl('/recommend'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              N: profile.nitrogen,
              P: profile.phosphorus,
              K: profile.potassium,
              temperature: profile.temperature,
              humidity: profile.humidity,
              ph: profile.ph,
              rainfall: profile.rainfall
            })
          });
          if (resp.ok) {
            return await resp.json();
          }
        } catch (e) {
          // Fall through to built-in trained Gaussian NB model from Crop_recommendation.csv
        }
      }

      // 2. Run built-in Gaussian Naive Bayes trained from uploaded Crop_recommendation.csv
      const nbResult = runGaussianNb(profile);
      if (nbResult) return nbResult;

      return {
        available: false,
        status: 'dataset_unavailable',
        recommendations: [],
        missingInputs: missing,
        labTestRequired: labRequired,
        message: 'Crop recommendation model is not loaded.'
      };
    },

    recommendAll: function (profile) {
      const missing = this.getMissingInputs(profile);
      const labRequired = this.needsLabTest(profile);
      const provider = this.getActiveProvider();

      if (provider && provider.isAvailable !== false) {
        if (missing.length > 0) {
          return {
            available: true,
            status: 'missing_inputs',
            recommendations: [],
            missingInputs: missing,
            labTestRequired: labRequired,
            message: 'Please enter all required soil and weather values.'
          };
        }
        return provider.recommend(profile);
      }

      if (hasLocalNbModel()) {
        if (missing.length > 0) {
          return {
            available: true,
            status: 'missing_inputs',
            recommendations: [],
            missingInputs: missing,
            labTestRequired: labRequired,
            message: 'Enter N, P, K, Soil pH, Temperature, Humidity, and Rainfall to predict suitable crops from your uploaded Crop_recommendation.csv dataset (22 crops, 2,200 rows).'
          };
        }
        return runGaussianNb(profile);
      }

      return {
        available: false,
        status: 'dataset_unavailable',
        recommendations: [],
        missingInputs: missing,
        labTestRequired: labRequired,
        message: 'No validated crop recommendation model is loaded.'
      };
    },

    evaluateCrop: function (crop, profile) {
      const res = this.recommendAll(profile);
      if (!res.available || res.status === 'missing_inputs') {
        return { available: res.available, status: res.status, crop: crop, message: res.message };
      }
      const found = (res.recommendations || []).find(function (r) {
        const name = r.crop && typeof r.crop === 'object' ? r.crop.id : String(r.crop || '').toLowerCase();
        return name === crop.id;
      });
      return found || { available: true, crop: crop, level: null, score: null, reasons: [] };
    }
  };
})();
