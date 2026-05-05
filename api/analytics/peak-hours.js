const pool = require('../../lib/db');
const { detectPeakHours } = require('../../lib/analytics');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  Object.keys(corsHeaders).forEach(key => {
    res.setHeader(key, corsHeaders[key]);
  });

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET') {
    try {
      const { start_date, end_date, days = 30 } = req.query;

      let query = `
        SELECT tb.start_time, tb.end_time, tb.productivity_score
        FROM time_blocks tb
        JOIN productivity_logs pl ON tb.log_id = pl.id
        WHERE 1=1
      `;
      const params = [];
      let paramCount = 1;

      if (start_date) {
        query += ` AND pl.date >= $${paramCount}`;
        params.push(start_date);
        paramCount++;
      }

      if (end_date) {
        query += ` AND pl.date <= $${paramCount}`;
        params.push(end_date);
        paramCount++;
      }

      query += ` ORDER BY pl.date DESC LIMIT 1000`;

      const result = await pool.query(query, params);
      const timeBlocks = result.rows;

      const peakAnalysis = detectPeakHours(timeBlocks);

      // Get hourly breakdown for heatmap
      const hourlyBreakdown = [];
      for (let hour = 0; hour < 24; hour++) {
        const score = peakAnalysis.hours_breakdown[hour] || 0;
        hourlyBreakdown.push({
          hour: String(hour).padStart(2, '0') + ':00',
          score: parseFloat(score.toFixed(2))
        });
      }

      return res.status(200).json({
        success: true,
        data: {
          peak_hours: peakAnalysis.peak_hours,
          peak_score: peakAnalysis.peak_score,
          hourly_breakdown: hourlyBreakdown,
          total_time_blocks: timeBlocks.length
        }
      });
    } catch (error) {
      console.error('Error in GET /api/analytics/peak-hours:', error);
      return res.status(500).json({ error: 'Failed to detect peak hours' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
