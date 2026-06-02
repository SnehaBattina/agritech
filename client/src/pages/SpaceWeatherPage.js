import React, { useState } from 'react';

// ── Reusable Wikipedia Explore Button ──────────────────────────
const ExploreButton = ({ url, label, color = 'blue' }) => {
  const colors = {
    blue:   { bg: 'rgba(0,207,255,0.10)', border: 'rgba(0,207,255,0.35)', text: '#00cfff', hover: 'rgba(0,207,255,0.20)' },
    green:  { bg: 'rgba(0,255,136,0.10)', border: 'rgba(0,255,136,0.35)', text: '#00ff88', hover: 'rgba(0,255,136,0.20)' },
    yellow: { bg: 'rgba(255,215,0,0.10)', border: 'rgba(255,215,0,0.35)', text: '#ffd700', hover: 'rgba(255,215,0,0.20)' },
    orange: { bg: 'rgba(255,107,53,0.10)', border: 'rgba(255,107,53,0.35)', text: '#ff8c00', hover: 'rgba(255,107,53,0.20)' },
  };
  const c = colors[color] || colors.blue;
  const [hov, setHov] = useState(false);
  return (
    <a href={url} target="_blank" rel="noopener noreferrer"
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '10px 20px', borderRadius: 10,
        background: hov ? c.hover : c.bg,
        border: `1px solid ${hov ? c.text : c.border}`,
        color: c.text, fontSize: '0.83rem',
        fontFamily: 'Exo 2, sans-serif', fontWeight: 600,
        textDecoration: 'none', transition: 'all 0.2s ease',
        transform: hov ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hov ? `0 6px 20px ${c.border}` : 'none',
        whiteSpace: 'nowrap', letterSpacing: '0.3px',
      }}
    >
      <span style={{ fontSize: '1rem' }}>📖</span>
      Explore on Wikipedia
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
    </a>
  );
};

const SectionDivider = ({ label }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '48px 0 28px' }}>
    <div style={{ flex: 1, height: 1, background: 'rgba(0,207,255,0.12)' }} />
    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontFamily: 'Orbitron', letterSpacing: 2 }}>{label}</span>
    <div style={{ flex: 1, height: 1, background: 'rgba(0,207,255,0.12)' }} />
  </div>
);

