// CSRF defence in depth (alongside SameSite=Strict cookies): reject cross-origin state-changing requests.
module.exports = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin) {
    let ok = origin === process.env.CLIENT_URL;
    try {
      ok = ok || new URL(origin).host === req.get('host');
    } catch {
      ok = false;
    }
    if (!ok) return res.status(403).json({ success: false, message: 'Origin not allowed' });
  }
  next();
};
