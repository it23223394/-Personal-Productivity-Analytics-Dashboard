import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './SummaryStats.css';

const SummaryStats = ({ apiBase, refreshTrigger }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const dailyRes = await axios.get(`${apiBase}/api/logs/daily?limit=30`);
      const weeklyRes = await axios.get(`${apiBase}/api/logs/weekly`);
      const monthlyRes = await axios.get(`${apiBase}/api/logs/monthly`);

      const dailyLogs = dailyRes.data.data || [];
      const weeklyLogs = weeklyRes.data.data || [];
      const monthlyLogs = monthlyRes.data.data || [];

      const currentMonth = monthlyLogs[0];
      const currentWeek = weeklyLogs[0];

      setStats({
        totalLogs: dailyLogs.length,
        currentMonthHours: currentMonth ? parseFloat(currentMonth.total_hours) : 0,
        currentMonthAverage: currentMonth ? parseFloat(currentMonth.average_hours) : 0,
        currentWeekHours: currentWeek ? parseFloat(currentWeek.total_hours) : 0,
        currentWeekAverage: currentWeek ? parseFloat(currentWeek.average_hours) : 0,
        lastDayHours: dailyLogs[0] ? parseFloat(dailyLogs[0].total_hours) : 0
      });
    } catch (err) {
      setError('Failed to load statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="stats-loading">Loading statistics...</div>;
  if (error) return <div className="stats-error">{error}</div>;
  if (!stats) return null;

  return (
    <div className="summary-stats">
      <div className="stat-card">
        <div className="stat-label">Total Logs</div>
        <div className="stat-value">{stats.totalLogs}</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Last 24h</div>
        <div className="stat-value">{stats.lastDayHours.toFixed(1)}<span className="stat-unit">hrs</span></div>
      </div>

      <div className="stat-card">
        <div className="stat-label">This Week</div>
        <div className="stat-detail">
          <div className="stat-value">{stats.currentWeekHours.toFixed(1)}<span className="stat-unit">hrs</span></div>
          <div className="stat-subtext">Avg: {stats.currentWeekAverage.toFixed(1)}/day</div>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-label">This Month</div>
        <div className="stat-detail">
          <div className="stat-value">{stats.currentMonthHours.toFixed(1)}<span className="stat-unit">hrs</span></div>
          <div className="stat-subtext">Avg: {stats.currentMonthAverage.toFixed(1)}/day</div>
        </div>
      </div>
    </div>
  );
};

export default SummaryStats;
