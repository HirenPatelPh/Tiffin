const { verifyAccess } = require('../utils/jwt');

function getTokenFromHeader(req) {
  const h = req.headers.authorization;
  if (!h) return null;
  const [scheme, token] = h.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  return token;
}

function requireAuth(req, res, next) {
  const token = getTokenFromHeader(req);
  if (!token) return res.status(401).json({ error: 'Authentication required' });
  try {
    const decoded = verifyAccess(token);
    req.user = decoded; // { id, role, name }
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

// Optional auth: attach user if token present, but don't fail if absent
function optionalAuth(req, _res, next) {
  const token = getTokenFromHeader(req);
  if (!token) return next();
  try {
    req.user = verifyAccess(token);
  } catch (_e) {
    // ignore
  }
  next();
}

module.exports = { requireAuth, requireAdmin, optionalAuth };
