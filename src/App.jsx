import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import Navbar from './components/Navbar';
import PlayerSetup from './components/PlayerSetup';
import Home from './pages/Home';
import ExperimentList from './pages/ExperimentList';
import ExperimentDetail from './pages/ExperimentDetail';
import Achievements from './pages/Achievements';
import './App.css';

function AppContent() {
  const { playerName } = useGame();

  if (!playerName) {
    return <PlayerSetup />;
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/experiments" element={<ExperimentList />} />
            <Route path="/experiment/:id" element={<ExperimentDetail />} />
            <Route path="/achievements" element={<Achievements />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}
