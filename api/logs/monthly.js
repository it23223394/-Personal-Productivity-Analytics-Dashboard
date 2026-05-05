const pool = require('../../lib/db');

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
      const { start_date, end_date } = req.query;

      let query = `
        SELECT 
          DATE_TRUNC('month', date)::DATE as month_start,
          COUNT(*) as days_logged,
          SUM(total_hours) as total_hours,
          AVG(total_hours) as average_hours,
          MAX(total_hours) as max_hours,
          MIN(total_hours) as min_hours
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

      query += ` GROUP BY month_start ORDER BY month_start DESC`;

      const result = await pool.query(query, params);

      const formattedData = result.rows.map(row => ({
        month_start: row.month_start,
        days_logged: row.days_logged,
        total_hours: parseFloat(row.total_hours) || 0,
        average_hours: parseFloat(row.average_hours).toFixed(2),
        max_hours: parseFloat(row.max_hours).toFixed(2),
        min_hours: parseFloat(row.min_hours).toFixed(2)
      }));

      return res.status(200).json({
        success: true,
        count: formattedData.length,
        data: formattedData
      });
    } catch (error) {
      console.error('Error in GET /api/logs/monthly:', error);
      return res.status(500).json({ error: 'Failed to fetch monthly summary' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
