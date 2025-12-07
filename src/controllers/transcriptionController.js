const { TranscriptionService } = require('../services/transcriptionService');

const transcriptionService = new TranscriptionService();

class TranscriptionController {
  static async createTranscription(req, res) {
    try {
      const { audioUrl } = req.body;

      if (!audioUrl || typeof audioUrl !== 'string') {
        res.status(400).json({
          error: 'Invalid request',
          message: 'audioUrl is required and must be a string',
        });
        return;
      }

      const transcription = await transcriptionService.createTranscription(audioUrl);

      res.status(201).json({
        id: transcription._id.toString(),
        message: 'Transcription created successfully',
      });
    } catch (error) {
      console.error('Error creating transcription:', error);
      
      let errorDescription = 'Unknown error occurred while creating transcription';
      let statusCode = 500;
      
      if (error instanceof Error) {
        if (error.code === 'ECONNREFUSED') {
          errorDescription = 'Unable to connect to audio download service. Please check if the service is available.';
          statusCode = 503;
        } else if (error.code === 'ETIMEDOUT') {
          errorDescription = 'Request timed out while downloading audio. The audio file may be too large or the server is slow.';
          statusCode = 504;
        } else if (error.message.includes('download')) {
          errorDescription = `Failed to download audio file: ${error.message}`;
        } else if (error.message.includes('transcription')) {
          errorDescription = `Transcription failed: ${error.message}`;
        } else if (error.message.includes('database') || error.message.includes('MongoDB')) {
          errorDescription = 'Database error occurred. Please check database connection.';
          statusCode = 503;
        } else {
          errorDescription = error.message;
        }
      }
      
      res.status(statusCode).json({
        error: 'Transcription creation failed',
        message: errorDescription,
      });
    }
  }

  static async createAzureTranscription(req, res) {
    try {
      const { audioUrl, language } = req.body;

      if (!audioUrl || typeof audioUrl !== 'string') {
        res.status(400).json({
          error: 'Invalid request',
          message: 'audioUrl is required and must be a string',
        });
        return;
      }

      const transcriptionLanguage = language || 'en-US';

      const transcription = await transcriptionService.createAzureTranscription(
        audioUrl,
        transcriptionLanguage
      );

      res.status(201).json({
        id: transcription._id.toString(),
        message: 'Azure transcription created successfully',
      });
    } catch (error) {
      console.error('Error creating Azure transcription:', error);
      
      let errorDescription = 'Unknown error occurred while creating Azure transcription';
      let statusCode = 500;
      
      if (error instanceof Error) {
        if (error.code === 'ECONNREFUSED') {
          errorDescription = 'Unable to connect to Azure Speech Service. Please check your network connection and Azure service availability.';
          statusCode = 503;
        } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
          errorDescription = 'Azure Speech API request timed out. The audio file may be too long or the service is experiencing high load. Please try again later.';
          statusCode = 504;
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorDescription = 'Azure Speech Service authentication failed. Please check your Azure API credentials.';
          statusCode = 401;
        } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
          errorDescription = 'Access denied to Azure Speech Service. Please check your subscription and permissions.';
          statusCode = 403;
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          errorDescription = 'Azure Speech Service rate limit exceeded. Please wait a moment and try again.';
          statusCode = 429;
        } else if (error.message.includes('download')) {
          errorDescription = `Failed to download audio file: ${error.message}`;
        } else if (error.message.includes('database') || error.message.includes('MongoDB')) {
          errorDescription = 'Database error occurred while saving transcription. Please check database connection.';
          statusCode = 503;
        } else {
          errorDescription = error.message;
        }
      }

      res.status(statusCode).json({
        error: 'Azure transcription creation failed',
        message: errorDescription,
      });
    }
  }

  static async getTranscriptions(req, res) {
    try {
      const transcriptions = await transcriptionService.getRecentTranscriptions();

      res.status(200).json({
        count: transcriptions.length,
        transcriptions: transcriptions.map((t) => ({
          id: t._id.toString(),
          audioUrl: t.audioUrl,
          transcription: t.transcription,
          source: t.source || 'basic',
          createdAt: t.createdAt,
        })),
      });
    } catch (error) {
      console.error('Error fetching transcriptions:', error);
      
      let errorDescription = 'Unknown error occurred while fetching transcriptions';
      let statusCode = 500;
      
      if (error instanceof Error) {
        if (error.code === 'ECONNREFUSED') {
          errorDescription = 'Unable to connect to database. Please check if MongoDB is running.';
          statusCode = 503;
        } else if (error.message.includes('database') || error.message.includes('MongoDB') || error.name === 'MongoError') {
          errorDescription = 'Database error occurred while fetching transcriptions. Please check database connection.';
          statusCode = 503;
        } else if (error.name === 'MongooseError') {
          errorDescription = 'Database connection error. Please ensure MongoDB is running and accessible.';
          statusCode = 503;
        } else {
          errorDescription = error.message;
        }
      }
      
      res.status(statusCode).json({
        error: 'Failed to fetch transcriptions',
        message: errorDescription,
      });
    }
  }
}

module.exports = { TranscriptionController };

