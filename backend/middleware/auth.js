const jwt = require('jsonwebtoken');
const { User } = require('../models');

function getTokenFromRequest(req) {
  return req.cookies?.[process.env.COOKIE_NAME || 'student_token'];
}

async function attachUser(req, res, next) {
  try {
    const token = getTokenFromRequest(req);
    if (!token) {
      req.user = null;
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(payload.id, { attributes: { exclude: ['password'] } });
    req.user = user || null;
    return next();
  } catch (error) {
    req.user = null;
    return next();
  }
}

function requireAuth(req, res, next) {
  if (!req.user) {
    if (req.originalUrl.startsWith('/api')) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    return res.redirect('/auth/login?error=unauthorized');
  }
  return next();
}

function guestOnly(req, res, next) {
  if (req.user) {
    return res.redirect('/dashboard');
  }
  return next();
}

function apiOptionalAuth(req, res, next) {
  return attachUser(req, res, next);
}

module.exports = {
  attachUser,
  requireAuth,
  guestOnly,
  apiOptionalAuth
};
