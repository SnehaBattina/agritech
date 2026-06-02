const express = require('express');
const router = express.Router();
const { getSolarFlares, getGeomagStorms, getAPOD, getSpaceWeatherSummary } = require('../controllers/nasaController');

router.get('/solar-flares', getSolarFlares);
router.get('/geomag-storms', getGeomagStorms);
router.get('/apod', getAPOD);
router.get('/space-weather-summary', getSpaceWeatherSummary);

module.exports = router;
