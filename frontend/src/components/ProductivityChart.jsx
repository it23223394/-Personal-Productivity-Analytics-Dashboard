import React, { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import axios from 'axios';
import './ProductivityChart.css';

const ProductivityChart = ({ apiBase, refreshTrigger }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetchChartData();
  }, [refreshTrigger, days]);

  const fetchChartData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${apiBase}/api/analytics/moving-average?days=${days}`);
      setData(response.data.data);
    } catch (err) {
      setError('Failed to load chart data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="chart-container"><p>Loading chart...</p></div>;
  if (error) return <div className="chart-container error">{error}</div>;
  if (!data || !data.raw_data || data.raw_data.length === 0) {
    return <div className="chart-container"><p>No productivity data yet. Start logging your hours!</p></div>;
  }

  const rawTrace = {
    x: data.raw_data.map(d => d.date),
    y: data.raw_data.map(d => d.total_hours),
    name: 'Daily Hours',
    type: 'bar',
    marker: { color: '#17a2b8' },
    hovertemplate: '<b>%{x}</b><br>Hours: %{y:.1f}<extra></extra>'
  };

  const ma3Trace = {
    x: data.moving_average_3day.map(d => d.date),
    y: data.moving_average_3day.map(d => d.value),
    name: '3-Day Moving Avg',
    type: 'scatter',
    mode: 'lines',
    line: { color: '#ff7300', width: 2, dash: 'dash' },
    hovertemplate: '<b>%{x}</b><br>3-Day Avg: %{y:.2f}<extra></extra>'
  };

  const ma7Trace = {
    x: data.moving_average_7day.map(d => d.date),
    y: data.moving_average_7day.map(d => d.value),
    name: '7-Day Moving Avg',
    type: 'scatter',
    mode: 'lines',
    line: { color: '#e83e8c', width: 2 },
    hovertemplate: '<b>%{x}</b><br>7-Day Avg: %{y:.2f}<extra></extra>'
  };

  return (
    <div className="chart-container">
      <div className="chart-header">
        <h2>Productivity Trend</h2>
        <div className="chart-controls">
          <select value={days} onChange={(e) => setDays(parseInt(e.target.value))}>
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
            <option value={60}>Last 60 days</option>
          </select>
        </div>
      </div>
      <Plot
        data={[rawTrace, ma3Trace, ma7Trace]}
        layout={{
          title: '',
          hovermode: 'x unified',
          margin: { l: 60, r: 30, t: 20, b: 60 },
          xaxis: {
            title: 'Date',
            tickangle: -45
          },
          yaxis: {
            title: 'Hours'
          },
          showlegend: true,
          legend: { x: 0.02, y: 0.98 },
          responsive: true
        }}
        style={{ width: '100%', height: '400px' }}
        config={{ responsive: true }}
      />
    </div>
  );
};

export default ProductivityChart;
