import { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useSound } from '../hooks/useSound';

const avatars = ['🧒', '👧', '🧒🏽', '👧🏽', '🧒🏿', '👧🏿', '🦊', '🐱', '🐶', '🦄', '🐼', '🐸'];

export default function PlayerSetup() {
  const { dispatch } = useGame();
  const { play } = useSound();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [step, setStep] = useState(0);

  const handleNext = () => {
    play('click');
    setStep(1);
  };

  const handleStart = () => {
    play('success');
    dispatch({
      type: 'SET_PLAYER',
      payload: { name: name.trim() || 'Scientist', avatarIndex: selectedAvatar },
    });
  };

  return (
    <div className="player-setup">
      <div className="setup-card animate-bounce-in">
        {step === 0 ? (
          <>
            <div className="setup-mascot">🔬</div>
            <h1 className="setup-title">Welcome to Science Lab Adventure!</h1>
            <p className="setup-subtitle">Get ready for amazing experiments!</p>
            <div className="setup-field">
              <label className="setup-label">What's your name, scientist?</label>
              <input
                type="text"
                className="setup-input"
                placeholder="Type your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={20}
                autoFocus
              />
            </div>
            <button
              className="btn btn-primary btn-lg setup-btn"
              onClick={handleNext}
            >
              Next ➡️
            </button>
          </>
        ) : (
          <>
            <div className="setup-mascot">🧑‍🔬</div>
            <h1 className="setup-title">Pick your avatar!</h1>
            <p className="setup-subtitle">
              Hi {name.trim() || 'Scientist'}! Choose how you look.
            </p>
            <div className="avatar-grid">
              {avatars.map((avatar, idx) => (
                <button
                  key={idx}
                  className={`avatar-option ${selectedAvatar === idx ? 'selected' : ''}`}
                  onClick={() => {
                    play('pop');
                    setSelectedAvatar(idx);
                  }}
                >
                  <span className="avatar-emoji">{avatar}</span>
                </button>
              ))}
            </div>
            <div className="setup-buttons">
              <button className="btn btn-ghost" onClick={() => setStep(0)}>
                ⬅️ Back
              </button>
              <button className="btn btn-primary btn-lg" onClick={handleStart}>
                Let's Go! 🚀
              </button>
            </div>
          </>
        )}
      </div>
      <div className="setup-bg-bubbles">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-bubble" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${4 + Math.random() * 6}s`,
            fontSize: `${20 + Math.random() * 30}px`,
          }}>
            {['⚗️', '🧪', '🔬', '🧲', '💡', '🌋', '🎈', '⭐'][i % 8]}
          </div>
        ))}
      </div>
    </div>
  );
}
