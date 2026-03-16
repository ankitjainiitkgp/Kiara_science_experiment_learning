import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';
import experiments, { categories } from '../data/experiments';

export default function ExperimentList() {
  const navigate = useNavigate();
  const { play } = useSound();
  const { completedExperiments, quizScores } = useGame();
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = activeCategory === 'all'
    ? experiments
    : experiments.filter((e) => e.category === activeCategory);

  return (
    <div className="experiment-list-page">
      <div className="page-header animate-slide-up">
        <h1 className="page-title">🧪 Experiment Lab</h1>
        <p className="page-subtitle">Choose an experiment and start exploring!</p>
      </div>

      {/* Category Filter */}
      <div className="category-filter animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`category-chip ${activeCategory === cat.id ? 'active' : ''}`}
            style={activeCategory === cat.id ? { background: cat.color, borderColor: cat.color } : {}}
            onClick={() => {
              play('pop');
              setActiveCategory(cat.id);
            }}
          >
            <span className="chip-icon">{cat.icon}</span>
            <span className="chip-label">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Experiment Grid */}
      <div className="experiment-grid">
        {filtered.map((exp, idx) => {
          const isCompleted = completedExperiments.includes(exp.id);
          const quiz = quizScores[exp.id];
          return (
            <div
              key={exp.id}
              className={`experiment-card ${isCompleted ? 'completed' : ''} animate-slide-up`}
              style={{ animationDelay: `${0.05 * idx}s` }}
              onClick={() => {
                play('click');
                navigate(`/experiment/${exp.id}`);
              }}
            >
              {isCompleted && <div className="card-completed-badge">✅</div>}
              <div className="card-thumbnail">{exp.thumbnail}</div>
              <div className="card-content">
                <div className="card-category">
                  <span>{exp.categoryIcon}</span> {exp.categoryLabel}
                </div>
                <h3 className="card-title">{exp.title}</h3>
                <p className="card-desc">{exp.description}</p>
                <div className="card-meta">
                  <span className={`difficulty-badge ${exp.difficulty}`}>
                    {exp.difficulty === 'beginner' ? '🟢' : '🟡'} {exp.difficulty}
                  </span>
                  <span className="points-badge">⭐ {exp.points} pts</span>
                </div>
                {quiz && (
                  <div className="card-quiz-score">
                    Quiz: {quiz.score}/{quiz.total}
                    {quiz.score === quiz.total && ' 🌟'}
                  </div>
                )}
              </div>
              <div className="card-play-btn">▶️</div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <p>No experiments in this category yet. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
