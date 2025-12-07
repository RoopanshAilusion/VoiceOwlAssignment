/**
 * Input validation utilities
 */

const { ValidationError } = require('./errors');

/**
 * Validate audio URL
 */
const validateAudioUrl = (audioUrl) => {
  if (!audioUrl || typeof audioUrl !== 'string') {
    throw new ValidationError('audioUrl is required and must be a string', 'audioUrl');
  }

  if (!audioUrl.trim()) {
    throw new ValidationError('audioUrl cannot be empty', 'audioUrl');
  }

  try {
    const url = new URL(audioUrl);
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new ValidationError('audioUrl must use http or https protocol', 'audioUrl');
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    throw new ValidationError('Invalid audio URL format', 'audioUrl');
  }

  return true;
};

/**
 * Validate language code
 */
const validateLanguage = (language) => {
  if (!language) {
    return 'en-US'; // Default language
  }

  if (typeof language !== 'string') {
    throw new ValidationError('language must be a string', 'language');
  }

  // Basic language code validation (format: xx-XX or xx)
  const languageRegex = /^[a-z]{2}(-[A-Z]{2})?$/i;
  if (!languageRegex.test(language)) {
    throw new ValidationError('Invalid language code format', 'language');
  }

  return language;
};

/**
 * Validate request body for transcription
 */
const validateTranscriptionRequest = (body) => {
  const { audioUrl, language } = body;

  validateAudioUrl(audioUrl);
  const validatedLanguage = validateLanguage(language);

  return {
    audioUrl: audioUrl.trim(),
    language: validatedLanguage,
  };
};

module.exports = {
  validateAudioUrl,
  validateLanguage,
  validateTranscriptionRequest,
};

