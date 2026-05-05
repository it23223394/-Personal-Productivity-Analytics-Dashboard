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
      const { start_date, end_date, limit = 30 } = req.query;

      let query = 'SELECT id, date, total_hours, start_time, end_time, created_at FROM productivity_logs WHERE 1=1';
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

      query += ` ORDER BY date DESC LIMIT $${paramCount}`;
      params.push(parseInt(limit));

      const result = await pool.query(query, params);

      return res.status(200).json({
        success: true,
        count: result.rows.length,
        data: result.rows
      });
    } catch (error) {
      console.error('Error in GET /api/logs/daily:', error);
      return res.status(500).json({ error: 'Failed to fetch daily logs' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
