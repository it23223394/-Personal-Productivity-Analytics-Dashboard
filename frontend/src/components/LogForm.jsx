import React, { useState } from 'react';
import axios from 'axios';
import './LogForm.css';

const LogForm = ({ onSuccess, apiBase }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    total_hours: '',
    start_time: '',
    end_time: '',
    time_blocks: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddTimeBlock = () => {
    setFormData(prev => ({
      ...prev,
      time_blocks: [...prev.time_blocks, { start_time: '', end_time: '', productivity_score: 1.0 }]
    }));
  };

  const handleTimeBlockChange = (index, field, value) => {
    const updatedBlocks = [...formData.time_blocks];
    updatedBlocks[index] = {
      ...updatedBlocks[index],
      [field]: value
    };
    setFormData(prev => ({
      ...prev,
      time_blocks: updatedBlocks
    }));
  };

  const handleRemoveTimeBlock = (index) => {
    setFormData(prev => ({
      ...prev,
      time_blocks: prev.time_blocks.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        date: formData.date,
        total_hours: parseFloat(formData.total_hours),
        start_time: formData.start_time || null,
        end_time: formData.end_time || null,
        time_blocks: formData.time_blocks.filter(block => block.start_time && block.end_time)
      };

      await axios.post(`${apiBase}/api/logs`, payload);
      
      setFormData({
        date: new Date().toISOString().split('T')[0],
        total_hours: '',
        start_time: '',
        end_time: '',
        time_blocks: []
      });

      onSuccess();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save productivity log');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="log-form-container">
      <h2>Log Your Productivity</h2>
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Date *</label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Total Productive Hours *</label>
          <input
            type="number"
            name="total_hours"
            step="0.5"
            min="0"
            max="24"
            value={formData.total_hours}
            onChange={handleInputChange}
            placeholder="e.g., 6.5"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Session Start Time (Optional)</label>
            <input
              type="time"
              name="start_time"
              value={formData.start_time}
              onChange={handleInputChange}
            />
          </div>
          <div className="form-group">
            <label>Session End Time (Optional)</label>
            <input
              type="time"
              name="end_time"
              value={formData.end_time}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="time-blocks-section">
          <h3>Hourly Time Blocks (Optional)</h3>
          {formData.time_blocks.map((block, index) => (
            <div key={index} className="time-block">
              <input
                type="time"
                value={block.start_time}
                onChange={(e) => handleTimeBlockChange(index, 'start_time', e.target.value)}
                placeholder="Start"
              />
              <input
                type="time"
                value={block.end_time}
                onChange={(e) => handleTimeBlockChange(index, 'end_time', e.target.value)}
                placeholder="End"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                value={block.productivity_score}
                onChange={(e) => handleTimeBlockChange(index, 'productivity_score', e.target.value)}
                placeholder="Score (1-5)"
                title="Productivity score 1-5"
              />
              <button
                type="button"
                onClick={() => handleRemoveTimeBlock(index)}
                className="btn-remove"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={handleAddTimeBlock}
            className="btn-add-block"
          >
            + Add Time Block
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-submit"
        >
          {loading ? 'Saving...' : 'Save Productivity Log'}
        </button>
      </form>
    </div>
  );
};

export default LogForm;
