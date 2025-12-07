import './TranscriptionList.css';

const TranscriptionList = ({ transcriptions, loading }) => {
  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Loading transcriptions...</p>
      </div>
    );
  }

  if (transcriptions.length === 0) {
    return (
      <div className="empty-state">
        <p>📭 No transcriptions found in the last 30 days</p>
        <p className="empty-hint">Create a new transcription to get started!</p>
      </div>
    );
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="transcription-list">
      {transcriptions.map((transcription) => (
        <div key={transcription.id} className="transcription-card">
          <div className="card-header">
            <div className="card-id">
              <strong>ID:</strong> <code>{transcription.id}</code>
            </div>
          </div>
          
          <div className="card-body">
            <div className="card-field">
              <strong>Audio URL:</strong>
              <a
                href={transcription.audioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="audio-link"
              >
                {transcription.audioUrl}
              </a>
            </div>
            
            <div className="card-field">
              <strong>Transcription:</strong>
              <p className="transcription-text">{transcription.transcription}</p>
            </div>
            
            <div className="card-field">
              <strong>Created:</strong>
              <span className="date-text">{formatDate(transcription.createdAt)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TranscriptionList;

