const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { isBlocked } = require('./tenant');

const PUBLIC = ['/api/v1/login', '/api/v1/logout', '/api/v1/password/forgot', '/api/v1/password/reset'];
// Not used in an organisation app: open sign-up, guest access, and
// organisation management (the management panel does that now)
const CLOSED = ['/api/v1/guestlogin', '/api/v1/google-login', '/api/v1/user/register', '/api/v1/user/verifyemail',
  '/api/v1/confirmation', '/api/organizations'];
const ADMIN_ONLY = ['/api/v1/users', '/api/v1/admin'];

const under = (path, list) => list.some((p) => path === p || path.startsWith(p + '/'));

exports.requireLogin = async (req, res, next) => {
  // Express routes ignore letter case and a trailing slash, so compare the same way
  const path = req.path.toLowerCase().replace(/\/+$/, '');
  if (!under(path, ['/api', '/uploads'])) return next();
  if (under(path, CLOSED)) return res.status(404).json({ success: false, message: 'Not available' });
  if (under(path, PUBLIC)) return next();
  try {
    // the login cookie is sent automatically by the dashboard
    const { id } = jwt.verify(req.headers.token || req.cookies.token, process.env.JWT_SECRET);
    req.user = await User.findById(id);
    if (!req.user || await isBlocked(id)) throw new Error('No access');
  } catch {
    return res.status(401).json({ success: false, error: { message: 'Please login into your account' } });
  }
  if (under(path, ADMIN_ONLY) && !['admin', 'org-admin'].includes(req.user.role)) {
    return res.status(403).json({ success: false, error: { message: 'Admins only' } });
  }
  next();
};
