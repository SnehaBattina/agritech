// ============================================================
// Static Q&A Chatbot — No external API required
// All answers come from website content only
// ============================================================

const QA_DATABASE = [
  // ABOUT THE PLATFORM
  {
    keywords: ['agritech', 'what is this', 'about', 'platform', 'website', 'project'],
    answer: 'AgriTech Agents is an interactive educational web platform that connects space weather with modern agriculture. It uses real NASA data, educational content, and simulation-based games to help students understand how space events affect real-world farming. 🌾☀️',
  },
  {
    keywords: ['sections', 'pages', 'navigate', 'navigation', 'features', 'what can i do'],
    answer: 'The website has 5 main sections:\n1. 🏠 Home – Overview of the project\n2. ☀️ Space Weather – Learn about solar events\n3. 🚜 Agriculture – Farming tech and space weather impact\n4. 🎮 Games – Quiz and tractor simulation games\n5. 📡 NASA Data – Real-time space weather from NASA',
  },
  // SOLAR FLARES
  {
    keywords: ['solar flare', 'what is a flare', 'sun burst', 'sun flare'],
    answer: 'A solar flare is an intense burst of radiation from the Sun\'s surface. It occurs when magnetic energy in the Sun\'s atmosphere suddenly releases.\n\nFlares are classified by X-ray brightness:\n• A, B class – Weakest, minimal farming impact\n• C class – Minor, slight GPS drift\n• M class – Moderate, GPS errors possible\n• X class – Strongest, major farming disruption ☀️\n\nThey travel at the speed of light and reach Earth in just 8 minutes!',
  },
  {
    keywords: ['flare class', 'x class', 'm class', 'flare intensity', 'classify flare', 'flare type'],
    answer: 'Solar flares are classified on the NASA GOES X-ray scale:\n• A class – No farming impact\n• B class – Minimal impact\n• C class – Slight GPS drift possible\n• M class – GPS errors possible, monitor farm systems\n• X class – Significant farming disruption, activate backups!\n\nX-class flares are 10x stronger than M-class. ☀️',
  },
  {
    keywords: ['solar flare duration', 'flare last', 'how long flare', 'how fast flare'],
    answer: 'Solar flares can last from a few minutes to several hours. They travel at the speed of light, reaching Earth in about 8 minutes after they occur on the Sun. ☀️',
  },
  // GEOMAGNETIC STORMS
  {
    keywords: ['geomagnetic storm', 'magnetic storm', 'magnetosphere'],
    answer: 'A geomagnetic storm is a disturbance in Earth\'s magnetosphere caused by solar wind. It is measured on the Kp-index scale from 0 to 9. A Kp index above 5 indicates a storm.\n\n🌊 Key facts:\n• Duration: 24–72 hours\n• Cause auroras at lower latitudes\n• Can induce currents in power grids\n• Cause severe GPS errors in farming equipment',
  },
  {
    keywords: ['kp index', 'kp scale', 'kp level', 'storm scale', 'storm severity'],
    answer: 'The Kp index measures geomagnetic storm intensity from 0 to 9:\n\n• Kp 0–1: Quiet — No farming impact\n• Kp 2–3: Unsettled — Minor GPS drift\n• Kp 4: Active — Some disruption possible\n• Kp 5–6: G1–G2 Storm — GPS errors likely\n• Kp 7–8: G3–G4 Storm — Significant GPS issues\n• Kp 9: G5 Extreme — GPS completely unreliable 🚨',
  },
  // CME
  {
    keywords: ['cme', 'coronal mass ejection', 'coronal', 'mass ejection', 'plasma burst'],
    answer: 'A Coronal Mass Ejection (CME) is a large expulsion of plasma and magnetic field from the Sun\'s corona.\n\n🌊 Key facts:\n• Travel at 250–3,000 km/s\n• Take 1–3 days to reach Earth (advance warning is possible!)\n• Carry billions of tons of plasma\n• Most damaging space weather event for agriculture\n• Can disable GPS systems for hours',
  },
  // RADIO BLACKOUTS
  {
    keywords: ['radio blackout', 'radio interference', 'communication blackout', 'hf radio'],
    answer: 'Radio blackouts are caused by X-rays from solar flares. They affect high-frequency (HF) radio communications (10–100 MHz).\n\n📻 Key facts:\n• Only occur on the daylit side of Earth\n• Last from minutes to hours\n• Disrupts drone control signals and satellite phone communication on farms',
  },
  // SPACE WEATHER
  {
    keywords: ['space weather', 'what is space weather', 'solar wind', 'how sun affects earth', 'sun earth'],
    answer: 'Space weather refers to conditions in space caused by the Sun\'s activity. The Sun emits streams of charged particles called solar wind. Solar flares and CMEs interact with Earth\'s magnetic field and create space weather events that can affect:\n• Power grids\n• GPS satellite systems\n• Farm machinery and sensors\n• Drone navigation\n• Satellite communications 📡',
  },
  // GPS TRACTORS
  {
    keywords: ['gps tractor', 'gps guided', 'autonomous tractor', 'tractor gps', 'precision tractor'],
    answer: 'Modern GPS-guided tractors use GPS receivers accurate to within 2.5 cm! They automate plowing, seeding, and harvesting and can operate without a driver.\n\n🚜 Space Weather Risk: HIGH\nDuring a solar storm, GPS accuracy degrades from 2.5 cm to over 10 meters, causing tractors to:\n• Overlap crop rows\n• Miss sections of the field\n• Damage growing crops',
  },
  // SMART IRRIGATION
  {
    keywords: ['smart irrigation', 'irrigation system', 'automated irrigation', 'water crops', 'irrigation sensor'],
    answer: 'Smart irrigation systems use IoT sensors to measure soil moisture, weather data, and crop needs. They automatically deliver the right amount of water to crops via satellite or cellular networks.\n\n💧 Space Weather Risk: MEDIUM\nCommunication blackouts from solar flares can disconnect sensor networks, causing over- or under-watering of crops.',
  },
  // DRONES
  {
    keywords: ['agricultural drone', 'farm drone', 'crop drone', 'drone farming', 'drone agriculture'],
    answer: 'Agricultural drones survey large fields using GPS waypoints and computer vision. They detect crop health, apply pesticides, and map field conditions.\n\n🚁 Space Weather Risk: HIGH\nGPS-dependent navigation fails during geomagnetic storms. Drones may lose position lock and crash into crops or equipment.',
  },
  // SATELLITE COMMS
  {
    keywords: ['satellite communication', 'farm internet', 'satellite farm', 'starlink', 'farm connectivity'],
    answer: 'Remote farms use satellites for internet, weather data, market prices, and remote monitoring. Services like Starlink provide broadband to rural farms.\n\n📡 Space Weather Risk: HIGH\nSolar storms can degrade satellite signals and increase atmospheric drag, potentially taking satellites offline temporarily.',
  },
  // SOIL SENSORS
  {
    keywords: ['soil sensor', 'crop sensor', 'iot sensor', 'field sensor', 'soil monitor'],
    answer: 'Electronic sensors buried in fields measure soil pH, temperature, moisture, and nutrient levels. They wirelessly transmit data to farm management systems.\n\n🌱 Space Weather Risk: MEDIUM\nElectromagnetic interference can cause sensors to malfunction or send wrong readings, leading to incorrect irrigation or fertilization decisions.',
  },
  // PRECISION FARMING
  {
    keywords: ['precision farming', 'precision agriculture', 'modern farming', 'smart farming', 'digital farm'],
    answer: 'Precision farming uses GPS, IoT sensors, drones, and data analytics to optimize every aspect of crop growing.\n\n🌾 Benefits:\n• Increases crop yields by 15–20%\n• Reduces water and fertilizer use\n• Enables autonomous farm operations\n\n⚠️ Risk: A single major solar storm can disrupt operations across millions of acres.',
  },
  // PROTECTION
  {
    keywords: ['protect farm', 'farm protection', 'solar storm protection', 'backup plan', 'how to protect', 'what should farmer'],
    answer: '6 key protection strategies for farms:\n\n1. 🛡️ Faraday Shielding – Electromagnetic shielding in equipment control boxes\n2. 📋 Manual Backup Plans – Train workers on manual procedures\n3. 🌐 Multiple Networks – Use both satellite and cellular backup\n4. 📱 Space Weather Alerts – Subscribe to NOAA alerts for advance warning\n5. 💾 Offline Maps – Download GPS maps locally on tractors\n6. ⚡ Surge Protection – Surge protectors on all farm electronics',
  },
  {
    keywords: ['faraday', 'electromagnetic shielding', 'emi protection'],
    answer: 'A Faraday shield is an enclosure that blocks electromagnetic fields. Installing electromagnetic shielding in farm equipment control boxes protects sensitive electronics from the interference caused by solar storms. 🛡️',
  },
  // GAMES
  {
    keywords: ['game', 'games', 'play', 'how to play', 'what games'],
    answer: '4 games are available on the platform:\n\n🟢 Easy — Weather Match\nDrag space weather events onto their matching agricultural effects. Card-matching gameplay with a timer.\n\n🟡 Medium — Tractor Decision\nYour GPS tractor moves through the field. Space weather events strike — make the right decisions to protect farm health!\n\n🔵 Hard — Smart Farm Manager\nManage 5 farm systems (irrigation, sensors, GPS machinery, satellite comms, drones) through multiple space weather crises. Balance farm health, crop health, and water levels.\n\n❓ Quiz\nMultiple-choice questions on space weather and agriculture. Choose Easy, Medium, Hard, or Very Hard. Login required to track scores.',
  },
  {
    keywords: ['difficulty', 'easy medium hard', 'game level', 'game difficulty', 'how many points'],
    answer: '4 difficulty levels are available:\n\n🟢 Easy – Basic concepts, 10 points per correct answer\n🟡 Medium – Intermediate knowledge, 20 points per correct answer\n🟠 Hard – Advanced topics, 30 points per correct answer\n🔴 Very Hard – Expert level, 50 points per correct answer',
  },
  {
    keywords: ['grade', 'grading', 'scorecard', 'how am i graded', 'percentage', 'a plus'],
    answer: 'Grades are based on your percentage score:\n\n🏆 A+ = 90% and above\n🥇 A  = 80–89%\n🥈 B  = 70–79%\n   C  = 60–69%\n   D  = 50–59%\n   F  = Below 50%',
  },
  {
    keywords: ['tractor simulation', 'tractor game', 'how tractor game works', 'simulation game'],
    answer: 'How the Tractor Simulation game works:\n\n1. 🚜 You control a tractor in a field\n2. ⚡ A solar storm event suddenly occurs\n3. 🤔 You get 3 options to respond\n4. ✅ Choose the correct action to earn points\n5. ❌ Wrong decisions earn 0 points\n6. 📊 Get your final scorecard after all scenarios!',
  },
  {
    keywords: ['leaderboard', 'top score', 'ranking', 'high score', 'best scores'],
    answer: 'The leaderboard shows top scores from all players across all game types and difficulty levels. It is publicly visible — no login needed to view it! After completing a game, your score is automatically added. 🏆',
  },
  {
    keywords: ['login', 'register', 'sign up', 'account', 'do i need account', 'do i need to login'],
    answer: 'Registration is completely free! Here is what requires login:\n\n✅ No login needed:\n• Home, Space Weather, Agriculture pages\n• NASA Data section\n• Viewing the leaderboard\n\n🔐 Login required:\n• Playing games\n• Saving scores\n• Viewing personal game history',
  },
  // NASA DATA
  {
    keywords: ['nasa', 'nasa data', 'nasa api', 'real time data', 'live data'],
    answer: 'The NASA Data section shows real-time data from NASA\'s DONKI API:\n\n📊 Overview – Kp index, solar activity, GPS impact, farm alert status\n☀️ Solar Flares – Events from the last 30 days\n🌊 Geomagnetic Storms – Storm data with Kp measurements\n🔭 APOD – NASA Astronomy Picture of the Day\n\nData refreshes every hour.',
  },
  {
    keywords: ['donki', 'what is donki'],
    answer: 'DONKI stands for Database Of Notifications, Knowledge, Information. It is NASA\'s official space weather event database. The website fetches real solar flare and geomagnetic storm data from this API and displays it in easy-to-understand dashboards. 📡',
  },
  {
    keywords: ['apod', 'astronomy picture', 'picture of the day'],
    answer: 'APOD stands for Astronomy Picture of the Day. NASA publishes a new space photograph every day with an explanation. The NASA Data section displays today\'s APOD so you can enjoy the latest space imagery! 🔭✨',
  },
  {
    keywords: ['kp farming', 'kp affect farm', 'kp dangerous', 'farming impact kp'],
    answer: 'How the Kp index affects farming operations:\n\n✅ Kp 0–4: All clear\n• GPS tractors operate normally\n• Drones safe to fly\n• Sensors working fine\n\n⚠️ Kp 5–6: Caution\n• GPS errors possible — monitor tractors\n• Delay sensitive drone flights\n\n🚨 Kp 7+: Emergency\n• GPS unreliable — switch to manual tractor control\n• Ground all drones immediately\n• Check sensor readings manually',
  },
  // GREETINGS
  {
    keywords: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'greetings', 'howdy'],
    answer: 'Hello! 👋 I\'m AgroBot, your guide to the AgriTech Agents platform!\n\nI can answer questions about:\n• ☀️ Space weather (solar flares, CMEs, Kp index)\n• 🚜 Modern farming technology\n• 🔗 How space weather affects agriculture\n• 🎮 Our games and scoring\n• 📡 NASA data features\n\nWhat would you like to learn?',
  },
  {
    keywords: ['who are you', 'what are you', 'your name', 'agrobot'],
    answer: 'I\'m AgroBot 🤖 — the official assistant for the AgriTech Agents platform! I can only answer questions based on content available on this website. Ask me about space weather, modern agriculture, games, or NASA data! 🌾',
  },
  {
    keywords: ['thank', 'thanks', 'thank you', 'helpful'],
    answer: 'You\'re welcome! 😊 Feel free to explore the website sections to learn more. I\'m always here if you have more questions! 🌾☀️',
  },
  {
    keywords: ['help', 'what can you do', 'what can you answer', 'topics'],
    answer: 'I can answer questions about topics on this website:\n\n☀️ Space Weather – Solar flares, CMEs, geomagnetic storms, Kp index, radio blackouts\n\n🚜 Modern Agriculture – GPS tractors, smart irrigation, farm drones, soil sensors, protection strategies\n\n🎮 Games – How to play, difficulty levels, grading system\n\n📡 NASA Data – DONKI API, solar flare data, APOD\n\nJust type your question!',
  },
];

