import React, { useState, useEffect } from 'react';
import axios from 'axios';

const NASADataPage = () => {
  const [summary, setSummary] = useState(null);
  const [flares, setFlares] = useState([]);
  const [storms, setStorms] = useState([]);
  const [apod, setApod] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [summaryRes, flaresRes, stormsRes, apodRes] = await Promise.allSettled([
        axios.get('/api/nasa/space-weather-summary'),
        axios.get('/api/nasa/solar-flares'),
        axios.get('/api/nasa/geomag-storms'),
        axios.get('/api/nasa/apod'),
      ]);
      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value.data.data);
      if (flaresRes.status === 'fulfilled') setFlares(flaresRes.value.data.data || []);
      if (stormsRes.status === 'fulfilled') setStorms(stormsRes.value.data.data || []);
      if (apodRes.status === 'fulfilled') setApod(apodRes.value.data.data);
    } catch {}
    finally { setLoading(false); }
  };

  const flareClassColor = (cls) => {
    if (!cls) return 'var(--text-muted)';
    if (cls.startsWith('X')) return '#ff4757';
    if (cls.startsWith('M')) return '#ff8c00';
    if (cls.startsWith('C')) return '#ffd700';
    return '#00ff88';
  };

  const kpColor = (kp) => {
    if (kp >= 7) return '#ff4757';
    if (kp >= 5) return '#ff8c00';
    if (kp >= 3) return '#ffd700';
    return '#00ff88';
  };

  const tabs = ['overview', 'solar_flares', 'geomag_storms', 'apod'];

  return (
    <div className="page-content">
      <section className="section">
        <div className="container">
          <div style={{ marginBottom: 40 }}>
            <div className="badge badge-blue" style={{ marginBottom: 16 }}>📡 NASA Data</div>
            <h1 className="section-title">Real-Time Space Weather Data</h1>
            <p className="section-subtitle">
              Live data from NASA's DONKI API — see how current space activity affects agriculture
            </p>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 32, flexWrap: 'wrap' }}>
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-outline'}`}
                style={{ textTransform: 'capitalize' }}>
                {tab === 'solar_flares' ? '☀️ Solar Flares'
                  : tab === 'geomag_storms' ? '🌊 Geomag Storms'
                  : tab === 'apod' ? '🔭 APOD'
                  : '📊 Overview'}
              </button>
            ))}
            <button className="btn btn-outline" onClick={fetchAll} style={{ marginLeft: 'auto' }}>
              🔄 Refresh
            </button>
          </div>

          {loading ? (
            <div className="spinner" />
          ) : (
            <>
              {/* Overview Tab */}
              {activeTab === 'overview' && summary && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
                    <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>Kp Index</div>
                      <div style={{ fontSize: '3rem', fontFamily: 'Orbitron', fontWeight: 700, color: kpColor(summary.current_kp_index) }}>
                        {summary.current_kp_index}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>/ 9 max</div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>Solar Activity</div>
                      <div style={{ fontSize: '1.6rem', fontFamily: 'Orbitron', fontWeight: 700, color: 'var(--solar-yellow)' }}>
                        {summary.solar_activity}
                      </div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>GPS Impact</div>
                      <div style={{ fontSize: '1.6rem', fontFamily: 'Orbitron', fontWeight: 700, color: 'var(--neon-blue)' }}>
                        {summary.gps_impact}
                      </div>
                    </div>
                    <div className="card" style={{ textAlign: 'center', padding: 28 }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 8 }}>Farm Alert</div>
                      <div style={{ fontSize: '1.6rem', fontFamily: 'Orbitron', fontWeight: 700, color: summary.agriculture_alert ? 'var(--neon-orange)' : 'var(--neon-green)' }}>
                        {summary.agriculture_alert ? '⚠️ ACTIVE' : '✅ SAFE'}
                      </div>
                    </div>
                  </div>

                  {/* Impact table */}
                  <div className="card">
                    <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.1rem', color: 'var(--neon-blue)', marginBottom: 20 }}>
                      🚜 Current Impact on Farming Technology
                    </h2>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid var(--glass-border)' }}>
                          {['Technology', 'Status', 'Impact Level', 'Recommendation'].map(h => (
                            <th key={h} style={{ textAlign: 'left', padding: '8px 12px', color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          { tech: 'GPS Tractors', status: summary.gps_impact === 'Minimal' ? '✅ Normal' : '⚠️ Degraded', level: summary.gps_impact, rec: summary.gps_impact === 'Minimal' ? 'Normal operation' : 'Use manual backup' },
                          { tech: 'Satellite Comms', status: summary.solar_activity === 'Low' ? '✅ Normal' : '⚠️ Possible issues', level: summary.solar_activity, rec: 'Monitor connectivity' },
                          { tech: 'IoT Sensors', status: '✅ Normal', level: 'Minimal', rec: 'Continue monitoring' },
                          { tech: 'Drones', status: summary.current_kp_index >= 5 ? '⚠️ GPS unreliable' : '✅ Normal', level: summary.current_kp_index >= 5 ? 'High' : 'Low', rec: summary.current_kp_index >= 5 ? 'Delay operations' : 'Safe to operate' },
                        ].map((row, i) => (
                          <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                            <td style={{ padding: '12px', color: 'var(--text-bright)', fontSize: '0.9rem' }}>{row.tech}</td>
                            <td style={{ padding: '12px', fontSize: '0.9rem' }}>{row.status}</td>
                            <td style={{ padding: '12px', fontSize: '0.9rem', color: row.level === 'Minimal' || row.level === 'Low' ? 'var(--neon-green)' : 'var(--neon-orange)' }}>{row.level}</td>
                            <td style={{ padding: '12px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{row.rec}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Solar Flares Tab */}
              {activeTab === 'solar_flares' && (
                <div>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
                    Solar flares from the past 30 days. X-class is most powerful, A-class is weakest.
                  </p>
                  {flares.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                      <p style={{ color: 'var(--text-muted)' }}>No solar flares recorded in this period. Low solar activity!</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {flares.map((flare, i) => (
                        <div key={i} className="card" style={{ padding: 20 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                            <div>
                              <span style={{
                                fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.4rem',
                                color: flareClassColor(flare.classType),
                              }}>
                                {flare.classType || 'Unknown'}
                              </span>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                                📍 {flare.sourceLocation || 'Unknown location'}
                              </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                Start: {flare.startTime ? new Date(flare.startTime).toLocaleString() : 'N/A'}
                              </div>
                              {flare.linkedEvents?.length > 0 && (
                                <span className="badge badge-orange" style={{ marginTop: 6 }}>CME Linked</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Geomag Storms Tab */}
              {activeTab === 'geomag_storms' && (
                <div>
                  <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
                    Geomagnetic storms from the past 30 days measured by Kp index (0-9).
                  </p>
                  {storms.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 40 }}>
                      <p style={{ color: 'var(--text-muted)' }}>No significant geomagnetic storms recorded. Calm space weather!</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {storms.map((storm, i) => (
                        <div key={i} className="card" style={{ padding: 20 }}>
                          <div style={{ marginBottom: 12 }}>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                              Started: {storm.startTime ? new Date(storm.startTime).toLocaleString() : 'N/A'}
                            </div>
                          </div>
                          {storm.allKpIndex?.map((kp, ki) => (
                            <div key={ki} style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                              <div style={{
                                width: 50, height: 50, borderRadius: '50%',
                                background: `${kpColor(kp.kpIndex)}20`,
                                border: `2px solid ${kpColor(kp.kpIndex)}`,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontFamily: 'Orbitron', fontWeight: 700,
                                color: kpColor(kp.kpIndex), fontSize: '1.1rem',
                              }}>
                                {kp.kpIndex}
                              </div>
                              <div>
                                <div style={{ color: kpColor(kp.kpIndex), fontWeight: 600 }}>Kp = {kp.kpIndex}</div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                  {new Date(kp.observedTime).toLocaleString()} · Source: {kp.source}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* APOD Tab */}
              {activeTab === 'apod' && apod && (
                <div className="card" style={{ padding: 32 }}>
                  <div className="badge badge-blue" style={{ marginBottom: 16 }}>NASA Astronomy Picture of the Day</div>
                  <h2 style={{ fontFamily: 'Orbitron', fontSize: '1.3rem', color: 'var(--text-bright)', marginBottom: 16 }}>
                    {apod.title}
                  </h2>
                  {apod.media_type === 'image' && apod.url && (
                    <img src={apod.url} alt={apod.title}
                      style={{ width: '100%', borderRadius: 12, marginBottom: 20, maxHeight: 400, objectFit: 'cover' }}
                      onError={e => e.target.style.display = 'none'}
                    />
                  )}
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.8, fontSize: '0.95rem' }}>{apod.explanation}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 16 }}>📅 {apod.date}</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default NASADataPage;
