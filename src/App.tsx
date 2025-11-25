import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import Home from './pages/home';
import Dashboard from './pages/dashboard';
import Event from './pages/event';
import Shows from './pages/shows';
import AiSuite from './pages/ai-suite';
import './App.css';

function App() {
  return (
    <Router>
      <div className="h-screen flex flex-col bg-slate-950 text-white font-sans">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Navigate to="/home" />} />
            <Route path="/home" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/event/:eventName" element={<Event />} />
            <Route path="/shows" element={<Shows />} />
            <Route path="/ai-suite" element={<AiSuite />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
