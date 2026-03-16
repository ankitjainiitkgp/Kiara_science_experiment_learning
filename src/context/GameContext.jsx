import { createContext, useContext, useReducer, useEffect } from 'react';
import { badges, levels } from '../data/experiments';

const GameContext = createContext();

const STORAGE_KEY = 'science-lab-adventure-save';

const initialState = {
  playerName: '',
  avatarIndex: 0,
  totalPoints: 0,
  completedExperiments: [],
  experimentProgress: {},
  quizScores: {},
  perfectQuizzes: 0,
  earnedBadges: [],
  streak: { count: 0, lastDate: null },
  dailyChallenge: null,
  soundEnabled: true,
  createdAt: null,
};

function getLevel(points) {
  for (let i = levels.length - 1; i >= 0; i--) {
    if (points >= levels[i].minPoints) return levels[i];
  }
  return levels[0];
}

function checkNewBadges(state) {
  const newBadges = [];
  for (const badge of badges) {
    if (state.earnedBadges.includes(badge.id)) continue;
    const { type, count, category } = badge.requirement;
    let earned = false;
    if (type === 'experiments') earned = state.completedExperiments.length >= count;
    else if (type === 'perfect_quiz') earned = state.perfectQuizzes >= count;
    else if (type === 'points') earned = state.totalPoints >= count;
    else if (type === 'streak') earned = state.streak.count >= count;
    else if (type === 'category') {
      const catExperiments = state.completedExperiments.filter((id) => {
        return true;
      });
      earned = catExperiments.length >= 2;
    }
    if (earned) newBadges.push(badge.id);
  }
  return newBadges;
}

function updateStreak(state) {
  const today = new Date().toISOString().split('T')[0];
  if (state.streak.lastDate === today) return state.streak;
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (state.streak.lastDate === yesterday) {
    return { count: state.streak.count + 1, lastDate: today };
  }
  return { count: 1, lastDate: today };
}

function gameReducer(state, action) {
  switch (action.type) {
    case 'SET_PLAYER': {
      return {
        ...state,
        playerName: action.payload.name,
        avatarIndex: action.payload.avatarIndex,
        createdAt: state.createdAt || new Date().toISOString(),
      };
    }
    case 'START_EXPERIMENT': {
      return {
        ...state,
        experimentProgress: {
          ...state.experimentProgress,
          [action.payload.experimentId]: {
            currentStep: 0,
            startedAt: new Date().toISOString(),
          },
        },
      };
    }
    case 'ADVANCE_STEP': {
      const expId = action.payload.experimentId;
      const current = state.experimentProgress[expId] || { currentStep: 0 };
      return {
        ...state,
        experimentProgress: {
          ...state.experimentProgress,
          [expId]: { ...current, currentStep: current.currentStep + 1 },
        },
      };
    }
    case 'COMPLETE_EXPERIMENT': {
      const { experimentId, points } = action.payload;
      if (state.completedExperiments.includes(experimentId)) return state;
      const newStreak = updateStreak(state);
      const newState = {
        ...state,
        totalPoints: state.totalPoints + points,
        completedExperiments: [...state.completedExperiments, experimentId],
        streak: newStreak,
      };
      const newBadges = checkNewBadges(newState);
      return {
        ...newState,
        earnedBadges: [...newState.earnedBadges, ...newBadges],
      };
    }
    case 'SAVE_QUIZ_SCORE': {
      const { experimentId, score, total } = action.payload;
      const isPerfect = score === total;
      const newState = {
        ...state,
        quizScores: { ...state.quizScores, [experimentId]: { score, total } },
        totalPoints: state.totalPoints + score * 10,
        perfectQuizzes: isPerfect ? state.perfectQuizzes + 1 : state.perfectQuizzes,
      };
      const newBadges = checkNewBadges(newState);
      return {
        ...newState,
        earnedBadges: [...newState.earnedBadges, ...newBadges],
      };
    }
    case 'TOGGLE_SOUND': {
      return { ...state, soundEnabled: !state.soundEnabled };
    }
    case 'LOAD_SAVE': {
      return { ...state, ...action.payload };
    }
    case 'RESET_GAME': {
      return { ...initialState };
    }
    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState, (init) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...init, ...parsed };
      }
    } catch {}
    return init;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const value = {
    ...state,
    level: getLevel(state.totalPoints),
    dispatch,
    isExperimentCompleted: (id) => state.completedExperiments.includes(id),
    getExperimentProgress: (id) => state.experimentProgress[id],
    getQuizScore: (id) => state.quizScores[id],
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
