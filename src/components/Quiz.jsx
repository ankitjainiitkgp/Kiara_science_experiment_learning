import { useState } from 'react';
import { useSound } from '../hooks/useSound';
import confetti from 'canvas-confetti';

export default function Quiz({ experiment, onComplete }) {
  const { play } = useSound();
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);

  const question = experiment.quiz[currentQ];
  const isLast = currentQ === experiment.quiz.length - 1;

  const handleSelect = (idx) => {
    if (showResult) return;
    play('click');
    setSelected(idx);
  };

  const handleSubmit = () => {
    if (selected === null) return;
    const isCorrect = selected === question.correct;
    if (isCorrect) {
      play('correct');
      setScore(score + 1);
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.7 } });
    } else {
      play('wrong');
    }
    setAnswers([...answers, { selected, correct: question.correct, isCorrect }]);
    setShowResult(true);
  };

  const handleNext = () => {
    if (isLast) {
      onComplete(score);
      return;
    }
    setCurrentQ(currentQ + 1);
    setSelected(null);
    setShowResult(false);
  };

  return (
    <div className="phase-content animate-slide-up">
      <h2 className="phase-title">🧠 Quiz Time!</h2>
      <div className="quiz-progress">
        Question {currentQ + 1} of {experiment.quiz.length}
      </div>
      <div className="quiz-score-bar">
        {experiment.quiz.map((_, i) => (
          <div
            key={i}
            className={`quiz-dot ${
              i < answers.length
                ? answers[i].isCorrect
                  ? 'correct'
                  : 'wrong'
                : i === currentQ
                ? 'current'
                : ''
            }`}
          />
        ))}
      </div>

      <div className="quiz-card animate-bounce-in" key={currentQ}>
        <h3 className="quiz-question">{question.question}</h3>
        <div className="quiz-options">
          {question.options.map((opt, idx) => (
            <button
              key={idx}
              className={`quiz-option ${selected === idx ? 'selected' : ''} ${
                showResult
                  ? idx === question.correct
                    ? 'correct'
                    : selected === idx
                    ? 'wrong'
                    : ''
                  : ''
              }`}
              onClick={() => handleSelect(idx)}
              disabled={showResult}
            >
              <span className="option-letter">
                {['A', 'B', 'C', 'D'][idx]}
              </span>
              <span className="option-text">{opt}</span>
              {showResult && idx === question.correct && <span className="option-result">✅</span>}
              {showResult && selected === idx && idx !== question.correct && (
                <span className="option-result">❌</span>
              )}
            </button>
          ))}
        </div>

        {showResult && (
          <div className={`quiz-explanation ${selected === question.correct ? 'correct' : 'wrong'}`}>
            <p>
              <strong>{selected === question.correct ? '🎉 Correct!' : '😮 Not quite!'}</strong>
            </p>
            <p>{question.explanation}</p>
          </div>
        )}

        <div className="quiz-actions">
          {!showResult ? (
            <button
              className="btn btn-primary btn-lg"
              onClick={handleSubmit}
              disabled={selected === null}
            >
              Check Answer ✓
            </button>
          ) : (
            <button className="btn btn-primary btn-lg" onClick={handleNext}>
              {isLast ? 'See Results! 🎉' : 'Next Question ➡️'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
