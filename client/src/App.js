import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar    from './components/Navbar';
import Chatbot   from './components/Chatbot';
import RequireAuth from './components/RequireAuth';

import HomePage         from './pages/HomePage';
import SpaceWeatherPage from './pages/SpaceWeatherPage';
import AgriculturePage  from './pages/AgriculturePage';
import GamesPage        from './pages/GamesPage';
import NASADataPage     from './pages/NASADataPage';
import LoginPage        from './pages/LoginPage';
import RegisterPage     from './pages/RegisterPage';

// Games (all require login)
import WeatherMatchGame    from './pages/WeatherMatchGame';
import TractorDecisionGame from './pages/TractorDecisionGame';
import SmartFarmManager    from './pages/SmartFarmManager';
import SmartFarmMarioGame  from './pages/SmartFarmMarioGame';
import QuizPage            from './pages/QuizPage';
import TractorPage         from './pages/TractorPage';

import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public routes */}
          <Route path="/"             element={<HomePage />} />
          <Route path="/space-weather" element={<SpaceWeatherPage />} />
          <Route path="/agriculture"  element={<AgriculturePage />} />
          <Route path="/games"        element={<GamesPage />} />
          <Route path="/nasa-data"    element={<NASADataPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/register"     element={<RegisterPage />} />

          {/* Protected game routes — login required */}
          <Route path="/games/weather-match"
            element={<RequireAuth><WeatherMatchGame /></RequireAuth>} />
          <Route path="/games/tractor-decision"
            element={<RequireAuth><TractorDecisionGame /></RequireAuth>} />
          <Route path="/games/smart-farm"
            element={<RequireAuth><SmartFarmManager /></RequireAuth>} />
          <Route path="/games/mario"
            element={<RequireAuth><SmartFarmMarioGame /></RequireAuth>} />
          <Route path="/games/quiz"
            element={<RequireAuth><QuizPage /></RequireAuth>} />
          <Route path="/games/tractor_simulation"
            element={<RequireAuth><TractorPage /></RequireAuth>} />

          {/* 404 */}
          <Route path="*" element={
            <div className="page-content" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', textAlign:'center' }}>
              <div>
                <h1 style={{ fontFamily:'Orbitron', fontSize:'4rem', color:'var(--neon-blue)' }}>404</h1>
                <p style={{ color:'var(--text-muted)', marginTop:16 }}>Page not found in this galaxy</p>
              </div>
            </div>
          } />
        </Routes>
        <Chatbot />
      </Router>
    </AuthProvider>
  );
}

export default App;
