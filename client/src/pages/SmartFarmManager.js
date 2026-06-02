import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ScoreBoard from '../components/ScoreBoard';

// ── System definitions ────────────────────────────────────────
const INITIAL_SYSTEMS = [
  { id: 'irrigation', name: 'Irrigation',       icon: '💧', status: 'active', health: 100, water: 80  },
  { id: 'sensors',    name: 'Crop Sensors',      icon: '🌱', status: 'active', health: 100, accuracy: 95 },
  { id: 'machinery',  name: 'GPS Machinery',     icon: '🚜', status: 'active', health: 100, gps: 98    },
  { id: 'comms',      name: 'Satellite Comms',   icon: '📡', status: 'active', health: 100, signal: 100},
  { id: 'drones',     name: 'Farm Drones',       icon: '🚁', status: 'active', health: 100, battery: 90},
];

const EVENTS = [
  {
    id: 'solar_flare',
    title: '☀️ X-Class Solar Flare!',
    desc: 'A powerful X-class solar flare is disrupting satellite signals and GPS across the farm.',
    affects: ['machinery', 'comms', 'drones'],
    severity: 'high',
    actions: [
      { label: 'Activate surge protection on all systems', effect: { farmHealth: 5,  cropHealth: 0,  water: 0 }, systemEffect: { all: -5  }, correct: true,  points: 20, feedback: '✅ Excellent! Surge protection saved your systems.' },
      { label: 'Shut down GPS machinery only',            effect: { farmHealth: -5, cropHealth: -5, water: 0 }, systemEffect: { machinery: -10 }, correct: false, points: 8,  feedback: '⚠️ Partial — other systems were still exposed to the flare.' },
      { label: 'Continue operations, monitor closely',    effect: { farmHealth:-15, cropHealth:-10, water:-10}, systemEffect: { all: -20 }, correct: false, points: 0,  feedback: '❌ Equipment damage! Flares need immediate protective action.' },
    ],
  },
  {
    id: 'gps_failure',
    title: '📡 GPS System Failure!',
    desc: 'Geomagnetic storm has completely knocked out GPS. Tractors and drones are navigating blindly.',
    affects: ['machinery', 'drones'],
    severity: 'high',
    actions: [
      { label: 'Switch machinery to offline map mode',    effect: { farmHealth: 5,  cropHealth: 5,  water: 0 }, systemEffect: { machinery: 0, drones: 0 }, correct: true,  points: 20, feedback: '✅ Smart! Offline maps kept operations running safely.' },
      { label: 'Ground drones, continue tractor slowly',  effect: { farmHealth: 0,  cropHealth: -5, water: 0 }, systemEffect: { drones: -5, machinery: -5 }, correct: false, points: 10, feedback: '⚠️ Safe but slow — crop coverage reduced.' },
      { label: 'Ignore and hope GPS returns quickly',     effect: { farmHealth:-20, cropHealth:-15, water:-5 }, systemEffect: { machinery: -25, drones: -20 }, correct: false, points: 0,  feedback: '❌ Tractor veered off-course! Major crop damage.' },
    ],
  },
  {
    id: 'sensor_malfunction',
    title: '🌱 Sensor Malfunction!',
    desc: 'Electromagnetic interference is causing crop sensors to report wildly incorrect readings.',
    affects: ['sensors', 'irrigation'],
    severity: 'medium',
    actions: [
      { label: 'Disable sensors, switch to manual checks',  effect: { farmHealth: 0,  cropHealth: 5,  water: 5  }, systemEffect: { sensors: 0, irrigation: 0 }, correct: true,  points: 15, feedback: '✅ Correct! Manual monitoring avoids bad automated decisions.' },
      { label: 'Trust the sensors and auto-irrigate',       effect: { farmHealth:-10, cropHealth:-10, water:-20 }, systemEffect: { sensors: -10, irrigation: -15 }, correct: false, points: 0,  feedback: '❌ Overwatering! Sensors gave wrong readings causing flooding.' },
      { label: 'Recalibrate sensors remotely',              effect: { farmHealth: 5,  cropHealth: 0,  water: 0  }, systemEffect: { sensors: -5 }, correct: true,  points: 12, feedback: '✅ Good — recalibration worked with minor delay.' },
    ],
  },
  {
    id: 'comms_loss',
    title: '🛰️ Satellite Communication Lost!',
    desc: 'All satellite internet is down. Farm remote monitoring and market data connections are offline.',
    affects: ['comms'],
    severity: 'medium',
    actions: [
      { label: 'Activate cellular network backup',          effect: { farmHealth: 5,  cropHealth: 0, water: 0 }, systemEffect: { comms: 0 }, correct: true,  points: 15, feedback: '✅ Perfect! Cellular backup keeps your farm connected.' },
      { label: 'Operate farm fully offline',                effect: { farmHealth:-5,  cropHealth: 0, water:-5 }, systemEffect: { comms: -10 }, correct: false, points: 5,  feedback: '⚠️ Farm runs but you miss critical weather updates.' },
      { label: 'Wait for satellite to restore',             effect: { farmHealth:-15, cropHealth:-5, water:-10}, systemEffect: { comms: -20 }, correct: false, points: 0,  feedback: '❌ Waiting too long caused missed irrigation schedules.' },
    ],
  },
  {
    id: 'cme_impact',
    title: '🌩️ CME Direct Hit!',
    desc: 'A Coronal Mass Ejection has struck Earth. All electronic farm systems are at critical risk.',
    affects: ['irrigation', 'sensors', 'machinery', 'comms', 'drones'],
    severity: 'critical',
    actions: [
      { label: 'Emergency shutdown + Faraday protection',   effect: { farmHealth: 10, cropHealth: 0,  water: 0  }, systemEffect: { all: -5  }, correct: true,  points: 25, feedback: '✅ Brilliant! Emergency protocols protected all systems.' },
      { label: 'Protect machinery only — most expensive',   effect: { farmHealth:-5,  cropHealth:-5, water:-10 }, systemEffect: { machinery: 0, all: -15 }, correct: false, points: 8,  feedback: '⚠️ Machinery safe but sensors and comms were damaged.' },
      { label: 'Continue operating — CMEs are exaggerated', effect: { farmHealth:-30, cropHealth:-20, water:-20}, systemEffect: { all: -30 }, correct: false, points: 0,  feedback: '❌ Catastrophic! CMEs are very real — systems severely damaged.' },
    ],
  },
];

