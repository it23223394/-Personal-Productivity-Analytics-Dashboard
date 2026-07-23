import React, { useState, useCallback } from 'react';
import LogForm from './components/LogForm';
import LogHistory from './components/LogHistory';
import ProductivityChart from './components/ProductivityChart';
import PeakHoursChart from './components/PeakHoursChart';
import SummaryStats from './components/SummaryStats';
import './App.css';

function App() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLogSuccess = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>📊 Personal Productivity Analytics Dashboard</h1>
          <p>Track, analyze, and optimize your productivity</p>
        </div>
      </header>

      <main className="app-main">
        <div className="container">
          <div className="section">
            <SummaryStats refreshTrigger={refreshTrigger} />
          </div>

          <div className="section">
            <LogForm onSuccess={handleLogSuccess} />
          </div>

          <div className="section">
            <LogHistory refreshTrigger={refreshTrigger} onDeleted={handleLogSuccess} />
          </div>

          <div className="section">
            <ProductivityChart refreshTrigger={refreshTrigger} />
          </div>

          <div className="section">
            <PeakHoursChart refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>Personal Productivity Analytics Dashboard &copy; 2026 | Built with React & Capacitor</p>
      </footer>
    </div>
  );
}

export default App;