import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';
import * as ss from 'simple-statistics';

const DATABASE_NAME = 'productivity_dashboard';
const DATABASE_VERSION = 1;
const STORAGE_KEY = 'productivity_dashboard_state_v1';

const sqlite = new SQLiteConnection(CapacitorSQLite);
const useLocalStorageFallback = typeof window !== 'undefined' && (Capacitor.getPlatform?.() === 'web' || typeof window.localStorage === 'object');

function readStorageState() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { logs: [] };
  }

  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY);
    return rawValue ? JSON.parse(rawValue) : { logs: [] };
  } catch (error) {
    console.warn('Failed to read local storage state', error);
    return { logs: [] };
  }
}

function writeStorageState(state) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getStorageLogs() {
  const state = readStorageState();
  return Array.isArray(state.logs) ? state.logs : [];
}

function sanitizeStorageLog(log) {
  return {
    id: Number(log.id) || Date.now(),
    date: log.date,
    total_hours: toNumber(log.total_hours),
    start_time: log.start_time || null,
    end_time: log.end_time || null,
    created_at: log.created_at || new Date().toISOString(),
    updated_at: log.updated_at || new Date().toISOString(),
    time_blocks: Array.isArray(log.time_blocks)
      ? log.time_blocks.map((block) => ({
          start_time: block.start_time,
          end_time: block.end_time,
          productivity_score: toNumber(block.productivity_score, 1)
        }))
      : []
  };
}

let databasePromise = null;
let databaseConnection = null;

const schemaStatements = [
  'PRAGMA foreign_keys = ON',
  `CREATE TABLE IF NOT EXISTS productivity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    total_hours REAL NOT NULL,
    start_time TEXT,
    end_time TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS time_blocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    log_id INTEGER NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    productivity_score REAL DEFAULT 1.0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (log_id) REFERENCES productivity_logs(id) ON DELETE CASCADE
  )`,
  'CREATE INDEX IF NOT EXISTS idx_productivity_logs_date ON productivity_logs(date)',
  'CREATE INDEX IF NOT EXISTS idx_time_blocks_log_id ON time_blocks(log_id)'
];

function toDateKey(value) {
  if (!value) {
    return null;
  }

  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = value instanceof Date ? value : new Date(value);
  const offsetMinutes = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offsetMinutes * 60 * 1000);
  return localDate.toISOString().slice(0, 10);
}

function toNumber(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function mapRows(rawRows, columns) {
  if (!Array.isArray(rawRows)) {
    return [];
  }

  const rows = [...rawRows];

  if (
    rows.length > 0 &&
    Array.isArray(rows[0]) &&
    rows[0].length === columns.length &&
    rows[0].every((value, index) => String(value).toLowerCase() === columns[index].toLowerCase())
  ) {
    rows.shift();
  }

  return rows.map((row) => {
    if (!Array.isArray(row)) {
      return row;
    }

    return columns.reduce((accumulator, column, index) => {
      accumulator[column] = row[index];
      return accumulator;
    }, {});
  });
}

function normalizeLogRow(row) {
  return {
    id: Number(row.id),
    date: row.date,
    total_hours: toNumber(row.total_hours),
    start_time: row.start_time || null,
    end_time: row.end_time || null,
    created_at: row.created_at || null,
    updated_at: row.updated_at || null
  };
}

function getWeekStart(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  const day = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - day);
  return toDateKey(date);
}

function getMonthStart(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  date.setDate(1);
  return toDateKey(date);
}

function forEachHourInRange(startHour, endHour, callback) {
  if (!Number.isInteger(startHour) || !Number.isInteger(endHour)) {
    return;
  }

  if (endHour > startHour) {
    for (let hour = startHour; hour < endHour; hour += 1) {
      callback(hour);
    }
    return;
  }

  for (let hour = startHour; hour < 24; hour += 1) {
    callback(hour);
  }

  for (let hour = 0; hour < endHour; hour += 1) {
    callback(hour);
  }
}

