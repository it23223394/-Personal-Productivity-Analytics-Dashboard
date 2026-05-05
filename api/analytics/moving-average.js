const pool = require('../../lib/db');
const { calculate3DayMovingAverage, calculate7DayMovingAverage } = require('../../lib/analytics');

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
        SELECT date, total_hours
        FROM productivity_logs
        WHERE 1=1
      `;
      const params = [];
      let paramCount = 1;

      if (start_date) {
        query += ` AND date >= $${paramCount}`;
        params.push(start_date);
        paramCount++;
      }

      if (end_date) {
        query += ` AND date <= $${paramCount}`;
        params.push(end_date);
        paramCount++;
      }

      query += ` ORDER BY date ASC LIMIT $${paramCount}`;
      params.push(parseInt(days));

      const result = await pool.query(query, params);
      const logs = result.rows;

      const avg3Day = calculate3DayMovingAverage(logs);
      const avg7Day = calculate7DayMovingAverage(logs);

      return res.status(200).json({
        success: true,
        data: {
          raw_data: logs.map(log => ({
            date: log.date,
            total_hours: parseFloat(log.total_hours)
          })),
          moving_average_3day: avg3Day,
          moving_average_7day: avg7Day
        }
      });
    } catch (error) {
      console.error('Error in GET /api/analytics/moving-average:', error);
      return res.status(500).json({ error: 'Failed to calculate moving average' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
