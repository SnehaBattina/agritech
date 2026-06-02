const { pool } = require('../config/db');

// Get quiz questions by difficulty
const getQuizQuestions = async (req, res) => {
  try {
    const { difficulty = 'easy', limit = 5 } = req.query;
    const [questions] = await pool.query(
      'SELECT id, question, option_a, option_b, option_c, option_d, points, category FROM quiz_questions WHERE difficulty = ? ORDER BY RAND() LIMIT ?',
      [difficulty, parseInt(limit)]
    );
    res.json({ success: true, questions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get tractor scenarios by difficulty
const getTractorScenarios = async (req, res) => {
  try {
    const { difficulty = 'easy' } = req.query;
    const [scenarios] = await pool.query(
      'SELECT id, title, description, event_type, option_a, option_b, option_c, points FROM tractor_scenarios WHERE difficulty = ?',
      [difficulty]
    );
    res.json({ success: true, scenarios });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Start a new game session
const startSession = async (req, res) => {
  try {
    const { difficulty, game_type } = req.body;
    const userId = req.user.id;

    const [result] = await pool.query(
      'INSERT INTO game_sessions (user_id, difficulty, game_type) VALUES (?, ?, ?)',
      [userId, difficulty, game_type]
    );

    res.json({
      success: true,
      session_id: result.insertId,
      message: 'Game session started',
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Submit quiz answer
const submitQuizAnswer = async (req, res) => {
  try {
    const { session_id, question_id, selected_option } = req.body;

    // Get correct answer
    const [questions] = await pool.query(
      'SELECT correct_option, points, explanation FROM quiz_questions WHERE id = ?',
      [question_id]
    );

    if (questions.length === 0) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const question = questions[0];
    const is_correct = selected_option === question.correct_option;
    const points_earned = is_correct ? question.points : 0;

    // Save answer
    await pool.query(
      'INSERT INTO quiz_answers (session_id, question_id, selected_option, is_correct) VALUES (?, ?, ?, ?)',
      [session_id, question_id, selected_option, is_correct]
    );

    // Update session score
    if (is_correct) {
      await pool.query(
        'UPDATE game_sessions SET score = score + ? WHERE id = ?',
        [points_earned, session_id]
      );
    }

    res.json({
      success: true,
      is_correct,
      correct_option: question.correct_option,
      explanation: question.explanation,
      points_earned,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Submit tractor scenario decision
const submitTractorDecision = async (req, res) => {
  try {
    const { session_id, scenario_id, selected_option } = req.body;

    const [scenarios] = await pool.query(
      'SELECT correct_option, points, explanation FROM tractor_scenarios WHERE id = ?',
      [scenario_id]
    );

    if (scenarios.length === 0) {
      return res.status(404).json({ success: false, message: 'Scenario not found' });
    }

    const scenario = scenarios[0];
    const is_correct = selected_option === scenario.correct_option;
    const points_earned = is_correct ? scenario.points : 0;

    await pool.query(
      'INSERT INTO tractor_decisions (session_id, scenario_id, selected_option, is_correct) VALUES (?, ?, ?, ?)',
      [session_id, scenario_id, selected_option, is_correct]
    );

    if (is_correct) {
      await pool.query(
        'UPDATE game_sessions SET score = score + ? WHERE id = ?',
        [points_earned, session_id]
      );
    }

    res.json({
      success: true,
      is_correct,
      correct_option: scenario.correct_option,
      explanation: scenario.explanation,
      points_earned,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Complete a game session and get scorecard
const completeSession = async (req, res) => {
  try {
    const { session_id } = req.body;
    const userId = req.user.id;

    // Update session as completed
    await pool.query(
      'UPDATE game_sessions SET completed = TRUE, completed_at = NOW(), max_score = (SELECT COALESCE(SUM(points),100) FROM quiz_questions WHERE difficulty = (SELECT difficulty FROM game_sessions WHERE id = ?)) WHERE id = ? AND user_id = ?',
      [session_id, session_id, userId]
    );

    // Get session summary
    const [sessions] = await pool.query(
      `SELECT gs.*, u.username,
        (SELECT COUNT(*) FROM quiz_answers WHERE session_id = gs.id AND is_correct = 1) as correct_answers,
        (SELECT COUNT(*) FROM quiz_answers WHERE session_id = gs.id) as total_answers,
        (SELECT COUNT(*) FROM tractor_decisions WHERE session_id = gs.id AND is_correct = 1) as correct_decisions,
        (SELECT COUNT(*) FROM tractor_decisions WHERE session_id = gs.id) as total_decisions
       FROM game_sessions gs
       JOIN users u ON gs.user_id = u.id
       WHERE gs.id = ?`,
      [session_id]
    );

    if (sessions.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const session = sessions[0];
    const percentage = session.max_score > 0
      ? Math.round((session.score / session.max_score) * 100)
      : 0;

    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B';
    else if (percentage >= 60) grade = 'C';
    else if (percentage >= 50) grade = 'D';

    res.json({
      success: true,
      scorecard: {
        username: session.username,
        difficulty: session.difficulty,
        game_type: session.game_type,
        score: session.score,
        max_score: session.max_score,
        percentage,
        grade,
        correct_answers: session.correct_answers,
        total_answers: session.total_answers,
        correct_decisions: session.correct_decisions,
        total_decisions: session.total_decisions,
        completed_at: session.completed_at,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const { difficulty, game_type, limit = 10 } = req.query;
    let query = 'SELECT * FROM leaderboard WHERE 1=1';
    const params = [];

    if (difficulty) {
      query += ' AND difficulty = ?';
      params.push(difficulty);
    }
    if (game_type) {
      query += ' AND game_type = ?';
      params.push(game_type);
    }
    query += ' LIMIT ?';
    params.push(parseInt(limit));

    const [rows] = await pool.query(query, params);
    res.json({ success: true, leaderboard: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get user's game history
const getUserHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const [sessions] = await pool.query(
      'SELECT id, difficulty, game_type, score, max_score, completed, started_at, completed_at FROM game_sessions WHERE user_id = ? ORDER BY started_at DESC LIMIT 20',
      [userId]
    );
    res.json({ success: true, sessions });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// Save score for frontend-only games (WeatherMatch, TractorDecision, SmartFarm, Mario)
const saveScore = async (req, res) => {
  try {
    const { game_type, score, max_score } = req.body;
    const userId = req.user.id;

    const validTypes = ['weather_match', 'tractor_decision', 'smart_farm', 'mario'];
    if (!validTypes.includes(game_type)) {
      return res.status(400).json({ success: false, message: 'Invalid game type' });
    }

    const [result] = await pool.query(
      'INSERT INTO game_sessions (user_id, difficulty, game_type, score, max_score, completed, completed_at) VALUES (?, ?, ?, ?, ?, TRUE, NOW())',
      [userId, 'medium', game_type, score || 0, max_score || 100]
    );

    res.json({ success: true, session_id: result.insertId, message: 'Score saved' });
  } catch (err) {
    console.error('saveScore error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// Get ALL scores for a game type (for post-game scoreboard)
// Returns top 5 scores AND all unique user scores, sorted by score desc
const getAllScores = async (req, res) => {
  try {
    const { game_type } = req.query;

    if (!game_type) {
      return res.status(400).json({ success: false, message: 'game_type is required' });
    }

    // Top 5 best scores for this game type
    const [top5] = await pool.query(
      `SELECT u.username, gs.score, gs.max_score,
        ROUND((gs.score / NULLIF(gs.max_score, 0)) * 100, 1) AS percentage,
        gs.completed_at
       FROM game_sessions gs
       JOIN users u ON gs.user_id = u.id
       WHERE gs.game_type = ? AND gs.completed = TRUE
       ORDER BY gs.score DESC
       LIMIT 5`,
      [game_type]
    );

    // All users who have ever played this game, with their BEST score each
    const [allUsers] = await pool.query(
      `SELECT u.username,
        MAX(gs.score) AS score,
        MAX(gs.max_score) AS max_score,
        ROUND((MAX(gs.score) / NULLIF(MAX(gs.max_score), 0)) * 100, 1) AS percentage,
        MAX(gs.completed_at) AS completed_at,
        COUNT(*) AS times_played
       FROM game_sessions gs
       JOIN users u ON gs.user_id = u.id
       WHERE gs.game_type = ? AND gs.completed = TRUE
       GROUP BY u.id, u.username
       ORDER BY MAX(gs.score) DESC`,
      [game_type]
    );

    res.json({ success: true, top5, allUsers });
  } catch (err) {
    console.error('getAllScores error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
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
};


