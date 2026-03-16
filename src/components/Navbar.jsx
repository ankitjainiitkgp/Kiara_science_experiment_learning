import { NavLink } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';

const avatars = ['🧒', '👧', '🧒🏽', '👧🏽', '🧒🏿', '👧🏿', '🦊', '🐱', '🐶', '🦄', '🐼', '🐸'];

export default function Navbar() {
  const { playerName, avatarIndex, totalPoints, level, streak, dispatch, soundEnabled } = useGame();
  const { play } = useSound();

  return (
    <nav className="navbar">
      <div className="nav-left">
        <NavLink to="/" className="nav-logo" onClick={() => play('click')}>
          <span className="logo-icon">🔬</span>
          <span className="logo-text">Science Lab</span>
        </NavLink>
      </div>

      <div className="nav-center">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end onClick={() => play('click')}>
          <span className="nav-icon">🏠</span>
          <span className="nav-label">Home</span>
        </NavLink>
        <NavLink to="/experiments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => play('click')}>
          <span className="nav-icon">🧪</span>
          <span className="nav-label">Experiments</span>
        </NavLink>
        <NavLink to="/achievements" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => play('click')}>
          <span className="nav-icon">🏆</span>
          <span className="nav-label">Trophies</span>
        </NavLink>
      </div>

      <div className="nav-right">
        {streak.count > 0 && (
          <div className="nav-streak" title={`${streak.count} day streak!`}>
            🔥 {streak.count}
          </div>
        )}
        <div className="nav-points">
          <span className="points-icon">{level.icon}</span>
          <span className="points-value">{totalPoints}</span>
        </div>
        <button
          className="nav-sound-btn"
          onClick={() => {
            play('click');
            dispatch({ type: 'TOGGLE_SOUND' });
          }}
          title={soundEnabled ? 'Sound On' : 'Sound Off'}
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
        <div className="nav-avatar">
          <span>{avatars[avatarIndex]}</span>
        </div>
      </div>
    </nav>
  );
}