const concepts = [
  {
    icon: '☀️', title: 'Solar Flares', badge: 'badge-yellow', badgeText: 'Common',
    desc: "Solar flares are intense bursts of radiation from the Sun's surface. They occur when magnetic energy in the Sun's atmosphere suddenly releases. They are classified by X-ray brightness: A, B, C, M, and X — with X being the most powerful.",
    impact: 'Can cause radio blackouts, disrupt GPS accuracy, and affect satellite communication used in precision agriculture.',
    facts: ['Last minutes to hours', 'Travel at light speed — 8 min to Earth', 'X-class is 10× stronger than M-class'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Solar_flare', wikiLabel: 'Solar Flare', accentColor: '#ffd700', btnColor: 'yellow',
  },
  {
    icon: '🌊', title: 'Geomagnetic Storms', badge: 'badge-orange', badgeText: 'High Impact',
    desc: "Geomagnetic storms are disturbances in Earth's magnetosphere caused by solar wind. Measured on the Kp-index scale from 0–9. A Kp index above 5 indicates a storm.",
    impact: 'Severe GPS positioning errors, satellite drag changes, and disruption of precision farming equipment.',
    facts: ['Last 24–72 hours', 'Cause auroras at lower latitudes', 'Induce currents in power grids'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Geomagnetic_storm', wikiLabel: 'Geomagnetic Storm', accentColor: '#ff8c00', btnColor: 'orange',
  },
  {
    icon: '💨', title: 'Coronal Mass Ejections (CME)', badge: 'badge-orange', badgeText: 'Severe',
    desc: "CMEs are large expulsions of plasma and magnetic field from the Sun's corona. Unlike flares, CMEs take 1–3 days to reach Earth, giving advance warning.",
    impact: 'The most damaging space weather event for agriculture — can disable GPS systems for hours.',
    facts: ['Travel 250–3000 km/s', 'Carry billions of tons of plasma', 'Affect all satellite-dependent systems'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Coronal_mass_ejection', wikiLabel: 'Coronal Mass Ejection', accentColor: '#ff4757', btnColor: 'orange',
  },
  {
    icon: '📻', title: 'Radio Blackouts', badge: 'badge-blue', badgeText: 'Moderate',
    desc: 'Solar flares emit X-rays that cause radio blackouts on the sunlit side of Earth, affecting high-frequency (HF) radio communications used in aviation and maritime operations.',
    impact: 'Disrupts drone control signals and satellite phone communication on farms.',
    facts: ['Affect HF radio 10–100 MHz', 'Daylit side of Earth only', 'Last minutes to hours'],
    wikiUrl: 'https://en.wikipedia.org/wiki/Radio_blackout', wikiLabel: 'Radio Blackout', accentColor: '#00cfff', btnColor: 'blue',
  },
];

const kpLevels = [
  { kp: '0-1', level: 'Quiet',       color: '#00ff88', desc: 'No impact'             },
  { kp: '2-3', level: 'Unsettled',   color: '#88ff00', desc: 'Minor GPS drift'        },
  { kp: '4',   level: 'Active',      color: '#ffcc00', desc: 'Some disruption'        },
  { kp: '5-6', level: 'G1-G2 Storm', color: '#ff8800', desc: 'GPS errors possible'    },
  { kp: '7-8', level: 'G3-G4 Storm', color: '#ff4400', desc: 'Significant GPS issues' },
  { kp: '9',   level: 'G5 Extreme',  color: '#ff0044', desc: 'GPS unreliable'         },
];

const extraSections = [
  {
    icon: '💨', title: 'Solar Wind',
    desc: "Solar wind is a continuous stream of charged particles (mostly electrons and protons) flowing outward from the Sun at 400–800 km/s. It fills the entire solar system and constantly interacts with Earth's magnetosphere. During high solar activity, the solar wind intensifies and can trigger geomagnetic storms that affect farm technology worldwide.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Solar_wind', wikiLabel: 'Solar Wind', color: 'green', textColor: 'var(--neon-green)',
  },
  {
    icon: '🌌', title: 'Aurora Borealis (Northern Lights)',
    desc: "Auroras form when charged particles from solar wind collide with gases in Earth's atmosphere near the poles. While beautiful, auroras during strong geomagnetic storms indicate conditions that can seriously disrupt GPS and satellite systems relied on by precision agriculture.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Aurora', wikiLabel: 'Aurora Borealis', color: 'green', textColor: 'var(--neon-green)',
  },
  {
    icon: '📡', title: 'Monitoring Space Weather — NASA & NOAA',
    desc: "NASA and NOAA operate dedicated spacecraft and ground stations to monitor and forecast space weather. NASA's DONKI tracks solar flares, CMEs, and geomagnetic storms in real time — giving farmers advance warning to activate backup systems before a storm hits.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Space_weather#Monitoring_and_forecasting', wikiLabel: 'Space Weather Monitoring', color: 'blue', textColor: 'var(--neon-blue)',
  },
  {
    icon: '🔭', title: 'The Solar Cycle',
    desc: 'The Sun follows an approximately 11-year cycle of activity. During solar maximum — the cycle\'s peak — solar flares and CMEs are most frequent. Farmers using precision technology should be especially vigilant during solar maximum periods, which can last several years.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Solar_cycle', wikiLabel: 'Solar Cycle', color: 'yellow', textColor: 'var(--solar-yellow)',
  },
  {
    icon: '🧲', title: "Earth's Magnetosphere",
    desc: "Earth's magnetosphere acts as a natural shield against solar wind. During geomagnetic storms, it is compressed and distorted, allowing more energetic particles to reach lower altitudes — disrupting radio signals and inducing currents in farm equipment and electrical infrastructure.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Magnetosphere', wikiLabel: "Earth's Magnetosphere", color: 'blue', textColor: 'var(--neon-blue)',
  },
  {
    icon: '☢️', title: 'Space Weather Effects on Technology',
    desc: 'Space weather affects power grids, pipelines, aviation, and agriculture. Major events include the 1989 Quebec blackout and the 2003 Halloween storms that disrupted satellites worldwide. Understanding these effects is crucial for designing resilient agricultural technology.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Space_weather#Effects', wikiLabel: 'Space Weather Effects', color: 'orange', textColor: 'var(--neon-orange)',
  },
];

const SpaceWeatherPage = () => (
  <div className="page-content">
    <style>{`
      @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      .sw-section { animation: fadeUp 0.35s ease-out both; }
    `}</style>

    <section className="section">
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <div className="badge badge-yellow" style={{ marginBottom: 16 }}>☀️ Space Weather</div>
          <h1 className="section-title">Understanding Space Weather</h1>
          <p className="section-subtitle">
            How events 150 million kilometres away can disrupt farming technology on Earth.
            Click <strong style={{ color: 'var(--neon-blue)' }}>Explore on Wikipedia</strong> on any section to learn more in a new tab.
          </p>
        </div>

        {/* Sun-Earth Connection */}
        <div className="card sw-section" style={{
          background: 'linear-gradient(135deg, rgba(255,215,0,0.06), rgba(255,107,53,0.06))',
          border: '1px solid rgba(255,215,0,0.25)', padding: 32, marginBottom: 8,
        }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.3rem', color: 'var(--solar-yellow)', marginBottom: 14 }}>
            🔭 The Sun-Earth Connection
          </h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.85, fontSize: '0.98rem', marginBottom: 22 }}>
            The Sun is constantly active, emitting streams of charged particles called solar wind. Occasionally it releases
            massive bursts of energy — solar flares and coronal mass ejections — that travel through space and interact with
            Earth's magnetic field. These interactions create "space weather" which can affect everything from power grids to
            the GPS systems that guide modern farming equipment.
          </p>
          <ExploreButton url="https://en.wikipedia.org/wiki/Space_weather" label="Space Weather" color="yellow" />
        </div>

        <SectionDivider label="SPACE WEATHER EVENTS" />

        {/* Concept cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {concepts.map((c, i) => (
            <div key={i} className="card sw-section" style={{ padding: 32, borderLeft: `4px solid ${c.accentColor}50`, animationDelay: `${i * 0.08}s` }}>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div style={{ fontSize: '3rem', minWidth: 56, textAlign: 'center', paddingTop: 4 }}>{c.icon}</div>
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, flexWrap: 'wrap' }}>
                    <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.2rem', color: 'var(--text-bright)', margin: 0 }}>{c.title}</h2>
                    <span className={`badge ${c.badge}`}>{c.badgeText}</span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.75, marginBottom: 14, fontSize: '0.94rem' }}>{c.desc}</p>
                  <div style={{ background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.22)', borderRadius: 8, padding: '11px 15px', marginBottom: 14 }}>
                    <strong style={{ color: 'var(--neon-orange)', fontSize: '0.82rem' }}>🚜 Agricultural Impact:</strong>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginTop: 4, marginBottom: 0, lineHeight: 1.6 }}>{c.impact}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
                    {c.facts.map((f, fi) => (
                      <span key={fi} style={{ background: `${c.accentColor}12`, border: `1px solid ${c.accentColor}30`, borderRadius: 6, padding: '4px 11px', fontSize: '0.78rem', color: c.accentColor }}>⚡ {f}</span>
                    ))}
                  </div>
                  <ExploreButton url={c.wikiUrl} label={c.wikiLabel} color={c.btnColor} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <SectionDivider label="KP INDEX — STORM SEVERITY" />

        {/* Kp Index */}
        <div className="card sw-section" style={{ padding: 32 }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.2rem', color: 'var(--neon-blue)', marginBottom: 8 }}>
            📊 The Kp Index — Storm Severity Scale
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: 22, lineHeight: 1.65 }}>
            The planetary K-index (Kp) measures the global disturbance of Earth's magnetic field on a scale of 0 to 9.
            It is the primary tool used by scientists and farmers to gauge the severity of geomagnetic storms
            and their potential impact on GPS and electronics.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 12, marginBottom: 26 }}>
            {kpLevels.map((item, i) => (
              <div key={i} style={{ background: `${item.color}10`, border: `1px solid ${item.color}40`, borderRadius: 12, padding: '16px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.4rem', fontFamily: 'Orbitron', fontWeight: 700, color: item.color }}>Kp {item.kp}</div>
                <div style={{ fontSize: '0.72rem', color: item.color, margin: '5px 0', fontWeight: 600 }}>{item.level}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{item.desc}</div>
              </div>
            ))}
          </div>
          <ExploreButton url="https://en.wikipedia.org/wiki/K-index" label="Kp Index" color="blue" />
        </div>

        <SectionDivider label="DEEPER TOPICS" />

        {/* Extra sections grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
          {extraSections.map((sec, i) => (
            <div key={i} className="card sw-section" style={{ padding: 28, animationDelay: `${i * 0.07}s` }}>
              <h2 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: sec.textColor, marginBottom: 12 }}>
                {sec.icon} {sec.title}
              </h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '0.9rem', marginBottom: 18 }}>{sec.desc}</p>
              <ExploreButton url={sec.wikiUrl} label={sec.wikiLabel} color={sec.color} />
            </div>
          ))}
        </div>

        {/* Bottom callout */}
        <div style={{
          marginTop: 48,
          background: 'linear-gradient(135deg, rgba(0,207,255,0.05), rgba(0,255,136,0.05))',
          border: '1px solid rgba(0,207,255,0.18)', borderRadius: 16, padding: '26px 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
        }}>
          <div>
            <h3 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--neon-blue)', marginBottom: 6 }}>📚 Want to go deeper?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem', margin: 0, lineHeight: 1.6 }}>
              Each section above links to a dedicated Wikipedia article. Click any <strong style={{ color: 'var(--neon-blue)' }}>Explore on Wikipedia</strong> button to open a new tab.
            </p>
          </div>
          <ExploreButton url="https://en.wikipedia.org/wiki/Space_weather" label="Full Space Weather Overview" color="blue" />
        </div>

      </div>
    </section>
  </div>
);

export default SpaceWeatherPage;
