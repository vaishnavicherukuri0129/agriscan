/**
 * Scan2Farm AI - Weather Service & Farming Alerts
 * Uses clearly labeled Demonstration Data by default.
 * Optionally fetches live free Open-Meteo weather when user clicks "Fetch Live Weather"
 * (requires internet access; gracefully falls back to demo data if offline).
 */
window.Scan2Farm = window.Scan2Farm || {};

window.Scan2Farm.weatherService = {
  getData: function (profile, scenario, liveWeather) {
    const info = window.Scan2Farm.getDistrictInfo(profile.state, profile.district);
    let data = null;

    if (liveWeather && liveWeather.district === info.name && scenario === 'live') {
      data = Object.assign({}, liveWeather, { source: 'live', sourceLabel: 'Live Open-Meteo Data' });
    } else {
      const baseTemp = info.avgTemp;
      const baseRain = Math.round(info.avgRainfall / 20); // Illustrative weekly/event snapshot
      const baseHum = info.humidity;

      if (scenario === 'heavy_rain') {
        data = {
          temp: Math.max(22, baseTemp - 4),
          rainfallMm: 92,
          humidity: 91,
          windKmh: 28,
          condition: 'Heavy Rainfall & Gusty Winds',
          conditionTe: 'భారీ వర్షం మరియు గాలులు',
          icon: 'cloudRain',
          source: 'demo',
          sourceLabel: 'Demonstration Scenario (Heavy Rainfall)'
        };
      } else if (scenario === 'heatwave') {
        data = {
          temp: Math.min(44, baseTemp + 9),
          rainfallMm: 0,
          humidity: 29,
          windKmh: 16,
          condition: 'High Temperature / Dry Heat',
          conditionTe: 'అధిక ఉష్ణోగ్రత మరియు పొడి వేడి',
          icon: 'sun',
          source: 'demo',
          sourceLabel: 'Demonstration Scenario (High Temperature)'
        };
      } else if (scenario === 'low_rain') {
        data = {
          temp: baseTemp + 3,
          rainfallMm: 2,
          humidity: 42,
          windKmh: 14,
          condition: 'Low Rainfall / Dry Spell',
          conditionTe: 'తక్కువ వర్షపాతం / పొడి వాతావరణం',
          icon: 'cloud',
          source: 'demo',
          sourceLabel: 'Demonstration Scenario (Low Rainfall)'
        };
      } else {
        data = {
          temp: baseTemp,
          rainfallMm: Math.max(4, Math.min(28, baseRain)),
          humidity: baseHum,
          windKmh: 11,
          condition: 'Partly Cloudy & Warm',
          conditionTe: 'పాక్షికంగా మేఘావృతం & వెచ్చని వాతావరణం',
          icon: 'sun',
          source: 'demo',
          sourceLabel: 'Demonstration Weather Data (' + info.name + ' Profile)'
        };
      }
    }

    data.district = info.name;
    data.region = info.region;
    data.alerts = this.generateAlerts(data, profile);
    return data;
  },

  generateAlerts: function (w, profile) {
    const alerts = [];
    const soil = window.Scan2Farm.getSoilById(profile.soilId);
    const soilName = soil ? soil.name : 'your soil';
    const soilNameTe = soil ? soil.nameTe : 'మీ నేల';
    const soilRetention = soil ? ' (' + soil.waterRetention + ' water retention)' : '';

    if (w.rainfallMm >= 50) {
      alerts.push({
        severity: 'danger',
        icon: 'cloudRain',
        title: 'Heavy Rainfall Expected',
        titleTe: 'భారీ వర్షపాతం హెచ్చరిక',
        message: 'Clear drainage furrows immediately to prevent root rot and waterlogging in ' + soilName + '. Pause fertilizer spraying until rains subside.',
        messageTe: 'భారీ వర్షాలు పడే అవకాశం ఉన్నందున పొలంలో నీరు నిలిచిపోకుండా కాలువలు తీయండి. ఎరువులు మరియు మందుల పిచికారీ తాత్కాలికంగా ఆపండి.'
      });
    }
    if (w.temp >= 37) {
      alerts.push({
        severity: 'warning',
        icon: 'thermometer',
        title: 'High Temperature Conditions',
        titleTe: 'అధిక ఉష్ణోగ్రత హెచ్చరిక',
        message: 'Irrigate early morning or late evening to reduce evaporation stress. Apply organic mulch around young seedlings to cool the soil.',
        messageTe: 'అధిక ఎండల వల్ల పంట వాడిపోకుండా ఉదయం లేదా సాయంత్రం మాత్రమే నీరు పెట్టండి. మల్చింగ్ వాడితే నేలలో తేమ నిల్వ ఉంటుంది.'
      });
    }
    if (w.rainfallMm <= 5 && w.humidity < 55) {
      alerts.push({
        severity: 'warning',
        icon: 'droplet',
        title: 'Low Rainfall / Dry Spell',
        titleTe: 'తక్కువ వర్షపాతం సూచన',
        message: 'Monitor soil moisture closely, especially on ' + soilName + '. Prioritize critical-stage protective irrigation (flowering/grain filling).',
        messageTe: 'వర్షపాతం తక్కువగా ఉంది. పూత మరియు గింజ కట్టే దశలో తడి తప్పనిసరిగా అందించండి.'
      });
    }
    // Always include a practical irrigation/field reminder
    alerts.push({
      severity: w.rainfallMm >= 50 ? 'info' : 'good',
      icon: 'checkCircle',
      title: w.rainfallMm >= 50 ? 'Postpone Irrigation' : 'Irrigation & Field Reminder',
      titleTe: w.rainfallMm >= 50 ? 'నీటి తడి వాయిదా వేయండి' : 'నీటి తడి మరియు పొలం జాగ్రత్తలు',
      message: w.rainfallMm >= 50
        ? 'Natural rainfall is sufficient right now — turn off drip/canal pumping to avoid excess moisture stress.'
        : 'For ' + soilName + soilRetention + ', check top 2 inches of soil before scheduling the next irrigation.',
      messageTe: w.rainfallMm >= 50
        ? 'ప్రస్తుతం వర్షపు నీరు సరిపోతుంది కాబట్టి అదనపు తడి అవసరం లేదు.'
        : soilNameTe + ' లో తేమను చూసుకుని తదుపరి నీటి తడి పెట్టండి. వాతావరణ పరిస్థితులను గమనించి పంటను ఎంపిక చేసుకోండి.'
    });

    return alerts;
  },

  fetchLive: async function (profile) {
    const info = window.Scan2Farm.getDistrictInfo(profile.state, profile.district);
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + info.lat +
      '&longitude=' + info.lon +
      '&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FKolkata';

    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Weather API returned HTTP ' + resp.status);
    const json = await resp.json();
    const cur = json.current || {};
    const code = Number(cur.weather_code || 0);
    let cond = 'Clear / Fair Sky', condTe = 'స్పష్టమైన ఆకాశం', icon = 'sun';
    if (code >= 61 && code <= 99) { cond = 'Rain / Showers'; condTe = 'వర్షం / జల్లులు'; icon = 'cloudRain'; }
    else if (code >= 1 && code <= 3) { cond = 'Partly Cloudy'; condTe = 'పాక్షికంగా మేఘావృతం'; icon = 'cloud'; }
    else if (code >= 45 && code <= 60) { cond = 'Hazy / Light Drizzle'; condTe = 'మబ్బుగా / తేలికపాటి జల్లులు'; icon = 'cloud'; }

    return {
      district: info.name,
      temp: Math.round(cur.temperature_2m != null ? cur.temperature_2m : info.avgTemp),
      humidity: Math.round(cur.relative_humidity_2m != null ? cur.relative_humidity_2m : info.humidity),
      rainfallMm: Math.round((cur.precipitation || 0) * 10) / 10,
      windKmh: Math.round(cur.wind_speed_10m || 10),
      condition: cond,
      conditionTe: condTe,
      icon: icon,
      fetchedAt: new Date().toLocaleTimeString()
    };
  }
};
