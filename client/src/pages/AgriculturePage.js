import React, { useState } from 'react';

// ── Reusable Wikipedia Explore Button ──────────────────────────
const ExploreButton = ({ url, label, color = 'green' }) => {
  const colors = {
    blue:   { bg: 'rgba(0,207,255,0.10)', border: 'rgba(0,207,255,0.35)', text: '#00cfff', hover: 'rgba(0,207,255,0.20)' },
    green:  { bg: 'rgba(0,255,136,0.10)', border: 'rgba(0,255,136,0.35)', text: '#00ff88', hover: 'rgba(0,255,136,0.20)' },
    yellow: { bg: 'rgba(255,215,0,0.10)', border: 'rgba(255,215,0,0.35)', text: '#ffd700', hover: 'rgba(255,215,0,0.20)' },
    orange: { bg: 'rgba(255,107,53,0.10)', border: 'rgba(255,107,53,0.35)', text: '#ff8c00', hover: 'rgba(255,107,53,0.20)' },
  };
  const c = colors[color] || colors.green;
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
    <div style={{ flex: 1, height: 1, background: 'rgba(0,255,136,0.12)' }} />
    <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontFamily: 'Orbitron', letterSpacing: 2 }}>{label}</span>
    <div style={{ flex: 1, height: 1, background: 'rgba(0,255,136,0.12)' }} />
  </div>
);

const technologies = [
  {
    icon: '🚜', title: 'GPS-Guided Tractors',
    badge: 'badge-orange', badgeText: 'High Risk',
    desc: 'Modern tractors use GPS receivers accurate to within 2.5 cm to automate plowing, seeding, and harvesting. They can operate autonomously without a driver.',
    spaceImpact: 'During a solar storm, GPS accuracy degrades from 2.5 cm to over 10 meters — causing tractors to overlap rows, damage crops, or miss sections entirely.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Precision_agriculture',
    wikiLabel: 'Precision Agriculture', btnColor: 'green',
  },
  {
    icon: '💧', title: 'Smart Irrigation Systems',
    badge: 'badge-blue', badgeText: 'Medium Risk',
    desc: 'IoT sensors measure soil moisture, weather data, and crop needs. Connected via satellite or cellular networks, they automate water delivery to optimize crop growth.',
    spaceImpact: 'Communication blackouts from solar flares can disconnect sensor networks. Sensors may report incorrect data if electromagnetic interference affects readings.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Irrigation_management',
    wikiLabel: 'Smart Irrigation', btnColor: 'blue',
  },
  {
    icon: '🚁', title: 'Agricultural Drones',
    badge: 'badge-orange', badgeText: 'High Risk',
    desc: 'Drones survey large fields in minutes using GPS waypoints and computer vision to detect crop health, pest infestations, apply pesticides, and map field conditions.',
    spaceImpact: 'GPS-dependent navigation fails during geomagnetic storms. Drones may lose position lock and require emergency landing, potentially crashing into crops.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Agricultural_drone',
    wikiLabel: 'Agricultural Drones', btnColor: 'orange',
  },
  {
    icon: '📡', title: 'Satellite Communication',
    badge: 'badge-orange', badgeText: 'High Risk',
    desc: 'Remote farms use satellites for internet connectivity, weather data, market prices, and remote monitoring. Systems like Starlink provide broadband to rural areas.',
    spaceImpact: 'Solar storms degrade satellite signals and increase atmospheric drag, affecting satellite orbits. In extreme events, satellites may be temporarily taken offline.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Satellite_Internet_access',
    wikiLabel: 'Satellite Communication', btnColor: 'blue',
  },
  {
    icon: '🌱', title: 'Soil & Crop Sensors',
    badge: 'badge-blue', badgeText: 'Medium Risk',
    desc: 'Electronic sensors buried in fields measure soil pH, temperature, moisture, and nutrient levels. They transmit data wirelessly to farm management systems.',
    spaceImpact: 'Electromagnetic interference from solar activity can cause sensors to malfunction or transmit incorrect data, leading to wrong fertilization or irrigation decisions.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Soil_sensor',
    wikiLabel: 'Soil Sensors', btnColor: 'green',
  },
  {
    icon: '🏗️', title: 'Automated Farm Machinery',
    badge: 'badge-yellow', badgeText: 'Low-Med Risk',
    desc: 'Combines, seeders, and sprayers with computer controls coordinate operations. ISOBUS technology allows implements to communicate with tractors automatically.',
    spaceImpact: 'Electronic control systems are vulnerable to geomagnetically induced currents (GIC), which can damage sensitive electronics during severe storms.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Agricultural_machinery',
    wikiLabel: 'Farm Machinery', btnColor: 'yellow',
  },
];

