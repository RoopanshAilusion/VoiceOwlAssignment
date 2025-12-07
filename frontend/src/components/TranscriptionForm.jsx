import { useState } from 'react';
import axios from 'axios';
import './TranscriptionForm.css';

const TranscriptionForm = ({ onSuccess }) => {
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleTranscription = async (e) => {
    e.preventDefault();
    if (!audioUrl.trim()) {
      setError('Please enter an audio URL');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('/api/transcription', { audioUrl });
      setResult(response.data);
      setAudioUrl('');
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create transcription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transcription-form">
      <h2>Create Transcription</h2>
      
      <form onSubmit={handleTranscription} className="form-group">
        <div className="input-group">
          <label htmlFor="audioUrl">Audio URL</label>
          <input
            type="url"
            id="audioUrl"
            value={audioUrl}
            onChange={(e) => setAudioUrl(e.target.value)}
            placeholder="https://example.com/audio.mp3"
            disabled={loading}
            required
          />
        </div>

        <div className="button-group">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Processing...' : '📝 Transcription'}
          </button>
        </div>
      </form>

      {error && (
        <div className="form-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="form-result">
          <strong>Success!</strong>
          <p>Transcription ID: <code>{result.id}</code></p>
          <p>{result.message}</p>
        </div>
      )}
    </div>
  );
};

export default TranscriptionForm;

