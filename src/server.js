const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDatabase, getClient } = require('./config/database');
const transcriptionRoutes = require('./routes/transcriptionRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'VoiceOwl Transcription API is running' });
});

app.use('/', transcriptionRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Not found', message: `Route ${req.path} not found` });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'An unexpected error occurred',
  });
});

const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📝 API Endpoints:`);
      console.log(`   POST   /transcription`);
      console.log(`   POST   /azure-transcription`);
      console.log(`   GET    /transcriptions`);
      console.log(`   GET    /health`);
      
      const client = getClient();
      if (client && client.topology && client.topology.isConnected()) {
        console.log(`✅ MongoDB: Connected`);
      } else {
        console.log(`⚠️  MongoDB: Not connected (API will work but database operations will fail)`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  const { closeConnection } = require('./config/database');
  await closeConnection();
  process.exit(0);
});

startServer();

module.exports = app;


