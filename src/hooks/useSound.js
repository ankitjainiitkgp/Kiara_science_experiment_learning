import { useCallback } from 'react';
import { useGame } from '../context/GameContext';

const audioCache = {};

function createTone(frequency, duration, type = 'sine', volume = 0.3) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch {}
}

const sounds = {
  click: () => createTone(800, 0.1, 'sine', 0.2),
  success: () => {
    createTone(523, 0.15, 'sine', 0.25);
    setTimeout(() => createTone(659, 0.15, 'sine', 0.25), 100);
    setTimeout(() => createTone(784, 0.2, 'sine', 0.25), 200);
  },
  complete: () => {
    [523, 587, 659, 784, 880].forEach((freq, i) => {
      setTimeout(() => createTone(freq, 0.2, 'sine', 0.25), i * 120);
    });
  },
  wrong: () => createTone(200, 0.3, 'square', 0.15),
  correct: () => {
    createTone(660, 0.15, 'sine', 0.3);
    setTimeout(() => createTone(880, 0.2, 'sine', 0.3), 120);
  },
  badge: () => {
    [784, 988, 1175, 1319, 1568].forEach((freq, i) => {
      setTimeout(() => createTone(freq, 0.25, 'sine', 0.2), i * 100);
    });
  },
  levelUp: () => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => createTone(freq, 0.3, 'sine', 0.3), i * 150);
    });
  },
  pop: () => createTone(1200, 0.05, 'sine', 0.2),
  whoosh: () => createTone(400, 0.2, 'sawtooth', 0.1),
};

export function useSound() {
  const { soundEnabled } = useGame();

  const play = useCallback(
    (name) => {
      if (!soundEnabled) return;
      const fn = sounds[name];
      if (fn) fn();
    },
    [soundEnabled]
  );

  return { play };
}
