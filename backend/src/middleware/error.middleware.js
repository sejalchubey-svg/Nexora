const createErrorResponse = (statusCode, code, message, details) => ({
  success: false,
  error: {
    code,
    message,
    ...(details ? { details } : {})
  },
  statusCode
});

export class HttpError extends Error {
  constructor(statusCode, code, message, details) {
    super(message);
    this.name = 'HttpError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends HttpError {
  constructor(message = 'The request payload is invalid.', details) {
    super(400, 'VALIDATION_ERROR', message, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends HttpError {
  constructor(message = 'The requested resource was not found.') {
    super(404, 'NOT_FOUND', message);
    this.name = 'NotFoundError';
  }
}

const KNOWN_ERROR_CODES = new Set([
  'VALIDATION_ERROR',
  'NOT_FOUND',
  'AUTHENTICATION_FAILED',
  'EMAIL_ALREADY_REGISTERED',
  'INSUFFICIENT_PERMISSIONS',
  'AUTHENTICATION_REQUIRED'
]);

export const notFoundHandler = (request, response) => {
  response
    .status(404)
    .json(
      createErrorResponse(404, 'NOT_FOUND', `Route ${request.method} ${request.originalUrl} was not found.`)
    );
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, request, response, _next) => {
  let statusCode = error.statusCode || 500;
  let code = error.code;
  let message = error.message;

  if (error.name === 'ZodError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'The request payload is invalid.';
  }

  if (statusCode >= 500) {
    code = 'INTERNAL_ERROR';
    message = 'An unexpected error occurred.';
    request.log?.error({ err: error }, 'Unhandled request error');
  }

  if (!KNOWN_ERROR_CODES.has(code)) {
    code = statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR';
  }

  const details =
    error.name === 'ZodError'
      ? error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message
        }))
      : error.details;

  response.status(statusCode).json(createErrorResponse(statusCode, code, message, details));
};