const ss = require('simple-statistics');

// Calculate 3-day moving average
function calculate3DayMovingAverage(data) {
  if (data.length === 0) return [];
  
  return data.map((item, index) => {
    const window = data.slice(Math.max(0, index - 2), index + 1);
    const hours = window.map(d => parseFloat(d.total_hours));
    const average = ss.mean(hours);
    
    return {
      date: item.date,
      value: parseFloat(average.toFixed(2)),
      raw: item.total_hours
    };
  });
}

// Calculate 7-day moving average
function calculate7DayMovingAverage(data) {
  if (data.length === 0) return [];
  
  return data.map((item, index) => {
    const window = data.slice(Math.max(0, index - 6), index + 1);
    const hours = window.map(d => parseFloat(d.total_hours));
    const average = ss.mean(hours);
    
    return {
      date: item.date,
      value: parseFloat(average.toFixed(2)),
      raw: item.total_hours
    };
  });
}

// Detect peak productivity hours from time blocks
function detectPeakHours(timeBlocks) {
  if (!timeBlocks || timeBlocks.length === 0) {
    return {
      peak_hours: null,
      peak_score: 0,
      hours_breakdown: {}
    };
  }

  const hourCounts = {};
  const hourScores = {};

  timeBlocks.forEach(block => {
    if (!block.start_time || !block.end_time) return;

    const startHour = parseInt(block.start_time.split(':')[0]);
    const endHour = parseInt(block.end_time.split(':')[0]);
    const score = parseFloat(block.productivity_score) || 1.0;

    for (let h = startHour; h < endHour; h++) {
      hourCounts[h] = (hourCounts[h] || 0) + 1;
      hourScores[h] = (hourScores[h] || 0) + score;
    }
  });

  // Calculate average score per hour
  const averageScores = {};
  Object.keys(hourScores).forEach(hour => {
    averageScores[hour] = hourScores[hour] / hourCounts[hour];
  });

  // Find peak hours (top 3 consecutive hours or single top hour)
  let peakHour = null;
  let peakScore = 0;

  Object.keys(averageScores).forEach(hour => {
    if (averageScores[hour] > peakScore) {
      peakScore = averageScores[hour];
      peakHour = parseInt(hour);
    }
  });

  const formattedPeak = peakHour !== null 
    ? `${String(peakHour).padStart(2, '0')}:00–${String(peakHour + 1).padStart(2, '0')}:00`
    : null;

  return {
    peak_hours: formattedPeak,
    peak_score: parseFloat(peakScore.toFixed(2)),
    hours_breakdown: averageScores
  };
}

// Calculate daily summary statistics
function calculateDailySummary(logs) {
  if (!logs || logs.length === 0) {
    return {
      total_logs: 0,
      average_daily_hours: 0,
      min_hours: 0,
      max_hours: 0,
      std_dev: 0
    };
  }

  const hours = logs.map(log => parseFloat(log.total_hours));
  
  return {
    total_logs: logs.length,
    average_daily_hours: parseFloat(ss.mean(hours).toFixed(2)),
    min_hours: parseFloat(Math.min(...hours).toFixed(2)),
    max_hours: parseFloat(Math.max(...hours).toFixed(2)),
    std_dev: parseFloat(ss.standardDeviation(hours).toFixed(2))
  };
}

module.exports = {
  calculate3DayMovingAverage,
  calculate7DayMovingAverage,
  detectPeakHours,
  calculateDailySummary
};
