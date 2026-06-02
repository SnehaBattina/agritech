const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  getQuizQuestions,
  getTractorScenarios,
  startSession,
  submitQuizAnswer,
  submitTractorDecision,
  completeSession,
  getLeaderboard,
  getUserHistory,
  saveScore,
  getAllScores,
} = require('../controllers/gameController');

// Public routes
router.get('/leaderboard', getLeaderboard);

// Protected routes
router.get('/quiz/questions', authMiddleware, getQuizQuestions);
router.get('/tractor/scenarios', authMiddleware, getTractorScenarios);
router.post('/session/start', authMiddleware, startSession);
router.post('/quiz/answer', authMiddleware, submitQuizAnswer);
router.post('/tractor/decision', authMiddleware, submitTractorDecision);
router.post('/session/complete', authMiddleware, completeSession);
router.get('/history', authMiddleware, getUserHistory);
router.post('/save-score', authMiddleware, saveScore);
router.get('/all-scores', getAllScores);   // public — scoreboard shown after game

module.exports = router;
