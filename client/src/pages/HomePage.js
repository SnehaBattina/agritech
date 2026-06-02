import React from 'react';
import { Link } from 'react-router-dom';

const features = [
  { icon: '☀️', title: 'Solar Flares', desc: 'Learn how intense solar radiation bursts affect satellites and GPS systems used in precision farming.' },
  { icon: '🌍', title: 'Geomagnetic Storms', desc: 'Understand how solar wind interacts with Earth\'s magnetosphere to disrupt communication systems.' },
  { icon: '🚜', title: 'Smart Farming', desc: 'Explore how GPS-guided tractors, drones, and smart sensors revolutionize modern agriculture.' },
  { icon: '📡', title: 'NASA Data', desc: 'Access real-time solar activity data from NASA\'s DONKI API to see live space weather conditions.' },
  { icon: '🎮', title: 'Learning Games', desc: 'Test your knowledge through tractor simulations and quizzes that make learning fun and interactive.' },
  { icon: '🏆', title: 'Score & Compete', desc: 'Earn points, get graded, and compete on the leaderboard as you master space-agriculture concepts.' },
];

const stats = [
  { value: '150+', label: 'Quiz Questions', color: 'var(--neon-green)' },
  { value: '4', label: 'Difficulty Levels', color: 'var(--neon-blue)' },
  { value: 'Real', label: 'NASA API Data', color: 'var(--solar-yellow)' },
  { value: '2', label: 'Game Modes', color: 'var(--neon-orange)' },
];

const HomePage = () => {
  return (
    <div className="page-content">
      {/* Hero */}
      <section style={{ padding: '80px 40px 60px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div className="badge badge-blue" style={{ marginBottom: 24, fontSize: '0.85rem' }}>
            🚀 Educational Platform
          </div>
          <h1 style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontFamily: 'Orbitron, sans-serif',
            fontWeight: 900,
            lineHeight: 1.2,
            marginBottom: 24,
            background: 'linear-gradient(135deg, #fff 0%, var(--neon-blue) 50%, var(--neon-green) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            When Space Weather<br />Meets Modern Farming
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', lineHeight: 1.7, marginBottom: 40 }}>
            Discover how solar storms, satellite disruptions, and geomagnetic events affect
            GPS-guided tractors, smart irrigation, and drone agriculture. Learn through
            interactive games powered by real NASA data.
          </p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/games">
              <button className="btn btn-primary btn-lg">🎮 Start Playing</button>
            </Link>
            <Link to="/space-weather">
              <button className="btn btn-outline btn-lg">☀️ Explore Space Weather</button>
            </Link>
          </div>
        </div>

        {/* Animated solar system decoration */}
        <div style={{
          position: 'absolute', top: 20, right: '5%',
          width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(255,215,0,0.15) 0%, transparent 70%)',
          borderRadius: '50%',
          animation: 'pulse 3s ease-in-out infinite',
          zIndex: -1,
        }} />
      </section>

      {/* Stats */}
      <section style={{ padding: '0 40px 60px', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div className="grid-4">
            {stats.map((s, i) => (
              <div key={i} className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2.2rem', fontFamily: 'Orbitron', fontWeight: 700, color: s.color }}>
                  {s.value}
                </div>
                <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '0 40px 60px', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <h2 className="section-title" style={{ textAlign: 'center', marginBottom: 12 }}>
            What You'll Discover
          </h2>
          <p className="section-subtitle" style={{ textAlign: 'center' }}>
            An interactive journey from the Sun to your farm
          </p>
          <div className="grid-3">
            {features.map((f, i) => (
              <div key={i} className="card">
                <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>{f.icon}</div>
                <h3 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--neon-blue)', marginBottom: 10 }}>
                  {f.title}
                </h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.95rem' }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '40px', position: 'relative', zIndex: 1 }}>
        <div className="container">
          <div className="card" style={{
            background: 'linear-gradient(135deg, rgba(0,255,136,0.05) 0%, rgba(0,207,255,0.05) 100%)',
            border: '1px solid rgba(0,255,136,0.3)',
            textAlign: 'center',
            padding: 48,
          }}>
            <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.8rem', marginBottom: 16, color: 'var(--neon-green)' }}>
              Ready to Test Your Knowledge?
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 32, fontSize: '1.1rem' }}>
              Register for free and start your space-agriculture learning journey today
            </p>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
              <Link to="/register">
                <button className="btn btn-primary btn-lg">Create Free Account</button>
              </Link>
              <Link to="/nasa-data">
                <button className="btn btn-outline btn-lg">View Live NASA Data</button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};

export default HomePage;
