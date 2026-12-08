exports.notFound = (req, res) => {
  res.status(404).render('error', { title: 'Not found', code: 404, message: 'The page you are looking for does not exist.' });
};
exports.errorHandler = (err, req, res, next) => {
  console.error(err);
  const code = err.name === 'CastError' ? 404 : (err.status || 500);
  const message = code === 404 ? 'We could not find that item.' : (process.env.NODE_ENV === 'production' ? 'Something went wrong.' : err.message);
  if (req.originalUrl.startsWith('/api/')) return res.status(code).json({ error: message });
  res.status(code).render('error', { title: 'Error', code, message });
};
