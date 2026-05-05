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

  if (req.method === 'POST') {
    try {
      const { date, total_hours, start_time, end_time, time_blocks } = req.body;

      if (!date || total_hours === undefined) {
        return res.status(400).json({ error: 'date and total_hours are required' });
      }

      // Insert or update productivity log
      const logQuery = `
        INSERT INTO productivity_logs (date, total_hours, start_time, end_time, created_at, updated_at)
        VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (date) DO UPDATE
        SET total_hours = $2, start_time = $3, end_time = $4, updated_at = CURRENT_TIMESTAMP
        RETURNING id, date, total_hours, start_time, end_time;
      `;

      const logResult = await pool.query(logQuery, [date, total_hours, start_time || null, end_time || null]);
      const logId = logResult.rows[0].id;

      // Insert time blocks if provided
      if (time_blocks && Array.isArray(time_blocks) && time_blocks.length > 0) {
        // First delete existing time blocks for this log
        await pool.query('DELETE FROM time_blocks WHERE log_id = $1', [logId]);

        // Insert new time blocks
        for (const block of time_blocks) {
          if (block.start_time && block.end_time) {
            await pool.query(
              `INSERT INTO time_blocks (log_id, start_time, end_time, productivity_score, created_at)
               VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)`,
              [logId, block.start_time, block.end_time, block.productivity_score || 1.0]
            );
          }
        }
      }

      return res.status(201).json({
        success: true,
        data: logResult.rows[0],
        message: 'Productivity log saved successfully'
      });
    } catch (error) {
      console.error('Error in POST /api/logs:', error);
      return res.status(500).json({ error: 'Failed to save productivity log' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
