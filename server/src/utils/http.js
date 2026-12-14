class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

/** Wraps an async route handler so rejected promises reach the error middleware. */
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/** Validates req[source] against a zod schema and replaces it with the parsed value. */
const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new HttpError(400, details[0] ? `${details[0].field}: ${details[0].message}` : 'Invalid input', details));
  }
  if (source === 'query') req.validQuery = result.data;
  else req[source] = result.data;
  next();
};

function errorHandler(err, _req, res, _next) {
  if (err && err.name === 'MulterError') {
    const msg = err.code === 'LIMIT_FILE_SIZE' ? 'Photo must be under 3 MB.' : err.message;
    return res.status(400).json({ error: msg });
  }
  if (err && err.name === 'CastError') return res.status(400).json({ error: 'Invalid id.' });
  if (err && err.code === 11000) return res.status(409).json({ error: 'That email is already registered.' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on our side.' : err.message, details: err.details });
}

module.exports = { HttpError, ah, validate, errorHandler };
