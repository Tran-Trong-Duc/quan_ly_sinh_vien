const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { User } = require('../models');
const { isApiRequest, deleteFileIfExists, fileUrlFromUpload, safeUser } = require('./helpers');

async function show(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    if (!user) {
      return res.redirect('/auth/login');
    }

    if (isApiRequest(req)) {
      return res.json({ success: true, data: user });
    }

    return res.render('profile/index', {
      layout: 'layouts/main',
      title: 'Hồ sơ cá nhân',
      profile: user,
      errors: [],
      passwordErrors: []
    });
  } catch (error) {
    return next(error);
  }
}

async function updateInfo(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.redirect('/auth/login');
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('profile/index', {
        layout: 'layouts/main',
        title: 'Hồ sơ cá nhân',
        profile,
        errors: errors.array(),
        passwordErrors: []
      });
    }

    const email = String(req.body.email || '').trim().toLowerCase();
    const duplicate = await User.findOne({
      where: {
        email,
        id: { [require('sequelize').Op.ne]: user.id }
      }
    });

    if (duplicate) {
      if (req.file) deleteFileIfExists(`/uploads/${req.file.filename}`);
      const message = 'Email đã tồn tại.';
      const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
      if (isApiRequest(req)) {
        return res.status(409).json({ success: false, message });
      }
      return res.status(409).render('profile/index', {
        layout: 'layouts/main',
        title: 'Hồ sơ cá nhân',
        profile,
        errors: [{ msg: message }],
        passwordErrors: []
      });
    }

    const avatar = req.file ? fileUrlFromUpload(req.file.filename) : user.avatar;
    if (req.file && user.avatar && user.avatar.startsWith('/uploads/')) {
      deleteFileIfExists(user.avatar);
    }

    await user.update({
      fullName: String(req.body.fullName || '').trim(),
      email,
      phone: String(req.body.phone || '').trim(),
      address: String(req.body.address || '').trim(),
      avatar
    });

    const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã cập nhật hồ sơ.', data: profile });
    }
    return res.redirect('/profile?toast=profile_updated');
  } catch (error) {
    return next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.redirect('/auth/login');
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
      if (isApiRequest(req)) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
      }
      return res.status(400).render('profile/index', {
        layout: 'layouts/main',
        title: 'Hồ sơ cá nhân',
        profile,
        errors: [],
        passwordErrors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) {
      const message = 'Mật khẩu hiện tại không đúng.';
      const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
      if (isApiRequest(req)) {
        return res.status(401).json({ success: false, message });
      }
      return res.status(401).render('profile/index', {
        layout: 'layouts/main',
        title: 'Hồ sơ cá nhân',
        profile,
        errors: [],
        passwordErrors: [{ msg: message }]
      });
    }

    await user.update({ password: newPassword });
    const profile = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } });
    if (isApiRequest(req)) {
      return res.json({ success: true, message: 'Đã đổi mật khẩu.', data: safeUser(profile) });
    }

    return res.redirect('/profile?toast=password_changed');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  show,
  updateInfo,
  changePassword
};
