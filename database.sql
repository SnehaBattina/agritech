-- ============================================
-- AgriTech Agents - MySQL Database Setup Script
-- ============================================

CREATE DATABASE IF NOT EXISTS agritech_db;
USE agritech_db;

-- ============================================
-- Users Table (for game login)
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================
-- Game Sessions Table
-- ============================================
CREATE TABLE IF NOT EXISTS game_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard', 'very_hard') NOT NULL,
    game_type ENUM('tractor_simulation', 'quiz', 'weather_match', 'tractor_decision', 'smart_farm', 'mario') NOT NULL,
    score INT DEFAULT 0,
    max_score INT DEFAULT 100,
    completed BOOLEAN DEFAULT FALSE,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- Quiz Questions Table
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_option ENUM('a', 'b', 'c', 'd') NOT NULL,
    difficulty ENUM('easy', 'medium', 'hard', 'very_hard') NOT NULL,
    category ENUM('space_weather', 'agriculture', 'combined') NOT NULL,
    explanation TEXT,
    points INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Quiz Answers Table
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_answers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    question_id INT NOT NULL,
    selected_option ENUM('a', 'b', 'c', 'd') NOT NULL,
    is_correct BOOLEAN NOT NULL,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES quiz_questions(id) ON DELETE CASCADE
);

-- ============================================
-- Tractor Game Scenarios Table
-- ============================================
CREATE TABLE IF NOT EXISTS tractor_scenarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    correct_option ENUM('a', 'b', 'c') NOT NULL,
    explanation TEXT,
    difficulty ENUM('easy', 'medium', 'hard', 'very_hard') NOT NULL,
    points INT DEFAULT 20,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- Tractor Game Decisions Table
-- ============================================
CREATE TABLE IF NOT EXISTS tractor_decisions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    scenario_id INT NOT NULL,
    selected_option ENUM('a', 'b', 'c') NOT NULL,
    is_correct BOOLEAN NOT NULL,
    decided_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES game_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (scenario_id) REFERENCES tractor_scenarios(id) ON DELETE CASCADE
);

-- ============================================
-- NASA Data Cache Table
-- ============================================
CREATE TABLE IF NOT EXISTS nasa_data_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    data_type VARCHAR(50) NOT NULL,
    data_json LONGTEXT NOT NULL,
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- ============================================
-- Leaderboard View
-- ============================================
CREATE OR REPLACE VIEW leaderboard AS
SELECT 
    u.username,
    gs.difficulty,
    gs.game_type,
    gs.score,
    gs.max_score,
    ROUND((gs.score / gs.max_score) * 100, 2) AS percentage,
    gs.completed_at
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
WHERE gs.completed = TRUE
ORDER BY gs.score DESC;

-- ============================================
-- Seed: Quiz Questions
-- ============================================
INSERT INTO quiz_questions (question, option_a, option_b, option_c, option_d, correct_option, difficulty, category, explanation, points) VALUES
-- Easy
('What is a solar flare?', 
 'A burst of energy from the Sun', 
 'A type of comet', 
 'An asteroid explosion', 
 'A tornado on Earth', 
 'a', 'easy', 'space_weather', 
 'Solar flares are intense bursts of radiation from the Sun that can affect satellites and GPS systems.',
 10),
('What does GPS stand for?', 
 'Global Positioning System', 
 'General Power Source', 
 'Geomagnetic Pulse Signal', 
 'Ground Patrol Sensor', 
 'a', 'easy', 'agriculture', 
 'GPS stands for Global Positioning System, which modern tractors use for precision farming.',
 10),
('Which technology helps farmers water crops automatically?', 
 'Smart irrigation systems', 
 'Solar panels', 
 'Weather balloons', 
 'Radio towers', 
 'a', 'easy', 'agriculture', 
 'Smart irrigation systems use sensors to water crops only when needed, saving water.',
 10),
-- Medium
('How do geomagnetic storms affect GPS-guided tractors?', 
 'They make tractors faster', 
 'They can disrupt GPS signals causing tractors to malfunction', 
 'They have no effect on tractors', 
 'They improve fuel efficiency', 
 'b', 'medium', 'combined', 
 'Geomagnetic storms can disrupt GPS signals, potentially causing GPS-guided farm machinery to operate incorrectly.',
 20),
('What is a Coronal Mass Ejection (CME)?', 
 'A type of fertilizer', 
 'A cloud of plasma released from the Sun', 
 'A farming machine component', 
 'A type of satellite', 
 'b', 'medium', 'space_weather', 
 'CMEs are large releases of plasma and magnetic field from the solar corona that can cause geomagnetic storms.',
 20),