const mitigations = [
  {
    icon: '🛡️', title: 'Faraday Shielding',
    desc: 'Install electromagnetic shielding in equipment control boxes to protect sensitive electronics from the electromagnetic pulses that accompany solar storms.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Faraday_cage', wikiLabel: 'Faraday Cage', btnColor: 'blue',
  },
  {
    icon: '📋', title: 'Manual Backup Plans',
    desc: 'Maintain manual operation capability for all automated systems. Train workers on manual procedures so farm operations can continue when technology fails.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Business_continuity_planning', wikiLabel: 'Backup Planning', btnColor: 'green',
  },
  {
    icon: '🌐', title: 'Multiple Networks',
    desc: 'Use both satellite and cellular backup communications to ensure connectivity during disruptions. Redundant networks prevent single points of failure.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Network_redundancy', wikiLabel: 'Network Redundancy', btnColor: 'blue',
  },
  {
    icon: '📱', title: 'Space Weather Alerts',
    desc: 'Subscribe to NOAA space weather alerts to get advance warning of upcoming solar events — giving time to prepare backup systems before a storm hits.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Space_weather_forecasting', wikiLabel: 'Space Weather Forecasting', btnColor: 'orange',
  },
  {
    icon: '💾', title: 'Offline Maps',
    desc: 'Download GPS field maps locally on tractors so operations can continue with reduced GPS accuracy during solar storms, without needing real-time satellite data.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Offline_maps', wikiLabel: 'Offline Maps', btnColor: 'green',
  },
  {
    icon: '⚡', title: 'Surge Protection',
    desc: 'Install surge protectors on all electronic farm equipment to prevent damage from geomagnetically induced currents (GIC) that flow through the ground during storms.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Surge_protector', wikiLabel: 'Surge Protection', btnColor: 'yellow',
  },
];

const extraInfoSections = [
  {
    icon: '⚡', title: 'Geomagnetically Induced Currents (GIC)',
    textColor: 'var(--neon-green)',
    desc: 'Geomagnetically induced currents are electrical currents that flow through the ground and into man-made conductors — including power lines, pipelines, and farm equipment — during geomagnetic storms. They can damage transformers, corrode pipelines, and destroy sensitive electronic components in agricultural machinery. Installing proper surge protection and grounding systems is critical for farms in high-latitude regions.',
    wikiUrl: 'https://en.wikipedia.org/wiki/Geomagnetically_induced_current', wikiLabel: 'GIC', btnColor: 'green',
  },
  {
    icon: '🛰️', title: 'GPS and GNSS in Agriculture',
    textColor: 'var(--neon-green)',
    desc: "The Global Navigation Satellite System (GNSS) — including the American GPS, European Galileo, Russian GLONASS, and Chinese BeiDou — is the backbone of precision agriculture. Solar storms distort the ionosphere, causing signal delays and positioning errors. Farmers increasingly rely on multiple GNSS constellations and ground-based correction systems (RTK) to improve accuracy and resilience.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Global_Navigation_Satellite_System', wikiLabel: 'GNSS', btnColor: 'blue',
  },
  {
    icon: '🌐', title: 'Internet of Things (IoT) in Farming',
    textColor: 'var(--neon-green)',
    desc: "The Internet of Things connects thousands of sensors, machines, and systems across a modern farm. From soil moisture probes to automated harvesters, IoT enables real-time monitoring and autonomous decision-making. However, a single space weather event disrupting cellular or satellite communications can simultaneously knock out monitoring for an entire farm — making redundancy and backups essential.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Internet_of_things#Agriculture', wikiLabel: 'IoT in Agriculture', btnColor: 'blue',
  },
  {
    icon: '🌾', title: 'The Future of Smart Farming',
    textColor: 'var(--neon-green)',
    desc: "Smart farming integrates AI, machine learning, robotics, and big data into agricultural operations. As farms become increasingly automated, their vulnerability to space weather grows proportionally. Future farms will need built-in space weather resilience — including AI systems that automatically switch to backup modes when solar activity is detected, and self-healing sensor networks.",
    wikiUrl: 'https://en.wikipedia.org/wiki/Smart_farming', wikiLabel: 'Smart Farming', btnColor: 'green',
  },
];

