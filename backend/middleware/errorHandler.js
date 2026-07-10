function notFound(req, res, next) {
  if (req.originalUrl.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'Not Found' });
  }
  return res.status(404).render('errors/404', { layout: 'layouts/auth', title: '404 Not Found' });
}

function errorHandler(err, req, res, _next) {
  console.error(err);
  if (req.originalUrl.startsWith('/api')) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal Server Error'
    });
  }

  return res.status(err.status || 500).render('errors/500', {
    layout: 'layouts/auth',
    title: 'Server Error',
    errorMessage: err.message || 'Có lỗi xảy ra.'
  });
}

module.exports = {
  notFound,
  errorHandler
};
