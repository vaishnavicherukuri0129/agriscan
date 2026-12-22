/**
 * Scan2Farm AI - English & Telugu UI Strings and Voice Assistance Phrases
 */
window.Scan2Farm = window.Scan2Farm || {};

window.Scan2Farm.I18N = {
  en: {
    brand: 'Scan2Farm AI',
    tagline: 'Scan the Soil, Understand the Land, Choose the Right Crop.',
    nav_home: 'Home',
    nav_dashboard: 'Dashboard',
    nav_scanner: 'Soil Scanner',
    nav_recommend: 'Crop Recommendation',
    nav_yield: 'Yield Prediction',
    nav_weather: 'Weather Alerts',
    nav_compare: 'Crop Comparison',
    nav_telugu: 'Telugu Assistant',
    nav_profile: 'My Profile',
    btn_logout: 'Logout',
    hero_title: 'Smart Farming Starts With Your Soil',
    hero_desc: 'Discover the right crops for your land with AI-powered soil analysis, weather insights, and crop yield predictions.',
    btn_start_scan: 'Start Soil Scan',
    btn_explore_dash: 'Explore Dashboard',
    btn_how_works: 'How It Works',
    demo_badge: 'Prototype Demonstration Mode',
    lang_label: 'తెలుగు',
    soil_notice: 'A photograph alone cannot determine complete soil fertility or replace laboratory soil testing.',
    highly_suitable: 'Highly Suitable',
    moderately_suitable: 'Moderately Suitable',
    less_suitable: 'Less Suitable',
    print_report: 'Report / Print',
    speak_telugu: 'Speak in Telugu',
    stop_speech: 'Stop Speaking'
  },
  te: {
    brand: 'Scan2Farm AI',
    tagline: 'నేలను స్కాన్ చేయండి, భూమిని అర్థం చేసుకోండి, సరైన పంటను ఎంచుకోండి.',
    nav_home: 'హోమ్',
    nav_dashboard: 'డ్యాష్‌బోర్డ్',
    nav_scanner: 'నేల స్కానర్',
    nav_recommend: 'పంట సిఫార్సులు',
    nav_yield: 'దిగుబడి అంచనా',
    nav_weather: 'వాతావరణ హెచ్చరికలు',
    nav_compare: 'పంటల పోలిక',
    nav_telugu: 'తెలుగు సహాయకుడు',
    nav_profile: 'నా ప్రొఫైల్',
    btn_logout: 'లాగ్ అవుట్',
    hero_title: 'స్మార్ట్ వ్యవసాయం మీ నేలతోనే మొదలవుతుంది',
    hero_desc: 'AI ఆధారిత నేల విశ్లేషణ, వాతావరణ సమాచారం మరియు దిగుబడి అంచనాలతో మీ భూమికి సరిపోయే పంటలను తెలుసుకోండి.',
    btn_start_scan: 'నేల స్కాన్ ప్రారంభించండి',
    btn_explore_dash: 'డ్యాష్‌బోర్డ్ చూడండి',
    btn_how_works: 'ఎలా పనిచేస్తుంది',
    demo_badge: 'ప్రోటోటైప్ డెమో మోడ్',
    lang_label: 'English',
    soil_notice: 'కేవలం ఫోటో ద్వారా పూర్తి నేల సారాన్ని నిర్ధారించలేము. ప్రయోగశాల మట్టి పరీక్ష తప్పనిసరి.',
    highly_suitable: 'అత్యంత అనుకూలం',
    moderately_suitable: 'మధ్యస్థ అనుకూలం',
    less_suitable: 'తక్కువ అనుకూలం',
    print_report: 'నివేదిక / ప్రింట్',
    speak_telugu: 'తెలుగులో వినండి',
    stop_speech: 'ఆపండి'
  }
};

window.Scan2Farm.TELUGU_PHRASES = [
  {
    id: 'welcome_crops',
    te: 'మీ నేలకు సరిపోయే పంటలను ఇక్కడ చూడవచ్చు.',
    en: 'You can see the crops suitable for your soil here.'
  },
  {
    id: 'weather_choice',
    te: 'వాతావరణ పరిస్థితులను గమనించి పంటను ఎంపిక చేసుకోండి.',
    en: 'Choose your crop after observing the weather conditions.'
  },
  {
    id: 'lab_test',
    te: 'కేవలం ఫోటో మాత్రమే సరిపోదు. ఖచ్చితమైన ఫలితాల కోసం సమీపంలోని మట్టి పరీక్ష కేంద్రంలో పరీక్ష చేయించండి.',
    en: 'A photo alone is not enough. For accurate results, test your soil at a nearby soil testing lab.'
  },
  {
    id: 'irrigation_tip',
    te: 'బిందు సేద్యం మరియు మల్చింగ్ ఉపయోగించి నీటిని ఆదా చేయండి.',
    en: 'Save water by using drip irrigation and mulching.'
  },
  {
    id: 'rain_drainage',
    te: 'భారీ వర్షాలు పడే అవకాశం ఉన్నందున పొలంలో నీరు నిలిచిపోకుండా కాలువలు తీయండి.',
    en: 'Since heavy rainfall is expected, clear drainage channels so water does not stagnate in the field.'
  },
  {
    id: 'organic_matter',
    te: 'పశువుల ఎరువు మరియు సేంద్రియ కంపోస్ట్ వాడితే నేల సారం పెరుగుతుంది.',
    en: 'Applying farmyard manure and organic compost improves soil fertility.'
  }
];

window.Scan2Farm.t = function (key, lang) {
  const l = lang || (window.Scan2Farm.state && window.Scan2Farm.state.lang) || 'en';
  const dict = window.Scan2Farm.I18N[l] || window.Scan2Farm.I18N.en;
  return dict[key] || window.Scan2Farm.I18N.en[key] || key;
};
