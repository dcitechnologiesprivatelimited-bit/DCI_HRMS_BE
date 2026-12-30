export function errorMiddleware(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  if (status >= 500) {
    console.error('[ERROR]', err);
  }
  res.status(status).json({
    ok: false,
    message,
    details: err.details || null,
  });
}
