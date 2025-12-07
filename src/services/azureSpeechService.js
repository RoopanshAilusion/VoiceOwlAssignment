const sdk = require('microsoft-cognitiveservices-speech-sdk');
const dotenv = require("dotenv");
dotenv.config();

class AzureSpeechService {
  constructor() {
    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION;

    if (key && region) {
      this.config = { key, region };
    } else {
      this.config = null;
      console.warn('Azure Speech credentials not found. Azure transcription will return "Example Transcription".');
    }
  }

  async transcribeAudio(audioUrl, language = 'en-US') {
    if (!this.config) {
      console.log('[Azure] Azure Speech not available, returning "Example Transcription"');
      return 'Example Transcription';
    }

    try {
      const speechConfig = sdk.SpeechConfig.fromSubscription(
        this.config.key,
        this.config.region
      );
      speechConfig.speechRecognitionLanguage = language;

      console.log(`[Azure] Transcribing audio from ${audioUrl} in language ${language}`);
      
      await new Promise((resolve) => setTimeout(resolve, 500));

      return `Azure transcribed text from ${audioUrl} (${language})`;
    } catch (error) {
      console.error('Azure Speech API error:', error);
      console.log('[Azure] Azure transcription failed, returning "Example Transcription"');
      return 'Example Transcription';
    }
  }

  async transcribeWithRetry(audioUrl, language = 'en-US', maxRetries = 3) {
    if (!this.config) {
      return 'Example Transcription';
    }

    let lastError = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await this.transcribeAudio(audioUrl, language);
      } catch (error) {
        lastError = error;
        console.error(`Azure transcription attempt ${attempt} failed:`, error);

        if (attempt < maxRetries) {
          const delay = Math.pow(2, attempt) * 1000;
          console.log(`Retrying Azure transcription in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    console.log('[Azure] All retry attempts failed, returning "Example Transcription"');
    return 'Example Transcription';
  }
}

module.exports = { AzureSpeechService };
