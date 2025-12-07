/**
 * Custom error classes
 * Provides structured error handling
 */

const { HTTP_STATUS } = require('./constants');

/**
 * Base application error
 */
class AppError extends Error {
  constructor(message, statusCode = HTTP_STATUS.INTERNAL_ERROR, code = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error
 */
class ValidationError extends AppError {
  constructor(message, field = null) {
    super(message, HTTP_STATUS.BAD_REQUEST, 'VALIDATION_ERROR');
    this.field = field;
  }
}

/**
 * Service unavailable error
 */
class ServiceUnavailableError extends AppError {
  constructor(message, serviceName = null) {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE, 'SERVICE_UNAVAILABLE');
    this.serviceName = serviceName;
  }
}

/**
 * Timeout error
 */
class TimeoutError extends AppError {
  constructor(message, timeout = null) {
    super(message, HTTP_STATUS.GATEWAY_TIMEOUT, 'TIMEOUT');
    this.timeout = timeout;
  }
}

/**
 * Rate limit error
 */
class RateLimitError extends AppError {
  constructor(message) {
    super(message, HTTP_STATUS.RATE_LIMIT, 'RATE_LIMIT');
  }
}

/**
 * Database error
 */
class DatabaseError extends AppError {
  constructor(message) {
    super(message, HTTP_STATUS.SERVICE_UNAVAILABLE, 'DATABASE_ERROR');
  }
}

/**
 * Not found error
 */
class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, HTTP_STATUS.NOT_FOUND, 'NOT_FOUND');
  }
}

module.exports = {
  AppError,
  ValidationError,
  ServiceUnavailableError,
  TimeoutError,
  RateLimitError,
  DatabaseError,
  NotFoundError,
};

