/**
 * Application constants
 * Centralized constants for the application
 */

const CONSTANTS = {
  // API Configuration
  API: {
    TIMEOUT: {
      DEFAULT: 30000,
      LONG: 60000,
      SHORT: 5000,
    },
    MAX_RETRIES: 3,
    RETRY_DELAY_BASE: 1000, // Base delay in milliseconds
  },

  // Transcription Service
  TRANSCRIPTION: {
    DEFAULT_TEXT: 'Example Transcription',
    POLL_INTERVAL: 5000, // 5 seconds
    MAX_POLL_ATTEMPTS: 60, // 5 minutes max
    RECENT_DAYS: 30,
  },

  // Audio Processing
  AUDIO: {
    MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
    SAMPLE_SIZE: 1024 * 1024, // 1MB
    SUPPORTED_FORMATS: ['mp3', 'wav', 'ogg', 'm4a', 'mpeg'],
    DEFAULT_FORMAT: 'mp3',
  },

  // HTTP Status Codes
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    RATE_LIMIT: 429,
    INTERNAL_ERROR: 500,
    SERVICE_UNAVAILABLE: 503,
    GATEWAY_TIMEOUT: 504,
  },

  // Error Messages
  ERROR_MESSAGES: {
    INVALID_AUDIO_URL: 'Invalid audio URL format',
    TRANSCRIPTION_FAILED: 'Transcription failed',
    DATABASE_ERROR: 'Database error occurred',
    SERVICE_UNAVAILABLE: 'Service unavailable',
    TIMEOUT: 'Request timed out',
    RATE_LIMIT: 'Rate limit exceeded',
  },
};

module.exports = CONSTANTS;

