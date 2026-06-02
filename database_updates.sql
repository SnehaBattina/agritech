-- ============================================================
-- AgriTech Agents — NEW SQL UPDATES
-- Run this file AFTER the original database.sql
-- ============================================================
-- This file contains all SQL changes added during development:
--   1. ALTER game_sessions to support new game types
--   2. New leaderboard views for scoreboard feature
--   3. Queries used by the /api/game/all-scores endpoint
--   4. Queries used by the /api/game/save-score endpoint
--   5. Helpful test/verify queries at the bottom
-- ============================================================

USE agritech_db;


-- ============================================================
-- 1. ALTER game_sessions TABLE
--    The original table only had: 'tractor_simulation', 'quiz'
--    New games added: weather_match, tractor_decision,
--                     smart_farm, mario
-- ============================================================

ALTER TABLE game_sessions
  MODIFY COLUMN game_type ENUM(
    'tractor_simulation',
    'quiz',
    'weather_match',
    'tractor_decision',
    'smart_farm',
    'mario'
  ) NOT NULL;


-- ============================================================
-- 2. UPDATE leaderboard VIEW
--    The original view only covered quiz/tractor_simulation.
--    Replace it to include all new game types.
-- ============================================================

DROP VIEW IF EXISTS leaderboard;

CREATE VIEW leaderboard AS
SELECT
    u.username,
    gs.difficulty,
    gs.game_type,
    gs.score,
    gs.max_score,
    ROUND((gs.score / NULLIF(gs.max_score, 0)) * 100, 2) AS percentage,
    gs.completed_at
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.completed = TRUE
ORDER BY gs.score DESC;


-- ============================================================
-- 3. NEW VIEW: top5_scores_per_game
--    Returns the top 5 individual scores for every game type.
--    Used by the ScoreBoard modal "Top 5 Scores" section.
-- ============================================================

DROP VIEW IF EXISTS top5_scores_per_game;

CREATE VIEW top5_scores_per_game AS
SELECT
    u.username,
    gs.game_type,
    gs.score,
    gs.max_score,
    ROUND((gs.score / NULLIF(gs.max_score, 0)) * 100, 1) AS percentage,
    gs.completed_at
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.completed = TRUE
ORDER BY gs.game_type, gs.score DESC;


-- ============================================================
-- 4. NEW VIEW: best_score_per_user_per_game
--    Returns each user's BEST score per game type, plus
--    how many times they have played that game.
--    Used by the ScoreBoard modal "All Players" section.
-- ============================================================

DROP VIEW IF EXISTS best_score_per_user_per_game;

CREATE VIEW best_score_per_user_per_game AS
SELECT
    u.username,
    gs.game_type,
    MAX(gs.score)          AS score,
    MAX(gs.max_score)      AS max_score,
    ROUND(
      (MAX(gs.score) / NULLIF(MAX(gs.max_score), 0)) * 100, 1
    )                      AS percentage,
    MAX(gs.completed_at)   AS completed_at,
    COUNT(*)               AS times_played
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.completed = TRUE
GROUP BY u.id, u.username, gs.game_type
ORDER BY gs.game_type, MAX(gs.score) DESC;


-- ============================================================
-- 5. NEW STORED PROCEDURE: save_frontend_game_score
--    Equivalent to the /api/game/save-score endpoint.
--    Inserts a completed session for frontend-only games
--    (weather_match, tractor_decision, smart_farm, mario).
--
--    Usage:
--      CALL save_frontend_game_score(1, 'weather_match', 40, 50);
--      -- Params: user_id, game_type, score, max_score
-- ============================================================

DROP PROCEDURE IF EXISTS save_frontend_game_score;

DELIMITER $$

CREATE PROCEDURE save_frontend_game_score(
    IN p_user_id    INT,
    IN p_game_type  VARCHAR(50),
    IN p_score      INT,
    IN p_max_score  INT
)
BEGIN
    INSERT INTO game_sessions
        (user_id, difficulty, game_type, score, max_score, completed, completed_at)
    VALUES
        (p_user_id, 'medium', p_game_type, p_score, p_max_score, TRUE, NOW());
END$$

DELIMITER ;


-- ============================================================
-- 6. SAMPLE QUERIES — same SQL used by the Node.js API
-- ============================================================

-- ── GET TOP 5 scores for a specific game type ────────────────
-- (Used by /api/game/all-scores?game_type=weather_match)
SELECT
    u.username,
    gs.score,
    gs.max_score,
    ROUND((gs.score / NULLIF(gs.max_score, 0)) * 100, 1) AS percentage,
    gs.completed_at
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.game_type = 'weather_match'    -- change game type as needed
  AND gs.completed = TRUE
ORDER BY gs.score DESC
LIMIT 5;


-- ── GET ALL USERS' best score for a specific game type ───────
-- (Used by /api/game/all-scores?game_type=weather_match)
SELECT
    u.username,
    MAX(gs.score)          AS score,
    MAX(gs.max_score)      AS max_score,
    ROUND(
      (MAX(gs.score) / NULLIF(MAX(gs.max_score), 0)) * 100, 1
    )                      AS percentage,
    MAX(gs.completed_at)   AS completed_at,
    COUNT(*)               AS times_played
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.game_type = 'weather_match'    -- change game type as needed
  AND gs.completed = TRUE
GROUP BY u.id, u.username
ORDER BY MAX(gs.score) DESC;


-- ── SAVE a score for a frontend game (save-score endpoint) ───
-- (Used by /api/game/save-score)
-- Replace ? values with actual data:
INSERT INTO game_sessions
    (user_id, difficulty, game_type, score, max_score, completed, completed_at)
VALUES
    (1, 'medium', 'weather_match', 40, 50, TRUE, NOW());


-- ── GET leaderboard (general, all game types) ────────────────
SELECT *
FROM leaderboard
LIMIT 10;


-- ── GET leaderboard filtered by game type ────────────────────
SELECT *
FROM leaderboard
WHERE game_type = 'weather_match'
LIMIT 10;


-- ── VERIFY all new game types are accepted ───────────────────
SELECT DISTINCT game_type
FROM game_sessions
ORDER BY game_type;


-- ── COUNT total sessions per game type ───────────────────────
SELECT
    game_type,
    COUNT(*)                          AS total_sessions,
    COUNT(CASE WHEN completed THEN 1 END) AS completed_sessions,
    MAX(score)                        AS highest_score,
    ROUND(AVG(score), 1)              AS avg_score
FROM game_sessions
GROUP BY game_type
ORDER BY game_type;


-- ============================================================
-- Done. All new SQL changes have been applied.
-- ============================================================
SELECT 'New SQL updates applied successfully!' AS status;
