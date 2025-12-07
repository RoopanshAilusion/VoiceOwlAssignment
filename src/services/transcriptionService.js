const { getDatabase } = require('../config/database');
const { AudioService } = require('./audioService');
const { AzureSpeechService } = require('./azureSpeechService');

class TranscriptionService {
  constructor() {
    this.azureSpeechService = new AzureSpeechService();
  }

  /**
   * Create a transcription with fallback chain:
   * 1. Try Azure Speech-to-Text
   * 2. If Azure is not available, use default "Example Transcription"
   */
  async createTranscription(audioUrl, language = 'en-US', source = 'basic') {
    try {
      const db = getDatabase();
      const transcriptionsCollection = db.collection('transcriptions');

      // Download audio file and store sample
      const audioInfo = await AudioService.downloadAudio(audioUrl);
      console.log(`[Transcription] Audio downloaded and sample stored: ${audioInfo.samplePath}`);

      // Fallback chain: Azure -> Default "Example Transcription"
      let transcriptionText;

      // Step 1: Try Azure transcription
      try {
        transcriptionText = await this.azureSpeechService.transcribeWithRetry(
          audioUrl,
          language
        );
        
        // If Azure returned a valid transcription (not "Example Transcription"), use it
        if (transcriptionText !== 'Example Transcription') {
          console.log('[Transcription] ✅ Successfully transcribed using Azure');
        } else {
          // Step 2: Azure is not available, use default
          console.log('[Transcription] ⚠️  Azure not available, using default transcription');
          transcriptionText = 'Example Transcription';
        }
      } catch (azureError) {
        // If Azure throws an unexpected error, use default
        console.log('[Transcription] ⚠️  Azure transcription error, using default transcription:', azureError.message);
        transcriptionText = 'Example Transcription';
      }

      // Save to MongoDB with audio sample info and source
      const transcription = {
        audioUrl,
        transcription: transcriptionText,
        source,
        audioSamplePath: audioInfo.samplePath,
        audioSampleSize: audioInfo.sampleSize,
        createdAt: new Date(),
      };

      const result = await transcriptionsCollection.insertOne(transcription);
      
      return {
        _id: result.insertedId,
        ...transcription
      };
    } catch (error) {
      throw new Error(
        `Failed to create transcription: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  /**
   * Create an Azure transcription (kept for backward compatibility)
   */
  async createAzureTranscription(audioUrl, language = 'en-US') {
    // Call the unified method with source: "azure"
    return this.createTranscription(audioUrl, language, 'azure');
  }

  /**
   * Get transcriptions created in the last 30 days
   */
  async getRecentTranscriptions() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    try {
      const db = getDatabase();
      const transcriptionsCollection = db.collection('transcriptions');

      const transcriptions = await transcriptionsCollection
        .find({
          createdAt: { $gte: thirtyDaysAgo },
        })
        .sort({ createdAt: -1 }) // Sort by newest first
        .toArray();

      return transcriptions;
    } catch (error) {
      throw new Error(
        `Failed to fetch transcriptions: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }
}

module.exports = { TranscriptionService };
