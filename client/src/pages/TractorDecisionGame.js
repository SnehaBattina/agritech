import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ScoreBoard from '../components/ScoreBoard';

// ── Event definitions ─────────────────────────────────────────
const EVENTS = [
  {
    id: 'solar_storm',
    title: '⚡ Solar Storm Detected!',
    desc: 'A powerful solar storm is disrupting your GPS signal. What do you do?',
    options: [
      { label: 'Stop tractor immediately',     points: 10, health: 0,   feedback: '✅ Correct! Stopping prevents GPS-guided crash.', correct: true  },
      { label: 'Switch to manual mode',        points: 7,  health: 0,   feedback: '✅ Good call! Manual keeps you going safely.',   correct: true  },
      { label: 'Ignore and continue',          points: 0,  health: -20, feedback: '❌ Wrong! Continuing with bad GPS damages crops.',correct: false },
    ],
  },
  {
    id: 'gps_failure',
    title: '📡 GPS Signal Lost!',
    desc: 'Your tractor\'s GPS system has completely failed due to a geomagnetic storm.',
    options: [
      { label: 'Activate offline map mode',    points: 10, health: 0,   feedback: '✅ Perfect! Offline maps keep operations running.', correct: true  },
      { label: 'Continue on last known path',  points: 5,  health: -10, feedback: '⚠️ Risky! Partial credit — monitor carefully.',    correct: false },
      { label: 'Shut down all systems',        points: 0,  health: -15, feedback: '❌ Too drastic! You lose time and crop coverage.',  correct: false },
    ],
  },
  {
    id: 'signal_loss',
    title: '🛰️ Satellite Signal Lost!',
    desc: 'Communication satellite disrupted. Your remote monitoring is offline.',
    options: [
      { label: 'Switch to cellular backup',    points: 10, health: 0,   feedback: '✅ Smart! Cellular backup keeps you connected.',  correct: true  },
      { label: 'Continue without monitoring',  points: 0,  health: -15, feedback: '❌ Risky! You can\'t detect crop issues now.',   correct: false },
      { label: 'Return to base',               points: 5,  health: -5,  feedback: '⚠️ Safe but costly — loses farming time.',       correct: false },
    ],
  },
  {
    id: 'cme_warning',
    title: '🌩️ CME Alert Issued!',
    desc: 'A Coronal Mass Ejection is incoming in 30 minutes. Prep your farm!',
    options: [
      { label: 'Enable surge protection & backup', points: 10, health: 5,  feedback: '✅ Excellent! Full protection activated.',          correct: true  },
      { label: 'Ignore — might not hit Earth',     points: 0,  health: -25,feedback: '❌ CMEs are serious — equipment got damaged!',     correct: false },
      { label: 'Only protect machinery',           points: 5,  health: -5, feedback: '⚠️ Partial — sensors were still exposed.',         correct: false },
    ],
  },
  {
    id: 'radio_blackout',
    title: '📻 Radio Blackout!',
    desc: 'HF radio communication is down. Your drone lost its control signal.',
    options: [
      { label: 'Activate drone return-to-home',   points: 10, health: 0,  feedback: '✅ Correct! Return-to-home is the safest option.', correct: true  },
      { label: 'Let drone continue its route',    points: 0,  health: -20,feedback: '❌ Without signal the drone may crash into crops!', correct: false },
      { label: 'Cut drone power remotely',        points: 3,  health: -10,feedback: '⚠️ Drone crash landed — some crop damage.',         correct: false },
    ],
  },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── Component ─────────────────────────────────────────────────
const TractorDecisionGame = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase]           = useState('intro'); // intro | playing | event | feedback | gameover | win
  const [queue, setQueue]           = useState([]);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [score, setScore]           = useState(0);
  const [health, setHealth]         = useState(100);
  const [round, setRound]           = useState(0);
  const [feedback, setFeedback]     = useState(null);
  const [tractorPos, setTractorPos] = useState(10);   // % left
  const [stormActive, setStormActive] = useState(false);
  const [gameTimeLeft, setGameTimeLeft] = useState(90);
  const tractorRef  = useRef(null);
  const eventRef    = useRef(null);
  const countdownRef = useRef(null);
  const TOTAL_ROUNDS = 5;
  const GAME_TIME_LIMIT = 90; // 90 seconds

  const moveTractor = useCallback(() => {
    tractorRef.current = setInterval(() => {
      setTractorPos(p => {
        if (p >= 80) return 10;
        return p + 0.4;
      });
    }, 50);
  }, []);

  const triggerNextEvent = useCallback((q) => {
    if (q.length === 0) { setPhase('win'); return; }
    const ev = q[0];
    setCurrentEvent(ev);
    setStormActive(true);
    clearInterval(tractorRef.current);
    setPhase('event');
  }, []);

  const startGame = () => {
    const q = shuffle(EVENTS).slice(0, TOTAL_ROUNDS);
    setQueue(q);
    setScore(0); setHealth(100); setRound(0); setFeedback(null);
    setGameTimeLeft(GAME_TIME_LIMIT);
    setPhase('playing');
    moveTractor();

    // Start global countdown
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setGameTimeLeft(t => {
        if (t <= 1) {
          clearInterval(countdownRef.current);
          clearInterval(tractorRef.current);
          clearTimeout(eventRef.current);
          setPhase('win'); // time up → show whatever score earned
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    // first event after 3s
    eventRef.current = setTimeout(() => triggerNextEvent(q), 3000);
  };

  const handleChoice = (option) => {
    clearTimeout(eventRef.current);
    const newHealth = Math.min(100, Math.max(0, health + option.health));
    const newScore  = score + option.points;
    setHealth(newHealth);
    setScore(newScore);
    setFeedback({ text: option.feedback, correct: option.correct, points: option.points });
    setStormActive(false);
    setPhase('feedback');

    if (newHealth <= 0) {
      clearInterval(countdownRef.current);
      setTimeout(() => setPhase('gameover'), 2000);
      return;
    }

    setTimeout(() => {
      const newQueue = queue.slice(1);
      const newRound = round + 1;
      setQueue(newQueue);
      setRound(newRound);
      setFeedback(null);

      if (newRound >= TOTAL_ROUNDS || newQueue.length === 0) {
        clearInterval(countdownRef.current);
        setPhase('win');
        return;
      }

      setPhase('playing');
      moveTractor();
      eventRef.current = setTimeout(() => triggerNextEvent(newQueue), 2500);
    }, 2200);
  };

  useEffect(() => () => {
    clearInterval(tractorRef.current);
    clearTimeout(eventRef.current);
    clearInterval(countdownRef.current);
  }, []);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: { pathname: '/games/tractor-decision' }, message: 'Please login to play games.' } });
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) return null;

  const healthColor = health > 60 ? 'var(--neon-green)' : health > 30 ? 'var(--solar-yellow)' : '#ff4757';

  // ── Screens ───────────────────────────────────────────────
  if (phase === 'intro') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ padding: 48, maxWidth: 480, textAlign: 'center' }}>
        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🚜</div>
        <div className="badge badge-yellow" style={{ marginBottom: 16 }}>🟡 Medium Level</div>
        <h1 style={{ fontFamily: 'Orbitron', fontSize: '1.6rem', color: 'var(--solar-yellow)', marginBottom: 12 }}>
          Tractor Decision
        </h1>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 24 }}>
          Your GPS-guided tractor is working in the field. Space weather events will strike —
          you must make the <strong style={{ color: 'var(--text-bright)' }}>right decisions</strong> to protect your farm and keep your health bar above zero!
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28, fontSize: '0.85rem' }}>
          {[
            ['✅ Correct decision', '+10 pts'],
            ['⚠️ Partial correct', '+5 pts'],
            ['❌ Wrong decision', '-10–25 HP'],
            ['💔 Health = 0', 'Game Over'],
          ].map(([k, v], i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '10px 12px', textAlign: 'left' }}>
              <div style={{ color: 'var(--text-bright)', fontSize: '0.82rem' }}>{k}</div>
              <div style={{ color: 'var(--neon-blue)', fontFamily: 'Orbitron', fontSize: '0.9rem', fontWeight: 700 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={startGame}>🚀 Start Game</button>
          <Link to="/games"><button className="btn btn-outline btn-lg">← Back</button></Link>
        </div>
      </div>
    </div>
  );

  if (phase === 'gameover') {
    axios.post('/api/game/save-score', { game_type: 'tractor_decision', score, max_score: TOTAL_ROUNDS * 10 }).catch(() => {});
    return (
      <ScoreBoard
        gameType="tractor_decision"
        score={score}
        maxScore={TOTAL_ROUNDS * 10}
        username={user.username}
        stats={[
          { label: 'Farm Health', value: `${health}%`,  color: '#ff4757' },
          { label: 'Rounds Done', value: `${round}/${TOTAL_ROUNDS}`, color: 'var(--neon-blue)' },
          { label: 'Result',      value: 'Farm Destroyed 💔', color: '#ff4757' },
        ]}
        onPlayAgain={startGame}
      />
    );
  }

  if (phase === 'win') {
    axios.post('/api/game/save-score', { game_type: 'tractor_decision', score, max_score: TOTAL_ROUNDS * 10 }).catch(() => {});
    return (
      <ScoreBoard
        gameType="tractor_decision"
        score={score}
        maxScore={TOTAL_ROUNDS * 10}
        username={user.username}
        stats={[
          { label: 'Farm Health', value: `${health}%`,  color: healthColor },
          { label: 'Rounds',      value: `${round}/${TOTAL_ROUNDS}`, color: 'var(--neon-blue)' },
          { label: 'Grade',       value: score >= 45 ? 'A+' : score >= 35 ? 'A' : score >= 25 ? 'B' : 'C', color: 'var(--solar-yellow)' },
          { label: 'Time Left',   value: `${gameTimeLeft}s`, color: 'var(--neon-green)' },
        ]}
        onPlayAgain={startGame}
      />
    );
  }

  // ── Main game screen ───────────────────────────────────────
  return (
    <div className="page-content" style={{ minHeight: '100vh', padding: '84px 20px 40px' }}>
      <style>{`
        @keyframes tractorMove { from{} to{} }
        @keyframes stormFlash { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes slideDown { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
      `}</style>

      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        {/* HUD */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div className="card" style={{ padding: '10px 18px', flex: 1, minWidth: 100 }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>SCORE</div>
            <div style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.2rem' }}>{score}</div>
          </div>
          <div className="card" style={{ padding: '10px 18px', flex: 2, minWidth: 180 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>FARM HEALTH</span>
              <span style={{ color: healthColor, fontSize: '0.7rem', fontWeight: 700 }}>{health}%</span>
            </div>
            <div style={{ height: 10, background: 'rgba(255,255,255,0.08)', borderRadius: 5 }}>
              <div style={{
                height: '100%', borderRadius: 5,
                width: `${health}%`, background: healthColor,
                transition: 'width 0.4s ease, background 0.4s ease',
              }} />
            </div>
          </div>
          <div className="card" style={{ padding: '10px 18px', flex: 1, minWidth: 100 }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>ROUND</div>
            <div style={{ color: 'var(--neon-blue)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.2rem' }}>{round}/{TOTAL_ROUNDS}</div>
          </div>
          <div className="card" style={{ padding: '10px 18px', flex: 1, minWidth: 90, border: gameTimeLeft <= 15 ? '2px solid rgba(255,71,87,0.7)' : 'none' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>TIME LEFT</div>
            <div style={{ color: gameTimeLeft <= 15 ? '#ff4757' : 'var(--solar-yellow)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.2rem' }}>{gameTimeLeft}s</div>
          </div>
          {stormActive && (
            <div style={{
              background: 'rgba(255,107,53,0.15)', border: '1px solid rgba(255,107,53,0.5)',
              borderRadius: 10, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 8,
              animation: 'stormFlash 0.8s infinite',
            }}>
              <span style={{ color: 'var(--neon-orange)', fontFamily: 'Orbitron', fontSize: '0.8rem', fontWeight: 700 }}>
                ⚠️ EVENT!
              </span>
            </div>
          )}
        </div>

        {/* Field simulation */}
        <div style={{
          borderRadius: 16, overflow: 'hidden',
          border: `2px solid ${stormActive ? 'rgba(255,107,53,0.6)' : 'var(--glass-border)'}`,
          boxShadow: stormActive ? '0 0 40px rgba(255,107,53,0.25)' : 'none',
          marginBottom: 20,
          transition: 'all 0.5s',
          animation: stormActive ? 'shake 0.4s ease-in-out' : 'none',
        }}>
          {/* Sky */}
          <div style={{
            height: 80,
            background: stormActive
              ? 'linear-gradient(180deg, #2d0a00 0%, #1a0500 100%)'
              : 'linear-gradient(180deg, #050a1a 0%, #0a1628 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', transition: 'background 1s', position: 'relative',
          }}>
            {stormActive
              ? <span style={{ animation: 'stormFlash 0.5s infinite' }}>🌩️ ☀️ 🌩️ ⚡ 🌩️</span>
              : <span>🌙 ⭐ ✨ 🌟 ✨</span>
            }
          </div>
          {/* Ground / field */}
          <div style={{
            height: 70,
            background: 'linear-gradient(180deg, #1a4a1a 0%, #0d2e0d 100%)',
            position: 'relative', overflow: 'hidden',
            display: 'flex', alignItems: 'center',
          }}>
            <div style={{
              position: 'absolute', left: `${tractorPos}%`,
              transition: 'left 0.05s linear',
              fontSize: '2rem', userSelect: 'none',
            }}>🚜</div>
            <div style={{ position: 'absolute', width: '100%', display: 'flex', justifyContent: 'space-around', opacity: 0.6 }}>
              {['🌾','🌾','🌾','🌾','🌾','🌾','🌾','🌾','🌾','🌾'].map((c,i) => (
                <span key={i} style={{ fontSize: '1.3rem' }}>{c}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Event popup */}
        {phase === 'event' && currentEvent && (
          <div className="card" style={{
            padding: 28, border: '2px solid rgba(255,107,53,0.5)',
            background: 'rgba(255,60,0,0.06)',
            animation: 'slideDown 0.3s ease-out',
          }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.1rem', color: 'var(--neon-orange)', marginBottom: 10 }}>
              {currentEvent.title}
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>{currentEvent.desc}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {currentEvent.options.map((opt, i) => (
                <button key={i} onClick={() => handleChoice(opt)} style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 10, padding: '13px 18px',
                  textAlign: 'left', cursor: 'pointer',
                  color: 'var(--text-bright)',
                  fontFamily: 'Exo 2, sans-serif', fontSize: '0.92rem',
                  display: 'flex', alignItems: 'center', gap: 12,
                  transition: 'all 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,207,255,0.5)'; e.currentTarget.style.background = 'rgba(0,207,255,0.06)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}
                >
                  <span style={{
                    width: 26, height: 26, borderRadius: '50%',
                    background: 'rgba(0,207,255,0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.78rem', fontWeight: 700, color: 'var(--neon-blue)', flexShrink: 0,
                  }}>{String.fromCharCode(65 + i)}</span>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Feedback */}
        {phase === 'feedback' && feedback && (
          <div style={{
            padding: 20, borderRadius: 14, textAlign: 'center',
            background: feedback.correct ? 'rgba(0,255,136,0.08)' : 'rgba(255,71,87,0.08)',
            border: `1px solid ${feedback.correct ? 'rgba(0,255,136,0.4)' : 'rgba(255,71,87,0.4)'}`,
            animation: 'slideDown 0.25s ease-out',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{feedback.correct ? '✅' : '❌'}</div>
            <div style={{ color: feedback.correct ? 'var(--neon-green)' : '#ff6b7a', fontWeight: 600, fontSize: '0.95rem' }}>
              {feedback.text}
            </div>
            {feedback.points > 0 && (
              <div style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', marginTop: 6 }}>+{feedback.points} pts</div>
            )}
          </div>
        )}

        {/* Waiting state */}
        {phase === 'playing' && (
          <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '0.9rem' }}>🚜 Tractor is running… a space weather event will strike soon!</div>
          </div>
        )}

        <div style={{ marginTop: 20, textAlign: 'right' }}>
          <Link to="/games"><button className="btn btn-outline">← Back to Games</button></Link>
        </div>
      </div>
    </div>
  );
};

export default TractorDecisionGame;