// ─────────────────────────────────────────────────────────────
// Match user message against Q&A database
// ─────────────────────────────────────────────────────────────
const findAnswer = (userMessage) => {
  const normalised = userMessage.toLowerCase().trim();
  let bestMatch = null;
  let bestScore = 0;

  for (const entry of QA_DATABASE) {
    let score = 0;
    for (const keyword of entry.keywords) {
      if (normalised.includes(keyword.toLowerCase())) {
        score += keyword.length; // longer keyword = higher confidence
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = entry;
    }
  }

  // Minimum score of 3 to avoid weak false positives
  return bestScore >= 3 ? bestMatch.answer : null;
};

// ─────────────────────────────────────────────────────────────
// Controller
// ─────────────────────────────────────────────────────────────
const chat = (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    if (message.trim().length > 500) {
      return res.status(400).json({ success: false, message: 'Message too long. Please keep it under 500 characters.' });
    }

    const answer = findAnswer(message.trim());

    if (answer) {
      return res.json({ success: true, reply: answer, matched: true });
    }

    return res.json({
      success: true,
      matched: false,
      reply: "I'm sorry, I cannot answer that question. 🤔\n\nI can only answer questions about topics covered on this website. Try asking:\n• \"What is a solar flare?\"\n• \"How do GPS tractors work?\"\n• \"What games are available?\"\n• \"What is the Kp index?\"\n• \"How can farmers protect against solar storms?\"",
    });

  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

module.exports = { chat };