async function initializeDatabase() {
  console.log('[localDb] initializeDatabase:start', Capacitor.getPlatform());

  if (Capacitor.getPlatform() === 'web') {
    console.log('[localDb] initializeDatabase:initWebStore:start');
    await sqlite.initWebStore();
    console.log('[localDb] initializeDatabase:initWebStore:done');
  }

  console.log('[localDb] initializeDatabase:isConnection:start');
  const connectionExists = await sqlite.isConnection(DATABASE_NAME, false);
  console.log('[localDb] initializeDatabase:isConnection:done', connectionExists);
  if (!connectionExists.result) {
    console.log('[localDb] initializeDatabase:createConnection:start');
    await sqlite.createConnection(DATABASE_NAME, false, 'no-encryption', DATABASE_VERSION, false);
    console.log('[localDb] initializeDatabase:createConnection:done');
  }

  console.log('[localDb] initializeDatabase:retrieveConnection:start');
  const connection = await sqlite.retrieveConnection(DATABASE_NAME, false);
  console.log('[localDb] initializeDatabase:retrieveConnection:done');
  console.log('[localDb] initializeDatabase:isDBOpen:start');
  const openState = await connection.isDBOpen();
  console.log('[localDb] initializeDatabase:isDBOpen:done', openState);
  if (!openState.result) {
    console.log('[localDb] initializeDatabase:open:start');
    await connection.open();
    console.log('[localDb] initializeDatabase:open:done');
  }

  console.log('[localDb] initializeDatabase:schema:start');
  for (const statement of schemaStatements) {
    await connection.execute(statement);
  }
  console.log('[localDb] initializeDatabase:schema:done');
  return connection;
}

