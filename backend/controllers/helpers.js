const fs = require('fs');
const path = require('path');

function isApiRequest(req) {
  return req.originalUrl.startsWith('/api') || req.headers.accept?.includes('application/json');
}

function safeUser(user) {
  if (!user) return null;
  const values = typeof user.toJSON === 'function' ? user.toJSON() : { ...user };
  delete values.password;
  return values;
}

function getAuthCookieOptions(rememberMe = false) {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge
  };
}

function deleteFileIfExists(filePath) {
  if (!filePath) return;
  const resolved = path.isAbsolute(filePath) ? filePath : path.join(__dirname, '..', filePath.replace(/^\//, ''));
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

function fileUrlFromUpload(filename) {
  return `/uploads/${filename}`;
}

function paginationMeta(page, limit, count) {
  const totalPages = Math.max(1, Math.ceil(count / limit));
  return {
    page,
    limit,
    count,
    totalPages,
    offset: (page - 1) * limit,
    hasPrev: page > 1,
    hasNext: page < totalPages,
    prevPage: Math.max(1, page - 1),
    nextPage: Math.min(totalPages, page + 1)
  };
}

module.exports = {
  isApiRequest,
  safeUser,
  getAuthCookieOptions,
  deleteFileIfExists,
  fileUrlFromUpload,
  paginationMeta
};
