import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import TickerBanner from './components/TickerBanner';
import Home from './pages/Home';
import EventPage from './pages/EventPage';
import './styles/global.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <TickerBanner />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/events/:id" element={<EventPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
