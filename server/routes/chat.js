const express = require('express');
const router = express.Router();
const { chat } = require('../controllers/chatController');

// Public route — no auth required, no external API
router.post('/message', chat);

module.exports = router;
