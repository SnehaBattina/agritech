import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

// ── Helpers ───────────────────────────────────────────────────
const MEDALS    = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
const RANK_COLORS = ['#ffd700', '#c0c0c0', '#cd7f32', '#00cfff', '#00ff88'];

const getGrade = (pct) => {
  if (pct >= 90) return { grade: 'A+', color: '#ffd700' };
  if (pct >= 80) return { grade: 'A',  color: '#00ff88' };
  if (pct >= 70) return { grade: 'B',  color: '#00cfff' };
  if (pct >= 60) return { grade: 'C',  color: '#ff8c00' };
  if (pct >= 50) return { grade: 'D',  color: '#ff6b35' };
  return           { grade: 'F',  color: '#ff4757' };
};

const GAME_LABELS = {
  weather_match:    '🧩 Weather Match',
  tractor_decision: '🚜 Tractor Decision',
  smart_farm:       '🏗️ Smart Farm Manager',
  mario:            '🕹️ Smart Farm Mario',
  quiz:             '❓ Space Quiz',
};

// ── ScoreBoard ────────────────────────────────────────────────
const ScoreBoard = ({
  gameType,
  score     = 0,
  maxScore  = 100,
  username,
  stats     = [],
  onPlayAgain,
  onBack    = '/games',
}) => {
  const [top5,     setTop5]     = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading,  setLoading]  = useState(true);

  const percentage           = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const { grade, color: gradeColor } = getGrade(percentage);

  // Find current user's position in full list
  const myRank   = allUsers.findIndex(u => u.username === username) + 1; // 0 → not found
  const inTop5   = top5.some(u => u.username === username);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`/api/game/all-scores?game_type=${gameType}`);
        setTop5(res.data.top5     || []);
        setAllUsers(res.data.allUsers || []);
      } catch (err) {
        console.error('ScoreBoard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [gameType]);

  return (
    <div className="page-content" style={{ minHeight: '100vh', padding: '84px 20px 60px' }}>
      <style>{`
        @keyframes sbReveal  { from{opacity:0;transform:scale(0.88)} to{opacity:1;transform:scale(1)} }
        @keyframes sbSlideUp { from{opacity:0;transform:translateY(22px)} to{opacity:1;transform:translateY(0)} }
        @keyframes sbPulse   { 0%,100%{box-shadow:0 0 0 0 rgba(0,255,136,0.45)} 50%{box-shadow:0 0 0 10px rgba(0,255,136,0)} }
        .sb-card { border-radius: 16px; }
        .sb-row:hover { background: rgba(255,255,255,0.03) !important; }
      `}</style>

      <div style={{ maxWidth: 800, margin: '0 auto' }}>

        {/* ── HEADER ── */}
        <div style={{ textAlign: 'center', marginBottom: 32, animation: 'sbReveal 0.45s ease-out' }}>
          <div style={{ fontSize: '3.5rem', marginBottom: 10 }}>
            {percentage >= 90 ? '🏆' : percentage >= 70 ? '🥇' : percentage >= 50 ? '🎖️' : '📊'}
          </div>
          <h1 style={{ fontFamily: 'Orbitron', fontSize: '1.9rem', color: 'var(--neon-green)', marginBottom: 6 }}>
            Game Complete!
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', letterSpacing: 1 }}>
            {GAME_LABELS[gameType] || gameType}
          </p>
        </div>

        {/* ── YOUR SCORE CARD ── */}
        <div className="card sb-card" style={{
          padding: 32, marginBottom: 24, textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(0,255,136,0.06), rgba(0,207,255,0.06))',
          border: '1px solid rgba(0,255,136,0.28)',
          animation: 'sbSlideUp 0.4s ease-out',
        }}>
          {/* Grade + Score row */}
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, flexWrap: 'wrap', marginBottom: stats.length ? 24 : 16 }}>
            {/* Grade circle */}
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: `${gradeColor}18`, border: `3px solid ${gradeColor}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <span style={{ fontFamily: 'Orbitron', fontSize: '2rem', fontWeight: 900, color: gradeColor }}>
                {grade}
              </span>
            </div>
            {/* Score number */}
            <div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', letterSpacing: 1.5, marginBottom: 4 }}>
                YOUR SCORE
              </div>
              <div style={{ fontFamily: 'Orbitron', fontSize: '3rem', fontWeight: 900, color: 'var(--neon-green)', lineHeight: 1 }}>
                {score}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 6 }}>
                {percentage}%  &nbsp;·&nbsp;  out of {maxScore} pts
              </div>
            </div>
          </div>

          {/* Extra game stats */}
          {stats.length > 0 && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(stats.length, 4)}, 1fr)`,
              gap: 10, marginBottom: 18,
            }}>
              {stats.map((s, i) => (
                <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '11px 8px' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginBottom: 4 }}>{s.label}</div>
                  <div style={{ color: s.color || 'var(--text-bright)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.95rem' }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Rank badge */}
          {!loading && myRank > 0 && inTop5 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 22px', borderRadius: 20,
              background: 'rgba(255,215,0,0.12)', border: '1px solid rgba(255,215,0,0.4)',
              color: '#ffd700', fontFamily: 'Orbitron', fontSize: '0.85rem', fontWeight: 700,
              animation: 'sbPulse 2s infinite',
            }}>
              {MEDALS[myRank - 1]} You are #{myRank} — Top 5!
            </div>
          )}
          {!loading && myRank > 0 && !inTop5 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 22px', borderRadius: 20,
              background: 'rgba(0,207,255,0.10)', border: '1px solid rgba(0,207,255,0.3)',
              color: 'var(--neon-blue)', fontSize: '0.85rem',
            }}>
              📍 Your overall rank: #{myRank} out of {allUsers.length} players
            </div>
          )}
          {!loading && myRank === 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '8px 22px', borderRadius: 20,
              background: 'rgba(0,255,136,0.10)', border: '1px solid rgba(0,255,136,0.3)',
              color: 'var(--neon-green)', fontSize: '0.85rem',
            }}>
              🎉 You are the first to play this game!
            </div>
          )}
        </div>

        {/* ── TOP 5 SCORES ── */}
        <div className="card sb-card" style={{ padding: 28, marginBottom: 20, animation: 'sbSlideUp 0.45s ease-out 0.08s both' }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.05rem', color: 'var(--solar-yellow)', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
            🏆 Top 5 Scores — {GAME_LABELS[gameType] || gameType}
          </h2>

          {loading ? (
            <div className="spinner" />
          ) : top5.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0', fontSize: '0.9rem' }}>
              No scores yet — you are the first player! 🎉
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {top5.map((entry, i) => {
                const isMe = entry.username === username;
                return (
                  <div key={i} className="sb-row" style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '12px 16px', borderRadius: 12,
                    background: isMe ? 'rgba(0,255,136,0.07)' : 'rgba(255,255,255,0.02)',
                    border: `1px solid ${isMe ? 'rgba(0,255,136,0.3)' : 'rgba(255,255,255,0.06)'}`,
                    transition: 'background 0.2s',
                  }}>
                    {/* Rank */}
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                      background: `${RANK_COLORS[i]}20`, border: `2px solid ${RANK_COLORS[i]}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: i < 3 ? '1.1rem' : '0.78rem',
                      fontFamily: 'Orbitron', fontWeight: 700, color: RANK_COLORS[i],
                    }}>
                      {i < 3 ? MEDALS[i] : `#${i + 1}`}
                    </div>

                    {/* Username */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{
                          color: isMe ? 'var(--neon-green)' : 'var(--text-bright)',
                          fontWeight: isMe ? 700 : 400, fontSize: '0.92rem',
                        }}>
                          {entry.username}
                        </span>
                        {isMe && (
                          <span style={{
                            fontSize: '0.65rem', padding: '1px 7px', borderRadius: 4,
                            background: 'rgba(0,255,136,0.18)', border: '1px solid rgba(0,255,136,0.45)',
                            color: 'var(--neon-green)', fontWeight: 700, letterSpacing: 0.5,
                          }}>YOU</span>
                        )}
                      </div>
                      {entry.completed_at && (
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 2 }}>
                          {new Date(entry.completed_at).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })}
                        </div>
                      )}
                    </div>

                    {/* Score */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.1rem', color: RANK_COLORS[i] }}>
                        {entry.score}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 2 }}>
                        {entry.percentage}%
                      </div>
                    </div>

                    {/* Mini progress bar */}
                    <div style={{ width: 70, flexShrink: 0 }}>
                      <div style={{ height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 3 }}>
                        <div style={{
                          height: '100%', borderRadius: 3,
                          width: `${Math.min(entry.percentage, 100)}%`,
                          background: RANK_COLORS[i],
                          transition: 'width 0.6s ease',
                        }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── ALL PLAYERS ── */}
        <div className="card sb-card" style={{ padding: 28, marginBottom: 24, animation: 'sbSlideUp 0.45s ease-out 0.16s both' }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.05rem', color: 'var(--neon-blue)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 10 }}>
            👥 All Players — Score History
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: 18 }}>
            Best score per player, sorted highest to lowest. Total players: <strong style={{ color: 'var(--neon-blue)' }}>{allUsers.length}</strong>
          </p>

          {loading ? (
            <div className="spinner" />
          ) : allUsers.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0', fontSize: '0.9rem' }}>
              No players yet — be the first!
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    {['Rank', 'Player', 'Best Score', 'Accuracy', 'Times Played', 'Last Played'].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '8px 12px',
                        color: 'var(--text-muted)', fontSize: '0.72rem',
                        fontFamily: 'Orbitron', fontWeight: 600, letterSpacing: 0.5,
                        whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allUsers.map((entry, i) => {
                    const isMe = entry.username === username;
                    return (
                      <tr key={i} className="sb-row" style={{
                        borderBottom: '1px solid rgba(255,255,255,0.04)',
                        background: isMe ? 'rgba(0,255,136,0.05)' : 'transparent',
                        transition: 'background 0.15s',
                      }}>
                        {/* Rank */}
                        <td style={{ padding: '10px 12px', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.85rem', color: i < 3 ? RANK_COLORS[i] : 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                          {i < 3 ? MEDALS[i] : `#${i + 1}`}
                        </td>
                        {/* Player */}
                        <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              color: isMe ? 'var(--neon-green)' : 'var(--text-bright)',
                              fontWeight: isMe ? 700 : 400, fontSize: '0.9rem',
                            }}>
                              {entry.username}
                            </span>
                            {isMe && (
                              <span style={{
                                fontSize: '0.62rem', padding: '1px 6px', borderRadius: 4,
                                background: 'rgba(0,255,136,0.18)', border: '1px solid rgba(0,255,136,0.4)',
                                color: 'var(--neon-green)', fontWeight: 700,
                              }}>YOU</span>
                            )}
                          </div>
                        </td>
                        {/* Best Score */}
                        <td style={{ padding: '10px 12px', fontFamily: 'Orbitron', fontWeight: 700, color: i === 0 ? '#ffd700' : 'var(--neon-green)', fontSize: '0.9rem' }}>
                          {entry.score}
                        </td>
                        {/* Accuracy */}
                        <td style={{ padding: '10px 12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 48, height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 3, flexShrink: 0 }}>
                              <div style={{
                                height: '100%', borderRadius: 3,
                                width: `${Math.min(entry.percentage, 100)}%`,
                                background: i < 3 ? RANK_COLORS[i] : 'var(--neon-blue)',
                              }} />
                            </div>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                              {entry.percentage}%
                            </span>
                          </div>
                        </td>
                        {/* Times played */}
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center' }}>
                          {entry.times_played}x
                        </td>
                        {/* Last played */}
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                          {entry.completed_at
                            ? new Date(entry.completed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
                            : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── BUTTONS ── */}
        <div style={{
          display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap',
          animation: 'sbSlideUp 0.45s ease-out 0.24s both',
        }}>
          {onPlayAgain && (
            <button className="btn btn-primary btn-lg" onClick={onPlayAgain}>
              🔄 Play Again
            </button>
          )}
          <Link to={onBack}>
            <button className="btn btn-outline btn-lg">🎮 Back to Games</button>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default ScoreBoard;
