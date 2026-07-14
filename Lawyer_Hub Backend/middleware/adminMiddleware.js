/**
 * adminOnly middleware
 * Must be used AFTER the `protect` middleware (which populates req.user).
 * Returns 403 Forbidden if the authenticated user does not have the 'admin' role.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admins only.' });
};

module.exports = { adminOnly };