function shuffle(arr) {
  const a = [...arr]; for (let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a;
}

// ── Component ─────────────────────────────────────────────────
const SmartFarmManager = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [phase, setPhase]     = useState('intro');
  const [systems, setSystems] = useState(INITIAL_SYSTEMS.map(s => ({ ...s })));
  const [farmHealth, setFarmHealth]   = useState(100);
  const [cropHealth, setCropHealth]   = useState(100);
  const [waterLevel, setWaterLevel]   = useState(80);
  const [score, setScore]             = useState(0);
  const [queue, setQueue]             = useState([]);
  const [currentEvent, setCurrentEvent] = useState(null);
  const [round, setRound]             = useState(0);
  const [feedback, setFeedback]       = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [alertLevel,   setAlertLevel]   = useState('normal');
  const [gameTimeLeft, setGameTimeLeft] = useState(GAME_TIME_LIMIT);
  const TOTAL_ROUNDS = 5;
  const GAME_TIME_LIMIT = 120; // 120 seconds
  const timerRef     = useRef(null);
  const countdownRef = useRef(null);

  const addNotification = (msg, type = 'info') => {
    const id = Date.now();
    setNotifications(n => [{ id, msg, type }, ...n.slice(0, 3)]);
    setTimeout(() => setNotifications(n => n.filter(x => x.id !== id)), 4000);
  };

  const applySystemEffect = useCallback((effectMap) => {
    setSystems(prev => prev.map(sys => {
      const delta = effectMap.all !== undefined ? effectMap.all : (effectMap[sys.id] ?? 0);
      return { ...sys, health: Math.min(100, Math.max(0, sys.health + delta)),
               status: sys.health + delta <= 20 ? 'failure' : sys.health + delta <= 50 ? 'warning' : 'active' };
    }));
  }, []);

  const startGame = () => {
    setSystems(INITIAL_SYSTEMS.map(s => ({ ...s })));
    setFarmHealth(100); setCropHealth(100); setWaterLevel(80);
    setScore(0); setRound(0); setFeedback(null); setNotifications([]);
    setGameTimeLeft(GAME_TIME_LIMIT);
    const q = shuffle(EVENTS).slice(0, TOTAL_ROUNDS);
    setQueue(q);
    setPhase('dashboard');
    addNotification('🌾 Farm systems online. Monitoring for space weather events...', 'info');
    timerRef.current = setTimeout(() => triggerEvent(q), 3000);

    // Global countdown
    clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setGameTimeLeft(t => {
        if (t <= 1) {
          clearInterval(countdownRef.current);
          clearTimeout(timerRef.current);
          setPhase('win'); // time up → show score earned so far
          return 0;
        }
        return t - 1;
      });
    }, 1000);
  };

  const triggerEvent = useCallback((q) => {
    if (!q || q.length === 0) return;
    const ev = q[0];
    setCurrentEvent(ev);
    setAlertLevel(ev.severity);
    setPhase('event');
    addNotification(`⚠️ ${ev.title}`, 'alert');
  }, []);

  const handleAction = (action) => {
    clearTimeout(timerRef.current);
    const newFarm  = Math.min(100, Math.max(0, farmHealth  + action.effect.farmHealth));
    const newCrop  = Math.min(100, Math.max(0, cropHealth  + action.effect.cropHealth));
    const newWater = Math.min(100, Math.max(0, waterLevel  + action.effect.water));
    setFarmHealth(newFarm); setCropHealth(newCrop); setWaterLevel(newWater);
    setScore(s => s + action.points);
    applySystemEffect(action.systemEffect);
    setFeedback({ text: action.feedback, correct: action.correct, points: action.points });
    setAlertLevel('normal');
    setPhase('feedback');

    if (newFarm <= 0 || newCrop <= 0) {
      clearInterval(countdownRef.current);
      setTimeout(() => setPhase('gameover'), 2200);
      return;
    }

    setTimeout(() => {
      const newQ  = queue.slice(1);
      const newRound = round + 1;
      setQueue(newQ); setRound(newRound); setFeedback(null);
      if (newRound >= TOTAL_ROUNDS || newQ.length === 0) {
        clearInterval(countdownRef.current);
        setPhase('win');
        return;
      }
      setPhase('dashboard');
      addNotification('Systems stabilised. Monitoring for next event...', 'info');
      timerRef.current = setTimeout(() => triggerEvent(newQ), 3000);
    }, 2500);
  };

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    clearInterval(countdownRef.current);
  }, []);

  // Auth guard
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: { pathname: '/games/smart-farm' }, message: 'Please login to play games.' } });
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) return null;

  const barColor = v => v > 60 ? 'var(--neon-green)' : v > 30 ? 'var(--solar-yellow)' : '#ff4757';
  const sysColor = s => s.status === 'active' ? 'var(--neon-green)' : s.status === 'warning' ? 'var(--solar-yellow)' : '#ff4757';

  // ── Intro ─────────────────────────────────────────────────
  if (phase === 'intro') return (
    <div className="page-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div className="card" style={{ padding: 48, maxWidth: 500, textAlign: 'center' }}>
        <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🏗️</div>
        <div className="badge badge-blue" style={{ marginBottom: 16 }}>🔵 Hard Level</div>
        <h1 style={{ fontFamily: 'Orbitron', fontSize: '1.6rem', color: 'var(--neon-blue)', marginBottom: 12 }}>
          Smart Farm Manager
        </h1>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, marginBottom: 24 }}>
          You manage a high-tech farm with 5 critical systems. Space weather events will strike — choose the right protective actions to maintain farm health, crop health, and water levels. Multiple failures = game over!
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 28, fontSize: '0.82rem' }}>
          {[
            ['✅ Correct action',    'Farm health +5, +20 pts'],
            ['⚠️ Partial action',   'Minor damage, +8 pts'],
            ['❌ Wrong action',     'Major damage, 0 pts'],
            ['💔 Farm/Crop = 0',   'Game Over!'],
          ].map(([k, v], i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '10px 12px', textAlign: 'left' }}>
              <div style={{ color: 'var(--text-bright)', fontSize: '0.8rem' }}>{k}</div>
              <div style={{ color: 'var(--neon-blue)', fontSize: '0.78rem', marginTop: 2 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={startGame}>🚀 Start Managing</button>
          <Link to="/games"><button className="btn btn-outline btn-lg">← Back</button></Link>
        </div>
      </div>
    </div>
  );

  // ── Game Over ─────────────────────────────────────────────
  if (phase === 'gameover') {
    axios.post('/api/game/save-score', { game_type: 'smart_farm', score, max_score: TOTAL_ROUNDS * 20 }).catch(() => {});
    return (
      <ScoreBoard
        gameType="smart_farm"
        score={score}
        maxScore={TOTAL_ROUNDS * 20}
        username={user.username}
        stats={[
          { label: 'Farm Health', value: `${farmHealth}%`,  color: '#ff4757' },
          { label: 'Crop Health', value: `${cropHealth}%`,  color: '#ff4757' },
          { label: 'Rounds Done', value: `${round}/${TOTAL_ROUNDS}`, color: 'var(--neon-blue)' },
          { label: 'Result',      value: 'Farm Collapsed 💔', color: '#ff4757' },
        ]}
        onPlayAgain={startGame}
      />
    );
  }

  // ── Win ───────────────────────────────────────────────────
  if (phase === 'win') {
    axios.post('/api/game/save-score', { game_type: 'smart_farm', score, max_score: TOTAL_ROUNDS * 20 }).catch(() => {});
    return (
      <ScoreBoard
        gameType="smart_farm"
        score={score}
        maxScore={TOTAL_ROUNDS * 20}
        username={user.username}
        stats={[
          { label: 'Farm Health', value: `${farmHealth}%`, color: barColor(farmHealth) },
          { label: 'Crop Health', value: `${cropHealth}%`, color: barColor(cropHealth) },
          { label: 'Water Level', value: `${waterLevel}%`, color: barColor(waterLevel) },
          { label: 'Time Left',   value: `${gameTimeLeft}s`, color: 'var(--neon-green)' },
        ]}
        onPlayAgain={startGame}
      />
    );
  }

  // ── Dashboard + Event + Feedback ──────────────────────────
  return (
    <div className="page-content" style={{ minHeight: '100vh', padding: '84px 20px 40px' }}>
      <style>{`
        @keyframes alertPulse { 0%,100%{box-shadow:0 0 0 0 rgba(255,107,53,0.4)} 50%{box-shadow:0 0 0 12px rgba(255,107,53,0)} }
        @keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Title bar */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
          <div>
            <div className="badge badge-blue" style={{ marginBottom:6 }}>🔵 Hard Level — Smart Farm Manager</div>
            <div style={{ color:'var(--text-muted)', fontSize:'0.82rem' }}>
              Round {round}/{TOTAL_ROUNDS} • Manage your farm systems through space weather events
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div className="card" style={{ padding: '8px 14px', textAlign: 'center' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>TIME LEFT</div>
              <div style={{ color: gameTimeLeft <= 20 ? '#ff4757' : 'var(--solar-yellow)', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '1.1rem', minWidth: 44 }}>{gameTimeLeft}s</div>
            </div>
            <div style={{ fontFamily:'Orbitron', color:'var(--neon-green)', fontSize:'1.3rem', fontWeight:700 }}>
              {score} pts
            </div>
          </div>
        </div>

        {/* Resource bars */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14, marginBottom:20 }}>
          {[
            { label:'Farm Health',  value:farmHealth,  icon:'🏗️', color:barColor(farmHealth)  },
            { label:'Crop Health',  value:cropHealth,  icon:'🌾', color:barColor(cropHealth)  },
            { label:'Water Level',  value:waterLevel,  icon:'💧', color:barColor(waterLevel)  },
          ].map((r,i) => (
            <div key={i} className="card" style={{ padding:'14px 18px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ color:'var(--text-muted)', fontSize:'0.75rem' }}>{r.icon} {r.label}</span>
                <span style={{ color:r.color, fontFamily:'Orbitron', fontSize:'0.8rem', fontWeight:700 }}>{r.value}%</span>
              </div>
              <div style={{ height:8, background:'rgba(255,255,255,0.08)', borderRadius:4 }}>
                <div style={{
                  height:'100%', borderRadius:4, width:`${r.value}%`,
                  background:r.color, transition:'width 0.5s ease, background 0.5s ease',
                }} />
              </div>
            </div>
          ))}
        </div>

        {/* Systems grid */}
        <h3 style={{ fontFamily:'Orbitron', fontSize:'0.9rem', color:'var(--text-bright)', marginBottom:12 }}>
          📊 Farm Systems Status
        </h3>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:10, marginBottom:20 }}>
          {systems.map(sys => (
            <div key={sys.id} className="card" style={{
              padding:'14px 10px', textAlign:'center',
              border:`1px solid ${sysColor(sys)}40`,
              background:`${sysColor(sys)}08`,
              animation: currentEvent?.affects.includes(sys.id) ? 'alertPulse 1s infinite' : 'none',
            }}>
              <div style={{ fontSize:'1.6rem', marginBottom:6 }}>{sys.icon}</div>
              <div style={{ fontSize:'0.72rem', color:'var(--text-muted)', marginBottom:4 }}>{sys.name}</div>
              <div style={{ color:sysColor(sys), fontFamily:'Orbitron', fontSize:'0.85rem', fontWeight:700, marginBottom:6 }}>
                {sys.health}%
              </div>
              <div style={{ height:4, background:'rgba(255,255,255,0.08)', borderRadius:2 }}>
                <div style={{ height:'100%', borderRadius:2, width:`${sys.health}%`, background:sysColor(sys), transition:'width 0.4s' }} />
              </div>
              <div style={{
                marginTop:6, fontSize:'0.65rem', fontWeight:700,
                color: sysColor(sys),
                textTransform:'uppercase', letterSpacing:0.5,
              }}>
                {sys.status}
              </div>
            </div>
          ))}
        </div>

        {/* Notifications */}
        <div style={{ marginBottom:16, minHeight:40 }}>
          {notifications.map(n => (
            <div key={n.id} style={{
              padding:'8px 14px', borderRadius:8, marginBottom:6, fontSize:'0.82rem',
              background: n.type === 'alert' ? 'rgba(255,107,53,0.12)' : 'rgba(0,207,255,0.07)',
              border:`1px solid ${n.type==='alert' ? 'rgba(255,107,53,0.3)' : 'rgba(0,207,255,0.2)'}`,
              color: n.type === 'alert' ? 'var(--neon-orange)' : 'var(--text-muted)',
              animation:'slideIn 0.25s ease-out',
            }}>{n.msg}</div>
          ))}
        </div>

        {/* Event panel */}
        {phase === 'event' && currentEvent && (
          <div className="card" style={{
            padding:28,
            border:`2px solid ${alertLevel==='critical'?'rgba(255,71,87,0.6)':'rgba(255,107,53,0.5)'}`,
            background:`${alertLevel==='critical'?'rgba(255,0,30,0.06)':'rgba(255,60,0,0.05)'}`,
            animation:'fadeIn 0.3s ease-out',
          }}>
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
              <h2 style={{ fontFamily:'Orbitron', fontSize:'1.1rem', color:alertLevel==='critical'?'#ff4757':'var(--neon-orange)' }}>
                {currentEvent.title}
              </h2>
              <span className={`badge badge-${alertLevel==='critical'?'orange':'yellow'}`}>
                {alertLevel.toUpperCase()} SEVERITY
              </span>
            </div>
            <p style={{ color:'var(--text-muted)', marginBottom:8, lineHeight:1.6, fontSize:'0.9rem' }}>{currentEvent.desc}</p>
            <p style={{ color:'var(--neon-orange)', fontSize:'0.8rem', marginBottom:20 }}>
              ⚠️ Affected systems: {currentEvent.affects.map(id => systems.find(s=>s.id===id)?.icon + ' ' + systems.find(s=>s.id===id)?.name).join(', ')}
            </p>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {currentEvent.actions.map((action, i) => (
                <button key={i} onClick={() => handleAction(action)} style={{
                  background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.12)',
                  borderRadius:10, padding:'13px 18px', textAlign:'left',
                  cursor:'pointer', color:'var(--text-bright)',
                  fontFamily:'Exo 2, sans-serif', fontSize:'0.9rem',
                  display:'flex', alignItems:'center', gap:12, transition:'all 0.2s',
                }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor='rgba(0,207,255,0.5)';e.currentTarget.style.background='rgba(0,207,255,0.06)';}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor='rgba(255,255,255,0.12)';e.currentTarget.style.background='rgba(255,255,255,0.04)';}}
                >
                  <span style={{
                    width:26, height:26, borderRadius:'50%',
                    background:'rgba(0,207,255,0.15)',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'0.78rem', fontWeight:700, color:'var(--neon-blue)', flexShrink:0,
                  }}>{String.fromCharCode(65+i)}</span>
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Feedback panel */}
        {phase === 'feedback' && feedback && (
          <div style={{
            padding:22, borderRadius:14, textAlign:'center',
            background:feedback.correct?'rgba(0,255,136,0.08)':'rgba(255,71,87,0.08)',
            border:`1px solid ${feedback.correct?'rgba(0,255,136,0.4)':'rgba(255,71,87,0.4)'}`,
            animation:'fadeIn 0.25s ease-out',
          }}>
            <div style={{ fontSize:'2rem', marginBottom:8 }}>{feedback.correct?'✅':'❌'}</div>
            <div style={{ color:feedback.correct?'var(--neon-green)':'#ff6b7a', fontWeight:600 }}>{feedback.text}</div>
            {feedback.points>0 && (
              <div style={{ color:'var(--neon-green)', fontFamily:'Orbitron', marginTop:6 }}>+{feedback.points} pts</div>
            )}
          </div>
        )}

        {/* Waiting */}
        {phase === 'dashboard' && (
          <div style={{
            textAlign:'center', padding:20, color:'var(--text-muted)', fontSize:'0.9rem',
            background:'rgba(0,207,255,0.04)', borderRadius:12, border:'1px solid rgba(0,207,255,0.1)',
          }}>
            📡 All systems nominal. Monitoring space weather… next event incoming soon.
          </div>
        )}

        <div style={{ marginTop:20, textAlign:'right' }}>
          <Link to="/games"><button className="btn btn-outline">← Back to Games</button></Link>
        </div>
      </div>
    </div>
  );
};

export default SmartFarmManager;
