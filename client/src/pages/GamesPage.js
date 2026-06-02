import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const GAME_CATALOGUE = [
  {
    level: 'Easy', levelBadge: 'badge-green', levelIcon: '🟢', id: 'weather-match',
    title: 'Weather Match', icon: '🧩',
    desc: 'Drag and drop space weather events onto their matching agricultural effects. Learn the connections through a fun card-matching challenge.',
    points: '10 pts per correct match',
    features: ['Drag & drop gameplay', 'Card shuffling each round', 'Timer challenge'],
    color: '#00ff88', route: '/games/weather-match',
  },
  {
    level: 'Medium', levelBadge: 'badge-yellow', levelIcon: '🟡', id: 'tractor-decision',
    title: 'Tractor Decision', icon: '🚜',
    desc: 'Your GPS tractor is running in the field when space weather events strike. Make the right decisions to protect your farm health!',
    points: 'Up to 10 pts per decision',
    features: ['Live tractor animation', 'Health bar system', '5 real space weather events'],
    color: '#ffd700', route: '/games/tractor-decision',
  },
  {
    level: 'Hard', levelBadge: 'badge-blue', levelIcon: '🔵', id: 'smart-farm',
    title: 'Smart Farm Manager', icon: '🏗️',
    desc: 'Manage 5 critical farm systems through multiple space weather crises. Balance farm health, crop health, and water levels strategically.',
    points: 'Up to 25 pts per action',
    features: ['5-system dashboard', 'Resource management', 'Critical event chains'],
    color: '#00cfff', route: '/games/smart-farm',
  },
  {
    level: 'Quiz', levelBadge: 'badge-orange', levelIcon: '❓', id: 'quiz',
    title: 'Space Quiz', icon: '❓',
    desc: 'Test your theoretical knowledge with multiple-choice questions about space weather and agriculture across 4 difficulty levels.',
    points: '10 to 50 pts per question',
    features: ['4 difficulty levels', 'Score tracking', 'Instant feedback'],
    color: '#ff8c00', route: '/games/quiz',
  },
  {
    level: 'Mario', levelBadge: 'badge-yellow', levelIcon: '🕹️', id: 'mario',
    title: 'Smart Farm Mario', icon: '🎮',
    desc: 'A full Mario-style platformer! Run, jump, stomp space weather enemies, collect seeds, and reach the flag across 3 epic farm levels.',
    points: 'Up to 500 pts per level',
    features: ['Real platformer physics', '3 levels with boss enemies', 'Shields, hearts & star power'],
    color: '#ff8c00', route: '/games/mario',
  },
];

const GamesPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handlePlay = (route) => {
    if (!user) {
      navigate('/login', {
        state: { from: { pathname: route }, message: 'Please login to play games and track your scores.' },
      });
    } else {
      navigate(route);
    }
  };

  return (
    <div className="page-content">
      <section className="section">
        <div className="container">

          {/* Header */}
          <div style={{ marginBottom: 48 }}>
            <div className="badge badge-blue" style={{ marginBottom: 16 }}>🎮 Game Center</div>
            <h1 className="section-title">Learning Games</h1>
            <p className="section-subtitle">
              Five progressive games — from matching basics to a full Mario-style platformer,
              all themed around space weather and modern agriculture.
            </p>
          </div>

          {/* Learning path */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 48, overflowX: 'auto', paddingBottom: 4 }}>
            {[
              { label: '🟢 Easy',   sub: 'Weather Match'     },
              { label: '🟡 Medium', sub: 'Tractor Decision'   },
              { label: '🔵 Hard',   sub: 'Smart Farm Manager' },
              { label: '❓ Quiz',   sub: 'Knowledge Test'     },
              { label: '🕹️ Mario', sub: 'Farm Platformer'    },
            ].map((step, i, arr) => (
              <React.Fragment key={i}>
                <div style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid var(--glass-border)',
                  borderRadius: 10, padding: '10px 18px', textAlign: 'center', minWidth: 130, flexShrink: 0,
                }}>
                  <div style={{ color: 'var(--text-bright)', fontSize: '0.82rem', fontWeight: 600 }}>{step.label}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: 3 }}>{step.sub}</div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ color: 'var(--neon-blue)', fontSize: '1.2rem', padding: '0 6px', flexShrink: 0 }}>→</div>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Game cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 24 }}>
            {GAME_CATALOGUE.map(game => (
              <div key={game.id} className="card"
                style={{ padding: 26, display: 'flex', flexDirection: 'column', border: `1px solid ${game.color}22`, transition: 'all 0.3s' }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = `${game.color}55`;
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = `0 8px 28px ${game.color}15`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = `${game.color}22`;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                {/* Level badge */}
                <div style={{ marginBottom: 14 }}>
                  <span className={`badge ${game.levelBadge}`}>{game.levelIcon} {game.level}</span>
                </div>

                {/* Icon + title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <div style={{
                    width: 50, height: 50, borderRadius: 12, flexShrink: 0,
                    background: `${game.color}14`, border: `1px solid ${game.color}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.7rem',
                  }}>{game.icon}</div>
                  <h2 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--text-bright)' }}>{game.title}</h2>
                </div>

                {/* Description */}
                <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', lineHeight: 1.65, marginBottom: 14, flex: 1 }}>
                  {game.desc}
                </p>

                {/* Features */}
                <div style={{ marginBottom: 14 }}>
                  {game.features.map((f, fi) => (
                    <div key={fi} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <div style={{ width: 5, height: 5, borderRadius: '50%', background: game.color, flexShrink: 0 }} />
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.77rem' }}>{f}</span>
                    </div>
                  ))}
                </div>

                {/* Points */}
                <div style={{
                  background: `${game.color}0c`, border: `1px solid ${game.color}22`,
                  borderRadius: 8, padding: '6px 12px', marginBottom: 16,
                  fontSize: '0.76rem', color: game.color,
                }}>
                  🏆 {game.points}
                </div>

                {/* Play button */}
                <button
                  onClick={() => handlePlay(game.route)}
                  style={{
                    background: user ? `linear-gradient(135deg, ${game.color}dd, ${game.color}99)` : 'rgba(255,255,255,0.06)',
                    border: user ? 'none' : '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 10, padding: '11px 0',
                    color: user ? '#050a1a' : 'var(--text-muted)',
                    fontFamily: 'Orbitron', fontSize: '0.84rem',
                    fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.02)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
                >
                  {user ? '▶ Play Now' : '🔐 Login to Play'}
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>
    </div>
  );
};

export default GamesPage;
