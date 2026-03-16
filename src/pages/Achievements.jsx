import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';
import { badges, levels } from '../data/experiments';
import experiments from '../data/experiments';

const avatars = ['🧒', '👧', '🧒🏽', '👧🏽', '🧒🏿', '👧🏿', '🦊', '🐱', '🐶', '🦄', '🐼', '🐸'];

export default function Achievements() {
  const navigate = useNavigate();
  const { play } = useSound();
  const {
    playerName,
    avatarIndex,
    totalPoints,
    level,
    completedExperiments,
    earnedBadges,
    perfectQuizzes,
    streak,
  } = useGame();

  return (
    <div className="achievements-page">
      <div className="page-header animate-slide-up">
        <h1 className="page-title">🏆 Trophy Room</h1>
        <p className="page-subtitle">Your amazing achievements!</p>
      </div>

      {/* Player Card */}
      <div className="player-card animate-slide-up">
        <div className="player-avatar-large">{avatars[avatarIndex]}</div>
        <div className="player-info">
          <h2 className="player-name">{playerName}</h2>
          <div className="player-level">
            <span className="level-badge" style={{ background: level.color }}>
              {level.icon} {level.name}
            </span>
          </div>
          <div className="player-stats-row">
            <span>⭐ {totalPoints} pts</span>
            <span>🧪 {completedExperiments.length}/{experiments.length}</span>
            <span>🔥 {streak.count} streak</span>
            <span>🌟 {perfectQuizzes} perfect</span>
          </div>
        </div>
      </div>

      {/* Level Progress */}
      <section className="level-section animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h2 className="section-title">📊 Level Progress</h2>
        <div className="level-track">
          {levels.map((lvl, i) => {
            const isCurrent = lvl.name === level.name;
            const isReached = totalPoints >= lvl.minPoints;
            return (
              <div
                key={i}
                className={`level-track-item ${isCurrent ? 'current' : ''} ${isReached ? 'reached' : 'locked'}`}
              >
                <div className="level-track-icon" style={isReached ? { background: lvl.color } : {}}>
                  {isReached ? lvl.icon : '🔒'}
                </div>
                <span className="level-track-name">{lvl.name}</span>
                <span className="level-track-pts">{lvl.minPoints}+ pts</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section className="badges-section animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <h2 className="section-title">🏅 Badges ({earnedBadges.length}/{badges.length})</h2>
        <div className="badges-grid">
          {badges.map((badge) => {
            const isEarned = earnedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`badge-card ${isEarned ? 'earned' : 'locked'}`}
                onClick={() => isEarned && play('badge')}
              >
                <div className="badge-icon-large">
                  {isEarned ? badge.icon : '🔒'}
                </div>
                <h4 className="badge-name">{isEarned ? badge.name : '???'}</h4>
                <p className="badge-desc">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Completed Experiments */}
      <section className="completed-section animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <h2 className="section-title">✅ Completed Experiments</h2>
        {completedExperiments.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🧪</span>
            <p>No experiments completed yet. Go try one!</p>
            <button className="btn btn-primary" onClick={() => navigate('/experiments')}>
              Start Experimenting!
            </button>
          </div>
        ) : (
          <div className="completed-list">
            {completedExperiments.map((expId) => {
              const exp = experiments.find((e) => e.id === expId);
              if (!exp) return null;
              return (
                <div
                  key={expId}
                  className="completed-item"
                  onClick={() => {
                    play('click');
                    navigate(`/experiment/${expId}`);
                  }}
                >
                  <span className="completed-thumb">{exp.thumbnail}</span>
                  <span className="completed-name">{exp.title}</span>
                  <span className="completed-check">✅</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