('What is precision agriculture?', 
 'Farming without technology', 
 'Using GPS and sensors to optimize farming practices', 
 'Farming only organic crops', 
 'Using satellites for weather prediction only', 
 'b', 'medium', 'agriculture', 
 'Precision agriculture uses GPS, sensors, and data analytics to optimize crop yields and reduce waste.',
 20),
-- Hard
('Which NASA scale measures solar flare intensity?', 
 'Richter Scale', 
 'GOES X-ray scale (A, B, C, M, X classes)', 
 'Beaufort Scale', 
 'Kelvin Scale', 
 'b', 'hard', 'space_weather', 
 'NASA uses the GOES X-ray scale with classes A, B, C, M, and X to measure solar flare intensity.',
 30),
('What backup system should farms use when GPS fails during a solar storm?', 
 'Stop all farming operations', 
 'Switch to manual control and local navigation methods', 
 'Use more satellites', 
 'Wait for the storm to pass without any action', 
 'b', 'hard', 'combined', 
 'Farms should have manual control backup systems and alternative navigation methods when GPS is disrupted.',
 30),
-- Very Hard
('How do Faraday cages protect agricultural IoT sensors during solar storms?', 
 'By providing extra power', 
 'By blocking external electromagnetic fields', 
 'By increasing signal strength', 
 'By cooling the electronics', 
 'b', 'very_hard', 'combined', 
 'Faraday cages shield electronics from electromagnetic interference by blocking external electromagnetic fields.',
 50),
('What is the Kp index and why does it matter for agriculture?', 
 'A crop yield measurement index', 
 'A measure of geomagnetic storm intensity affecting GPS precision', 
 'A soil quality measurement', 
 'A rainfall prediction index', 
 'b', 'very_hard', 'space_weather', 
 'The Kp index measures geomagnetic storm intensity on a 0-9 scale; higher values mean more GPS disruption for precision agriculture.',
 50);

-- ============================================
-- Seed: Tractor Scenarios
-- ============================================
INSERT INTO tractor_scenarios (title, description, event_type, option_a, option_b, option_c, correct_option, explanation, difficulty, points) VALUES
('Solar Storm Alert!', 
 'Your GPS-guided tractor is in the middle of plowing a field. A solar storm warning has just been issued. The GPS signal is becoming unstable. What do you do?',
 'gps_disruption',
 'Stop the tractor immediately and wait', 
 'Switch to manual control mode', 
 'Ignore the warning and continue', 
 'b',
 'Switching to manual control is the safest option. Stopping may leave the tractor in a bad position, and continuing with unstable GPS risks damaging crops.',
 'easy', 20),

('Smart Irrigation Failure', 
 'A geomagnetic storm has disrupted your smart irrigation sensors. Half your sensors show incorrect readings. Your crops need water. What is the best action?',
 'sensor_failure',
 'Water all crops at maximum level', 
 'Turn off irrigation completely', 
 'Switch to scheduled manual irrigation based on crop needs',
 'c',
 'Manual irrigation based on known crop water requirements is safest when sensors are unreliable.',
 'medium', 30),

('Drone Navigation Error', 
 'Your agricultural drone is surveying crops when a solar flare hits. The drone\'s GPS starts giving wrong coordinates. The drone is flying 50 meters above ground.',
 'drone_gps_loss',
 'Activate return-to-home using backup compass navigation', 
 'Let the drone continue its route', 
 'Cut drone power immediately',
 'a',
 'Return-to-home using compass is safest. Letting it continue risks crop damage; cutting power risks drone crash.',
 'hard', 40),

('Satellite Communication Down', 
 'During a severe solar storm, your farm\'s satellite internet goes down. Your automated planting system cannot receive updates. Seeds are ready to be planted today.',
 'communication_failure',
 'Delay planting until satellite is restored', 
 'Use pre-downloaded planting maps and proceed manually', 
 'Plant randomly without guidance',
 'b',
 'Using pre-downloaded maps maintains efficiency. Delaying may miss optimal planting windows; random planting wastes resources.',
 'very_hard', 50);

-- ============================================
-- NOTE: Create demo user by registering on the website
-- or use the helper below (password is plain, server hashes it)
-- ============================================
-- To add a demo user, register via the app or run:
-- (hash generated at runtime by the server)

-- ============================================
-- Indexes for performance
-- ============================================
CREATE INDEX idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_completed ON game_sessions(completed);
CREATE INDEX idx_quiz_questions_difficulty ON quiz_questions(difficulty);
CREATE INDEX idx_quiz_answers_session_id ON quiz_answers(session_id);
CREATE INDEX idx_nasa_cache_type ON nasa_data_cache(data_type);

SELECT 'Database setup complete!' AS status;
