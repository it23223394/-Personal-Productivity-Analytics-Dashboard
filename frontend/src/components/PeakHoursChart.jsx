import React, { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import axios from 'axios';
import './PeakHoursChart.css';

const PeakHoursChart = ({ apiBase, refreshTrigger }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPeakHoursData();
  }, [refreshTrigger]);

  const fetchPeakHoursData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${apiBase}/api/analytics/peak-hours?days=60`);
      setData(response.data.data);
    } catch (err) {
      setError('Failed to load peak hours data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="peak-container"><p>Loading peak hours analysis...</p></div>;
  if (error) return <div className="peak-container error">{error}</div>;
  if (!data || !data.hourly_breakdown || data.hourly_breakdown.length === 0) {
    return <div className="peak-container"><p>Not enough time-block data yet to analyze peak hours.</p></div>;
  }

  const heatmapTrace = {
    x: data.hourly_breakdown.map(h => h.hour),
    y: ['Productivity Score'],
    z: [data.hourly_breakdown.map(h => h.score)],
    type: 'heatmap',
    colorscale: 'Viridis',
    hovertemplate: '<b>%{x}</b><br>Score: %{z:.2f}<extra></extra>'
  };

  const barTrace = {
    x: data.hourly_breakdown.map(h => h.hour),
    y: data.hourly_breakdown.map(h => h.score),
    type: 'bar',
    marker: {
      color: data.hourly_breakdown.map(h => h.score),
      colorscale: 'Viridis'
    },
    hovertemplate: '<b>%{x}</b><br>Score: %{y:.2f}<extra></extra>'
  };

  return (
    <div className="peak-container">
      <div className="peak-header">
        <h2>Peak Productivity Hours</h2>
        {data.peak_hours && (
          <div className="peak-info">
            <p className="peak-time"><strong>Peak Hours:</strong> {data.peak_hours}</p>
            <p className="peak-score"><strong>Score:</strong> {data.peak_score.toFixed(2)}</p>
          </div>
        )}
      </div>

      <Plot
        data={[barTrace]}
        layout={{
          title: 'Hourly Productivity Distribution',
          hovermode: 'x unified',
          margin: { l: 60, r: 30, t: 40, b: 60 },
          xaxis: {
            title: 'Hour of Day',
            tickangle: -45
          },
          yaxis: {
            title: 'Average Productivity Score'
          },
          responsive: true
        }}
        style={{ width: '100%', height: '350px' }}
        config={{ responsive: true }}
      />

      <div className="peak-insights">
        <h3>Insights</h3>
        <ul>
          <li>Peak hours are when your productivity score is highest</li>
          <li>Based on time blocks tracked over the last 60 days</li>
          <li>Use these insights to schedule important tasks during peak hours</li>
        </ul>
      </div>
    </div>
  );
};

export default PeakHoursChart;
