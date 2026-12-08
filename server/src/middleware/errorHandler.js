export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.code === 'ER_DUP_ENTRY') {
    const msg = String(err.sqlMessage || err.message || '');
    const isRoll = msg.toLowerCase().includes('roll_number');
    const isEmail = msg.toLowerCase().includes('email');
    const field = isRoll ? 'roll_number' : isEmail ? 'email' : 'record';
    const label = isRoll
      ? 'A student with this roll number already exists.'
      : isEmail
        ? 'A student with this email already exists.'
        : 'Duplicate student record.';

    return res.status(409).json({
      success: false,
      message: label,
      errors: [{ field, message: label }]
    });
  }

  if (err?.code === 'ECONNREFUSED' || err?.code === 'ER_ACCESS_DENIED_ERROR' || err?.code === 'ER_BAD_DB_ERROR') {
    return res.status(503).json({
      success: false,
      message: 'Database connection unavailable. Please verify MySQL server and credentials.',
      code: err.code
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON request body.'
    });
  }

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err?.message || 'Internal server error.'
  });
}
