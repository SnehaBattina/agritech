import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          🌱 Agri<span>Tech</span> Agents
        </Link>
        <ul className="navbar-links">
          <li><NavLink to="/">Home</NavLink></li>
          <li><NavLink to="/space-weather">Space Weather</NavLink></li>
          <li><NavLink to="/agriculture">Agriculture</NavLink></li>
          <li><NavLink to="/games">🎮 Games</NavLink></li>
          <li><NavLink to="/nasa-data">📡 NASA Data</NavLink></li>
        </ul>
        <div className="navbar-user">
          {user ? (
            <>
              <span style={{ color: 'var(--neon-green)', fontSize: '0.9rem' }}>
                👤 {user.username}
              </span>
              <button className="btn btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"><button className="btn btn-outline">Login</button></Link>
              <Link to="/register"><button className="btn btn-primary">Register</button></Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
