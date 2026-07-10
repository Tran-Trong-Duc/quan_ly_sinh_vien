const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const {
  isApiRequest,
  safeUser,
  getAuthCookieOptions
} = require('./helpers');

function buildToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    }
  );
}

function sendAuthSuccess(req, res, user, rememberMe = false, statusCode = 200) {
  const token = buildToken(user);
  res.cookie(process.env.COOKIE_NAME || 'student_token', token, getAuthCookieOptions(rememberMe));

  const payload = {
    success: true,
    message: 'Đăng nhập thành công.',
    data: {
      user: safeUser(user),
      token
    }
  };

  if (isApiRequest(req)) {
    return res.status(statusCode).json(payload);
  }

  return res.redirect('/dashboard?toast=login_success');
}

function renderLogin(req, res) {
  if (req.user) {
    return res.redirect('/dashboard');
  }

  return res.render('auth/login', {
    layout: 'layouts/auth',
    title: 'Đăng nhập',
    errors: [],
    form: {
      email: ''
    }
  });
}

function renderRegister(req, res) {
  if (req.user) {
    return res.redirect('/dashboard');
  }

  return res.render('auth/register', {
    layout: 'layouts/auth',
    title: 'Đăng ký',
    errors: [],
    form: {
      fullName: '',
      email: ''
    }
  });
}

async function login(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array()[0].msg;
    if (isApiRequest(req)) {
      return res.status(400).json({ success: false, message, errors: errors.array() });
    }

    return res.status(400).render('auth/login', {
      layout: 'layouts/auth',
      title: 'Đăng nhập',
      errors: errors.array(),
      form: {
        email: req.body.email || ''
      },
      errorMessage: message
    });
  }

  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const rememberMe = req.body.rememberMe === 'on' || req.body.rememberMe === 'true';

  const user = await User.findOne({ where: { email } });
  if (!user) {
    const message = 'Email hoặc mật khẩu không đúng.';
    if (isApiRequest(req)) {
      return res.status(401).json({ success: false, message });
    }

    return res.status(401).render('auth/login', {
      layout: 'layouts/auth',
      title: 'Đăng nhập',
      errors: [{ msg: message }],
      form: { email: req.body.email || '' },
      errorMessage: message
    });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    const message = 'Email hoặc mật khẩu không đúng.';
    if (isApiRequest(req)) {
      return res.status(401).json({ success: false, message });
    }

    return res.status(401).render('auth/login', {
      layout: 'layouts/auth',
      title: 'Đăng nhập',
      errors: [{ msg: message }],
      form: { email: req.body.email || '' },
      errorMessage: message
    });
  }

  return sendAuthSuccess(req, res, user, rememberMe);
}

async function register(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors.array()[0].msg;
    if (isApiRequest(req)) {
      return res.status(400).json({ success: false, message, errors: errors.array() });
    }

    return res.status(400).render('auth/register', {
      layout: 'layouts/auth',
      title: 'Đăng ký',
      errors: errors.array(),
      form: {
        fullName: req.body.fullName || '',
        email: req.body.email || ''
      },
      errorMessage: message
    });
  }

  const fullName = String(req.body.fullName || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirmPassword = String(req.body.confirmPassword || '');

  if (password !== confirmPassword) {
    const message = 'Mật khẩu xác nhận không khớp.';
    if (isApiRequest(req)) {
      return res.status(400).json({ success: false, message });
    }

    return res.status(400).render('auth/register', {
      layout: 'layouts/auth',
      title: 'Đăng ký',
      errors: [{ msg: message }],
      form: {
        fullName,
        email
      },
      errorMessage: message
    });
  }

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const message = 'Email đã tồn tại.';
    if (isApiRequest(req)) {
      return res.status(409).json({ success: false, message });
    }

    return res.status(409).render('auth/register', {
      layout: 'layouts/auth',
      title: 'Đăng ký',
      errors: [{ msg: message }],
      form: {
        fullName,
        email
      },
      errorMessage: message
    });
  }

  const user = await User.create({
    fullName,
    email,
    password,
    role: 'user'
  });

  const rememberMe = true;
  if (isApiRequest(req)) {
    return sendAuthSuccess(req, res, user, rememberMe, 201);
  }

  return sendAuthSuccess(req, res, user, rememberMe, 201);
}

async function logout(req, res) {
  res.clearCookie(process.env.COOKIE_NAME || 'student_token');
  if (isApiRequest(req)) {
    return res.json({ success: true, message: 'Đăng xuất thành công.' });
  }
  return res.redirect('/auth/login?toast=logout_success');
}

module.exports = {
  renderLogin,
  renderRegister,
  login,
  register,
  logout
};
