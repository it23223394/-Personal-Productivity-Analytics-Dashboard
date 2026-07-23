import { useEffect, useState, useCallback } from 'react';
import { getDailyLogs, deleteLog } from '../lib/localDb';

function LogHistory({ refreshTrigger, onDeleted }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingDate, setDeletingDate] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getDailyLogs({ limit: 30 });
      setLogs(data);
    } catch (error) {
      console.error('Failed to load logs', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs, refreshTrigger]);

  const handleDelete = async (dateKey) => {
    if (!window.confirm(`Delete the log for ${dateKey}? This can't be undone.`)) {
      return;
    }

    setDeletingDate(dateKey);
    try {
      await deleteLog(dateKey);
      await loadLogs();
      onDeleted?.();
    } catch (error) {
      alert('Failed to delete log: ' + error.message);
    } finally {
      setDeletingDate(null);
    }
  };

  if (loading) {
    return <div className="log-history">Loading history...</div>;
  }

  if (logs.length === 0) {
    return <div className="log-history">No logs yet.</div>;
  }

  return (
    <div className="log-history">
      <h3>Log History</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {logs.map((log) => (
          <li
            key={log.date}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '8px 0',
              borderBottom: '1px solid #eee'
            }}
          >
            <span>{log.date} — {log.total_hours}h</span>
            <button
              onClick={() => handleDelete(log.date)}
              disabled={deletingDate === log.date}
            >
              {deletingDate === log.date ? 'Deleting...' : 'Delete'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LogHistory;