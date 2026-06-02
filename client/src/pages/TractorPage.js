import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import ScoreBoard from '../components/ScoreBoard';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const TractorPage = () => {
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get('difficulty') || 'easy';
  const navigate = useNavigate();
  const { user } = useAuth();

  const [phase, setPhase] = useState('loading');
  const [scenarios, setScenarios] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [scorecard, setScorecard] = useState(null);
  const [stormActive, setStormActive] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);    // 120s per game
  const timerRef = useRef(null);
  const GAME_TIME = 120;

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    initGame();
    return () => { clearInterval(timerRef.current); };
  }, []);

  const initGame = async () => {
    try {
      const sessionRes = await axios.post('/api/game/session/start', {
        difficulty,
        game_type: 'tractor_simulation',
      });
      setSessionId(sessionRes.data.session_id);

      const scenRes = await axios.get(`/api/game/tractor/scenarios?difficulty=${difficulty}`);
      setScenarios(scenRes.data.scenarios);
      setPhase('intro');
    } catch {
      setError('Failed to load simulation. Please try again.');
      setPhase('error');
    }
  };

  const startScenario = () => {
    setStormActive(true);
    setPhase('playing');
    // Start countdown on first scenario
    if (!timerRef.current) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            finishGame();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
  };

  const handleDecision = async (option) => {
    if (selectedOption) return;
    setSelectedOption(option);
    const s = scenarios[currentIndex];
    try {
      const res = await axios.post('/api/game/tractor/decision', {
        session_id: sessionId,
        scenario_id: s.id,
        selected_option: option,
      });
      setFeedback(res.data);
      if (res.data.is_correct) setTotalScore(prev => prev + res.data.points_earned);
      setPhase('feedback');
      setStormActive(false);
    } catch {
      setError('Failed to submit decision');
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 >= scenarios.length) {
      finishGame();
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setFeedback(null);
      setPhase('intro');
      setStormActive(false);
    }
  };

  const finishGame = async () => {
    clearInterval(timerRef.current);
    timerRef.current = null;
    try {
      const res = await axios.post('/api/game/session/complete', { session_id: sessionId });
      setScorecard(res.data.scorecard);
      setPhase('complete');
    } catch {
      setPhase('complete');
    }
  };

  if (phase === 'loading') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="spinner" />
        <p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading simulation...</p>
      </div>
    </div>
  );

  if (phase === 'error') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ padding: 40, textAlign: 'center', maxWidth: 400 }}>
        <p style={{ color: 'var(--danger)', marginBottom: 20 }}>❌ {error}</p>
        <Link to="/games"><button className="btn btn-primary">Back to Games</button></Link>
      </div>
    </div>
  );

  if (phase === 'complete') return (
    <ScoreBoard
      gameType="tractor_simulation"
      score={totalScore}
      maxScore={scenarios.length * 20}
      username={user?.username}
      stats={[
        { label: 'Scenarios',  value: `${scenarios.length}/${scenarios.length}`, color: 'var(--neon-green)'   },
        { label: 'Difficulty', value: difficulty,                                  color: 'var(--neon-blue)'    },
        { label: 'Grade',      value: scorecard?.grade || 'B',                    color: 'var(--solar-yellow)' },
      ]}
      onPlayAgain={() => window.location.reload()}
    />
  );

  const scenario = scenarios[currentIndex];
  if (!scenario) return null;

  const options = [
    { key: 'a', label: scenario.option_a },
    { key: 'b', label: scenario.option_b },
    { key: 'c', label: scenario.option_c },
  ];

  return (
    <div className="page-content" style={{ minHeight: '100vh', padding: '100px 20px 40px' }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {/* HUD */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <span style={{ color: 'var(--text-muted)' }}>Scenario {currentIndex + 1}/{scenarios.length}</span>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {stormActive && (
              <span style={{ color: 'var(--neon-orange)', animation: 'blink 1s infinite', fontFamily: 'Orbitron', fontSize: '0.85rem' }}>
                ⚠️ SPACE STORM ACTIVE
              </span>
            )}
            <span style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', fontWeight: 700 }}>{totalScore} pts</span>
            <span style={{
              color: timeLeft <= 20 ? '#ff4757' : 'var(--solar-yellow)',
              fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.9rem',
              border: timeLeft <= 20 ? '1px solid rgba(255,71,87,0.5)' : '1px solid rgba(255,215,0,0.3)',
              padding: '4px 10px', borderRadius: 8,
              animation: timeLeft <= 10 ? 'blink 0.5s infinite' : 'none',
            }}>⏱ {timeLeft}s</span>
          </div>
        </div>

        {/* Farm simulation view */}
        <div style={{
          background: 'linear-gradient(180deg, #0a1628 0%, #0d2a1a 100%)',
          border: `2px solid ${stormActive ? 'rgba(255,107,53,0.6)' : 'var(--glass-border)'}`,
          borderRadius: 16, overflow: 'hidden', marginBottom: 24,
          boxShadow: stormActive ? '0 0 40px rgba(255,107,53,0.3)' : 'none',
          transition: 'all 0.5s',
        }}>
          {/* Sky */}
          <div style={{
            height: 100,
            background: stormActive
              ? 'linear-gradient(180deg, #1a0505 0%, #2d0a0a 100%)'
              : 'linear-gradient(180deg, #050a1a 0%, #0a1628 100%)',
            position: 'relative', display: 'flex', alignItems: 'center',
            justifyContent: 'center', transition: 'background 1s',
          }}>
            {stormActive ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', animation: 'pulse 0.5s infinite' }}>🌩️☀️🌩️</div>
                <div style={{ color: 'var(--neon-orange)', fontFamily: 'Orbitron', fontSize: '0.8rem', marginTop: 4 }}>
                  SOLAR STORM DETECTED
                </div>
              </div>
            ) : (
              <div style={{ fontSize: '2rem' }}>🌙⭐✨</div>
            )}
          </div>
          {/* Field */}
          <div style={{
            height: 80,
            background: 'linear-gradient(180deg, #1a4a1a 0%, #0d2e0d 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.5rem', letterSpacing: 8,
          }}>
            🌾🌾🌾🚜🌾🌾🌾
          </div>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {phase === 'intro' && (
            <>
              <div className="badge badge-orange" style={{ marginBottom: 16 }}>
                {scenario.event_type?.replace(/_/g, ' ')}
              </div>
              <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.2rem', color: 'var(--text-bright)', marginBottom: 12 }}>
                {scenario.title}
              </h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 24 }}>
                {scenario.description}
              </p>
              <button className="btn btn-primary btn-lg" onClick={startScenario} style={{ width: '100%' }}>
                ⚡ Trigger Event — Make Your Decision
              </button>
            </>
          )}

          {phase === 'playing' && (
            <>
              <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.1rem', color: 'var(--neon-orange)', marginBottom: 8 }}>
                ⚠️ {scenario.title}
              </h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.6 }}>
                {scenario.description}
              </p>
              <p style={{ color: 'var(--solar-yellow)', fontWeight: 600, marginBottom: 16, fontSize: '0.95rem' }}>
                What is your decision?
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {options.map(({ key, label }) => (
                  <button key={key} onClick={() => handleDecision(key)}
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: 10, padding: '14px 18px',
                      textAlign: 'left', cursor: 'pointer',
                      color: 'var(--text-bright)', display: 'flex', alignItems: 'center', gap: 12,
                      fontFamily: 'Exo 2, sans-serif', fontSize: '0.95rem',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(0,207,255,0.5)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'}
                  >
                    <span style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'rgba(0,207,255,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.8rem', fontWeight: 700, color: 'var(--neon-blue)', flexShrink: 0,
                    }}>
                      {key.toUpperCase()}
                    </span>
                    {label}
                  </button>
                ))}
              </div>
            </>
          )}

          {phase === 'feedback' && feedback && (
            <>
              <div style={{
                padding: 20,
                background: feedback.is_correct ? 'rgba(0,255,136,0.08)' : 'rgba(255,71,87,0.08)',
                border: `1px solid ${feedback.is_correct ? 'rgba(0,255,136,0.3)' : 'rgba(255,71,87,0.3)'}`,
                borderRadius: 12, marginBottom: 20,
              }}>
                <div style={{ fontSize: '1.8rem', marginBottom: 8 }}>
                  {feedback.is_correct ? '✅' : '❌'}
                </div>
                <div style={{ color: feedback.is_correct ? 'var(--neon-green)' : '#ff6b7a', fontWeight: 600, marginBottom: 8, fontFamily: 'Orbitron' }}>
                  {feedback.is_correct ? `Correct Decision! +${feedback.points_earned} pts` : 'Wrong Decision!'}
                </div>
                {feedback.explanation && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
                    {feedback.explanation}
                  </p>
                )}
              </div>
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleNext}>
                {currentIndex + 1 >= scenarios.length ? '📊 View Final Score' : 'Next Scenario →'}
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        @keyframes pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }
      `}</style>
    </div>
  );
};

export default TractorPage;
