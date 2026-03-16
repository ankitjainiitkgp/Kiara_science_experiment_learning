import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';
import experiments, { levels } from '../data/experiments';

const avatars = ['🧒', '👧', '🧒🏽', '👧🏽', '🧒🏿', '👧🏿', '🦊', '🐱', '🐶', '🦄', '🐼', '🐸'];

export default function Home() {
  const navigate = useNavigate();
  const { play } = useSound();
  const {
    playerName,
    avatarIndex,
    totalPoints,
    level,
    completedExperiments,
    earnedBadges,
    streak,
  } = useGame();

  const nextLevel = levels.find((l) => l.minPoints > totalPoints);
  const progressPercent = nextLevel
    ? ((totalPoints - level.minPoints) / (nextLevel.minPoints - level.minPoints)) * 100
    : 100;

  const suggestedExperiment = experiments.find(
    (e) => !completedExperiments.includes(e.id)
  );

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content animate-slide-up">
          <div className="hero-greeting">
            <span className="hero-avatar">{avatars[avatarIndex]}</span>
            <div>
              <h1 className="hero-title">
                Hey {playerName}! <span className="wave">👋</span>
              </h1>
              <p className="hero-subtitle">Ready for some science fun today?</p>
            </div>
          </div>

          {/* Level Progress */}
          <div className="level-card">
            <div className="level-info">
              <span className="level-icon">{level.icon}</span>
              <div className="level-details">
                <span className="level-name">{level.name}</span>
                <span className="level-points">{totalPoints} points</span>
              </div>
              {nextLevel && (
                <span className="level-next">
                  Next: {nextLevel.icon} {nextLevel.name}
                </span>
              )}
            </div>
            <div className="level-progress-bar">
              <div
                className="level-progress-fill"
                style={{ width: `${Math.min(progressPercent, 100)}%` }}
              />
            </div>
            {nextLevel && (
              <p className="level-hint">
                {nextLevel.minPoints - totalPoints} more points to level up!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="stats-row animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="stat-card" onClick={() => { play('click'); navigate('/experiments'); }}>
          <span className="stat-icon">🧪</span>
          <span className="stat-value">{completedExperiments.length}</span>
          <span className="stat-label">Experiments Done</span>
        </div>
        <div className="stat-card" onClick={() => { play('click'); navigate('/achievements'); }}>
          <span className="stat-icon">🏅</span>
          <span className="stat-value">{earnedBadges.length}</span>
          <span className="stat-label">Badges Earned</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🔥</span>
          <span className="stat-value">{streak.count}</span>
          <span className="stat-label">Day Streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">📊</span>
          <span className="stat-value">{experiments.length - completedExperiments.length}</span>
          <span className="stat-label">Left to Explore</span>
        </div>
      </section>

      {/* Suggested Experiment */}
      {suggestedExperiment && (
        <section className="suggested-section animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <h2 className="section-title">✨ Try Next</h2>
          <div
            className="suggested-card"
            onClick={() => {
              play('click');
              navigate(`/experiment/${suggestedExperiment.id}`);
            }}
          >
            <div className="suggested-thumb">{suggestedExperiment.thumbnail}</div>
            <div className="suggested-info">
              <h3>{suggestedExperiment.title}</h3>
              <p>{suggestedExperiment.description}</p>
              <div className="suggested-meta">
                <span className="badge-difficulty">{suggestedExperiment.difficulty}</span>
                <span className="badge-points">+{suggestedExperiment.points} pts</span>
                <span className="badge-time">{suggestedExperiment.estimatedTime}</span>
              </div>
            </div>
            <div className="suggested-arrow">▶️</div>
          </div>
        </section>
      )}

      {/* Quick Play */}
      <section className="quick-play animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <button
          className="btn btn-primary btn-xl pulse-animation"
          onClick={() => {
            play('success');
            navigate('/experiments');
          }}
        >
          🚀 Start Experimenting!
        </button>
      </section>

      {/* All done! */}
      {completedExperiments.length === experiments.length && (
        <section className="all-done animate-bounce-in">
          <div className="all-done-card">
            <span className="all-done-icon">🎉</span>
            <h2>You finished ALL experiments!</h2>
            <p>You're a true Science Master! More experiments coming soon!</p>
          </div>
        </section>
      )}
    </div>
  );
}