const AgriculturePage = () => (
  <div className="page-content">
    <style>{`
      @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
      .ag-section { animation: fadeUp 0.35s ease-out both; }
    `}</style>

    <section className="section">
      <div className="container">

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <div className="badge badge-green" style={{ marginBottom: 16 }}>🚜 Modern Agriculture</div>
          <h1 className="section-title">Technology in Modern Farming</h1>
          <p className="section-subtitle">
            How space weather threatens the technology backbone of 21st century agriculture.
            Click <strong style={{ color: 'var(--neon-green)' }}>Explore on Wikipedia</strong> on any section to learn more in a new tab.
          </p>
        </div>

        {/* The Digital Farm Revolution */}
        <div className="card ag-section" style={{
          background: 'linear-gradient(135deg, rgba(0,255,136,0.05), rgba(0,207,255,0.05))',
          border: '1px solid rgba(0,255,136,0.22)', padding: 32, marginBottom: 8,
        }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.2rem', color: 'var(--neon-green)', marginBottom: 14 }}>
            🌍 The Digital Farm Revolution
          </h2>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.85, marginBottom: 22, fontSize: '0.97rem' }}>
            Modern agriculture is deeply dependent on GPS, satellite communications, and electronic control systems.
            Precision farming can increase crop yields by 15–20% while reducing water and fertilizer use.
            But this technological dependence creates a new vulnerability: space weather.
            A single major solar storm can disrupt operations across millions of acres.
          </p>
          <ExploreButton url="https://en.wikipedia.org/wiki/Precision_agriculture" label="Precision Agriculture" color="green" />
        </div>

        <SectionDivider label="TECHNOLOGIES AT RISK" />

        {/* Section header with explore */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.3rem', color: 'var(--text-bright)', margin: 0 }}>
            Farm Technologies Vulnerable to Space Weather
          </h2>
          <ExploreButton url="https://en.wikipedia.org/wiki/Agricultural_technology" label="AgriTech Overview" color="green" />
        </div>

        <div className="grid-2" style={{ marginBottom: 8 }}>
          {technologies.map((tech, i) => (
            <div key={i} className="card ag-section" style={{ padding: 28, animationDelay: `${i * 0.07}s` }}>
              {/* Title row */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
                <span style={{ fontSize: '2.2rem', flexShrink: 0 }}>{tech.icon}</span>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--text-bright)', margin: '0 0 5px' }}>
                    {tech.title}
                  </h3>
                  <span className={`badge ${tech.badge}`}>{tech.badgeText}</span>
                </div>
              </div>

              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 14 }}>{tech.desc}</p>

              <div style={{ background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
                <p style={{ fontSize: '0.84rem', color: '#ff8a95', margin: 0, lineHeight: 1.55 }}>
                  <strong>⚠️ Space Weather Impact:</strong> {tech.spaceImpact}
                </p>
              </div>

              <ExploreButton url={tech.wikiUrl} label={tech.wikiLabel} color={tech.btnColor} />
            </div>
          ))}
        </div>

        <SectionDivider label="PROTECTION STRATEGIES" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.3rem', color: 'var(--text-bright)', margin: 0 }}>
            🛡️ How Farmers Can Protect Their Technology
          </h2>
          <ExploreButton url="https://en.wikipedia.org/wiki/Space_weather#Impacts" label="Space Weather Impacts" color="orange" />
        </div>

        <div className="grid-3" style={{ marginBottom: 8 }}>
          {mitigations.map((m, i) => (
            <div key={i} className="card ag-section" style={{
              padding: 24, background: 'rgba(0,207,255,0.04)', border: '1px solid rgba(0,207,255,0.14)',
              animationDelay: `${i * 0.07}s`,
            }}>
              <div style={{ fontSize: '1.8rem', marginBottom: 10 }}>{m.icon}</div>
              <h3 style={{ fontFamily: 'Orbitron', fontSize: '0.9rem', color: 'var(--neon-blue)', marginBottom: 8 }}>{m.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.65, marginBottom: 16 }}>{m.desc}</p>
              <ExploreButton url={m.wikiUrl} label={m.wikiLabel} color={m.btnColor} />
            </div>
          ))}
        </div>

        <SectionDivider label="ADDITIONAL INFORMATION" />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: 20 }}>
          {extraInfoSections.map((sec, i) => (
            <div key={i} className="card ag-section" style={{ padding: 28, animationDelay: `${i * 0.08}s` }}>
              <h2 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: sec.textColor, marginBottom: 12 }}>
                {sec.icon} {sec.title}
              </h2>
              <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '0.9rem', marginBottom: 18 }}>{sec.desc}</p>
              <ExploreButton url={sec.wikiUrl} label={sec.wikiLabel} color={sec.btnColor} />
            </div>
          ))}
        </div>

        {/* Bottom callout */}
        <div style={{
          marginTop: 48,
          background: 'linear-gradient(135deg, rgba(0,255,136,0.05), rgba(0,207,255,0.05))',
          border: '1px solid rgba(0,255,136,0.18)', borderRadius: 16, padding: '26px 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
        }}>
          <div>
            <h3 style={{ fontFamily: 'Orbitron', fontSize: '1rem', color: 'var(--neon-green)', marginBottom: 6 }}>📚 Want to go deeper?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.87rem', margin: 0, lineHeight: 1.6 }}>
              Each section above links to a dedicated Wikipedia article. Click any <strong style={{ color: 'var(--neon-green)' }}>Explore on Wikipedia</strong> button to open a new tab.
            </p>
          </div>
          <ExploreButton url="https://en.wikipedia.org/wiki/Precision_agriculture" label="Full Agriculture Article" color="green" />
        </div>

      </div>
    </section>
  </div>
);

export default AgriculturePage;
