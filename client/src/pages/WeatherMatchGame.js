import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ScoreBoard from '../components/ScoreBoard';

// ── Data ──────────────────────────────────────────────────────
const ALL_PAIRS = [
  { id: 1, event: 'Solar Flare',       icon: '☀️',  effect: 'GPS signal disrupted',          effectIcon: '📡' },
  { id: 2, event: 'Geomagnetic Storm', icon: '🌊',  effect: 'Tractor goes off-course',        effectIcon: '🚜' },
  { id: 3, event: 'Solar Wind',        icon: '💨',  effect: 'Satellite communication lost',   effectIcon: '🛰️' },
  { id: 4, event: 'CME',               icon: '🌩️', effect: 'Power grid failure',             effectIcon: '⚡' },
  { id: 5, event: 'Radio Blackout',    icon: '📻',  effect: 'Drone loses control',            effectIcon: '🚁' },
  { id: 6, event: 'X-Class Flare',     icon: '🔴',  effect: 'Irrigation sensors malfunction', effectIcon: '💧' },
];
const LEARN_SECONDS = 8;   // seconds to study aligned pairs

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ── ScoreBoard Modal (mid-game) ───────────────────────────────
const ScoreBoardModal = ({ gameType, currentScore, username, onClose }) => {
  const [top5,     setTop5]     = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const MEDALS      = ['🥇','🥈','🥉','4️⃣','5️⃣'];
  const RANK_COLORS = ['#ffd700','#c0c0c0','#cd7f32','#00cfff','#00ff88'];

  useEffect(() => {
    axios.get(`/api/game/all-scores?game_type=${gameType}`)
      .then(r => { setTop5(r.data.top5 || []); setAllUsers(r.data.allUsers || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [gameType]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(5,10,26,0.93)', backdropFilter: 'blur(14px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        width: '100%', maxWidth: 640, maxHeight: '88vh',
        background: 'rgba(10,22,40,0.98)',
        border: '1px solid rgba(0,207,255,0.3)',
        borderRadius: 20, overflow: 'hidden',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
        animation: 'modalPop 0.25s ease-out',
      }}>
        <div style={{
          padding: '16px 22px', display: 'flex',
          justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(135deg,rgba(0,207,255,0.1),rgba(0,255,136,0.07))',
          borderBottom: '1px solid rgba(0,207,255,0.15)', flexShrink: 0,
        }}>
          <div>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.05rem', color: 'var(--neon-blue)', margin: 0 }}>
              🏆 Scoreboard — Weather Match
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.76rem', margin: '4px 0 0' }}>
              Your current score: <strong style={{ color: 'var(--neon-green)' }}>{currentScore} pts</strong>
            </p>
          </div>
          <button onClick={onClose} style={{
            background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.3)',
            borderRadius: 10, color: '#ff6b7a', cursor: 'pointer',
            padding: '8px 16px', fontFamily: 'Orbitron', fontSize: '0.8rem',
          }}>▶ Resume</button>
        </div>
        <div style={{ overflowY: 'auto', padding: '18px 22px 22px', flex: 1 }}>
          {loading ? <div className="spinner" /> : (
            <>
              <h3 style={{ fontFamily: 'Orbitron', fontSize: '0.86rem', color: 'var(--solar-yellow)', marginBottom: 12 }}>
                🥇 Top 5 Scores
              </h3>
              {top5.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginBottom: 20 }}>No scores yet!</p>
                : <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
                    {top5.map((e, i) => {
                      const isMe = e.username === username;
                      return (
                        <div key={i} style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '9px 13px', borderRadius: 10,
                          background: isMe ? 'rgba(0,255,136,0.07)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isMe ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.05)'}`,
                        }}>
                          <span style={{ fontSize: i < 3 ? '1.1rem' : '0.78rem', fontFamily: 'Orbitron', color: RANK_COLORS[i], fontWeight: 700, minWidth: 26 }}>
                            {i < 3 ? MEDALS[i] : `#${i+1}`}
                          </span>
                          <span style={{ flex: 1, color: isMe ? 'var(--neon-green)' : 'var(--text-bright)', fontWeight: isMe ? 700 : 400, fontSize: '0.88rem' }}>
                            {e.username}
                            {isMe && <span style={{ marginLeft: 6, fontSize: '0.62rem', color: 'var(--neon-green)', background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.4)', borderRadius: 4, padding: '1px 5px' }}>YOU</span>}
                          </span>
                          <span style={{ fontFamily: 'Orbitron', fontWeight: 700, color: RANK_COLORS[i], fontSize: '0.95rem' }}>{e.score}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.73rem', minWidth: 34 }}>{e.percentage}%</span>
                        </div>
                      );
                    })}
                  </div>
              }
              <h3 style={{ fontFamily: 'Orbitron', fontSize: '0.86rem', color: 'var(--neon-blue)', marginBottom: 12 }}>
                👥 All Players ({allUsers.length})
              </h3>
              {allUsers.length === 0
                ? <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No players yet.</p>
                : <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        {['#','Player','Best Score','Accuracy','Plays'].map(h => (
                          <th key={h} style={{ textAlign: 'left', padding: '5px 9px', color: 'var(--text-muted)', fontSize: '0.69rem', fontFamily: 'Orbitron' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((e, i) => {
                        const isMe = e.username === username;
                        return (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: isMe ? 'rgba(0,255,136,0.05)' : 'transparent' }}>
                            <td style={{ padding: '8px 9px', color: i < 3 ? RANK_COLORS[i] : 'var(--text-muted)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.8rem' }}>
                              {i < 3 ? MEDALS[i] : `#${i+1}`}
                            </td>
                            <td style={{ padding: '8px 9px', color: isMe ? 'var(--neon-green)' : 'var(--text-bright)', fontWeight: isMe ? 700 : 400, fontSize: '0.86rem' }}>
                              {e.username}
                              {isMe && <span style={{ marginLeft: 5, fontSize: '0.6rem', color: 'var(--neon-green)', background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.4)', borderRadius: 4, padding: '1px 5px' }}>YOU</span>}
                            </td>
                            <td style={{ padding: '8px 9px', fontFamily: 'Orbitron', fontWeight: 700, color: 'var(--neon-green)', fontSize: '0.86rem' }}>{e.score}</td>
                            <td style={{ padding: '8px 9px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{e.percentage}%</td>
                            <td style={{ padding: '8px 9px', color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center' }}>{e.times_played}x</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
              }
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Main Game ─────────────────────────────────────────────────
const WeatherMatchGame = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Pick 5 random pairs for this round — fixed order for learn phase
  const [pairs]       = useState(() => shuffle(ALL_PAIRS).slice(0, 5));
  // Shuffled effect cards for the play phase (different order from pairs)
  const [efCards,     setEfCards]      = useState([]);

  // phase: 'learn' | 'shuffling' | 'play' | 'gameover'
  const [phase,          setPhase]          = useState('learn');
  const [countdown,      setCountdown]      = useState(LEARN_SECONDS);
  const [matched,        setMatched]        = useState([]);
  const [wrongPair,      setWrongPair]      = useState([]);
  const [score,          setScore]          = useState(0);
  const [attempts,       setAttempts]       = useState(0);
  const [dragging,       setDragging]       = useState(null);
  const [gameTimer,      setGameTimer]      = useState(0);
  const [feedback,       setFeedback]       = useState('');
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [shuffleAnim,    setShuffleAnim]    = useState(false); // trigger CSS anim

  const countdownRef = useRef(null);
  const gameTimerRef = useRef(null);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: { pathname: '/games/weather-match' }, message: 'Please login to play games.' } });
    }
  }, [user, authLoading, navigate]);

  // Countdown during learn phase
  useEffect(() => {
    if (phase !== 'learn') return;
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearInterval(countdownRef.current);
          startShuffleTransition();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [phase]);

  // Game timer during play phase
  useEffect(() => {
    if (phase !== 'play') return;
    clearInterval(gameTimerRef.current);
    gameTimerRef.current = setInterval(() => setGameTimer(t => t + 1), 1000);
    return () => clearInterval(gameTimerRef.current);
  }, [phase]);

  // Game over check
  useEffect(() => {
    if (phase === 'play' && matched.length > 0 && matched.length === pairs.length) {
      clearInterval(gameTimerRef.current);
      setPhase('gameover');
      axios.post('/api/game/save-score', {
        game_type: 'weather_match',
        score,
        max_score: pairs.length * 10,
      }).catch(() => {});
    }
  }, [matched, pairs.length, score, phase]);

  // Animate shuffle then enter play phase
  const startShuffleTransition = () => {
    setPhase('shuffling');
    setShuffleAnim(true);
    // Build a shuffled effect order that is guaranteed different from pairs order
    let shuffled;
    do { shuffled = shuffle(pairs.map(p => ({ ...p }))); }
    while (shuffled.every((c, i) => c.id === pairs[i].id)); // ensure different
    setTimeout(() => {
      setEfCards(shuffled);
      setShuffleAnim(false);
      setPhase('play');
    }, 900); // match animation duration
  };

  const skipLearn = () => {
    clearInterval(countdownRef.current);
    startShuffleTransition();
  };

  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // Drag handlers
  const onDragStart = (id) => { if (phase === 'play') setDragging({ id }); };
  const onDragOver  = (e)  => e.preventDefault();

  const onDrop = (targetEffectId) => {
    if (!dragging || phase !== 'play') return;
    setAttempts(a => a + 1);
    if (dragging.id === targetEffectId) {
      setMatched(m => [...m, dragging.id]);
      setScore(s => s + 10);
      setFeedback('✅ Correct! +10 points');
    } else {
      setWrongPair([`ev-${dragging.id}`, `ef-${targetEffectId}`]);
      setFeedback('❌ Wrong match! Try again.');
      setTimeout(() => setWrongPair([]), 900);
    }
    setTimeout(() => setFeedback(''), 1600);
    setDragging(null);
  };

  const resetGame = () => {
    clearInterval(countdownRef.current);
    clearInterval(gameTimerRef.current);
    window.location.reload(); // cleanest reset — picks new 5 pairs
  };

  if (authLoading || !user) return null;

  // ── GAME OVER → ScoreBoard ────────────────────────────────
  if (phase === 'gameover') {
    const accuracy = Math.round((matched.length / Math.max(attempts, 1)) * 100);
    return (
      <ScoreBoard
        gameType="weather_match"
        score={score}
        maxScore={pairs.length * 10}
        username={user.username}
        stats={[
          { label: 'Pairs Matched', value: `${matched.length}/${pairs.length}`, color: 'var(--neon-green)'   },
          { label: 'Attempts',      value: attempts,                             color: 'var(--neon-blue)'    },
          { label: 'Accuracy',      value: `${accuracy}%`,                      color: 'var(--solar-yellow)' },
          { label: 'Time',          value: fmtTime(gameTimer),                  color: '#ff8c00'             },
        ]}
        onPlayAgain={resetGame}
      />
    );
  }

  // Determine which effect cards to show in the right column:
  // learn/shuffling phase → aligned with pairs (same order)
  // play phase → shuffled order stored in efCards
  const rightCards = (phase === 'learn' || phase === 'shuffling') ? pairs : efCards;

  // ── MAIN UI ──────────────────────────────────────────────────
  return (
    <div className="page-content" style={{ minHeight: '100vh', padding: '84px 20px 40px' }}>
      <style>{`
        @keyframes cardPop    { from{transform:scale(0.9);opacity:0}  to{transform:scale(1);opacity:1} }
        @keyframes countPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.22)} }
        @keyframes modalPop   { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }
        @keyframes glowBorder { 0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.3)} 50%{box-shadow:0 0 20px 4px rgba(0,255,136,0.12)} }
        @keyframes shuffleOut { 0%{opacity:1;transform:translateX(0)} 50%{opacity:0;transform:translateX(60px)} 100%{opacity:1;transform:translateX(0)} }
        @keyframes wrongFlash { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes connLine   { from{width:0;opacity:0} to{width:100%;opacity:1} }
        .card-pop    { animation: cardPop 0.28s ease-out; }
        .shuffle-out { animation: shuffleOut 0.9s ease-in-out; }
        .wrong-flash { animation: wrongFlash 0.22s ease-in-out 3; }
      `}</style>

      {showScoreModal && (
        <ScoreBoardModal
          gameType="weather_match"
          currentScore={score}
          username={user.username}
          onClose={() => setShowScoreModal(false)}
        />
      )}

      <div style={{ maxWidth: 920, margin: '0 auto' }}>

        {/* ── HUD ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div className="badge badge-green" style={{ marginBottom: 5 }}>🟢 Easy Level</div>
            <h1 style={{ fontFamily: 'Orbitron', fontSize: '1.3rem', color: 'var(--text-bright)', margin: 0 }}>🧩 Weather Match</h1>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="card" style={{ padding: '8px 14px', textAlign: 'center', minWidth: 68 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>SCORE</div>
              <div style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.1rem' }}>{score}</div>
            </div>
            <div className="card" style={{ padding: '8px 14px', textAlign: 'center', minWidth: 82 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>
                {phase === 'learn' ? 'MEMORISE IN' : phase === 'shuffling' ? 'SHUFFLING' : 'TIME'}
              </div>
              <div style={{
                color: phase === 'learn' ? (countdown <= 3 ? '#ff4757' : 'var(--solar-yellow)') : 'var(--solar-yellow)',
                fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.1rem',
                animation: phase === 'learn' && countdown <= 3 ? 'countPulse 0.5s infinite' : 'none',
              }}>
                {phase === 'learn' ? `${countdown}s` : phase === 'shuffling' ? '🔀' : fmtTime(gameTimer)}
              </div>
            </div>
            <div className="card" style={{ padding: '8px 14px', textAlign: 'center', minWidth: 80 }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>MATCHED</div>
              <div style={{ color: 'var(--neon-blue)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.1rem' }}>{matched.length}/{pairs.length}</div>
            </div>
            <button
              className="btn btn-outline"
              onClick={() => setShowScoreModal(true)}
              style={{ fontSize: '0.78rem', padding: '8px 14px', borderColor: 'rgba(255,215,0,0.4)', color: 'var(--solar-yellow)' }}
            >🏆 Scoreboard</button>
          </div>
        </div>

        {/* ── PROGRESS BAR ── */}
        <div style={{ height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 3, marginBottom: 18 }}>
          <div style={{
            height: '100%', borderRadius: 3, transition: 'width 0.4s ease',
            width: `${(matched.length / pairs.length) * 100}%`,
            background: 'linear-gradient(90deg, var(--neon-green), var(--neon-blue))',
          }} />
        </div>

        {/* ── LEARN PHASE BANNER ── */}
        {phase === 'learn' && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(0,255,136,0.10), rgba(0,207,255,0.08))',
            border: '2px solid rgba(0,255,136,0.4)',
            borderRadius: 14, padding: '14px 20px', marginBottom: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 14,
            animation: 'glowBorder 2s infinite',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                background: countdown <= 3 ? 'rgba(255,71,87,0.2)' : 'rgba(0,255,136,0.18)',
                border: `3px solid ${countdown <= 3 ? '#ff4757' : 'rgba(0,255,136,0.7)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'Orbitron', fontWeight: 900, fontSize: '1.4rem',
                color: countdown <= 3 ? '#ff4757' : 'var(--neon-green)',
                animation: countdown <= 3 ? 'countPulse 0.5s infinite' : 'none',
              }}>{countdown}</div>
              <div>
                <div style={{ color: 'var(--neon-green)', fontFamily: 'Orbitron', fontSize: '0.92rem', fontWeight: 700, marginBottom: 4 }}>
                  📖 LEARNING PHASE — Study the Correct Pairs!
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.55 }}>
                  Each <strong style={{ color: 'var(--neon-blue)' }}>Space Weather Event</strong> is shown beside its correct{' '}
                  <strong style={{ color: 'var(--neon-green)' }}>Agricultural Effect</strong> with a connecting arrow.
                  Memorise them — when the timer ends, the right column shuffles and you must match from memory!
                </div>
              </div>
            </div>
            <button className="btn btn-primary" onClick={skipLearn} style={{ whiteSpace: 'nowrap', padding: '10px 22px' }}>
              ✅ I've Memorised — Shuffle Now!
            </button>
          </div>
        )}

        {/* ── SHUFFLING BANNER ── */}
        {phase === 'shuffling' && (
          <div style={{
            background: 'rgba(255,107,53,0.1)', border: '2px solid rgba(255,107,53,0.45)',
            borderRadius: 14, padding: '14px 22px', marginBottom: 20,
            textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--neon-orange)', fontWeight: 700 }}>
              🔀 Shuffling Agricultural Effects…
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 6 }}>
              Get ready to drag and match!
            </div>
          </div>
        )}

        {/* ── PLAY PHASE INSTRUCTION ── */}
        {phase === 'play' && !feedback && (
          <div style={{
            background: 'rgba(0,207,255,0.05)', border: '1px solid rgba(0,207,255,0.15)',
            borderRadius: 10, padding: '9px 16px', marginBottom: 14,
            fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: 10, alignItems: 'center',
          }}>
            <span>💡</span>
            <span>
              <strong style={{ color: 'var(--neon-blue)' }}>Drag</strong> a Space Weather Event from the left →
              <strong style={{ color: 'var(--neon-green)' }}> Drop</strong> it onto its correct Agricultural Effect on the right.
              The effects are now shuffled — match from memory! +10 pts per correct match.
            </span>
          </div>
        )}

        {/* ── FEEDBACK BANNER ── */}
        {feedback && (
          <div style={{
            textAlign: 'center', padding: '10px 18px', borderRadius: 10,
            marginBottom: 12, fontWeight: 600,
            background: feedback.startsWith('✅') ? 'rgba(0,255,136,0.12)' : 'rgba(255,71,87,0.12)',
            border: `1px solid ${feedback.startsWith('✅') ? 'rgba(0,255,136,0.4)' : 'rgba(255,71,87,0.4)'}`,
            color: feedback.startsWith('✅') ? 'var(--neon-green)' : '#ff6b7a',
            animation: 'cardPop 0.2s ease-out',
          }}>{feedback}</div>
        )}

        {/* ── GAME GRID ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 0, alignItems: 'start' }}>

          {/* LEFT COLUMN — Space Weather Events */}
          <div>
            <div style={{
              fontFamily: 'Orbitron', fontSize: '0.74rem', color: 'var(--neon-blue)',
              marginBottom: 12, textAlign: 'center', letterSpacing: 1,
              padding: '6px 12px', background: 'rgba(0,207,255,0.06)',
              border: '1px solid rgba(0,207,255,0.18)', borderRadius: 8,
            }}>
              ☀️ SPACE WEATHER EVENTS
              {phase === 'learn' && <div style={{ color: 'rgba(0,207,255,0.5)', fontSize: '0.6rem', marginTop: 2 }}>study these →</div>}
              {phase === 'play'  && <div style={{ color: 'rgba(0,207,255,0.5)', fontSize: '0.6rem', marginTop: 2 }}>drag each one →</div>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {pairs.map((card) => {
                const isMatched  = matched.includes(card.id);
                const isWrong    = wrongPair.includes(`ev-${card.id}`);
                const isDragging = dragging?.id === card.id;
                const isDraggable = phase === 'play' && !isMatched;
                return (
                  <div key={card.id}
                    className={`card-pop${isWrong ? ' wrong-flash' : ''}`}
                    draggable={isDraggable}
                    onDragStart={() => onDragStart(card.id)}
                    style={{
                      background:  isMatched  ? 'rgba(0,255,136,0.18)'
                                 : isWrong    ? 'rgba(255,71,87,0.2)'
                                 : isDragging ? 'rgba(255,215,0,0.16)'
                                 : phase === 'learn' ? 'rgba(0,207,255,0.10)'
                                              : 'rgba(0,207,255,0.09)',
                      border: `2px solid ${
                                 isMatched  ? 'rgba(0,255,136,0.7)'
                               : isWrong    ? 'rgba(255,71,87,0.75)'
                               : isDragging ? 'rgba(255,215,0,0.85)'
                               : phase === 'learn' ? 'rgba(0,207,255,0.35)'
                                            : 'rgba(0,207,255,0.35)'}`,
                      color:  isMatched  ? 'var(--neon-green)'
                            : isWrong    ? '#ff6b7a'
                            : isDragging ? 'var(--solar-yellow)'
                                         : 'var(--neon-blue)',
                      borderRadius: 12, padding: '13px 14px',
                      cursor:   isDraggable ? 'grab' : 'default',
                      opacity:  isMatched ? 0.48 : 1,
                      transition: 'all 0.2s', userSelect: 'none',
                      display: 'flex', alignItems: 'center', gap: 10,
                      fontSize: '0.88rem', fontWeight: 500,
                      boxShadow: isDragging ? '0 0 24px rgba(255,215,0,0.55)' : 'none',
                      transform: isDragging ? 'scale(1.04)' : 'scale(1)',
                      pointerEvents: (isMatched || phase !== 'play') ? 'none' : 'auto',
                    }}
                  >
                    <span style={{ fontSize: '1.35rem' }}>{card.icon}</span>
                    <span style={{ flex: 1 }}>{card.event}</span>
                    {isMatched && <span>✅</span>}
                    {phase === 'learn' && !isMatched && (
                      <span style={{ fontSize: '0.75rem', color: 'rgba(0,207,255,0.5)' }}>→</span>
                    )}
                    {phase === 'play' && !isMatched && (
                      <span style={{ fontSize: '0.7rem', color: 'rgba(0,207,255,0.4)' }}>✊ drag</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* CENTRE — Connector arrows (learn phase only) */}
          <div style={{
            display: 'flex', flexDirection: 'column', gap: 10,
            alignItems: 'center', justifyContent: 'flex-start',
            paddingTop: 50, // align with first card
            width: 60, flexShrink: 0,
          }}>
            {pairs.map((_, i) => (
              <div key={i} style={{
                height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {phase === 'learn' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <div style={{
                      height: 2, width: 20,
                      background: 'linear-gradient(90deg, rgba(0,207,255,0.5), rgba(0,255,136,0.5))',
                      animation: 'connLine 0.5s ease-out',
                    }} />
                    <span style={{ color: 'var(--neon-green)', fontSize: '1rem', lineHeight: 1 }}>▶</span>
                  </div>
                ) : phase === 'shuffling' ? (
                  <span style={{ color: 'rgba(255,107,53,0.6)', fontSize: '1.1rem' }}>🔀</span>
                ) : (
                  <span style={{ color: 'rgba(0,207,255,0.25)', fontSize: '0.85rem' }}>→</span>
                )}
              </div>
            ))}
          </div>

          {/* RIGHT COLUMN — Agricultural Effects */}
          <div>
            <div style={{
              fontFamily: 'Orbitron', fontSize: '0.74rem', color: 'var(--neon-green)',
              marginBottom: 12, textAlign: 'center', letterSpacing: 1,
              padding: '6px 12px', background: 'rgba(0,255,136,0.06)',
              border: '1px solid rgba(0,255,136,0.18)', borderRadius: 8,
            }}>
              🌾 AGRICULTURAL EFFECTS
              {phase === 'learn'     && <div style={{ color: 'rgba(0,255,136,0.5)', fontSize: '0.6rem', marginTop: 2 }}>← memorise these!</div>}
              {phase === 'shuffling' && <div style={{ color: 'var(--neon-orange)', fontSize: '0.6rem', marginTop: 2 }}>shuffling…</div>}
              {phase === 'play'      && <div style={{ color: 'rgba(0,255,136,0.5)', fontSize: '0.6rem', marginTop: 2 }}>← drop events here</div>}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {rightCards.map((card, idx) => {
                const isMatched  = matched.includes(card.id);
                const isWrong    = wrongPair.includes(`ef-${card.id}`);
                const isAligned  = phase === 'learn'; // same order as events
                const canDrop    = phase === 'play' && dragging && !matched.includes(dragging.id);

                return (
                  <div key={`${phase}-${card.id}-${idx}`}
                    className={`card-pop${isWrong ? ' wrong-flash' : ''}${phase === 'shuffling' ? ' shuffle-out' : ''}`}
                    onDragOver={onDragOver}
                    onDrop={() => onDrop(card.id)}
                    style={{
                      background:  isMatched   ? 'rgba(0,255,136,0.18)'
                                 : isWrong     ? 'rgba(255,71,87,0.18)'
                                 : isAligned   ? 'rgba(0,255,136,0.10)'
                                 : canDrop     ? 'rgba(0,255,136,0.07)'
                                              : 'rgba(0,255,136,0.05)',
                      border: `2px ${isAligned || isMatched ? 'solid' : 'dashed'} ${
                                 isMatched   ? 'rgba(0,255,136,0.75)'
                               : isWrong     ? 'rgba(255,71,87,0.7)'
                               : isAligned   ? 'rgba(0,255,136,0.45)'
                               : canDrop     ? 'rgba(0,255,136,0.5)'
                                            : 'rgba(0,255,136,0.22)'}`,
                      borderRadius: 12, padding: '13px 14px',
                      transition: 'all 0.22s', userSelect: 'none',
                      display: 'flex', alignItems: 'center', gap: 10,
                      fontSize: '0.88rem', fontWeight: 500,
                      cursor: canDrop ? 'copy' : 'default',
                      boxShadow: isAligned ? '0 0 10px rgba(0,255,136,0.08)'
                               : canDrop   ? '0 0 14px rgba(0,255,136,0.12)'
                                           : 'none',
                    }}
                  >
                    <span style={{ fontSize: '1.35rem' }}>{card.effectIcon}</span>
                    <span style={{
                      flex: 1,
                      color: isMatched  ? 'var(--neon-green)'
                           : isWrong    ? '#ff6b7a'
                           : isAligned  ? 'var(--text-bright)'
                                        : 'var(--text-bright)',
                      fontWeight: isMatched || isAligned ? 500 : 400,
                    }}>{card.effect}</span>
                    {isMatched && <span>✅</span>}
                    {isWrong   && <span>❌</span>}
                    {isAligned && !isMatched && (
                      <span style={{ fontSize: '0.68rem', color: 'rgba(0,255,136,0.5)', fontStyle: 'italic' }}>← match</span>
                    )}
                    {phase === 'play' && !isMatched && !isWrong && (
                      <span style={{ fontSize: '0.68rem', color: 'rgba(0,255,136,0.35)', fontStyle: 'italic' }}>drop here</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── BOTTOM BAR ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, flexWrap: 'wrap', gap: 10 }}>
          <Link to="/games"><button className="btn btn-outline">← Back to Games</button></Link>
          <button className="btn btn-outline" onClick={resetGame}>🔄 New Game</button>
        </div>

      </div>
    </div>
  );
};

export default WeatherMatchGame;