async function getDatabase() {
  if (useLocalStorageFallback) {
    return null;
  }

  if (databaseConnection) {
    return databaseConnection;
  }

  if (!databasePromise) {
    databasePromise = initializeDatabase()
      .then((connection) => {
        databaseConnection = connection;
        return connection;
      })
      .catch((error) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

async function queryRows(statement, values = [], columns = []) {
  const connection = await getDatabase();
  const result = await connection.query(statement, values);
  return mapRows(result.values ?? [], columns);
}

async function runStatement(statement, values = []) {
  const connection = await getDatabase();
  return connection.run(statement, values);
}

async function getLogByDate(dateKey) {
  const rows = await queryRows(
    `SELECT id, date, total_hours, start_time, end_time, created_at, updated_at
     FROM productivity_logs
     WHERE date = ?
     LIMIT 1`,
    [dateKey],
    ['id', 'date', 'total_hours', 'start_time', 'end_time', 'created_at', 'updated_at']
  );

  return rows[0] ? normalizeLogRow(rows[0]) : null;
}

async function getTimeBlocks({ startDate, endDate } = {}) {
  if (useLocalStorageFallback) {
    const logs = getStorageLogs();
    return logs
      .filter((log) => {
        if (startDate && log.date < startDate) {
          return false;
        }
        if (endDate && log.date > endDate) {
          return false;
        }
        return true;
      })
      .flatMap((log) =>
        (Array.isArray(log.time_blocks) ? log.time_blocks : []).map((block) => ({
          start_time: block.start_time,
          end_time: block.end_time,
          productivity_score: toNumber(block.productivity_score, 1),
          date: log.date
        }))
      );
  }

  const params = [];
  let query = `
    SELECT tb.start_time, tb.end_time, tb.productivity_score, pl.date
    FROM time_blocks tb
    INNER JOIN productivity_logs pl ON tb.log_id = pl.id
    WHERE 1 = 1
  `;

  if (startDate) {
    query += ' AND pl.date >= ?';
    params.push(startDate);
  }

  if (endDate) {
    query += ' AND pl.date <= ?';
    params.push(endDate);
  }

  query += ' ORDER BY pl.date ASC, tb.start_time ASC';

  return queryRows(query, params, ['start_time', 'end_time', 'productivity_score', 'date']);
}

function computeMovingAverageSeries(logs, windowSize) {
  if (logs.length === 0) {
    return [];
  }

  return logs.map((log, index) => {
    const window = logs.slice(Math.max(0, index - windowSize + 1), index + 1);
    const hours = window.map((entry) => toNumber(entry.total_hours));
    const average = ss.mean(hours);

    return {
      date: log.date,
      value: Number(average.toFixed(2)),
      raw: toNumber(log.total_hours)
    };
  });
}

function computePeakHours(timeBlocks) {
  const hourScores = Array.from({ length: 24 }, () => ({ score: 0, count: 0 }));

  for (const block of timeBlocks) {
    if (!block.start_time || !block.end_time) {
      continue;
    }

    const startHour = Number.parseInt(String(block.start_time).split(':')[0], 10);
    const endHour = Number.parseInt(String(block.end_time).split(':')[0], 10);
    const score = toNumber(block.productivity_score, 1);

    forEachHourInRange(startHour, endHour, (hour) => {
      hourScores[hour].score += score;
      hourScores[hour].count += 1;
    });
  }

  let peakHour = null;
  let peakScore = 0;

  const hourlyBreakdown = hourScores.map((entry, hour) => {
    const average = entry.count > 0 ? entry.score / entry.count : 0;
    if (average > peakScore) {
      peakScore = average;
      peakHour = hour;
    }

    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      score: Number(average.toFixed(2))
    };
  });

  return {
    peak_hours: peakHour === null ? null : `${String(peakHour).padStart(2, '0')}:00–${String((peakHour + 1) % 24).padStart(2, '0')}:00`,
    peak_score: Number(peakScore.toFixed(2)),
    hourly_breakdown: hourlyBreakdown,
    total_time_blocks: timeBlocks.length
  };
}

export async function saveLog(payload) {
  const dateKey = toDateKey(payload.date);
  const totalHours = toNumber(payload.total_hours, null);
  const startTime = payload.start_time || null;
  const endTime = payload.end_time || null;
  const timeBlocks = Array.isArray(payload.time_blocks)
    ? payload.time_blocks
        .filter((block) => block.start_time && block.end_time)
        .map((block) => ({
          start_time: block.start_time,
          end_time: block.end_time,
          productivity_score: toNumber(block.productivity_score, 1)
        }))
    : [];

  if (!dateKey || totalHours === null) {
    throw new Error('date and total_hours are required');
  }

  if (useLocalStorageFallback) {
    const state = readStorageState();
    const logs = Array.isArray(state.logs) ? state.logs : [];
    const existingIndex = logs.findIndex((log) => log.date === dateKey);
    const now = new Date().toISOString();
    const nextLog = sanitizeStorageLog({
      id: existingIndex >= 0 ? logs[existingIndex].id : Date.now(),
      date: dateKey,
      total_hours: totalHours,
      start_time: startTime,
      end_time: endTime,
      created_at: existingIndex >= 0 ? logs[existingIndex].created_at : now,
      updated_at: now,
      time_blocks: timeBlocks
    });

    if (existingIndex >= 0) {
      logs[existingIndex] = nextLog;
    } else {
      logs.push(nextLog);
    }

    writeStorageState({ logs: logs.sort((left, right) => right.date.localeCompare(left.date)) });

    return {
      success: true,
      data: {
        ...nextLog,
        time_blocks: timeBlocks
      },
      message: 'Productivity log saved successfully'
    };
  }

  const connection = await getDatabase();
  await connection.beginTransaction();

  try {
    await runStatement(
      `INSERT INTO productivity_logs (date, total_hours, start_time, end_time, created_at, updated_at)
       VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       ON CONFLICT(date) DO UPDATE SET
         total_hours = excluded.total_hours,
         start_time = excluded.start_time,
         end_time = excluded.end_time,
         updated_at = CURRENT_TIMESTAMP`,
      [dateKey, totalHours, startTime, endTime]
    );

    const savedLog = await getLogByDate(dateKey);

    if (!savedLog) {
      throw new Error('Failed to read back saved log');
    }

    if (Array.isArray(timeBlocks)) {
      await runStatement('DELETE FROM time_blocks WHERE log_id = ?', [savedLog.id]);

      for (const block of timeBlocks) {
        await runStatement(
          `INSERT INTO time_blocks (log_id, start_time, end_time, productivity_score, created_at)
           VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
          [savedLog.id, block.start_time, block.end_time, block.productivity_score]
        );
      }
    }

    await connection.commitTransaction();

    return {
      success: true,
      data: {
        ...savedLog,
        time_blocks: timeBlocks ?? []
      },
      message: 'Productivity log saved successfully'
    };
  } catch (error) {
    await connection.rollbackTransaction();
    throw error;
  }
}

export async function deleteLog(dateKey) {
  if (!dateKey) {
    throw new Error('date is required');
  }

  if (useLocalStorageFallback) {
    const state = readStorageState();
    const logs = Array.isArray(state.logs) ? state.logs : [];
    const nextLogs = logs.filter((log) => log.date !== dateKey);

    if (nextLogs.length === logs.length) {
      return { success: false, message: 'Log not found' };
    }

    writeStorageState({ logs: nextLogs });
    return { success: true, date: dateKey, message: 'Log deleted successfully' };
  }

  const existingLog = await getLogByDate(dateKey);

  if (!existingLog) {
    return { success: false, message: 'Log not found' };
  }

  const connection = await getDatabase();
  await connection.beginTransaction();

  try {
    await runStatement('DELETE FROM time_blocks WHERE log_id = ?', [existingLog.id]);
    await runStatement('DELETE FROM productivity_logs WHERE date = ?', [dateKey]);
    await connection.commitTransaction();
    return { success: true, date: dateKey, message: 'Log deleted successfully' };
  } catch (error) {
    await connection.rollbackTransaction();
    throw error;
  }
}

export async function getDailyLogs({ startDate, endDate, limit = 30, ascending = false } = {}) {
  if (useLocalStorageFallback) {
    const logs = getStorageLogs()
      .filter((log) => {
        if (startDate && log.date < startDate) {
          return false;
        }
        if (endDate && log.date > endDate) {
          return false;
        }
        return true;
      })
      .map((log) => sanitizeStorageLog(log));

    const sortedLogs = [...logs].sort((left, right) => {
      const dateComparison = left.date.localeCompare(right.date);
      return ascending ? dateComparison : -dateComparison;
    });

    const limitedLogs = limit !== undefined && limit !== null
      ? sortedLogs.slice(0, Number.parseInt(limit, 10))
      : sortedLogs;

    return limitedLogs.map((log) => ({
      ...log,
      total_hours: toNumber(log.total_hours),
      start_time: log.start_time || null,
      end_time: log.end_time || null
    }));
  }

  const params = [];
  let query = `
    SELECT id, date, total_hours, start_time, end_time, created_at, updated_at
    FROM productivity_logs
    WHERE 1 = 1
  `;

  if (startDate) {
    query += ' AND date >= ?';
    params.push(startDate);
  }

  if (endDate) {
    query += ' AND date <= ?';
    params.push(endDate);
  }

  query += ` ORDER BY date ${ascending ? 'ASC' : 'DESC'}`;

  if (limit !== undefined && limit !== null) {
    query += ' LIMIT ?';
    params.push(Number.parseInt(limit, 10));
  }

  const rows = await queryRows(query, params, ['id', 'date', 'total_hours', 'start_time', 'end_time', 'created_at', 'updated_at']);
  return rows.map(normalizeLogRow);
}

export async function getWeeklySummary({ startDate, endDate } = {}) {
  const logs = await getDailyLogs({ startDate, endDate, ascending: true, limit: null });
  const grouped = new Map();

  for (const log of logs) {
    const weekStart = getWeekStart(log.date);
    const bucket = grouped.get(weekStart) ?? {
      week_start: weekStart,
      days_logged: 0,
      total_hours: 0,
      max_hours: Number.NEGATIVE_INFINITY,
      min_hours: Number.POSITIVE_INFINITY
    };

    bucket.days_logged += 1;
    bucket.total_hours += toNumber(log.total_hours);
    bucket.max_hours = Math.max(bucket.max_hours, toNumber(log.total_hours));
    bucket.min_hours = Math.min(bucket.min_hours, toNumber(log.total_hours));

    grouped.set(weekStart, bucket);
  }

  return Array.from(grouped.values())
    .sort((left, right) => right.week_start.localeCompare(left.week_start))
    .map((entry) => ({
      week_start: entry.week_start,
      days_logged: entry.days_logged,
      total_hours: Number(entry.total_hours.toFixed(2)),
      average_hours: (entry.total_hours / entry.days_logged).toFixed(2),
      max_hours: entry.max_hours.toFixed(2),
      min_hours: entry.min_hours.toFixed(2)
    }));
}

export async function getMonthlySummary({ startDate, endDate } = {}) {
  const logs = await getDailyLogs({ startDate, endDate, ascending: true, limit: null });
  const grouped = new Map();

  for (const log of logs) {
    const monthStart = getMonthStart(log.date);
    const bucket = grouped.get(monthStart) ?? {
      month_start: monthStart,
      days_logged: 0,
      total_hours: 0,
      max_hours: Number.NEGATIVE_INFINITY,
      min_hours: Number.POSITIVE_INFINITY
    };

    bucket.days_logged += 1;
    bucket.total_hours += toNumber(log.total_hours);
    bucket.max_hours = Math.max(bucket.max_hours, toNumber(log.total_hours));
    bucket.min_hours = Math.min(bucket.min_hours, toNumber(log.total_hours));

    grouped.set(monthStart, bucket);
  }

  return Array.from(grouped.values())
    .sort((left, right) => right.month_start.localeCompare(left.month_start))
    .map((entry) => ({
      month_start: entry.month_start,
      days_logged: entry.days_logged,
      total_hours: Number(entry.total_hours.toFixed(2)),
      average_hours: (entry.total_hours / entry.days_logged).toFixed(2),
      max_hours: entry.max_hours.toFixed(2),
      min_hours: entry.min_hours.toFixed(2)
    }));
}

export async function getMovingAverageData({ startDate, endDate, days = 30 } = {}) {
  const logs = startDate || endDate
    ? await getDailyLogs({ startDate, endDate, ascending: true, limit: null })
    : [...(await getDailyLogs({ limit: days, ascending: false }))].reverse();

  return {
    raw_data: logs.map((log) => ({
      date: log.date,
      total_hours: toNumber(log.total_hours)
    })),
    moving_average_3day: computeMovingAverageSeries(logs, 3),
    moving_average_7day: computeMovingAverageSeries(logs, 7)
  };
}

export async function getPeakHoursData({ startDate, endDate, days = 60 } = {}) {
  const resolvedStartDate = startDate ?? (endDate ? null : toDateKey(addDays(new Date(), -(Number.parseInt(days, 10) - 1))));
  const timeBlocks = await getTimeBlocks({ startDate: resolvedStartDate, endDate });
  return computePeakHours(timeBlocks);
}