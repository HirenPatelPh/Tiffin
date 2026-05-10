// Lightweight XSS-style sanitizer that strips angle-bracket tags
// from string values in req.body / req.query / req.params.
function clean(value) {
  if (typeof value === 'string') {
    return value.replace(/<\/?[^>]+(>|$)/g, '');
  }
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object') {
    const out = {};
    for (const k of Object.keys(value)) out[k] = clean(value[k]);
    return out;
  }
  return value;
}

module.exports = function sanitizeMiddleware(req, _res, next) {
  if (req.body) req.body = clean(req.body);
  if (req.query) req.query = clean(req.query);
  if (req.params) req.params = clean(req.params);
  next();
};
