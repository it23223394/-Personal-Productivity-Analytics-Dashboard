-- Create tables for Personal Productivity Analytics Dashboard

CREATE TABLE IF NOT EXISTS productivity_logs (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  total_hours FLOAT NOT NULL,
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(date)
);

CREATE TABLE IF NOT EXISTS time_blocks (
  id SERIAL PRIMARY KEY,
  log_id INTEGER NOT NULL REFERENCES productivity_logs(id) ON DELETE CASCADE,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  productivity_score FLOAT DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for faster queries
CREATE INDEX idx_productivity_logs_date ON productivity_logs(date);
CREATE INDEX idx_time_blocks_log_id ON time_blocks(log_id);
