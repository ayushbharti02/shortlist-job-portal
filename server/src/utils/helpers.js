export const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const httpError = (status, message) => Object.assign(new Error(message), { status });

export const notFound = (req, res) => res.status(404).json({ message: 'Route not found.' });

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(' ') });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'That id is not valid.' });
  if (err.code === 11000) return res.status(409).json({ message: 'That value is already in use.' });
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Resume must be under 2 MB.' : err.message });
  }
  if (err.message === 'Not allowed by CORS') return res.status(403).json({ message: err.message });
  if (err.status) return res.status(err.status).json({ message: err.message });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on our side. Try again.' });
};

export const toList = (v) => (Array.isArray(v) ? v : String(v || '').split(','));
export const cleanList = (v, max = 20) =>
  [...new Set(toList(v).map((s) => String(s).trim()).filter(Boolean))].slice(0, max);
