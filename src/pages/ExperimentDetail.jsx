import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';
import experiments from '../data/experiments';
import confetti from 'canvas-confetti';
import Quiz from '../components/Quiz';

const phases = ['overview', 'materials', 'steps', 'science', 'quiz', 'complete'];

export default function ExperimentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { play } = useSound();
  const { dispatch, isExperimentCompleted, getExperimentProgress } = useGame();

  const experiment = experiments.find((e) => e.id === id);
  const [phase, setPhase] = useState('overview');
  const [currentStep, setCurrentStep] = useState(0);
  const [stepCompleted, setStepCompleted] = useState([]);
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [phase]);

  if (!experiment) {
    return (
      <div className="not-found">
        <span className="not-found-icon">🔍</span>
        <h2>Experiment not found!</h2>
        <button className="btn btn-primary" onClick={() => navigate('/experiments')}>
          Back to Lab
        </button>
      </div>
    );
  }

  const alreadyCompleted = isExperimentCompleted(experiment.id);
  const phaseIndex = phases.indexOf(phase);
  const totalPhases = phases.length;

  const goToPhase = (p) => {
    play('click');
    setPhase(p);
  };

  const handleStepDone = () => {
    play('success');
    const newCompleted = [...stepCompleted, currentStep];
    setStepCompleted(newCompleted);
    setShowTip(false);

    if (currentStep < experiment.steps.length - 1) {
      setTimeout(() => setCurrentStep(currentStep + 1), 400);
    } else {
      setTimeout(() => setPhase('science'), 600);
    }
  };

  const handleExperimentComplete = () => {
    play('complete');
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#6C63FF', '#FF6584', '#43E8D8', '#FFD93D', '#6BCB77'],
    });
    dispatch({
      type: 'COMPLETE_EXPERIMENT',
      payload: { experimentId: experiment.id, points: experiment.points },
    });
    setPhase('complete');
  };

  return (
    <div className="experiment-detail">
      {/* Progress Bar */}
      <div className="exp-progress-bar">
        {phases.map((p, i) => (
          <div
            key={p}
            className={`progress-dot ${i <= phaseIndex ? 'active' : ''} ${phase === p ? 'current' : ''}`}
            onClick={() => i <= phaseIndex && goToPhase(p)}
          >
            <span className="dot-inner" />
            <span className="dot-label">
              {['Overview', 'Materials', 'Steps', 'Science!', 'Quiz', 'Done'][i]}
            </span>
          </div>
        ))}
        <div className="progress-line">
          <div
            className="progress-line-fill"
            style={{ width: `${(phaseIndex / (totalPhases - 1)) * 100}%` }}
          />
        </div>
      </div>

      {/* OVERVIEW PHASE */}
      {phase === 'overview' && (
        <div className="phase-content animate-slide-up">
          <div className="overview-hero">
            <div className="overview-thumb">{experiment.thumbnail}</div>
            <h1 className="overview-title">{experiment.title}</h1>
            <div className="overview-badges">
              <span className="badge-cat">
                {experiment.categoryIcon} {experiment.categoryLabel}
              </span>
              <span className={`badge-diff ${experiment.difficulty}`}>
                {experiment.difficulty === 'beginner' ? '🟢 Beginner' : '🟡 Intermediate'}
              </span>
              <span className="badge-time">⏱️ {experiment.estimatedTime}</span>
              <span className="badge-pts">⭐ {experiment.points} points</span>
            </div>
            {alreadyCompleted && (
              <div className="already-done">✅ You've already done this one! Try it again for fun!</div>
            )}
            <p className="overview-desc">{experiment.description}</p>
            <div className="overview-teaser">
              <span className="teaser-icon">🤔</span>
              <p>{experiment.scienceTeaser}</p>
            </div>
          </div>
          <button
            className="btn btn-primary btn-xl"
            onClick={() => goToPhase('materials')}
          >
            Let's Start! 🚀
          </button>
        </div>
      )}

      {/* MATERIALS PHASE */}
      {phase === 'materials' && (
        <div className="phase-content animate-slide-up">
          <h2 className="phase-title">📋 Gather Your Materials</h2>
          <p className="phase-subtitle">Check off each item as you find it!</p>
          <MaterialChecklist materials={experiment.materials} play={play} />
          <div className="phase-buttons">
            <button className="btn btn-ghost" onClick={() => goToPhase('overview')}>
              ⬅️ Back
            </button>
            <button
              className="btn btn-primary btn-lg"
              onClick={() => {
                play('success');
                dispatch({
                  type: 'START_EXPERIMENT',
                  payload: { experimentId: experiment.id },
                });
                setCurrentStep(0);
                setStepCompleted([]);
                setPhase('steps');
              }}
            >
              I'm Ready! 🧑‍🔬
            </button>
          </div>
        </div>
      )}

      {/* STEPS PHASE */}
      {phase === 'steps' && (
        <div className="phase-content animate-slide-up">
          <h2 className="phase-title">🔬 Step {currentStep + 1} of {experiment.steps.length}</h2>
          <div className="step-progress">
            {experiment.steps.map((_, i) => (
              <div
                key={i}
                className={`step-dot ${stepCompleted.includes(i) ? 'done' : ''} ${i === currentStep ? 'current' : ''}`}
              >
                {stepCompleted.includes(i) ? '✅' : i + 1}
              </div>
            ))}
          </div>

          <div className="step-card animate-bounce-in" key={currentStep}>
            <div className="step-number">Step {currentStep + 1}</div>
            <h3 className="step-instruction">
              {experiment.steps[currentStep].instruction}
            </h3>
            <p className="step-detail">{experiment.steps[currentStep].detail}</p>

            {showTip && (
              <div className="step-tip animate-slide-up">
                💡 <strong>Tip:</strong> {experiment.steps[currentStep].tip}
              </div>
            )}

            <div className="step-actions">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  play('pop');
                  setShowTip(true);
                }}
              >
                💡 Show Tip
              </button>
              <button className="btn btn-primary btn-lg" onClick={handleStepDone}>
                {currentStep < experiment.steps.length - 1 ? 'Done! Next Step ➡️' : 'All Done! 🎉'}
              </button>
            </div>
          </div>

          {currentStep > 0 && (
            <button
              className="btn btn-ghost"
              onClick={() => {
                play('click');
                setCurrentStep(currentStep - 1);
                setShowTip(false);
              }}
            >
              ⬅️ Previous Step
            </button>
          )}
        </div>
      )}

      {/* SCIENCE PHASE */}
      {phase === 'science' && (
        <div className="phase-content animate-slide-up">
          <h2 className="phase-title">🧠 What Just Happened?</h2>
          <div className="science-card">
            <div className="science-explanation">
              <p className="science-text">{experiment.scienceExplanation.simple}</p>
            </div>
            <div className="science-funfact">
              <span className="funfact-icon">🤩</span>
              <div>
                <strong>Fun Fact!</strong>
                <p>{experiment.scienceExplanation.funFact}</p>
              </div>
            </div>
            <div className="science-keywords">
              <h4>New Words You Learned:</h4>
              <div className="keyword-list">
                {experiment.scienceExplanation.keywords.map((kw) => (
                  <span key={kw} className="keyword-chip">{kw}</span>
                ))}
              </div>
            </div>
          </div>
          <button
            className="btn btn-primary btn-lg"
            onClick={() => goToPhase('quiz')}
          >
            Test Your Knowledge! 🧠
          </button>
        </div>
      )}

      {/* QUIZ PHASE */}
      {phase === 'quiz' && (
        <Quiz
          experiment={experiment}
          onComplete={(score) => {
            dispatch({
              type: 'SAVE_QUIZ_SCORE',
              payload: { experimentId: experiment.id, score, total: experiment.quiz.length },
            });
            handleExperimentComplete();
          }}
        />
      )}

      {/* COMPLETE PHASE */}
      {phase === 'complete' && (
        <div className="phase-content animate-bounce-in">
          <div className="complete-celebration">
            <div className="complete-icon">🎉</div>
            <h1 className="complete-title">Amazing Job!</h1>
            <p className="complete-subtitle">
              You finished <strong>{experiment.title}</strong>!
            </p>
            <div className="complete-rewards">
              <div className="reward-item">
                <span className="reward-icon">⭐</span>
                <span>+{experiment.points} points earned!</span>
              </div>
            </div>
            <div className="complete-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => {
                  play('click');
                  navigate('/experiments');
                }}
              >
                More Experiments! 🧪
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  play('click');
                  navigate('/achievements');
                }}
              >
                See Trophies 🏆
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => {
                  play('click');
                  navigate('/');
                }}
              >
                Go Home 🏠
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MaterialChecklist({ materials, play }) {
  const [checked, setChecked] = useState(new Set());

  const toggle = (idx) => {
    play('pop');
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  return (
    <div className="material-list">
      {materials.map((mat, idx) => (
        <div
          key={idx}
          className={`material-item ${checked.has(idx) ? 'checked' : ''}`}
          onClick={() => toggle(idx)}
        >
          <div className="material-check">
            {checked.has(idx) ? '✅' : '⬜'}
          </div>
          <span className="material-icon">{mat.icon}</span>
          <div className="material-info">
            <span className="material-name">{mat.name}</span>
            <span className="material-amount">{mat.amount}</span>
          </div>
        </div>
      ))}
      <div className="material-count">
        {checked.size} of {materials.length} gathered
      </div>
    </div>
  );
}
