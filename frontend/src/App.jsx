import { useState, useEffect } from 'react';
import TranscriptionForm from './components/TranscriptionForm';
import TranscriptionList from './components/TranscriptionList';
import './App.css';

function App() {
  const [transcriptions, setTranscriptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleTranscriptionCreated = () => {
    setSuccess('Transcription created successfully!');
    setTimeout(() => setSuccess(null), 3000);
    loadTranscriptions();
  };

  const loadTranscriptions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/transcriptions');
      if (!response.ok) throw new Error('Failed to fetch transcriptions');
      const data = await response.json();
      setTranscriptions(data.transcriptions || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load transcriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTranscriptions();
  }, []);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎙️ VoiceOwl Transcription Service</h1>
        <p>Create and manage audio transcriptions</p>
      </header>

      {error && (
        <div className="alert alert-error">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <strong>Success:</strong> {success}
        </div>
      )}

      <div className="app-content">
        <div className="form-section">
          <TranscriptionForm onSuccess={handleTranscriptionCreated} />
        </div>

        <div className="list-section">
          <div className="section-header">
            <h2>Recent Transcriptions (Last 30 Days)</h2>
            <button onClick={loadTranscriptions} disabled={loading} className="refresh-btn">
              {loading ? 'Loading...' : '🔄 Refresh'}
            </button>
          </div>
          <TranscriptionList transcriptions={transcriptions} loading={loading} />
        </div>
      </div>
    </div>
  );
}

export default App;

