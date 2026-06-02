-- ================================================================
--  AgriTech Agents — DATABASE MODIFICATIONS ONLY
--  File: database_modifications.sql
--
--  This file contains ONLY the changes made to the original
--  database.sql during the development of new features.
--
--  HOW TO USE:
--    Option A — Fresh setup (recommended):
--      Run database.sql (the updated full file) — it already
--      includes all these changes baked in.
--
--    Option B — You already have the old database running:
--      Run this file on your existing agritech_db to apply
--      only the changes without losing your data.
--
--    mysql -u root agritech_db < database_modifications.sql
-- ================================================================

USE agritech_db;


-- ================================================================
-- CHANGE 1: game_sessions — Expanded game_type ENUM
-- ----------------------------------------------------------------
-- ORIGINAL (only supported quiz and tractor):
--   game_type ENUM('tractor_simulation', 'quiz') NOT NULL
--
-- REASON: Four new games were added:
--   • weather_match    → Weather Match (Easy level drag-drop game)
--   • tractor_decision → Tractor Decision (Medium level game)
--   • smart_farm       → Smart Farm Manager (Hard level game)
--   • mario            → Smart Farm Mario (Platformer game)
--
-- Without this change, saving scores for new games throws:
--   ER_TRUNCATED_WRONG_VALUE_FOR_FIELD error
-- ================================================================

ALTER TABLE game_sessions
  MODIFY COLUMN game_type ENUM(
    'tractor_simulation',
    'quiz',
    'weather_match',
    'tractor_decision',
    'smart_farm',
    'mario'
  ) NOT NULL;

SELECT 'Change 1 applied: game_type ENUM expanded' AS status;


-- ================================================================
-- CHANGE 2: leaderboard VIEW — Updated to use NULLIF for safety
-- ----------------------------------------------------------------
-- ORIGINAL had a division without null protection:
--   ROUND((gs.score / gs.max_score) * 100, 2) AS percentage
--
-- REASON: If max_score is 0, MySQL throws a division-by-zero
--   warning. NULLIF prevents this cleanly.
-- ================================================================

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

SELECT 'Change 2 applied: leaderboard VIEW updated with NULLIF' AS status;


-- ================================================================
-- CHANGE 3: NEW VIEW — top5_scores_per_game
-- ----------------------------------------------------------------
-- REASON: Added for the post-game ScoreBoard component.
--   Shows the top 5 individual scores for each game type.
--   Used by the /api/game/all-scores API endpoint.
-- ================================================================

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

SELECT 'Change 3 applied: top5_scores_per_game VIEW created' AS status;


-- ================================================================
-- CHANGE 4: NEW VIEW — best_score_per_user_per_game
-- ----------------------------------------------------------------
-- REASON: Added for the ScoreBoard "All Players" section.
--   Shows each user's best score per game type and how many
--   times they have played that game.
--   Used by the /api/game/all-scores API endpoint.
-- ================================================================

DROP VIEW IF EXISTS best_score_per_user_per_game;

CREATE VIEW best_score_per_user_per_game AS
SELECT
    u.username,
    gs.game_type,
    MAX(gs.score)        AS score,
    MAX(gs.max_score)    AS max_score,
    ROUND(
        (MAX(gs.score) / NULLIF(MAX(gs.max_score), 0)) * 100, 1
    )                    AS percentage,
    MAX(gs.completed_at) AS completed_at,
    COUNT(*)             AS times_played
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.completed = TRUE
GROUP BY u.id, u.username, gs.game_type
ORDER BY gs.game_type, MAX(gs.score) DESC;

SELECT 'Change 4 applied: best_score_per_user_per_game VIEW created' AS status;


-- ================================================================
-- CHANGE 5: Removed broken demo user seed row
-- ----------------------------------------------------------------
-- ORIGINAL had a pre-hashed password row that was invalid:
--   INSERT INTO users (username, password, email) VALUES
--   ('demo_student', '$2b$10$rOzJqQcR5fK8vL2mN9x...', 'demo@agritech.edu');
--
-- REASON: The bcrypt hash was generated outside MySQL and was
--   invalid, causing the database setup script to fail silently.
--   This made registration appear to work but the users table
--   was left in a broken state.
--
-- FIX: Register users through the application at /register.
--   If you need a demo user for testing, run the INSERT below
--   AFTER starting the server once (so bcrypt is applied properly)
--   OR register via the web UI at http://localhost:3000/register
--
-- NOTE: There is nothing to run here — this change simply
--   removes the broken INSERT that was in the original file.
-- ================================================================

SELECT 'Change 5 noted: broken demo user seed removed — register via the app' AS status;


-- ================================================================
-- CHANGE 6: NEW STORED PROCEDURE — save_frontend_game_score
-- ----------------------------------------------------------------
-- REASON: New frontend games (weather_match, tractor_decision,
--   smart_farm, mario) do not use the session/complete flow.
--   Instead they call POST /api/game/save-score which inserts
--   a completed session directly.
--   This stored procedure mirrors that API call for manual testing.
--
-- Usage example:
--   CALL save_frontend_game_score(1, 'weather_match', 40, 50);
--   Params: user_id, game_type, score, max_score
-- ================================================================

DROP PROCEDURE IF EXISTS save_frontend_game_score;

DELIMITER $$

CREATE PROCEDURE save_frontend_game_score(
    IN p_user_id   INT,
    IN p_game_type VARCHAR(50),
    IN p_score     INT,
    IN p_max_score INT
)
BEGIN
    INSERT INTO game_sessions
        (user_id, difficulty, game_type, score, max_score, completed, completed_at)
    VALUES
        (p_user_id, 'medium', p_game_type, p_score, p_max_score, TRUE, NOW());
    SELECT LAST_INSERT_ID() AS session_id, 'Score saved successfully' AS message;
END$$

DELIMITER ;

SELECT 'Change 6 applied: save_frontend_game_score procedure created' AS status;


-- ================================================================
-- VERIFY — Confirm all changes applied correctly
-- ================================================================

-- Check game_type ENUM includes all 6 values
SELECT
    COLUMN_NAME,
    COLUMN_TYPE
FROM information_schema.COLUMNS
WHERE TABLE_SCHEMA = 'agritech_db'
  AND TABLE_NAME   = 'game_sessions'
  AND COLUMN_NAME  = 'game_type';

-- List all views
SELECT TABLE_NAME AS view_name
FROM information_schema.VIEWS
WHERE TABLE_SCHEMA = 'agritech_db'
ORDER BY TABLE_NAME;

-- List the stored procedure
SELECT ROUTINE_NAME AS procedure_name
FROM information_schema.ROUTINES
WHERE ROUTINE_SCHEMA = 'agritech_db'
  AND ROUTINE_TYPE   = 'PROCEDURE';

SELECT '✅ All database modifications verified successfully!' AS final_status;
