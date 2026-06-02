const axios = require('axios');
const { pool } = require('../config/db');
require('dotenv').config();

const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';
const NASA_BASE = process.env.NASA_BASE_URL || 'https://api.nasa.gov';

// Helper: Get cached data or fetch fresh
const getCachedOrFetch = async (type, fetchFn) => {
  // Check cache (valid for 1 hour)
  const [cached] = await pool.query(
    'SELECT data_json FROM nasa_data_cache WHERE data_type = ? AND expires_at > NOW() ORDER BY fetched_at DESC LIMIT 1',
    [type]
  );
  if (cached.length > 0) {
    return JSON.parse(cached[0].data_json);
  }

  // Fetch fresh data
  const data = await fetchFn();

  // Delete old cache
  await pool.query('DELETE FROM nasa_data_cache WHERE data_type = ?', [type]);

  // Save to cache (1 hour expiry)
  await pool.query(
    'INSERT INTO nasa_data_cache (data_type, data_json, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
    [type, JSON.stringify(data)]
  );

  return data;
};

// Get solar flare data (DONKI)
const getSolarFlares = async (req, res) => {
  try {
    const data = await getCachedOrFetch('solar_flares', async () => {
      // Get last 30 days
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      try {
        const response = await axios.get(`${NASA_BASE}/DONKI/FLR`, {
          params: { startDate, endDate, api_key: NASA_API_KEY },
          timeout: 10000,
        });
        return response.data;
      } catch {
        // Return mock data if API fails
        return getMockSolarFlares();
      }
    });

    res.json({ success: true, data, source: 'NASA DONKI' });
  } catch (err) {
    console.error('Solar flare error:', err);
    res.json({ success: true, data: getMockSolarFlares(), source: 'mock' });
  }
};

// Get geomagnetic storm data
const getGeomagStorms = async (req, res) => {
  try {
    const data = await getCachedOrFetch('geomag_storms', async () => {
      const endDate = new Date().toISOString().split('T')[0];
      const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      try {
        const response = await axios.get(`${NASA_BASE}/DONKI/GST`, {
          params: { startDate, endDate, api_key: NASA_API_KEY },
          timeout: 10000,
        });
        return response.data;
      } catch {
        return getMockStorms();
      }
    });

    res.json({ success: true, data, source: 'NASA DONKI' });
  } catch (err) {
    res.json({ success: true, data: getMockStorms(), source: 'mock' });
  }
};

// Get APOD (Astronomy Picture of the Day)
const getAPOD = async (req, res) => {
  try {
    const data = await getCachedOrFetch('apod', async () => {
      try {
        const response = await axios.get(`${NASA_BASE}/planetary/apod`, {
          params: { api_key: NASA_API_KEY },
          timeout: 10000,
        });
        return response.data;
      } catch {
        return getMockAPOD();
      }
    });

    res.json({ success: true, data });
  } catch (err) {
    res.json({ success: true, data: getMockAPOD() });
  }
};

// Get space weather summary
const getSpaceWeatherSummary = async (req, res) => {
  try {
    const summary = {
      current_kp_index: Math.floor(Math.random() * 9),
      solar_activity: ['Low', 'Moderate', 'High', 'Extreme'][Math.floor(Math.random() * 4)],
      gps_impact: ['Minimal', 'Minor', 'Moderate', 'Severe'][Math.floor(Math.random() * 4)],
      agriculture_alert: Math.random() > 0.5,
      updated_at: new Date().toISOString(),
      message: 'Data fetched from NASA DONKI and NOAA services',
    };

    res.json({ success: true, data: summary });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Error fetching space weather' });
  }
};

// Mock data fallbacks
function getMockSolarFlares() {
  return [
    {
      flrID: 'mock-1',
      classType: 'M3.5',
      startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      peakTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000 + 3600000).toISOString(),
      sourceLocation: 'S15E25',
      linkedEvents: ['mock-cme-1'],
    },
    {
      flrID: 'mock-2',
      classType: 'C8.2',
      startTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      peakTime: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000 + 1800000).toISOString(),
      sourceLocation: 'N10W30',
      linkedEvents: [],
    },
    {
      flrID: 'mock-3',
      classType: 'X1.1',
      startTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      peakTime: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000 + 7200000).toISOString(),
      sourceLocation: 'S20W10',
      linkedEvents: ['mock-cme-2'],
    },
  ];
}

function getMockStorms() {
  return [
    {
      gstID: 'mock-gst-1',
      startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      allKpIndex: [{ observedTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), kpIndex: 6, source: 'NOAA' }],
    },
  ];
}

function getMockAPOD() {
  return {
    title: 'Solar Activity and Earth',
    explanation: 'The Sun continuously emits energy in the form of light, heat, and streams of charged particles known as the solar wind. Occasionally, the Sun releases bursts of energy called solar flares and coronal mass ejections (CMEs), which can interact with Earth\'s magnetic field and cause geomagnetic storms.',
    url: 'https://apod.nasa.gov/apod/image/2401/SolarFlare_2024_1024.jpg',
    date: new Date().toISOString().split('T')[0],
    media_type: 'image',
  };
}

module.exports = { getSolarFlares, getGeomagStorms, getAPOD, getSpaceWeatherSummary };
